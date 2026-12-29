/**
 * The comparison beside its content: the share of its width, and the space
 * between the two. The stylesheet decides when they stand beside each other.
 */

import { contentLayout } from '../caseLayout';
import { declare, rule } from './buildGlobalStyles';
import type { BeforeAfterAttributes, Device } from '../types';

/**
 * Build the rule of the layout for one device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rule, empty when nothing is set.
 */
export const buildCaseStyles = (
	attributes: BeforeAfterAttributes,
	device: Device
) => {
	if ( contentLayout( attributes.contentLayout ) !== 'split' ) {
		return '';
	}

	const withUnit = ( value: string | number | undefined, unit: string ) =>
		value === undefined || value === '' ? '' : `${ value }${ unit }`;
	return rule( `.${ attributes.blockId }.gslider-before-after-wrapper`, [
		declare(
			'--gslider-ba-split-media',
			withUnit( attributes.splitMediaWidth?.[ device ], '%' )
		),
		declare(
			'--gslider-ba-split-gap',
			withUnit( attributes.splitGap?.[ device ], 'px' )
		),
	] );
};
