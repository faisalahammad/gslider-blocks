import { safeColor } from '@Carousel/styling/cssColor';
import type { Device, ImageSliderAttributes } from './types';

type OverlayAttributes = Pick<
	ImageSliderAttributes,
	'showImageOverlay' | 'imageOverlayColor'
>;

const DEVICES: Device[] = [ 'Desktop', 'Tablet', 'Mobile' ];

const isOn = ( { showImageOverlay }: OverlayAttributes, device: Device ) =>
	showImageOverlay?.[ device ] === true;

/**
 * Whether the images have a color over them on at least one device.
 *
 * @param attributes Block attributes.
 * @return True with an overlay.
 */
export const hasImageOverlay = ( attributes: OverlayAttributes ) =>
	DEVICES.some( ( device ) => isOn( attributes, device ) );

/**
 * The color over the images on one device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS color, `transparent` where the overlay is off.
 */
export const imageOverlayColorOn = (
	attributes: OverlayAttributes,
	device: Device
) =>
	( isOn( attributes, device ) &&
		safeColor( attributes.imageOverlayColor ) ) ||
	'transparent';

/**
 * The color of the previewed device for the wrapper in the editor.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS custom property, or nothing without an overlay.
 */
export const imageOverlayProperties = (
	attributes: OverlayAttributes,
	device: Device
): Record< string, string > =>
	hasImageOverlay( attributes )
		? {
				'--gslider-image-overlay': imageOverlayColorOn(
					attributes,
					device
				),
		  }
		: {};
