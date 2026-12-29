<?php
/**
 * Filters of the test site, loaded as a must-use plugin.
 *
 * @package GSliderBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	return;
}

add_filter(
	'gslider_legacy_lightbox',
	static function ( $legacy ) {
		return $legacy || is_page( array( 'image-lightbox-legacy', 'flexi-lightbox-legacy', 'product-lightbox-legacy' ) );
	}
);

add_filter(
	'gslider_runtime_play_pause',
	static function ( $add ) {
		return $add && ! is_page( 'image-autoplay-released-off' );
	}
);

// A block that is switched off in the dashboard, for one browser and not for the
// tests that run beside it.
add_filter(
	'pre_option_gslider_disabled_blocks',
	static function ( $value ) {
		return isset( $_COOKIE['e2e_disabled_block'] ) ? array( sanitize_key( $_COOKIE['e2e_disabled_block'] ) ) : $value;
	}
);

// The menu of the theme lists every page. The 60 and more filtered ones would
// make the header of every other page taller.
add_filter(
	'get_pages',
	static function ( $pages ) {
		return array_values(
			array_filter(
				$pages,
				static function ( $page ) {
					return 0 !== strpos( $page->post_name, 'filtered-' );
				}
			)
		);
	}
);
