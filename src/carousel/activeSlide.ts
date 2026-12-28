/**
 * Marks the slide in front with a class.
 *
 * It is a class of its own and not Swiper's `swiper-slide-active`, which leaves
 * the old slide at the start of a transition, while it is still on screen.
 */

import type { Swiper } from 'swiper/types';

interface ActiveSlideOptions {
	/** Class of the slide in front, and of the one before while it leaves. */
	activeClass: string;
	/** Whether the slider has one slide in front with its present settings. */
	isOn: () => boolean;
	/** Runs for a slide that gets the class. */
	onEnter?: ( slide: HTMLElement ) => void;
	/** Takes the class from a slide that is out of the way. */
	onLeave?: ( slide: HTMLElement ) => void;
	/** Runs after each start, and when the size of the slider changes. */
	onSync?: ( isOn: boolean ) => void;
}

/**
 * Bind one slider. Call it for every new Swiper, also for one that is created
 * again on the same element.
 *
 * @param swiper  Swiper instance.
 * @param options The class and what happens with it.
 * @return Function that removes the listeners and the class.
 */
const followActiveSlide = (
	swiper: Swiper,
	options: ActiveSlideOptions
): ( () => void ) => {
	const { activeClass, isOn, onEnter, onSync } = options;
	const leave =
		options.onLeave ??
		( ( slide: HTMLElement ) => slide.classList.remove( activeClass ) );
	// A destroyed Swiper has no slides any more, so the last ones are kept.
	let slides = Array.from( swiper.slides );

	const clear = () =>
		slides.forEach( ( slide ) => slide.classList.remove( activeClass ) );

	const start = () => {
		slides = Array.from( swiper.slides );
		const slide = slides[ swiper.activeIndex ];
		if ( slide && isOn() && ! slide.classList.contains( activeClass ) ) {
			slide.classList.add( activeClass );
			onEnter?.( slide );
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
					leave( slide );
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
		onSync?.( isOn() );
		start();
		if ( ! isOn() ) {
			clear();
		} else if ( ! swiper.animating ) {
			end();
		}
	};

	clear();
	onSync?.( isOn() );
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

export default followActiveSlide;
