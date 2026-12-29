/**
 * The background and the padding of a card. The four sides are the ones the
 * author set, also on a right-to-left page.
 */

import { contentLayout } from '../caseLayout';
import { declare, rule } from './buildGlobalStyles';
import type { BeforeAfterAttributes, Device } from '../types';

/**
 * Build the rule for one device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rule, empty when nothing is set.
 */
export const buildCaseCardStyles = (
	attributes: BeforeAfterAttributes,
	device: Device
) => {
	if ( contentLayout( attributes ) !== 'card' ) {
		return '';
	}

	const padding = {
		Desktop: attributes.caseCardPaddingDesktopCssStyle,
		Tablet: attributes.caseCardPaddingTabletCssStyle,
		Mobile: attributes.caseCardPaddingMobileCssStyle,
	}[ device ];

	// The color is the same on every device.
	return rule(
		`.${ attributes.blockId }.gslider-before-after-wrapper .gslider-before-after-case`,
		[
			device === 'Desktop'
				? declare(
						'background-color',
						attributes.caseCardBackgroundColor
				  )
				: '',
			declare( 'padding', padding ),
		]
	);
};
