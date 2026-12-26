<?php
/**
 * Unit tests for GSlider\Carousel\ResponsiveImages.
 *
 * @package GSlider\Tests\Carousel
 */

require_once dirname( __DIR__ ) . '/bootstrap.php';
require_once ABSPATH . 'includes/Carousel/ResponsiveImages.php';

use GSlider\Carousel\ResponsiveImages;

/**
 * Stops the test run when two values differ.
 *
 * @param string $message  What is checked.
 * @param mixed  $expected Expected value.
 * @param mixed  $actual   Actual value.
 */
function gslider_responsive_same( string $message, $expected, $actual ): void {
	if ( $expected !== $actual ) {
		fwrite( STDERR, "FAIL: {$message}\n  Expected: " . var_export( $expected, true ) . "\n  Actual:   " . var_export( $actual, true ) . "\n" );
		exit( 1 );
	}
	echo "OK: {$message}\n";
}

/**
 * Metadata of an upload of 1600 by 1000 pixels.
 *
 * @param string $name      File name without its extension.
 * @param string $extension Extension.
 * @param string $mime      Type of the thumbnail.
 * @return array
 */
function gslider_responsive_meta( string $name, string $extension = 'jpg', string $mime = 'image/jpeg' ): array {
	return array(
		'width'  => 1600,
		'height' => 1000,
		'file'   => "2026/01/{$name}.{$extension}",
		'sizes'  => array(
			'thumbnail' => array( 'file' => "{$name}-150x150.{$extension}", 'width' => 150, 'height' => 150, 'mime-type' => $mime ),
			'medium'    => array( 'file' => "{$name}-300x188.{$extension}", 'width' => 300, 'height' => 188, 'mime-type' => $mime ),
			'large'     => array( 'file' => "{$name}-1024x640.{$extension}", 'width' => 1024, 'height' => 640, 'mime-type' => $mime ),
		),
	);
}

global $attachment_metadata_mock;
$attachment_metadata_mock = array(
	11 => gslider_responsive_meta( 'a' ),
	12 => gslider_responsive_meta( 'b' ),
	13 => array( 'width' => 90, 'height' => 60, 'file' => '2026/01/small.jpg', 'sizes' => array() ),
	14 => gslider_responsive_meta( 'moving', 'gif', 'image/gif' ),
);

$uploads = 'http://example.org/wp-content/uploads/2026/01/';
$srcset  = static function ( string $name ) use ( $uploads ): string {
	return "{$uploads}{$name}-300x188.jpg 300w, {$uploads}{$name}-1024x640.jpg 1024w, {$uploads}{$name}.jpg 1600w";
};
$slide   = static function ( string $image ): string {
	return '<div class="swiper-slide"><div class="item">' . $image . '</div></div>';
};
$items   = array(
	array( 'id' => 11, 'url' => $uploads . 'a.jpg' ),
	array( 'id' => 12, 'url' => $uploads . 'b.jpg' ),
	array( 'id' => 13, 'url' => $uploads . 'small.jpg' ),
	array( 'id' => 14, 'url' => $uploads . 'moving.gif' ),
);
$args    = array( 'items' => $items );
/** The attributes one image got, in any order. */
$got = static function ( string $html ): array {
	$processor = new WP_HTML_Tag_Processor( $html );
	$processor->next_tag( 'img' );
	return array( $processor->get_attribute( 'srcset' ), $processor->get_attribute( 'sizes' ) );
};

// Images that get the attributes.
$image = '<img src="' . $uploads . 'a.jpg" alt="A" width="1600" height="1000">';
$html  = ResponsiveImages::add( $slide( $image ), $args );
gslider_responsive_same( 'An attachment image gets srcset and sizes', array( $srcset( 'a' ), '100vw' ), $got( $html ) );
gslider_responsive_same( 'Nothing else changes', $slide( $image ), preg_replace( '/ (srcset|sizes)="[^"]*"/', '', $html ) );
gslider_responsive_same( 'A second run gives the same', $html, ResponsiveImages::add( $html, $args ) );
gslider_responsive_same( 'The ID of a wp-image class is enough', $srcset( 'a' ), $got( ResponsiveImages::add( $slide( '<img class="x wp-image-11" src="' . $uploads . 'a.jpg">' ) ) )[0] );
gslider_responsive_same( 'The class goes before the items', $srcset( 'b' ), $got( ResponsiveImages::add( $slide( '<img class="wp-image-12" src="' . $uploads . 'b.jpg">' ), array( 'items' => array( array( 'id' => 11, 'url' => $uploads . 'b.jpg' ) ) ) ) )[0] );
gslider_responsive_same( 'A smaller file as src works too', $srcset( 'a' ), $got( ResponsiveImages::add( $slide( '<img src="' . $uploads . 'a-1024x640.jpg">' ), array( 'items' => array( array( 'id' => '11', 'url' => $uploads . 'a-1024x640.jpg' ) ) ) ) )[0] );

