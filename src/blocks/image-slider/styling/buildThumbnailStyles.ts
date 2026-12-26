/**
 * Image Slider Block - sizes and colours of the thumbnail strip
 *
 * The rules that use them are in src/carousel/styles/_thumb-strip-buttons.scss.
 */

import thumbnailAttributes from '../attributes/thumbnailAttributes';
import { hasThumbnails, thumbnailGapOf } from '../thumbnailStrip';
import type { Device, ImageSliderAttributes } from '../types';

type NumberSetting =
	| 'thumbnailsPerView'
	| 'thumbnailHeight'
	| 'thumbnailBorderRadius'
	| 'thumbnailInactiveOpacity';

/**
 * The custom properties of the strip on one device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return Property names and values.
 */
export const thumbnailProperties = (
	attributes: ImageSliderAttributes,
	device: Device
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
		'--gslider-thumb-height': `${ numberOf( 'thumbnailHeight', 1 ) }px`,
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
	const properties = Object.entries(
		thumbnailProperties( attributes, device )
	).map( ( [ name, value ] ) => `${ name }: ${ value };` );
	return `
        .${ attributes.blockId }.gslider-image-slider-wrapper.has-thumb-strip {
            ${ properties.join( '\n            ' ) }
        }
	`;
};

export default buildThumbnails;
