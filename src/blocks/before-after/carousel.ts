/**
 * Before/After Block - Front-end script of the carousel of cases.
 * CarouselAssets.php loads it, with Swiper, only for a block with that layout.
 */

/* eslint-disable import/no-unresolved */
import type { SwiperElement } from '@Carousel/types';
import initCarousels from '@Carousel/view';
import { onReducedMotionChange } from '@Utils/animation-utils';
import alignArrows from './arrowOffset';
import { THUMBS_A11Y } from './carouselSettings';
import { bindCaseCount } from './caseCount';

const WRAPPER = '.gslider-before-after-wrapper.is-cases-carousel';
const PAUSE = 'gslider-play-pause';

/**
 * Has a case after the one in view at all times, for a carousel that shows its
 * edge. A loop of Swiper goes on to its last slide, and only moves the first one
 * behind it on the next step. Here that is done before the step.
 * Its option `loopAdditionalSlides` does this only from six cases on: with
 * fewer, `loopFix()` lowers the number of slides it keeps ahead to one.
 *
 * Two cases have none to spare. The same for a dot that goes from the first
 * slide to the last one: the first is still in view then.
 *
 * @param wrapper Wrapper of the block.
 */
const keepNextCase = ( wrapper: HTMLElement ) => {
	const swiper = wrapper.querySelector< SwiperElement >( '.swiper' )?.swiper;
	if ( ! swiper ) {
		return;
	}
	const { slideTo } = swiper;
	swiper.slideTo = ( index = 0, ...rest ) => {
		const { activeIndex, params, slides } = swiper;
		const target = slides[ index ];
		if (
			params.loop &&
			params.slidesPerView === 1 &&
			slides.length > 2 &&
			index === slides.length - 1 &&
			activeIndex > 0
		) {
			// Where the slides are now, also in the middle of a swipe.
			const from = swiper.getTranslate();
			const start = swiper.slidesGrid[ activeIndex ];
			swiper.loopFix( {
				direction: 'next',
				activeSlideIndex: index,
				slideTo: false,
			} );
			const place = Array.from( swiper.slides ).indexOf( target );
			const moved = index - place;
			const shift = start - swiper.slidesGrid[ activeIndex - moved ];
			swiper.activeIndex = activeIndex - moved;
			swiper.setTransition( 0 );
			swiper.setTranslate( from + shift );
			// The browser has to see this place before the glide begins.
			wrapper.getBoundingClientRect();
			return slideTo.call( swiper, place, ...rest );
		}
		return slideTo.call( swiper, index, ...rest );
	};
};

/**
 * Brings a thumbnail that gets the focus into the strip as a whole. Swiper does
 * so only for one that is out of view, not for one that the edge cuts.
 *
 * @param wrapper Wrapper of the block.
 */
const showFocusedThumb = ( wrapper: HTMLElement ) => {
	const strip = wrapper.querySelector< SwiperElement >(
		'.gslider-post-thumbs'
	);
	strip?.addEventListener( 'focusin', ( { target } ) =>
		// After the browser has scrolled by itself.
		requestAnimationFrame( () => {
			const thumb = target as HTMLElement;
			if ( ! strip.swiper || ! thumb.matches( ':focus-visible' ) ) {
				return;
			}
			strip.scrollLeft = 0;
			const edge = strip.getBoundingClientRect();
			const { left, right } = thumb.getBoundingClientRect();
			if ( left < edge.left - 1 || right > edge.right + 1 ) {
				const place = Array.from( strip.swiper.slides ).indexOf(
					thumb
				);
				strip.swiper.slideTo( place, 0 );
			}
		} )
	);
};

document.addEventListener( 'DOMContentLoaded', () => {
	// The start-up takes the first button of this class for the one that pauses
	// the slider. Here each belongs to the divider of its case, and the slider
	// never moves by itself: it must not find them.
	const buttons = document.querySelectorAll( `${ WRAPPER } .${ PAUSE }` );
	buttons.forEach( ( { classList } ) => classList.remove( PAUSE ) );
	initCarousels( WRAPPER, { thumbsA11y: THUMBS_A11Y } );
	buttons.forEach( ( { classList } ) => classList.add( PAUSE ) );

	const wrappers = document.querySelectorAll< HTMLElement >( WRAPPER );
	wrappers.forEach( ( wrapper ) => alignArrows( wrapper ) );
	wrappers.forEach( showFocusedThumb );
	const bind = () => {
		wrappers.forEach( bindCaseCount );
		wrappers.forEach( keepNextCase );
	};
	bind();
	// The shared code starts a new Swiper when motion is allowed again.
	onReducedMotionChange( ( isReduced ) => {
		if ( ! isReduced ) {
			bind();
		}
	} );
} );
