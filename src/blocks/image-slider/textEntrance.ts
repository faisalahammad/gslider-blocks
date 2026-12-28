/**
 * The entrance of the title and the button of a slide: which sliders have it.
 */

import { autoWidthOf } from '@Carousel/autoWidth';
import { ENTRANCE_UNITS } from '@Carousel/textEntrance';
import { LINEUP } from './lineup';
import { isMarquee } from './marquee';
import { MOSAIC } from './mosaic';
import { RING } from './ring';
import { slideRows } from './rows';
import { TAPER } from './taper';
import type { ImageSliderAttributes } from './types';
import { isUnfold } from './unfold';
import { withVertical } from './vertical';

/** The texts: with a button they have an element of their own. */
export const ENTRANCE_TEXT =
	'.gslider-image-slider-caption:not(.has-button), .gslider-image-slider-caption-text';

/** These show several slides, but the text of one. */
const ONE_TEXT = [ 'coverflow', RING, LINEUP ];

/**
 * Whether the settings leave one slide in front, whose text can come in. Where
 * many texts show at once they would all move, or be missing.
 *
 * @param attributes Block attributes, as stored.
 * @return True where the setting is offered.
 */
export const offersTextEntrance = (
	attributes: ImageSliderAttributes
): boolean => {
	const {
		carouselAutoWidth,
		carouselEffect,
		carouselPerColumn,
		imageCaptionPosition,
	} = attributes;
	return (
		! isMarquee( attributes ) &&
		! isUnfold( attributes ) &&
		! slideRows( withVertical( attributes ) ) &&
		! autoWidthOf( carouselAutoWidth ) &&
		imageCaptionPosition !== 'hover' &&
		! [ MOSAIC, TAPER ].includes( carouselEffect ) &&
		( ONE_TEXT.includes( carouselEffect ) ||
			Object.values( carouselPerColumn ?? {} ).some(
				( columns ) => Number( columns ) < 2
			) )
	);
};

/**
 * The entrance a slider runs with.
 *
 * @param attributes Block attributes, as stored.
 * @return Its name, or an empty string for none.
 */
export const textEntranceOf = ( attributes: ImageSliderAttributes ): string =>
	Object.keys( ENTRANCE_UNITS ).includes( attributes.textEntrance ) &&
	offersTextEntrance( attributes )
		? attributes.textEntrance
		: '';

/**
 * The classes of the wrapper.
 *
 * @param attributes Block attributes, as stored.
 * @return The classes with a space before each, or an empty string.
 */
export const textEntranceClasses = (
	attributes: ImageSliderAttributes
): string => {
	const entrance = textEntranceOf( attributes );
	const { textEntranceSpeed } = attributes;
	return entrance
		? ` has-text-entrance is-text-${ entrance }${
				[ 'slow', 'fast' ].includes( textEntranceSpeed )
					? ` is-text-${ textEntranceSpeed }`
					: ''
		  }`
		: '';
};

/**
 * What the shared script needs to know of a slider.
 *
 * @param entrance Name of the entrance.
 * @param effect   Effect of the slider.
 * @return Options of bindTextEntrance().
 */
export const entranceOptions = ( entrance: string, effect?: string ) => ( {
	entrance,
	text: ENTRANCE_TEXT,
	hasOneText: ONE_TEXT.includes( effect ?? '' ),
} );

/**
 * Read the entrance from the classes save() printed.
 *
 * @param wrapper Wrapper of the slider.
 * @return Its name, or undefined for none.
 */
export const savedEntrance = ( wrapper: HTMLElement ): string | undefined =>
	wrapper.classList.contains( 'has-text-entrance' )
		? Object.keys( ENTRANCE_UNITS ).find( ( name ) =>
				wrapper.classList.contains( `is-text-${ name }` )
		  )
		: undefined;
