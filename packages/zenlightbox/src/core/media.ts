import { LOADER_DELAY } from './constants.js';
import { createElement, setAttr, setText, setUrl } from './dom.js';
import { drawIcon, type Icons } from './icons.js';
import type {
	ErrorReason,
	ImageItem,
	ZenLightboxItem,
	ZenLightboxOptions,
} from './types.js';

type Item = Readonly< ZenLightboxItem >;

/** What `ready` may reject with. Anything else counts as `network`. */
const REASONS: readonly unknown[] = [
	'invalid',
	'unsupported',
	'network',
	'timeout',
] satisfies ErrorReason[];

/** Shows the items of one type. */
export interface ItemRenderer {
	render( item: Item, holder: HTMLElement ): RenderedItem;
}

/** What a renderer has put into a holder. */
export interface RenderedItem {
	readonly element: HTMLElement;
	/**
	 * Resolves when the item can be shown and rejects with an ErrorReason when
	 * it cannot. Its answer after destroy() is not heard.
	 */
	readonly ready: Promise< void >;
	/** The item became the current one. */
	activate?(): void;
	/** It is no longer the current one. */
	deactivate?(): void;
	/**
	 * A new list is about to replace the slides. A frame would load again in
	 * another one, without a press of the visitor.
	 */
	beforeMove?(): void;
	destroy(): void;
}

interface ImageOptions {
	readonly referrerPolicy: NonNullable<
		ZenLightboxOptions[ 'referrerPolicy' ]
	>;
	readonly allowLocal: boolean;
}

/** Waits for the pixels, so that showing the image holds up no frame. */
async function decode( image: HTMLImageElement ) {
	try {
		await image.decode?.();
	} catch ( error ) {
		// Some browsers refuse a very large image that they can show.
		if ( ! image.complete || ! image.naturalWidth ) {
			throw error;
		}
	}
}

/** The stylesheet works out the box from it, also before the file came. */
export function setMediaSize(
	{ style }: HTMLElement,
	width: number,
	height: number
) {
	style.setProperty(
		'--zenlightbox-media-ratio',
		`${ width } / ${ height }`
	);
	style.setProperty( '--zenlightbox-media-width', `${ width }px` );
}

/** Puts an image into its holder and asks for the file. */
export function renderImage(
	item: Readonly< ImageItem >,
	holder: HTMLElement,
	{ referrerPolicy, allowLocal }: ImageOptions
): RenderedItem {
	const { alt = '', width, height, sizes, srcset } = item;
	const element = createElement( 'div', 'zenlightbox-media' );
	const image = createElement( 'img', 'zenlightbox-image' );
	const controller = new AbortController();
	const { signal } = controller;

	// The browser chooses the file once all of them are there: `src` is last.
	setAttr( image, 'alt', alt );
	setAttr( image, 'decoding', 'async' );
	setAttr( image, 'referrerpolicy', referrerPolicy );
	if ( width && height ) {
		setAttr( image, 'width', width );
		setAttr( image, 'height', height );
		setMediaSize( element, width, height );
	}
	setAttr( image, 'sizes', sizes ?? false );
	setAttr( image, 'srcset', srcset ?? false );

	element.append( image );
	holder.append( element );

	const ready = new Promise< void >( ( resolve, reject ) => {
		const fail = () => ! signal.aborted && reject( 'network' );
		const listener = { once: true, signal };
		image.addEventListener( 'error', fail, listener );
		image.addEventListener(
			'load',
			() => {
				const { naturalWidth, naturalHeight } = image;
				// An SVG file may have a shape and no size, and nobody saw it.
				if ( naturalWidth && naturalHeight && ! element.offsetWidth ) {
					setMediaSize( element, naturalWidth, naturalHeight );
				}
				void decode( image ).then(
					() => ! signal.aborted && resolve(),
					fail
				);
			},
			listener
		);
		if ( ! setUrl( image, 'src', item.src, 'image', { allowLocal } ) ) {
			setAttr( image, 'srcset', false );
			reject( 'invalid' );
		}
	} );

	return {
		element,
		ready,
		destroy() {
			controller.abort();
			// Without an address the browser stops a download that still runs.
			setAttr( image, 'srcset', false );
			image.removeAttribute( 'src' );
			element.remove();
		},
	};
}

/**
 * The items that are kept ready: the current one, then its neighbours, the
 * nearest first and the next before the previous. No index comes twice.
 */
export function windowIndexes(
	index: number,
	count: number,
	preload: number,
	loop: boolean
): number[] {
	const found = new Set( [ index ] );
	for ( let step = 1; step <= preload; step++ ) {
		for ( const at of [ index + step, index - step ] ) {
			const next = loop ? ( ( at % count ) + count ) % count : at;
			if ( next >= 0 && next < count ) {
				found.add( next );
			}
		}
	}
	return [ ...found ];
}

