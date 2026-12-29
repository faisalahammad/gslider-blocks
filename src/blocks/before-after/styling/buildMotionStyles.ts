/**
 * The time the divider takes when it travels by itself. The script reads it.
 */

import sweepPath from '../sweepPath';
import type { BeforeAfterAttributes, Device } from '../types';

/** What the control allows, in seconds. */
const SHORTEST = 1;
const LONGEST = 20;

/**
 * Build the rule of the movement for one device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rule, empty while the divider stands still or without a time.
 */
export const buildMotionStyles = (
	attributes: BeforeAfterAttributes,
	device: Device
) => {
	// The control stores a number as a string.
	const time = parseFloat( String( attributes.autoSweepSpeed?.[ device ] ) );
	if ( ! sweepPath( attributes ) || Number.isNaN( time ) ) {
		return '';
	}
	const seconds = Math.min( LONGEST, Math.max( SHORTEST, time ) );
	return `.${ attributes.blockId }.gslider-before-after-wrapper { --gslider-ba-sweep-time: ${ seconds }s; }`;
};
