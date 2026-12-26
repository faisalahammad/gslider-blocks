/**
 * Image Slider Block - rules of a caption box with a button
 */

import type { Device, ImageSliderAttributes } from '../types';

/**
 * The button shows on every device, and the text above it only where captions
 * are on. The extra class outranks the caption rule that hides the box.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rules, or an empty string without buttons.
 */
const buildSlideButton = (
	attributes: ImageSliderAttributes,
	device: Device
) => {
	const { blockId, enableSlideButtons, showCaption } = attributes;
	if ( ! enableSlideButtons ) {
		return '';
	}
	const box = `.${ blockId }.gslider-image-slider-wrapper .gslider-image-slider-caption.has-button`;

	return `
        ${ box } {
            display: block;
        }
        ${ box } .gslider-image-slider-caption-text {
            display: ${ showCaption?.[ device ] ? 'block' : 'none' };
        }
	`;
};

export default buildSlideButton;
