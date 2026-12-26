/**
 * Image Slider Block - height and color of the autoplay progress line
 *
 * The rules that use them are in style.scss.
 */

import showsProgressLine from '../progressLine';
import type { Device, ImageSliderAttributes } from '../types';

/**
 * The height of the line on one device.
 *
 * @param attributes                        Block attributes.
 * @param attributes.autoplayProgressHeight Pixels per device.
 * @param device                            `Desktop`, `Tablet` or `Mobile`.
 * @return CSS length.
 */
export const progressHeightOf = (
	{
		autoplayProgressHeight,
	}: Pick< ImageSliderAttributes, 'autoplayProgressHeight' >,
	device: Device
): string => `${ Number( autoplayProgressHeight?.[ device ] ) || 3 }px`;

/**
 * The custom properties of the line on one device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rule, or an empty string without the line.
 */
const buildProgressLine = (
	attributes: ImageSliderAttributes,
	device: Device
): string => {
	if ( ! showsProgressLine( attributes ) ) {
		return '';
	}
	const { blockId, autoplayProgressColor } = attributes;
	const color =
		device === 'Desktop' && autoplayProgressColor
			? `--gslider-autoplay-progress-color: ${ autoplayProgressColor };`
			: '';

	return `
        .${ blockId }.gslider-image-slider-wrapper {
            --gslider-autoplay-progress-height: ${ progressHeightOf(
				attributes,
				device
			) };
            ${ color }
        }
    `;
};

export default buildProgressLine;
