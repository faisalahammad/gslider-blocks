/**
 * The type Side by Side: the space between the images, and what each image has
 * where another type has one frame around both.
 */

/* eslint-disable import/no-unresolved */
import {
	frameDeclarations,
	resolveByDevice,
} from '@Carousel/styling/mediaFrame';
import { compareTypeOf } from '../compareTypes/features';
import { declare, rule } from './buildGlobalStyles';
import type { BeforeAfterAttributes, Device } from '../types';

/**
 * What the border, the corners and the shadow of the frame belong
 * to: the one picture, or here each of the two.
 *
 * @param attributes Block attributes.
 * @return CSS selector.
 */
export const pictureSelector = ( attributes: BeforeAfterAttributes ) => {
	const frame = `.${ attributes.blockId }.gslider-before-after-wrapper .gslider-before-after-frame`;
	return compareTypeOf( attributes.compareType ) === 'sideBySide'
		? `${ frame } .gslider-before-after-image`
		: frame;
};

/**
 * Build the rules of the type for one device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rules, empty for another type.
 */
export const buildSideBySideStyles = (
	attributes: BeforeAfterAttributes,
	device: Device
) => {
	if ( compareTypeOf( attributes.compareType ) !== 'sideBySide' ) {
		return '';
	}
	const wrapper = `.${ attributes.blockId }.gslider-before-after-wrapper`;
	const gap = parseFloat( String( attributes.sideGap?.[ device ] ) );
	const ratio = resolveByDevice( attributes.aspectRatio )[ device ];
	return [
		rule( wrapper, [
			declare(
				'--gslider-ba-side-gap',
				Number.isFinite( gap ) ? `${ gap }px` : ''
			),
			// A smaller device has the ratio of the larger one.
			attributes.aspectRatio[ device ] && frameDeclarations( ratio )
				? declare(
						'--gslider-ba-side-ratio',
						ratio.replace( '/', ' / ' )
				  )
				: '',
		] ),
		// A text without a background stands at the edge of its image.
		device === 'Desktop' && attributes.labelBackgroundColor
			? rule( `${ wrapper } .gslider-before-after-label`, [
					declare( 'padding', '4px 12px' ),
			  ] )
			: '',
	]
		.filter( Boolean )
		.join( ' ' );
};
