<?php
/**
 * Unit tests for GSlider\Assets\FrontendAssets.
 *
 * Verifies that:
 * 1. FrontendAssets implements Registrable interface and SingletonTrait.
 * 2. register() hooks into WordPress 'enqueue_block_assets'.
 * 3. Frontend assets register Swiper CSS and deferred scripts (WP 6.3+ strategy).
 * 4. fsLightbox script is registered with defer strategy and enqueued neither on a page nor in the admin.
 * 5. Plugin services array contains FrontendAssets::class.
 * 6. Flexi Content loads ZenLightbox only when the slide lightbox is on.
 * 7. ZenLightbox is registered early, and loads only through enqueue_lightbox().
 * 8. The filter gslider_load_lightbox has the last word on loading the lightbox.
 * 9. Image Slider loads ZenLightbox when its markup has a lightbox link, and
 *    the previous lightbox when the filter gslider_legacy_lightbox asks for it.
 *
 * @package GSlider\Tests\Assets
 */

require_once dirname( __DIR__ ) . '/bootstrap.php';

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

global $is_admin_mock;
$is_admin_mock = false;

// Require Core Classes Under Test.
require_once ABSPATH . 'includes/Interfaces/Registrable.php';
require_once ABSPATH . 'includes/Traits/SingletonTrait.php';
require_once ABSPATH . 'includes/Carousel/RequestContext.php';
require_once ABSPATH . 'includes/Carousel/WrapperAttribute.php';
require_once ABSPATH . 'includes/Carousel/LightboxLabels.php';
require_once ABSPATH . 'includes/Assets/FrontendAssets.php';
require_once ABSPATH . 'includes/Plugin.php';

use GSlider\Assets\FrontendAssets;
use GSlider\Carousel\LightboxLabels;
use GSlider\Interfaces\Registrable;
use GSlider\Plugin;

/**
 * Test class for GSlider\Assets\FrontendAssets.
 *
 * @package GSlider\Tests\Assets
 */
class FrontendAssetsTest {

	const ZENLIGHTBOX = [ 'gslider-blocks-zenlightbox-script', 'gslider-blocks-zenlightbox-style' ];
	const VENDORED    = 'gslider-blocks-fslightbox-script';

	/** An Image Slider with a lightbox link, and one without. */
	const LINKED = '<div class="gslider-image-slider-wrapper"><a href="a.jpg" data-fslightbox="gslider-1"><img src="a.jpg"/></a></div>';
	const PLAIN  = '<div class="gslider-image-slider-wrapper" data-slide-lightbox="Desktop"><img src="a.jpg"/></div>';

	/**
	 * Run all test methods in class.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		echo "=== GSlider FrontendAssets Unit Tests ===\n\n";

		$this->test_implements_registrable_and_singleton();
		$this->test_plugin_services_contains_class();
		$this->test_register_hooks();
		$this->test_enqueue_assets_registers_scripts_with_defer();
		$this->test_vendor_scripts_not_registered_twice();
		$this->test_fslightbox_admin_enqueue();
		$this->test_slide_lightbox_enqueue();
		$this->test_zenlightbox_registered();
		$this->test_zenlightbox_files_exist();
		$this->test_zenlightbox_loads_on_demand();
		$this->test_should_load_lightbox();
		$this->test_image_lightbox_enqueue();
		$this->test_legacy_lightbox();
		$this->test_lightbox_only_on_public_pages();

		echo "\nAll FrontendAssets unit tests passed successfully!\n";
	}

	/**
	 * Test 1: Verify FrontendAssets implements Registrable and follows Singleton pattern.
	 *
	 * @return void
	 */
	public function test_implements_registrable_and_singleton(): void {
		$assets = FrontendAssets::getInstance();
		if ( ! ( $assets instanceof Registrable ) ) {
			fwrite( STDERR, "FAIL: FrontendAssets does not implement Registrable interface\n" );
			exit( 1 );
		}
		echo "OK: FrontendAssets implements Registrable interface\n";

		$assets_again = FrontendAssets::getInstance();
		if ( $assets !== $assets_again ) {
			fwrite( STDERR, "FAIL: FrontendAssets does not maintain singleton identity\n" );
			exit( 1 );
		}
		echo "OK: FrontendAssets implements SingletonTrait correctly\n";
	}

