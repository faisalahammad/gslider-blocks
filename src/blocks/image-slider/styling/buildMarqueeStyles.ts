/**
 * Image Slider Block - space around a marquee
 *
 * Arrows and dots outside the slider make room for themselves in place of the
 * padding and the bottom margin of the block. A marquee has neither, and
 * style.scss gives it the values of the block again.
 */

import { isMarquee } from '../marquee';
import type { Device, ImageSliderAttributes } from '../types';

/**
 * The custom properties with that space on one device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rule, or an empty string where nothing is set.
 */
const buildMarquee = (
	attributes: ImageSliderAttributes,
	device: Device
): string => {
	if ( ! isMarquee( attributes ) ) {
		return '';
	}
	const margin = attributes[ `globalMargin${ device }CssStyle` ];
	const padding = attributes[ `globalPadding${ device }CssStyle` ];
	if ( ! margin && ! padding ) {
		return '';
	}
	// One value for all sides, or top, right, bottom and left.
	const sides = margin?.trim().split( /\s+/ ) ?? [];
	const bottom = sides[ 2 ] ?? sides[ 0 ];

	return `
        .${ attributes.blockId }.gslider-image-slider-wrapper {
            ${ bottom ? `--gslider-marquee-margin-bottom: ${ bottom };` : '' }
            ${ padding ? `--gslider-marquee-padding: ${ padding };` : '' }
        }
	`;
};

export default buildMarquee;
