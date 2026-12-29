/**
 * How far the seam of the type Diagonal leans. `_type-diagonal.scss` draws the
 * seam from it.
 */

import { compareTypeOf } from '../compareTypes/features';
import { slants } from '../slant';
import { declare, rule } from './buildGlobalStyles';
import type { BeforeAfterAttributes, Device } from '../types';

/**
 * Build the rule of the slant for one device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rule, empty for every other type.
 */
export const buildSlantStyles = (
	attributes: BeforeAfterAttributes,
	device: Device
) =>
	compareTypeOf( attributes.compareType ) === 'diagonal'
		? rule( `.${ attributes.blockId }.gslider-before-after-wrapper`, [
				declare(
					'--gslider-ba-slant',
					slants( attributes.diagonalAngle )[ device ]
				),
		  ] )
		: '';
