/**
 * Image Slider Block - helpers of the style files
 */

import { autoWidthOf } from '@Carousel/autoWidth';
import {
	fitDeclarations,
	frameDeclarations,
	preInitProperties,
	resolveByDevice,
} from '@Carousel/styling/mediaFrame';
import { hasDeviceImage } from '../deviceImages';
import { centersFewSlides } from '../fewSlides';
import { isMosaic } from '../mosaic';
import { slideRows } from '../rows';
import { isTaper } from '../taper';
import type { Device, ImageSliderAttributes, Responsive } from '../types';
import { isVertical, verticalDevices } from '../vertical';
import { hasBackgroundVideo } from '../videoFile';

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
 * @return CSS declarations, or an empty string where Height decides, as it does
 *         for slides of natural width.
 */
const ratioDeclarations = (
	attributes: ImageSliderAttributes,
	device: Device
) =>
	attributes.carouselAutoWidth?.[ device ] === true
		? ''
		: frameDeclarations(
				resolveByDevice( attributes.imageAspectRatio )[ device ]
		  );

/** The height in style.scss. */
const DEFAULT_HEIGHT = 'clamp(250px, 50vh, 500px)';

/**
 * Height as a length for a custom property. An empty value takes the one of the
 * larger device.
 *
 * @param attributes                   Block attributes.
 * @param attributes.layoutHeight
 * @param attributes.layoutHeightUnits
 * @param device                       `Desktop`, `Tablet` or `Mobile`.
 * @return CSS length. The default one for a percentage, which has nothing to
 *         refer to.
 */
const lengthOfHeight = (
	{ layoutHeight, layoutHeightUnits }: ImageSliderAttributes,
	device: Device
) => {
	const devices: Device[] = [ 'Mobile', 'Tablet', 'Desktop' ];
	const from = devices
		.slice( devices.indexOf( device ) )
		.find( ( name ) => layoutHeight?.[ name ] );
	const unit = from && ( layoutHeightUnits?.[ from ] || 'px' );
	return from && unit !== '%'
		? `${ layoutHeight[ from ] }${ unit }`
		: DEFAULT_HEIGHT;
};

/**
 * The size of the box around the image on one device: its ratio or its height.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS declarations, or an empty string on a vertical device, where the
 *         height of the slider decides.
 */
