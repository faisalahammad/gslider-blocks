<?php
/**
 * Unit tests for GSlider\Carousel\LightboxLabels.
 *
 * Verifies the label names and texts against the lightbox library, and the
 * attribute on the slider's wrapper, across PHP 7.4 through 8.5.
 *
 * @package GSlider\Tests\Carousel
 */

if ( ! function_exists( '__' ) ) {
	/**
	 * Stub for WordPress __() that a test can give translations.
	 *
	 * @param string $text   Text.
	 * @param string $domain Text domain.
	 * @return string Translation.
	 */
	function __( $text, $domain = 'default' ) {
		return 'gslider-blocks' === $domain && isset( $GLOBALS['gslider_test_translations'][ $text ] ) ? $GLOBALS['gslider_test_translations'][ $text ] : $text;
	}
}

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

if ( ! function_exists( 'wp_json_encode' ) ) {
	/**
	 * Stub for WordPress wp_json_encode().
	 *
	 * @param mixed $data Data to encode.
	 * @return string|false JSON.
	 */
	function wp_json_encode( $data ) {
		return json_encode( $data );
	}
}

require_once ABSPATH . 'includes/Carousel/LightboxLabels.php';

use GSlider\Carousel\LightboxLabels;

/**
 * Test class for GSlider\Carousel\LightboxLabels.
 *
 * @package GSlider\Tests\Carousel
 */
class LightboxLabelsTest {

	/**
	 * The labels of version 1. A label that the library gets later is added
	 * here and to the class when a block offers its feature.
	 *
	 * @var string[]
	 */
	const NAMES = array(
		'dialog',
		'close',
		'previous',
		'next',
		'loading',
		'error',
		'retry',
		'toolbar',
		'playVideo',
		'playVideoNamed',
		'embedPlayer',
		'embedNotice',
		'counter',
		'imagePosition',
		'videoPosition',
		'itemPosition',
		'positionWithText',
		'caption',
		'thumbnails',
		'zoomIn',
		'zoomOut',
		'zoomReset',
		'zoomLevel',
		'panUp',
		'panDown',
		'panLeft',
		'panRight',
		'playSlideshow',
		'pauseSlideshow',
		'slideshowStarted',
		'slideshowPaused',
		'showThumbnails',
		'hideThumbnails',
		'enterFullscreen',
		'exitFullscreen',
	);

	/**
	 * The longest label the library takes: a longer one falls back to English.
	 *
	 * @var int
	 */
	const MAX_LENGTH = 300;

	/**
	 * Assert strict equality.
	 *
	 * @param mixed  $expected Expected value.
	 * @param mixed  $actual   Actual value.
	 * @param string $message  Description.
	 * @return void
	 */
	private function assert_same( $expected, $actual, string $message ): void {
		if ( $expected !== $actual ) {
			fwrite( STDERR, "FAIL: {$message}\n  Expected: " . var_export( $expected, true ) . "\n  Actual: " . var_export( $actual, true ) . "\n" );
			exit( 1 );
		}
		echo "PASS: {$message}\n";
	}

	/**
	 * Run all tests.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		$this->test_names();
		$this->test_texts();
		$this->test_library();
		$this->test_attach();
		$this->test_attach_without_wrapper();
		$this->test_escaping();
	}

	/**
	 * The English texts of the library, read from its source.
	 *
	 * @return array<string, string>
	 */
	private function library_labels(): array {
		$source = file_get_contents( ABSPATH . 'packages/zenlightbox/src/core/labels.ts' );
		$start  = strpos( $source, '= {', strpos( $source, 'export const DEFAULT_LABELS' ) );
		$table  = substr( $source, $start, strpos( $source, "\n};", $start ) - $start );
		preg_match_all( "/^\t(\w+): '([^'\\\\]*)',$/m", $table, $matches );

		// Every line of the table is read, or the test would miss a label.
		$this->assert_same( substr_count( $table, "\n\t" ), count( $matches[0] ), 'The label table of the library is read whole.' );

		return array_combine( $matches[1], $matches[2] );
	}

	/**
	 * Test the names.
	 *
	 * @return void
	 */
	private function test_names(): void {
		$this->assert_same( self::NAMES, array_keys( LightboxLabels::labels() ), 'The labels are those of version 1.' );
	}

