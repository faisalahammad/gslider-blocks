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
import isVertical from '../isVertical';
import type { Device, ImageSliderAttributes } from '../types';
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
	// Swiper sets the height of a vertical slide, see verticalDeclarations().
	if ( isVertical( attributes ) ) {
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
 * The slide width and the gap before Swiper starts, for a slider whose height
 * follows from the width, or whose slides have their natural width: those need
 * the gap. The values are the ones save.js gives Swiper.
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
	// The fallback height of a vertical slider reads them too.
	if (
		! hasRatio &&
		! isVertical( attributes ) &&
		! autoWidthOf( attributes.carouselAutoWidth )
	) {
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

/** A device and the larger ones it inherits from. */
const INHERITS: Record< Device, Device[] > = {
	Desktop: [ 'Desktop' ],
	Tablet: [ 'Tablet', 'Desktop' ],
	Mobile: [ 'Mobile', 'Tablet', 'Desktop' ],
};

/**
 * The height of a vertical slider on one device: its own setting, or else the
 * height of its slides times the slides in view, plus the gaps.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return The value, or an empty string where style.scss decides.
 */
const verticalHeight = (
	attributes: ImageSliderAttributes,
	device: Device
): string => {
	const {
		carouselVerticalHeight,
		carouselVerticalHeightUnits,
		layoutHeight,
		layoutHeightUnits,
		carouselPerColumn,
		carouselPerColumnGap,
	} = attributes;

	const own = carouselVerticalHeight?.[ device ];
	if ( own ) {
		return `${ own }${ carouselVerticalHeightUnits?.[ device ] || 'px' }`;
	}

	const from = INHERITS[ device ].find( ( name ) => layoutHeight?.[ name ] );
	if ( ! from ) {
		return '';
	}
	const slide = `${ layoutHeight[ from ] }${ layoutHeightUnits[ from ] }`;
	// The values save.js gives Swiper.
	const perView = parseFloat(
		String(
			carouselPerColumn?.[ device ] || ( device === 'Mobile' ? 1 : 2 )
		)
	);
	const gap = parseInt(
		String(
			carouselPerColumnGap?.[ device ] ?? ( device === 'Mobile' ? 0 : 20 )
		),
		10
	);
	return `calc(${ perView || 1 } * ${ slide } + ${
		( ( perView || 1 ) - 1 ) * ( gap || 0 )
	}px)`;
};

/**
 * The height property of a vertical slider on one device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS declaration or an empty string.
 */
const verticalDeclarations = (
	attributes: ImageSliderAttributes,
	device: Device
) => {
	if ( ! isVertical( attributes ) ) {
		return '';
	}
	const height = verticalHeight( attributes, device );
	if ( height ) {
		return `--gslider-vertical-height: ${ height };`;
	}
	// The value of a larger device would come through. `initial` brings the
	// fallback of style.scss back.
	return INHERITS[ device ].some( ( name ) =>
		verticalHeight( attributes, name )
	)
		? '--gslider-vertical-height: initial;'
		: '';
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
        ${ box } > img${ isCover ? `,\n        ${ video }` : '' } {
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
	verticalDeclarations,
	imageFitDeclarations,
	imageFitRules,
	loopingVideoRules,
};
