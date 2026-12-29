/**
 * The type Filter: the filter of the before side.
 */

import { compareTypeOf } from '../compareTypes/features';
import { filterReach, filterValue } from '../filterType';
import { declare, rule } from './buildGlobalStyles';
import type { BeforeAfterAttributes, Device } from '../types';

/**
 * Build the rule of the type for one device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rule, empty for another type.
 */
export const buildFilterStyles = (
	attributes: BeforeAfterAttributes,
	device: Device
) => {
	const { blockId, compareType, filterEffect, filterAmount } = attributes;
	if ( compareTypeOf( compareType ) !== 'filter' ) {
		return '';
	}
	const amount = filterAmount?.[ device ];
	return rule( `.${ blockId }.gslider-before-after-wrapper`, [
		declare( '--gslider-ba-filter', filterValue( filterEffect, amount ) ),
		declare(
			'--gslider-ba-filter-reach',
			filterReach( filterEffect, amount )
		),
	] );
};
