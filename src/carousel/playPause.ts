/**
 * Play/pause button of a Post Carousel that moves on its own.
 *
 * Autoplay and the marquee keep moving for more than five seconds, so they
 * need a pause control that works with the keyboard and on touch screens, not
 * only on mouse hover (WCAG 2.2.2). Pausing stops autoplay until the visitor
 * presses play again; hover and tab visibility do not restart it. The marquee
 * is stopped where it is, because Swiper would otherwise finish its long
 * linear transition first.
 */

import {
	prefersReducedMotion,
	onReducedMotionChange,
} from '@Utils/animation-utils';
import getMotionControl from './motionControl';
import type { SwiperElement } from './types';

/**
 * Bind the play/pause button of one carousel.
 *
 * @param sliderContainer The `.gslider-post-carousel-wrapper`.
 */
const initPlayPause = ( sliderContainer: HTMLElement ) => {
	const button = sliderContainer.querySelector< HTMLElement >(
		'.gslider-play-pause'
	);
	const swiperEl = button?.closest< SwiperElement >( '.swiper' );
	if ( ! button || ! swiperEl ) {
		return;
	}

	const motion = getMotionControl(
		swiperEl,
		sliderContainer.classList.contains( 'is-mode-marquee' )
	);
	let paused = false;

	const render = () => {
		sliderContainer.classList.toggle( 'is-paused', paused );
		button.setAttribute(
			'aria-label',
			paused ? button.dataset.labelPlay! : button.dataset.labelPause!
		);
	};

	const pause = () => {
		if ( ! motion.hold( 'visitor' ) ) {
			return;
		}
		paused = true;
		render();
	};

	// Pressing play restarts the motion even while keyboard focus is inside.
	const play = () => {
		paused = false;
		render();
		motion.releaseAll();
	};

	button.addEventListener( 'click', () => ( paused ? play() : pause() ) );

	// Nothing moves under reduced motion, so there is nothing to pause.
	const syncReducedMotion = ( reduceMotion: boolean ) => {
		button.hidden = reduceMotion;
		if ( reduceMotion ) {
			paused = false;
			motion.reset();
			render();
		}
	};
	syncReducedMotion( prefersReducedMotion() );
	onReducedMotionChange( syncReducedMotion );
};

export default initPlayPause;
