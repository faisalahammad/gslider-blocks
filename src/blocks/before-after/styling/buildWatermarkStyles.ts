/**
 * The watermark. Only values go into the block CSS, as custom properties of the
 * wrapper: `styles/_watermark.scss` has the look and the values without a
 * setting.
 */

import { declare, rule } from './buildGlobalStyles';
import type { BeforeAfterAttributes, Device } from '../types';

const withUnit = ( value: string | number | undefined, unit: string ) =>
	value === undefined || value === '' ? '' : `${ value }${ unit }`;

/**
 * Build the rule of the watermark for one device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return CSS rule, empty without a watermark and when nothing is set.
 */
export const buildWatermarkStyles = (
	attributes: BeforeAfterAttributes,
	device: Device
) => {
	const isText = attributes.watermarkType === 'text';
	if ( ! isText && attributes.watermarkType !== 'image' ) {
		return '';
	}

	return rule( `.${ attributes.blockId }.gslider-before-after-wrapper`, [
		declare(
			'--gslider-ba-mark-offset',
			withUnit( attributes.watermarkOffset?.[ device ], 'px' )
		),
		declare(
			'--gslider-ba-mark-opacity',
			withUnit( attributes.watermarkOpacity?.[ device ], '%' )
		),
		isText
			? declare(
					'--gslider-ba-mark-size',
					withUnit( attributes.watermarkTextSize?.[ device ], 'px' )
			  )
			: // Without the percent sign: the stylesheet calculates with it.
			  declare(
					'--gslider-ba-mark-width',
					withUnit( attributes.watermarkImageWidth?.[ device ], '' )
			  ),
		// The same on every device.
		isText && device === 'Desktop'
			? declare( '--gslider-ba-mark-color', attributes.watermarkColor )
			: '',
	] );
};
