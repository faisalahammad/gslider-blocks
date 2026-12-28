import { __ } from '@wordpress/i18n';
import type { Responsive } from '../types';

/** Names and rules of the badges, as the panels show them. */
export const LABELS = {
	new: {
		title: __( 'New Badge', 'gslider-blocks' ),
		help: __(
			'Shown on products published in the last days set below.',
			'gslider-blocks'
		),
	},
	featured: {
		title: __( 'Featured Badge', 'gslider-blocks' ),
		help: __(
			'Shown on products marked as featured in WooCommerce.',
			'gslider-blocks'
		),
	},
	best_seller: {
		title: __( 'Best Seller Badge', 'gslider-blocks' ),
		help: __(
			'Shown on the shop’s most sold products that have at least one sale.',
			'gslider-blocks'
		),
	},
	top_rated: {
		title: __( 'Top Rated Badge', 'gslider-blocks' ),
		help: __(
			'Shown on reviewed products rated at or above the minimum, when star ratings are on in WooCommerce.',
			'gslider-blocks'
		),
	},
	custom: {
		title: __( 'Custom Badge', 'gslider-blocks' ),
		help: __(
			'Your text, shown on products in any of the chosen categories or tags.',
			'gslider-blocks'
		),
	},
};

/**
 * Whether a per-device toggle is on for any device.
 *
 * @param toggle Responsive toggle.
 * @return Whether it shows anywhere.
 */
export const isOn = ( toggle: Responsive< boolean > ) =>
	!! toggle &&
	( [ 'Desktop', 'Tablet', 'Mobile' ] as const ).some(
		( device ) => !! toggle[ device ]
	);
