/**
 * Marks the slide whose image zooms slowly.
 *
 * The zoom is a keyframe animation in styles/_ken-burns.scss. It hangs on a
 * class of its own and not on Swiper's `swiper-slide-active`, which leaves the
 * old slide at the start of a transition: its image would jump back to its
 * normal size while it is still on screen.
 */

import type { Swiper } from 'swiper/types';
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
	// A destroyed Swiper has no slides any more, so the last ones are kept.
	let slides = Array.from( swiper.slides );

	const clear = () =>
		slides.forEach( ( slide ) => slide.classList.remove( activeClass ) );

	// `auto` is no number, so it is not below the limit either.
	const isOn = () =>
		rowsInView( swiper ) === 1 &&
		parseFloat( String( swiper.params.slidesPerView ) ) < maxSlidesPerView;

	const start = () => {
		slides = Array.from( swiper.slides );
		if ( isOn() ) {
			slides[ swiper.activeIndex ]?.classList.add( activeClass );
		}
	};

	const end = () => {
		// Swiper also ends a transition when a visitor takes hold of the slides
		// in the middle of it. Both slides are still on screen then.
		if ( ! swiper.touchEventsData.isTouched ) {
			slides = Array.from( swiper.slides );
			slides.forEach( ( slide, index ) => {
				if (
					index !== swiper.activeIndex &&
					slide.classList.contains( activeClass )
				) {
					stopZoom( slide, activeClass );
				}
			} );
		}
	};

	// Letting go starts a transition, or none when the slides are in place
	// already. No event tells the end then.
	const letGo = () =>
		queueMicrotask( () => {
			if ( ! swiper.destroyed && ! swiper.animating ) {
				end();
			}
		} );

	const sync = () => {
		start();
		if ( ! isOn() ) {
			clear();
		} else if ( ! swiper.animating ) {
			end();
		}
	};

	clear();
	start();

	// A drag that is let go after the middle of a slide ends as a "reset",
	// because the index changed under the finger. In a loop Swiper may forget
	// that it changed when the slides are caught in the middle of a transition.
	// Then only `transitionEnd` comes.
	const listeners = [
		[ 'slideChange', start ],
		[ 'slideChangeTransitionEnd', end ],
		[ 'slideResetTransitionEnd', end ],
		[ 'transitionEnd', end ],
		[ 'touchEnd', letGo ],
		[ 'breakpoint', sync ],
		[ 'resize', sync ],
	] as const;
	listeners.forEach( ( [ event, listener ] ) =>
		swiper.on( event, listener )
	);

	return () => {
		if ( ! swiper.destroyed ) {
			listeners.forEach( ( [ event, listener ] ) =>
				swiper.off( event, listener )
			);
		}
		clear();
	};
};

export default bindKenBurns;
