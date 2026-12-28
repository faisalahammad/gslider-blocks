<?php
/**
 * Unit tests for GSlider\Blocks\ImageSlider\SlideImages.
 *
 * @package GSlider\Tests\Blocks\ImageSlider
 */

require_once dirname( __DIR__, 2 ) . '/bootstrap.php';

use GSlider\Blocks\ImageSlider\SlideImages;
use GSlider\Classes\StyleGenerator;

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
foreach ( array( 'fade', 'flip', 'cube', 'cards', 'creative', 'curtain', 'rise', 'slices' ) as $effect ) {
	gslider_slide_images_same( "{$effect}: a slide is as wide as the slider", array( '100vw' ), $with_effect( $effect, '1' ) );
	gslider_slide_images_same( "{$effect}: it slides with one and a half columns on tablets", array( '(min-width: 1025px) 100vw, (min-width: 768px) calc((100vw - 10px) / 1.5), 100vw' ), $with_effect( $effect, '1.5' ) );
	gslider_slide_images_same( "{$effect}: it slides with two columns on tablets", array( '(min-width: 1025px) 100vw, (min-width: 768px) calc((100vw - 20px) / 2), 100vw' ), $with_effect( $effect, '2' ) );
}

// Slides of natural width: as wide as a 16:9 photo at the height of the slider.
$with_auto = static function ( array $columns, array $attributes ) use ( $service, $old, $old_url, $sizes_of ): string {
	$html = str_replace(
		array( 'slidesPerView&quot;:1,', 'slidesPerView&quot;:2,', 'slidesPerView&quot;:3,' ),
		array( "slidesPerView&quot;:{$columns[2]},", "slidesPerView&quot;:{$columns[1]},", "slidesPerView&quot;:{$columns[0]}," ),
		$old
	);
	return $sizes_of( $service->add_file_sizes( $html, array( 'attrs' => $attributes + array( 'images' => array( array( 'id' => 11, 'url' => $old_url ) ) ) ) ) )[0];
};
$auto   = '&quot;auto&quot;';
$height = array( 'layoutHeight' => array( 'Desktop' => 400, 'Tablet' => '', 'Mobile' => '250.5' ) );
$covers = array( 'imageFit' => array( 'Desktop' => 'cover' ), 'imageAspectRatio' => array( 'Desktop' => '1/1' ) );
foreach ( array(
	'On all devices'                      => array( array( $auto, $auto, $auto ), $height, '(min-width: 768px) 712px, 446px' ),
	'On large screens only'               => array( array( $auto, 2, 1 ), $height, '(min-width: 1025px) 712px, (min-width: 768px) calc((100vw - 20px) / 2), 100vw' ),
	'With the height of the block'        => array( array( $auto, 2, 1 ), array(), '(min-width: 1025px) 100vw, (min-width: 768px) calc((100vw - 20px) / 2), 100vw' ),
	'With a height in another unit'       => array( array( $auto, $auto, 1 ), $height + array( 'layoutHeightUnits' => array( 'Desktop' => 'vh' ) ), '100vw' ),
	'The box is not covered'              => array( array( $auto, $auto, $auto ), $covers, '100vw' ),
	'The box of another device is'        => array( array( $auto, 1, 1 ), $covers + $height, '(min-width: 1025px) 712px, calc(100vw * 1.78)' ),
	'Without it the height does not count' => array( array( 3, 2, 1 ), $height, '(min-width: 1025px) calc((100vw - 40px) / 3), (min-width: 768px) calc((100vw - 20px) / 2), 100vw' ),
) as $case => list( $columns, $attributes, $sizes ) ) {
	gslider_slide_images_same( "Natural width: {$case}", $sizes, $with_auto( $columns, $attributes ) );
}
// Slides one above the other have the full width, and share the height of the slider.
$with_vertical = static function ( array $attributes ) use ( $service, $old, $old_url, $sizes_of ): string {
	$html = str_replace( 'data-swiper-settings="{', 'data-swiper-settings="{&quot;direction&quot;:&quot;vertical&quot;,', $old );
	return $sizes_of( $service->add_file_sizes( $html, array( 'attrs' => $attributes + array( 'images' => array( array( 'id' => 11, 'url' => $old_url ) ) ) ) ) )[0];
};
$shared        = array( 'carouselVerticalHeight' => array( 'Desktop' => 1500, 'Tablet' => '', 'Mobile' => 90 ), 'carouselVerticalHeightUnits' => array( 'Desktop' => 'px', 'Tablet' => 'px', 'Mobile' => 'vh' ) );
foreach ( array(
	'The full width'                 => array( $height, '100vw' ),
	'A covered part of the height'   => array( $covers + $shared, '(min-width: 1025px) max(100vw, calc(500px * 1.6)), (min-width: 768px) max(100vw, calc(750px * 1.6)), max(100vw, calc(90vh * 1.6))' ),
	'Without one, the slide\'s own'  => array( $covers + $height, '(min-width: 768px) max(100vw, calc(400px * 1.6)), max(100vw, calc(250.5px * 1.6))' ),
) as $case => list( $attributes, $sizes ) ) {
	gslider_slide_images_same( "Vertical: {$case}", $sizes, $with_vertical( $attributes ) );
}
gslider_slide_images_same( 'Vertical: not on a phone', '(min-width: 1025px) max(100vw, calc(500px * 1.6)), (min-width: 768px) max(100vw, calc(750px * 1.6)), calc(100vw * 1.6)', $with_vertical( array( 'carouselVerticalDevices' => array( 'Mobile' => false ) ) + $covers + $shared + $height ) );
$attachment_metadata_mock[31] = array( 'width' => 2400, 'height' => 800, 'file' => '2026/01/wide.jpg', 'sizes' => array() );
$with_wide = array( 'images' => array( array( 'id' => 11, 'url' => $old_url ), array( 'id' => 31, 'url' => '' ), array( 'id' => 9999 ), 'no slide' ) );
gslider_slide_images_same( 'Natural width: a wider image counts', '(min-width: 768px) 1200px, 752px', $with_auto( array( $auto, $auto, $auto ), $with_wide + $height ) );
$attachment_metadata_mock[32] = array( 'width' => 1600, 'height' => 1000, 'file' => '2026/01/crop.jpg', 'sizes' => array( 'medium_large' => array( 'file' => 'crop-1200x400.jpg', 'width' => 1200, 'height' => 400 ) ) );
$with_crop = array( 'images' => array( array( 'id' => 11, 'url' => $old_url ), array( 'id' => 32, 'url' => '' ) ) ) + $height;
gslider_slide_images_same( 'Natural width: the crop of the chosen size counts', '(min-width: 768px) 1200px, 752px', $with_auto( array( $auto, $auto, $auto ), $with_crop + array( 'imageSize' => 'medium_large' ) ) );
gslider_slide_images_same( 'Natural width: a size the image does not have changes nothing', '(min-width: 768px) 712px, 446px', $with_auto( array( $auto, $auto, $auto ), $with_crop + array( 'imageSize' => 'medium' ) ) );

