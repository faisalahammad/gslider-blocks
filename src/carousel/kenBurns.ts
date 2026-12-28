/**
 * Marks the slide whose image zooms slowly.
 *
 * The zoom is a keyframe animation in styles/_ken-burns.scss. It hangs on the
 * class of activeSlide.ts, so the image of the old slide does not jump back to
 * its normal size while it is still on screen.
 */

import type { Swiper } from 'swiper/types';
import followActiveSlide from './activeSlide';
import { rowsInView } from './gridColumns';

/** The keyframes in styles/_ken-burns.scss. */
const ANIMATION = 'gslider-ken-burns';

/**
 * Stop the zoom of a slide. Where a part of the slide stays in view, next to
 * the active one, its image goes back slowly instead of with a jump.
 *
 * @param slide       Slide.
 * @param activeClass Class of a slide that zooms.
 */
const stopZoom = ( slide: HTMLElement, activeClass: string ) => {
	// Swiper sets this class with `watchSlidesProgress`.
	const images = slide.classList.contains( 'swiper-slide-visible' )
		? slide
				.getAnimations( { subtree: true } )
				.filter(
					( animation ) =>
						( animation as CSSAnimation ).animationName ===
						ANIMATION
				)
				.map( ( { effect } ) => ( effect as KeyframeEffect ).target! )
		: [];
	const sizes = images.map(
		( image ) => window.getComputedStyle( image ).transform
	);
	slide.classList.remove( activeClass );
	images.forEach( ( image, index ) =>
		image.animate(
			{
				transform: [
					sizes[ index ],
					window.getComputedStyle( image ).transform,
				],
			},
			{ duration: 300, easing: 'ease-out' }
		)
	);
};

/**
 * Bind one slider. Call it for every new Swiper, also for one that is created
 * again on the same element.
 *
 * @param swiper                   Swiper instance.
 * @param options                  Options.
 * @param options.activeClass      Class of a slide that zooms.
 * @param options.maxSlidesPerView Nothing zooms with this many slides per view
 *                                 or more, or with more than one row.
 * @return Function that removes the listeners and the class.
 */
const bindKenBurns = (
	swiper: Swiper,
	{
		activeClass = 'is-ken-burns-active',
		maxSlidesPerView = 2,
	}: { activeClass?: string; maxSlidesPerView?: number } = {}
) => {
	return followActiveSlide( swiper, {
		activeClass,
		// `auto` is no number, so it is not below the limit either.
		isOn: () =>
			rowsInView( swiper ) === 1 &&
			parseFloat( String( swiper.params.slidesPerView ) ) <
				maxSlidesPerView,
		onLeave: ( slide ) => stopZoom( slide, activeClass ),
	} );
};

export default bindKenBurns;
