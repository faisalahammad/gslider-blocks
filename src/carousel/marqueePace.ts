/**
 * One speed for a marquee whose slides do not all have the same width.
 *
 * Autoplay gives every step the same time, `speed`. Here a step gets the time
 * its own length needs, so `speed` is the time a slide of average width takes.
 * With slides of equal width that is the time of every whole step.
 */

import type { Swiper } from 'swiper/types';

/** The step a marquee makes, or made last. */
export interface MarqueeStep {
	/** Length in pixels. */
	size: number;
	/** Time in milliseconds. */
	time: number;
}

/** A Swiper with keepMarqueePace(). motionControl.ts reads its step. */
export type PacedSwiper = Swiper & { marqueeStep?: MarqueeStep };

/**
 * Give every step of a marquee the time that belongs to its length. Call it
 * right after the Swiper is created: the first step starts a frame later.
 *
 * The length is taken when the step starts, from where the row is. So it is
 * right after a resize and after a stop between two slides too.
 *
 * @param swiper Swiper of the marquee.
 */
export const keepMarqueePace = ( swiper: PacedSwiper ) => {
	const { slideTo } = swiper;
	swiper.slideTo = ( index = 0, speed, runCallbacks, internal, ...rest ) => {
		let time = speed;
		// Only autoplay moves a slider with a speed and as `internal`.
		if ( ! swiper.destroyed && speed && internal ) {
			const { params, slidesSizesGrid, snapGrid, translate } = swiper;
			const slide =
				slidesSizesGrid.reduce( ( sum, size ) => sum + size, 0 ) /
					slidesSizesGrid.length +
				( parseFloat( String( params.spaceBetween ) ) || 0 );
			const target =
				snapGrid[ Math.min( Number( index ), snapGrid.length - 1 ) ];
			// Swiper mirrors its position in a right-to-left page.
			const place = translate * ( swiper.rtlTranslate ? 1 : -1 );
			const size = Math.abs( target - place );
			if ( slide > 0 && size > 0 ) {
				time = Math.max( 1, Math.round( ( size / slide ) * speed ) );
				swiper.marqueeStep = { size, time };
			}
		}
		return slideTo.call(
			swiper,
			index,
			time,
			runCallbacks,
			internal,
			...rest
		);
	};
};