export interface MediaOptions {
	readonly preload: number;
	readonly loop: boolean;
	/** Aborts at the end of the open. */
	readonly signal: AbortSignal;
	/** Longest wait for an item, in ms. */
	readonly timeout: number;
	readonly icons: Icons;
	readonly texts: Readonly< Record< 'loading' | 'error' | 'retry', string > >;
	/** Gives null for an item that nothing can show. */
	readonly render: ( item: Item, holder: HTMLElement ) => RenderedItem | null;
	/** The slide of an item. */
	readonly getHolder: ( index: number ) => HTMLElement;
	/** The item is ready to be seen. */
	readonly onLoad: ( index: number ) => void;
	/** The item has the error state. */
	readonly onError: ( index: number, reason: ErrorReason ) => void;
	/** The button to try again has focus, maybe, and goes. */
	readonly onRetry: () => void;
}

/** An item in its holder. */
interface Shown {
	/** Changes when a new list has the same item at another place. */
	index: number;
	readonly item: Item;
	readonly rendered: RenderedItem | null;
	state: 'loading' | 'loaded' | 'failed';
	/** The loading indicator or the error state. */
	notice: HTMLElement | null;
	timers: ReturnType< typeof setTimeout >[];
}

/** The fields that change what is in the holder. */
const FIELDS = [
	'type',
	'src',
	'srcset',
	'sizes',
	'alt',
	'width',
	'height',
	'videoId',
	'videoHash',
	'start',
	'poster',
	'sources',
	'tracks',
];

/** Whether two items give the same content. Two of the fields are lists. */
const isSame = ( a: Item, b: Item ) =>
	FIELDS.every(
		( key ) =>
			JSON.stringify( Reflect.get( a, key ) ) ===
			JSON.stringify( Reflect.get( b, key ) )
	) && Reflect.get( a, 'element' ) === Reflect.get( b, 'element' );

/** Neither of these tells a screen reader by itself: they are no live region. */
function buildLoader( name: string ) {
	const loader = createElement( 'div', 'zenlightbox-loader' );
	setAttr( loader, 'role', 'img' );
	setAttr( loader, 'aria-label', name );
	return loader;
}

function buildError( text: string, icons: Icons ) {
	const block = createElement( 'div', 'zenlightbox-error' );
	const message = createElement( 'p', 'zenlightbox-error-text' );
	setText( message, text );
	block.append( drawIcon( 'error', icons ), message );
	return block;
}

/**
 * Keeps the current item and its neighbours in their holders and every other
 * holder empty. The neighbours wait until the current item is there or failed.
 * An item that failed is asked for again by its button, or when the visitor
 * comes back from further away.
 */