	/**
	 * Test 2: Verify Plugin::$services array contains FrontendAssets::class.
	 *
	 * @return void
	 */
	public function test_plugin_services_contains_class(): void {
		$ref = new ReflectionProperty( Plugin::class, 'services' );
		if ( PHP_VERSION_ID < 80100 ) {
			$ref->setAccessible( true );
		}
		$services = $ref->getValue( Plugin::getInstance() );

		if ( ! in_array( FrontendAssets::class, $services, true ) ) {
			fwrite( STDERR, "FAIL: Plugin::\$services array does not contain FrontendAssets::class\n" );
			exit( 1 );
		}
		echo "OK: Plugin::\$services contains FrontendAssets::class\n";
	}

	/**
	 * Test 3: Verify register() registers proper action hook.
	 *
	 * @return void
	 */
	public function test_register_hooks(): void {
		global $wp_actions;

		$assets = FrontendAssets::getInstance();
		$assets->register();

		$has_hook = false;
		if ( ! empty( $wp_actions['enqueue_block_assets'] ) ) {
			foreach ( $wp_actions['enqueue_block_assets'] as $action ) {
				if ( is_array( $action['callback'] ) && $action['callback'][0] instanceof FrontendAssets && 'enqueue_assets' === $action['callback'][1] ) {
					$has_hook = true;
					break;
				}
			}
		}

		if ( ! $has_hook ) {
			fwrite( STDERR, "FAIL: FrontendAssets does not hook enqueue_assets into enqueue_block_assets\n" );
			exit( 1 );
		}
		echo "OK: FrontendAssets hooks into enqueue_block_assets action\n";
	}

	/**
	 * Test 4: Verify Swiper and fsLightbox scripts are registered with modern defer strategy.
	 *
	 * @return void
	 */
	public function test_enqueue_assets_registers_scripts_with_defer(): void {
		global $wp_scripts, $wp_styles, $is_admin_mock;
		$is_admin_mock = false;

		$assets = FrontendAssets::getInstance();
		$assets->enqueue_assets();

		// Swiper Style.
		if ( empty( $wp_styles['gslider-blocks-swiper-style'] ) ) {
			fwrite( STDERR, "FAIL: gslider-blocks-swiper-style is not registered\n" );
			exit( 1 );
		}
		echo "OK: Swiper stylesheet registered successfully\n";

		// GSlider's arrow styles load after Swiper's own, untouched stylesheet.
		if ( empty( $wp_styles['gslider-blocks-swiper-library-style'] ) || ! in_array( 'gslider-blocks-swiper-library-style', $wp_styles['gslider-blocks-swiper-style']['deps'] ?? [], true ) ) {
			fwrite( STDERR, "FAIL: the arrow styles do not depend on Swiper's stylesheet\n" );
			exit( 1 );
		}
		$vendored = (string) file_get_contents( ABSPATH . 'assets/css/swiper-bundle.min.css' );
		if ( '' === $vendored || false !== strpos( $vendored, 'gslider' ) ) {
			fwrite( STDERR, "FAIL: swiper-bundle.min.css is missing or holds GSlider rules; put them in swiper-arrows.css\n" );
			exit( 1 );
		}
		echo "OK: GSlider's arrow styles are separate and load after Swiper's\n";

		// Swiper Script.
		if ( empty( $wp_scripts['gslider-blocks-swiper-script'] ) ) {
			fwrite( STDERR, "FAIL: gslider-blocks-swiper-script is not registered\n" );
			exit( 1 );
		}
		$swiper_args = $wp_scripts['gslider-blocks-swiper-script']['args'];
		if ( ! is_array( $swiper_args ) || empty( $swiper_args['in_footer'] ) || ( $swiper_args['strategy'] ?? null ) !== 'defer' ) {
			fwrite( STDERR, "FAIL: gslider-blocks-swiper-script is missing strategy => defer\n" );
			exit( 1 );
		}
		echo "OK: Swiper script registered with strategy => defer\n";

		// fsLightbox Script.
		if ( empty( $wp_scripts['gslider-blocks-fslightbox-script'] ) ) {
			fwrite( STDERR, "FAIL: gslider-blocks-fslightbox-script is not registered\n" );
			exit( 1 );
		}
		$lightbox_args = $wp_scripts['gslider-blocks-fslightbox-script']['args'];
		if ( ! is_array( $lightbox_args ) || empty( $lightbox_args['in_footer'] ) || ( $lightbox_args['strategy'] ?? null ) !== 'defer' ) {
			fwrite( STDERR, "FAIL: gslider-blocks-fslightbox-script is missing strategy => defer\n" );
			exit( 1 );
		}
		echo "OK: fsLightbox script registered with strategy => defer\n";
	}

