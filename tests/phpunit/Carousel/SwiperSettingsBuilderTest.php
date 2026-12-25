<?php
/**
 * Unit tests for GSlider\Carousel\SwiperSettingsBuilder.
 *
 * Verifies the standard, marquee and phones-only carousel settings, the
 * pagination selector argument, effects, direction, spotlight, dynamic
 * bullets and slides per view across PHP 7.4 through 8.5.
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

require_once ABSPATH . 'includes/Carousel/SwiperSettingsBuilder.php';

use GSlider\Carousel\SwiperSettingsBuilder;

/**
 * Test class for GSlider\Carousel\SwiperSettingsBuilder.
 *
 * @package GSlider\Tests\Carousel
 */
class SwiperSettingsBuilderTest {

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
	 * Builds the settings with a pagination class, as a block does.
	 *
	 * @param array  $attributes       Raw block attributes.
	 * @param array  $context          Rendering context.
	 * @param string $pagination_class Class of the pagination element.
	 * @return array Swiper settings.
	 */
	private function build( array $attributes, array $context, string $pagination_class = 'swiper-pagination-post-carousel' ): array {
		return SwiperSettingsBuilder::build( $attributes, $context, $pagination_class );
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
				'block_id'                => 'gslider-test1234',
				'carousel_mode'           => 'carousel',
				'carousel_effect'         => 'slide',
				'carousel_direction'      => 'horizontal',
				'slide_count'             => 3,
				'marquee_speed'           => 6000,
				'marquee_pause_on_hover'  => true,
				'enable_spotlight'        => false,
				'enable_tilt'             => false,
				'card_hover_animation'    => 'none',
				'any_navigation_enabled'  => true,
				'any_pagination_enabled'  => true,
				'navigation_enabled_data' => array(
					'Mobile'  => false,
					'Tablet'  => true,
					'Desktop' => true,
				),
				'pagination_enabled_data' => array(
					'Mobile'  => true,
					'Tablet'  => true,
					'Desktop' => true,
				),
			),
			$overrides
		);
	}

	/**
	 * Runs all unit test cases for SwiperSettingsBuilder.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		fwrite( STDOUT, "=== GSlider Carousel SwiperSettingsBuilder Unit Tests ===\n\n" );
		$this->test_build_standard_carousel_defaults();
		$this->test_build_uses_the_pagination_class_argument();
		$this->test_build_effect_direction_and_spotlight();
		$this->test_build_autoplay_and_dynamic_bullets();
		$this->test_build_marquee_settings();
		$this->test_build_mobile_only_turns_off_desktop();
		$this->test_slides_per_view_rounding();
		$this->test_build_centered_slides_and_free_mode();
		$this->test_slides_per_step();
		$this->test_pagination_styles();
		$this->test_adaptive_height();
		$this->test_rows();
		$this->test_empty_block_id_keeps_selectors_valid();
		fwrite( STDOUT, "\nAll SwiperSettingsBuilder unit tests passed successfully!\n" );
	}

	/**
	 * Missing attributes take the carousel defaults; selectors are scoped to the block.
	 *
	 * @return void
	 */
	public function test_build_standard_carousel_defaults(): void {
		$settings = $this->build( array(), $this->context() );

		$this->assert_same( 'slide', $settings['effect'], 'The effect comes from the context' );
		$this->assert_same( true, $settings['loop'], 'A missing infiniteLoop loops' );
		$this->assert_same( true, $settings['allowTouchMove'], 'A missing allowTouchMove allows dragging' );
		$this->assert_same( false, $settings['autoplay'], 'Autoplay is off unless turned on' );
		$this->assert_same( false, $settings['keyboard'], 'Keyboard control is off unless turned on' );
		$this->assert_same( 1, $settings['breakpoints'][0]['slidesPerView'], 'Phones show one slide' );
		$this->assert_same( 2, $settings['breakpoints'][768]['slidesPerView'], 'Tablets show two slides' );
		$this->assert_same( 3, $settings['breakpoints'][1025]['slidesPerView'], 'Desktops show three slides' );
		$this->assert_same( 10, $settings['breakpoints'][1025]['spaceBetween'], 'The default gap is 10' );
		$this->assert_same( 800, $settings['breakpoints'][0]['speed'], 'The default speed is 800' );
		$this->assert_same( false, $settings['breakpoints'][0]['navigation']['enabled'], 'Arrows follow the per-device map on phones' );
		$this->assert_same( '.gslider-test1234 .swiper-button-next', $settings['navigation']['nextEl'], 'The next arrow is selected inside the block' );
		$this->assert_same( false, $settings['navigation']['addIcons'], 'Swiper does not inject its own arrow icon' );
		$this->assert_same( '.gslider-test1234 .swiper-pagination-post-carousel', $settings['pagination']['el'], 'The pagination is selected by the class the block passes' );
		$this->assert_same( false, isset( $settings['direction'] ) || isset( $settings['centeredSlides'] ) || isset( $settings['fadeEffect'] ), 'A plain carousel sets no direction, centring or fade' );
	}

	/**
	 * The pagination class argument changes only the pagination selector.
	 *
	 * @return void
	 */
	public function test_build_uses_the_pagination_class_argument(): void {
		$default  = $this->build( array(), $this->context() );
		$settings = $this->build( array(), $this->context(), 'swiper-pagination-product-carousel' );

		$this->assert_same( '.gslider-test1234 .swiper-pagination-product-carousel', $settings['pagination']['el'], 'The pagination selector uses the class passed in' );
		$default['pagination']['el'] = $settings['pagination']['el'];
		$this->assert_same( $default, $settings, 'Nothing else changes with the pagination class' );
	}

	/**
	 * Fade cross-fades, vertical keeps a horizontal progress bar, spotlight centres slides.
	 *
	 * @return void
	 */
	public function test_build_effect_direction_and_spotlight(): void {
		$fade = $this->build( array(), $this->context( array( 'carousel_effect' => 'fade' ) ) );
		$this->assert_same( array( 'crossFade' => true ), $fade['fadeEffect'] ?? null, 'Fade cross-fades' );

		$vertical = $this->build( array( 'dynamicBullets' => true ), $this->context( array( 'carousel_direction' => 'vertical' ) ) );
		$this->assert_same( 'vertical', $vertical['direction'] ?? null, 'A vertical carousel sets the direction' );
		$this->assert_same( true, $vertical['pagination']['progressbarOpposite'] ?? null, 'A vertical carousel keeps the progress bar horizontal' );
		$this->assert_same( false, $vertical['pagination']['dynamicBullets'], 'A vertical carousel keeps its bullets in a row' );

		$spotlight = $this->build(
			array( 'carouselPerColumn' => array( 'Desktop' => 3, 'Tablet' => 2, 'Mobile' => 1 ) ),
			$this->context( array( 'enable_spotlight' => true ) )
		);
		$this->assert_same( true, $spotlight['centeredSlides'] ?? null, 'The spotlight centres the active slide' );
		$this->assert_same( 3.0, $spotlight['breakpoints'][1025]['slidesPerView'], 'The spotlight keeps slides per view as a float' );
	}

	/**
	 * Autoplay delays per device, hover pausing, and dynamic bullets for long carousels.
	 *
	 * @return void
	 */
	public function test_build_autoplay_and_dynamic_bullets(): void {
		$settings = $this->build(
			array(
				'autoplay'      => true,
				'pauseOnHover'  => false,
				'autoplayDelay' => array( 'Desktop' => 3000, 'Tablet' => 4000, 'Mobile' => 2000 ),
			),
			$this->context( array( 'enable_tilt' => true ) )
		);
		$this->assert_same( array( 'delay' => 2000 ), $settings['breakpoints'][0]['autoplay'], 'Phones use their own delay' );
		$this->assert_same( true, $settings['autoplay']['pauseOnMouseEnter'], 'Tilting cards pause autoplay on hover even when hover pausing is off' );

		$no_pause = $this->build( array( 'autoplay' => true, 'pauseOnHover' => false ), $this->context() );
		$this->assert_same( false, $no_pause['autoplay']['pauseOnMouseEnter'], 'Hover pausing can be turned off' );

		$long = $this->build( array(), $this->context( array( 'slide_count' => 9 ) ) );
		$this->assert_same( true, $long['pagination']['dynamicBullets'], 'More than eight slides switch to dynamic bullets' );

		$fraction = $this->build( array( 'paginationType' => 'fraction', 'dynamicBullets' => true ), $this->context() );
		$this->assert_same( false, $fraction['pagination']['dynamicBullets'], 'Dynamic bullets apply to bullets only' );
	}

	/**
	 * The marquee runs continuously without arrows, dots or dragging.
	 *
	 * @return void
	 */
	public function test_build_marquee_settings(): void {
		$settings = $this->build(
			array( 'carouselPerColumn' => array( 'Desktop' => 5, 'Tablet' => 3, 'Mobile' => 2 ) ),
			$this->context(
				array(
					'carousel_mode'          => 'marquee',
					'marquee_speed'          => 9000,
					'marquee_pause_on_hover' => false,
				)
			),
			'swiper-pagination-product-carousel'
		);

		$this->assert_same( 'slide', $settings['effect'], 'The marquee always slides' );
		$this->assert_same( 9000, $settings['speed'], 'The marquee speed comes from the context' );
		$this->assert_same( false, $settings['allowTouchMove'], 'The marquee cannot be dragged' );
		$this->assert_same( false, $settings['autoplay']['pauseOnMouseEnter'], 'Hover pausing follows the context' );
		$this->assert_same( 5, $settings['breakpoints'][1025]['slidesPerView'], 'Desktop columns are kept' );
		$this->assert_same( array( 'enabled' => false ), $settings['pagination'], 'The marquee has no pagination selector at all' );
	}

	/**
	 * The phones-only mode turns Swiper off on desktop.
	 *
	 * @return void
	 */
	public function test_build_mobile_only_turns_off_desktop(): void {
		$settings = $this->build( array(), $this->context( array( 'carousel_mode' => 'mobile-only' ) ) );

		$this->assert_same(
			array(
				'enabled'       => false,
				'slidesPerView' => 3,
			),
			$settings['breakpoints'][1025],
			'Desktop is a grid, not a carousel'
		);
	}

	/**
	 * Whole counts stay integers, decimals keep two places, and the count is at least one.
	 *
	 * @return void
	 */
	public function test_slides_per_view_rounding(): void {
		$this->assert_same( 3, SwiperSettingsBuilder::slides_per_view( '3', 1, false ), 'A whole number stays an integer' );
		$this->assert_same( 1.25, SwiperSettingsBuilder::slides_per_view( 1.2468, 1, false ), 'A decimal keeps two places' );
		$this->assert_same( 1, SwiperSettingsBuilder::slides_per_view( 0, 2, false ), 'The count is at least one' );
		$this->assert_same( 2, SwiperSettingsBuilder::slides_per_view( 'many', 2, false ), 'A non-numeric value falls back' );
		$this->assert_same( 2.0, SwiperSettingsBuilder::slides_per_view( 2, 1, true ), 'The spotlight always uses a float' );
	}

	/**
	 * The centeredSlides and freeMode attributes turn on centred slides and free scrolling.
	 *
	 * @return void
	 */
	public function test_build_centered_slides_and_free_mode(): void {
		$settings = $this->build(
			array(
				'centeredSlides' => true,
				'freeMode'       => true,
			),
			$this->context()
		);

		$this->assert_same( true, $settings['centeredSlides'] ?? null, 'centeredSlides centres the active slide' );
		$this->assert_same(
			array(
				'enabled'  => true,
				'momentum' => true,
			),
			$settings['freeMode'] ?? null,
			'freeMode scrolls freely with momentum'
		);

		$off = $this->build(
			array(
				'centeredSlides' => false,
				'freeMode'       => false,
			),
			$this->context()
		);
		$this->assert_same( false, isset( $off['centeredSlides'] ) || isset( $off['freeMode'] ), 'Both stay out of the settings when off' );
	}

	/**
	 * Slides per step: Swiper's slidesPerGroup per breakpoint, only when set.
	 *
	 * @return void
	 */
	public function test_slides_per_step(): void {
		$groups = static function ( array $settings ): array {
			return array_map(
				static function ( $breakpoint ) {
					return $breakpoint['slidesPerGroup'] ?? null;
				},
				$settings['breakpoints']
			);
		};

		$this->assert_same( array( 0 => null, 768 => null, 1025 => null ), $groups( $this->build( array(), $this->context() ) ), 'No step by default: the settings stay as they were' );
		$this->assert_same( array( 0 => null, 768 => null, 1025 => null ), $groups( $this->build( array( 'slidesPerStep' => array( 'Desktop' => 1, 'Tablet' => '1', 'Mobile' => 1 ) ), $this->context() ) ), 'One slide on every device adds nothing either' );

		$four = array(
			'carouselPerColumn' => array( 'Desktop' => 4, 'Tablet' => 2, 'Mobile' => 1.25 ),
			'slidesPerStep'     => array( 'Desktop' => 0, 'Tablet' => 0, 'Mobile' => 0 ),
		);
		$this->assert_same( array( 0 => 1, 768 => 2, 1025 => 4 ), $groups( $this->build( $four, $this->context() ) ), 'A full page moves every whole slide in view: four with four columns' );

		$numbers = array(
			'carouselPerColumn' => array( 'Desktop' => 3, 'Tablet' => 2, 'Mobile' => 1 ),
			'slidesPerStep'     => array( 'Desktop' => 2, 'Tablet' => 5, 'Mobile' => 'x' ),
		);
		$this->assert_same( array( 0 => 1, 768 => 2, 1025 => 2 ), $groups( $this->build( $numbers, $this->context() ) ), 'A number moves that many, never more than in view; a malformed value moves one' );

		$this->assert_same( array( 0 => null, 768 => null, 1025 => null ), $groups( $this->build( $numbers + array( 'centeredSlides' => true ), $this->context() ) ), 'A centred carousel moves one slide' );
		$this->assert_same( 3, SwiperSettingsBuilder::slides_per_group( 0, 3.6 ), 'A full page of 3.6 columns is 3' );
		$this->assert_same( 1, SwiperSettingsBuilder::slides_per_group( -2, 3 ), 'A group is never below one' );
		$this->assert_same( null, SwiperSettingsBuilder::steps( 'page' ), 'A value that is not a map moves one slide' );
	}

	/**
	 * Pagination styles: numbers and lines are bullets, the scrollbar replaces the pagination.
	 *
	 * @return void
	 */
	public function test_pagination_styles(): void {
		foreach ( array( 'bullets', 'fraction', 'progressbar' ) as $type ) {
			$settings = $this->build( array( 'paginationType' => $type ), $this->context() );
			$this->assert_same( array( $type, false, false ), array( $settings['pagination']['type'], isset( $settings['pagination']['renderNumbers'] ), isset( $settings['scrollbar'] ) ), 'Swiper type ' . $type . ' is unchanged' );
		}

		$numbers = $this->build( array( 'paginationType' => 'numbers', 'dynamicBullets' => true ), $this->context() );
		$this->assert_same( array( 'bullets', true, false ), array( $numbers['pagination']['type'], $numbers['pagination']['renderNumbers'] ?? null, $numbers['pagination']['dynamicBullets'] ), 'Numbers are bullets with numbers, never dynamic' );

		$lines = $this->build( array( 'paginationType' => 'lines' ), $this->context() );
		$this->assert_same( array( 'bullets', false ), array( $lines['pagination']['type'], isset( $lines['pagination']['renderNumbers'] ) ), 'Lines are plain bullets' );

		$scrollbar = $this->build( array( 'paginationType' => 'scrollbar' ), $this->context() );
		$this->assert_same( false, $scrollbar['pagination']['enabled'], 'The scrollbar turns the pagination off' );
		$this->assert_same( '.gslider-test1234 .gslider-carousel-scrollbar', $scrollbar['scrollbar']['el'] ?? null, 'The scrollbar is selected inside the block' );
		$this->assert_same( true, $scrollbar['scrollbar']['draggable'] ?? null, 'The scrollbar can be dragged' );
		$this->assert_same( array( 'enabled' => false ), $scrollbar['breakpoints'][1025]['pagination'], 'No breakpoint turns the pagination back on' );
		$this->assert_same( true, array_key_exists( 'enabled', $scrollbar['breakpoints'][0]['scrollbar'] ), 'Each breakpoint shows or hides the scrollbar like the pagination' );
		$this->assert_same( '', SwiperSettingsBuilder::pagination_style( array( 'numbers' ) ), 'A malformed type is not a style' );
	}

	/**
	 * Adaptive height: only when set, with Equal Heights off, sideways.
	 *
	 * @return void
	 */
	public function test_adaptive_height(): void {
		$this->assert_same( false, isset( $this->build( array(), $this->context() )['autoHeight'] ), 'A carousel at the default has no autoHeight' );

		$on = array( 'adaptiveHeight' => true, 'equalHeight' => false );
		$this->assert_same( true, $this->build( $on, $this->context() )['autoHeight'] ?? null, 'Adaptive height turns autoHeight on' );
		$this->assert_same( false, isset( $this->build( array( 'adaptiveHeight' => true ), $this->context() )['autoHeight'] ), 'Equal Heights at its default keeps one height' );
		$this->assert_same( false, isset( $this->build( array( 'adaptiveHeight' => true, 'equalHeight' => true ), $this->context() )['autoHeight'] ), 'Equal Heights keeps one height' );
		$this->assert_same( false, isset( $this->build( $on, $this->context( array( 'carousel_direction' => 'vertical' ) ) )['autoHeight'] ), 'A vertical carousel keeps its height' );
		$this->assert_same( false, isset( $this->build( $on, $this->context( array( 'carousel_mode' => 'marquee' ) ) )['autoHeight'] ), 'A marquee keeps its height' );
	}

	/**
	 * Rows: Swiper's grid per breakpoint, column fill, no loop, only where a carousel can have them.
	 *
	 * @return void
	 */
	public function test_rows(): void {
		$default = $this->build( array( 'infiniteLoop' => true ), $this->context() );
		$this->assert_same( false, isset( $default['breakpoints'][1025]['grid'] ) || isset( $default['breakpoints'][0]['grid'] ), 'A carousel at the default has no grid' );
		$this->assert_same( $default, $this->build( array( 'infiniteLoop' => true, 'carouselRows' => array( 'Desktop' => 1, 'Tablet' => 1, 'Mobile' => 1 ) ), $this->context() ), 'One row on every device keeps the settings' );

		$rows = $this->build(
			array(
				'infiniteLoop'   => true,
				'adaptiveHeight' => true,
				'equalHeight'    => false,
				'carouselRows'   => array( 'Desktop' => 2, 'Tablet' => 9, 'Mobile' => 1 ),
			),
			$this->context( array( 'carousel_effect' => 'fade' ) )
		);
		$this->assert_same( array( 'rows' => 2, 'fill' => 'column' ), $rows['breakpoints'][1025]['grid'], 'Desktop gets two rows filled column by column' );
		$this->assert_same( 3, $rows['breakpoints'][768]['grid']['rows'], 'Rows stop at three' );
		$this->assert_same( 1, $rows['breakpoints'][0]['grid']['rows'], 'A device with one row says so, for Swiper to switch back' );
		$this->assert_same( array( false, 'slide', false, false ), array( $rows['loop'], $rows['effect'], isset( $rows['autoHeight'] ), isset( $rows['fadeEffect'] ) ), 'Rows slide without loop or adaptive height' );

		$on = array( 'carouselRows' => array( 'Desktop' => 2, 'Tablet' => 2, 'Mobile' => 2 ) );
		foreach (
			array(
				'vertical'  => $this->context( array( 'carousel_direction' => 'vertical' ) ),
				'spotlight' => $this->context( array( 'enable_spotlight' => true ) ),
				'grid'      => $this->context( array( 'post_layout_mode' => 'grid' ) ),
				'newsroom'  => $this->context( array( 'post_layout_mode' => 'newsroom' ) ),
				'marquee'   => $this->context( array( 'carousel_mode' => 'marquee' ) ),
			) as $name => $context
		) {
			$settings = $this->build( $on, $context );
			$this->assert_same( false, isset( $settings['breakpoints'][1025]['grid'] ), 'A ' . $name . ' carousel keeps one row' );
		}
		$this->assert_same( false, isset( $this->build( $on + array( 'centeredSlides' => true ), $this->context() )['breakpoints'][1025]['grid'] ), 'A centred carousel keeps one row' );
	}

	/**
	 * Patterns and old posts can carry no block ID. The selectors must
	 * stay valid, never ". .swiper-button-…", which stops Swiper from starting.
	 *
	 * @return void
	 */
	public function test_empty_block_id_keeps_selectors_valid(): void {
		$settings = $this->build( array(), $this->context( array( 'block_id' => '' ) ) );

		$this->assert_same( '.swiper-button-next', $settings['navigation']['nextEl'], 'A missing block ID leaves a plain next selector' );
		$this->assert_same( '.swiper-button-prev', $settings['navigation']['prevEl'], 'A missing block ID leaves a plain prev selector' );
		$this->assert_same( false, $settings['navigation']['addIcons'], 'Swiper does not inject its own arrow icon' );
		$this->assert_same( '.swiper-pagination-post-carousel', $settings['pagination']['el'], 'A missing block ID leaves a plain pagination selector' );

		$scrollbar = $this->build( array( 'paginationType' => 'scrollbar' ), $this->context( array( 'block_id' => '' ) ) );
		$this->assert_same( '.gslider-carousel-scrollbar', $scrollbar['scrollbar']['el'], 'A missing block ID leaves a plain scrollbar selector' );
	}
}

try {
	( new SwiperSettingsBuilderTest() )->run_all_tests();
	exit( 0 );
} catch ( \Throwable $e ) {
	fwrite( STDERR, 'FAIL: Uncaught exception: ' . $e->getMessage() . "\n" );
	exit( 1 );
}