foreach ( array(
	'without a scheme'        => array( '//example.org/wp-content/uploads/2026/01/a.jpg', $uploads . 'a.jpg' ),
	'with another scheme'     => array( 'https://example.org/wp-content/uploads/2026/01/a.jpg', $uploads . 'a.jpg' ),
	'with a query string'     => array( $uploads . 'a.jpg', $uploads . 'a.jpg?x=1' ),
	'with &amp; in the block' => array( $uploads . 'a.jpg?x=1&amp;y=2', $uploads . 'a.jpg?x=1&#038;y=2' ),
	'with a quote as entity'  => array( $uploads . 'a.jpg?x=&quot;', $uploads . 'a.jpg?x=%22' ),
) as $case => list( $item_url, $src ) ) {
	gslider_responsive_same( "The address finds its ID {$case}", $srcset( 'a' ), $got( ResponsiveImages::add( $slide( '<img src="' . $src . '">' ), array( 'items' => array( array( 'id' => 11, 'url' => $item_url ) ) ) ) )[0] );
}

// The entity is in the path here, so only a decoded address matches.
$attachment_metadata_mock[15] = gslider_responsive_meta( 'c&d' );
gslider_responsive_same( 'An entity in the file name is decoded', true, is_string( $got( ResponsiveImages::add( $slide( '<img src="' . $uploads . 'c&amp;d.jpg">' ), array( 'items' => array( array( 'id' => 15, 'url' => $uploads . 'c&amp;d.jpg' ) ) ) ) )[0] ) );

// Images that stay as they are.
foreach ( array(
	'an external image'                      => $slide( '<img src="https://example.com/a.jpg">' ),
	'an ID that does not own the file'       => $slide( '<img class="wp-image-12" src="' . $uploads . 'a.jpg">' ),
	'an unknown ID'                          => $slide( '<img class="wp-image-99" src="' . $uploads . 'z.jpg">' ),
	'an image with a srcset'                 => $slide( '<img src="' . $uploads . 'a.jpg" srcset="x.jpg 2x">' ),
	'an attachment with one file'            => $slide( '<img src="' . $uploads . 'small.jpg">' ),
	'a full-size GIF'                        => $slide( '<img src="' . $uploads . 'moving.gif">' ),
	'an image without src'                   => $slide( '<img alt="">' ),
	'an image outside the slides'            => '<div class="swiper-slides">' . $image . '</div>',
	'an image before the first slide'        => $image . $slide( 'x' ),
	'an arrow image after the last slide'    => '<div class="swiper-wrapper"><div class="swiper-slide"><div><div>x</div></div></div></div><div class="next">' . $image . '</div>',
	'markup without an image'                => $slide( 'x' ),
	'empty markup'                           => '',
) as $case => $markup ) {
	gslider_responsive_same( "Unchanged: {$case}", $markup, ResponsiveImages::add( $markup, $args ) );
}
gslider_responsive_same( 'Unchanged: an image with the class to skip', $slide( '<img class="x poster" src="' . $uploads . 'a.jpg">' ), ResponsiveImages::add( $slide( '<img class="x poster" src="' . $uploads . 'a.jpg">' ), $args + array( 'skip_class' => 'poster' ) ) );
gslider_responsive_same( 'Items that are no images are passed over', $slide( $image ), ResponsiveImages::add( $slide( $image ), array( 'items' => array( null, 'x', array( 'id' => -1, 'url' => $uploads . 'a.jpg' ), array( 'id' => 11 ), array( 'id' => 11, 'url' => '' ) ) ) ) );

