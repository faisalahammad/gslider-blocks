<?php
/**
 * Unit tests for GSlider\Blocks\ImageSlider\SliderLabels.
 *
 * Runs on saved sliders of every version.
 *
 * @package GSlider\Tests\Blocks\ImageSlider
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

if ( ! function_exists( 'wp_json_file_decode' ) ) {
	/**
	 * Stub for WordPress wp_json_file_decode().
	 *
	 * @param string $file    File.
	 * @param array  $options Options.
	 * @return mixed
	 */
	function wp_json_file_decode( $file, $options = array() ) {
		return json_decode( (string) file_get_contents( $file ), ! empty( $options['associative'] ) );
	}
}

if ( ! function_exists( 'wp_json_encode' ) ) {
	/**
	 * Stub for WordPress wp_json_encode().
	 *
	 * @param mixed $data    Data to encode.
	 * @param int   $options Flags of json_encode().
	 * @return string|false JSON.
	 */
	function wp_json_encode( $data, $options = 0 ) {
		return json_encode( $data, $options );
	}
}

require_once dirname( __DIR__, 2 ) . '/bootstrap.php';
require_once ABSPATH . 'includes/Interfaces/Registrable.php';
require_once ABSPATH . 'includes/Traits/SingletonTrait.php';
require_once ABSPATH . 'includes/Carousel/RequestContext.php';
require_once ABSPATH . 'includes/Carousel/WrapperAttribute.php';
require_once ABSPATH . 'includes/Carousel/RuntimeLabels.php';
require_once ABSPATH . 'includes/Carousel/IconMarkup.php';
require_once ABSPATH . 'includes/Blocks/ImageSlider/ArrowIcons.php';
require_once ABSPATH . 'includes/Blocks/ImageSlider/SliderLabels.php';

use GSlider\Blocks\ImageSlider\ArrowIcons;
use GSlider\Blocks\ImageSlider\SliderLabels;
use GSlider\Interfaces\Registrable;

/**
 * Test class for GSlider\Blocks\ImageSlider\SliderLabels.
 */
class SliderLabelsTest {

	const FIXTURES = ABSPATH . 'src/blocks/image-slider/test/fixtures/';

	const NAMES = array(
		'Image Slider'            => 'Bilder',
		'Previous slide'          => 'Zurück',
		'Next slide'              => 'Weiter',
		'Carousel pagination'     => 'Seiten',
		'Play video'              => 'Video abspielen',
		'This is the first slide' => 'Das ist das erste Bild',
		'This is the last slide'  => 'Das ist das letzte Bild',
		'Go to slide %s'          => 'Zu Bild %s',
		'Slide %1$s of %2$s'      => 'Von %2$s Bildern: %1$s',
	);

	/**
	 * Assert two values are the same.
	 *
	 * @param mixed  $expected Expected.
	 * @param mixed  $actual   Actual.
	 * @param string $message  Message.
	 * @return void
	 */
	private function assert_same( $expected, $actual, string $message ): void {
		if ( $expected !== $actual ) {
			fwrite( STDERR, "FAIL: {$message}\nExpected: " . var_export( $expected, true ) . "\nActual: " . var_export( $actual, true ) . "\n" );
			exit( 1 );
		}
		fwrite( STDOUT, "OK: {$message}\n" );
	}

	/**
	 * The HTML of a saved block.
	 *
	 * @param string $path File.
	 * @return string
	 */
	private function saved( string $path ): string {
		return preg_replace( '/^<!-- wp:.*? -->\n|\n<!-- \/wp:.*$/s', '', (string) file_get_contents( $path ) );
	}

	/**
	 * The names in a slider, without its slides' own.
	 *
	 * @param string $html Markup.
	 * @return string[]
	 */
	private function names( string $html ): array {
		preg_match_all( '/ aria-label="([^"]*)"/', $html, $found );
		return array_values( array_unique( $found[1] ) );
	}

	/**
	 * Run all test methods in class.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		foreach ( array( 'is_feed_mock', 'is_rest_mock', 'is_admin_mock' ) as $request ) {
			$GLOBALS[ $request ] = false;
		}
		$this->test_service();
		$this->test_with_empty_arrows();
		$this->test_every_version();
		$this->test_english();
		$this->test_where_it_does_nothing();
		echo "\nAll Image Slider SliderLabels unit tests passed.\n";
	}

	/**
	 * It is a service that runs after the filters that look for saved arrows.
	 *
	 * @return void
	 */
	private function test_service(): void {
		global $wp_filters;
		$labels = SliderLabels::getInstance();
		$this->assert_same( true, $labels instanceof Registrable, 'SliderLabels implements Registrable' );
		$labels->register();
		$filter = $wp_filters['render_block_gslider-blocks/image-slider'][0];
		$this->assert_same( array( array( $labels, 'translate' ), 20 ), array( $filter['callback'], $filter['priority'] ), 'It filters the rendered slider, after the default priority' );
		$this->assert_same( 1, substr_count( (string) file_get_contents( ABSPATH . 'includes/Plugin.php' ), 'SliderLabels::class' ), 'It is a service of the plugin' );
	}