// The strip of thumbnails.
list( $html, $block ) = gslider_slide_images_saved( 'thumbnails-mobile' );
$count = count( $block['attrs']['images'] );
$parts = static function ( string $markup ): array {
	return explode( '<div class="gslider-post-thumbs ', $markup );
};
$strip_sizes = static function ( array $attributes ) use ( $service, $html, $block, $sizes_of, $parts ): array {
	$block['attrs'] = $attributes + $block['attrs'];
	return array_values( array_unique( $sizes_of( $parts( $service->add_file_sizes( $html, $block ) )[1] ) ) );
};
$default_sizes = '(min-width: 1025px) calc((100vw - 50px) / 6), (min-width: 768px) calc((100vw - 40px) / 5), calc((100vw - 24px) / 4)';

$result = $service->add_file_sizes( $html, $block );
gslider_slide_images_same( 'The block comment has none of the numbers of the strip', array(), array_intersect_key( $block['attrs'], array( 'thumbnailsPerView' => 1, 'thumbnailGap' => 1 ) ) );
gslider_slide_images_same( 'Every thumbnail gets the sizes of the defaults', array_fill( 0, $count, $default_sizes ), $sizes_of( $parts( $result )[1] ) );
gslider_slide_images_same( 'and its files', $count, substr_count( $parts( $result )[1], 'large-' ) );
gslider_slide_images_same( 'The slides keep the sizes of a slide', array_fill( 0, $count, '100vw' ), $sizes_of( $parts( $result )[0] ) );
gslider_slide_images_same( 'Nothing else changes with a strip', $html, preg_replace( '/ (srcset|sizes)="[^"]*"/', '', $result ) );

