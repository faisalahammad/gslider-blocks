import type { SwiperElement } from '@Carousel/types';
import type { Swiper } from 'swiper/types';

/** The small picture. Swiper also gives this class to the first slide. */
const WAITING = '.swiper-slide-active + .swiper-slide-next';

/**
 * Whether a slider runs with the transition Corner: the next slide waits small
 * in the corner. With several columns, for one, it slides.
 *
 * @param swiper Swiper instance.
 * @return True while it does.
 */
const isCorner = ( swiper?: Swiper ): swiper is Swiper =>
	!! swiper &&
	! swiper.destroyed &&
	swiper.params.effect === 'creative' &&
	swiper.el.closest< HTMLElement >( '[data-transition-style]' )?.dataset
		.transitionStyle === 'corner';

/**
 * A press on the small picture goes to it. Its link, its video and the lightbox
 * stay closed: the press is meant for the step. Bind it before them.
 *
 * @param sliderContainer Slider wrapper.
 * @return Function that removes the listeners.
 */
export const bindCornerPress = ( sliderContainer: HTMLElement ) => {
	const swiperEl =
		sliderContainer.querySelector< SwiperElement >( '.swiper' );

	const press = ( event: MouseEvent ) => {
		// Another one after a change of the reduced motion setting.
		const swiper = swiperEl?.swiper;
		const slide = ( event.target as Element ).closest( WAITING );
		if (
			! isCorner( swiper ) ||
			slide?.parentElement !== swiper.wrapperEl
		) {
			return;
		}
		event.preventDefault();
		event.stopImmediatePropagation();
		// The middle button would open the link. After a drag there is a click.
		if ( event.type === 'click' && swiper.allowClick ) {
			swiper.slideNext();
		}
	};

	sliderContainer.addEventListener( 'click', press, true );
	sliderContainer.addEventListener( 'auxclick', press, true );
	return () => {
		sliderContainer.removeEventListener( 'click', press, true );
		sliderContainer.removeEventListener( 'auxclick', press, true );
	};
};

/**
 * Keep a picture in the corner of a slider that loops. Swiper moves slides to
 * the end only before a step that needs them, so the last one in the row would
 * leave the corner empty. Two slides behind the active one are enough for the
 * next step too. With two slides in all there is one, and the corner is empty
 * during a step.
 *
 * @param swiper Swiper instance.
 */
export const keepNextInCorner = ( swiper: Swiper ) => {
	// The loop of an older Swiper has copies of the slides, and moves none.
	if ( ! swiper.recalcSlides ) {
		return;
	}
	// Swiper puts slides at the start before a step back.
	let isLooping = false;

	const fill = () => {
		if (
			isLooping ||
			! isCorner( swiper ) ||
			! swiper.params.loop ||
			swiper.animating ||
			// In the canvas Swiper never hears the end of a press.
			( swiper.allowTouchMove && swiper.touchEventsData.isTouched )
		) {
			return;
		}
		const { slides, activeIndex, wrapperEl } = swiper;
		const missing =
			Math.min( 2, slides.length - 1 ) -
			( slides.length - 1 - activeIndex );
		if ( missing > 0 ) {
			wrapperEl.append( ...slides.slice( 0, missing ) );
			swiper.recalcSlides();
			swiper.updateSlidesOffset();
			swiper.slideTo( activeIndex - missing, 0, false, true );
		}
	};

	swiper.on( 'beforeLoopFix', () => {
		isLooping = true;
	} );
	swiper.on( 'loopFix', () => {
		isLooping = false;
	} );
	swiper.on( 'transitionEnd', fill );
	swiper.on( 'breakpoint', fill );
	// A slide that is let go in its place starts no transition.
	swiper.on( 'touchEnd', () => queueMicrotask( fill ) );
	fill();
};
