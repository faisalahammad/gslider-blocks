import { MAX_ITEMS } from './core/constants.js';
import { normalizeItems } from './core/items.js';
import { createCore } from './core/lightbox.js';
import { readKeys, reportIgnored, type FunctionSpec } from './core/options.js';
import { report } from './core/report.js';
import type {
	ZenLightboxInstance,
	ZenLightboxItem,
	ZenLightboxOptions,
} from './core/types.js';
import { safeSrcset, safeUrl } from './core/url.js';

export interface BindOptions extends Omit< ZenLightboxOptions, 'items' > {
	/**
	 * Which elements inside the root open the lightbox. `a[href]` when the root
	 * has the attribute `data-zenlightbox`, else `[data-zenlightbox]`. Never
	 * build it from content.
	 */
	selector?: string;
	/** Makes the item of an element. Null leaves the element out. */
	getItem?: ( trigger: HTMLElement ) => ZenLightboxItem | null;
	/** Two elements with one address are one item. True by default. */
	unique?: boolean;
	/**
	 * Listens in the capture phase and keeps a click that opened from every
	 * later listener, for a page with a second script on the same links.
	 */
	capture?: boolean;
}

export interface GalleryBinding {
	readonly lightbox: ZenLightboxInstance;
	/** Removes the listener and destroys the lightbox. */
	destroy(): void;
}

const BIND_OPTIONS = {
	selector: { type: 'string', max: Infinity },
	getItem: { type: 'function' } as FunctionSpec<
		NonNullable< BindOptions[ 'getItem' ] >
	>,
	unique: { type: 'boolean', default: true },
	capture: { type: 'boolean', default: false },
} as const;

const ATTRIBUTE = 'data-zenlightbox';
const TYPES = [ 'image', 'video', 'youtube', 'vimeo' ] as const;

// A form of the page hides the methods of its element behind its fields.
const { matches, closest, querySelectorAll, hasAttribute } =
	typeof Element === 'function'
		? Element.prototype
		: ( {} as Record< string, never > );

/** The options for the lightbox. A getter is not read here. */
function withoutOwn( options: unknown ): ZenLightboxOptions {
	try {
		if ( options && typeof options === 'object' ) {
			const rest: PropertyDescriptorMap =
				Object.getOwnPropertyDescriptors( options );
			for ( const name of [ ...Object.keys( BIND_OPTIONS ), 'items' ] ) {
				delete rest[ name ];
			}
			return Array.isArray( options )
				? {}
				: Object.defineProperties( {}, rest );
		}
	} catch {
		// A proxy that throws.
	}
	return {};
}

/** A whole number, or undefined. The list checks its size. */
const toNumber = ( text: string | null ) =>
	text && /^\d{1,6}$/.test( text ) ? Number( text ) : undefined;

/**
 * Reads an item from the attributes of an element. They are content, so each
 * address is checked here and never may be a local one, whatever the options
 * of the lightbox say.
 */
function readTrigger( trigger: HTMLElement ): ZenLightboxItem {
	const read = ( name: string ) =>
		trigger.getAttribute( `${ ATTRIBUTE }-${ name }` );
	const image = trigger.querySelector( 'img' );
	const given = read( 'type' );
	const type = TYPES.find( ( name ) => name === given );
	const isKnown = given === null || !! type;
	const src = read( 'src' ) ?? trigger.getAttribute( 'href' );
	const thumb = read( 'thumb' ) ?? ( image?.currentSrc || image?.src );
	return {
		type,
		src: ( isKnown && safeUrl( src, 'image' ) ) || '',
		srcset: safeSrcset( read( 'srcset' ) ) ?? undefined,
		sizes: read( 'sizes' ) ?? undefined,
		alt: read( 'alt' ) ?? image?.getAttribute( 'alt' ) ?? undefined,
		caption: read( 'caption' ) ?? undefined,
		thumb: safeUrl( thumb, 'thumb' ) ?? undefined,
		width: toNumber( read( 'width' ) ),
		height: toNumber( read( 'height' ) ),
		poster: safeUrl( read( 'poster' ), 'poster' ) ?? undefined,
	} as ZenLightboxItem;
}

