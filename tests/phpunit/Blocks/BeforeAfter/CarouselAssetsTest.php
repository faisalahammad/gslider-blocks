<?php
/**
 * Unit tests for GSlider\Blocks\BeforeAfter\CarouselAssets.
 *
 * What a block with the carousel layout loads, and that the others load nothing.
 *
 * @package GSlider\Tests\Blocks\BeforeAfter
 */

// The built files need not exist for the tests.
define( 'GSLIDER_DIR_PATH', sys_get_temp_dir() . '/gslider-carousel-' . getmypid() . '/' );

/**
 * Stub for the styles of WordPress: what is printed.
 */
class Styles_Stub {

	/** @var string[] Handles. */
	public $done = array();

	/**
	 * Print styles that are not printed yet.
	 *
	 * @param string[] $handles Handles.
	 * @return void
	 */
	public function do_items( $handles ) {
		foreach ( array_diff( $handles, $this->done ) as $handle ) {
			$this->done[] = $handle;
			echo '<link ' . $handle . '>';
		}
	}
}

/**
 * Stub for WordPress wp_styles().
 *
 * @return Styles_Stub
 */
function wp_styles() {
	return $GLOBALS['styles_stub'];
}

/**
 * Stub for WordPress wp_kses(). The cases here have no text.
 *
 * @param string $text Text.
 * @return string
 */
function wp_kses( $text ) {
	return $text;
}

/**
 * Stub for WordPress sanitize_html_class().
 *
 * @param string $classname Class name.
 * @return string
 */
function sanitize_html_class( $classname ) {
	return $classname;
}

/**
 * Stub for WordPress get_block_wrapper_attributes().
 *
 * @param string[] $attributes Attributes.
 * @return string
 */
function get_block_wrapper_attributes( $attributes = array() ) {
	return 'class="' . $attributes['class'] . '"';
}

/**
 * Stub for WordPress wp_json_encode().
 *
 * @param mixed $data Data.
 * @return string|false
 */
function wp_json_encode( $data ) {
	return json_encode( $data );
}

require_once dirname( __DIR__, 2 ) . '/bootstrap.php';
require_once ABSPATH . 'includes/Carousel/AttributeSanitizer.php';
require_once ABSPATH . 'includes/Interfaces/Registrable.php';
require_once ABSPATH . 'includes/Traits/SingletonTrait.php';
require_once ABSPATH . 'includes/Classes/SupportSVG.php';
require_once ABSPATH . 'includes/Carousel/IconMarkup.php';
require_once ABSPATH . 'includes/Carousel/NavigationBuilder.php';
require_once ABSPATH . 'includes/Carousel/RequestContext.php';
require_once ABSPATH . 'includes/Carousel/ResponsiveImages.php';
require_once ABSPATH . 'includes/Carousel/SwiperSettingsBuilder.php';
require_once ABSPATH . 'includes/Carousel/WrapperBuilder.php';
require_once ABSPATH . 'includes/Blocks/BeforeAfter/BeforeAfterRenderer.php';
require_once ABSPATH . 'includes/Blocks/BeforeAfter/CarouselAssets.php';

use GSlider\Blocks\BeforeAfter\BeforeAfterRenderer;

/**
 * Test class for GSlider\Blocks\BeforeAfter\CarouselAssets.
 */
class CarouselAssetsTest {

	const SCRIPT = 'gslider-blocks-before-after-carousel-script';

	const STYLE = 'gslider-blocks-before-after-style';

	const SWIPER = 'gslider-blocks-swiper-style';

	const HOOK = 'render_block_gslider-blocks/before-after';

	/**
	 * Stops the run when two values are not identical.
	 *
	 * @param mixed  $expected Expected value.
	 * @param mixed  $actual   Actual value.
	 * @param string $message  Assertion message.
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
	 * Starts a new page.
	 *
	 * @param string[] $printed Handles of the styles it has printed already.
	 * @return void
	 */
	private function new_page( array $printed = array() ): void {
		foreach ( array( 'is_feed_mock', 'is_rest_mock', 'is_admin_mock' ) as $request ) {
			$GLOBALS[ $request ] = false;
		}
		$GLOBALS['styles_stub']       = new Styles_Stub();
		$GLOBALS['styles_stub']->done = $printed;
		$GLOBALS['enqueued_styles']   = array();
		$GLOBALS['enqueued_scripts']  = array();
		$GLOBALS['wp_scripts']        = array();
		$GLOBALS['wp_scripts_obj']    = new WP_Scripts();
		remove_all_filters( self::HOOK );
	}

