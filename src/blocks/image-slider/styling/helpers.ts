/**
 * Image Slider Block - helpers of the style files
 */

import {
	fitDeclarations,
	frameDeclarations,
	preInitProperties,
	resolveByDevice,
} from '@Carousel/styling/mediaFrame';
import type { Device, ImageSliderAttributes } from '../types';

const resolveGradient = (
	customEnabled: boolean,
	customValue: string,
	gradient: string,
	classic: string
) => {
	if ( customEnabled && customValue ) {
		return customValue;
	}
	if ( gradient ) {
		return gradient;
	}
	return classic;
};

/**
 * The ratio of the box around the image on one device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS declarations, or an empty string where Height decides.
 */
const ratioDeclarations = (
	attributes: ImageSliderAttributes,
	device: Device
) =>
	frameDeclarations(
		resolveByDevice( attributes.imageAspectRatio )[ device ]
	);

/** The height in style.scss. */
const DEFAULT_HEIGHT = 'clamp(250px, 50vh, 500px)';

/**
 * The size of the box around the image on one device: its ratio or its height.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS declarations.
 */
const boxSizeDeclarations = (
	attributes: ImageSliderAttributes,
	device: Device
) => {
	const ratio = ratioDeclarations( attributes, device );
	if ( ratio ) {
		return ratio;
	}

	const { layoutHeight, layoutHeightUnits } = attributes;
	const heightOf = ( name: Device ) =>
		layoutHeight[ name ]
			? `${ layoutHeight[ name ] }${ layoutHeightUnits[ name ] }`
			: '';
	const ownHeight = heightOf( device );

	const larger =
		device === 'Mobile' ? 'Tablet' : device === 'Tablet' && 'Desktop';
	if ( larger && ratioDeclarations( attributes, larger ) ) {
		// The rule of the larger device sets a ratio and no height.
		const height =
			ownHeight ||
			heightOf( larger ) ||
			heightOf( 'Desktop' ) ||
			DEFAULT_HEIGHT;
		return `aspect-ratio: auto; height: ${ height };`;
	}
	return ownHeight ? `height: ${ ownHeight };` : '';
};

/**
 * The slide width before Swiper starts, for a slider whose height follows from
 * it. The values are the ones save.js gives Swiper.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS declarations, or an empty string where the height is fixed.
 */
const preInitDeclarations = (
	attributes: ImageSliderAttributes,
	device: Device
) => {
	const { carouselPerColumn, carouselPerColumnGap } = attributes;
	const hasRatio = ( [ 'Desktop', 'Tablet', 'Mobile' ] as const ).some(
		( name ) => ratioDeclarations( attributes, name )
	);
	if ( ! hasRatio ) {
		return '';
	}
	return device === 'Mobile'
		? preInitProperties(
				carouselPerColumn?.Mobile || 1,
				carouselPerColumnGap?.Mobile || 0
		  )
		: preInitProperties(
				carouselPerColumn?.[ device ] || 2,
				carouselPerColumnGap?.[ device ] ?? 20
		  );
};

/**
 * The fit of the image in its box on one device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS declarations, or an empty string where the image has its natural
 *         height.
 */
const imageFitDeclarations = (
	attributes: ImageSliderAttributes,
	device: Device
) =>
	fitDeclarations(
		resolveByDevice( attributes.imageFit )[ device ],
		resolveByDevice( attributes.imagePosition )[ device ]
	);

/**
 * The rules that fit the image into its box on one device.
 *
 * The poster of a video fills the slide by a rule of its own. The selectors
 * name a direct child because the poster is none, and a generated selector
 * cannot exclude it with `:not()`.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rules, or an empty string.
 */
const imageFitRules = ( attributes: ImageSliderAttributes, device: Device ) => {
	const declarations = imageFitDeclarations( attributes, device );
	if ( ! declarations ) {
		return '';
	}
	const box = `.${ attributes.blockId }.gslider-image-slider-wrapper .gslider-image-slider-content-wrapper`;
	return `
        ${ box } .gslider-image-item,
        ${ box } .gslider-image-item > .gslider-image-link {
            height: 100%;
        }
        ${ box } .gslider-image-item > img,
        ${ box } .gslider-image-link > img {
            ${ declarations }
        }
	`;
};

export {
	resolveGradient,
	ratioDeclarations,
	boxSizeDeclarations,
	preInitDeclarations,
	imageFitDeclarations,
	imageFitRules,
};
