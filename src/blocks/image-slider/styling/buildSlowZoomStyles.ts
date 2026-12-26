/**
 * Image Slider Block - values of the slow zoom on the active slide
 *
 * The rules that use them are in style.scss.
 */

import { slideRows } from '../rows';
import { canZoomOn, hasSlowZoom } from '../slowZoom';
import type { Device, ImageSliderAttributes } from '../types';

/** What `imagePosition` holds, such as `top left`. */
const POSITION = /^(top|center|bottom) (left|center|right)$/;

/**
 * How long a zoom takes: the time a slide is on show, or five seconds in a
 * slider that does not move on its own.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS time.
 */
const durationOf = ( attributes: ImageSliderAttributes, device: Device ) => {
	const { autoplay, autoplayDelay, speed } = attributes;
	if ( ! autoplay ) {
		return '5s';
	}
	// The fallbacks are the ones save() gives Swiper.
	const delay = Number( autoplayDelay?.[ device ] ) || 1000;
	return `${ delay + ( Number( speed?.[ device ] ) || 800 ) }ms`;
};

/**
 * The custom properties of the slow zoom on one device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rule, or an empty string without a zoom.
 */
const buildSlowZoom = (
	attributes: ImageSliderAttributes,
	device: Device
): string => {
	if ( ! hasSlowZoom( attributes ) ) {
		return '';
	}
	const {
		blockId,
		carouselAutoWidth,
		carouselPerColumn,
		imagePosition,
		kenBurnsEffect,
		kenBurnsScale,
	} = attributes;
	const scale = Number( kenBurnsScale?.[ device ] ) || 1.15;
	const position = imagePosition?.[ device ];
	const isOut = kenBurnsEffect === 'out';

	// An image that zooms out is large from the start, also in a slide that is
	// dragged into view. Not where two slides show, as nothing zooms there.
	const hasOneRow = ( slideRows( attributes )?.[ device ] ?? 1 ) === 1;
	const rest =
		hasOneRow && canZoomOn( carouselPerColumn, device, carouselAutoWidth )
			? `scale(${ scale })`
			: 'none';

	return `
        .${ blockId }.gslider-image-slider-wrapper {
            --gslider-ken-burns-from: ${ isOut ? scale : 1 };
            --gslider-ken-burns-to: ${ isOut ? 1 : scale };
            --gslider-ken-burns-duration: ${ durationOf( attributes, device ) };
            ${ isOut ? `--gslider-slow-zoom-rest: ${ rest };` : '' }
            ${
				POSITION.test( position )
					? `--gslider-ken-burns-origin: ${ position };`
					: ''
			}
        }
	`;
};

export default buildSlowZoom;
