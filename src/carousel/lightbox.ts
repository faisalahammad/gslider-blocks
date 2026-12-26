/**
 * Opens the ZenLightbox library from the links of a slider on the page.
 *
 * The library is found on the window at the moment of a click. Without it,
 * or when anything goes wrong, the click is left alone and the link opens
 * the image file, as it does with no script at all.
 *
 * What differs per block comes in through the settings: which links open the
 * lightbox, their items, and on which devices it is on.
 */

import type { SwiperConstructor } from '@Utils/animation-utils';
import type { MotionControl } from './motionControl';
import type { Device, SwiperElement } from './types';

/** An option of the library, such as `counter`. */
type Options = Record< string, unknown >;

type LightboxEvent = 'open' | 'change' | 'beforeclose' | 'close';

interface Lightbox {
	setItems: ( items: LightboxItem[] ) => void;
	open: ( index: number, options: { opener: HTMLElement } ) => boolean;
	on: (
		type: LightboxEvent,
		listener: ( event: { detail: { index: number } } ) => void
	) => void;
	destroy: () => void;
}

/** What is used of the library. */
export interface LightboxLibrary {
	isSupported: () => boolean;
	swiperEngine: ( options: { Swiper?: SwiperConstructor } ) => unknown;
	createLightbox: ( options: Options ) => Lightbox;
}

/** An item of the library. */
type LightboxItem = {
	alt?: string;
	thumb?: string;
	/** The element of the slide that opens the item. */
	opener?: HTMLElement;
} & (
	| { type: string; src: string; caption?: string }
	| { type: string; src: string; poster?: string }
	| { type: string; videoId: string; videoHash?: string; poster?: string }
);

interface LightboxEntry {
	item: LightboxItem;
	opener?: HTMLElement;
	/** Number of the slide the item belongs to. */
	slide: number;
}

/** What a callback of a block gets. */
interface ShownEntry {
	index: number;
	slide: number;
	opener?: HTMLElement;
}

type Callback = ( entry: ShownEntry ) => void;

interface CollectSettings {
	linkSelector: string;
	embedSelector?: string | null;
	skipSelector?: string | null;
	showCaption?: ( link: HTMLElement ) => boolean;
}

interface BindSettings {
	linkSelector?: string;
	getEntries?: ( wrapper: HTMLElement, link: HTMLElement ) => LightboxEntry[];
	isEnabled?: () => boolean;
	options?:
		| Options
		| ( ( click: { wrapper: HTMLElement; link: HTMLElement } ) => Options );
	motion?: MotionControl | null;
	onOpen?: Callback;
	onChange?: Callback;
	onBeforeClose?: Callback;
	onClose?: Callback;
}

/**
 * Attribute of a link that opens the lightbox, in the markup posts hold.
 * It names the library that came first; this is the one place it is written.
 */
export const LEGACY_GROUP_ATTRIBUTE = 'data-fslightbox';

/**
 * Attribute of a wrapper with the devices the lightbox is on for. The first
 * versions did not save it.
 */
export const DEVICES_ATTRIBUTE = 'data-slide-lightbox';

/** Attribute of a wrapper with the translated labels, as JSON. */
export const LABELS_ATTRIBUTE = 'data-gslider-lightbox-labels';

/** Attribute of a wrapper that stays with the earlier lightbox. */
export const LEGACY_FLAG_ATTRIBUTE = 'data-gslider-legacy-lightbox';

/** Who holds the motion of a slider while its lightbox is open. */
const HOLD_REASON = 'lightbox';

const DEVICES: Device[] = [ 'Desktop', 'Tablet', 'Mobile' ];

/** Attribute Swiper gives each slide of a loop: its place before any move. */
const LOOP_INDEX_ATTRIBUTE = 'data-swiper-slide-index';

/** Wrappers that have their listener. */
const boundWrappers = new WeakSet< Element >();

/**
 * The library, when this page can use it. Call it at click time: its script
 * is deferred, and no view script waits for it.
 *
 * @param view   Window of the slider.
 * @param Swiper Swiper the lightbox would run on.
 * @return The library, or null.
 */
export const getLightboxLibrary = (
	view: Window | null = window,
	Swiper = view?.Swiper
) => {
	const library = view?.ZenLightbox;
	try {
		return typeof library?.createLightbox === 'function' &&
			typeof library.swiperEngine === 'function' &&
			typeof Swiper === 'function' &&
			library.isSupported() === true
			? library
			: null;
	} catch ( error ) {
		return null;
	}
};