	/**
	 * Verify register_vendor_scripts() never re-registers an existing handle.
	 *
	 * @return void
	 */
	public function test_vendor_scripts_not_registered_twice(): void {
		global $wp_scripts, $wp_actions;

		$assets = FrontendAssets::getInstance();
		$assets->register_vendor_scripts();
		$wp_scripts['gslider-blocks-swiper-script']['src'] = 'sentinel';
		$assets->register_vendor_scripts();
		$assets->enqueue_assets();

		if ( 'sentinel' !== $wp_scripts['gslider-blocks-swiper-script']['src'] ) {
			fwrite( STDERR, "FAIL: gslider-blocks-swiper-script was registered twice\n" );
			exit( 1 );
		}
		echo "OK: Vendor scripts are registered only once\n";

		$assets->register();
		$hooked = false;
		foreach ( $wp_actions['init'] ?? [] as $action ) {
			if ( is_array( $action['callback'] ) && $action['callback'][0] instanceof FrontendAssets && 'register_vendor_scripts' === $action['callback'][1] && 5 === $action['priority'] ) {
				$hooked = true;
			}
		}
		if ( ! $hooked ) {
			fwrite( STDERR, "FAIL: register_vendor_scripts is not hooked on init priority 5\n" );
			exit( 1 );
		}
		echo "OK: register_vendor_scripts hooked on init:5 (before block registration)\n";
	}

	/**
	 * Test 5: Verify fsLightbox script is enqueued neither on a page nor in the admin.
	 *
	 * @return void
	 */
	public function test_fslightbox_admin_enqueue(): void {
		global $enqueued_scripts, $is_admin_mock;

		$enqueued_scripts = [];
		$is_admin_mock    = false;

		$assets = FrontendAssets::getInstance();
		$assets->enqueue_assets();

		if ( isset( $enqueued_scripts['gslider-blocks-fslightbox-script'] ) ) {
			fwrite( STDERR, "FAIL: fsLightbox script was enqueued on frontend\n" );
			exit( 1 );
		}
		echo "OK: fsLightbox script is not enqueued on frontend\n";

		$is_admin_mock = true;
		$assets->enqueue_assets();

		if ( isset( $enqueued_scripts['gslider-blocks-fslightbox-script'] ) ) {
			fwrite( STDERR, "FAIL: fsLightbox script was enqueued in admin\n" );
			exit( 1 );
		}
		echo "OK: fsLightbox script is not enqueued in admin\n";

		$is_admin_mock = false;
	}