	/**
	 * Renders a block as WordPress does, with the filter of the block.
	 *
	 * @param string $layout Value of `collectionLayout`.
	 * @param int    $count  How many cases.
	 * @return string Markup.
	 */
	private function render( string $layout = 'carousel', int $count = 3 ): string {
		$item = array(
			'beforeUrl' => 'https://example.com/before.jpg',
			'afterUrl'  => 'https://example.com/after.jpg',
		);
		return apply_filters(
			self::HOOK,
			BeforeAfterRenderer::render(
				array(
					'collectionLayout' => $layout,
					'items'            => array_fill( 0, $count, $item ),
				)
			)
		);
	}

	/**
	 * What the page loads.
	 *
	 * @return array Handles of the registered and the enqueued scripts, and of the enqueued styles.
	 */
	private function loaded(): array {
		return array( array_keys( $GLOBALS['wp_scripts'] ), array_keys( $GLOBALS['enqueued_scripts'] ), array_keys( $GLOBALS['enqueued_styles'] ) );
	}

	/**
	 * Run all test methods in class.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		$folder = GSLIDER_DIR_PATH . 'build/blocks/before-after/';
		mkdir( $folder, 0777, true );
		file_put_contents( $folder . 'carousel.asset.php', "<?php return array( 'dependencies' => array( 'wp-hooks' ), 'version' => 'abc' );" );
		register_shutdown_function(
			static function () use ( $folder ) {
				unlink( $folder . 'carousel.asset.php' );
				foreach ( array( 'build/blocks/before-after', 'build/blocks', 'build', '' ) as $path ) {
					rmdir( GSLIDER_DIR_PATH . $path );
				}
			}
		);

		$this->test_carousel();
		$this->test_nothing_to_load();
		$this->test_after_the_styles();
		echo "\nAll Before/After CarouselAssets unit tests passed.\n";
	}

	/**
	 * A carousel loads its script after Swiper, and the styles of Swiper.
	 *
	 * @return void
	 */
	private function test_carousel(): void {
		$this->new_page();
		$html = $this->render();
		$this->assert_same( array( array( self::SCRIPT ), array( self::SCRIPT ), array( self::SWIPER ) ), $this->loaded(), 'A carousel loads one script and the styles of Swiper' );
		$this->assert_same(
			array(
				'src'  => GSLIDER_PLUGIN_URL . 'build/blocks/before-after/carousel.js',
				'deps' => array( 'wp-hooks', 'gslider-blocks-swiper-script' ),
				'ver'  => 'abc',
				'args' => array(
					'in_footer' => true,
					'strategy'  => 'defer',
				),
			),
			array_intersect_key( $GLOBALS['wp_scripts'][ self::SCRIPT ], array_flip( array( 'src', 'deps', 'ver', 'args' ) ) ),
			'The script is built, needs Swiper, and is deferred in the footer'
		);

		// A second registration would undo this.
		$GLOBALS['wp_scripts'][ self::SCRIPT ]['ver'] = 'first';
		$this->assert_same( $html, $this->render(), 'A second block prints the same' );
		$this->assert_same( 'first', $GLOBALS['wp_scripts'][ self::SCRIPT ]['ver'], 'and registers nothing again' );
	}

	/**
	 * Every other block, and every other request, loads nothing.
	 *
	 * @return void
	 */
	private function test_nothing_to_load(): void {
		$nothing = array( array(), array(), array() );
		foreach ( array( array( 'stack', 3 ), array( 'x', 3 ), array( 'carousel', 1 ), array( 'carousel', 0 ) ) as list( $layout, $count ) ) {
			foreach ( array( array(), array( self::STYLE ) ) as $printed ) {
				$this->new_page( $printed );
				$html = $this->render( $layout, $count );
				$this->assert_same( array( $nothing, false ), array( $this->loaded(), strpos( $html, '<link' ) ), "Nothing for {$layout} with {$count}" );
			}
		}
		foreach ( array( 'is_feed_mock', 'is_rest_mock', 'is_admin_mock' ) as $request ) {
			$this->new_page();
			$GLOBALS[ $request ] = true;
			$this->render();
			$this->assert_same( $nothing, $this->loaded(), "Nothing with {$request}" );
		}
	}

	/**
	 * Where the page has printed the styles of the block, a link stands before the first carousel.
	 *
	 * @return void
	 */
	private function test_after_the_styles(): void {
		$this->new_page();
		$html = $this->render();
		$this->new_page( array( self::STYLE ) );
		$this->assert_same( '<link ' . self::SWIPER . '>' . $html, $this->render(), 'The link stands before the markup' );
		$this->assert_same( $html, $this->render(), 'and not before the second block' );
		$this->assert_same( array( array( self::SCRIPT ), array( self::SCRIPT ), array() ), $this->loaded(), 'The script is loaded as ever' );

		$this->new_page( array( self::STYLE, self::SWIPER ) );
		$this->assert_same( $html, $this->render(), 'No link where another slider has printed the styles' );
	}
}

( new CarouselAssetsTest() )->run_all_tests();