/**
 * The translated labels that PHP printed on the wrapper.
 *
 * @param wrapper Slider wrapper.
 * @return Texts by label name; empty without a valid attribute.
 */
export const readLightboxLabels = ( wrapper: Element ) => {
	try {
		const labels = JSON.parse( wrapper.getAttribute( LABELS_ATTRIBUTE )! );
		return Array.isArray( labels ) || typeof labels !== 'object'
			? {}
			: Object.fromEntries(
					Object.entries( labels ?? {} ).filter(
						( [ , text ] ) => typeof text === 'string'
					)
			  );
	} catch ( error ) {
		return {};
	}
};

/**
 * The devices the lightbox is on for.
 *
 * @param wrapper Slider wrapper.
 * @return Device names; all of them when none was saved.
 */
export const getLightboxDevices = ( wrapper: Element ) => {
	const saved = wrapper.getAttribute( DEVICES_ATTRIBUTE )?.trim();
	return saved
		? DEVICES.filter( ( device ) =>
				saved.split( /\s+/ ).includes( device )
		  )
		: [ ...DEVICES ];
};

/**
 * An image item from a saved link. Addresses are passed on as saved: the
 * library checks each one.
 *
 * @param link            Link to an image file.
 * @param options         Options.
 * @param options.caption Whether to pass the caption.
 * @return Item, or null when the link opens no image.
 */
export const linkToItem = (
	link: HTMLElement,
	{ caption = true }: { caption?: boolean } = {}
): LightboxItem | null => {
	const src = link.getAttribute( 'href' );
	const type = link.getAttribute( 'data-type' ) || 'image';
	if ( ! src || type !== 'image' ) {
		return null;
	}
	const image = link.querySelector( 'img' );
	return {
		type,
		src,
		alt: image?.getAttribute( 'alt' ) ?? undefined,
		caption:
			( caption && link.getAttribute( 'data-caption' ) ) || undefined,
		thumb: getImageAddress( image, image?.currentSrc || image?.src ),
		opener: link,
	};
};

/**
 * Where the address of an image may be. A script that loads images late
 * keeps it in one of the other two, with a placeholder in `src`.
 */
const ADDRESS_ATTRIBUTES = [ 'src', 'data-src', 'data-lazy-src' ];

/**
 * The address of an image of the slide, without a placeholder.
 *
 * @param image Image.
 * @param first Address to take before those of the attributes.
 * @return The first address of a web page or file.
 */
const getImageAddress = ( image: HTMLImageElement | null, first?: string ) =>
	[
		first,
		...ADDRESS_ATTRIBUTES.map( ( name ) => image?.getAttribute( name ) ),
	].find( ( address ): address is string => {
		try {
			return (
				!! address &&
				/^https?:$/.test( new URL( address, image!.baseURI ).protocol )
			);
		} catch ( error ) {
			return false;
		}
	} );

/**
 * A video item from a saved video box, see embedVideo.ts.
 *
 * @param box Video box.
 * @return Item, or null for another type or without an ID.
 */
export const embedToItem = ( box: Element ): LightboxItem | null => {
	const id = box.getAttribute( 'data-embed-id' );
	if ( ! id ) {
		return null;
	}
	let video;
	switch ( box.getAttribute( 'data-embed-type' ) ) {
		case 'youtube':
			video = { type: 'youtube', videoId: id };
			break;
		case 'vimeo': {
			// An unlisted video is saved as "id/hash".
			const [ videoId, videoHash ] = id.split( '/' );
			video = { type: 'vimeo', videoId, videoHash };
			break;
		}
		case 'file':
			video = { type: 'video', src: id };
			break;
		default:
			return null;
	}
	const poster = box.querySelector< HTMLImageElement >(
		'.gslider-embed-video-poster'
	);
	return {
		...video,
		poster: getImageAddress( poster ),
		alt: poster?.getAttribute( 'alt' ) ?? undefined,
		// Not `src` of the element: without an address that is the page itself.
		thumb: getImageAddress( poster, poster?.currentSrc ),
		opener:
			box.querySelector< HTMLElement >( '.gslider-embed-video-play' ) ??
			undefined,
	};
};

/**
 * The entries of a slider for bindSliderLightbox(), in the order of its
 * slides.
 *
 * A loop moves the slides around. While each one carries its own number,
 * that is the order, and `slide` is a number for slideToLoop(). Otherwise it
 * is the order of the page, and `slide` is one for slideTo().
 *
 * @param wrapper                Slider wrapper.
 * @param settings               What the block passes.
 * @param settings.linkSelector  Links to image files.
 * @param settings.embedSelector Video boxes.
 * @param settings.skipSelector  Parts to leave out.
 * @param settings.showCaption   `( link ) => boolean`: whether
 *                               the caption of a link is passed.
 * @return Entries.
 */
