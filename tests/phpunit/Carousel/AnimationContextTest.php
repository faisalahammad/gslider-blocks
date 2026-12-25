<?php
/**
 * Unit tests for GSlider\Carousel\AnimationContext.
 *
 * Verifies that:
 * 1. No animation is on by default, with Post Carousel's defaults for the timings.
 * 2. Entrance, stagger, hover and tilt settings are read, and unknown hover animations and easings fall back.
 * 3. Cards name the entrance animation without starting it, and get the tilt class.
 *
 * @package GSlider\Tests\Carousel
 */

if ( ! function_exists( 'sanitize_html_class' ) ) {
	/**
	 * Stub for WordPress sanitize_html_class().
	 *
	 * @param string $classname Class name.
	 * @return string
	 */
	function sanitize_html_class( $classname ) {
		return preg_replace( '|%[a-fA-F0-9][a-fA-F0-9]|', '', preg_replace( '/[^A-Za-z0-9_-]/', '', (string) $classname ) );
	}
}

require_once dirname( __DIR__ ) . '/bootstrap.php';
require_once ABSPATH . 'includes/Carousel/AttributeSanitizer.php';
require_once ABSPATH . 'includes/Carousel/AnimationContext.php';

use GSlider\Carousel\AnimationContext;

/**
 * Test class for GSlider\Carousel\AnimationContext.
 */
class AnimationContextTest {

	/**
	 * Assert two values are identical.
	 *
	 * @param mixed  $expected Expected value.
	 * @param mixed  $actual   Actual value.
	 * @param string $message  Message.
	 * @return void
	 */
	private function assert_same( $expected, $actual, string $message ): void {
		if ( $expected !== $actual ) {
			fwrite( STDERR, "FAIL: {$message} (Expected: " . var_export( $expected, true ) . ', Got: ' . var_export( $actual, true ) . ")\n" );
			exit( 1 );
		}
		fwrite( STDOUT, "OK: {$message}\n" );
	}

	/**
	 * Runs every test.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		$defaults = AnimationContext::build( array() );
		$this->assert_same( 'none', $defaults['card_entrance_animation'], 'No entrance animation by default' );
		$this->assert_same( false, $defaults['has_entrance_animation'], 'No entrance by default' );
		$this->assert_same( 'none', $defaults['card_hover_animation'], 'No hover animation by default' );
		$this->assert_same( false, $defaults['enable_tilt'], 'No tilt by default' );
		$this->assert_same( false, $defaults['enable_stagger'], 'No stagger by default' );
		$this->assert_same( array( 'Desktop' => 600, 'Tablet' => 600, 'Mobile' => 600 ), $defaults['animation_duration'], 'Post Carousel\'s duration default' );
		$this->assert_same( 'ease-out', $defaults['animation_easing'], 'Post Carousel\'s easing default' );
		$this->assert_same( array(), AnimationContext::card_classes( $defaults ), 'No card classes by default' );

		$context = AnimationContext::build(
			array(
				'cardEntranceAnimation'         => 'zoomIn',
				'cardEntranceAnimationDuration' => array( 'Desktop' => '900', 'Tablet' => '700', 'Mobile' => '500' ),
				'cardEntranceAnimationEasing'   => 'linear',
				'enableStaggerAnimation'        => true,
				'cardStaggerDelay'              => array( 'Desktop' => '150' ),
				'cardHoverAnimation'            => 'lift-zoom',
				'enableCardTilt'                => true,
			)
		);
		$this->assert_same( array( 'zoomIn', true, 900, 'linear', true, 'lift-zoom', true ), array( $context['card_entrance_animation'], $context['has_entrance_animation'], $context['animation_duration']['Desktop'], $context['animation_easing'], $context['enable_stagger'], $context['card_hover_animation'], $context['enable_tilt'] ), 'The settings are read' );
		$this->assert_same( array( 'gslider-has-entrance-anim', 'gslider-entrance-zoomIn', 'gslider-has-tilt' ), AnimationContext::card_classes( $context ), 'Cards name the entrance (started by the script) and get the tilt class' );

		$odd = AnimationContext::build(
			array(
				'cardEntranceAnimation'       => 'fade" onload="x',
				'cardHoverAnimation'          => 'spin',
				'cardEntranceAnimationEasing' => 'steps(2)',
			)
		);
		$this->assert_same( 'fadeonloadx', $odd['card_entrance_animation'], 'The entrance name is a safe class' );
		$this->assert_same( array( 'none', 'ease-out' ), array( $odd['card_hover_animation'], $odd['animation_easing'] ), 'Unknown hover animations and easings fall back' );
	}
}

( new AnimationContextTest() )->run_all_tests();
