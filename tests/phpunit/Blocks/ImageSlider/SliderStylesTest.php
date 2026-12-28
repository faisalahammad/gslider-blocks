<?php
/**
 * Unit tests for GSlider\Blocks\ImageSlider\SliderStyles.
 *
 * Which stylesheets a slider loads, and in which order. What the rules in them
 * ask for is in src/blocks/image-slider/test/styleLayers.js.
 *
 * @package GSlider\Tests\Blocks\ImageSlider
 */

// The built files need not exist for the tests.
define( 'GSLIDER_DIR_PATH', sys_get_temp_dir() . '/gslider-styles-' . getmypid() . '/' );
define( 'GSLIDER_PLUGIN_URL', 'https://example.com/plugin/' );

/**
 * Stub for the styles of WordPress: what is registered, queued and printed.
 */
class Styles_Stub {

	/** @var object[] By handle. */
	public $registered = array();

	/** @var string[] Handles. */
	public $queue = array();

	/** @var string[] Handles. */
	public $done = array();

	/**
	 * Print styles, those they depend on first.
	 *
	 * @param string[] $handles Handles.
	 * @return void
	 */
	public function do_items( $handles ) {
		foreach ( $handles as $handle ) {
			if ( ! in_array( $handle, $this->done, true ) ) {
				$this->do_items( $this->registered[ $handle ]->deps );
				$this->done[] = $handle;
				echo '<link ' . basename( $this->registered[ $handle ]->src ) . '>';
			}
		}
	}
}

/**
 * Stub for the registry of the block types.
 */
class WP_Block_Type_Registry {

	/** @var object The Image Slider. */
	public static $type;

	/**
	 * The registry.
	 *
	 * @return self
	 */
	public static function get_instance() {
		return new self();
	}