	/**
	 * Arrows saved without their icon get it, and a translated name.
	 *
	 * ArrowIcons finds them by their English names, so the order of the two counts.
	 *
	 * @return void
	 */
	private function test_with_empty_arrows(): void {
		global $wp_filters;
		$GLOBALS['gslider_test_translations'] = self::NAMES;

		ArrowIcons::getInstance()->register();
		$filters = $wp_filters['render_block_gslider-blocks/image-slider'];
		usort(
			$filters,
			static function ( $first, $second ) {
				return $first['priority'] <=> $second['priority'];
			}
		);

		$path = self::FIXTURES . 'content/synthetic-no-icons.html';
		preg_match( '/^<!-- wp:\S+ (\{.*?\}) -->\n/', (string) file_get_contents( $path ), $comment );
		$block  = array( 'attrs' => json_decode( $comment[1], true ) );
		$html   = $this->saved( $path );
		$result = $html;
		foreach ( $filters as $filter ) {
			$result = call_user_func( $filter['callback'], $result, $block );
		}
		$this->assert_same( 0, substr_count( $html, '<svg' ), 'The arrows were saved without icons' );
		$this->assert_same( 2, substr_count( $result, '<svg' ), 'Both get their icon' );
		$this->assert_same( true, in_array( 'Weiter', $this->names( $result ), true ), 'and a translated name' );
	}

	/**
	 * All names of all saved sliders are translated, and nothing else changes.
	 *
	 * @return void
	 */
	private function test_every_version(): void {
		$GLOBALS['gslider_test_translations'] = self::NAMES;

		$files = array_merge( glob( self::FIXTURES . 'save/*.html' ), glob( self::FIXTURES . 'content/*.html' ) );
		$seen  = array();
		foreach ( $files as $path ) {
			$html   = '<style>.gslider-image-slider-wrapper{color:red}</style>' . $this->saved( $path );
			$result = SliderLabels::getInstance()->translate( $html );
			$names  = $this->names( $html );
			$seen   = array_unique( array_merge( $seen, $names ) );

			$expected = strtr( $html, array_combine( array_map( array( $this, 'attribute' ), array_keys( self::NAMES ) ), array_map( array( $this, 'attribute' ), self::NAMES ) ) );
			$without  = preg_replace( '/ data-gslider-labels="([^"]*)"/', '', $result, -1, $count );
			if ( 1 !== $count || $expected !== $without ) {
				$this->assert_same( $expected, $without, basename( $path ) . " ({$count} attributes)" );
				exit( 1 );
			}
		}
		sort( $seen );
		$this->assert_same( array( 'Carousel pagination', 'Image Slider', 'Next slide', 'Play video', 'Previous slide' ), $seen, 'The five saved names are all there is' );
		$this->assert_same( true, count( $files ) > 100, count( $files ) . ' saved sliders have translated names, and nothing else changed' );

		preg_match( '/<div [^>]*gslider-image-slider-wrapper[^>]* data-gslider-labels="([^"]*)"|<div data-gslider-labels="([^"]*)"/', $result, $found );
		$this->assert_same(
			array(
				'prev'   => 'Zurück',
				'next'   => 'Weiter',
				'first'  => 'Das ist das erste Bild',
				'last'   => 'Das ist das letzte Bild',
				'bullet' => 'Zu Bild {{index}}',
				'slide'  => 'Von {{slidesLength}} Bildern: {{index}}',
			),
			json_decode( html_entity_decode( end( $found ), ENT_QUOTES ), true ),
			'The wrapper has the six names for Swiper'
		);

		$own = str_replace( 'aria-label="Next slide"', 'aria-label="My arrow"', $this->saved( self::FIXTURES . 'content/1.2.3-default.html' ) );
		$this->assert_same( true, in_array( 'My arrow', $this->names( SliderLabels::getInstance()->translate( $own ) ), true ), 'A name set some other way stays' );
	}

	/**
	 * A name as it is in the markup.
	 *
	 * @param string $name Name.
	 * @return string
	 */
	private function attribute( string $name ): string {
		return " aria-label=\"{$name}\"";
	}

	/**
	 * An English site has the same names.
	 *
	 * @return void
	 */
	private function test_english(): void {
		$GLOBALS['gslider_test_translations'] = array();

		$html   = $this->saved( self::FIXTURES . 'content/1.2.3-default.html' );
		$result = SliderLabels::getInstance()->translate( $html );
		$this->assert_same( $html, preg_replace( '/ data-gslider-labels="[^"]*"/', '', $result ), 'In English only the attribute is added' );
	}

	/**
	 * Requests without a view script, and the filter.
	 *
	 * @return void
	 */
	private function test_where_it_does_nothing(): void {
		$GLOBALS['gslider_test_translations'] = self::NAMES;

		$html = $this->saved( self::FIXTURES . 'content/1.2.3-default.html' );
		foreach ( array( 'is_feed_mock', 'is_rest_mock', 'is_admin_mock' ) as $request ) {
			$GLOBALS[ $request ] = true;
			$this->assert_same( $html, SliderLabels::getInstance()->translate( $html ), "Unchanged with {$request}" );
			$GLOBALS[ $request ] = false;
		}
		$this->assert_same( null, SliderLabels::getInstance()->translate( null ), 'A block without markup stays without' );

		add_filter(
			'gslider_runtime_labels',
			static function () {
				return false;
			}
		);
		$this->assert_same( $html, SliderLabels::getInstance()->translate( $html ), 'With the filter set to false the HTML is the input' );
		remove_all_filters( 'gslider_runtime_labels' );
	}
}

( new SliderLabelsTest() )->run_all_tests();