	/**
	 * Test 6: Verify Flexi Content loads ZenLightbox only when the slide lightbox is on.
	 *
	 * @return void
	 */
	public function test_slide_lightbox_enqueue(): void {
		global $enqueued_scripts, $wp_filters;

		$assets = FrontendAssets::getInstance();
		$assets->register();

		$hooked = false;
		foreach ( $wp_filters['render_block_gslider-blocks/flexi-content'] ?? [] as $filter ) {
			if ( is_array( $filter['callback'] ) && $filter['callback'][0] instanceof FrontendAssets && 'enqueue_slide_lightbox' === $filter['callback'][1] && 2 === $filter['accepted_args'] ) {
				$hooked = true;
			}
		}
		if ( ! $hooked ) {
			fwrite( STDERR, "FAIL: enqueue_slide_lightbox is not hooked on render_block_gslider-blocks/flexi-content\n" );
			exit( 1 );
		}
		echo "OK: enqueue_slide_lightbox hooked on render_block_gslider-blocks/flexi-content\n";

		$html   = '<div class="gslider-flexi-content-wrapper"><img src="a.jpg"/></div>';
		$on     = [ 'enableSlideLightbox' => [ 'Desktop' => false, 'Tablet' => false, 'Mobile' => true ] ];
		$labels = str_replace( '<div', '<div data-gslider-lightbox-labels="' . htmlspecialchars( json_encode( LightboxLabels::labels() ), ENT_QUOTES ) . '"', $html );
		$render = static function ( ?string $content, array $attrs ) use ( $assets ): array {
			global $enqueued_scripts, $enqueued_styles;
			$enqueued_scripts = [];
			$enqueued_styles  = [];
			$out              = $assets->enqueue_slide_lightbox( $content, [ 'blockName' => 'gslider-blocks/flexi-content', 'attrs' => $attrs ] );
			return [ null === $out ? null : html_entity_decode( $out ), array_merge( array_keys( $enqueued_scripts ), array_keys( $enqueued_styles ) ) ];
		};

		foreach ( [ [], [ 'enableSlideLightbox' => [ 'Desktop' => false, 'Tablet' => false, 'Mobile' => false ] ], [ 'enableSlideLightbox' => 'true' ] ] as $attrs ) {
			$this->check( [ $html, [] ] === $render( $html, $attrs ), 'With the slide lightbox off nothing loads and the markup is unchanged' );
		}
		$this->check( [ html_entity_decode( $labels ), self::ZENLIGHTBOX ] === $render( $html, $on ), 'On for any device, both ZenLightbox files load, the previous script does not, and the wrapper gets the labels' );

		add_filter( 'gslider_legacy_lightbox', '__return_true' );
		$this->check( [ str_replace( '<div', '<div data-gslider-legacy-lightbox', $html ), [ self::VENDORED ] ] === $render( $html, $on ), 'gslider_legacy_lightbox brings back the previous one' );
		remove_all_filters( 'gslider_legacy_lightbox' );

		add_filter( 'gslider_load_lightbox', '__return_false' );
		$this->check( [ $html, [] ] === $render( $html, $on ), 'gslider_load_lightbox keeps it off' );
		remove_all_filters( 'gslider_load_lightbox' );
		add_filter( 'gslider_load_lightbox', '__return_true' );
		$this->check( [ null, self::ZENLIGHTBOX ] === $render( null, [] ), 'and loads it, where null stays null' );
		remove_all_filters( 'gslider_load_lightbox' );

		foreach ( [ 'is_rest_mock' => 'a REST response', 'is_feed_mock' => 'a feed' ] as $mock => $place ) {
			$GLOBALS[ $mock ] = true;
			$this->check( [ $html, [] ] === $render( $html, $on ), "In {$place} the markup is unchanged and nothing loads" );
			$GLOBALS[ $mock ] = false;
		}
	}

	/**
	 * Exit unless a condition holds.
	 *
	 * @param bool   $condition Condition.
	 * @param string $message   What is true when it holds.
	 * @return void
	 */
	private function check( bool $condition, string $message ): void {
		if ( ! $condition ) {
			fwrite( STDERR, "FAIL: {$message}\n" );
			exit( 1 );
		}
		echo "OK: {$message}\n";
	}

