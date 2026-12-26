import type { SliderImage } from '../types';

/**
 * Sets or removes the overlay color of one slide. The slide is found by its
 * place, because a slide can have no ID.
 *
 * @param images The slides.
 * @param index  Place of the slide.
 * @param color  The color, or an empty string to follow the block again.
 * @return The slides with the change. The other slides are the same objects.
 */
const applySlideOverlay = (
	images: SliderImage[],
	index: number,
	color: string
): SliderImage[] =>
	images.map( ( image, i ) => {
		if ( i !== index ) {
			return image;
		}
		const { overlayColor, ...others } = image;
		return color ? { ...others, overlayColor: color } : others;
	} );

export default applySlideOverlay;