export function createMedia( {
	preload,
	loop,
	signal,
	timeout,
	icons,
	texts,
	render,
	getHolder,
	onLoad,
	onError,
	onRetry,
}: MediaOptions ) {
	const shown = new Map< number, Shown >();
	let items: readonly Item[] = [];
	let index = 0;
	/** The one that was told that it is the current item. */
	let active: Shown | undefined;

	const wanted = () => windowIndexes( index, items.length, preload, loop );

	function mark( { index: at, state }: Shown ) {
		const { classList } = getHolder( at );
		classList.toggle( 'is-loading', state === 'loading' );
		classList.toggle( 'is-loaded', state === 'loaded' );
		classList.toggle( 'is-error', state === 'failed' );
	}

	const isShown = ( entry: Shown ) => shown.get( entry.index ) === entry;

	/** Ends the timers and takes the indicator or the error state away. */
	function tidy( entry: Shown ) {
		entry.timers.forEach( clearTimeout );
		entry.timers = [];
		entry.notice?.remove();
		entry.notice = null;
	}

	/** Takes everything of an item away. */
	function remove( entry: Shown ) {
		tidy( entry );
		entry.rendered?.destroy();
	}

	function notify( entry: Shown, notice: HTMLElement ) {
		entry.notice = notice;
		getHolder( entry.index ).append( notice );
	}

	function retry( entry: Shown ) {
		if ( ! isShown( entry ) ) {
			return;
		}
		// Before the button goes. A listener of the page may answer to it.
		onRetry();
		if ( isShown( entry ) ) {
			remove( entry );
			mount( entry.index );
			activate();
		}
	}

	/** Shows why there is nothing to see. */
	function fail( entry: Shown, reason: ErrorReason ) {
		remove( entry );
		entry.state = 'failed';
		mark( entry );
		const block = buildError( texts.error, icons );
		// Another try of the others cannot end in another way.
		if ( reason === 'network' || reason === 'timeout' ) {
			const button = createElement( 'button', 'zenlightbox-error-retry' );
			setAttr( button, 'type', 'button' );
			setText( button, texts.retry );
			button.addEventListener( 'click', () => retry( entry ), {
				signal,
			} );
			block.append( button );
		}
		notify( entry, block );
	}

	/** The load is over: without a reason the item can be seen. */
	function end( entry: Shown, reason?: ErrorReason ) {
		if ( ! isShown( entry ) || entry.state !== 'loading' ) {
			return;
		}
		if ( reason ) {
			fail( entry, reason );
		} else {
			tidy( entry );
			entry.state = 'loaded';
			mark( entry );
		}
		if ( entry.index === index ) {
			fill();
		}
		if ( reason ) {
			onError( entry.index, reason );
		} else {
			onLoad( entry.index );
		}
	}

	function mount( at: number ) {
		const item = items[ at ]!;
		// A refused item has an empty address, whatever its type.
		const isInvalid = 'src' in item && item.src === '';
		const rendered = isInvalid ? null : render( item, getHolder( at ) );
		if ( rendered && ! getHolder( at ).contains( rendered.element ) ) {
			getHolder( at ).append( rendered.element );
		}
		const entry: Shown = {
			index: at,
			item,
			rendered,
			state: 'loading',
			notice: null,
			timers: [],
		};
		shown.set( at, entry );
		if ( ! rendered ) {
			const reason = isInvalid ? 'invalid' : 'unsupported';
			fail( entry, reason );
			// After the `open` or the `change` that brought the visitor here.
			queueMicrotask( () => {
				if ( isShown( entry ) ) {
					onError( entry.index, reason );
				}
			} );
			return;
		}
		mark( entry );
		entry.timers = [
			setTimeout(
				() => notify( entry, buildLoader( texts.loading ) ),
				LOADER_DELAY
			),
			setTimeout( () => end( entry, 'timeout' ), timeout ),
		];
		rendered.ready.then(
			() => end( entry ),
			( reason ) =>
				end( entry, REASONS.includes( reason ) ? reason : 'network' )
		);
	}

	function fill() {
		for ( const at of wanted() ) {
			if ( ! shown.has( at ) ) {
				mount( at );
			}
			if ( shown.get( index )!.state === 'loading' ) {
				return;
			}
		}
	}

	/** Tells the items when another one is the current one. */
	function activate() {
		const entry = shown.get( index );
		if ( entry !== active ) {
			const before = active;
			active = entry;
			// What failed was taken away already.
			if ( before && isShown( before ) && before.state !== 'failed' ) {
				before.rendered?.deactivate?.();
			}
			if ( entry?.state !== 'failed' ) {
				entry?.rendered?.activate?.();
			}
		}
	}

	/** Empties the holders outside the window. */
	function drop( isDropped: ( entry: Shown ) => boolean = () => true ) {
		const kept = wanted();
		for ( const [ at, entry ] of shown ) {
			if ( ! kept.includes( at ) && isDropped( entry ) ) {
				shown.delete( at );
				remove( entry );
				getHolder( at ).classList.remove(
					'is-loading',
					'is-loaded',
					'is-error'
				);
			}
		}
	}

	return {
		/** Another item is the current one. The move there may still run. */
		show( next: number ) {
			index = next;
			// Nobody sees these leave, and a quick run through a long list must
			// not ask for every image on the way.
			drop( ( { state } ) => state === 'loading' );
			fill();
			activate();
		},

		/** The move is over. */
		settle: () => drop(),

		/** Another list comes. The items are still in their slides. */
		beforeReplace() {
			for ( const { state, rendered } of shown.values() ) {
				if ( state !== 'failed' ) {
					rendered?.beforeMove?.();
				}
			}
		},

		/**
		 * Shows another list, whose holders are there. An item that is in both
		 * lists moves into its new holder: it does not load or fade in again, and
		 * one that failed does not try again by itself.
		 */
		replace( list: readonly Item[], next: number ) {
			const before = [ ...shown.values() ];
			shown.clear();
			items = list;
			index = next;
			for ( const entry of before ) {
				const at = wanted().find(
					( place ) =>
						! shown.has( place ) &&
						isSame( entry.item, list[ place ]! )
				);
				if ( at === undefined ) {
					remove( entry );
				} else {
					entry.index = at;
					shown.set( at, entry );
					for ( const node of [
						entry.state !== 'failed' && entry.rendered?.element,
						entry.notice,
					] ) {
						if ( node ) {
							getHolder( at ).append( node );
						}
					}
					mark( entry );
				}
			}
			fill();
			activate();
		},

		/** The element of an item, or null while its holder is empty. */
		getElement( at: number ) {
			const entry = shown.get( at );
			return entry?.state === 'failed'
				? null
				: entry?.rendered?.element ?? null;
		},

		/** Takes every item away. */
		clear() {
			shown.forEach( remove );
			shown.clear();
			active = undefined;
		},
	};
}
