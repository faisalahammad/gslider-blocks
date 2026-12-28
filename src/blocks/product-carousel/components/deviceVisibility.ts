/**
 * Hide on device: the labels of the Visibility panel and the editor note
 * for the device being previewed.
 */

import { __, sprintf } from '@wordpress/i18n';
import type { Device, ProductCarouselAttributes } from '../types';

/** Toggle labels by device. */
export const DEVICE_LABELS = {
	Desktop: __( 'Hide on Desktop', 'gslider-blocks' ),
	Tablet: __( 'Hide on Tablet', 'gslider-blocks' ),
	Mobile: __( 'Hide on Mobile', 'gslider-blocks' ),
};

/** Device names for the editor note. */
const DEVICE_NAMES = {
	Desktop: __( 'desktop', 'gslider-blocks' ),
	Tablet: __( 'tablet', 'gslider-blocks' ),
	Mobile: __( 'mobile', 'gslider-blocks' ),
};

/**
 * The editor note when the block is hidden on the previewed device.
 *
 * @param attributes Block attributes.
 * @param device     `Desktop`, `Tablet` or `Mobile`.
 * @return The note, or an empty string when the block shows.
 */
export const hiddenNote = (
	attributes: ProductCarouselAttributes,
	device: Device
) =>
	attributes?.hideOnDevice?.[ device ] === true && DEVICE_NAMES[ device ]
		? sprintf(
				/* translators: %s: device name, such as "mobile". */
				__(
					'Hidden on %s: visitors on this device do not see this carousel.',
					'gslider-blocks'
				),
				DEVICE_NAMES[ device ]
		  )
		: '';
