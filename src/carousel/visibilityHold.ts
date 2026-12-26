/**
 * Holds the autoplay of a carousel while no part of it is in the viewport.
 *
 * It uses the shared motion control, so a carousel that comes back into view
 * stays still while something else holds it.
 */

import {
	onReducedMotionChange,
	prefersReducedMotion,
} from '@Utils/animation-utils';
import getMotionControl from './motionControl';
import type { SwiperElement } from './types';

const REASON = 'offscreen';

/**
 * Bind the hold of one carousel. Call it after the Swiper exists, and after
 * registerReducedMotionSwiper().
 *
 * @param sliderContainer   Block wrapper.
 * @param swiperEl          The `.swiper` element that moves.
 * @param options           Options.
 * @param options.isMarquee Whether the carousel runs as a
 *                          marquee. The same value as in every
 *                          other call for this carousel.
 */
const initVisibilityHold = (
	sliderContainer: HTMLElement,
	swiperEl: SwiperElement,
	{ isMarquee = false }: { isMarquee?: boolean } = {}
) => {
	if ( ! sliderContainer || ! swiperEl || ! window.IntersectionObserver ) {
		return;
	}

	const motion = getMotionControl( swiperEl, isMarquee );
	let isInViewport = true;
	let held = false;

	const sync = () => {
		if ( ! isInViewport ) {
			// Only a carousel that moves is held, so it is never started here.
			if ( ! held && motion.hasMotion() ) {
				held = motion.hold( REASON );
			}
		} else if ( held && ! prefersReducedMotion() ) {
			held = false;
			motion.release( REASON );
		}
	};

	new window.IntersectionObserver( ( entries ) => {
		isInViewport = entries[ entries.length - 1 ].isIntersecting;
		sync();
	} ).observe( swiperEl );

	// With reduced motion on, the hold stays: its end would start the carousel.
	// With it off, the carousel is created again and moves, also off screen.
	onReducedMotionChange( sync );
};

export default initVisibilityHold;