foreach ( array(
	'Other numbers'                          => array(
		array( 'thumbnailsPerView' => array( 'Desktop' => 8, 'Tablet' => '6', 'Mobile' => 3.5 ), 'thumbnailGap' => array( 'Desktop' => 0, 'Tablet' => 5, 'Mobile' => '4' ) ),
		'(min-width: 1025px) calc(100vw / 8), (min-width: 768px) calc((100vw - 25px) / 6), calc((100vw - 10px) / 3.5)',
	),
	'A device that is left out or has no number' => array(
		array( 'thumbnailsPerView' => array( 'Desktop' => 8, 'Tablet' => '' ), 'thumbnailGap' => array( 'Desktop' => 'x', 'Mobile' => -3 ) ),
		'(min-width: 1025px) calc((100vw - 70px) / 8), (min-width: 768px) calc((100vw - 40px) / 5), calc((100vw - 24px) / 4)',
	),
	'Values that are no lists'               => array( array( 'thumbnailsPerView' => 3, 'thumbnailGap' => null ), $default_sizes ),
) as $case => list( $attributes, $sizes ) ) {
	gslider_slide_images_same( "Thumbnails: {$case}", array( $sizes ), $strip_sizes( $attributes ) );
}

$on   = static function ( ...$devices ): array {
	return array( 'showThumbnails' => array_fill_keys( $devices, true ) );
};
$left = array( 'Desktop' => 'left', 'Tablet' => 'right', 'Mobile' => 'left' );
foreach ( array(
	'A strip at a side, not on a phone' => array(
		$on( 'Desktop', 'Tablet', 'Mobile' ) + array( 'thumbnailPosition' => $left ),
		'(min-width: 1025px) 96px, (min-width: 768px) 80px, calc((100vw - 24px) / 4)',
	),
	'Its width, and one device below'   => array(
		$on( 'Desktop', 'Tablet', 'Mobile' ) + array( 'thumbnailPosition' => array( 'Desktop' => 'right' ), 'thumbnailSideWidth' => array( 'Desktop' => 140 ) ),
		'(min-width: 1025px) 140px, (min-width: 768px) calc((100vw - 40px) / 5), calc((100vw - 24px) / 4)',
	),
	'A width that is no number'         => array(
		$on( 'Desktop' ) + array( 'thumbnailPosition' => $left, 'thumbnailSideWidth' => array( 'Desktop' => 'x' ) ),
		'(min-width: 1025px) 96px, (min-width: 768px) calc((100vw - 40px) / 5), calc((100vw - 24px) / 4)',
	),
	'A side without a strip'            => array( $on( 'Mobile' ) + array( 'thumbnailPosition' => $left ), $default_sizes ),
	'An unknown position'               => array( $on( 'Desktop' ) + array( 'thumbnailPosition' => array( 'Desktop' => 'top' ) ), $default_sizes ),
	'A position that is no list'        => array( $on( 'Desktop' ) + array( 'thumbnailPosition' => 'left' ), $default_sizes ),
) as $case => list( $attributes, $sizes ) ) {
	gslider_slide_images_same( "Thumbnails: {$case}", array( $sizes ), $strip_sizes( $attributes ) );
}