/**
 * Opens a lightbox from the links inside one element. It adds one listener to
 * it and reads the links at each click, so a link that is added later works too.
 * Never throws.
 */
export function bindGallery(
	root: HTMLElement,
	options?: BindOptions
): GalleryBinding {
	const dropped: string[] = [];
	const own = readKeys( options, BIND_OPTIONS, dropped );
	const { lightbox, openWith, allowLocal } = createCore(
		withoutOwn( options )
	);
	const controller = new AbortController();
	const isBound =
		typeof HTMLElement === 'function' && root instanceof HTMLElement;
	const { getItem = readTrigger, unique, capture } = own;
	let { selector } = own;
	if ( selector !== undefined && isBound ) {
		try {
			matches.call( root, selector );
		} catch {
			dropped.push( 'selector' );
			selector = undefined;
		}
	}
	reportIgnored( dropped );

	/** The elements that open the lightbox, in the order of the page. */
	function findTriggers( wanted: string, group: string ) {
		return [ ...querySelectorAll.call( root, wanted ) ].filter(
			( element ): element is HTMLElement =>
				element instanceof HTMLElement &&
				( element.getAttribute( ATTRIBUTE ) ?? '' ) === group
		);
	}

	/** The items of a group and the place of one trigger, or null for none. */
	function readGallery( triggers: HTMLElement[], clicked: HTMLElement ) {
		const items: ZenLightboxItem[] = [];
		const places = new Map< string, number >();
		let index = -1;
		for ( const trigger of triggers ) {
			const given: unknown = getItem( trigger );
			if ( given === null || given === undefined ) {
				continue;
			}
			// Read once, and the address as the browser has it.
			const [ entry ] = normalizeItems( [ given ], { allowLocal } );
			const { item, error } = entry!;
			const { type, src, videoId, videoHash } = item as {
				readonly [ name: string ]: unknown;
			};
			const key =
				unique && ! error && ( src || videoId )
					? JSON.stringify( [ type, src, videoId, videoHash ] )
					: '';
			let place = places.get( key );
			if ( place === undefined ) {
				place = items.length;
				items.push( { ...item, opener: trigger } );
				if ( key ) {
					places.set( key, place );
				}
			}
			if ( trigger === clicked ) {
				index = place;
			}
		}
		// The list ends there, and the link still opens its file.
		return index < 0 || index >= MAX_ITEMS ? null : { items, index };
	}

	/** Returns whether the lightbox opened. */
	function openFrom( event: MouseEvent ) {
		const { target, button, ctrlKey, metaKey, shiftKey, altKey } = event;
		if (
			event.defaultPrevented ||
			button ||
			ctrlKey ||
			metaKey ||
			shiftKey ||
			altKey ||
			! ( target instanceof Element )
		) {
			return false;
		}
		const wanted =
			selector ??
			( hasAttribute.call( root, ATTRIBUTE )
				? 'a[href]'
				: `[${ ATTRIBUTE }]` );
		const trigger = closest.call( target, wanted );
		if (
			! ( trigger instanceof HTMLElement ) ||
			trigger === root ||
			! Node.prototype.contains.call( root, trigger )
		) {
			return false;
		}
		const group = trigger.getAttribute( ATTRIBUTE ) ?? '';
		const gallery = readGallery( findTriggers( wanted, group ), trigger );
		if ( ! gallery ) {
			return false;
		}
		lightbox.setItems( gallery.items );
		return openWith( gallery.index, { opener: trigger }, event );
	}

	if ( isBound ) {
		EventTarget.prototype.addEventListener.call(
			root,
			'click',
			( event ) => {
				try {
					if ( openFrom( event as MouseEvent ) ) {
						event.preventDefault();
						if ( capture ) {
							event.stopImmediatePropagation();
						}
					}
				} catch ( error ) {
					report( 'error', 'a click could not be read.', error );
				}
			},
			{ capture, signal: controller.signal }
		);
	}
	return Object.freeze( {
		lightbox,
		destroy() {
			controller.abort();
			lightbox.destroy();
		},
	} );
}
