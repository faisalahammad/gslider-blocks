import { autoWidthOf } from '@Carousel/autoWidth';
import { resolveCarouselDirection } from '@Carousel/carouselEffect';
import type { CarouselAttributes } from '@Carousel/types';
import type { ImageSliderAttributes } from './types';

/**
 * Whether the slider moves up and down. The rule of the shared carousels, and
 * not with the creative effect, which moves its slides sideways, or with slides
 * of natural width, which make a row.
 *
 * @param attributes Block attributes.
 * @return True for a vertical slider.
 */
const isVertical = ( attributes: Partial< ImageSliderAttributes > ) =>
	attributes.carouselEffect !== 'creative' &&
	! autoWidthOf( attributes.carouselAutoWidth ) &&
	// The strip and the progress line have their own types under shared names.
	resolveCarouselDirection( attributes as Partial< CarouselAttributes > ) ===
		'vertical';

export default isVertical;
