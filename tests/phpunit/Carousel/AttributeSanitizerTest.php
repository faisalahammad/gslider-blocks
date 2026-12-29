<?php
/**
 * Unit tests for GSlider\Carousel\AttributeSanitizer.
 *
 * Verifies responsive integer and float maps, clamped responsive integers,
 * breakpoint toggles, custom class lists, colour values and wrapper tags
 * across PHP 7.4 through 8.5.
 *
 * @package GSlider\Tests\Carousel
 */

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
	 * @param string $fallback  Fallback.
	 * @return string Sanitized class.
	 */
	function sanitize_html_class( $classname, $fallback = '' ) {
		$sanitized = preg_replace( '|%[a-fA-F0-9][a-fA-F0-9]|', '', (string) $classname );
		$sanitized = preg_replace( '/[^A-Za-z0-9_-]/', '', $sanitized );
		return '' === $sanitized && $fallback ? sanitize_html_class( $fallback ) : $sanitized;
	}
}

require_once ABSPATH . 'includes/Carousel/AttributeSanitizer.php';

use GSlider\Carousel\AttributeSanitizer;

/**
 * Test class for GSlider\Carousel\AttributeSanitizer.
 *
 * @package GSlider\Tests\Carousel
 */
class AttributeSanitizerTest {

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
	 * Runs all unit test cases for AttributeSanitizer.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		fwrite( STDOUT, "=== GSlider Carousel AttributeSanitizer Unit Tests ===\n\n" );
		$this->test_get_responsive_int_reads_maps_scalars_and_defaults();
		$this->test_get_clamped_responsive_int_clamps_each_device();
		$this->test_get_responsive_float_reads_maps_scalars_and_defaults();
		$this->test_is_any_breakpoint_enabled_needs_one_device();
		$this->test_keep_a_way_to_move_leaves_no_device_without_controls();
		$this->test_sanitize_global_classes_drops_unsafe_names();
		$this->test_sanitize_color_value_accepts_css_colours_only();
		$this->test_validate_html_tag_uses_the_allowlist();
		fwrite( STDOUT, "\nAll AttributeSanitizer unit tests passed successfully!\n" );
	}

	/**
	 * A missing value keeps the defaults, a map fills missing devices, a scalar applies to all.
	 *
	 * @return void
	 */
	public function test_get_responsive_int_reads_maps_scalars_and_defaults(): void {
		$defaults = array(
			'Desktop' => 3,
			'Tablet'  => 2,
			'Mobile'  => 1,
		);

		$this->assert_same( $defaults, AttributeSanitizer::get_responsive_int( null, $defaults ), 'A missing value returns the defaults' );
		$this->assert_same(
			array(
				'Desktop' => 5,
				'Tablet'  => 2,
				'Mobile'  => 4,
			),
			AttributeSanitizer::get_responsive_int(
				array(
					'Desktop' => '5',
					'Mobile'  => 4.7,
				),
				$defaults
			),
			'A map is cast to integers and a missing device takes its default'
		);
		$this->assert_same(
			array(
				'Desktop' => 7,
				'Tablet'  => 7,
				'Mobile'  => 7,
			),
			AttributeSanitizer::get_responsive_int( '7', $defaults ),
			'A scalar applies to every device'
		);
	}

	/**
	 * Each device is read as a number, falls back when invalid, and is clamped.
	 *
	 * @return void
	 */
	public function test_get_clamped_responsive_int_clamps_each_device(): void {
		$this->assert_same(
			array(
				'Desktop' => 60,
				'Tablet'  => 60,
				'Mobile'  => 60,
			),
			AttributeSanitizer::get_clamped_responsive_int( null, 60, 10, 400 ),
			'A missing value gives the fallback on every device'
		);
		$this->assert_same(
			array(
				'Desktop' => 400,
				'Tablet'  => 10,
				'Mobile'  => 60,
			),
			AttributeSanitizer::get_clamped_responsive_int(
				array(
					'Desktop' => 9999,
					'Tablet'  => -5,
					'Mobile'  => 'fast',
				),
				60,
				10,
				400
			),
			'Values above and below the range are clamped and a non-numeric value falls back'
		);
		$this->assert_same(
			array(
				'Desktop' => 5000,
				'Tablet'  => 5000,
				'Mobile'  => 5000,
			),
			AttributeSanitizer::get_clamped_responsive_int( 1, 9000, 1000, 5000 ),
			'A scalar is not a map, so the fallback is used and clamped to the maximum'
		);
	}

	/**
	 * Floats follow the same rules as integers.
	 *
	 * @return void
	 */
	public function test_get_responsive_float_reads_maps_scalars_and_defaults(): void {
		$defaults = array(
			'Desktop' => 1.02,
			'Tablet'  => 1.02,
			'Mobile'  => 1.02,
		);

		$this->assert_same( $defaults, AttributeSanitizer::get_responsive_float( null, $defaults ), 'A missing value returns the defaults' );
		$this->assert_same(
			array(
				'Desktop' => 1.5,
				'Tablet'  => 1.02,
				'Mobile'  => 2.0,
			),
			AttributeSanitizer::get_responsive_float(
				array(
					'Desktop' => '1.5',
					'Mobile'  => 2,
				),
				$defaults
			),
			'A map is cast to floats and a missing device takes its default'
		);
		$this->assert_same(
			array(
				'Desktop' => 1.1,
				'Tablet'  => 1.1,
				'Mobile'  => 1.1,
			),
			AttributeSanitizer::get_responsive_float( 1.1, $defaults ),
			'A scalar applies to every device'
		);
	}

	/**
	 * A toggle map is on when one device is on; anything else is off.
	 *
	 * @return void
	 */
	public function test_is_any_breakpoint_enabled_needs_one_device(): void {
		$this->assert_same( false, AttributeSanitizer::is_any_breakpoint_enabled( null ), 'A missing toggle is off' );
		$this->assert_same( false, AttributeSanitizer::is_any_breakpoint_enabled( true ), 'A scalar toggle is not a map and is off' );
		$this->assert_same(
			false,
			AttributeSanitizer::is_any_breakpoint_enabled(
				array(
					'Desktop' => false,
					'Tablet'  => 0,
					'Mobile'  => '',
				)
			),
			'A map with every device off is off'
		);
		$this->assert_same( true, AttributeSanitizer::is_any_breakpoint_enabled( array( 'Mobile' => true ) ), 'One device on is enough' );
	}

	/**
	 * The pagination stays where a device would have neither, unless every device has neither.
	 *
	 * @return void
	 */
	public function test_keep_a_way_to_move_leaves_no_device_without_controls(): void {
		$map = static function ( bool $desktop, bool $tablet, bool $mobile ): array {
			return array(
				'Desktop' => $desktop,
				'Tablet'  => $tablet,
				'Mobile'  => $mobile,
			);
		};
		$this->assert_same( $map( false, false, true ), AttributeSanitizer::keep_a_way_to_move( $map( true, true, false ), $map( false, false, false ) ), 'keep_a_way_to_move: the phone has no arrows and keeps the pagination' );
		$this->assert_same( $map( true, true, false ), AttributeSanitizer::keep_a_way_to_move( $map( false, false, true ), $map( true, false, false ) ), 'keep_a_way_to_move: a device with arrows can do without' );
		$this->assert_same( $map( false, false, false ), AttributeSanitizer::keep_a_way_to_move( $map( false, false, false ), $map( false, false, false ) ), 'keep_a_way_to_move: off everywhere stays off' );
		$this->assert_same( $map( true, false, true ), AttributeSanitizer::keep_a_way_to_move( array( 'Tablet' => true ), array( 'Desktop' => true ) ), 'keep_a_way_to_move: a missing device counts as off' );
	}

	/**
	 * Custom classes are split on whitespace, sanitized and joined with single spaces.
	 *
	 * @return void
	 */
	public function test_sanitize_global_classes_drops_unsafe_names(): void {
		$this->assert_same( '', AttributeSanitizer::sanitize_global_classes( array( 'one' ) ), 'A non-string value gives no classes' );
		$this->assert_same( '', AttributeSanitizer::sanitize_global_classes( '   ' ), 'A blank value gives no classes' );
		$this->assert_same(
			'one two alertxss three',
			AttributeSanitizer::sanitize_global_classes( "  one\ttwo  \"><alert(xss) three\n" ),
			'Whitespace is collapsed and unsafe characters are removed'
		);
	}

	/**
	 * Hex, rgb(a), hsl(a) and custom properties pass; anything else falls back.
	 *
	 * @return void
	 */
	public function test_sanitize_color_value_accepts_css_colours_only(): void {
		$this->assert_same( '#abc', AttributeSanitizer::sanitize_color_value( ' #abc ', '#000' ), 'A short hex colour is trimmed and kept' );
		$this->assert_same( '#A1B2C3', AttributeSanitizer::sanitize_color_value( '#A1B2C3', '#000' ), 'A long hex colour is kept' );
		$this->assert_same( 'rgba(0, 0, 0, 0.5)', AttributeSanitizer::sanitize_color_value( 'rgba(0, 0, 0, 0.5)', '#000' ), 'An rgba colour is kept' );
		$this->assert_same( 'hsl(210deg, 50%, 40%)', AttributeSanitizer::sanitize_color_value( 'hsl(210deg, 50%, 40%)', '#000' ), 'An hsl colour is kept' );
		$this->assert_same( 'var(--wp--preset--color--primary)', AttributeSanitizer::sanitize_color_value( 'var(--wp--preset--color--primary)', '#000' ), 'A custom property is kept' );
		$this->assert_same( '#007cba', AttributeSanitizer::sanitize_color_value( 'red;background:url(x)', '#007cba' ), 'An injected declaration falls back' );
		$this->assert_same( '#007cba', AttributeSanitizer::sanitize_color_value( '#ggg', '#007cba' ), 'An invalid hex colour falls back' );
		$this->assert_same( '#007cba', AttributeSanitizer::sanitize_color_value( null, '#007cba' ), 'A missing colour falls back' );
	}

	/**
	 * Only heading, paragraph, div and span tags are accepted, in lower case.
	 *
	 * @return void
	 */
	public function test_validate_html_tag_uses_the_allowlist(): void {
		$this->assert_same( 'h2', AttributeSanitizer::validate_html_tag( 'H2', 'h3' ), 'An allowed tag is lower-cased' );
		$this->assert_same( 'span', AttributeSanitizer::validate_html_tag( 'span', 'p' ), 'span is allowed' );
		$this->assert_same( 'h3', AttributeSanitizer::validate_html_tag( 'script', 'h3' ), 'script falls back' );
		$this->assert_same( 'p', AttributeSanitizer::validate_html_tag( 'a', 'p' ), 'A link tag falls back' );
		$this->assert_same( 'p', AttributeSanitizer::validate_html_tag( array( 'h1' ), 'p' ), 'A non-string value falls back' );
	}
}

try {
	( new AttributeSanitizerTest() )->run_all_tests();
	exit( 0 );
} catch ( \Throwable $e ) {
	fwrite( STDERR, 'FAIL: Uncaught exception: ' . $e->getMessage() . "\n" );
	exit( 1 );
}