$sized  = array( 'attrs' => array( 'imageSize' => 'large' ) + $block['attrs'] ) + $block;
$result = $service->add_file_sizes( $html, $sized );
gslider_slide_images_same( 'With an image size the slides get its file', $count, preg_match_all( '#<img[^>]* src="[^"]*/large-#', $parts( $result )[0] ) );
gslider_slide_images_same( 'and the thumbnails stay as without it', $parts( $service->add_file_sizes( $html, $block ) )[1], $parts( $result )[1] );

$external = $block;
$external['attrs']['images'][0]['id'] = 9999;
$result   = $parts( $service->add_file_sizes( $html, $external ) );
gslider_slide_images_same( 'A thumbnail without an attachment stays as saved', true, false !== strpos( $result[1], '<img src="http://example.org/wp-content/uploads/2026/01/one.jpg" alt="" loading="lazy"/>' ) );
gslider_slide_images_same( 'and the others get their files', $count - 1, substr_count( $result[1], ' srcset="' ) );

// As WordPress renders the block: the styles and the width and height come first.
StyleGenerator::reset_styles();
$rendered = StyleGenerator::getInstance()->collect_and_render_dynamic_styles( $html, $block );
$result   = $parts( $service->add_file_sizes( $rendered, $block ) );
foreach ( array( 'width="1600"', 'height="1000"', 'srcset="', 'sizes="', 'loading="lazy"' ) as $attribute ) {
	gslider_slide_images_same( "A thumbnail on the page has {$attribute}", $count, substr_count( $result[1], " {$attribute}" ) );
}
gslider_slide_images_same( 'The first slide is loaded first, and no thumbnail', array( 1, 0 ), array( substr_count( $result[0], 'fetchpriority="high"' ), substr_count( $result[1], 'fetchpriority' ) ) );

$GLOBALS['sizes_filter_runs'] = 0;
$count_runs = static function ( $sizes ) {
	++$GLOBALS['sizes_filter_runs'];
	return $sizes;
};
add_filter( 'gslider_responsive_images_sizes', $count_runs );
list( $plain_html, $plain_block ) = gslider_slide_images_saved( 'columns' );
$service->add_file_sizes( $plain_html, $plain_block );
gslider_slide_images_same( 'A slider without a strip is handled once', 1, $GLOBALS['sizes_filter_runs'] );
remove_all_filters( 'gslider_responsive_images_sizes' );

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

// The images for tablets and phones.
list( $html, $block ) = gslider_slide_images_saved( 'device-images' );
foreach ( array( 31 => 'tablet.jpg', 32 => 'phone.jpg' ) as $id => $file ) {
	$attachment_metadata_mock[ $id ] = array(
		'width'  => 1000,
		'height' => 1500,
		'file'   => "2026/01/{$file}",
		'sizes'  => array( 'medium_large' => array( 'file' => "768-{$file}", 'width' => 768, 'height' => 1152 ) ),
	);
}
$sources_of = static function ( string $markup ): array {
	preg_match_all( '/<source[^>]*>/', $markup, $match );
	return $match[0];
};
$result     = $service->add_file_sizes( $html, $block );
$sources    = $sources_of( $result );
gslider_slide_images_same( 'The first slide has two sources with the files of their image', array( 1, 1 ), array( substr_count( $sources[0], '768-phone.jpg 768w' ), substr_count( $sources[1], '768-tablet.jpg 768w' ) ) );
gslider_slide_images_same( 'with their width and height', true, false !== strpos( $sources[0], 'width="1000"' ) && false !== strpos( $sources[0], 'height="1500"' ) );
$no_ids = $block;
foreach ( $no_ids['attrs']['images'] as $index => $image ) {
	unset( $no_ids['attrs']['images'][ $index ]['tabletImageId'], $no_ids['attrs']['images'][ $index ]['mobileImageId'] );
}
gslider_slide_images_same( 'Without IDs the sources stay as they are', $sources_of( $html ), $sources_of( $service->add_file_sizes( $html, $no_ids ) ) );
preg_match( '/<picture>(?:(?!<\/picture>).)*gslider-embed-video-poster.*?<\/picture>/s', $html, $poster );
gslider_slide_images_same( 'The sources of the picture of a video stay as they are', true, false !== strpos( $result, $poster[0] ) );
gslider_slide_images_same( 'The markup without the sources is the same as before', preg_replace( '/<source[^>]*>/', '', $result ), preg_replace( '/<source[^>]*>/', '', $service->add_file_sizes( $html, array( 'attrs' => array( 'images' => array_map( static fn( $image ) => array_diff_key( $image, array( 'tabletImageUrl' => 1, 'mobileImageUrl' => 1 ) ), $block['attrs']['images'] ) ) + $block['attrs'] ) ) ) );

