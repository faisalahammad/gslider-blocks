/**
 * Image Slider Block - rules for a caption below the image
 */

import { boxSizeDeclarations, DEFAULT_HEIGHT } from './helpers';
import type { Device, ImageSliderAttributes } from '../types';
import { verticalDevices } from '../vertical';

/**
 * The height or the ratio of the image on one device while the caption is below it.
 *
 * The box around both then grows with the caption, so the size applies to
 * the image alone.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rules, or an empty string for any other caption position.
 */
const buildCaptionBelow = (
	attributes: ImageSliderAttributes,
	device: Device
) => {
	const { blockId, imageCaptionPosition } = attributes;

	const size =
		boxSizeDeclarations( attributes, device ) ||
		( device === 'Desktop' && `height: ${ DEFAULT_HEIGHT };` );

	// On a vertical device the image gets the room the caption leaves.
	if (
		imageCaptionPosition !== 'below' ||
		! size ||
		verticalDevices( attributes )[ device ]
	) {
		return '';
	}

	const wrapper = `.${ blockId }.gslider-image-slider-wrapper`;

	return `
        ${ wrapper }.is-caption-below .gslider-image-slider-content-wrapper .gslider-image-item {
            ${ size }
        }
	`;
};

export default buildCaptionBelow;
