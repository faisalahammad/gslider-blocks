/* eslint-disable import/no-unresolved */
/**
 * WordPress dependencies
 */
import apiFetch from '@wordpress/api-fetch';
import {
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from '@wordpress/element';

/**
 * Internal dependencies
 */
import createFittedSwiper from '@Carousel/fitColumns';
import {
	applyPaginationStyle,
	bindScrollbar,
} from '@Carousel/paginationStyles';
import { applyAdaptiveHeight } from '@Carousel/adaptiveHeight';
import holdWhileEditing from '@Carousel/editorHold';
import {
	applyReducedMotionSwiperSettings,
	prefersReducedMotion,
} from '@Utils/animation-utils';
import type { NavigationOptions, Swiper, SwiperOptions } from 'swiper/types';
import type {
	Device,
	EditorSwiperProps,
	ProductCarouselAttributes,
	SliderParts,
	SliderShell,
} from '../types';

/** REST path of the slider the page builds (ProductSliderPreview). */
export const SLIDER_PATH = '/gslider/v1/product-carousel-slider';

/** Wait after the last change before asking for the slider, in ms. */
const FETCH_DELAY = 300;

/**
 * The same for the first slider and after a preset is chosen: the author
 * waits for it, and it only has to join changes made one after another.
 */
const SHORT_FETCH_DELAY = 30;

/** Breakpoint of the page's Swiper settings for each editor device. */
const DEVICE_BREAKPOINTS = { Desktop: '1025', Tablet: '768', Mobile: '0' };

/**
 * The page's Swiper settings for the device the editor previews. Swiper
 * reads its breakpoints from the window of its own script, which is the
 * editor's window, not the narrower canvas of the Tablet and Mobile
 * previews; so every breakpoint gets the previewed device's values, as
 * the Post Carousel editor does.
 *
 * @param settings   Swiper settings from the server.
 * @param deviceType Previewed device.
 * @return Settings for the editor.
 */
export const previewSettings = (
	settings: SwiperOptions,
	deviceType: Device
) => {
	const breakpoints = settings?.breakpoints || {};
	const chosen =
		breakpoints[ DEVICE_BREAKPOINTS[ deviceType ] ] ||
		breakpoints[ DEVICE_BREAKPOINTS.Desktop ];
	if ( ! chosen ) {
		return { ...settings };
	}
	return {
		...settings,
		breakpoints: Object.fromEntries(
			Object.keys( breakpoints ).map( ( width ) => [
				width,
				{ ...chosen },
			] )
		),
	};
};

/**
 * Whether the editor shows the desktop grid of the "Desktop Grid / Mobile
 * Carousel" mode. The page draws the grid with a 1025px media query, which
 * in the editor tests the canvas, usually narrower than that; the Desktop
 * preview gets the grid from the `editor-device-desktop` class instead, and
 * no Swiper runs, as in the Post Carousel editor.
 *
 * @param attributes Block attributes.
 * @param deviceType Previewed device.
 * @return True for the grid.
 */
export const showsEditorDesktopGrid = (
	attributes: ProductCarouselAttributes,
	deviceType: Device
) => attributes?.carouselMode === 'mobile-only' && deviceType === 'Desktop';

/**
 * Swiper finds a selector in its own document, the editor's, not the
 * canvas: give it the elements of the block instead.
 *
 * @param settings Swiper settings.
 * @param wrapper  Block wrapper.
 * @return Settings with elements.
 */
const withElements = ( settings: SwiperOptions, wrapper: HTMLElement ) => {
	const find = ( selector: NavigationOptions[ 'nextEl' ] ) => {
		if ( typeof selector !== 'string' ) {
			return selector;
		}
		// The selectors start with the block ID, which is the wrapper itself.
		const inner = selector.replace( /^\.\S*\s+/, '' );
		try {
			return wrapper.querySelector< HTMLElement >( inner ) || null;
		} catch ( error ) {
			return null;
		}
	};
	const next = { ...settings };
	if ( next.navigation && typeof next.navigation === 'object' ) {
		next.navigation = {
			...next.navigation,
			nextEl: find( next.navigation.nextEl ),
			prevEl: find( next.navigation.prevEl ),
		};
	}
	( [ 'pagination', 'scrollbar' ] as const ).forEach( ( key ) => {
		if ( next[ key ] && typeof next[ key ] === 'object' ) {
			next[ key ] = { ...next[ key ], el: find( next[ key ].el ) };
		}
	} );
	return next;
};

/**
 * Inserts server markup and returns the nodes it added.
 *
 * @param parent   Element to add to.
 * @param position `afterbegin` or `beforeend`.
 * @param html     Markup from the server.
 * @return Added nodes.
 */
const insert = (
	parent: HTMLElement,
	position: InsertPosition,
	html: string
) => {
	if ( ! html ) {
		return [];
	}
	const before = new Set( parent.childNodes );
	parent.insertAdjacentHTML( position, html );
	return [ ...parent.childNodes ].filter( ( node ) => ! before.has( node ) );
};

/**
 * The slider the page builds around the cards, from the server: Swiper
 * settings, wrapper classes, arrows, pagination and the play/pause button.
 *
 * @param attributes Block attributes.
 * @param count      Number of cards shown.
 * @return Slider parts, null
 *   without any, and whether the first answer is still to come.
 */
export const useSliderShell = (
	attributes: ProductCarouselAttributes,
	count: number
) => {
	// Undefined until the first answer, null after a failed request.
	const [ shell, setShell ] = useState< SliderShell | null >();
	// The generated CSS and the editor device do not change the slider.
	const { blockStyle, deviceType, ...rest } = attributes;
	const key = JSON.stringify( rest ) + '|' + count;

	useEffect( () => {
		let cancelled = false;
		// The selectors of the slider name the block ID: wait until the block
		// has one. Without cards there is no slider to ask for.
		if ( ! rest.blockId || ! count ) {
			return undefined;
		}
		const isAwaited =
			shell === undefined ||
			( shell && shell.presetStyle !== attributes.presetStyle );
		const timer = setTimeout(
			() => {
				apiFetch< SliderParts >( {
					path: SLIDER_PATH,
					method: 'POST',
					data: { attributes: rest, count },
				} )
					.then( ( response ) => {
						if ( ! cancelled ) {
							// A new version gives the slider a new element (see ProductPreview).
							setShell( {
								...response,
								version: Date.now(),
								presetStyle: attributes.presetStyle,
							} );
						}
					} )
					.catch( () => {
						// Without the slider the cards stay in a row, as before.
						if ( ! cancelled ) {
							setShell( null );
						}
					} );
			},
			isAwaited ? SHORT_FETCH_DELAY : FETCH_DELAY
		);
		return () => {
			cancelled = true;
			clearTimeout( timer );
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ key ] );

	return {
		shell: ( count && shell ) || null,
		isWaiting: shell === undefined,
	};
};

/**
 * The attributes the canvas shows. A preset changes the cards, their CSS
 * and the slider together, but the slider comes from the server a moment
 * later. Until it is there the canvas keeps the look it has, so it changes
 * once instead of showing the new cards in the old slider first. Without a
 * slider, before the first one or after a failed request, nothing waits.
 *
 * @param attributes Block attributes.
 * @param shell      Slider parts from useSliderShell().
 * @return Attributes to show.
 */
export const useShownAttributes = (
	attributes: ProductCarouselAttributes,
	shell: SliderShell | null
) => {
	const shown = useRef( attributes );
	if ( ! shell || shell.presetStyle === attributes.presetStyle ) {
		shown.current = attributes;
	}
	return shown.current;
};

/**
 * Starts Swiper on the editor preview with the page's settings, and stops
 * it before the preview changes. While the block is selected the autoplay
 * holds, as in the Post Carousel editor.
 *
 * @param args            Arguments.
 * @param args.swiperRef  Ref of the `.swiper` element.
 * @param args.shell      Slider parts from useSliderShell().
 * @param args.deviceType Previewed device.
 * @param args.isHeld     Whether the autoplay holds.
 * @param args.rebuildKey Changes when the slides change.
 */
export const useEditorSwiper = ( {
	swiperRef,
	shell,
	deviceType,
	isHeld,
	rebuildKey,
}: EditorSwiperProps ) => {
	const swiperInstance = useRef< Swiper | null >( null );
	const isHeldRef = useRef( isHeld );
	isHeldRef.current = isHeld;

	useEffect( () => {
		holdWhileEditing( swiperInstance.current, isHeld );
	}, [ isHeld ] );

	// Before the browser paints, so the cards never show without their slider.
	useLayoutEffect( () => {
		const element = swiperRef.current;
		const wrapper = element?.parentElement;
		const view = element?.ownerDocument?.defaultView;
		const SwiperClass = window.Swiper || view?.Swiper;
		if ( ! shell || ! element || ! wrapper || ! SwiperClass ) {
			return undefined;
		}

		const added = [
			...insert( element, 'afterbegin', shell.playPause ),
			...insert( element, 'beforeend', shell.navInside ),
			...insert( element, 'beforeend', shell.paginationInside ),
			...insert( wrapper, 'beforeend', shell.navOutside ),
			...insert( wrapper, 'beforeend', shell.paginationOutside ),
		];

		const reduceMotion = prefersReducedMotion();
		const settings = withElements(
			previewSettings(
				JSON.parse( JSON.stringify( shell.settings || {} ) ),
				deviceType
			),
			wrapper
		);
		applyReducedMotionSwiperSettings( settings );
		applyPaginationStyle( settings );
		applyAdaptiveHeight( settings, reduceMotion );

		let swiper = null;
		try {
			swiper = createFittedSwiper(
				SwiperClass,
				element,
				settings,
				deviceType === 'Mobile' ? Infinity : 0
			);
			bindScrollbar( swiper );
		} catch ( error ) {
			swiper = null;
		}
		swiperInstance.current = swiper;
		holdWhileEditing( swiper, isHeldRef.current );

		// The play/pause button runs or holds the preview.
		const button = wrapper.querySelector< HTMLElement >(
			'.gslider-play-pause'
		);
		const onPress = () => {
			if ( ! swiper?.autoplay ) {
				return;
			}
			const running = swiper.autoplay.running;
			holdWhileEditing( swiper, running );
			wrapper.classList.toggle( 'is-paused', running );
			button!.setAttribute(
				'aria-label',
				( running
					? button!.dataset.labelPlay
					: button!.dataset.labelPause )!
			);
		};
		button?.addEventListener( 'click', onPress );

		return () => {
			button?.removeEventListener( 'click', onPress );
			if ( swiper && ! swiper.destroyed ) {
				swiper.destroy( true, true );
			}
			swiperInstance.current = null;
			wrapper.classList.remove( 'is-paused' );
			added.forEach( ( node ) => node.parentNode?.removeChild( node ) );
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ shell, deviceType, rebuildKey ] );
};
