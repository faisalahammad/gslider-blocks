<?php
/**
 * Unit tests for GSlider\Carousel\WrapperBuilder.
 *
 * Verifies the wrapper class argument, the class order, the lead and layout
 * classes, the state classes, the data attributes and the HTML ID across
 * PHP 7.4 through 8.5.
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

if ( ! function_exists( 'get_block_wrapper_attributes' ) ) {
	/**
	 * Stub for WordPress get_block_wrapper_attributes() that keeps the attribute order.
	 *
	 * @param array $extra_attributes Wrapper attributes.
	 * @return string Attribute string.
	 */
	function get_block_wrapper_attributes( $extra_attributes = array() ) {
		$attrs = array();
		foreach ( $extra_attributes as $key => $value ) {
			$attrs[] = $key . '="' . esc_attr( (string) $value ) . '"';
		}
		return implode( ' ', $attrs );
	}
}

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

require_once ABSPATH . 'includes/Carousel/WrapperBuilder.php';

use GSlider\Carousel\WrapperBuilder;

/**
 * Test class for GSlider\Carousel\WrapperBuilder.
 *
 * @package GSlider\Tests\Carousel
 */
class WrapperBuilderTest {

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
	 * Builds the wrapper attributes with a wrapper class, as a block does.
	 *
	 * @param array    $context         Rendering context.
	 * @param array    $swiper_settings Swiper settings.
	 * @param string   $wrapper_class   Class that names the wrapper.
	 * @param string[] $lead_classes    Classes after the block ID.
	 * @param string[] $layout_classes  Classes after the thumbnail strip states.
	 * @return string Wrapper attribute string.
	 */
	private function build( array $context, array $swiper_settings, string $wrapper_class = 'gslider-post-carousel-wrapper', array $lead_classes = array(), array $layout_classes = array() ): string {
		return WrapperBuilder::build( $context, $swiper_settings, $wrapper_class, $lead_classes, $layout_classes );
	}

	/**
	 * Builds a rendering context with the keys the builder reads.
	 *
	 * @param array $overrides Context values to change.
	 * @return array Rendering context.
	 */
	private function context( array $overrides = array() ): array {
		return array_merge(
			array(
				'block_id'               => 'gslider-test1234',
				'global_id'              => '',
				'global_class'           => '',
				'carousel_mode'          => 'carousel',
				'carousel_direction'     => 'horizontal',
				'navigation'             => array(
					'position_type'  => 'outside',
					'arrow_position' => 'center',
				),
				'show_autoplay_progress' => false,
				'show_thumb_strip'       => false,
				'thumb_strip_size'       => 'small',
				'enable_spotlight'       => false,
				'card_hover_animation'   => 'none',
				'any_pagination_enabled' => false,
				'equal_height'           => false,
				'has_entrance_animation' => false,
				'enable_stagger'         => false,
				'enable_tilt'            => false,
			),
			$overrides
		);
	}

	/**
	 * Reads the class attribute from an attribute string.
	 *
	 * @param string $attributes Wrapper attribute string.
	 * @return string Class attribute value.
	 */
	private function class_of( string $attributes ): string {
		return preg_match( '/class="([^"]*)"/', $attributes, $match ) ? $match[1] : '';
	}

	/**
	 * Runs all unit test cases for WrapperBuilder.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		fwrite( STDOUT, "=== GSlider Carousel WrapperBuilder Unit Tests ===\n\n" );
		$this->test_build_default_wrapper_class_and_settings();
		$this->test_build_uses_the_wrapper_class_argument();
		$this->test_build_class_order_with_every_state();
		$this->test_classes_match_build();
		$this->test_build_marquee_hides_the_progress_class();
		$this->test_build_arrows_on_hover();
		$this->test_build_animation_stagger_and_tilt_data();
		$this->test_attributes_drops_empty_classes_and_adds_the_id_last();
		fwrite( STDOUT, "\nAll WrapperBuilder unit tests passed successfully!\n" );
	}

	/**
	 * Without a wrapper class the Post Carousel one is used, followed by the Swiper settings.
	 *
	 * @return void
	 */
	public function test_build_default_wrapper_class_and_settings(): void {
		$this->assert_same(
			'class="gslider-post-carousel-wrapper gslider-test1234 is-mode-carousel outside center" data-swiper-settings="{&quot;loop&quot;:true}"',
			$this->build( $this->context(), array( 'loop' => true ) ),
			'The default wrapper prints the Post Carousel class and the escaped settings'
		);
	}

