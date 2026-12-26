<?php
/**
 * Unit tests for GSlider\Blocks\ImageSlider\SlideImages.
 *
 * @package GSlider\Tests\Blocks\ImageSlider
 */

require_once dirname( __DIR__, 2 ) . '/bootstrap.php';

use GSlider\Blocks\ImageSlider\SlideImages;

/**
 * Stops the test run when two values differ.
 *
 * @param string $message  What is checked.
 * @param mixed  $expected Expected value.
 * @param mixed  $actual   Actual value.
 */
function gslider_slide_images_same( string $message, $expected, $actual ): void {
	if ( $expected !== $actual ) {
		fwrite( STDERR, "FAIL: {$message}\n  Expected: " . var_export( $expected, true ) . "\n  Actual:   " . var_export( $actual, true ) . "\n" );
		exit( 1 );
	}
	echo "OK: {$message}\n";
}

global $wp_filters, $attachment_metadata_mock, $is_admin_mock, $is_rest_mock, $is_feed_mock;
$is_admin_mock = false;

$service = SlideImages::getInstance();
$service->register();
$hooked = $wp_filters['render_block_gslider-blocks/image-slider'][0] ?? array();
gslider_slide_images_same( 'It is hooked on this block only', array( $service, 'add_file_sizes' ), $hooked['callback'] ?? null );
gslider_slide_images_same( 'It gets the block too', 2, $hooked['accepted_args'] );

/**
 * A frozen saved slider, with the addresses of its images on this site.
 *
 * @param string $name Name of the file in the fixtures of the block.
 * @return array{0: string, 1: array} Rendered markup and parsed block.
 */
function gslider_slide_images_saved( string $name ): array {
	global $attachment_metadata_mock;
	$saved = file_get_contents( ABSPATH . "src/blocks/image-slider/test/fixtures/save/{$name}.html" );
	$saved = str_replace( 'https://example.com/', 'http://example.org/wp-content/uploads/2026/01/', $saved );
	preg_match( '/^<!-- wp:\S+ (\{.*?\}) -->\s*(.*?)\s*<!-- \/wp:/s', $saved, $match );
	$attributes = json_decode( $match[1], true );
	foreach ( $attributes['images'] as $image ) {
		$file = basename( $image['url'] );
		$attachment_metadata_mock[ $image['id'] ] = array(
			'width'  => 1600,
			'height' => 1000,
			'file'   => "2026/01/{$file}",
			'sizes'  => array( 'large' => array( 'file' => "large-{$file}", 'width' => 1024, 'height' => 640 ) ),
		);
	}
	return array( $match[2], array( 'blockName' => 'gslider-blocks/image-slider', 'attrs' => $attributes ) );
}

$sizes_of = static function ( string $html ): array {
	preg_match_all( '/ sizes="([^"]*)"/', $html, $match );
	return $match[1];
};

list( $html, $block ) = gslider_slide_images_saved( 'columns' );
$result = $service->add_file_sizes( '<style id="x">.a{}</style>' . $html, $block );
$count  = count( $block['attrs']['images'] );
gslider_slide_images_same( 'Every slide image gets a srcset', $count, substr_count( $result, ' srcset="' ) );
gslider_slide_images_same( 'The sizes follow the columns the wrapper holds', true, 0 === strpos( $sizes_of( $result )[0], '(min-width: 1025px) calc((100vw - ' ) );
gslider_slide_images_same( 'Nothing else changes', '<style id="x">.a{}</style>' . $html, preg_replace( '/ (srcset|sizes)="[^"]*"/', '', $result ) );

list( $html, $block ) = gslider_slide_images_saved( 'arrows-inside-images' );
gslider_slide_images_same( 'Arrow images stay as they are', count( $block['attrs']['images'] ), substr_count( $service->add_file_sizes( $html, $block ), ' srcset="' ) );

list( $html, $block ) = gslider_slide_images_saved( 'videos' );
$result = $service->add_file_sizes( $html, $block );
preg_match_all( '/<img[^>]*gslider-embed-video-poster[^>]*>/', $result, $posters );
gslider_slide_images_same( 'The markup has the pictures of two videos', 2, count( $posters[0] ) );
gslider_slide_images_same( 'They stay as they are', false, strpos( implode( '', $posters[0] ), 'srcset' ) );
gslider_slide_images_same( 'The other slides get a srcset', count( $block['attrs']['images'] ) - 2, substr_count( $result, ' srcset="' ) );

list( $html, $block ) = gslider_slide_images_saved( 'lightbox' );
$result = $service->add_file_sizes( $html, $block );
gslider_slide_images_same( 'The lightbox links stay as they are', substr_count( $html, '.jpg" data-fslightbox=' ), substr_count( $result, '.jpg" data-fslightbox=' ) );

