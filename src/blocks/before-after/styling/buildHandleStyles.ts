/**
 * The handle and the line of the divider. Only values go into the block CSS, as
 * custom properties of the wrapper: `style.scss` draws every shape from them,
 * and every type of comparison draws its seam from the same two of the line.
 */

import { usesFeature } from '../compareTypes/features';
import { declare, rule } from './buildGlobalStyles';
import type { BeforeAfterAttributes, Device } from '../types';

const px = ( value: string | number | null | undefined ) =>
	value === undefined || value === null || value === '' ? '' : `${ value }px`;

/**
 * Build the rule of the handle and the line for one device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rule, empty when nothing is set.
 */
export const buildHandleStyles = (
	attributes: BeforeAfterAttributes,
	device: Device
) => {
	const {
		blockId,
		handleSize,
		handleColor,
		handleBackgroundColor,
		handleBorderColor,
		dividerWidth,
		dividerColor,
	} = attributes;
	if ( ! usesFeature( attributes.compareType, 'handle' ) ) {
		return '';
	}

	// The colors are the same on every device.
	const colors =
		device === 'Desktop'
			? [
					declare( '--gslider-ba-line-color', dividerColor ),
					declare( '--gslider-ba-handle-color', handleColor ),
					declare(
						'--gslider-ba-handle-background',
						handleBackgroundColor
					),
					declare(
						'--gslider-ba-handle-border-color',
						handleBorderColor
					),
					handleBorderColor
						? declare( '--gslider-ba-handle-border-width', '2px' )
						: '',
			  ]
			: [];

	return rule( `.${ blockId }.gslider-before-after-wrapper`, [
		declare( '--gslider-ba-line-width', px( dividerWidth?.[ device ] ) ),
		declare( '--gslider-ba-handle-size', px( handleSize?.[ device ] ) ),
		...colors,
	] );
};