	/**
	 * Test 7: Verify the ZenLightbox handles exist after register_vendor_scripts() alone, once.
	 *
	 * @return void
	 */
	public function test_zenlightbox_registered(): void {
		global $wp_scripts, $wp_styles;

		$assets = FrontendAssets::getInstance();
		unset(
			$wp_scripts['gslider-blocks-zenlightbox-script'],
			wp_scripts()->registered['gslider-blocks-zenlightbox-script'],
			$wp_styles['gslider-blocks-zenlightbox-style']
		);
		$assets->register_vendor_scripts();

		$script = $wp_scripts['gslider-blocks-zenlightbox-script'] ?? [];
		$this->check( GSLIDER_PLUGIN_URL . 'assets/js/zenlightbox.min.js' === ( $script['src'] ?? null ), 'The ZenLightbox script is registered with its file' );
		$this->check( [ 'gslider-blocks-swiper-script' ] === $script['deps'], 'It loads after Swiper and nothing else' );
		$this->check( [ 'in_footer' => true, 'strategy' => 'defer' ] === $script['args'], 'It is deferred and in the footer' );
		$this->check( GSLIDER_VERSION === $script['ver'], 'It has the version of the plugin' );

		$style = $wp_styles['gslider-blocks-zenlightbox-style'] ?? [];
		$this->check( GSLIDER_PLUGIN_URL . 'assets/css/zenlightbox.min.css' === ( $style['src'] ?? null ), 'The ZenLightbox stylesheet is registered with its file' );
		$this->check( [] === $style['deps'] && GSLIDER_VERSION === $style['ver'], 'It has no dependency and the version of the plugin' );
		$this->check( [] === $wp_scripts['gslider-blocks-fslightbox-script']['deps'], 'The fsLightbox script still has no dependency' );

		$wp_scripts['gslider-blocks-zenlightbox-script']['src'] = 'sentinel';
		$wp_styles['gslider-blocks-zenlightbox-style']['src']   = 'sentinel';
		$assets->register_vendor_scripts();
		$assets->enqueue_assets();
		$this->check(
			'sentinel' === $wp_scripts['gslider-blocks-zenlightbox-script']['src'] && 'sentinel' === $wp_styles['gslider-blocks-zenlightbox-style']['src'],
			'Neither handle is registered twice'
		);
	}

	/**
	 * Test 7: Verify the plugin ships both files.
	 *
	 * @return void
	 */
	public function test_zenlightbox_files_exist(): void {
		foreach ( [ 'assets/js/zenlightbox.min.js', 'assets/css/zenlightbox.min.css' ] as $file ) {
			$this->check( is_file( ABSPATH . $file ) && filesize( ABSPATH . $file ) > 0, "{$file} is there" );
		}
	}

	/**
	 * Test 7: Verify that only enqueue_lightbox() loads ZenLightbox.
	 *
	 * @return void
	 */
	public function test_zenlightbox_loads_on_demand(): void {
		global $enqueued_scripts, $enqueued_styles, $is_admin_mock;

		$enqueued_scripts = [];
		$enqueued_styles  = [];
		$assets           = FrontendAssets::getInstance();
		$is_loaded        = static function () {
			global $enqueued_scripts, $enqueued_styles;
			return [
				isset( $enqueued_scripts['gslider-blocks-zenlightbox-script'] ),
				isset( $enqueued_styles['gslider-blocks-zenlightbox-style'] ),
			];
		};

		$assets->enqueue_assets();
		$is_admin_mock = true;
		$assets->enqueue_assets();
		$is_admin_mock = false;
		$this->check( [ false, false ] === $is_loaded(), 'ZenLightbox loads neither on the front end nor in the admin' );

		$assets->enqueue_lightbox();
		$this->check( [ true, true ] === $is_loaded(), 'enqueue_lightbox() loads its script and its stylesheet' );
	}