// As version 1.1.9 saved it: no lightbox attribute on the wrapper and a space after the class.
$old_url = 'http://example.org/wp-content/uploads/2026/01/one.jpg';
$old     = '<div class="wp-block-gslider-blocks-image-slider gslider-image-slider-wrapper gslider-image-slider-f6408d69 inside center has-pagination" data-swiper-settings="{&quot;effect&quot;:&quot;slide&quot;,&quot;breakpoints&quot;:{&quot;0&quot;:{&quot;slidesPerView&quot;:1,&quot;spaceBetween&quot;:0},&quot;768&quot;:{&quot;slidesPerView&quot;:2,&quot;spaceBetween&quot;:20},&quot;1025&quot;:{&quot;slidesPerView&quot;:3,&quot;spaceBetween&quot;:20}},&quot;loop&quot;:true}"><div class="swiper" role="region" aria-label="Image Slider"><div class="swiper-wrapper"><div class="swiper-slide"><div class="gslider-image-slider-content-wrapper "><div class="gslider-image-item" data-hover-effect="none"><img src="' . $old_url . '" alt="Photo 1"/></div></div></div></div></div></div>';
$result  = $service->add_file_sizes( $old, array( 'attrs' => array( 'images' => array( array( 'id' => 11, 'url' => $old_url ) ) ) ) );
gslider_slide_images_same( 'A slider saved by 1.1.9 gets the attributes', array( '(min-width: 1025px) calc((100vw - 40px) / 3), (min-width: 768px) calc((100vw - 20px) / 2), 100vw' ), $sizes_of( $result ) );
gslider_slide_images_same( 'Nothing else changes in it', $old, preg_replace( '/ (srcset|sizes)="[^"]*"/', '', $result ) );

// The chosen image size.
list( $html, $block ) = gslider_slide_images_saved( 'lightbox' );
$with_size = static function ( $size ) use ( $service, $html, $block ) {
	$block['attrs']['imageSize'] = $size;
	return $service->add_file_sizes( $html, $block );
};
$count = count( $block['attrs']['images'] );
unset( $block['attrs']['imageSize'] );
$result = $service->add_file_sizes( $html, $block );
gslider_slide_images_same( 'Without the attribute no address changes', $html, preg_replace( '/ (srcset|sizes)="[^"]*"/', '', $result ) );
$large = $with_size( 'large' );
gslider_slide_images_same( 'A registered size gives every slide its file', $count, preg_match_all( '#<img[^>]* src="[^"]*/large-[^"]*"#', $large ) );
gslider_slide_images_same( 'with its width', $count, substr_count( $large, ' width="1024"' ) );
gslider_slide_images_same( 'The lightbox links keep the full file', substr_count( $html, '.jpg" data-fslightbox=' ), preg_match_all( '#/(?!large-)[^/"]*\\.jpg" data-fslightbox=#', $large ) );
foreach ( array( 'full', '', 'no-such-size', 'Large', 7, true, null, array( 'large' ) ) as $size ) {
	gslider_slide_images_same( 'As without the attribute: ' . json_encode( $size ), $result, $with_size( $size ) );
}

