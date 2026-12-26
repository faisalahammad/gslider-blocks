import { safeColor } from '@Carousel/styling/cssColor';
import type { Device, ImageSliderAttributes, SliderImage } from './types';

type OverlayAttributes = Pick<
	ImageSliderAttributes,
	'showImageOverlay' | 'imageOverlayColor'
>;

const DEVICES: Device[] = [ 'Desktop', 'Tablet', 'Mobile' ];

const isOn = ( { showImageOverlay }: OverlayAttributes, device: Device ) =>
	showImageOverlay?.[ device ] === true;

/**
 * Whether the block has a color for its images on at least one device.
 *
 * @param attributes Block attributes.
 * @return True with the overlay of the block.
 */
export const hasBlockOverlay = ( attributes: OverlayAttributes ) =>
	DEVICES.some( ( device ) => isOn( attributes, device ) );

/**
 * The color a slide has over its image instead of the one of the block. One
 * that is fully transparent counts: that slide has no overlay.
 *
 * @param slide              The slide.
 * @param slide.overlayColor
 * @return CSS color, or an empty string for a slide that follows the block.
 */
const slideOverlayColor = ( { overlayColor }: SliderImage ) =>
	safeColor( overlayColor );

/**
 * Whether any image has a color over it, from the block or from its slide.
 *
 * @param attributes Block attributes.
 * @return True with an overlay.
 */
export const hasImageOverlay = (
	attributes: OverlayAttributes & Pick< ImageSliderAttributes, 'images' >
) =>
	hasBlockOverlay( attributes ) ||
	attributes.images.some( slideOverlayColor );

const slideClass = ( index: number ) => `has-slide-overlay-${ index + 1 }`;

/**
 * The class of a slide with a color of its own. The generated CSS names it.
 *
 * @param images Every slide, also the hidden ones: they count.
 * @param slide  One of them.
 * @return The class with a space before it, or an empty string.
 */
export const slideOverlayClass = (
	images: SliderImage[],
	slide: SliderImage
) =>
	slideOverlayColor( slide )
		? ` ${ slideClass( images.indexOf( slide ) ) }`
		: '';

/**
 * The slides with a color of their own.
 *
 * @param images Every slide.
 * @return The class and the color of each.
 */
export const slideOverlays = ( images: SliderImage[] ) =>
	images.flatMap( ( slide, index ) => {
		const color = slideOverlayColor( slide );
		return color ? [ { className: slideClass( index ), color } ] : [];
	} );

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
 * @return CSS custom property, or nothing without the overlay of the block.
 */
export const imageOverlayProperties = (
	attributes: OverlayAttributes,
	device: Device
): Record< string, string > =>
	hasBlockOverlay( attributes )
		? {
				'--gslider-image-overlay': imageOverlayColorOn(
					attributes,
					device
				),
		  }
		: {};
