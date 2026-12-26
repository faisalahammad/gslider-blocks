import { setAutoplay } from './playPause';
import { slideRows } from './rows';
import type { Device, ImageSliderAttributes } from './types';

/**
 * Whether the image of the active slide zooms slowly. The only place of this
 * rule.
 *
 * @param attributes                Block attributes.
 * @param attributes.kenBurnsEffect `in` or `out`. Any other value is no zoom.
 * @return True when it zooms.
 */
export const hasSlowZoom = ( {
	kenBurnsEffect,
}: Partial< Pick< ImageSliderAttributes, 'kenBurnsEffect' > > ): boolean =>
	kenBurnsEffect === 'in' || kenBurnsEffect === 'out';

/**
 * Whether a device shows fewer than two slides. The zoom runs only there.
 *
 * @param carouselPerColumn Columns per device.
 * @param device            `Desktop`, `Tablet` or `Mobile`.
 * @param carouselAutoWidth Devices with slides of natural width, where several
 *                          can show.
 * @return True when the zoom can run.
 */
export const canZoomOn = (
	carouselPerColumn: ImageSliderAttributes[ 'carouselPerColumn' ],
	device: Device,
	carouselAutoWidth?: ImageSliderAttributes[ 'carouselAutoWidth' ]
): boolean =>
	carouselAutoWidth?.[ device ] !== true &&
	( Number( carouselPerColumn?.[ device ] ) ||
		( device === 'Mobile' ? 1 : 2 ) ) < 2;

/**
 * The size of an image that is not zooming, for a zoom that goes out: it is
 * large from the start, also in a slide that is dragged into view. Not where
 * two slides or two rows show, as nothing zooms there.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS transform.
 */
export const slowZoomRest = (
	attributes: ImageSliderAttributes,
	device: Device
): string => {
	const { carouselAutoWidth, carouselPerColumn, kenBurnsScale } = attributes;
	const hasOneRow = ( slideRows( attributes )?.[ device ] ?? 1 ) === 1;
	return hasOneRow &&
		canZoomOn( carouselPerColumn, device, carouselAutoWidth )
		? `scale(${ Number( kenBurnsScale?.[ device ] ) || 1.15 })`
		: 'none';
};

/**
 * Attributes to set together with a chosen zoom. With Autoplay on the images
 * never stop moving, so the play/pause button comes with it. A button the
 * author turned off stays off.
 *
 * @param kenBurnsEffect           The chosen zoom.
 * @param attributes               The settings now.
 * @param attributes.autoplay      Whether the slider moves on its own.
 * @param attributes.showPlayPause Not set in sliders saved before 1.2.5.
 * @return The changed attributes, without the zoom.
 */
export const playPauseForZoom = (
	kenBurnsEffect: string,
	{
		autoplay,
		showPlayPause,
	}: Partial< Pick< ImageSliderAttributes, 'autoplay' | 'showPlayPause' > >
): Partial< ImageSliderAttributes > =>
	autoplay && hasSlowZoom( { kenBurnsEffect } )
		? setAutoplay( true, showPlayPause )
		: {};
