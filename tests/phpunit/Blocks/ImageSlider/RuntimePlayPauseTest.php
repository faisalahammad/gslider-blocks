<?php
/**
 * Unit tests for GSlider\Blocks\ImageSlider\RuntimePlayPause.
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
require_once ABSPATH . 'includes/Blocks/ImageSlider/RuntimePlayPause.php';
require_once ABSPATH . 'includes/Blocks/ImageSlider/SliderLabels.php';

use GSlider\Blocks\ImageSlider\RuntimePlayPause;
use GSlider\Blocks\ImageSlider\SliderLabels;
use GSlider\Interfaces\Registrable;

/**
 * Test class for GSlider\Blocks\ImageSlider\RuntimePlayPause.
 */
class RuntimePlayPauseTest {

	const FIXTURES = ABSPATH . 'src/blocks/image-slider/test/fixtures/';

	const MARK = ' data-play-pause="auto"';

	const OLD = array( 'autoplay' => true );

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
	 * A saved block as WordPress parses it.
	 *
	 * @param string $path File.
	 * @return array{0: string, 1: array} Its HTML and the block.
	 */
	private function parsed( string $path ): array {
		$content = (string) file_get_contents( $path );
		$attrs   = preg_match( '/^<!-- wp:\S+ (\{.*?\}) -->\n/', $content, $comment ) ? json_decode( $comment[1], true ) : array();
		return array( preg_replace( '/^<!-- wp:.*? -->\n|\n<!-- \/wp:.*$/s', '', $content ), array( 'attrs' => $attrs ) );
	}

	/**
	 * Render a slider through both services.
	 *
	 * @param string $html  Saved HTML.
	 * @param array  $attrs Attributes.
	 * @return string
	 */
	private function render( string $html, array $attrs ): string {
		$block = array( 'attrs' => $attrs );
		return SliderLabels::getInstance()->translate( RuntimePlayPause::getInstance()->mark( $html, $block ), $block );
	}

	/**
	 * Whether the markup asks for the button, and has its two names.
	 *
	 * @param string $html Markup.
	 * @return bool[]
	 */
	private function asks( string $html ): array {
		return array( false !== strpos( $html, self::MARK ), false !== strpos( $html, 'Pause carousel' ) && false !== strpos( $html, 'Play carousel' ) );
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
		$this->test_every_version();
		$this->test_the_setting();
		$this->test_hidden_slides();
		$this->test_where_it_does_nothing();
		$this->test_filter();
		echo "\nAll Image Slider RuntimePlayPause unit tests passed.\n";
	}

	/**
	 * It is a service that filters the rendered slider.
	 *
	 * @return void
	 */
	private function test_service(): void {
		global $wp_filters;
		$service = RuntimePlayPause::getInstance();
		$this->assert_same( true, $service instanceof Registrable, 'RuntimePlayPause implements Registrable' );
		$service->register();
		$this->assert_same( array( $service, 'mark' ), $wp_filters['render_block_gslider-blocks/image-slider'][0]['callback'], 'It filters the rendered slider' );
		$this->assert_same( 1, substr_count( (string) file_get_contents( ABSPATH . 'includes/Plugin.php' ), 'RuntimePlayPause::class' ), 'It is a service of the plugin' );
	}

	/**
	 * Every saved slider: marked when it has autoplay and slides, and no choice stored.
	 *
	 * @return void
	 */
	private function test_every_version(): void {
		$marked = array();
		$files  = array_merge( glob( self::FIXTURES . 'content/*.html' ), glob( self::FIXTURES . 'save/*.html' ) );
		foreach ( $files as $path ) {
			list( $html, $block ) = $this->parsed( $path );

			// Styles stand in front of the slider when it renders.
			$html   = '<style>.gslider-image-slider-wrapper{color:red}</style>' . $html;
			$result = RuntimePlayPause::getInstance()->mark( $html, $block );
			$moves  = 1 === preg_match( '/data-swiper-settings="[^"]*&quot;autoplay&quot;:\{/', $html );
			// 1.1.9-carousel.html was saved without images.
			$wanted = $moves && false !== strpos( $html, '<img' ) && false === strpos( $html, 'gslider-play-pause' );
			if ( str_replace( self::MARK, '', $result ) !== $html || substr_count( $result, self::MARK ) !== (int) $wanted ) {
				$this->assert_same( $wanted, $result, basename( $path ) );
			}
			if ( $wanted ) {
				$marked[] = basename( $path );
				$this->assert_same( 1, preg_match( '/<div [^>]*data-play-pause="auto"[^>]*gslider-image-slider-wrapper|<div [^>]*gslider-image-slider-wrapper[^>]*data-play-pause="auto"/', $result ), basename( $path ) . ' has it on the wrapper' );
				$this->assert_same( array( true, true ), $this->asks( $this->render( $html, $block['attrs'] ) ), 'and gets the two names' );
			}
		}
		$this->assert_same( true, in_array( '1.1.9-img-carousel.html', $marked, true ) && in_array( '1.2.3-carousel.html', $marked, true ), count( $marked ) . ' of ' . count( $files ) . ' saved sliders get the button, and nothing else changed' );
	}

