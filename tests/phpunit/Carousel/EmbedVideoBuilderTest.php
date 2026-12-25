<?php
/**
 * Unit tests for GSlider\Carousel\EmbedVideoBuilder.
 *
 * Verifies that YouTube, Vimeo and video file links are read the way
 * parseVideo() reads them in src/carousel/embedVideo.js, that unsafe or
 * unknown links give nothing, and that the facade markup carries the
 * provider, the ID and a labelled play button, escaped, across PHP 7.4
 * through 8.5.
 *
 * @package GSlider\Tests\Carousel
 */

require_once dirname( __DIR__ ) . '/stubs/wp-kses-escaping.php';
require_once dirname( __DIR__ ) . '/bootstrap.php';

set_error_handler(
	static function ( $severity, $message, $file, $line ) {
		if ( ! ( error_reporting() & $severity ) ) {
			return false;
		}
		fwrite( STDERR, "FAIL: PHP warning {$message} in {$file}:{$line}\n" );
		exit( 1 );
	}
);

if ( ! function_exists( 'sanitize_html_class' ) ) {
	/**
	 * Stub for WordPress sanitize_html_class().
	 *
	 * @param string $classname Class name.
	 * @return string
	 */
	function sanitize_html_class( $classname ) {
		return preg_replace( '/[^A-Za-z0-9_-]/', '', (string) $classname );
	}
}

require_once ABSPATH . 'includes/Carousel/EmbedVideoBuilder.php';

use GSlider\Carousel\EmbedVideoBuilder;

/**
 * Test class for GSlider\Carousel\EmbedVideoBuilder.
 *
 * @package GSlider\Tests\Carousel
 */
class EmbedVideoBuilderTest {

	/**
	 * Asserts strict identity (`===`) between expected and actual values.
	 *
	 * @param mixed  $expected Expected value.
	 * @param mixed  $actual   Actual value.
	 * @param string $message  Assertion description.
	 * @return void
	 */
	public function assert_same( $expected, $actual, string $message ): void {
		if ( $expected !== $actual ) {
			fwrite( STDERR, "FAIL: {$message}\nExpected: " . var_export( $expected, true ) . "\nActual: " . var_export( $actual, true ) . "\n" );
			exit( 1 );
		}
		fwrite( STDOUT, "OK: {$message}\n" );
	}

	/**
	 * Runs all unit test cases for EmbedVideoBuilder.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		fwrite( STDOUT, "=== GSlider Carousel EmbedVideoBuilder Unit Tests ===\n\n" );
		$this->test_youtube_links();
		$this->test_vimeo_links();
		$this->test_file_links();
		$this->test_unknown_and_unsafe_links();
		$this->test_render();
		fwrite( STDOUT, "\nAll EmbedVideoBuilder unit tests passed successfully!\n" );
	}

	/**
	 * Every form of YouTube link gives the 11-character ID.
	 *
	 * @return void
	 */
	public function test_youtube_links(): void {
		$video = array(
			'type' => 'youtube',
			'id'   => 'dQw4w9WgXcQ',
		);
		foreach ( array(
			'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42',
			'https://youtube.com/watch?feature=share&v=dQw4w9WgXcQ',
			'https://m.youtube.com/watch?v=dQw4w9WgXcQ',
			'https://youtu.be/dQw4w9WgXcQ?si=abc',
			'https://www.youtube.com/shorts/dQw4w9WgXcQ',
			'https://www.youtube.com/embed/dQw4w9WgXcQ',
			'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
			'  https://www.youtube.com/live/dQw4w9WgXcQ  ',
		) as $link ) {
			$this->assert_same( $video, EmbedVideoBuilder::parse( $link ), 'YouTube: ' . trim( $link ) );
		}
		$this->assert_same( null, EmbedVideoBuilder::parse( 'https://www.youtube.com/watch?v=short' ), 'A YouTube ID of the wrong length gives nothing' );
		$this->assert_same( null, EmbedVideoBuilder::parse( 'https://www.youtube.com/watch?v[]=dQw4w9WgXcQ' ), 'A malformed v parameter gives nothing' );
	}

