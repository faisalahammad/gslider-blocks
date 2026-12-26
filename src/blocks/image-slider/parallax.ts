import { prefersReducedMotion } from '@Utils/animation-utils';
import { slideRows } from './rows';
import { hasSlowZoom } from './slowZoom';
import type { ImageSliderAttributes } from './types';

/**
 * Whether the slider has parallax on a device. It works only where one slide
 * fills the slider and slides: beside each other, slides would rest shifted,
 * and the other effects do not move them sideways.
 *
 * @param attributes                Block attributes.
 * @param attributes.enableParallax The setting.
 * @param attributes.carouselEffect Chosen effect.
 * @param perView                   Slides per view on the device.
 * @param rows                      Rows on the device.
 * @return True when the layers move there.
 */
export const hasParallax = (
	{
		enableParallax,
		carouselEffect,
	}: Pick< ImageSliderAttributes, 'enableParallax' | 'carouselEffect' >,
	perView: number | string,
	rows = 1
) =>
	!! enableParallax &&
	carouselEffect === 'slide' &&
	Number( perView ) === 1 &&
	rows === 1;

/**
 * The `data-swiper-parallax` values of the two layers of a slide, `undefined`
 * for a layer that stays.
 *
 * @param attributes Block attributes.
 * @param enabled    Whether a device has parallax.
 * @return Values for the image and for the caption.
 */
export const parallaxLayers = (
	attributes: ImageSliderAttributes,
	enabled: boolean
) => ( {
	// The slow zoom animates the same `transform`.
	image:
		enabled && ! hasSlowZoom( attributes )
			? attributes.parallaxImageRatio || '20%'
			: undefined,
	caption: enabled ? attributes.parallaxCaptionSpeed || '-300' : undefined,
} );

/**
 * Parallax of the editor preview, which shows one device.
 *
 * @param attributes Block attributes.
 * @return Whether it runs.
 */
export const previewsParallax = ( attributes: ImageSliderAttributes ) =>
	! prefersReducedMotion() &&
	hasParallax(
		attributes,
		attributes.carouselAutoWidth?.[ attributes.deviceType ]
			? 'auto'
			: attributes.carouselPerColumn?.[ attributes.deviceType ] ||
					( attributes.deviceType === 'Mobile' ? 1 : 2 ),
		slideRows( attributes )?.[ attributes.deviceType ]
	);
