/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';

/** Networks with a share link, in the order the card prints them. */
export const SHARE_NETWORKS = [
	{ value: 'facebook', label: 'Facebook' },
	{ value: 'x', label: 'X' },
	{ value: 'pinterest', label: 'Pinterest' },
	{ value: 'linkedin', label: 'LinkedIn' },
	{ value: 'whatsapp', label: 'WhatsApp' },
	{ value: 'email', label: __( 'Email', 'gslider-blocks' ) },
];
