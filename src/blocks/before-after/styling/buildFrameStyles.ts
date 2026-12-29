/**
 * The frame around both images: its largest width, corners, border and shadow.
 * The four sides are the ones the author set, also on a right-to-left page.
 */

import { declare, rule, shadow } from './buildGlobalStyles';
import type { BeforeAfterAttributes, Device } from '../types';

/**
 * The border above and below the picture. The stylesheet adds it to the
 * smallest height of the frame.
 *
 * @param borderWidth The four sides, as the spacing control writes them.
 * @return CSS value, empty without four sides.
 */
const upright = ( borderWidth = '' ) => {
	const sides = borderWidth.trim().split( /\s+/ );
	return sides.length === 4 ? `calc(${ sides[ 0 ] } + ${ sides[ 2 ] })` : '';
};

/**
 * Build the rule of the frame for one device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rule, empty when nothing is set.
 */
export const buildFrameStyles = (
	attributes: BeforeAfterAttributes,
	device: Device
) => {
	const isDesktop = device === 'Desktop';
	const hasBorder =
		!! attributes.frameBorder && attributes.frameBorder !== 'none';

	const maxWidth = attributes.frameMaxWidth?.[ device ];
	const borderRadius = {
		Desktop: attributes.frameBorderRadiusDesktopCssStyle,
		Tablet: attributes.frameBorderRadiusTabletCssStyle,
		Mobile: attributes.frameBorderRadiusMobileCssStyle,
	}[ device ];
	const borderWidth = {
		Desktop: attributes.frameBorderDesktopCssStyle,
		Tablet: attributes.frameBorderTabletCssStyle,
		Mobile: attributes.frameBorderMobileCssStyle,
	}[ device ];

	// The style, the color and the shadow are the same on every device.
	return rule(
		`.${ attributes.blockId }.gslider-before-after-wrapper .gslider-before-after-frame`,
		[
			// A width of 0 would hide the comparison. It is no limit, as for PHP.
			// And a frame with a ratio and a smallest height could leave the page.
			maxWidth && Number( maxWidth ) !== 0
				? declare(
						'max-width',
						`min(100%, ${ maxWidth }${
							attributes.frameMaxWidthUnits?.[ device ] || 'px'
						})`
				  )
				: '',
			declare( 'border-radius', borderRadius ),
			isDesktop && hasBorder
				? declare( 'border-style', attributes.frameBorder )
				: '',
			declare( 'border-width', borderWidth ),
			hasBorder
				? declare( '--gslider-ba-frame-border', upright( borderWidth ) )
				: '',
			isDesktop
				? declare( 'border-color', attributes.frameBorderColor )
				: '',
			isDesktop
				? declare(
						'box-shadow',
						shadow( attributes.frameBoxShadowCssValue )
				  )
				: '',
		]
	);
};