	/**
	 * Test 8: Verify should_load_lightbox() gives the answer of the block, or of the filter.
	 *
	 * @return void
	 */
	public function test_should_load_lightbox(): void {
		global $enqueued_scripts, $enqueued_styles;

		$enqueued_scripts = [];
		$enqueued_styles  = [];
		$assets           = FrontendAssets::getInstance();
		$block            = [ 'blockName' => 'a/b', 'attrs' => [ 'c' => 1 ] ];

		$this->check(
			true === $assets->should_load_lightbox( true, '<a></a>', $block ) && false === $assets->should_load_lightbox( false, null, $block ),
			'Without a filter the answer of the block counts'
		);

		$given  = [];
		$answer = null;
		add_filter(
			'gslider_load_lightbox',
			static function ( ...$args ) use ( &$given, &$answer ) {
				$given = $args;
				return $answer;
			},
			10,
			3
		);
		foreach ( [ [ true, true ], [ false, false ], [ '1', true ], [ 0, false ], [ null, false ] ] as list( $answer, $expected ) ) {
			$this->check( $expected === $assets->should_load_lightbox( ! $expected, '<a></a>', $block ), 'The filter has the last word: ' . var_export( $answer, true ) );
		}
		$this->check( [ true, '<a></a>', $block ] === $given, 'The filter gets the answer, the markup and the block' );
		remove_all_filters( 'gslider_load_lightbox' );

		$this->check( [] === $enqueued_scripts && [] === $enqueued_styles, 'Asking loads nothing' );
	}

	/**
	 * Run a block through enqueue_image_lightbox() and tell what it loaded.
	 *
	 * @param string|null $html  Rendered markup.
	 * @param array       $attrs Block attributes.
	 * @return array{0: string|null, 1: string[]} The markup, and the lightbox handles.
	 */
	private function render_image_slider( ?string $html, array $attrs = [] ): array {
		global $enqueued_scripts, $enqueued_styles;

		$enqueued_scripts = [];
		$enqueued_styles  = [];
		$out              = FrontendAssets::getInstance()->enqueue_image_lightbox( $html, [ 'attrs' => $attrs ] );

		return [ $out, array_merge( array_keys( $enqueued_scripts ), array_keys( $enqueued_styles ) ) ];
	}

	/**
	 * Test 9: Verify Image Slider loads ZenLightbox only when its markup has a lightbox link.
	 *
	 * @return void
	 */
	public function test_image_lightbox_enqueue(): void {
		global $wp_filters;

		FrontendAssets::getInstance()->register();

		$hooks = array_filter(
			$wp_filters['render_block_gslider-blocks/image-slider'] ?? [],
			static function ( $filter ) {
				return is_array( $filter['callback'] ) && $filter['callback'][0] instanceof FrontendAssets && 'enqueue_image_lightbox' === $filter['callback'][1] && 2 === $filter['accepted_args'];
			}
		);
		$this->check( [] !== $hooks, 'enqueue_image_lightbox is hooked on render_block_gslider-blocks/image-slider with two arguments' );

		$labels = ' data-gslider-lightbox-labels="' . htmlspecialchars( json_encode( LightboxLabels::labels() ), ENT_QUOTES ) . '"';
		$marked = static function ( string $html ) use ( $labels ): string {
			return str_replace( '<div', '<div' . $labels, $html );
		};
		$loads  = function ( ?string $html, array $attrs = [] ) use ( $marked ): bool {
			list( $out, $handles ) = $this->render_image_slider( $html, $attrs );
			if ( [] === $handles ) {
				$this->check( $html === $out, 'The markup comes back unchanged' );
				return false;
			}
			$this->check( self::ZENLIGHTBOX === $handles, 'Both ZenLightbox files load and the previous script does not' );
			$this->check( html_entity_decode( $marked( $html ) ) === html_entity_decode( $out ), 'The wrapper gets the labels and nothing else changes' );
			return true;
		};

		$on = [ 'Desktop' => true, 'Tablet' => false, 'Mobile' => false ];
		$this->check( $loads( self::LINKED, [ 'enableLightbox' => $on ] ), 'A lightbox link loads the lightbox' );
		$this->check( $loads( self::LINKED, [ 'enableLightbox' => true ] ), 'So does one saved before 1.2.2, with one switch for all devices' );
		$this->check( $loads( str_replace( 'gslider-1', '', self::LINKED ) ), 'So does one of a block without an ID' );
		$this->check( $loads( '<style>.gslider-image-slider-wrapper{color:red}</style>' . self::LINKED ), 'The style element before the slider does not get the labels' );
		$this->check( ! $loads( self::PLAIN ), 'A slider without a lightbox link does not' );
		$this->check( ! $loads( self::PLAIN, [ 'enableLightbox' => $on ] ), 'Nor does one with the lightbox on and no link, such as a slider of videos' );
		$this->check( ! $loads( '' ) && ! $loads( null ), 'Nor does an empty block' );

		add_filter( 'gslider_load_lightbox', '__return_true' );
		$this->check( $loads( self::PLAIN ), 'The filter loads the lightbox for a slider without a link' );
		$this->check( [ null, self::ZENLIGHTBOX ] === $this->render_image_slider( null ), 'Null stays null when the filter loads it' );
		remove_all_filters( 'gslider_load_lightbox' );
		add_filter( 'gslider_load_lightbox', '__return_false' );
		$this->check( ! $loads( self::LINKED ), 'The filter keeps it off for a slider with one' );
		remove_all_filters( 'gslider_load_lightbox' );
	}