	/**
	 * The wrapper class argument replaces only the first class.
	 *
	 * @return void
	 */
	public function test_build_uses_the_wrapper_class_argument(): void {
		$this->assert_same(
			'gslider-product-carousel-wrapper gslider-test1234 is-mode-carousel outside center',
			$this->class_of( $this->build( $this->context(), array(), 'gslider-product-carousel-wrapper' ) ),
			'The wrapper class passed in names the wrapper'
		);
	}

	/**
	 * classes() lists what build() prints, for the editor preview.
	 *
	 * @return void
	 */
	public function test_classes_match_build(): void {
		$context = $this->context(
			array(
				'global_class'           => 'extra one',
				'show_autoplay_progress' => true,
				'enable_spotlight'       => true,
				'any_pagination_enabled' => true,
				'equal_height'           => true,
			)
		);
		$this->assert_same(
			$this->class_of( $this->build( $context, array(), 'gslider-product-carousel-wrapper', array( 'woocommerce' ), array( 'has-card-link' ) ) ),
			implode( ' ', array_filter( WrapperBuilder::classes( $context, 'gslider-product-carousel-wrapper', array( 'woocommerce' ), array( 'has-card-link' ) ) ) ),
			'classes() gives the classes build() prints, in the same order'
		);
	}

	/**
	 * Every class goes in its documented place, the ID follows the settings.
	 *
	 * @return void
	 */
	public function test_build_class_order_with_every_state(): void {
		$html = $this->build(
			$this->context(
				array(
					'global_id'              => 'my-carousel',
					'global_class'           => 'extra one',
					'carousel_direction'     => 'vertical',
					'show_autoplay_progress' => true,
					'show_thumb_strip'       => true,
					'thumb_strip_size'       => 'fill',
					'enable_spotlight'       => true,
					'card_hover_animation'   => 'lift',
					'any_pagination_enabled' => true,
					'equal_height'           => true,
				)
			),
			array(),
			'gslider-post-carousel-wrapper',
			array( 'is-layout-hero', 'is-preset-hero-banner' ),
			array( 'hero-align-center' )
		);

		$this->assert_same(
			'gslider-post-carousel-wrapper gslider-test1234 is-layout-hero is-preset-hero-banner is-mode-carousel outside center extra one has-autoplay-progress is-direction-vertical has-thumb-strip is-thumbs-fill hero-align-center is-spotlight gslider-card-hover-lift has-pagination has-equal-height',
			$this->class_of( $html ),
			'Lead classes follow the block ID and layout classes follow the thumbnail strip states'
		);
		$this->assert_same(
			true,
			false !== strpos( $html, 'data-swiper-settings="[]" id="my-carousel"' ),
			'The HTML ID follows the Swiper settings'
		);
	}

	/**
	 * The marquee has no autoplay progress bar, so it gets no progress class.
	 *
	 * @return void
	 */
	public function test_build_marquee_hides_the_progress_class(): void {
		$this->assert_same(
			'gslider-post-carousel-wrapper gslider-test1234 is-mode-marquee outside center',
			$this->class_of(
				$this->build(
					$this->context(
						array(
							'carousel_mode'          => 'marquee',
							'show_autoplay_progress' => true,
						)
					),
					array()
				)
			),
			'The marquee has no progress class'
		);
	}

