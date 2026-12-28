import { resolveCarouselDirection } from '@Carousel/carouselEffect';
import { CURTAIN } from './curtain';
import { isLineup } from './lineup';
import { isMosaic } from './mosaic';
import { isRing } from './ring';
import { RISE } from './rise';
import { SLICES } from './slices';
import { isTaper } from './taper';
import { resolveByDevice } from '@Carousel/styling/mediaFrame';
import type { Device, ImageSliderAttributes, Responsive } from './types';

const DEVICES: Device[] = [ 'Desktop', 'Tablet', 'Mobile' ];

/** The attributes the direction depends on. `carouselMode` is of a marquee. */
type DirectionAttributes = Partial<
	Pick<
		ImageSliderAttributes,
		| 'carouselDirection'
		| 'carouselEffect'
		| 'carouselPerColumn'
		| 'carouselVerticalDevices'
	>
>;

/**
 * Whether the chosen direction is vertical and the slider can have it.
 *
 * @param attributes Block attributes.
 * @return False with an effect that turns or stacks the slides sideways, and in
 *         a marquee, whatever the chosen direction is.
 */
export const canBeVertical = ( attributes: DirectionAttributes ): boolean =>
	attributes.carouselEffect !== 'creative' &&
	attributes.carouselEffect !== CURTAIN &&
	attributes.carouselEffect !== RISE &&
	attributes.carouselEffect !== SLICES &&
	! isRing( attributes ) &&
	! isLineup( attributes ) &&
	! isMosaic( attributes ) &&
	! isTaper( attributes ) &&
	resolveCarouselDirection( attributes ) === 'vertical';

/**
 * The devices on which the slides move up and down. The only place of this rule
 * in the block. BlockParser.php has the same one for the REST API.
 *
 * @param attributes Block attributes.
 * @return A boolean per device. A slider saved without the setting is vertical
 *         on all of them.
 */
export const verticalDevices = (
	attributes: DirectionAttributes
): Responsive< boolean > => {
	const vertical = canBeVertical( attributes );
	const isOn = ( device: Device ) =>
		vertical && attributes.carouselVerticalDevices?.[ device ] !== false;
	return {
		Desktop: isOn( 'Desktop' ),
		Tablet: isOn( 'Tablet' ),
		Mobile: isOn( 'Mobile' ),
	};
};

/**
 * Whether the slides move up and down on any device.
 *
 * @param attributes Block attributes.
 * @return True for a slider that is saved as a vertical one.
 */
export const isVertical = ( attributes: DirectionAttributes ): boolean =>
	Object.values( verticalDevices( attributes ) ).includes( true );

/**
 * Whether the slider is vertical on some devices and horizontal on the others.
 *
 * @param attributes Block attributes.
 * @return False for a slider with one direction.
 */
export const hasTwoDirections = ( attributes: DirectionAttributes ): boolean =>
	new Set( Object.values( verticalDevices( attributes ) ) ).size > 1;

/**
 * Classes of the wrapper, to append to its class string. Only a slider that is
 * horizontal on some devices names the others.
 *
 * @param attributes Block attributes.
 * @return The classes, each after a space, or an empty string for a horizontal
 *         slider.
 */
export const verticalClasses = ( attributes: DirectionAttributes ): string => {
	const vertical = verticalDevices( attributes );
	if ( ! hasTwoDirections( attributes ) ) {
		return vertical.Desktop ? ' is-direction-vertical' : '';
	}
	return ` is-direction-vertical is-direction-by-device${ DEVICES.filter(
		( device ) => vertical[ device ]
	)
		.map( ( device ) => ` is-vertical-${ device.toLowerCase() }` )
		.join( '' ) }`;
};

/**
 * The attributes a vertical slider runs with. The settings that it cannot have
 * are off on its vertical devices, and stay stored in the block. The pagination
 * has one setting for all devices, so moving bullets are off on each.
 *
 * For reading only: a control that writes one of these settings takes its value
 * from the stored attributes.
 *
 * @param attributes Block attributes.
 * @return The same object for a horizontal slider.
 */
export const withVertical = <
	Attributes extends Pick<
		ImageSliderAttributes,
		| 'carouselDirection'
		| 'carouselEffect'
		| 'carouselPerColumn'
		| 'carouselAutoWidth'
		| 'dynamicBullets'
		| 'imageAspectRatio'
	> &
		DirectionAttributes,
>(
	attributes: Attributes
): Attributes => {
	if ( ! isVertical( attributes ) ) {
		return attributes;
	}
	const vertical = verticalDevices( attributes );
	const { carouselAutoWidth, imageAspectRatio } = attributes;
	// A smaller device follows the larger one, so each gets a value of its own.
	const ratios = resolveByDevice( imageAspectRatio );
	const autoWidthOn = ( device: Device ) =>
		! vertical[ device ] && carouselAutoWidth?.[ device ] === true;
	const ratioOn = ( device: Device ) =>
		vertical[ device ] ? 'none' : ratios[ device ] || 'none';
	return {
		...attributes,
		carouselAutoWidth: {
			Desktop: autoWidthOn( 'Desktop' ),
			Tablet: autoWidthOn( 'Tablet' ),
			Mobile: autoWidthOn( 'Mobile' ),
		},
		dynamicBullets: false,
		imageAspectRatio: {
			Desktop: ratioOn( 'Desktop' ),
			Tablet: ratioOn( 'Tablet' ),
			Mobile: ratioOn( 'Mobile' ),
		},
	};
};