$html = ResponsiveImages::add( '<style>.swiper-slide{}</style><div class="wrap">' . $slide( $image ) . $slide( '<img src="' . $uploads . 'b.jpg">' ) . '<div class="next">' . $image . '</div></div>', $args );
gslider_responsive_same( 'Both slides get it, the arrow with the same file and the style element do not disturb', 2, substr_count( $html, 'srcset=' ) );
gslider_responsive_same( 'The arrow keeps its markup', true, false !== strpos( $html, '<div class="next">' . $image . '</div>' ) );
gslider_responsive_same( 'Another scope class', 1, substr_count( ResponsiveImages::add( '<ul><li class="thumb">' . $image . '</li></ul>' . $slide( $image ), $args + array( 'scope_class' => 'thumb' ) ), 'srcset=' ) );

// The sizes attribute.
$three = array(
	array( 'min_width' => 0, 'per_view' => 1, 'gap' => 0 ),
	array( 'min_width' => 768, 'per_view' => 2, 'gap' => 20 ),
	array( 'min_width' => 1025, 'per_view' => 3, 'gap' => 20 ),
);
$expected = '(min-width: 1025px) calc((100vw - 40px) / 3), (min-width: 768px) calc((100vw - 20px) / 2), 100vw';
gslider_responsive_same( 'Three, two and one columns', $expected, ResponsiveImages::sizes( $three ) );
gslider_responsive_same( 'The order of the list does not matter', $expected, ResponsiveImages::sizes( array_reverse( $three ) ) );
gslider_responsive_same( 'One column everywhere', '100vw', ResponsiveImages::sizes( array( array( 'min_width' => 0, 'per_view' => 1, 'gap' => 0 ), array( 'min_width' => 768, 'per_view' => 1, 'gap' => 20 ), array( 'min_width' => 1025, 'per_view' => 1, 'gap' => 20 ) ) ) );
gslider_responsive_same( 'No columns known', '100vw', ResponsiveImages::sizes( array() ) );
foreach ( array(
	'A part of a slide'             => array( 1.5, 20, 'calc((100vw - 10px) / 1.5)' ),
	'A decimal as text'             => array( '1.2', 0, 'calc(100vw / 1.2)' ),
	'A decimal as text with a gap'  => array( '1.2', '20', 'calc((100vw - 4px) / 1.2)' ),
	'No gap'                        => array( 4, 0, 'calc(100vw / 4)' ),
	'Slides that overlap'           => array( 2, -30, 'calc((100vw + 30px) / 2)' ),
	'A number as text'              => array( '2', '10', 'calc((100vw - 10px) / 2)' ),
	'"auto" counts as one'          => array( 'auto', 20, '100vw' ),
	'Zero counts as one'            => array( 0, 20, '100vw' ),
	'A gap in percent counts as 0'  => array( 2, '5%', 'calc(100vw / 2)' ),
) as $case => list( $per_view, $gap, $width ) ) {
	gslider_responsive_same( $case, $width, ResponsiveImages::sizes( array( array( 'min_width' => 0, 'per_view' => $per_view, 'gap' => $gap ) ) ) );
}
gslider_responsive_same( 'Sizes come from the columns', $expected, $got( ResponsiveImages::add( $slide( $image ), $args + array( 'breakpoints' => $three ) ) )[1] );
gslider_responsive_same( 'A fixed value wins', '80px', $got( ResponsiveImages::add( $slide( $image ), $args + array( 'breakpoints' => $three, 'sizes' => '80px' ) ) )[1] );

add_filter(
	'gslider_responsive_images_sizes',
	static function ( $sizes, $given ) {
		return count( $given['items'] ) > 1 ? 'min(100vw, 700px)' : '';
	}
);
gslider_responsive_same( 'A site can change the value', 'min(100vw, 700px)', $got( ResponsiveImages::add( $slide( $image ), $args ) )[1] );
gslider_responsive_same( 'An empty value from a site is not used', '100vw', $got( ResponsiveImages::add( $slide( $image ), array( 'items' => array( $items[0] ) ) ) )[1] );
remove_all_filters( 'gslider_responsive_images_sizes' );

