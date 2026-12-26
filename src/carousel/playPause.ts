/**
 * Play/pause button of a slider that moves on its own.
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
import type { Swiper } from 'swiper/types';
import type { SwiperElement } from './types';

/**
 * The slide on which autoplay stops for good, or starts again after it.
 *
 * @param swiper Swiper instance.
 * @return Both, or null when autoplay never ends or has no slide to go to.
 */
const getEnds = ( swiper: Swiper ) => {
	const { autoplay, loop, rewind } = swiper.params;
	if (
		! autoplay?.stopOnLastSlide ||
		loop ||
		rewind ||
		( swiper.isBeginning && swiper.isEnd )
	) {
		return null;
	}
	return autoplay.reverseDirection
		? { isAtEnd: swiper.isBeginning, first: swiper.slides.length - 1 }
		: { isAtEnd: swiper.isEnd, first: 0 };
};

/**
 * Bind the play/pause button of one carousel.
 *
 * @param sliderContainer  Block wrapper.
 * @param options          Options.
 * @param options.showsEnd Whether the button offers to play again when autoplay
 *                         ended at the last slide.
 */
const initPlayPause = (
	sliderContainer: HTMLElement,
	{ showsEnd = false }: { showsEnd?: boolean } = {}
) => {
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
	let ended = false;

	const render = () => {
		const isStill = paused || ended;
		sliderContainer.classList.toggle( 'is-paused', isStill );
		button.setAttribute(
			'aria-label',
			isStill ? button.dataset.labelPlay! : button.dataset.labelPause!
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
		const swiper = showsEnd ? motion.getSwiper() : null;
		const ends = swiper && getEnds( swiper );
		paused = false;
		ended = false;
		render();
		motion.releaseAll();
		if ( ends?.isAtEnd ) {
			swiper!.slideTo( ends.first );
		}
	};

	button.addEventListener( 'click', () =>
		paused || ended ? play() : pause()
	);

	// Swiper has no event for the end: the time of the last slide runs out and
	// autoplay goes on "running". It moves again when a visitor goes back.
	const watchEnd = () => {
		const swiper = motion.getSwiper();
		if ( ! swiper ) {
			return;
		}
		const setEnded = ( value: boolean ) => {
			if ( ended !== value ) {
				ended = value;
				render();
			}
		};
		swiper.on( 'autoplayTimeLeft', ( _swiper, timeLeft ) => {
			if ( timeLeft <= 0 && getEnds( swiper )?.isAtEnd ) {
				setEnded( true );
			}
		} );
		swiper.on( 'fromEdge', () => {
			if ( ! getEnds( swiper )?.isAtEnd ) {
				setEnded( false );
			}
		} );
	};

	// Nothing moves under reduced motion, so there is nothing to pause.
	const syncReducedMotion = ( reduceMotion: boolean ) => {
		button.hidden = reduceMotion;
		if ( reduceMotion ) {
			paused = false;
			ended = false;
			motion.reset();
			render();
		} else if ( showsEnd ) {
			// Reduced motion that goes off creates the Swiper again.
			watchEnd();
		}
	};
	syncReducedMotion( prefersReducedMotion() );
	onReducedMotionChange( syncReducedMotion );
};

export default initPlayPause;