const boxSizeDeclarations = (
	attributes: ImageSliderAttributes,
	device: Device
) => {
	const vertical = verticalDevices( attributes );
	if ( vertical[ device ] ) {
		return '';
	}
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
	if (
		larger &&
		( vertical[ larger ] || ratioDeclarations( attributes, larger ) )
	) {
		// The larger device has a ratio or is vertical, and sets no height.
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
 * The height of a vertical slider on one device. Like Height, an empty value
 * takes the one of the larger device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @param perView    Slides one above the other.
 * @param gap        Space between two slides in pixels.
 * @return CSS declaration, or an empty string where style.scss decides.
 */
const verticalHeightDeclaration = (
	attributes: ImageSliderAttributes,
	device: Device,
	perView: number | string,
	gap: number | string
) => {
	const {
		carouselVerticalHeight,
		carouselVerticalHeightUnits,
		layoutHeight,
		layoutHeightUnits,
	} = attributes;
	const devices = ( [ 'Mobile', 'Tablet', 'Desktop' ] as const ).slice(
		[ 'Mobile', 'Tablet', 'Desktop' ].indexOf( device )
	);
	const valueOf = (
		heights?: Partial< Responsive< string | number > >,
		units?: Partial< Responsive< string > >
	) => {
		const name = devices.find( ( item ) => heights?.[ item ] );
		return name ? `${ heights![ name ] }${ units?.[ name ] || 'px' }` : '';
	};

	const height = valueOf(
		carouselVerticalHeight,
		carouselVerticalHeightUnits
	);
	if ( height ) {
		return ` --gslider-vertical-height: ${ height };`;
	}
	const slideHeight = valueOf( layoutHeight, layoutHeightUnits );
	if ( ! slideHeight ) {
		return '';
	}
	const count = Math.max( 1, parseFloat( String( perView ) ) || 1 );
	const gaps = ( count - 1 ) * ( parseInt( String( gap ), 10 ) || 0 );
	return ` --gslider-vertical-height: calc(${ count } * ${ slideHeight } + ${ Number(
		gaps.toFixed( 2 )
	) }px);`;
};

/**
 * The slide width and the gap before Swiper starts, for a slider whose height
 * follows from the width, or whose slides have their natural width: those need
 * the gap. The values are the ones save.tsx gives Swiper. A vertical slider needs
 * both for its height, and one with rows needs them and the number of rows. Few
 * slides need them to stand in the middle from the start, and a mosaic or a
 * taper to stand at all.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS declarations, or an empty string for any other slider.
 */
const preInitDeclarations = (
	attributes: ImageSliderAttributes,
	device: Device
) => {
	const { carouselPerColumn, carouselPerColumnGap } = attributes;
	const hasRatio = ( [ 'Desktop', 'Tablet', 'Mobile' ] as const ).some(
		( name ) => ratioDeclarations( attributes, name )
	);
	const vertical = isVertical( attributes );
	const rows = slideRows( attributes );
	if (
		! hasRatio &&
		! autoWidthOf( attributes.carouselAutoWidth ) &&
		! vertical &&
		! rows &&
		! isMosaic( attributes ) &&
		! isTaper( attributes ) &&
		! centersFewSlides( attributes )
	) {
		return '';
	}
	const [ perView, gap ] =
		device === 'Mobile'
			? [
					carouselPerColumn?.Mobile || 1,
					carouselPerColumnGap?.Mobile || 0,
			  ]
			: [
					carouselPerColumn?.[ device ] || 2,
					carouselPerColumnGap?.[ device ] ?? 20,
			  ];
	return `${ preInitProperties( perView, gap ) }${
		rows ? ` --gslider-rows: ${ rows[ device ] };` : ''
	}${
		verticalDevices( attributes )[ device ]
			? verticalHeightDeclaration( attributes, device, perView, gap )
			: ''
	}`;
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
        ${ box } .gslider-image-link > img${
			hasDeviceImage( attributes.images )
				? `,
        ${ box } .gslider-image-item > picture > img,
        ${ box } .gslider-image-link > picture > img`
				: ''
		} {
            ${ declarations }
        }
	`;
};

/**
 * The rules for the slides with a looping video on one device: their image fits
 * as the others do, and the video lies on it. Printed only with such a slide.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rules, or an empty string.
 */
const loopingVideoRules = (
	attributes: ImageSliderAttributes,
	device: Device
) => {
	const { blockId, images, imageMaxWidth, imageMaxWidthUnits } = attributes;
	if ( ! hasBackgroundVideo( images ) ) {
		return '';
	}
	const slide = `.${ blockId }.gslider-image-slider-wrapper .gslider-image-slider-content-wrapper`;
	const box = `${ slide } .gslider-autoplay-video-box`;
	const video = `${ slide } .gslider-autoplay-video`;
	const fit = imageFitDeclarations( attributes, device );
	const isCover =
		resolveByDevice( attributes.imageFit )[ device ] === 'cover';
	return `${
		imageMaxWidth?.[ device ]
			? `
        ${ video } {
            max-width: ${ imageMaxWidth[ device ] }${ imageMaxWidthUnits[ device ] };
            margin: 0 auto;
        }`
			: ''
	}${
		fit
			? `
        ${ box } {
            height: 100%;
        }
        ${ box } > img${
			hasDeviceImage( images )
				? `,\n        ${ box } > picture > img`
				: ''
		}${ isCover ? `,\n        ${ video }` : '' } {
            ${ fit }
        }`
			: ''
	}`;
};

export {
	DEFAULT_HEIGHT,
	resolveGradient,
	ratioDeclarations,
	boxSizeDeclarations,
	preInitDeclarations,
	imageFitDeclarations,
	imageFitRules,
	lengthOfHeight,
	loopingVideoRules,
};