// Image Fit. The pictures are 1600 by 1000.
list( $html, $block ) = gslider_slide_images_saved( 'columns' );
$with_fit = static function ( array $attributes ) use ( $service, $html, $block, $sizes_of ): string {
	$block['attrs'] = $attributes + $block['attrs'];
	return $sizes_of( $service->add_file_sizes( $html, $block ) )[0];
};
$plain  = $with_fit( array() );
$slides = array_map(
	static function ( string $part ): string {
		return preg_replace( '/^\(min-width: \d+px\) /', '', $part );
	},
	explode( ', ', $plain )
);
$fitted = static function ( string $desktop, string $tablet, string $mobile ) use ( $slides ): string {
	return vsprintf( "(min-width: 1025px) {$desktop}, (min-width: 768px) {$tablet}, {$mobile}", $slides );
};
$cover  = array( 'imageFit' => array( 'Desktop' => 'cover', 'Tablet' => '', 'Mobile' => '' ) );
$tall   = array( 'imageAspectRatio' => array( 'Desktop' => '1/1', 'Tablet' => '', 'Mobile' => '' ) );
$clamp  = 'max(%s, calc(clamp(250px, 50vh, 500px) * 1.6))';
foreach ( array(
	'Contain'                               => array( array( 'imageFit' => array( 'Desktop' => 'contain' ) ) + $tall, $plain ),
	'A ratio without a fit'                 => array( $tall, $plain ),
	'A fit that is no list'                 => array( array( 'imageFit' => 'cover' ), $plain ),
	'An unknown fit'                        => array( array( 'imageFit' => array( 'Desktop' => array( 'cover' ), 'Mobile' => 'fill' ) ), $plain ),
	'Cover with the height of the block'    => array( $cover, $fitted( $clamp, $clamp, $clamp ) ),
	'Cover with a ratio on all devices'     => array( $cover + $tall, $fitted( 'calc(%s * 1.6)', 'calc(%s * 1.6)', 'calc(%s * 1.6)' ) ),
	'Cover in a box flatter than the photo' => array( $cover + array( 'imageAspectRatio' => array( 'Desktop' => '16/9' ) ), $plain ),
	'A ratio goes before the height'        => array( $cover + $tall + array( 'layoutHeight' => array( 'Desktop' => 300 ) ), $fitted( 'calc(%s * 1.6)', 'calc(%s * 1.6)', 'calc(%s * 1.6)' ) ),
	'Heights with their own units'          => array(
		$cover + array( 'layoutHeight' => array( 'Desktop' => 450, 'Tablet' => '', 'Mobile' => '60' ), 'layoutHeightUnits' => array( 'Desktop' => 'px', 'Tablet' => 'rem', 'Mobile' => 'vh' ) ),
		$fitted( 'max(%s, calc(450px * 1.6))', 'max(%s, calc(450px * 1.6))', 'max(%s, calc(60vh * 1.6))' ),
	),
	'A height without a unit is in pixels'  => array( $cover + array( 'layoutHeight' => array( 'Desktop' => '450' ) ), $fitted( 'max(%s, calc(450px * 1.6))', 'max(%s, calc(450px * 1.6))', 'max(%s, calc(450px * 1.6))' ) ),
	'A height that sizes cannot hold'       => array( $cover + array( 'layoutHeight' => array( 'Desktop' => 50 ), 'layoutHeightUnits' => array( 'Desktop' => '%' ) ), $plain ),
	'A height that is no number'            => array( $cover + array( 'layoutHeight' => array( 'Desktop' => '1px) , 9' ) ), $plain ),
	'Another value on each device'          => array(
		array( 'imageFit' => array( 'Desktop' => 'cover', 'Tablet' => 'contain', 'Mobile' => 'cover' ), 'imageAspectRatio' => array( 'Desktop' => '1/1', 'Tablet' => '', 'Mobile' => 'none' ), 'layoutHeight' => array( 'Desktop' => 300, 'Tablet' => '', 'Mobile' => '' ) ),
		$fitted( 'calc(%s * 1.6)', '%s', 'max(%s, calc(300px * 1.6))' ),
	),
) as $case => list( $attributes, $sizes ) ) {
	gslider_slide_images_same( "Image Fit: {$case}", $sizes, $with_fit( $attributes ) );
}

list( $html, $block ) = gslider_slide_images_saved( 'lightbox' );

// An effect that shows one slide at a time runs with one column on every device.
$with_effect = static function ( string $effect, string $tablet ) use ( $service, $old, $old_url, $sizes_of ): array {
	$html = str_replace(
		array( 'effect&quot;:&quot;slide', 'slidesPerView&quot;:3', 'slidesPerView&quot;:2' ),
		array( 'effect&quot;:&quot;' . $effect, 'slidesPerView&quot;:1', 'slidesPerView&quot;:' . $tablet ),
		$old
	);
	return $sizes_of( $service->add_file_sizes( $html, array( 'attrs' => array( 'images' => array( array( 'id' => 11, 'url' => $old_url ) ) ) ) ) );
};
foreach ( array( 'fade', 'flip', 'cube' ) as $effect ) {
	gslider_slide_images_same( "{$effect}: a slide is as wide as the slider", array( '100vw' ), $with_effect( $effect, '1' ) );
	gslider_slide_images_same( "{$effect}: it slides with one and a half columns on tablets", array( '(min-width: 1025px) 100vw, (min-width: 768px) calc((100vw - 10px) / 1.5), 100vw' ), $with_effect( $effect, '1.5' ) );
	gslider_slide_images_same( "{$effect}: it slides with two columns on tablets", array( '(min-width: 1025px) 100vw, (min-width: 768px) calc((100vw - 20px) / 2), 100vw' ), $with_effect( $effect, '2' ) );
}

add_filter( 'gslider_responsive_images', '__return_false' );
gslider_slide_images_same( 'The filter switches it off', $html, $service->add_file_sizes( $html, $block ) );
remove_all_filters( 'gslider_responsive_images' );

foreach ( array( 'is_admin_mock' => 'wp-admin', 'is_rest_mock' => 'a REST answer', 'is_feed_mock' => 'a feed' ) as $mock => $place ) {
	$GLOBALS[ $mock ] = true;
	gslider_slide_images_same( "Nothing is added in {$place}", $html, $service->add_file_sizes( $html, $block ) );
	$GLOBALS[ $mock ] = false;
}

gslider_slide_images_same( 'Null stays null', null, $service->add_file_sizes( null, $block ) );
gslider_slide_images_same( 'A block without images stays the same', $html, $service->add_file_sizes( $html, array( 'attrs' => array( 'images' => 'x' ) ) ) );
gslider_slide_images_same( 'A block without attributes stays the same', $html, $service->add_file_sizes( $html ) );

echo "\nAll SlideImages unit tests passed successfully!\n";
