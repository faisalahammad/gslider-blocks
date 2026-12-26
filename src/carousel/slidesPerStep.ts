/**
 * Slides per step: how many slides one arrow press or swipe moves, per
 * device (`slidesPerStep`). Mirrors SwiperSettingsBuilder::steps() and
 * SwiperSettingsBuilder::slides_per_group(), so the editor moves the way the
 * front end does.
 */

import type { Device, PerDevice } from './types';

const DEVICES: Device[] = [ 'Desktop', 'Tablet', 'Mobile' ];

/** Slides one step moves on each device. */
type Steps = Record< string, number >;

/**
 * The step of each device: a whole number, or 0 for a full page. A missing
 * or malformed value counts as one slide.
 *
 * @param value Stored `slidesPerStep`.
 * @return Steps per device, or null while every device moves one slide.
 */
export const stepsOf = ( value?: PerDevice | null ): Steps | null => {
	const steps = Object.fromEntries(
		DEVICES.map( ( device ) => {
			const step = parseInt( value?.[ device ] as string, 10 );
			return [ device, Number.isNaN( step ) || step < 0 ? 1 : step ];
		} )
	);
	return DEVICES.every( ( device ) => steps[ device ] === 1 ) ? null : steps;
};

/**
 * Swiper's `slidesPerGroup`: the step, never more than the whole slides in
 * view; a full page (0) is every whole slide in view.
 *
 * @param step    Step from stepsOf().
 * @param perView slidesPerView of the breakpoint.
 * @return Slides per group, at least one.
 */
export const slidesPerGroup = (
	step: number,
	perView: string | number | undefined
) => {
	const whole = Math.max(
		1,
		Math.floor( parseFloat( perView as string ) || 1 )
	);
	return step === 0 ? whole : Math.max( 1, Math.min( step, whole ) );
};
