/**
 * Image Slider Block - the height for the frames of the preset Framed
 */

import type { Device, ImageSliderAttributes } from '../types';
import { lengthOfHeight } from './helpers';

/**
 * Height as a custom property. In a narrow slider the frame fits a picture that
 * is as wide as it can be, so its box has no height to take the limit from.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rule, or an empty string for any other preset.
 */
const buildFramed = ( attributes: ImageSliderAttributes, device: Device ) =>
	attributes.presetStyle === 'framed'
		? `
        .${
			attributes.blockId
		}.gslider-image-slider-wrapper { --gslider-framed-height: ${ lengthOfHeight(
			attributes,
			device
		) }; }`
		: '';

export default buildFramed;