// Images that cover their box.
$landscape = 1.6;
$portrait  = 2 / 3;
$one       = array( array( 'min_width' => 0, 'per_view' => 1, 'gap' => 0 ) );
$box       = static function ( array $values, int $min_width = 0 ): array {
	return array( array( 'min_width' => $min_width ) + $values );
};
foreach ( array(
	'A landscape photo in a box of its shape'          => array( $one, $box( array( 'ratio' => 1.6 ) ), $landscape, '100vw' ),
	'A photo that is 16:9 to the pixel'                => array( $one, $box( array( 'ratio' => 16 / 9 ) ), 1366 / 768, '100vw' ),
	'A landscape photo in a wide box'                  => array( $one, $box( array( 'ratio' => 16 / 9 ) ), $landscape, '100vw' ),
	'A landscape photo in a tall box'                  => array( $one, $box( array( 'ratio' => 9 / 16 ) ), $landscape, 'calc(100vw * 2.8444)' ),
	'A portrait photo in a wide box'                   => array( $one, $box( array( 'ratio' => 16 / 9 ) ), $portrait, '100vw' ),
	'A portrait photo in a tall box'                   => array( $one, $box( array( 'ratio' => 9 / 16 ) ), $portrait, 'calc(100vw * 1.1852)' ),
	'A landscape photo in a box with a height'         => array( $one, $box( array( 'height' => '450px' ) ), $landscape, 'max(100vw, calc(450px * 1.6))' ),
	'A portrait photo in a box with a height'          => array( $one, $box( array( 'height' => '450px' ) ), $portrait, 'max(100vw, calc(450px * 0.6667))' ),
	'A box that is not known'                          => array( $one, $box( array() ), $landscape, '100vw' ),
	'An image of unknown shape'                        => array( $one, $box( array( 'ratio' => 0.5 ) ), 0.0, '100vw' ),
	'No columns, as with one slide at a time'          => array( array(), $box( array( 'ratio' => 1 ), 1025 ), $landscape, '(min-width: 1025px) calc(100vw * 1.6), 100vw' ),
	'Columns and a ratio'                              => array( array( array( 'min_width' => 0, 'per_view' => 3, 'gap' => 20 ) ), $box( array( 'ratio' => 1 ) ), $landscape, 'calc(calc((100vw - 40px) / 3) * 1.6)' ),
	'A part of the next slide'                         => array( array( array( 'min_width' => 0, 'per_view' => 1.2, 'gap' => 20 ) ), $box( array( 'height' => '20rem' ) ), $landscape, 'max(calc((100vw - 4px) / 1.2), calc(20rem * 1.6))' ),
	'A box per screen width, columns on the wide only' => array(
		array( array( 'min_width' => 0, 'per_view' => 1, 'gap' => 0 ), array( 'min_width' => 1025, 'per_view' => 2, 'gap' => 0 ) ),
		array( array( 'min_width' => 1025, 'ratio' => 1 ), array( 'min_width' => 768 ), array( 'min_width' => 0, 'height' => '60vh' ) ),
		$landscape,
		'(min-width: 1025px) calc(calc(100vw / 2) * 1.6), (min-width: 768px) 100vw, max(100vw, calc(60vh * 1.6))',
	),
) as $case => list( $columns, $covers, $ratio, $sizes ) ) {
	gslider_responsive_same( $case, $sizes, ResponsiveImages::sizes( $columns, $covers, $ratio ) );
}