export const collectItems = (
	wrapper: HTMLElement,
	{
		linkSelector,
		embedSelector = null,
		skipSelector = null,
		showCaption = () => true,
	}: CollectSettings
): LightboxEntry[] => {
	const track = wrapper.querySelector( '.swiper-wrapper' );
	const slides = [ ...( track?.children ?? [] ) ].filter( ( child ) =>
		child.matches( '.swiper-slide' )
	);
	const isLoop = slides.every( ( slide ) =>
		slide.hasAttribute( LOOP_INDEX_ATTRIBUTE )
	);

	const selector = [ linkSelector, embedSelector ]
		.filter( Boolean )
		.join( ', ' );
	const entries = slides.flatMap( ( slideEl, position ) => {
		const slide = isLoop
			? Number( slideEl.getAttribute( LOOP_INDEX_ATTRIBUTE ) )
			: position;
		return [
			...slideEl.querySelectorAll< HTMLElement >( selector ),
		].flatMap( ( element ) => {
			if (
				// A slider inside a slide has its own lightbox.
				element.closest( '.swiper-wrapper' ) !== track ||
				( skipSelector && element.closest( skipSelector ) )
			) {
				return [];
			}
			const item =
				embedSelector && element.matches( embedSelector )
					? embedToItem( element )
					: linkToItem( element, {
							caption: !! showCaption( element ),
					  } );
			return item ? [ { item, opener: item.opener, slide } ] : [];
		} );
	} );
	return entries.sort( ( a, b ) => a.slide - b.slide );
};

/**
 * Whether two option objects hold the same values.
 *
 * @param a Options.
 * @param b Options.
 * @return True when every own key has the same value in both.
 */
const isSame = ( a: Options, b: Options ) => {
	const keys = Object.keys( a );
	return (
		keys.length === Object.keys( b ).length &&
		keys.every(
			( key ) =>
				Object.hasOwn( b, key ) && Object.is( a[ key ], b[ key ] )
		)
	);
};

/**
 * Whether the click on a link ended a drag of its slider.
 *
 * `allowClick` alone does not tell: in a slider that cannot be dragged,
 * Swiper sets it to false for any movement while the button is down.
 *
 * @param link Link.
 * @return True after a drag.
 */
const isAfterDrag = ( link: Element ) => {
	const swiper = link.closest< SwiperElement >( '.swiper' )?.swiper;
	return !! swiper?.allowTouchMove && swiper.allowClick === false;
};

/**
 * Cancel a click and keep it from every other listener.
 *
 * @param event Click.
 */
const takeClick = ( event: Event ) => {
	event.preventDefault();
	event.stopImmediatePropagation();
};

/**
 * Open the lightbox on a click on a link of the slider.
 *
 * An entry is `{ item, opener, slide }`: an item of the library, the link
 * that opens it, and the slide it belongs to. The callbacks get
 * `{ index, slide, opener }` of the entry that is shown.
 *
 * @param wrapper                Slider wrapper.
 * @param settings               What the block passes.
 * @param settings.linkSelector  Links that open the lightbox.
 * @param settings.getEntries    `( wrapper, link ) => entries`,
 *                               called at each click. By default
 *                               every link of the slider.
 * @param settings.isEnabled     False leaves the click alone.
 * @param settings.options       Options of the library, or
 *                               `( { wrapper, link } ) => options`,
 *                               called at each click.
 * @param settings.motion        Motion control of the slider,
 *                               held while the lightbox is open.
 * @param settings.onOpen        After the lightbox opened.
 * @param settings.onChange      After it moved to another item.
 * @param settings.onBeforeClose Before it closes, with focus
 *                               still in it. Not when a script
 *                               takes the dialog away.
 * @param settings.onClose       After it closed.
 * @return Null when the wrapper is bound already
 *                                    or stays with the earlier lightbox.
 */