	/**
	 * Test that the library takes each text.
	 *
	 * @return void
	 */
	private function test_texts(): void {
		$refused = array_filter(
			LightboxLabels::labels(),
			static function ( $text ) {
				return ! is_string( $text ) || '' === trim( $text ) || strlen( $text ) > self::MAX_LENGTH;
			}
		);
		$this->assert_same( array(), $refused, 'Every label is a text the library takes.' );
	}

	/**
	 * Test the names and English texts against the library. It may hold more.
	 *
	 * @return void
	 */
	private function test_library(): void {
		$this->assert_same(
			LightboxLabels::labels(),
			array_replace(
				LightboxLabels::labels(),
				array_intersect_key( $this->library_labels(), LightboxLabels::labels() )
			),
			'Every text is the one of the library, placeholders included.'
		);
		$this->assert_same(
			array(),
			array_diff( self::NAMES, array_keys( $this->library_labels() ) ),
			'The library knows every label.'
		);
	}

	/**
	 * Reads the attribute back as a browser does.
	 *
	 * @param string $html Markup.
	 * @return mixed Decoded value of each attribute found.
	 */
	private function read_attributes( string $html ) {
		preg_match_all( '/ ' . LightboxLabels::ATTRIBUTE . '="([^"]*)"/', $html, $matches );
		return array_map(
			static function ( $value ) {
				return json_decode( html_entity_decode( $value, ENT_QUOTES | ENT_HTML5, 'UTF-8' ), true );
			},
			$matches[1]
		);
	}

	/**
	 * Test where the attribute lands.
	 *
	 * @return void
	 */
	private function test_attach(): void {
		$html = "<!-- x --><div class=\"slider-wrapper-other\">\n<section class='a\tslider-wrapper  b' id=one data-x='1'>é &amp; <b>x</b></section><div class=\"slider-wrapper\"></div></div>";
		$out  = LightboxLabels::attach( $html, 'slider-wrapper' );

		$this->assert_same( array( LightboxLabels::labels() ), $this->read_attributes( $out ), 'One element gets all labels.' );
		$this->assert_same( 1, preg_match( '/<section [^>]*' . LightboxLabels::ATTRIBUTE . '=/', $out ), 'It is the first with the class.' );
		$this->assert_same( $html, preg_replace( '/ ' . LightboxLabels::ATTRIBUTE . '="[^"]*"/', '', $out ), 'The rest of the markup is the same.' );
		$this->assert_same( $out, LightboxLabels::attach( $out, 'slider-wrapper' ), 'A second call doubles nothing.' );

		$old = '<div ' . LightboxLabels::ATTRIBUTE . '="old" class="slider-wrapper"></div>';
		$this->assert_same( array( LightboxLabels::labels() ), $this->read_attributes( LightboxLabels::attach( $old, 'slider-wrapper' ) ), 'An attribute that is there is replaced.' );
	}

	/**
	 * Test markup without the wrapper.
	 *
	 * @return void
	 */
	private function test_attach_without_wrapper(): void {
		foreach ( array( '', 'text', '<div>', '<div class></div>', '<div class="slider-wrapper-2">a</div>' ) as $html ) {
			$this->assert_same( $html, LightboxLabels::attach( $html, 'slider-wrapper' ), "Unchanged: '{$html}'." );
		}
	}

	/**
	 * Test that a translation cannot leave the attribute, and is escaped once.
	 *
	 * @return void
	 */
	private function test_escaping(): void {
		$GLOBALS['gslider_test_translations'] = array( 'Close' => '"><script>\'বন্ধ\' &amp; & \\' );

		$out = LightboxLabels::attach( '<div class="slider-wrapper"></div>', 'slider-wrapper' );
		$this->assert_same( 0, preg_match( '/<script/i', $out ), 'A translation writes no markup.' );
		$this->assert_same( '"><script>\'বন্ধ\' &amp; & \\', $this->read_attributes( $out )[0]['close'], 'The translation comes back as it was.' );

		unset( $GLOBALS['gslider_test_translations'] );
	}
}

try {
	( new LightboxLabelsTest() )->run_all_tests();
	exit( 0 );
} catch ( \Throwable $e ) {
	fwrite( STDERR, 'FAIL: Uncaught exception: ' . $e->getMessage() . "\n" );
	exit( 1 );
}
