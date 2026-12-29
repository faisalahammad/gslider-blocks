/* eslint-disable import/no-unresolved */
/**
 * The labels, or the text on the picture of a fade: colors and typography.
 */

import { buildTypographyCss } from '@Carousel/styling/styleHelpers';
import { compareTypeOf, hasLabels } from '../compareTypes/features';
import type { BeforeAfterAttributes, Device } from '../types';

/**
 * Build the rule of both labels for one device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rule, empty when nothing is set.
 */
export const buildLabelStyles = (
	attributes: BeforeAfterAttributes,
	device: Device
) => {
	const { blockId, labelColor, labelBackgroundColor } = attributes;
	if ( ! hasLabels( attributes.compareType ) ) {
		return '';
	}

	// The colors are the same on every device.
	const isDesktop = device === 'Desktop';
	const body = [
		isDesktop && labelColor ? `color: ${ labelColor };` : '',
		isDesktop && labelBackgroundColor
			? `background: ${ labelBackgroundColor };`
			: '',
		buildTypographyCss( attributes, 'label', device ).trim(),
	]
		.filter( Boolean )
		.join( ' ' );

	const text =
		compareTypeOf( attributes.compareType ) === 'fade'
			? 'readout'
			: 'label';
	return body
		? `.${ blockId }.gslider-before-after-wrapper .gslider-before-after-${ text } { ${ body } }`
		: '';
};
