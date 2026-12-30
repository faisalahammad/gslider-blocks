/**
 * The button of a case: colors, typography and padding. The stylesheet draws
 * its focus ring, which no setting changes.
 */

import { contentLayout } from '../caseLayout';
import { isGrid } from '../casesGrid';
import { caseScope } from './buildCaseStyles';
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
export const buildCaseButtonStyles = (
	attributes: BeforeAfterAttributes,
	device: Device
) => {
	const isHero = contentLayout( attributes ) === 'hero';
	// Five classes: a theme's rule for a focused link can have four and an
	// element, and so has the rule in `_case.scss`. The scope of `hero` has one
	// more than the others.
	const button = `${ caseScope( attributes ) }${
		isHero ? '' : ' .gslider-before-after-case'
	} .gslider-before-after-content .gslider-before-after-button`;
	const isDesktop = device === 'Desktop';
	const padding = {
		Desktop: attributes.caseButtonPaddingDesktopCssStyle,
		Tablet: attributes.caseButtonPaddingTabletCssStyle,
		Mobile: attributes.caseButtonPaddingMobileCssStyle,
	}[ device ];
	// Over the picture and at the bottom of a cell the button is no part of a
	// line, so the alignment of the text does not move it.
	const align =
		isHero || ( attributes.items.length > 1 && isGrid( attributes ) )
			? attributes.caseContentAlign?.[ device ]
			: '';

	// The colors are the same on every device, and those of the mouse are also
	// there for the keyboard.
	return [
		rule( button, [
			isDesktop ? declare( 'color', attributes.caseButtonColor ) : '',
			isDesktop
				? declare(
						'background-color',
						attributes.caseButtonBackgroundColor
				  )
				: '',
			declare( 'padding', padding ),
			declare(
				'margin-left',
				align && ( align === 'left' ? 0 : 'auto' )
			),
			declare(
				'margin-right',
				align && ( align === 'right' ? 0 : 'auto' )
			),
			buildCaseTypography( attributes, 'caseButton', device ),
		] ),
		isDesktop
			? rule( `${ button }:hover, ${ button }:focus-visible`, [
					declare( 'color', attributes.caseButtonColorHover ),
					declare(
						'background-color',
						attributes.caseButtonBackgroundColorHover
					),
			  ] )
			: '',
	]
		.filter( Boolean )
		.join( ' ' );
};
