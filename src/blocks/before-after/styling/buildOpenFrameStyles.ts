/* eslint-disable import/no-unresolved */
/**
 * The layout Editorial of the preset Slider has its labels in a row under the
 * picture, so its frame is open. The stylesheet needs three things from here
 * that a closed frame does by itself: the room for the author's line of text,
 * which is no part of the flow, the corners inside of the author's border, and
 * the width of that border below the picture. The switch of the preset Fade and
 * the button of the preset Spotlight lie on the picture without being in the
 * frame, and need its border and its largest width too.
 */

import { resolveByDevice } from '@Carousel/styling/mediaFrame';
import { contentLayout } from '../caseLayout';
import { compareTypeOf } from '../compareTypes/features';
import { largest } from './buildFrameStyles';
import { declare, rule } from './buildGlobalStyles';
import type { BeforeAfterAttributes, Device } from '../types';

/** The types with this row. The others have their labels where they always are. */
const TYPES = [ 'wipe', 'diagonal', 'three' ];

/**
 * Four values as the spacing control writes them, an empty one as `0`.
 *
 * @param value CSS value.
 * @return The four, or an empty list. An empty side has a unit for `calc()`.
 */
const four = ( value?: string ) => {
	const all = String( value || '' )
		.trim()
		.split( /\s+/ )
		.map( ( one ) => ( one === '0' ? '0px' : one ) );
	return all.length === 4 ? all : [];
};

/**
 * The corners of a picture inside of a border: each is smaller by the border
 * beside it and by the one above or below it.
 *
 * @param corners The corners of the frame.
 * @param border  The four sides of its border.
 * @return CSS value, empty without a border or corners.
 */
const innerCorners = ( corners?: string, border?: string ) => {
	const radius = four( corners );
	const width = four( border );
	if ( ! radius.length || ! width.length ) {
		return '';
	}
	const [ top, right, bottom, left ] = width;
	const less = ( sides: string[] ) =>
		radius
			.map( ( one, at ) => `max(0px, ${ one } - ${ sides[ at ] })` )
			.join( ' ' );
	return `${ less( [ left, right, right, left ] ) } / ${ less( [
		top,
		top,
		bottom,
		bottom,
	] ) }`;
};

/**
 * The four sides of the author's border. A smaller device has those of the
 * larger one.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS value, empty without a border.
 */
const borderOf = ( attributes: BeforeAfterAttributes, device: Device ) =>
	!! attributes.frameBorder && attributes.frameBorder !== 'none'
		? resolveByDevice( {
				Desktop: attributes.frameBorderDesktopCssStyle,
				Tablet: attributes.frameBorderTabletCssStyle,
				Mobile: attributes.frameBorderMobileCssStyle,
		  } )[ device ]
		: '';

/**
 * Build the rules of the open frame for one device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rules, empty with a closed frame that has nothing over it.
 */
export const buildOpenFrameStyles = (
	attributes: BeforeAfterAttributes,
	device: Device
) => {
	const wrapper = `.${ attributes.blockId }.gslider-before-after-wrapper`;
	const border = borderOf( attributes, device );
	const borderBelow = declare(
		'--gslider-ba-border-below',
		four( border )[ 2 ]
	);
	if (
		attributes.presetStyle === 'fade' &&
		attributes.presetLayout === 'switch' &&
		compareTypeOf( attributes.compareType ) === 'switch'
	) {
		return rule( wrapper, [
			borderBelow,
			declare(
				'--gslider-ba-frame-width',
				largest(
					attributes.frameMaxWidth?.[ device ],
					attributes.frameMaxWidthUnits?.[ device ]
				)
			),
		] );
	}
	if (
		attributes.presetStyle === 'spotlight' &&
		attributes.presetLayout === 'standard' &&
		compareTypeOf( attributes.compareType ) === 'spotlight'
	) {
		return rule( wrapper, [
			borderBelow,
			declare( '--gslider-ba-border-right', four( border )[ 1 ] ),
			declare( '--gslider-ba-border-left', four( border )[ 3 ] ),
			declare(
				'--gslider-ba-frame-width',
				largest(
					attributes.frameMaxWidth?.[ device ],
					attributes.frameMaxWidthUnits?.[ device ]
				)
			),
		] );
	}
	if (
		attributes.presetStyle !== 'slider' ||
		attributes.presetLayout !== 'editorial' ||
		! TYPES.includes( compareTypeOf( attributes.compareType ) ) ||
		[ 'start', 'center' ].includes( attributes.labelPosition ) ||
		contentLayout( attributes ) === 'hero'
	) {
		return '';
	}
	const size = attributes.labelFontSize?.[ device ];
	const line = attributes.labelLineHeight?.[ device ];
	const lineUnit = attributes.labelLineHeightUnits?.[ device ] || 'px';
	// A text without a background stands at the edge of the picture.
	const hasPad = device === 'Desktop' && !! attributes.labelBackgroundColor;
	const corners = resolveByDevice( {
		Desktop: attributes.frameBorderRadiusDesktopCssStyle,
		Tablet: attributes.frameBorderRadiusTabletCssStyle,
		Mobile: attributes.frameBorderRadiusMobileCssStyle,
	} )[ device ];
	return [
		rule( wrapper, [
			declare(
				'--gslider-ba-label-size',
				size
					? `${ size }${
							attributes.labelFontSizeUnits?.[ device ] || 'px'
					  }`
					: ''
			),
			declare(
				'--gslider-ba-label-line',
				line && lineUnit === 'em'
					? `calc(var(--gslider-ba-label-size, 12px) * ${ line })`
					: line && `${ line }${ lineUnit }`
			),
			hasPad ? declare( '--gslider-ba-label-pad', '4px' ) : '',
			declare(
				'--gslider-ba-inner-corners',
				innerCorners( corners, border )
			),
			borderBelow,
		] ),
		hasPad
			? rule( `${ wrapper } .gslider-before-after-label`, [
					declare( 'padding', '4px 12px' ),
			  ] )
			: '',
	]
		.filter( Boolean )
		.join( ' ' );
};
