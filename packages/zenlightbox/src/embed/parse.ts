import { MAX_URL_LENGTH } from '../core/constants.js';

/** Which video an address names. Holds no part of the address besides. */
export type ParsedVideo =
	| { provider: 'youtube'; id: string }
	/** `hash` is there for an unlisted video. */
	| { provider: 'vimeo'; id: string; hash?: string };

/** The only two origins a player frame can have. */
export const EMBED_ORIGINS = {
	youtube: 'https://www.youtube-nocookie.com',
	vimeo: 'https://player.vimeo.com',
} as const;

/** Latest start of a video, in seconds: one day. */
export const MAX_VIDEO_START = 86400;

/** A host name has to equal one of these. A part of a name is no match. */
const YOUTUBE_HOSTS: ReadonlySet< string > = new Set( [
	'youtube.com',
	'www.youtube.com',
	'm.youtube.com',
	'music.youtube.com',
	'youtu.be',
	'youtube-nocookie.com',
	'www.youtube-nocookie.com',
] );
const VIMEO_HOSTS: ReadonlySet< string > = new Set( [
	'vimeo.com',
	'www.vimeo.com',
	'player.vimeo.com',
] );

/**
 * Two words have the length of an ID: YouTube's player takes them for a playlist
 * and for the live stream of a channel, which need more than an ID.
 */
const YOUTUBE_ID = /^(?!videoseries$|live_stream$)[A-Za-z0-9_-]{11}$/;
const VIMEO_ID = /^[0-9]{1,12}$/;
const VIMEO_HASH = /^[0-9a-f]{6,16}$/;

/** What comes before the ID in the path of a YouTube address. */
const YOUTUBE_PATH = /^\/(?:embed|shorts|live|v)\/([^/]+)/;

/**
 * The shapes of a Vimeo path: the ID, and the part after it. The number of a
 * showcase or an album is no ID.
 */
const VIMEO_PATH =
	/^\/(?:video\/|manage\/videos\/|(?:channels|ondemand)\/[^/]+\/|groups\/[^/]+\/videos\/|(?:showcase|album)\/[0-9]+\/video\/)?([0-9]+)(?:\/([^/]*)|$)/;

/** Every answer of this file comes from here, so every part of it is checked. */
function checkVideo(
	provider: unknown,
	id: unknown,
	hash?: unknown
): ParsedVideo | null {
	if ( typeof id !== 'string' ) {
		return null;
	}
	if ( provider === 'youtube' ) {
		return YOUTUBE_ID.test( id ) ? { provider, id } : null;
	}
	if ( provider !== 'vimeo' || ! VIMEO_ID.test( id ) ) {
		return null;
	}
	if ( hash === undefined ) {
		return { provider, id };
	}
	return typeof hash === 'string' && VIMEO_HASH.test( hash )
		? { provider, id, hash }
		: null;
}

/**
 * Says which YouTube or Vimeo video an absolute address names, or null. Never
 * throws and asks for nothing.
 */
export function parseVideoUrl( value: unknown ): ParsedVideo | null {
	try {
		const text = typeof value === 'string' ? value.trim() : '';
		if ( ! text || text.length > MAX_URL_LENGTH ) {
			return null;
		}
		const url = new URL( text );
		const { protocol, hostname, searchParams } = url;
		if (
			( protocol !== 'https:' && protocol !== 'http:' ) ||
			url.username ||
			url.password ||
			url.port
		) {
			return null;
		}
		const path = url.pathname.replace( /\/+/g, '/' );
		if ( YOUTUBE_HOSTS.has( hostname ) ) {
			let id: string | null | undefined;
			if ( hostname === 'youtu.be' ) {
				id = path.split( '/' )[ 1 ];
			} else if ( /^\/watch\/?$/.test( path ) ) {
				id = searchParams.get( 'v' );
			} else {
				id = YOUTUBE_PATH.exec( path )?.[ 1 ];
			}
			return checkVideo( 'youtube', id );
		}
		if ( VIMEO_HOSTS.has( hostname ) ) {
			const [ , id, next = '' ] = VIMEO_PATH.exec( path ) ?? [];
			const inPath = VIMEO_HASH.test( next ) ? next : undefined;
			// An empty "h" is none. A bad one is not replaced by the path.
			return checkVideo( 'vimeo', id, searchParams.get( 'h' ) || inPath );
		}
	} catch {
		// No address, or a page that has broken a function of the browser.
	}
	return null;
}

/**
 * The video of an item: from `videoId` and `videoHash` when there is a
 * `videoId`, otherwise from `src`, which has to be absolute. Null when a given
 * field is wrong or the address is one of the other provider.
 */
export function readVideoItem( {
	type,
	src,
	videoId,
	videoHash,
}: {
	readonly type?: string | undefined;
	readonly src?: string | undefined;
	readonly videoId?: string | undefined;
	readonly videoHash?: string | undefined;
} ): ParsedVideo | null {
	if ( videoId !== undefined ) {
		return checkVideo( type, videoId, videoHash );
	}
	const video = parseVideoUrl( src );
	return video?.provider === type && checkVideo( type, video?.id, videoHash )
		? video
		: null;
}

/**
 * The address of the player: one of two origins, the ID, which is checked once
 * more, and a fixed list of parameters. An empty text when the video is wrong.
 * The player starts at once, so load it only after a press on play.
 */
export function buildPlayerUrl(
	video: ParsedVideo,
	options: { readonly start?: number | undefined } = {}
): string {
	try {
		const { provider, id } = video;
		// Own keys only: a page may have changed Object.prototype.
		const hash = Object.hasOwn( video, 'hash' )
			? ( video as { hash?: unknown } ).hash
			: undefined;
		const checked = checkVideo( provider, id, hash );
		if ( ! checked ) {
			return '';
		}
		const isYouTube = checked.provider === 'youtube';
		const url = new URL(
			`/${ isYouTube ? 'embed' : 'video' }/${ checked.id }`,
			EMBED_ORIGINS[ checked.provider ]
		);
		const { searchParams } = url;
		searchParams.set( 'autoplay', '1' );
		if ( isYouTube ) {
			searchParams.set( 'playsinline', '1' );
			searchParams.set( 'rel', '0' );
			const start = Object.hasOwn( options, 'start' ) && options.start;
			if (
				typeof start === 'number' &&
				Number.isInteger( start ) &&
				start >= 0 &&
				start <= MAX_VIDEO_START
			) {
				searchParams.set( 'start', String( start ) );
			}
		} else {
			searchParams.set( 'dnt', '1' );
			if ( typeof hash === 'string' ) {
				searchParams.set( 'h', hash );
			}
		}
		return url.href;
	} catch {
		// A video that cannot be read.
		return '';
	}
}
