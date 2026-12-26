/**
 * Swiper settings of the continuous marquee, for a block that saves the
 * settings of a standard slider and turns them into a marquee in the browser.
 * A visitor who asks for reduced motion then keeps the standard slider, with
 * its arrows, dots and swipe.
 *
 * Mirrors the marquee branch of SwiperSettingsBuilder::build(). The two change
 * together.
 */

import type { SwiperOptions } from 'swiper/types';
import type { Device, PerDevice, Responsive } from './types';

/** Limits of the speed control in the shared inspector, in milliseconds. */
const MIN_SPEED = 500;
const MAX_SPEED = 30000;
const DEFAULT_SPEED = 6000;

const speedOf = ( value: unknown ) => {
	const speed = Math.round( parseFloat( String( value ) ) );
	return Number.isFinite( speed )
		? Math.min( MAX_SPEED, Math.max( MIN_SPEED, speed ) )
		: DEFAULT_SPEED;
};

/**
 * The time one slide takes to pass, on each device.
 *
 * @param value Stored speed. A missing or malformed entry is 6000.
 * @return Whole milliseconds between 500 and 30000.
 */
export const marqueeSpeedOf = (
	value?: PerDevice | null
): Responsive< number > => ( {
	Desktop: speedOf( value?.Desktop ),
	Tablet: speedOf( value?.Tablet ),
	Mobile: speedOf( value?.Mobile ),
} );

/**
 * The device a breakpoint of a standard slider (0, 768 and 1025) stands for.
 *
 * @param width Window width the breakpoint starts at.
 * @return Device.
 */
const deviceOf = ( width: number ): Device => {
	if ( width >= 1025 ) {
		return 'Desktop';
	}
	return width >= 768 ? 'Tablet' : 'Mobile';
};

/**
 * Turn the settings of a standard slider into those of a marquee.
 *
 * @param settings Swiper settings. They are not changed.
 * @param speed    Speeds from marqueeSpeedOf().
 * @return New settings. What a marquee cannot have is left out, and every
 *         option not named here is passed on.
 */
export const applyMarquee = (
	settings: SwiperOptions,
	speed: Responsive< number >
): SwiperOptions => {
	const {
		direction,
		rewind,
		centeredSlides,
		grid,
		slidesPerGroup,
		thumbs,
		fadeEffect,
		autoHeight,
		keyboard,
		mousewheel,
		autoplay,
		breakpoints,
		...rest
	} = settings;
	const { pauseOnMouseEnter, reverseDirection } =
		autoplay && typeof autoplay === 'object' ? autoplay : {};

	return {
		...rest,
		effect: 'slide',
		freeMode: { enabled: true, momentum: false },
		loop: true,
		allowTouchMove: false,
		speed: speed.Desktop,
		autoplay: {
			delay: 0,
			disableOnInteraction: false,
			...( pauseOnMouseEnter !== undefined && { pauseOnMouseEnter } ),
			...( reverseDirection !== undefined && { reverseDirection } ),
		},
		navigation: { enabled: false },
		pagination: { enabled: false },
		// Only these keys, so that nothing else written into a breakpoint can
		// turn the loop off.
		breakpoints: Object.fromEntries(
			Object.entries( breakpoints ?? {} ).map(
				( [ width, { slidesPerView, spaceBetween } ] ) => [
					width,
					{
						slidesPerView,
						spaceBetween,
						speed: speed[ deviceOf( Number( width ) ) ],
						autoplay: { delay: 0 },
						navigation: { enabled: false },
						pagination: { enabled: false },
					},
				]
			)
		),
	};
};
