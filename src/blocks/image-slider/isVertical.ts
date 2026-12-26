import { resolveCarouselDirection } from '@Carousel/carouselEffect';
import type { ImageSliderAttributes } from './types';

/**
 * Whether the slider moves up and down. The rule of the shared carousels, and
 * not with the creative effect, which moves its slides sideways.
 *
 * @param attributes Block attributes.
 * @return True for a vertical slider.
 */
const isVertical = ( attributes: Partial< ImageSliderAttributes > ) =>
	attributes.carouselEffect !== 'creative' &&
	resolveCarouselDirection( attributes ) === 'vertical';

export default isVertical;
