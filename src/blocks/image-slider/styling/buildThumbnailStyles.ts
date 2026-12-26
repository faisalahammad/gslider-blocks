/**
 * Image Slider Block - sizes and colours of the thumbnail strip
 *
 * The rules that use them are in src/carousel/styles/_thumb-strip-buttons.scss
 * and _thumb-strip-side.scss.
 */

import thumbnailAttributes from '../attributes/thumbnailAttributes';
import { sideThumbs } from '../thumbnailSide';
import { hasThumbnails, thumbnailGapOf } from '../thumbnailStrip';
import type { Device, ImageSliderAttributes } from '../types';
import { hasTwoDirections, verticalDevices } from '../vertical';
import { centerRoom } from './buildNavigationStyles';

type NumberSetting =
	| 'thumbnailsPerView'
	| 'thumbnailHeight'
	| 'thumbnailSideWidth'
	| 'thumbnailBorderRadius'
	| 'thumbnailInactiveOpacity';

/**
 * The custom properties of the strip on one device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @param isAtSide   Whether the strip is a column beside the slider.
 * @return Property names and values.
 */
export const thumbnailProperties = (
	attributes: ImageSliderAttributes,
	device: Device,
	isAtSide = false
): Record< string, string > => {
	const { showThumbnails, thumbnailActiveBorderColor: ringColor } =
		attributes;

	// Without a size, so centred arrows outside do not make room for it.
	if ( showThumbnails[ device ] !== true ) {
		return {
			'--gslider-thumbs-display': 'none',
			'--gslider-thumb-height': '0px',
			'--gslider-thumb-gap': '0px',
		};
	}

	const numberOf = ( name: NumberSetting, min: number ) => {
		const value = parseFloat( String( attributes[ name ]?.[ device ] ) );
		return value >= min
			? value
			: thumbnailAttributes[ name ].default[ device ];
	};
	return {
		'--gslider-thumbs-display': 'grid',
		'--gslider-thumb-gap': '12px',
		'--gslider-thumb-columns': `${ numberOf( 'thumbnailsPerView', 1 ) }`,
		'--gslider-thumb-space': `${ thumbnailGapOf( attributes, device ) }px`,
		...( isAtSide
			? {
					'--gslider-thumb-side-width': `${ numberOf(
						'thumbnailSideWidth',
						24
					) }px`,
					// The number that fits, over the height of the slider.
					'--gslider-thumb-height':
						'calc((100% - (var(--gslider-thumb-columns) - 1) * var(--gslider-thumb-space)) / var(--gslider-thumb-columns))',
			  }
			: {
					'--gslider-thumb-height': `${ numberOf(
						'thumbnailHeight',
						1
					) }px`,
			  } ),
		'--gslider-thumb-radius': `${ numberOf(
			'thumbnailBorderRadius',
			0
		) }px`,
		'--gslider-thumb-opacity': `${ numberOf(
			'thumbnailInactiveOpacity',
			0
		) }`,
		...( ringColor && { '--gslider-thumb-ring': ringColor } ),
	};
};

/**
 * The room for centred arrows outside the slider, which the styles of the
 * arrows put around the whole block. With a strip at a side it is in the column
 * of the slider.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop` or `Tablet`.
 * @return Property names and values.
 */
export const arrowRoom = (
	attributes: ImageSliderAttributes,
	device: Device
): Record< string, string > => {
	const {
		navigationArrowPositionType,
		navigationArrowPosition,
		navigationArrowPositionOutsidePadding: size,
		navigationArrowPositionOutsidePaddingUnits: units,
		showNavigation,
	} = attributes;
	if (
		navigationArrowPositionType !== 'outside' ||
		navigationArrowPosition !== 'center'
	) {
		return {};
	}
	if ( ! showNavigation?.[ device ] ) {
		return {
			'--gslider-thumb-room-block': '0px',
			'--gslider-thumb-room-inline': '0px',
		};
	}
	const vertical = verticalDevices( attributes )[ device ];
	if ( hasTwoDirections( attributes ) ) {
		// The other one can have the value of a larger device.
		const room = centerRoom( attributes, device );
		return {
			'--gslider-thumb-room-block': vertical ? room : '0px',
			'--gslider-thumb-room-inline': vertical ? '0px' : room,
		};
	}
	return size?.[ device ] && units?.[ device ]
		? {
				[ vertical
					? '--gslider-thumb-room-block'
					: '--gslider-thumb-room-inline' ]: `${ size[ device ] }${ units[ device ] }`,
		  }
		: {};
};

/**
 * The rule with the custom properties of the strip on one device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rule, or an empty string without a strip.
 */
const buildThumbnails = (
	attributes: ImageSliderAttributes,
	device: Device
): string => {
	if ( ! hasThumbnails( attributes ) ) {
		return '';
	}
	const isAtSide = sideThumbs( attributes )[ device ] !== '';
	const properties = Object.entries( {
		...thumbnailProperties( attributes, device, isAtSide ),
		...( isAtSide && arrowRoom( attributes, device ) ),
	} ).map( ( [ name, value ] ) => `${ name }: ${ value };` );
	return `
        .${ attributes.blockId }.gslider-image-slider-wrapper.has-thumb-strip {
            ${ properties.join( '\n            ' ) }
        }
	`;
};

export default buildThumbnails;
