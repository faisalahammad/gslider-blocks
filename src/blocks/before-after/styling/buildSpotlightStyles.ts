/** The size of the lens, for the type Spotlight only. */

import { compareTypeOf } from '../compareTypes/features';
import { declare, rule } from './buildGlobalStyles';
import type { BeforeAfterAttributes, Device } from '../types';

/**
 * Build the rule of the lens for one device.
 *
 * @param attributes               Block attributes.
 * @param attributes.blockId
 * @param attributes.compareType
 * @param attributes.spotlightSize
 * @param device                   `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rule, empty for another type or without a size.
 */
export const buildSpotlightStyles = (
	{ blockId, compareType, spotlightSize }: BeforeAfterAttributes,
	device: Device
) => {
	const size = spotlightSize?.[ device ];
	return compareTypeOf( compareType ) === 'spotlight' && size
		? rule( `.${ blockId }.gslider-before-after-wrapper`, [
				declare( '--gslider-ba-lens', `${ size }px` ),
		  ] )
		: '';
};