	/**
	 * A block type.
	 *
	 * @param string $name Name.
	 * @return object|null
	 */
	public function get_registered( $name ) {
		return 'gslider-blocks/image-slider' === $name ? self::$type : null;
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
 * Stub for WordPress wp_register_style().
 *
 * @param string   $handle Handle.
 * @param string   $src    URL.
 * @param string[] $deps   Handles.
 * @param string   $ver    Version.
 * @return void
 */
function wp_register_style( $handle, $src, $deps = array(), $ver = false ) {
	wp_styles()->registered[ $handle ] = (object) array( 'src' => $src, 'deps' => $deps, 'ver' => $ver, 'extra' => array() );
}

/**
 * Stub for WordPress wp_style_add_data().
 *
 * @param string $handle Handle.
 * @param string $key    Key.
 * @param mixed  $value  Value.
 * @return void
 */
function wp_style_add_data( $handle, $key, $value ) {
	wp_styles()->registered[ $handle ]->extra[ $key ] = $value;
}

/**
 * Stub for WordPress wp_enqueue_style().
 *
 * @param string $handle Handle.
 * @return void
 */
function wp_enqueue_style( $handle ) {
	wp_styles()->queue[] = $handle;
}

/**
 * Stub for WordPress is_rtl().
 *
 * @return bool
 */
function is_rtl() {
	return ! empty( $GLOBALS['is_rtl_stub'] );
}

require_once dirname( __DIR__, 2 ) . '/bootstrap.php';
require_once ABSPATH . 'includes/Interfaces/Registrable.php';
require_once ABSPATH . 'includes/Traits/SingletonTrait.php';
require_once ABSPATH . 'includes/Carousel/RequestContext.php';
require_once ABSPATH . 'includes/Blocks/ImageSlider/SliderStyles.php';

use GSlider\Blocks\ImageSlider\SliderStyles;
use GSlider\Interfaces\Registrable;

/**
 * Test class for GSlider\Blocks\ImageSlider\SliderStyles.
 */
class SliderStylesTest {

	const FIXTURES = ABSPATH . 'src/blocks/image-slider/test/fixtures/';

	const FOLDER = GSLIDER_DIR_PATH . 'build/blocks/image-slider/';

	const SWIPER = 'gslider-blocks-swiper-style';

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
	 * Start a new page.
	 *
	 * @param bool $is_printed Whether the page has printed its styles already.
	 * @return void
	 */
	private function new_page( bool $is_printed = false ): void {
		foreach ( array( 'is_feed_mock', 'is_rest_mock', 'is_admin_mock', 'is_rtl_stub' ) as $request ) {
			$GLOBALS[ $request ] = false;
		}
		$GLOBALS['styles_stub'] = new Styles_Stub();
		wp_register_style( SliderStyles::BASE, 'style-index.css', array(), '9' );
		WP_Block_Type_Registry::$type = (object) array( 'style_handles' => array( SliderStyles::BASE, self::SWIPER ) );
		if ( $is_printed ) {
			wp_styles()->done[] = SliderStyles::BASE;
		}
	}

	/**
	 * A slider with classes, after its generated styles.
	 *
	 * @param string $classes Classes of the wrapper.
	 * @param string $inside  Markup in it.
	 * @return string
	 */
	private function slider( string $classes, string $inside = '' ): string {
		return '<style>.gslider-image-slider-wrapper.is-caption-below{}</style><div data-a="1" class="gslider-image-slider-wrapper ' . $classes . '">' . $inside . '</div>';
	}

	/**
	 * Handles without what they have in common.
	 *
	 * @param string[] $handles Handles.
	 * @return string
	 */
	private function short( array $handles ): string {
		return implode( ' ', str_replace( array( 'gslider-blocks-', 'image-slider-', '-style' ), '', $handles ) );
	}

	/**
	 * Run all test methods in class.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		mkdir( self::FOLDER, 0777, true );
		foreach ( array( 'style-index', 'features', 'preset-hero', 'preset-next-up' ) as $name ) {
			touch( self::FOLDER . $name . '.css' );
			touch( self::FOLDER . $name . '-rtl.css' );
		}
		register_shutdown_function(
			static function () {
				array_map( 'unlink', glob( self::FOLDER . '*' ) );
				foreach ( array( '', 'build/blocks/', 'build/' ) as $folder ) {
					rmdir( '' === $folder ? self::FOLDER : GSLIDER_DIR_PATH . $folder );
				}
				rmdir( GSLIDER_DIR_PATH );
			}
		);

		$this->test_service();
		$this->test_saved_sliders();
		$this->test_names();
		$this->test_order();
		$this->test_after_the_head();
		$this->test_right_to_left();
		$this->test_editor();
		$this->test_where_it_does_nothing();
		echo "\nAll Image Slider SliderStyles unit tests passed.\n";
	}

	/**
	 * It is a service that looks at the rendered slider last.
	 *
	 * @return void
	 */
	private function test_service(): void {
		global $wp_filters;
		$service = SliderStyles::getInstance();
		$this->assert_same( true, $service instanceof Registrable, 'SliderStyles implements Registrable' );
		$service->register();
		$this->assert_same( array( $service, 'load' ), $wp_filters['render_block_gslider-blocks/image-slider'][0]['callback'], 'It filters the rendered slider' );
		$this->assert_same( 1, substr_count( (string) file_get_contents( ABSPATH . 'includes/Plugin.php' ), 'SliderStyles::class' ), 'It is a service of the plugin' );
	}

	/**
	 * Every slider saved by a released version needs the base only.
	 *
	 * @return void
	 */
	private function test_saved_sliders(): void {
		$files = glob( self::FIXTURES . 'content/*.html' );
		$found = array();
		foreach ( $files as $path ) {
			$found = array_merge( $found, SliderStyles::names_for( (string) file_get_contents( $path ) ) );
		}
		$this->assert_same( true, count( $files ) > 50, count( $files ) . ' sliders of released versions' );
		$this->assert_same( array(), $found, 'need no other file' );
	}

	/**
	 * The classes of a slider say which files it needs.
	 *
	 * @return void
	 */
	private function test_names(): void {
		$cases = array(
			array( array(), $this->slider( 'center' ), 'A plain slider, whose generated styles name a class of the features' ),
			array( array(), '<p class="is-caption-below">A</p>', 'No slider' ),
			array( array( 'features' ), $this->slider( 'is-caption-below' ), 'Captions below' ),
			array( array( 'features' ), $this->slider( 'is-vertical-mobile' ), 'Vertical on phones' ),
			array( array( 'features' ), $this->slider( '', '<a class="gslider-image-slider-button" href="#">A</a>' ), 'A slide button' ),
			array( array(), $this->slider( '', '<p>is-caption-below is-preset-hero</p>' ), 'A text that names the classes' ),
			array( array( 'preset-next-up' ), $this->slider( 'is-preset-next-up' ), 'A preset' ),
			array( array( 'features', 'preset-hero' ), $this->slider( 'is-preset-hero has-rows' ), 'A preset with a feature' ),
			array( array( 'features' ), $this->slider( 'is-effect-lineup' ), 'The effect Lineup' ),
			array( array( 'features', 'preset-hero' ), $this->slider( 'is-effect-slices has-layout-slices is-preset-hero' ), 'The layout Slices of a preset' ),
			array( array( 'features', 'preset-coverflow' ), $this->slider( 'is-effect-lineup has-layout-lineup is-preset-coverflow' ), 'The layout Lineup of a preset' ),
			array( array( 'features', 'preset-gallery-grid' ), $this->slider( 'is-effect-mosaic has-layout-mosaic is-preset-gallery-grid' ), 'The layout Mosaic of a preset' ),
			array( array( 'features', 'preset-unfold' ), $this->slider( 'is-effect-taper has-layout-taper is-preset-unfold' ), 'The layout Taper of a preset' ),
		);
		foreach ( $cases as list( $expected, $html, $message ) ) {
			$this->assert_same( $expected, SliderStyles::names_for( $html ), $message );
		}
	}

	/**
	 * The order is the same whatever slider comes first.
	 *
	 * @return void
	 */
	private function test_order(): void {
		$this->new_page();
		$html = $this->slider( 'center' );
		$this->assert_same( $html, SliderStyles::getInstance()->load( $html ), 'A plain slider stays as it is' );
		$this->assert_same( array(), wp_styles()->queue, 'and loads nothing more' );

		$html = $this->slider( 'is-preset-hero' );
		$this->assert_same( $html, SliderStyles::getInstance()->load( $html ), 'The markup of others does not change' );
		SliderStyles::getInstance()->load( $this->slider( 'has-rows' ) );
		SliderStyles::getInstance()->load( $this->slider( 'is-preset-unknown' ) );
		$this->assert_same( 'preset-hero features', $this->short( wp_styles()->queue ), 'The queue has the order of the page, and no file that does not exist' );
		ob_start();
		wp_styles()->do_items( wp_styles()->queue );
		$this->assert_same( '<link style-index.css><link features.css><link preset-hero.css>', ob_get_clean(), 'Printed are the base, the features, the preset' );
		$this->assert_same( 'style features preset-hero swiper', $this->short( WP_Block_Type_Registry::$type->style_handles ), 'The block has the same order' );
		$this->assert_same( '9', wp_styles()->registered[ SliderStyles::FEATURES_STYLE ]->ver, 'with the version of the base' );
	}

	/**
	 * After the head the files stand before the slider and its generated styles.
	 *
	 * @return void
	 */
	private function test_after_the_head(): void {
		$this->new_page( true );
		$html = $this->slider( 'is-preset-hero' );
		$this->assert_same( '<link features.css><link preset-hero.css>' . $html, SliderStyles::getInstance()->load( $html ), 'After the head the files stand before the slider, the features always' );
		$this->assert_same( $html, SliderStyles::getInstance()->load( $html ), 'and only once' );
		$html = $this->slider( 'is-preset-next-up has-rows' );
		$this->assert_same( '<link preset-next-up.css>' . $html, SliderStyles::getInstance()->load( $html ), 'Another preset adds its own file' );
	}

	/**
	 * Languages from right to left have their own files.
	 *
	 * @return void
	 */
	private function test_right_to_left(): void {
		$this->new_page();
		$GLOBALS['is_rtl_stub'] = true;
		SliderStyles::getInstance()->load( $this->slider( 'has-rows' ) );
		$this->assert_same(
			array( 'rtl' => 'replace', 'path' => self::FOLDER . 'features-rtl.css' ),
			wp_styles()->registered[ SliderStyles::FEATURES_STYLE ]->extra,
			'The file for the other direction, also where WordPress prints it inline'
		);

		// WordPress gives every block style this suffix, and then finds no file for the base.
		wp_style_add_data( SliderStyles::BASE, 'suffix', '.min' );
		SliderStyles::getInstance()->find_right_to_left_file();
		$this->assert_same( '', wp_styles()->registered[ SliderStyles::BASE ]->extra['suffix'], 'WordPress finds the file of the base too' );
	}

	/**
	 * The editor has all files, a visitor none of them from the start.
	 *
	 * @return void
	 */
	private function test_editor(): void {
		$this->new_page();
		SliderStyles::getInstance()->add_all_in_admin();
		$this->assert_same( 'style swiper', $this->short( WP_Block_Type_Registry::$type->style_handles ), 'On a page the block has its base' );
		$GLOBALS['is_admin_mock'] = true;
		SliderStyles::getInstance()->add_all_in_admin();
		$this->assert_same( 'style features preset-hero preset-next-up swiper', $this->short( WP_Block_Type_Registry::$type->style_handles ), 'In the editor it has all' );
	}

	/**
	 * No files in feeds, in REST answers, or without the block.
	 *
	 * @return void
	 */
	private function test_where_it_does_nothing(): void {
		$html = $this->slider( 'is-preset-hero has-rows' );
		foreach ( array( 'is_feed_mock', 'is_rest_mock', 'is_admin_mock' ) as $request ) {
			$this->new_page( true );
			$GLOBALS[ $request ] = true;
			$this->assert_same( $html, SliderStyles::getInstance()->load( $html ), "Nothing with {$request}" );
		}
		$this->new_page( true );
		$this->assert_same( null, SliderStyles::getInstance()->load( null ), 'Null stays null' );
		wp_styles()->registered = array();
		$this->assert_same( $html, SliderStyles::getInstance()->load( $html ), 'Without the style of the block nothing happens' );
	}
}

( new SliderStylesTest() )->run_all_tests();
