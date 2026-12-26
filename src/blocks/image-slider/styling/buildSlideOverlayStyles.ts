/**
 * Image Slider Block - the overlay colors of single slides
 */

import { slideOverlays } from '../imageOverlay';
import type { ImageSliderAttributes } from '../types';

/**
 * One rule for each slide with a color of its own, for every device: set on the
 * image box, it wins over the color the wrapper has for a device.
 *
 * @param attributes Block attributes.
 * @return CSS rules, or an empty string without such a slide.
 */
const buildSlideOverlays = ( attributes: ImageSliderAttributes ) =>
	slideOverlays( attributes.images )
		.map(
			( { className, color } ) => `
        .${ attributes.blockId }.gslider-image-slider-wrapper .gslider-image-item.${ className } {
            --gslider-image-overlay: ${ color };
        }`
		)
		.join( '' );

export default buildSlideOverlays;