	/**
	 * Test 10: Verify gslider_legacy_lightbox brings back the previous lightbox.
	 *
	 * @return void
	 */
	public function test_legacy_lightbox(): void {
		$given  = [];
		$answer = true;
		$block  = [ 'attrs' => [ 'enableLightbox' => true ] ];
		add_filter(
			'gslider_legacy_lightbox',
			static function ( ...$args ) use ( &$given, &$answer ) {
				$given = $args;
				return $answer;
			},
			10,
			3
		);
		$flagged = str_replace( '<div', '<div data-gslider-legacy-lightbox', self::LINKED );
		$this->check( [ $flagged, [ self::VENDORED ] ] === $this->render_image_slider( self::LINKED, $block['attrs'] ), 'With the filter only the previous script loads, and the wrapper gets the flag and no labels' );
		$this->check( [ false, self::LINKED, $block ] === $given, 'The filter gets false, the markup and the block' );

		$answer = '1';
		$this->check( [ self::VENDORED ] === $this->render_image_slider( self::LINKED )[1], 'An answer that is not a boolean is cast to true' );
		$answer = null;
		$this->check( self::ZENLIGHTBOX === $this->render_image_slider( self::LINKED )[1], 'And one to false' );

		$answer = true;
		$given  = [];
		$this->check( [ self::PLAIN, [] ] === $this->render_image_slider( self::PLAIN ) && [] === $given, 'A slider without a lightbox link is not asked about' );
		add_filter( 'gslider_load_lightbox', '__return_false' );
		$this->check( [ self::LINKED, [] ] === $this->render_image_slider( self::LINKED ), 'gslider_load_lightbox answering false wins' );
		remove_all_filters( 'gslider_load_lightbox' );
		add_filter( 'gslider_load_lightbox', '__return_true' );
		$this->check( [ null, [ self::VENDORED ] ] === $this->render_image_slider( null ), 'Null stays null' );
		remove_all_filters( 'gslider_load_lightbox' );
		remove_all_filters( 'gslider_legacy_lightbox' );
	}

	/**
	 * Test 11: Verify nothing is loaded or marked outside a public page.
	 *
	 * @return void
	 */
	public function test_lightbox_only_on_public_pages(): void {
		foreach ( [ 'is_admin_mock' => 'the admin', 'is_rest_mock' => 'a REST response', 'is_feed_mock' => 'a feed' ] as $mock => $place ) {
			$GLOBALS[ $mock ] = true;
			$this->check( [ self::LINKED, [] ] === $this->render_image_slider( self::LINKED ), "In {$place} the markup is unchanged and nothing loads" );
			add_filter( 'gslider_legacy_lightbox', '__return_true' );
			$this->check( [ self::LINKED, [] ] === $this->render_image_slider( self::LINKED ), "Nor does it with the previous lightbox in {$place}" );
			remove_all_filters( 'gslider_legacy_lightbox' );
			$GLOBALS[ $mock ] = false;
		}
	}
}

// Standalone execution entrypoint.
( new FrontendAssetsTest() )->run_all_tests();
