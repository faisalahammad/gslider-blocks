/**
 * Image Slider Block - devices without arrows outside the slider
 *
 * Arrows outside stand beside the element Swiper marks when they are off, so
 * its rule for that does not reach them. The room for them replaces the padding
 * of the block, and would stay empty.
 */

import type { Device, ImageSliderAttributes } from '../types';

const MEDIA: Record< Device, string > = {
	Desktop: '(min-width: 1025px)',
	Tablet: '(min-width: 768px) and (max-width: 1024.98px)',
	Mobile: '(max-width: 767.98px)',
};

// The devices whose padding counts on a device, nearest first.
const PADDING_FROM: Record< Device, Device[] > = {
	Desktop: [ 'Desktop' ],
	Tablet: [ 'Tablet', 'Desktop' ],
	Mobile: [ 'Mobile', 'Tablet', 'Desktop' ],
};

/**
 * Whether the pagination stands in the room for the arrows, in one bar below
 * the slider: the progress line of the presets Classic and Filmstrip, and the
 * number or the dots of Gallery Grid and Stack.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return True where the room has to stay.
 */
const sharesRoom = (
	attributes: ImageSliderAttributes,
	device: Device
): boolean => {
	const {
		navigationArrowPosition: position,
		paginationPositionType,
		paginationType,
		presetStyle,
		showPagination,
	} = attributes;
	if (
		paginationPositionType !== 'outside' ||
		! showPagination?.[ device ]
	) {
		return false;
	}
	const isLine = paginationType === 'progressbar';
	return (
		( [ 'classic', 'filmstrip' ].includes( presetStyle ) &&
			isLine &&
			/^bottom-(left|right)$/.test( position ) ) ||
		( [ 'gallery-grid', 'stack' ].includes( presetStyle ) &&
			! isLine &&
			position.startsWith( 'bottom-' ) )
	);
};

/**
 * The rules for the devices on which arrows outside the slider are off.
 *
 * @param attributes Block attributes.
 * @return CSS rules, or an empty string where they are on everywhere.
 */
const buildArrowsOff = ( attributes: ImageSliderAttributes ): string => {
	const { blockId, navigationArrowPositionType, showNavigation } = attributes;
	if ( navigationArrowPositionType !== 'outside' ) {
		return '';
	}
	const wrapper = `.${ blockId }.gslider-image-slider-wrapper.outside`;

	return ( Object.keys( MEDIA ) as Device[] )
		.filter( ( device ) => ! showNavigation?.[ device ] )
		.map( ( device ) => {
			const padding = PADDING_FROM[ device ]
				.map(
					( name ) => attributes[ `globalPadding${ name }CssStyle` ]
				)
				.find( Boolean );
			return `
        @media only screen and ${ MEDIA[ device ] } {
            ${
				sharesRoom( attributes, device )
					? ''
					: `${ wrapper } { padding: ${ padding || '0' }; }`
			}
            ${ wrapper } > .gslider-navigation-default-icon-wrapper,
            ${ wrapper } > .gslider-navigation-custom-icon-wrapper { display: none !important; }
        }
	`;
		} )
		.join( '' );
};

export default buildArrowsOff;
