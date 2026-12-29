/**
 * The space between several cases, and the columns of a grid. The comparison and its content: beside each
 * other, the share of the comparison and the space between the two; over each
 * other, the box of the content. The stylesheet reads the custom properties and
 * decides where each counts.
 */

import { contentLayout } from '../caseLayout';
import { isGrid, savedColumns } from '../casesGrid';
import { declare, rule } from './buildGlobalStyles';
import type { BeforeAfterAttributes, Device } from '../types';

/**
 * A value with its unit.
 *
 * @param value The number.
 * @param unit  Its unit.
 * @return CSS value, empty without a number. Zero is one.
 */
const withUnit = ( value: string | number | undefined, unit: string ) =>
	value === undefined || value === '' ? '' : `${ value }${ unit }`;

/**
 * Where the parts of the content are, for a selector. Over the picture the
 * stylesheet has sizes and colors of its own, which a setting replaces.
 *
 * @param attributes Block attributes.
 * @return Start of a selector.
 */
export const caseScope = ( attributes: BeforeAfterAttributes ) =>
	`.${ attributes.blockId }.gslider-before-after-wrapper${
		contentLayout( attributes ) === 'hero'
			? ' .gslider-before-after-stage'
			: ''
	}`;

/**
 * Build the rule of the cases for one device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rule, empty when nothing is set.
 */
export const buildCaseStyles = (
	attributes: BeforeAfterAttributes,
	device: Device
) => {
	const layout = contentLayout( attributes );
	const isSplit = layout === 'split';
	const isHero = layout === 'hero';
	const heroPadding = {
		Desktop: attributes.heroContentPaddingDesktopCssStyle,
		Tablet: attributes.heroContentPaddingTabletCssStyle,
		Mobile: attributes.heroContentPaddingMobileCssStyle,
	}[ device ];

	return rule( `.${ attributes.blockId }.gslider-before-after-wrapper`, [
		declare(
			'--gslider-ba-hero-width',
			isHero
				? withUnit( attributes.heroContentWidth?.[ device ], '%' )
				: ''
		),
		// The color is the same on every device.
		declare(
			'--gslider-ba-hero-overlay',
			isHero && device === 'Desktop' ? attributes.heroOverlayColor : ''
		),
		declare( '--gslider-ba-hero-padding', isHero ? heroPadding : '' ),
		declare(
			'--gslider-ba-split-media',
			isSplit
				? withUnit( attributes.splitMediaWidth?.[ device ], '%' )
				: ''
		),
		declare(
			'--gslider-ba-split-gap',
			isSplit ? withUnit( attributes.splitGap?.[ device ], 'px' ) : ''
		),
		declare(
			'--gslider-ba-columns',
			attributes.items.length > 1 && isGrid( attributes )
				? savedColumns( attributes.gridColumns, device )
				: ''
		),
		declare(
			'--gslider-ba-cases-gap',
			attributes.items.length > 1
				? withUnit( attributes.casesGap?.[ device ], 'px' )
				: ''
		),
	] );
};
