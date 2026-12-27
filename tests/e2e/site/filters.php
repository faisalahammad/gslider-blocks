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