$attachment_metadata_mock[21] = array(
	'width'  => 1000,
	'height' => 1500,
	'file'   => '2026/01/tall.jpg',
	'sizes'  => array( 'medium' => array( 'file' => 'tall-200x300.jpg', 'width' => 200, 'height' => 300, 'mime-type' => 'image/jpeg' ) ),
);
$tall   = '<img src="' . $uploads . 'tall.jpg">';
$square = array( 'items' => array_merge( $items, array( array( 'id' => 21, 'url' => $uploads . 'tall.jpg' ) ) ), 'covers' => $box( array( 'ratio' => 1 ) ) );
$calls  = 0;
add_filter(
	'gslider_responsive_images_sizes',
	static function ( $sizes ) use ( &$calls ) {
		++$calls;
		return $sizes;
	}
);
$html = ResponsiveImages::add( $slide( $image . $tall . $image . $tall ), $square );
preg_match_all( '/ sizes="([^"]*)"/', $html, $match );
gslider_responsive_same( 'Each image has the value of its shape', array( 'calc(100vw * 1.6)', '100vw', 'calc(100vw * 1.6)', '100vw' ), $match[1] );
gslider_responsive_same( 'The filter runs once per shape', 2, $calls );
ResponsiveImages::add( $slide( $image . $tall ), array( 'covers' => array() ) + $square );
gslider_responsive_same( 'and once per slider when nothing is covered', 3, $calls );
remove_all_filters( 'gslider_responsive_images_sizes' );
gslider_responsive_same( 'A fixed value wins over the box', '80px', $got( ResponsiveImages::add( $slide( $image ), $square + array( 'sizes' => '80px' ) ) )[1] );
foreach ( array(
	'an external image' => '<img src="https://example.com/a.jpg">',
	'an unknown ID'     => '<img class="wp-image-99" src="' . $uploads . 'z.jpg">',
) as $case => $other ) {
	gslider_responsive_same( "A covered box does not change {$case}", $slide( $other ), ResponsiveImages::add( $slide( $other ), $square ) );
}
$attachment_metadata_mock[22] = array( 'file' => '2026/01/no-size.jpg', 'sizes' => array( 'medium' => array( 'file' => 'no-size-300x188.jpg', 'width' => 300, 'height' => 188 ) ) );
$attachment_metadata_mock[23] = array( 'width' => 1600, 'height' => 0, 'file' => '2026/01/no-height.jpg', 'sizes' => array() );
foreach ( array( 22 => 'no-size', 23 => 'no-height' ) as $id => $name ) {
	$other = $slide( '<img class="wp-image-' . $id . '" src="' . $uploads . $name . '.jpg">' );
	gslider_responsive_same( "A covered box does not change an image with {$name} in the library", $other, ResponsiveImages::add( $other, $square ) );
}

// WordPress puts "auto" in front of the sizes of a lazy image.
$lazy = static function ( string $sizes ): string {
	return '<img loading="lazy" sizes="' . $sizes . '" src="a.jpg">';
};
gslider_responsive_same( 'It is taken out for an image wider than its slide', $lazy( 'calc(100vw * 1.6)' ), apply_filters( 'wp_content_img_tag', $lazy( 'auto, calc(100vw * 1.6)' ), 'the_content', 0 ) );
foreach ( array( 'auto, 100vw', 'auto, 80px', 'calc(100vw * 1.6)', 'auto' ) as $sizes ) {
	gslider_responsive_same( "It leaves this value: {$sizes}", $lazy( $sizes ), ResponsiveImages::remove_auto_size( $lazy( $sizes ) ) );
}
gslider_responsive_same( 'It leaves what is not a tag', null, ResponsiveImages::remove_auto_size( null ) );
remove_all_filters( 'wp_content_img_tag' );

// Saved settings.
gslider_responsive_same(
	'Columns are read from the settings',
	$three,
	ResponsiveImages::breakpoints_from_settings( '{"effect":"slide","breakpoints":{"1025":{"slidesPerView":3,"spaceBetween":20},"0":{"slidesPerView":1,"spaceBetween":0},"768":{"slidesPerView":2,"spaceBetween":20}}}' )
);
foreach ( array( '', '{broken', '3', '{"breakpoints":7}', '{"breakpoints":{"x":{}}}' ) as $json ) {
	gslider_responsive_same( "Settings that say nothing: {$json}", '100vw', ResponsiveImages::sizes( ResponsiveImages::breakpoints_from_settings( $json ) ) );
}

// One attachment.
gslider_responsive_same( 'The attributes of one attachment', array( 'srcset' => $srcset( 'a' ), 'width' => 1024, 'height' => 640 ), ResponsiveImages::image_attributes( 11, $uploads . 'a-1024x640.jpg' ) );
gslider_responsive_same( 'None for a file of another attachment', array(), ResponsiveImages::image_attributes( 12, $uploads . 'a.jpg' ) );
gslider_responsive_same( 'None without an ID', array(), ResponsiveImages::image_attributes( 0, $uploads . 'a.jpg' ) );

// A chosen image size.
$attachment_metadata_mock[16] = gslider_responsive_meta( 'd' );
$attachment_metadata_mock[16]['sizes']['small'] = array( 'file' => 'd-150x94.jpg', 'width' => 150, 'height' => 94, 'mime-type' => 'image/jpeg' );
$args['items'][] = array( 'id' => 16, 'url' => $uploads . 'd.jpg' );
$medium          = $uploads . 'd-300x188.jpg';
$small           = $uploads . 'd-150x94.jpg';
$linked          = static function ( string $src, int $width, int $height, string $more = '' ) use ( $uploads ): string {
	return '<a href="' . $uploads . 'd.jpg" data-fslightbox="g"><img src="' . $src . '" alt="D" width="' . $width . '" height="' . $height . '"' . $more . '></a>';
};
$tag_of          = static function ( string $html ): array {
	$processor = new WP_HTML_Tag_Processor( $html );
	$processor->next_tag( 'img' );
	return array_map( array( $processor, 'get_attribute' ), array( 'src', 'width', 'height', 'srcset', 'sizes', 'alt' ) );
};

