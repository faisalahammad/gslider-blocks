<?php
/**
 * Fills the throwaway site of the browser tests: posts, products, one page per
 * slider (pages.json, from pages.mjs), one page per bundled pattern, and one
 * page per saved block that WordPress filtered (filtered.json, from server.mjs).
 *
 * The blueprint runs it once, inside WordPress.
 *
 * @package GSliderBlocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	return;
}

require_once ABSPATH . 'wp-admin/includes/image.php';

/**
 * Adds a plain picture to the media library.
 *
 * @param string $name  File name without its extension.
 * @param int    $index Picks the colour.
 * @return int Attachment ID.
 */
$gslider_e2e_image = static function ( string $name, int $index ): int {
	$image = imagecreatetruecolor( 800, 500 );
	imagefill( $image, 0, 0, imagecolorallocate( $image, 30 * $index, 120, 255 - 30 * $index ) );
	ob_start();
	imagepng( $image );
	$file = wp_upload_bits( "$name.png", null, ob_get_clean() );

	$id = wp_insert_attachment(
		array(
			'post_mime_type' => 'image/png',
			'post_title'     => $name,
			'post_status'    => 'inherit',
		),
		$file['file']
	);
	wp_update_attachment_metadata( $id, wp_generate_attachment_metadata( $id, $file['file'] ) );
	return $id;
};

// WooCommerce sends the first visit to the admin to its setup wizard.
delete_transient( '_wc_activation_redirect' );

// Signs in for the editor tests. This site exists only while the tests run.
$gslider_e2e_user = wp_insert_user(
	array(
		'user_login' => 'e2e',
		'user_pass'  => 'e2e-local-only',
		'user_email' => 'e2e@example.com',
		'role'       => 'administrator',
	)
);
// The welcome guide of the editor would cover the settings.
update_user_meta(
	$gslider_e2e_user,
	$GLOBALS['wpdb']->get_blog_prefix() . 'persisted_preferences',
	array( 'core/edit-post' => array( 'welcomeGuide' => false ) )
);

// Only the posts below, so every carousel shows seven known items.
foreach ( get_posts( array( 'numberposts' => -1 ) ) as $gslider_e2e_post ) {
	wp_delete_post( $gslider_e2e_post->ID, true );
}

for ( $gslider_e2e_i = 1; $gslider_e2e_i <= 7; $gslider_e2e_i++ ) {
	$gslider_e2e_id = wp_insert_post(
		array(
			'post_title'   => "Post $gslider_e2e_i",
			'post_excerpt' => "Excerpt of post $gslider_e2e_i.",
			'post_content' => "Content of post $gslider_e2e_i.",
			'post_status'  => 'publish',
			'post_author'  => 1,
			'post_date'    => sprintf( '2026-01-%02d 10:00:00', $gslider_e2e_i ),
		)
	);
	set_post_thumbnail( $gslider_e2e_id, $gslider_e2e_image( "post-$gslider_e2e_i", $gslider_e2e_i ) );

	// The minimal site has no shop.
	if ( ! class_exists( 'WC_Product_Simple' ) ) {
		continue;
	}
	$gslider_e2e_product = new WC_Product_Simple();
	$gslider_e2e_product->set_name( "Product $gslider_e2e_i" );
	$gslider_e2e_product->set_regular_price( (string) ( 10 + $gslider_e2e_i ) );
	if ( 1 === $gslider_e2e_i ) {
		// The sale and the featured pattern need one of each.
		$gslider_e2e_product->set_featured( true );
		$gslider_e2e_product->set_sale_price( '5' );
		$gslider_e2e_product->set_date_on_sale_to( time() + WEEK_IN_SECONDS );
	}
	$gslider_e2e_product->set_image_id( $gslider_e2e_image( "product-$gslider_e2e_i", $gslider_e2e_i ) );
	if ( 2 === $gslider_e2e_i ) {
		// The lightbox shows the gallery of a product after its image.
		$gslider_e2e_product->set_gallery_image_ids( array( $gslider_e2e_image( 'product-2-side', 8 ), $gslider_e2e_image( 'product-2-back', 1 ) ) );
	}
	$gslider_e2e_product->set_status( 'publish' );
	$gslider_e2e_product->save();
}

