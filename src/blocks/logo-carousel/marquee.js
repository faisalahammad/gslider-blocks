/**
 * Continuous marquee of the Logo Carousel, for the editor and the page.
 */
import {
	prefersReducedMotion,
	onReducedMotionChange,
} from '@Utils/animation-utils';
import getMotionControl from '@Carousel/motionControl';

// Swiper breakpoint keys from save.js
const DEVICES = { 0: 'Mobile', 768: 'Tablet', 1025: 'Desktop' };

/**
 * Wrapper classes of the devices that run a marquee.
 *
 * @param {Object} enabled      Marquee per device.
 * @param {Object} pauseOnHover Hover pause per device, on when not set.
 * @return {string} Classes with a leading space, or an empty string.
 */
export const getMarqueeClasses = ( enabled, pauseOnHover ) =>
	[ 'Desktop', 'Tablet', 'Mobile' ]
		.filter( ( device ) => enabled?.[ device ] )
		.map( ( device ) => {
			const slug = device.toLowerCase();
			return pauseOnHover?.[ device ] === false
				? ` gslider-marquee-${ slug }`
				: ` gslider-marquee-${ slug } gslider-marquee-pause-${ slug }`;
		} )
		.join( '' );

/**
 * Stop the marquee under a mouse pointer and move on from the same place.
 *
 * @param {HTMLElement} swiperEl  The `.swiper` element.
 * @param {Function}    [isPause] Whether the marquee pauses right now.
 * @return {Function} Removes the listeners.
 */
export const bindMarqueeHover = ( swiperEl, isPause = () => true ) => {
	const motion = getMotionControl( swiperEl, true );
	const enter = ( event ) => {
		// A finger has no hover: it would leave the marquee held after a tap.
		if (
			event.pointerType === 'mouse' &&
			isPause() &&
			motion.hasMotion()
		) {
			motion.hold( 'hover' );
		}
	};
	const leave = () => motion.release( 'hover' );

	swiperEl.addEventListener( 'pointerenter', enter );
	swiperEl.addEventListener( 'pointerleave', leave );

	return () => {
		swiperEl.removeEventListener( 'pointerenter', enter );
		swiperEl.removeEventListener( 'pointerleave', leave );
		motion.reset();
	};
};

/**
 * Get a marquee slider ready before its Swiper is created.
 *
 * Swiper binds its hover pause once, for every screen size, and it waits for
 * the running slide. It is turned off here and done by initMarquee().
 *
 * @param {HTMLElement} sliderContainer Block wrapper.
 * @param {Object}      settings        Swiper settings, changed in place.
 * @return {?Object} What initMarquee() needs, null without a marquee.
 */
export const prepareMarquee = ( sliderContainer, settings ) => {
	const isMarquee = Object.values( DEVICES ).some( ( device ) =>
		sliderContainer.classList.contains(
			`gslider-marquee-${ device.toLowerCase() }`
		)
	);
	if ( ! isMarquee ) {
		return null;
	}

	const { pauseOnMouseEnter } = settings.autoplay;
	settings.autoplay.pauseOnMouseEnter = false;
	return { settings, pauseOnMouseEnter };
};

/**
 * Keep autoplay in step with the screen size and the motion setting, and
 * handle the hover pause.
 *
 * @param {HTMLElement} sliderContainer           Block wrapper.
 * @param {Object}      swiper                    Swiper of the slider.
 * @param {Object}      marquee                   Result of prepareMarquee().
 * @param {Object}      marquee.settings          Swiper settings.
 * @param {boolean}     marquee.pauseOnMouseEnter Hover pause of the block.
 */
export const initMarquee = (
	sliderContainer,
	swiper,
	{ settings, pauseOnMouseEnter }
) => {
	const swiperEl = sliderContainer.querySelector( '.swiper' );
	const motion = getMotionControl( swiperEl, true );

	const getDevice = () => DEVICES[ swiper.currentBreakpoint ] || 'Mobile';
	const hasClass = ( type ) =>
		sliderContainer.classList.contains(
			`gslider-${ type }-${ getDevice().toLowerCase() }`
		);

	// Swiper does not start or stop autoplay when the breakpoint changes
	const sync = () => {
		const breakpoint = settings.breakpoints[ swiper.currentBreakpoint ];
		const still = hasClass( 'marquee' ) && prefersReducedMotion();

		motion.reset();
		swiper.autoplay.stop();
		// A stopped transition sends no transitionend
		swiper.animating = false;

		swiper.params.speed = still ? 0 : breakpoint.speed;
		swiper.params.autoplay =
			breakpoint.autoplay && ! still
				? {
						// Holds Swiper's defaults, lost when autoplay was false
						...swiper.originalParams.autoplay,
						...breakpoint.autoplay,
						enabled: true,
				  }
				: false;
		if ( swiper.params.autoplay ) {
			swiper.autoplay.start();
		}
	};

	swiper.on( 'breakpoint', sync );
	onReducedMotionChange( sync );
	sync();

	bindMarqueeHover( swiperEl, () => hasClass( 'marquee-pause' ) );

	// Normal sliders of the same block keep the hover pause of Swiper
	if ( pauseOnMouseEnter ) {
		swiperEl.addEventListener( 'pointerenter', ( event ) => {
			if ( event.pointerType === 'mouse' && ! hasClass( 'marquee' ) ) {
				swiper.autoplay.pause();
			}
		} );
		swiperEl.addEventListener( 'pointerleave', () => {
			if ( ! hasClass( 'marquee' ) && swiper.autoplay.paused ) {
				swiper.autoplay.resume();
			}
		} );
	}
};