$html = ResponsiveImages::add( $slide( $linked( $uploads . 'd.jpg', 1600, 1000 ) ), $args + array( 'size' => 'medium' ) );
gslider_responsive_same( 'Medium: its file, width and height, and no wider file', array( $medium, '300', '188', "{$medium} 300w, {$small} 150w", '100vw', 'D' ), $tag_of( $html ) );
gslider_responsive_same( 'The link around the image keeps its address', true, false !== strpos( $html, '<a href="' . $uploads . 'd.jpg" data-fslightbox="g">' ) );
gslider_responsive_same( 'An image without width and height gets them', array( '300', '188' ), array_slice( $tag_of( ResponsiveImages::add( $slide( '<img src="' . $uploads . 'd.jpg">' ), $args + array( 'size' => 'medium' ) ) ), 1, 2 ) );
gslider_responsive_same( 'A cropped size with one file: no srcset and no sizes', array( $uploads . 'd-150x150.jpg', '150', '150', null, null, 'D' ), $tag_of( ResponsiveImages::add( $slide( $linked( $uploads . 'd.jpg', 1600, 1000 ) ), $args + array( 'size' => 'thumbnail' ) ) ) );
gslider_responsive_same( 'The limit is gone afterwards', $srcset( 'a' ), $got( ResponsiveImages::add( $slide( $image ), $args ) )[0] );

$full = ResponsiveImages::add( $slide( $image ), $args );
gslider_responsive_same( 'Full gives the same as no size', $full, ResponsiveImages::add( $slide( $image ), $args + array( 'size' => 'full' ) ) );
gslider_responsive_same( 'An attachment without the size too', $full, ResponsiveImages::add( $slide( $image ), $args + array( 'size' => 'banner' ) ) );
foreach ( array(
	'an external image'                => '<img src="https://example.com/a.jpg">',
	'an ID that does not own the file' => '<img class="wp-image-12" src="' . $uploads . 'a.jpg">',
	'an image smaller than the size'   => '<img src="' . $uploads . 'small.jpg">',
	'an image with a srcset'           => '<img src="' . $uploads . 'a.jpg" srcset="x.jpg 2x">',
) as $case => $markup ) {
	gslider_responsive_same( "Unchanged with a size: {$case}", $slide( $markup ), ResponsiveImages::add( $slide( $markup ), $args + array( 'size' => 'medium' ) ) );
}

add_filter(
	'max_srcset_image_width',
	static function () {
		return 200;
	}
);
gslider_responsive_same( 'A smaller limit of the site counts', "{$medium} 300w, {$small} 150w", ResponsiveImages::image_attributes( 16, $uploads . 'd.jpg', 'medium' )['srcset'] );
gslider_responsive_same( 'and stays', 1, count( $GLOBALS['wp_filters']['max_srcset_image_width'] ) );
remove_all_filters( 'max_srcset_image_width' );

// A plugin may answer with a file on another server.
$GLOBALS['attachment_image_src_mock'] = array( 16 => array( 'https://cdn.example.net/d.jpg?w=300', 300, 188, true ) );
gslider_responsive_same( 'A file from another server is used without a srcset', array( 'src' => 'https://cdn.example.net/d.jpg?w=300', 'width' => 300, 'height' => 188 ), ResponsiveImages::image_attributes( 16, $uploads . 'd.jpg', 'medium' ) );
$GLOBALS['attachment_image_src_mock'] = array( 16 => array( $medium, 0, 0, true ) );
gslider_responsive_same( 'A file without a width is not used', $uploads . 'd.jpg', $tag_of( ResponsiveImages::add( $slide( $linked( $uploads . 'd.jpg', 1600, 1000 ) ), $args + array( 'size' => 'medium' ) ) )[0] );
$GLOBALS['attachment_image_src_mock'] = array();

echo "\nAll ResponsiveImages unit tests passed successfully!\n";