$gslider_e2e_pages = json_decode( file_get_contents( __DIR__ . '/pages.json' ), true );
foreach ( WP_Block_Patterns_Registry::get_instance()->get_all_registered() as $gslider_e2e_pattern ) {
	if ( 0 === strpos( $gslider_e2e_pattern['name'], 'gslider' ) ) {
		$gslider_e2e_pages[ 'pattern-' . sanitize_title( basename( $gslider_e2e_pattern['name'] ) ) ] = $gslider_e2e_pattern['content'];
	}
}

// A comparison of two pictures of the media library. Only this site knows their IDs.
$gslider_e2e_item = array( 'id' => 'e2emedia' );
foreach ( array( 'before', 'after' ) as $gslider_e2e_i => $gslider_e2e_side ) {
	$gslider_e2e_id                               = $gslider_e2e_image( "comparison-$gslider_e2e_side", 2 + 4 * $gslider_e2e_i );
	$gslider_e2e_item[ "{$gslider_e2e_side}Id" ]  = $gslider_e2e_id;
	$gslider_e2e_item[ "{$gslider_e2e_side}Url" ] = wp_get_attachment_url( $gslider_e2e_id );
	$gslider_e2e_item[ "{$gslider_e2e_side}Alt" ] = "Picture $gslider_e2e_side";
}
$gslider_e2e_pages['before-after-media'] = serialize_block(
	array(
		'blockName'    => 'gslider-blocks/before-after',
		'attrs'        => array(
			'blockId' => 'gslider-before-after-e2emedia',
			'items'   => array( $gslider_e2e_item ),
		),
		'innerBlocks'  => array(),
		'innerContent' => array(),
	)
);

$gslider_e2e_blocks = parse_blocks( $gslider_e2e_pages['before-after-ratio'] );
foreach ( $gslider_e2e_blocks as $gslider_e2e_i => $gslider_e2e_block ) {
	if ( 'gslider-blocks/before-after' === $gslider_e2e_block['blockName'] ) {
		$gslider_e2e_blocks[ $gslider_e2e_i ]['attrs']['items'] = array( $gslider_e2e_item );
	}
}
$gslider_e2e_pages['before-after-ratio'] = serialize_blocks( $gslider_e2e_blocks );

foreach ( $gslider_e2e_pages as $gslider_e2e_slug => $gslider_e2e_content ) {
	wp_insert_post(
		wp_slash(
			array(
				'post_type'    => 'page',
				'post_name'    => $gslider_e2e_slug,
				'post_title'   => $gslider_e2e_slug,
				'post_content' => $gslider_e2e_content,
				'post_status'  => 'publish',
				'post_author'  => 1,
			)
		)
	);
}

// Saved blocks as a user without unfiltered_html stores them: wp_insert_post()
// runs every filter of a real save. Pages, so the posts above stay seven.
$gslider_e2e_admin  = get_current_user_id();
$gslider_e2e_author = wp_insert_user(
	array(
		'user_login' => 'e2e-author',
		'user_pass'  => 'e2e-local-only',
		'user_email' => 'e2e-author@example.com',
		'role'       => 'author',
	)
);
wp_set_current_user( $gslider_e2e_author );
if ( ! has_filter( 'content_save_pre', 'wp_filter_post_kses' ) ) {
	// Printed, because WordPress hides the message of an exception.
	echo 'seed.php: WordPress does not filter what the Author saves.';
	exit( 1 );
}

$gslider_e2e_filtered = json_decode( file_get_contents( __DIR__ . '/filtered.json' ), true );
foreach ( $gslider_e2e_filtered as $gslider_e2e_case => $gslider_e2e_content ) {
	wp_insert_post(
		wp_slash(
			array(
				'post_type'    => 'page',
				'post_name'    => "filtered-$gslider_e2e_case",
				'post_title'   => "filtered-$gslider_e2e_case",
				'post_content' => $gslider_e2e_content,
				'post_status'  => 'publish',
				'post_author'  => $gslider_e2e_author,
			)
		)
	);
}

// A draft post, because an Author cannot open a page in the editor.
wp_insert_post(
	wp_slash(
		array(
			'post_name'    => 'filtered-author-draft',
			'post_title'   => 'filtered-author-draft',
			'post_content' => $gslider_e2e_filtered['image-slider-arrows-inside-default'],
			'post_status'  => 'draft',
			'post_author'  => $gslider_e2e_author,
		)
	)
);
wp_set_current_user( $gslider_e2e_admin );

// Last, so the test runner sees the site as ready only when all is in place.
wp_insert_post(
	array(
		'post_type'   => 'page',
		'post_name'   => 'ready',
		'post_title'  => 'ready',
		'post_status' => 'publish',
	)
);
