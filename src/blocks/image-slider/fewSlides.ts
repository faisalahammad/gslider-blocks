import { autoWidthOf } from '@Carousel/autoWidth';
import { isMarquee } from './marquee';
import { withMosaic } from './mosaic';
import { slideRows } from './rows';
import { effectToSave, showsSingleSlide } from './slideEffect';
import { TAPER } from './taper';
import type { ImageSliderAttributes } from './types';
import { withVertical } from './vertical';

/**
 * Whether a row that is too short for the slider can stand in its middle. A
 * loop has no end, rows fill their first column, and the others have a place
 * of their own for the active slide.
 *
 * @param attributes Block attributes.
 * @return True where the setting has an effect.
 */
export const canCenterFewSlides = (
	attributes: ImageSliderAttributes
): boolean => {
	const { carouselEffect, carouselPerColumn, centeredSlides, infiniteLoop } =
		withMosaic( attributes );
	const effect = effectToSave(
		carouselEffect,
		!! autoWidthOf( withVertical( attributes ).carouselAutoWidth )
	);
	return (
		! infiniteLoop &&
		! centeredSlides &&
		! isMarquee( attributes ) &&
		! slideRows( attributes ) &&
		effect !== TAPER &&
		! showsSingleSlide( effect, carouselPerColumn )
	);
};

/**
 * Whether few slides stand in the middle. BlockParser.php has the same rule for
 * the REST API.
 *
 * @param attributes Block attributes.
 * @return True when it is on and has an effect.
 */
export const centersFewSlides = ( attributes: ImageSliderAttributes ) =>
	attributes.centerFewSlides === true && canCenterFewSlides( attributes );