$as_author = $block;
foreach ( $as_author['attrs']['images'] as $index => $image ) {
	if ( isset( $image['tabletImageUrl'] ) ) {
		$as_author['attrs']['images'][ $index ]['tabletImageUrl'] = str_replace( '&', '&amp;', $image['tabletImageUrl'] );
	}
}
gslider_slide_images_same( 'An address with &amp; in the block finds its source', $result, $service->add_file_sizes( $html, $as_author ) );

// An open door: one column, and an image that covers the height.
list( $unfold_html, $unfold ) = gslider_slide_images_saved( 'unfold' );
$plain = $unfold;
$plain['attrs'] = array( 'carouselMode' => 'carousel', 'imageFit' => array( 'Desktop' => 'cover' ) ) + $unfold['attrs'];
unset( $plain['attrs']['imageAspectRatio'] );
$doors = $sizes_of( $service->add_file_sizes( $unfold_html, $unfold ) );
gslider_slide_images_same( 'Every door gets sizes but the picture of the video', count( $unfold['attrs']['images'] ) - 1, count( $doors ) );
gslider_slide_images_same( 'They are those of a covered slide in one column', $sizes_of( $service->add_file_sizes( $unfold_html, $plain ) ), $doors );
$unfold['attrs']['imageAspectRatio'] = array( 'Desktop' => '1/1', 'Tablet' => '', 'Mobile' => '' );
gslider_slide_images_same( 'A stored ratio counts for nothing', $doors, $sizes_of( $service->add_file_sizes( $unfold_html, $unfold ) ) );

// A percentage is the default height, on the devices that follow it too.
$unfold['attrs']['layoutHeight']      = array( 'Desktop' => '', 'Tablet' => '', 'Mobile' => '' );
$unfold['attrs']['layoutHeightUnits'] = array( 'Desktop' => 'px', 'Tablet' => 'px', 'Mobile' => 'px' );
$default_height                       = $sizes_of( $service->add_file_sizes( $unfold_html, $unfold ) );
$unfold['attrs']['layoutHeight']      = array( 'Desktop' => '80', 'Tablet' => '', 'Mobile' => '60' );
$unfold['attrs']['layoutHeightUnits'] = array( 'Desktop' => '%', 'Tablet' => 'px', 'Mobile' => '%' );
gslider_slide_images_same( 'A percentage height is the default one', $default_height, $sizes_of( $service->add_file_sizes( $unfold_html, $unfold ) ) );
gslider_slide_images_same( 'And the image covers that height', true, false !== strpos( implode( ' ', $default_height ), 'clamp(250px, 50vh, 500px)' ) );

add_filter( 'gslider_responsive_images', '__return_false' );
gslider_slide_images_same( 'The filter leaves the sources as saved', $html, $service->add_file_sizes( $html, $block ) );
remove_all_filters( 'gslider_responsive_images' );
foreach ( array( 'is_admin_mock', 'is_rest_mock', 'is_feed_mock' ) as $request ) {
	$GLOBALS[ $request ] = true;
	gslider_slide_images_same( "Nothing runs with {$request}", $html, $service->add_file_sizes( $html, $block ) );
	$GLOBALS[ $request ] = false;
}

echo "\nAll SlideImages unit tests passed successfully!\n";
