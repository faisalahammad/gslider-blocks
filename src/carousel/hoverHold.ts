/**
 * Holds a marquee still while the pointer is on it.
 *
 * Swiper's own hover pause waits for the running transition to end, which
 * for a marquee takes up to `speed` milliseconds, so the card moves on under
 * the pointer. The marquee is stopped where it is instead, and moves on from
 * there when the pointer leaves. Other carousels keep Swiper's hover pause.
 */

import type { AutoplayOptions, SwiperOptions } from 'swiper/types';
import { onReducedMotionChange } from '@Utils/animation-utils';
import getMotionControl from './motionControl';
import type { SwiperElement } from './types';

/**
 * Whether the carousel runs as a marquee.
 *
 * @param sliderContainer Block wrapper.
 * @return True for a marquee.
 */
const isMarquee = ( sliderContainer: HTMLElement ) =>
	sliderContainer.classList.contains( 'is-mode-marquee' );

/**
 * Turn off Swiper's own hover pause for a marquee, so that the two do not
 * work against each other. Call it before the Swiper is created.
 *
 * @param settings        Swiper settings, changed in place.
 * @param sliderContainer Block wrapper.
 */
export const dropSwiperHoverPause = (
	settings: SwiperOptions,
	sliderContainer: HTMLElement
) => {
	if ( isMarquee( sliderContainer ) && settings.autoplay ) {
		( settings.autoplay as AutoplayOptions ).pauseOnMouseEnter = false;
	}
};

/**
 * Bind the hover pause of one marquee.
 *
 * @param sliderContainer Block wrapper that holds the Swiper
 *                        settings in `data-swiper-settings`.
 */
const initHoverHold = ( sliderContainer: HTMLElement ) => {
	const swiperEl =
		sliderContainer.querySelector< SwiperElement >( '.swiper' );
	const { swiperSettings } = sliderContainer.dataset;
	if (
		! swiperEl ||
		! swiperSettings ||
		! isMarquee( sliderContainer ) ||
		! JSON.parse( swiperSettings ).autoplay?.pauseOnMouseEnter
	) {
		return;
	}

	const motion = getMotionControl( swiperEl, true );
	swiperEl.addEventListener( 'pointerenter', ( event ) => {
		// A finger has no hover: it would leave the marquee held after a tap.
		if ( 'mouse' === event.pointerType && motion.hasMotion() ) {
			motion.hold( 'hover' );
		}
	} );
	swiperEl.addEventListener( 'pointerleave', () =>
		motion.release( 'hover' )
	);
	// Leaving the marquee must not start it again under reduced motion.
	onReducedMotionChange( ( reduceMotion ) => {
		if ( reduceMotion ) {
			motion.reset();
		}
	} );
};

export default initHoverHold;
