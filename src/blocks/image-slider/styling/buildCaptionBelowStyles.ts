/**
 * Image Slider Block - rules for a caption below the image
 */

import { boxSizeDeclarations, DEFAULT_HEIGHT } from './helpers';
import isVertical from '../isVertical';
import type { Device, ImageSliderAttributes } from '../types';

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
		( device === 'Desktop' &&
			! isVertical( attributes ) &&
			`height: ${ DEFAULT_HEIGHT };` );

	if ( imageCaptionPosition !== 'below' || ! size ) {
		return '';
	}

	return `
        .${ blockId }.gslider-image-slider-wrapper.is-caption-below .gslider-image-slider-content-wrapper .gslider-image-item {
            ${ size }
        }
	`;
};

export default buildCaptionBelow;