export const bindSliderLightbox = (
	wrapper: HTMLElement,
	{
		linkSelector = `a[${ LEGACY_GROUP_ATTRIBUTE }]`,
		getEntries = ( slider ) => collectItems( slider, { linkSelector } ),
		isEnabled = () => true,
		options = {},
		motion = null,
		onOpen,
		onChange,
		onBeforeClose,
		onClose,
	}: BindSettings = {}
) => {
	if (
		boundWrappers.has( wrapper ) ||
		wrapper.hasAttribute( LEGACY_FLAG_ATTRIBUTE )
	) {
		return null;
	}
	boundWrappers.add( wrapper );

	const view = wrapper.ownerDocument.defaultView;
	// The one there is now. A theme may put another version in its place
	// later, and the lightbox must not run on that one.
	let Swiper = view?.Swiper;
	let lightbox: Lightbox | null = null;
	let usedOptions: Options | null = null;
	let entries: LightboxEntry[] = [];
	let openedBy: HTMLElement | null = null;
	let isHolding = false;

	const release = () => {
		if ( isHolding ) {
			isHolding = false;
			motion!.release( HOLD_REASON );
		}
	};

	/**
	 * The lightbox of this slider: the one there is, unless an option changed.
	 *
	 * @param library Library.
	 * @param given   Options of this open.
	 * @return Lightbox.
	 */
	const getLightbox = ( library: LightboxLibrary, given: Options ) => {
		// The caller sets these three itself.
		const { engine, labels, returnFocus, ...own } = given ?? {};
		if ( lightbox && isSame( own, usedOptions! ) ) {
			return lightbox;
		}
		lightbox?.destroy();
		// createLightbox() may throw: the next click then tries again.
		lightbox = null;
		lightbox = library.createLightbox( {
			...own,
			engine: library.swiperEngine( { Swiper } ),
			labels: readLightboxLabels( wrapper ),
			// To the link of the item shown last.
			returnFocus: 'current',
		} );
		usedOptions = own;

		// One listener for each step: when a callback of the block throws,
		// the library goes on with the next listener.
		const tell = ( type: LightboxEvent, callback?: Callback ) => {
			if ( callback ) {
				lightbox!.on( type, ( { detail: { index } } ) => {
					const { slide, opener } = entries[ index ];
					callback( { index, slide, opener } );
				} );
			}
		};
		tell( 'open', onOpen );
		lightbox.on( 'open', () => {
			// After onOpen, which may start the motion again.
			if ( motion?.hasMotion() ) {
				isHolding = motion.hold( HOLD_REASON );
			}
		} );
		tell( 'change', onChange );
		tell( 'beforeclose', onBeforeClose );
		lightbox.on( 'close', () => {
			// The link of the item shown last could not take focus. Before
			// onClose, so that the block has the last word.
			if ( ! wrapper.contains( wrapper.ownerDocument.activeElement ) ) {
				openedBy?.focus( { preventScroll: true } );
			}
		} );
		tell( 'close', onClose );
		lightbox.on( 'close', release );
		return lightbox;
	};

	const openFromClick = ( event: MouseEvent ) => {
		if (
			event.button !== 0 ||
			event.ctrlKey ||
			event.metaKey ||
			event.shiftKey ||
			event.altKey
		) {
			return;
		}
		const link = ( event.target as Element ).closest?.< HTMLElement >(
			linkSelector
		);
		if ( ! link || ! wrapper.contains( link ) || ! isEnabled() ) {
			return;
		}
		// Before the drag: without the library no click is touched.
		if ( typeof Swiper !== 'function' ) {
			Swiper = view?.Swiper;
		}
		const library = getLightboxLibrary( view, Swiper );
		if ( ! library ) {
			return;
		}
		if ( isAfterDrag( link ) ) {
			// Swiper prevents this click too, but it does not always stop it,
			// and a second script on the link may not look at that.
			takeClick( event );
			return;
		}
		const found = getEntries( wrapper, link );
		const index = found.findIndex( ( { opener } ) => opener === link );
		if ( index < 0 ) {
			return;
		}
		const current = getLightbox(
			library,
			typeof options === 'function'
				? options( { wrapper, link } )
				: options
		);
		entries = found;
		openedBy = link;
		current.setItems( entries.map( ( { item } ) => item ) );
		if ( current.open( index, { opener: link } ) === true ) {
			takeClick( event );
		}
	};

	const onClick = ( event: MouseEvent ) => {
		try {
			openFromClick( event );
		} catch ( error ) {
			// eslint-disable-next-line no-console
			console.error( 'Error opening the lightbox:', error );
		}
	};

	// Capture on the wrapper runs before the listeners on the link itself.
	wrapper.addEventListener( 'click', onClick, true );

	let isBound = true;
	return {
		destroy() {
			if ( ! isBound ) {
				return;
			}
			isBound = false;
			wrapper.removeEventListener( 'click', onClick, true );
			lightbox?.destroy();
			release();
			boundWrappers.delete( wrapper );
		},
	};
};