	/**
	 * The choice of the author counts.
	 *
	 * @return void
	 */
	private function test_the_setting(): void {
		list( $html ) = $this->parsed( self::FIXTURES . 'content/1.2.3-carousel.html' );
		$this->assert_same( array( true, true ), $this->asks( $this->render( $html, self::OLD ) ), 'Never set: the button and its names' );
		$this->assert_same( array( false, false ), $this->asks( $this->render( $html, self::OLD + array( 'showPlayPause' => false ) ) ), 'Turned off: neither' );
		$this->assert_same( array( false, false ), $this->asks( $this->render( $html, array( 'autoplay' => false ) ) ), 'Without autoplay: neither' );
		$this->assert_same( array( false, false ), $this->asks( $this->render( $html, array() ) ), 'Without attributes: neither' );
		$this->assert_same( array( true, true ), $this->asks( $this->render( $html, array( 'carouselMode' => 'marquee' ) ) ), 'A marquee moves without autoplay: both' );
		$this->assert_same( array( false, false ), $this->asks( $this->render( $html, array( 'carouselMode' => 'marquee', 'showPlayPause' => false ) ) ), 'A marquee with the button turned off: neither' );

		list( $saved ) = $this->parsed( self::FIXTURES . 'save/play-pause.html' );
		$this->assert_same( array( false, true ), $this->asks( $this->render( $saved, self::OLD + array( 'showPlayPause' => true ) ) ), 'A saved button has its names and is not added again' );
	}

	/**
	 * A slider whose slides are all hidden has nothing to pause.
	 *
	 * @return void
	 */
	private function test_hidden_slides(): void {
		list( $html ) = $this->parsed( self::FIXTURES . 'save/hidden-all.html' );
		$this->assert_same( array( false, false ), $this->asks( $this->render( $html, self::OLD ) ), 'All slides hidden: neither' );
		list( $html ) = $this->parsed( self::FIXTURES . 'save/hidden-slide.html' );
		$this->assert_same( array( true, true ), $this->asks( $this->render( $html, self::OLD ) ), 'One slide hidden: both' );
	}

	/**
	 * Requests without a view script.
	 *
	 * @return void
	 */
	private function test_where_it_does_nothing(): void {
		list( $html ) = $this->parsed( self::FIXTURES . 'content/1.2.3-carousel.html' );
		foreach ( array( 'is_feed_mock', 'is_rest_mock', 'is_admin_mock' ) as $request ) {
			$GLOBALS[ $request ] = true;
			$this->assert_same( $html, $this->render( $html, self::OLD ), "Unchanged with {$request}" );
			$GLOBALS[ $request ] = false;
		}
		$this->assert_same( null, RuntimePlayPause::getInstance()->mark( null ), 'A block without markup stays without' );
	}

	/**
	 * A site or one slider can stay without the button.
	 *
	 * @return void
	 */
	private function test_filter(): void {
		list( $html ) = $this->parsed( self::FIXTURES . 'content/1.2.3-carousel.html' );
		add_filter(
			'gslider_runtime_play_pause',
			static function ( $add, $block ) {
				return $add && 'gslider-off' !== ( $block['attrs']['blockId'] ?? '' );
			},
			10,
			2
		);
		$off = self::OLD + array( 'blockId' => 'gslider-off' );
		$this->assert_same( $html, RuntimePlayPause::getInstance()->mark( $html, array( 'attrs' => $off ) ), 'With the filter set to false the HTML is the input' );
		$this->assert_same( array( false, false ), $this->asks( $this->render( $html, $off ) ), 'and has no names for it' );
		$this->assert_same( array( true, true ), $this->asks( $this->render( $html, self::OLD ) ), 'Another slider keeps it' );
		remove_all_filters( 'gslider_runtime_play_pause' );
	}
}

( new RuntimePlayPauseTest() )->run_all_tests();
