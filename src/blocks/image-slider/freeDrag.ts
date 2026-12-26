/**
 * Free Drag: a drag or swipe moves the row freely and it stops anywhere.
 */
import { autoWidthOf } from '@Carousel/autoWidth';
import { isMarquee } from './marquee';
import { effectToSave, showsSingleSlide } from './slideEffect';
import type { ImageSliderAttributes } from './types';

/** The value the PHP sliders print for the same setting. */
export const FREE_DRAG = { freeMode: { enabled: true, momentum: true } };

type FreeDragAttributes = Pick<
	ImageSliderAttributes,
	| 'allowTouchMove'
	| 'carouselAutoWidth'
	| 'carouselEffect'
	| 'carouselMode'
	| 'carouselPerColumn'
	| 'freeMode'
>;

/**
 * Whether the slides can stop anywhere. An effect that shows one slide at a
 * time has to stop on a slide, and a marquee never stops.
 *
 * @param attributes                   Block attributes.
 * @param attributes.allowTouchMove
 * @param attributes.carouselAutoWidth
 * @param attributes.carouselEffect
 * @param attributes.carouselMode
 * @param attributes.carouselPerColumn
 * @return True where the setting has an effect.
 */
export const canDragFreely = ( {
	allowTouchMove,
	carouselAutoWidth,
	carouselEffect,
	carouselMode,
	carouselPerColumn,
}: Omit< FreeDragAttributes, 'freeMode' > ) =>
	allowTouchMove &&
	! isMarquee( { carouselMode } ) &&
	! showsSingleSlide(
		effectToSave( carouselEffect, !! autoWidthOf( carouselAutoWidth ) ),
		carouselPerColumn
	);

/**
 * Whether the slider runs with Free Drag.
 *
 * @param attributes Block attributes.
 * @return True when it is on and can be used.
 */
export const usesFreeDrag = ( attributes: FreeDragAttributes ) =>
	attributes.freeMode && canDragFreely( attributes );