	/**
	 * Arrows on hover add a class only with the option on, the arrows enabled
	 * and a mode that has arrows.
	 *
	 * @return void
	 */
	public function test_build_arrows_on_hover(): void {
		$navigation = static function ( array $extra ) {
			return array( 'navigation' => array_merge( array( 'position_type' => 'outside', 'arrow_position' => 'center', 'enabled' => true ), $extra ) );
		};
		$this->assert_same(
			'gslider-post-carousel-wrapper gslider-test1234 is-mode-carousel outside center has-arrows-on-hover',
			$this->class_of( $this->build( $this->context( $navigation( array( 'visibility' => 'hover' ) ) ), array() ) ),
			'Arrows on hover add one class after the position classes'
		);
		$this->assert_same(
			'gslider-post-carousel-wrapper gslider-test1234 is-mode-carousel outside center',
			$this->class_of( $this->build( $this->context( $navigation( array( 'visibility' => 'always' ) ) ), array() ) ),
			'Always-visible arrows add nothing, so existing output is unchanged'
		);
		$this->assert_same(
			false,
			strpos( $this->class_of( $this->build( $this->context( $navigation( array( 'visibility' => 'hover', 'enabled' => false ) ) ), array() ) ), 'has-arrows-on-hover' ),
			'No class without arrows'
		);
		$this->assert_same(
			false,
			strpos( $this->class_of( $this->build( $this->context( array_merge( $navigation( array( 'visibility' => 'hover' ) ), array( 'carousel_mode' => 'marquee' ) ) ), array() ) ), 'has-arrows-on-hover' ),
			'No class in the marquee, which has no arrows'
		);
	}

	/**
	 * Entrance animation, stagger and tilt settings become data attributes, in that order.
	 *
	 * @return void
	 */
	public function test_build_animation_stagger_and_tilt_data(): void {
		$responsive = array(
			'Desktop' => 1,
			'Tablet'  => 2,
			'Mobile'  => 3,
		);
		$html       = $this->build(
			$this->context(
				array(
					'has_entrance_animation' => true,
					'animation_duration'     => $responsive,
					'animation_delay'        => $responsive,
					'animation_offset'       => $responsive,
					'animation_easing'       => 'ease-out',
					'enable_stagger'         => true,
					'stagger_delay'          => $responsive,
					'enable_tilt'            => true,
					'tilt_max_angle'         => $responsive,
					'tilt_perspective'       => $responsive,
					'tilt_scale'             => $responsive,
					'tilt_speed'             => $responsive,
				)
			),
			array()
		);

		preg_match_all( '/ (data-[a-z-]+)=/', $html, $names );
		$this->assert_same(
			array( 'data-swiper-settings', 'data-animation-settings', 'data-stagger-enabled', 'data-stagger-delay', 'data-tilt-max', 'data-tilt-perspective', 'data-tilt-scale', 'data-tilt-speed' ),
			$names[1],
			'Data attributes are printed in a fixed order'
		);

		$stagger_only = $this->build(
			$this->context(
				array(
					'enable_stagger' => true,
					'stagger_delay'  => $responsive,
				)
			),
			array()
		);
		$this->assert_same( false, strpos( $stagger_only, 'data-stagger' ), 'Stagger needs an entrance animation' );
	}

	/**
	 * The low-level builder drops empty classes, keeps data order and adds the ID last.
	 *
	 * @return void
	 */
	public function test_attributes_drops_empty_classes_and_adds_the_id_last(): void {
		$this->assert_same(
			'class="gslider-news-ticker-wrapper is-style-step" data-ticker-settings="{}" id="ticker"',
			WrapperBuilder::attributes( array( 'gslider-news-ticker-wrapper', '', 'is-style-step', '' ), array( 'data-ticker-settings' => '{}' ), 'ticker' ),
			'Empty classes are dropped and the ID comes last'
		);
		$this->assert_same(
			'class="one"',
			WrapperBuilder::attributes( array( 'one' ), array() ),
			'No ID is printed when none is given'
		);
	}
}

try {
	( new WrapperBuilderTest() )->run_all_tests();
	exit( 0 );
} catch ( \Throwable $e ) {
	fwrite( STDERR, 'FAIL: Uncaught exception: ' . $e->getMessage() . "\n" );
	exit( 1 );
}
