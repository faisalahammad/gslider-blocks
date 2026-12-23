<?php
/**
 * Unit tests for GSlider\Carousel\CarouselEffect.
 *
 * Verifies the effect, one-per-view, thumbnail strip and direction rules for
 * a block without a layout of its own and for the `paged` and `stage`
 * layouts, across PHP 7.4 through 8.5.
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

if ( ! function_exists( 'sanitize_key' ) ) {
	/**
	 * Stub for WordPress sanitize_key().
	 *
	 * @param string $key Raw key.
	 * @return string Lowercase key.
	 */
	function sanitize_key( $key ) {
		return preg_replace( '/[^a-z0-9_\-]/', '', strtolower( (string) $key ) );
	}
}

require_once ABSPATH . 'includes/Carousel/CarouselEffect.php';

use GSlider\Carousel\CarouselEffect;

/**
 * Test class for GSlider\Carousel\CarouselEffect.
 *
 * @package GSlider\Tests\Carousel
 */
class CarouselEffectTest {

	/**
	 * One column on every device.
	 *
	 * @var array
	 */
	private const ONE = array(
		'carouselPerColumn' => array(
			'Desktop' => 1,
			'Tablet'  => 1,
			'Mobile'  => 1,
		),
	);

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
		$this->test_resolve_effect();
		$this->test_shows_one_per_view();
		$this->test_shows_thumb_strip();
		$this->test_resolve_direction();
		echo "ALL CarouselEffect TESTS PASSED\n";
	}

	/**
	 * The effect falls back to slide where several slides show.
	 *
	 * @return void
	 */
	public function test_resolve_effect(): void {
		$this->assert_same( 'slide', CarouselEffect::resolve_effect( array() ), 'A missing effect is slide' );
		$this->assert_same( 'slide', CarouselEffect::resolve_effect( array( 'carouselEffect' => 'creative' ) ), 'An unknown effect is slide' );
		$this->assert_same( 'slide', CarouselEffect::resolve_effect( array( 'carouselEffect' => array( 'fade' ) ) ), 'A malformed effect is slide' );
		$this->assert_same( 'coverflow', CarouselEffect::resolve_effect( array( 'carouselEffect' => 'coverflow' ) ), 'Coverflow runs with several columns' );
		foreach ( array( 'fade', 'cube', 'flip', 'cards' ) as $effect ) {
			$set = array( 'carouselEffect' => $effect );
			$this->assert_same( 'slide', CarouselEffect::resolve_effect( $set ), "{$effect} is slide with several columns" );
			$this->assert_same( $effect, CarouselEffect::resolve_effect( $set + self::ONE ), "{$effect} is kept with one column" );
			$this->assert_same( $effect, CarouselEffect::resolve_effect( $set, array( 'stage' => true ) ), "{$effect} is kept on a stage" );
			$this->assert_same( $effect, CarouselEffect::resolve_effect( $set + array( 'carouselMode' => 'marquee' ), array( 'paged' => true ) ), "{$effect} is kept in a paged layout, in any mode" );
		}
	}

	/**
	 * One slide per view: paged always, stage and one column in the standard carousel.
	 *
	 * @return void
	 */
	public function test_shows_one_per_view(): void {
		$this->assert_same( false, CarouselEffect::shows_one_per_view( array() ), 'The default columns show several slides' );
		$this->assert_same( true, CarouselEffect::shows_one_per_view( self::ONE ), 'One column on every device shows one slide' );
		$this->assert_same( false, CarouselEffect::shows_one_per_view( array( 'carouselPerColumn' => array( 'Desktop' => 1 ) ) ), 'A missing device keeps its default: two on tablets' );
		$this->assert_same( true, CarouselEffect::shows_one_per_view( array( 'carouselPerColumn' => array( 'Desktop' => '1', 'Tablet' => 1 ) ) ), 'Mobile defaults to one column, numbers may be strings' );
		$this->assert_same( false, CarouselEffect::shows_one_per_view( self::ONE + array( 'carouselMode' => 'marquee' ) ), 'A marquee never shows one slide' );
		$this->assert_same( false, CarouselEffect::shows_one_per_view( self::ONE + array( 'carouselMode' => 'mobile-only' ) ), 'The desktop grid never shows one slide' );
		$this->assert_same( false, CarouselEffect::shows_one_per_view( self::ONE + array( 'enableSpotlight' => true ) ), 'Spotlight shows its neighbours' );
		$this->assert_same( true, CarouselEffect::shows_one_per_view( array(), array( 'stage' => true ) ), 'A stage shows one slide' );
		$this->assert_same( false, CarouselEffect::shows_one_per_view( array( 'enableSpotlight' => true ), array( 'stage' => true ) ), 'A stage with spotlight does not' );
		$this->assert_same( true, CarouselEffect::shows_one_per_view( array( 'enableSpotlight' => true, 'carouselMode' => 'marquee' ), array( 'paged' => true ) ), 'A paged layout always shows one page' );
	}

	/**
	 * The thumbnail strip needs the standard carousel and no layout shape.
	 *
	 * @return void
	 */
	public function test_shows_thumb_strip(): void {
		$on = array( 'showThumbsNav' => true );
		$this->assert_same( false, CarouselEffect::shows_thumb_strip( array() ), 'The strip is off by default' );
		$this->assert_same( true, CarouselEffect::shows_thumb_strip( $on ), 'The strip shows in the standard carousel' );
		$this->assert_same( false, CarouselEffect::shows_thumb_strip( $on + array( 'carouselMode' => 'marquee' ) ), 'A marquee has no strip' );
		$this->assert_same( false, CarouselEffect::shows_thumb_strip( $on + array( 'carouselMode' => 'mobile-only' ) ), 'The desktop grid has no strip' );
		$this->assert_same( false, CarouselEffect::shows_thumb_strip( $on, array( 'stage' => true ) ), 'A stage has no strip' );
		$this->assert_same( false, CarouselEffect::shows_thumb_strip( $on, array( 'paged' => true ) ), 'A paged layout has no strip' );
	}

	/**
	 * Vertical needs the standard carousel, no spotlight, no layout shape and a flat effect.
	 *
	 * @return void
	 */
	public function test_resolve_direction(): void {
		$vertical = array( 'carouselDirection' => 'vertical' );
		$this->assert_same( 'horizontal', CarouselEffect::resolve_direction( array() ), 'A missing direction is horizontal' );
		$this->assert_same( 'horizontal', CarouselEffect::resolve_direction( array( 'carouselDirection' => 'diagonal' ) ), 'An unknown direction is horizontal' );
		$this->assert_same( 'vertical', CarouselEffect::resolve_direction( $vertical ), 'Vertical is kept in the standard carousel' );
		$this->assert_same( 'vertical', CarouselEffect::resolve_direction( $vertical + self::ONE + array( 'carouselEffect' => 'fade' ) ), 'Fade runs vertically' );
		$this->assert_same( 'vertical', CarouselEffect::resolve_direction( $vertical + array( 'carouselEffect' => 'cube' ) ), 'A 3D effect that fell back to slide runs vertically' );
		foreach ( array( 'coverflow', 'cube', 'flip', 'cards' ) as $effect ) {
			$this->assert_same( 'horizontal', CarouselEffect::resolve_direction( $vertical + self::ONE + array( 'carouselEffect' => $effect ) ), "{$effect} stays horizontal" );
		}
		$this->assert_same( 'horizontal', CarouselEffect::resolve_direction( $vertical + array( 'carouselMode' => 'marquee' ) ), 'A marquee stays horizontal' );
		$this->assert_same( 'horizontal', CarouselEffect::resolve_direction( $vertical + array( 'enableSpotlight' => true ) ), 'Spotlight stays horizontal' );
		$this->assert_same( 'horizontal', CarouselEffect::resolve_direction( $vertical, array( 'stage' => true ) ), 'A stage stays horizontal' );
		$this->assert_same( 'horizontal', CarouselEffect::resolve_direction( $vertical, array( 'paged' => true ) ), 'A paged layout stays horizontal' );
	}
}

try {
	( new CarouselEffectTest() )->run_all_tests();
	exit( 0 );
} catch ( \Throwable $e ) {
	fwrite( STDERR, 'FAIL: Uncaught exception: ' . $e->getMessage() . "\n" );
	exit( 1 );
}
