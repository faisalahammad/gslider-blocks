import { setAutoplay } from './playPause';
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
