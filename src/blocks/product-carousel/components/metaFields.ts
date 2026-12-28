/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';

/**
 * The product details and their default labels, as
 * ProductCardBuilder::render_meta() prints them.
 */
export const META_FIELDS = [
	{ key: 'sku', label: __( 'SKU:', 'gslider-blocks' ) },
	{ key: 'brand', label: __( 'Brand:', 'gslider-blocks' ) },
	{ key: 'weight', label: __( 'Weight:', 'gslider-blocks' ) },
	{ key: 'dimensions', label: __( 'Dimensions:', 'gslider-blocks' ) },
] as const;
