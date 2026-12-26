import { activeBreakpoint } from '@Carousel/fitColumns';
import { rowsInView } from '@Carousel/gridColumns';
import {
	applySlideOrder,
	loadFirst,
	shuffleSlides,
} from '@Carousel/shuffleSlides';
import type { SwiperOptions } from 'swiper/types';

const SLIDE = '.swiper-slide';

/**
 * Whether the visitor sees the slides already: the wait of _shuffle.scss is
 * over, and they are not in a closed tab or dialog.
 *
 * @param track List of the slides.
 * @return True when they show.
 */
const isShown = ( track: Element ) =>
	track.getClientRects().length > 0 &&
	window.getComputedStyle( track ).visibility !== 'hidden';

/**
 * Shuffle the slides of a slider with a random order, before Swiper starts.
 * Slides that show already stay as they are.
 *
 * @param sliderContainer Slider wrapper.
 * @param settings        Saved Swiper settings.
 */
const randomizeOrder = (
	sliderContainer: HTMLElement,
	settings: SwiperOptions
) => {
	const track = sliderContainer.querySelector( '.swiper-wrapper' );
	if (
		! track ||
		! sliderContainer.hasAttribute( 'data-random-order' ) ||
		isShown( track )
	) {
		return;
	}
	const order = shuffleSlides( track, { itemSelector: SLIDE } );
	const thumbnails = sliderContainer.querySelector(
		':scope > .gslider-post-thumbs > .swiper-wrapper'
	);
	if ( thumbnails ) {
		applySlideOrder( thumbnails, order, SLIDE );
	}
	const params = activeBreakpoint( settings.breakpoints, window.innerWidth );
	loadFirst(
		track,
		Math.ceil( Number( params.slidesPerView ) || 1 ) *
			rowsInView( { params } ),
		SLIDE
	);
};

export default randomizeOrder;
