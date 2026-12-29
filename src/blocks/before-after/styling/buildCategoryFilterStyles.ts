/* eslint-disable import/no-unresolved */
/**
 * The row of buttons over a grid: where it stands, colors and typography. The
 * line under the pressed button and the focus ring are in the stylesheet.
 */

import { buildFlexJustify } from '@Carousel/styling/styleHelpers';
import { hasCategoryFilter } from '../categories';
import { buildCaseTypography } from './buildCaseTypography';
import { declare, rule } from './buildGlobalStyles';
import type { BeforeAfterAttributes, Device } from '../types';

/**
 * Build the rules for one device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rules, empty when nothing is set.
 */
export const buildCategoryFilterStyles = (
	attributes: BeforeAfterAttributes,
	device: Device
) => {
	if ( ! hasCategoryFilter( attributes ) ) {
		return '';
	}
	const row = `.${ attributes.blockId }.gslider-before-after-wrapper .gslider-before-after-filter`;
	const button = `${ row } .gslider-before-after-filter-button`;
	// The colors are the same on every device.
	const isDesktop = device === 'Desktop';

	return [
		rule( row, [ buildFlexJustify( attributes.filterAlign?.[ device ] ) ] ),
		rule( button, [
			isDesktop ? declare( 'color', attributes.filterButtonColor ) : '',
			isDesktop
				? declare(
						'background-color',
						attributes.filterButtonBackgroundColor
				  )
				: '',
			buildCaseTypography( attributes, 'filterButton', device ),
		] ),
		isDesktop
			? rule( `${ button }[aria-pressed="true"]`, [
					declare( 'color', attributes.filterButtonActiveColor ),
					declare(
						'background-color',
						attributes.filterButtonActiveBackgroundColor
					),
			  ] )
			: '',
	]
		.filter( Boolean )
		.join( ' ' );
};
