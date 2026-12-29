/**
 * Before/After Block - The sliders around a comparison, if there are any.
 * Knows Swiper only: any block can hold a comparison in a slide.
 */

import type { AutoplayOptions, Swiper } from 'swiper/types';
import type { SwiperElement } from '../../carousel/types';

/** Swiper looks for it when a press begins, after the frame has seen it. */
const NO_SWIPING = 'swiper-no-swiping';

/** The swipes of a press that the divider has no use for. */
export type SpareSwipe = 'none' | 'up-down' | 'any';

/**
 * Gives the slider the swipes that do not move the divider. The browser scrolls
 * nothing sideways in the frame, and nothing at all where a slider goes up and
 * down, so without this such a swipe would do nothing.
 *
 * @param frame Frame of the comparison.
 * @param spare What the divider leaves at this press.
 */
export const shareSwipe = ( frame: HTMLElement, spare: SpareSwipe ) => {
	const isShared =
		spare === 'any' ||
		( spare === 'up-down' &&
			!! frame.closest( '.swiper-vertical' ) &&
			// A second slider around it would go sideways with the divider.
			! frame.closest( '.swiper-horizontal' ) );
	frame.classList.toggle( NO_SWIPING, ! isShared );
};

/**
 * Keeps the autoplay of one slider waiting. One that waits for something else
 * or was stopped is left as it is, and this never starts it.
 *
 * @param swiper The slider.
 * @return Function that lets the autoplay go on.
 */
const holdSlider = ( swiper: Swiper ): ( () => void ) => {
	let isHeld = false;
	const hold = () => {
		isHeld = true;
		// Without `waitForTransition` Swiper goes on in the same moment.
		const { autoplay } = swiper.params;
		swiper.params.autoplay = {
			...( autoplay as AutoplayOptions ),
			waitForTransition: true,
		};
		swiper.autoplay.pause();
		swiper.params.autoplay = autoplay;
	};
	if ( ! swiper.autoplay.paused ) {
		hold();
	}
	// Swiper goes on by itself after a slide has moved in or a resize.
	swiper.on( 'autoplayResume', hold );
	return () => {
		// A slider that was destroyed meanwhile has no listeners any more.
		if ( swiper.destroyed ) {
			return;
		}
		swiper.off( 'autoplayResume', hold );
		if ( isHeld ) {
			swiper.autoplay.resume();
		}
	};
};

/**
 * Keeps every slider around the comparison in place: each could take it away
 * under the finger.
 *
 * @param frame Frame of the comparison.
 * @return Function that lets them go on.
 */
export const holdAutoplay = ( frame: HTMLElement ): ( () => void ) => {
	const releases: ( () => void )[] = [];
	let element = frame.closest< SwiperElement >( '.swiper' );
	while ( element ) {
		if ( element.swiper?.autoplay?.running ) {
			releases.push( holdSlider( element.swiper ) );
		}
		element =
			element.parentElement?.closest< SwiperElement >( '.swiper' ) ??
			null;
	}
	return () => releases.forEach( ( release ) => release() );
};

/**
 * Gives an element the focus, and leaves every slider around it where it is. A
 * slider goes to the slide of an element that gets the focus, also when that
 * slide can be seen beside others.
 *
 * @param element The element.
 */
export const focusInPlace = ( element: HTMLElement ) => {
	const held: { scrollOnFocus?: boolean }[] = [];
	let around = element.closest< SwiperElement >( '.swiper' );
	while ( around ) {
		const a11y = around.swiper?.params?.a11y;
		if ( a11y && typeof a11y === 'object' && a11y.scrollOnFocus ) {
			a11y.scrollOnFocus = false;
			held.push( a11y );
		}
		around =
			around.parentElement?.closest< SwiperElement >( '.swiper' ) ?? null;
	}
	element.focus( { preventScroll: true } );
	held.forEach( ( a11y ) => {
		a11y.scrollOnFocus = true;
	} );
};
