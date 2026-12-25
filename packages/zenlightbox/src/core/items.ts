import {
	MAX_ALT_LENGTH,
	MAX_CAPTION_LENGTH,
	MAX_ITEMS,
	MAX_LABEL_LENGTH,
	MAX_LANGUAGE_LENGTH,
	MAX_MEDIA_TYPE_LENGTH,
	MAX_SIZES_LENGTH,
	MAX_VIDEO_SOURCES,
	MAX_VIDEO_TRACKS,
} from './constants.js';
import {
	MAX_VIDEO_START,
	parseVideoUrl,
	readVideoItem,
} from '../embed/parse.js';
import { isLabelText } from './labels.js';
import { readKeys, type Resolved } from './options.js';
import { report } from './report.js';
import type {
	ItemType,
	VideoSource,
	VideoTrack,
	VimeoItem,
	ZenLightboxItem,
} from './types.js';
import { safeSrcset, safeUrl, type UrlOptions } from './url.js';

/** One entry of a list as the library keeps it. */
export interface ItemEntry {
	/** The copy. It has no prototype, so a missing field is always missing. */
	readonly item: Readonly< ZenLightboxItem >;
	/** An invalid item has an empty `src` and keeps its place in the list. */
	readonly error: 'invalid' | null;
}

const SIZE = { type: 'number', min: 1, max: 100000 } as const;

/** A text that is checked or cut below, so any length is let through. */
const TEXT = { type: 'string', max: Infinity } as const;

/** A list that is read below, entry by entry. */
const LIST = { type: 'array', read: ( value: unknown ) => value } as const;

const SOURCE_FIELDS = {
	src: TEXT,
	type: { type: 'string', max: MAX_MEDIA_TYPE_LENGTH },
} as const;

const TRACK_FIELDS = {
	src: TEXT,
	kind: {
		type: 'enum',
		values: [ 'captions', 'subtitles', 'descriptions', 'chapters' ],
		default: 'captions',
	},
	srclang: { type: 'string', max: MAX_LANGUAGE_LENGTH },
	label: TEXT,
	default: { type: 'boolean' },
} as const;

const FIELDS = {
	type: {
		type: 'enum',
		values: [ 'image', 'video', 'youtube', 'vimeo', 'element' ],
	},
	src: TEXT,
	srcset: TEXT,
	sizes: { type: 'string', max: MAX_SIZES_LENGTH },
	alt: TEXT,
	caption: { type: 'content' },
	thumb: TEXT,
	width: SIZE,
	height: SIZE,
	opener: { type: 'element' },
	videoId: TEXT,
	videoHash: TEXT,
	start: { type: 'number', min: 0, max: MAX_VIDEO_START, whole: true },
	poster: TEXT,
	sources: LIST,
	tracks: LIST,
	element: { type: 'element' },
} as const;

const VIDEO_FILE = /\.(?:mp4|m4v|webm|ogv|ogg|mov)$/i;

/**
 * Finds the type of an item from its fields alone. The address is read for its
 * path only: whether it may be used is asked later, for the type found here.
 */
export function detectType( {
	type,
	src,
	element,
}: Pick< Resolved< typeof FIELDS >, 'type' | 'src' | 'element' > ): ItemType {
	if ( type || element ) {
		return type ?? 'element';
	}
	const address = safeUrl( src, 'image' );
	const video = parseVideoUrl( address );
	if ( video ) {
		return video.provider;
	}
	return address && VIDEO_FILE.test( new URL( address ).pathname )
		? 'video'
		: 'image';
}

/** Cuts a text, but not between the two halves of one character. */
function cut( text: string | undefined, max: number ) {
	return text?.slice(
		0,
		/^[\ud800-\udbff][\udc00-\udfff]/.test( text.slice( max - 1, max + 1 ) )
			? max - 1
			: max
	);
}

/**
 * What names the video of a player, checked, or null. Only the field that was
 * used is kept, so the copy of an item gives the same video as the item.
 */
function readPlayer(
	type: 'youtube' | 'vimeo',
	{ src, videoId, videoHash }: Resolved< typeof FIELDS >,
	refused: readonly string[]
): Pick< VimeoItem, 'src' | 'videoId' | 'videoHash' > | null {
	const address = safeUrl( src, 'image' ) ?? undefined;
	const video =
		refused.includes( 'videoId' ) ||
		( type === 'vimeo' && refused.includes( 'videoHash' ) )
			? null
			: readVideoItem( { type, src: address, videoId, videoHash } );
	if ( ! video ) {
		return null;
	}
	// Every key is there: a missing one would come from Object.prototype.
	const isById = videoId !== undefined;
	return {
		src: isById ? undefined : address,
		videoId,
		videoHash: isById && type === 'vimeo' ? videoHash : undefined,
	};
}

/** A frozen copy of the fields that have a value, without a prototype. */
function pack< T >( fields: object ): T {
	const copy = Object.create( null );
	for ( const [ name, value ] of Object.entries( fields ) ) {
		if ( value !== null && value !== undefined ) {
			copy[ name ] = value;
		}
	}
	return Object.freeze( copy );
}

