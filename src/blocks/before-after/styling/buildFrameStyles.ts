/**
 * The frame around both images: its largest width, corners, border and shadow.
 * The four sides are the ones the author set, also on a right-to-left page.
 */

import { contentLayout } from '../caseLayout';
import { compareTypeOf } from '../compareTypes/features';
import { declare, rule, shadow } from './buildGlobalStyles';
import { pictureSelector } from './buildSideBySideStyles';
import type { BeforeAfterAttributes, Device } from '../types';

/**
 * The border above and below the picture. The stylesheet adds it to the
 * smallest height of the frame.
 *
 * @param borderWidth The four sides, as the spacing control writes them.
 * @return CSS value, empty without four sides, and for %, which no border can have.
 */
const upright = ( borderWidth = '' ) => {
	// An empty side is written as `0`, which `calc()` does not add to a length.
	const sides = borderWidth
		.trim()
		.split( /\s+/ )
		.map( ( side ) => ( side === '0' ? '0px' : side ) );
	return sides.length === 4 && ! borderWidth.includes( '%' )
		? `calc(${ sides[ 0 ] } + ${ sides[ 2 ] })`
		: '';
};

/**
 * The largest width of the frame. A width of 0 would hide the comparison: it
 * is no limit, also below a device that has one, as for PHP. The frame stays
 * in the page then, which one with a ratio and a smallest height could leave.
 *
 * @param width The number, as the range control writes it.
 * @param unit  Its unit.
 * @return CSS value, empty for the width of the next larger device.
 */
export const largest = ( width?: string | number, unit = 'px' ) => {
	if ( width === undefined || width === null || width === '' ) {
		return '';
	}
	return Number( width ) === 0
		? '100%'
		: `min(100%, ${ width }${ unit || 'px' })`;
};

/**
 * Build the rule of the frame for one device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rule, empty when nothing is set.
 */
export const buildFrameStyles = (
	attributes: BeforeAfterAttributes,
	device: Device
) => {
	const isDesktop = device === 'Desktop';
	const hasBorder =
		!! attributes.frameBorder && attributes.frameBorder !== 'none';

	const borderRadius = {
		Desktop: attributes.frameBorderRadiusDesktopCssStyle,
		Tablet: attributes.frameBorderRadiusTabletCssStyle,
		Mobile: attributes.frameBorderRadiusMobileCssStyle,
	}[ device ];
	const borderWidth = {
		Desktop: attributes.frameBorderDesktopCssStyle,
		Tablet: attributes.frameBorderTabletCssStyle,
		Mobile: attributes.frameBorderMobileCssStyle,
	}[ device ];

	const width = declare(
		'max-width',
		largest(
			attributes.frameMaxWidth?.[ device ],
			attributes.frameMaxWidthUnits?.[ device ]
		)
	);
	const wrapper = `.${ attributes.blockId }.gslider-before-after-wrapper`;
	// The style, the color and the shadow are the same on every device.
	const frame = `${ wrapper } .gslider-before-after-frame`;
	const look = [
		declare( 'border-radius', borderRadius ),
		isDesktop && hasBorder
			? declare( 'border-style', attributes.frameBorder )
			: '',
		declare( 'border-width', borderWidth ),
		hasBorder
			? declare( '--gslider-ba-frame-border', upright( borderWidth ) )
			: '',
		isDesktop ? declare( 'border-color', attributes.frameBorderColor ) : '',
		isDesktop
			? declare(
					'box-shadow',
					shadow( attributes.frameBoxShadowCssValue )
			  )
			: '',
	];
	// Under a content, the stage around the two has the look of the frame, and in
	// the large view the frame itself.
	if ( contentLayout( attributes ) === 'hero' ) {
		const onPage = [
			`${ wrapper } .gslider-before-after-stage`,
			`${ wrapper } .gslider-before-after > .gslider-before-after-frame`,
		].join( ', ' );
		return [
			rule( onPage, [ width ] ),
			rule(
				`${ onPage }, ${ wrapper } .gslider-before-after-dialog > .gslider-before-after-frame`,
				look
			),
		]
			.filter( Boolean )
			.join( ' ' );
	}
	const picture = pictureSelector( attributes );
	if ( picture !== frame ) {
		return [ rule( frame, [ width ] ), rule( picture, look ) ]
			.filter( Boolean )
			.join( ' ' );
	}
	const framed = rule( frame, [ width, ...look ] );
	// The track of a fade is as wide as its picture.
	return compareTypeOf( attributes.compareType ) === 'fade'
		? [
				framed,
				rule(
					`${ wrapper } .gslider-before-after-ends, ${ wrapper } .gslider-before-after-range`,
					[ width ]
				),
		  ].join( ' ' )
		: framed;
};
