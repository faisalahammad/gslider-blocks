/**
 * Image Slider Block - rules for a text panel beside the image
 */

import { isSplit, panelWidth, stackReason } from '../captionSplit';
import type { Device, ImageSliderAttributes } from '../types';
import { verticalDevices } from '../vertical';
import { boxSizeDeclarations, DEFAULT_HEIGHT } from './helpers';

const DEVICES: Device[] = [ 'Desktop', 'Tablet', 'Mobile' ];

/**
 * The size of the image where the text is below it. Beside the text it has the
 * height of the slide.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS declarations, or an empty string where the rule of the larger
 *         device holds.
 */
const imageSize = ( attributes: ImageSliderAttributes, device: Device ) => {
	const larger = DEVICES.slice( 0, DEVICES.indexOf( device ) ).reverse();
	const isStacked = !! stackReason( attributes, device );
	const wasStacked =
		larger.length > 0 && !! stackReason( attributes, larger[ 0 ] );
	if ( ! isStacked ) {
		return wasStacked ? 'aspect-ratio: auto; height: auto;' : '';
	}
	if ( verticalDevices( attributes )[ device ] ) {
		// It gets the room the text leaves.
		return '';
	}
	const size = boxSizeDeclarations( attributes, device );
	if ( size || wasStacked ) {
		return size;
	}
	const { layoutHeight, layoutHeightUnits } = attributes;
	const from = larger.find( ( name ) => layoutHeight[ name ] );
	return `height: ${
		from
			? `${ layoutHeight[ from ] }${ layoutHeightUnits[ from ] }`
			: DEFAULT_HEIGHT
	};`;
};

/**
 * The panel width where the panel is beside the image, and the size of the
 * image where the text is below it. The layout itself is in
 * _caption-position.scss.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rules, or an empty string for any other caption position.
 */
const buildCaptionSplit = (
	attributes: ImageSliderAttributes,
	device: Device
) => {
	if ( ! isSplit( attributes ) ) {
		return '';
	}
	const wrapper = `.${ attributes.blockId }.gslider-image-slider-wrapper`;
	const image = '.gslider-image-slider-content-wrapper .gslider-image-item';
	const size = imageSize( attributes, device );

	return `${
		stackReason( attributes, device )
			? ''
			: `
        ${ wrapper }.is-caption-split {
            --gslider-caption-split-width: ${ panelWidth(
				attributes,
				device
			) }%;
        }`
	}${
		size
			? `
        ${ wrapper }.is-caption-split ${ image },
        ${ wrapper }.is-caption-below ${ image } {
            ${ size }
        }`
			: ''
	}
	`;
};

export default buildCaptionSplit;