/** Reads the first entries of a list. Null when none of them is good. */
function readList< T >(
	given: unknown,
	max: number,
	read: ( entry: unknown ) => T | null
): readonly T[] | null {
	const found: T[] = [];
	try {
		const list = Array.isArray( given ) ? given : [];
		const count = Math.min( list.length, max );
		for ( let index = 0; index < count; index++ ) {
			const entry = read( list[ index ] );
			if ( entry ) {
				found.push( entry );
			}
		}
	} catch {
		// A getter or a proxy that throws. What was read before counts.
	}
	return found.length ? Object.freeze( found ) : null;
}

const readSources = ( given: unknown, options?: UrlOptions ) =>
	readList( given, MAX_VIDEO_SOURCES, ( entry ) => {
		const fields = readKeys( entry, SOURCE_FIELDS );
		const src = safeUrl( fields.src, 'video', options );
		return src && pack< VideoSource >( { src, type: fields.type } );
	} );

/**
 * The browser refuses a track of another origin without a word, as the video
 * has no `crossorigin`. `onForeign` is called for each.
 */
const readTracks = ( given: unknown, onForeign: () => void ) =>
	readList( given, MAX_VIDEO_TRACKS, ( entry ) => {
		const fields = readKeys( entry, TRACK_FIELDS );
		// Never a local one, whatever the options say.
		const src = safeUrl( fields.src, 'track' );
		if ( ! src ) {
			return null;
		}
		if ( new URL( src ).origin !== window.location.origin ) {
			onForeign();
			return null;
		}
		const { kind, srclang = '', label } = fields;
		return pack< VideoTrack >( {
			src,
			kind,
			srclang: /^[a-z0-9-]+$/i.test( srclang ) ? srclang : null,
			label: cut( label, MAX_LABEL_LENGTH ),
			default: fields.default || null,
		} );
	} );

function readItem(
	input: unknown,
	options: UrlOptions | undefined,
	elements: Set< HTMLElement >,
	onForeign: () => void
): ItemEntry {
	const refused: string[] = [];
	const given = readKeys( input, FIELDS, refused );
	const isKnown = ! refused.includes( 'type' );
	const type = isKnown ? detectType( given ) : 'image';
	const isFile = type === 'image' || type === 'video';
	const isPlayer = type === 'youtube' || type === 'vimeo';
	const player = isPlayer ? readPlayer( type, given, refused ) : null;
	const src = isFile && isKnown ? safeUrl( given.src, type, options ) : null;
	const isVideo = type === 'video' && isKnown;
	const sources = isVideo ? readSources( given.sources, options ) : null;
	// It can only be in one place.
	const element =
		type === 'element' && given.element && ! elements.has( given.element )
			? given.element
			: null;
	if ( element ) {
		elements.add( element );
	}
	const isGood = !! src || !! sources || !! player || !! element;
	const srcset =
		src && type === 'image' ? safeSrcset( given.srcset, options ) : null;
	const fields = {
		type,
		src: isGood ? src ?? player?.src : '',
		srcset,
		sizes: srcset && given.sizes,
		alt: cut( given.alt, MAX_ALT_LENGTH ),
		caption:
			typeof given.caption === 'string'
				? cut( given.caption, MAX_CAPTION_LENGTH )
				: given.caption,
		thumb: safeUrl( given.thumb, 'thumb', options ),
		width: given.width && Math.round( given.width ),
		height: given.height && Math.round( given.height ),
		opener: given.opener,
		videoId: player?.videoId,
		videoHash: player?.videoHash,
		start: type === 'youtube' ? given.start : null,
		poster:
			isPlayer || ( isVideo && isGood )
				? safeUrl( given.poster, 'poster', options )
				: null,
		element,
		sources,
		tracks:
			isVideo && isGood ? readTracks( given.tracks, onForeign ) : null,
	};
	return Object.freeze( {
		item: pack< ZenLightboxItem >( fields ),
		error: isGood ? null : 'invalid',
	} );
}

/**
 * Copies a list of items. Every entry of the list gives one, so no item changes
 * its index. Never throws, and gives an empty list for what is no array.
 */
export function normalizeItems(
	input: unknown,
	options?: UrlOptions
): readonly ItemEntry[] {
	const entries: ItemEntry[] = [];
	let length = 0;
	let foreign = 0;
	const elements = new Set< HTMLElement >();
	try {
		// Read by index and up to a length asked for once: the list may be a
		// proxy, and its iterator may never end.
		const given: unknown = Array.isArray( input ) && input.length;
		length = typeof given === 'number' ? given : 0;
	} catch {
		// A revoked proxy.
	}
	for ( let index = 0; index < length && index < MAX_ITEMS; index++ ) {
		let entry: unknown;
		try {
			entry = ( input as unknown[] )[ index ];
		} catch {
			// A getter that throws. The entry is invalid.
		}
		entries.push( readItem( entry, options, elements, () => foreign++ ) );
	}
	if ( foreign ) {
		report(
			'warn',
			'a text track has to be on the origin of the page. Left out:',
			foreign
		);
	}
	if ( length > MAX_ITEMS ) {
		report( 'warn', 'the list of items is too long. Used:', MAX_ITEMS );
	}
	return Object.freeze( entries );
}

/**
 * The text of a caption that has something to read, or an empty text. That is
 * also the answer for an element: only its page knows what it says.
 */
export const captionText = (
	item?: Pick< ZenLightboxItem, 'caption' >
): string =>
	isLabelText( item?.caption, MAX_CAPTION_LENGTH ) ? item!.caption : '';
