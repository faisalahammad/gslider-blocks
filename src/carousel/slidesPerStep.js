/**
 * Slides per step: how many slides one arrow press or swipe moves, per
 * device (`slidesPerStep`). Mirrors SwiperSettingsBuilder::steps() and
 * SwiperSettingsBuilder::slides_per_group(), so the editor moves the way the
 * front end does.
 */

const DEVICES = [ 'Desktop', 'Tablet', 'Mobile' ];

/**
 * The step of each device: a whole number, or 0 for a full page. A missing
 * or malformed value counts as one slide.
 *
 * @param {*} value Stored `slidesPerStep`.
 * @return {Object|null} Steps per device, or null while every device moves one slide.
 */
export const stepsOf = ( value ) => {
	const steps = Object.fromEntries(
		DEVICES.map( ( device ) => {
			const step = parseInt( value?.[ device ], 10 );
			return [ device, Number.isNaN( step ) || step < 0 ? 1 : step ];
		} )
	);
	return DEVICES.every( ( device ) => steps[ device ] === 1 ) ? null : steps;
};

/**
 * Swiper's `slidesPerGroup`: the step, never more than the whole slides in
 * view; a full page (0) is every whole slide in view.
 *
 * @param {number} step    Step from stepsOf().
 * @param {*}      perView slidesPerView of the breakpoint.
 * @return {number} Slides per group, at least one.
 */
export const slidesPerGroup = ( step, perView ) => {
	const whole = Math.max( 1, Math.floor( parseFloat( perView ) || 1 ) );
	return step === 0 ? whole : Math.max( 1, Math.min( step, whole ) );
};
