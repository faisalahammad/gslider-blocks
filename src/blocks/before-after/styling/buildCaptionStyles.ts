/* eslint-disable import/no-unresolved */
/**
 * The caption and the credits: colors, alignment and typography. The credits
 * have the typography of the caption, only smaller.
 */

import { buildTypographyCss } from '@Carousel/styling/styleHelpers';
import { declare, rule } from './buildGlobalStyles';
import type { BeforeAfterAttributes, Device } from '../types';

/**
 * Build the rules of the caption for one device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rules, empty when nothing is set.
 */
export const buildCaptionStyles = (
	attributes: BeforeAfterAttributes,
	device: Device
) => {
	const wrapper = `.${ attributes.blockId }.gslider-before-after-wrapper`;
	const isDesktop = device === 'Desktop';
	const align = attributes.captionAlign?.[ device ];

	// The colors are the same on every device.
	return [
		rule( `${ wrapper } .gslider-before-after-caption`, [
			isDesktop ? declare( 'color', attributes.captionColor ) : '',
			declare( 'text-align', align ),
			buildTypographyCss( attributes, 'caption', device ).trim(),
		] ),
		rule( `${ wrapper } .gslider-before-after-credits`, [
			isDesktop ? declare( 'color', attributes.creditColor ) : '',
			declare( 'justify-content', align ),
		] ),
	]
		.filter( Boolean )
		.join( ' ' );
};
