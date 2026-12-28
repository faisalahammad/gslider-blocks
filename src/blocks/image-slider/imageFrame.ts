import { autoWidthOf } from '@Carousel/autoWidth';
import { withMarquee } from './marquee';
import { isMosaic } from './mosaic';
import { withRows } from './rows';
import { isTaper } from './taper';
import type { ImageSliderAttributes } from './types';
import { withUnfold } from './unfold';
import { withVertical } from './vertical';

/**
 * Whether each image has a frame of its own, for the padding, the background,
 * the border, the shadow, the width and the fit of an image. The effects Mosaic
 * and Taper cut the images to the places of their layout, and `_mosaic.scss` and
 * `_taper.scss` leave these settings out.
 *
 * @param attributes Stored block attributes.
 * @return False while one of the two effects runs. The stored settings stay.
 */
export const hasImageFrame = ( attributes: ImageSliderAttributes ): boolean => {
	const used = withRows(
		withVertical( withMarquee( withUnfold( attributes ) ) )
	);
	return (
		!! autoWidthOf( used.carouselAutoWidth ) ||
		! ( isMosaic( used ) || isTaper( used ) )
	);
};