	/**
	 * Vimeo links give the ID, with the hash of an unlisted video.
	 *
	 * @return void
	 */
	public function test_vimeo_links(): void {
		$this->assert_same( array( 'type' => 'vimeo', 'id' => '76979871' ), EmbedVideoBuilder::parse( 'https://vimeo.com/76979871' ), 'Vimeo: a public video' );
		$this->assert_same( array( 'type' => 'vimeo', 'id' => '76979871/a1b2c3d4e5' ), EmbedVideoBuilder::parse( 'https://vimeo.com/76979871/a1b2c3d4e5' ), 'Vimeo: an unlisted video keeps its hash' );
		$this->assert_same( array( 'type' => 'vimeo', 'id' => '76979871/a1b2c3' ), EmbedVideoBuilder::parse( 'https://player.vimeo.com/video/76979871?h=a1b2c3&badge=0' ), 'Vimeo: a player link with its hash' );
		$this->assert_same( null, EmbedVideoBuilder::parse( 'https://vimeo.com/channels/staffpicks' ), 'A Vimeo page without a video gives nothing' );
	}

	/**
	 * Video files give their URL.
	 *
	 * @return void
	 */
	public function test_file_links(): void {
		$this->assert_same( array( 'type' => 'file', 'id' => 'https://example.org/wp-content/uploads/demo.mp4' ), EmbedVideoBuilder::parse( 'https://example.org/wp-content/uploads/demo.mp4' ), 'A video file' );
		$this->assert_same( 'file', EmbedVideoBuilder::parse( 'http://example.org/clip.WEBM?v=2' )['type'] ?? null, 'Extensions are matched in any case, with a query' );
		$this->assert_same( null, EmbedVideoBuilder::parse( 'https://example.org/photo.jpg' ), 'An image is not a video' );
	}

	/**
	 * Unknown, relative and unsafe links give nothing.
	 *
	 * @return void
	 */
	public function test_unknown_and_unsafe_links(): void {
		foreach ( array( '', 'not a link', '/clip.mp4', 'javascript:alert(1)//x.mp4', 'ftp://example.org/clip.mp4', 'https://example.org/page' ) as $link ) {
			$this->assert_same( null, EmbedVideoBuilder::parse( $link ), 'Nothing for "' . $link . '"' );
		}
	}

	/**
	 * The facade carries the provider, the ID and a labelled play button.
	 *
	 * @return void
	 */
	public function test_render(): void {
		$this->assert_same(
			'<div class="gslider-embed-video gslider-product-carousel-video" data-embed-type="youtube" data-embed-id="dQw4w9WgXcQ"><button type="button" class="gslider-embed-video-play" aria-label="Play video: Hoodie &amp; &quot;Cap&quot;"></button></div>',
			EmbedVideoBuilder::render( array( 'type' => 'youtube', 'id' => 'dQw4w9WgXcQ' ), 'Play video: Hoodie & "Cap"', 'gslider-product-carousel-video' ),
			'The facade box and its labelled play button, escaped'
		);
		$this->assert_same(
			'<div class="gslider-embed-video" data-embed-type="vimeo" data-embed-id="1/ab"><img class="gslider-embed-video-poster" src="p.jpg" alt="" /><button type="button" class="gslider-embed-video-play" aria-label="Play"></button></div>',
			EmbedVideoBuilder::render( array( 'type' => 'vimeo', 'id' => '1/ab' ), 'Play', '', '<img class="gslider-embed-video-poster" src="p.jpg" alt="" />' ),
			'An optional poster comes first, as in the Image Slider'
		);
		$this->assert_same( '', EmbedVideoBuilder::render( array( 'type' => 'flash', 'id' => 'x' ), 'Play' ), 'An unknown provider prints nothing' );
		$this->assert_same( '', EmbedVideoBuilder::render( array( 'type' => 'youtube', 'id' => '' ), 'Play' ), 'A missing ID prints nothing' );
	}
}

( new EmbedVideoBuilderTest() )->run_all_tests();
