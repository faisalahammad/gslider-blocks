<?php
/**
 * Unit tests for GSlider\Classes\RegistrationPatterns.
 *
 * Verifies that:
 * 1. RegistrationPatterns implements Registrable interface and SingletonTrait.
 * 2. register() hooks into WordPress 'init'.
 * 3. register_patterns() registers the 'gslider-blocks' category.
 * 4. All curated starter patterns are registered with valid metadata and content.
 * 5. Plugin services array contains RegistrationPatterns::class.
 * 6. File-based directory architecture exists and contains bundled patterns.
 * 7. Every bundled pattern file has complete entries in get_pattern_translations().
 *
 * @package GSlider\Tests\Classes
 */

require_once dirname( __DIR__ ) . '/bootstrap.php';

global $is_admin_mock;
$is_admin_mock = false;

if ( ! function_exists( 'plugins_url' ) ) {
	function plugins_url( $path = '', $plugin = '' ) {
		return 'https://example.com/wp-content/plugins/gslider-blocks/' . ltrim( $path, '/' );
	}
}

// Require Core Classes Under Test
require_once ABSPATH . 'includes/Interfaces/Registrable.php';
require_once ABSPATH . 'includes/Traits/SingletonTrait.php';
require_once ABSPATH . 'includes/Classes/RegistrationPatterns.php';
require_once ABSPATH . 'includes/Plugin.php';

use GSlider\Classes\RegistrationPatterns;
use GSlider\Interfaces\Registrable;
use GSlider\Plugin;

/**
 * Test class for GSlider\Classes\RegistrationPatterns.
 */
class RegistrationPatternsTest {

	/**
	 * Run all test methods in class.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		echo "=== GSlider Blocks Patterns Registration Tests ===\n\n";

		$this->test_implements_registrable_and_singleton();
		$this->test_plugin_services_contains_class();
		$this->test_register_hooks_into_init();
		$this->test_register_patterns_registers_category_and_patterns();
		$this->test_curated_starter_patterns();
		$this->test_directory_architecture_and_translations();
		$this->test_woocommerce_pattern_needs_woocommerce();
		$this->test_shop_section_patterns();

		echo "\nAll GSlider Block Patterns Registration tests passed successfully!\n";
	}

	/**
	 * Test 1 & 2: Verify RegistrationPatterns implements Registrable and follows Singleton pattern.
	 *
	 * @return void
	 */
	public function test_implements_registrable_and_singleton(): void {
		$patterns = RegistrationPatterns::getInstance();
		if ( ! ( $patterns instanceof Registrable ) ) {
			fwrite( STDERR, "FAIL: RegistrationPatterns does not implement Registrable interface\n" );
			exit( 1 );
		}
		echo "OK: RegistrationPatterns implements Registrable interface\n";

		$patterns_again = RegistrationPatterns::getInstance();
		if ( $patterns !== $patterns_again ) {
			fwrite( STDERR, "FAIL: RegistrationPatterns getInstance() returned different instances\n" );
			exit( 1 );
		}
		echo "OK: RegistrationPatterns follows Singleton pattern\n";
	}

	/**
	 * Test 3: Verify Plugin services array includes RegistrationPatterns::class.
	 *
	 * @return void
	 */
	public function test_plugin_services_contains_class(): void {
		$plugin_reflection = new ReflectionClass( Plugin::class );
		$services_property = $plugin_reflection->getProperty( 'services' );
		if ( PHP_VERSION_ID < 80100 ) {
			$services_property->setAccessible( true );
		}

		$plugin_instance = Plugin::getInstance();
		$services        = $services_property->getValue( $plugin_instance );

		if ( ! in_array( RegistrationPatterns::class, $services, true ) ) {
			fwrite( STDERR, "FAIL: RegistrationPatterns::class is not registered in Plugin::\$services\n" );
			exit( 1 );
		}
		echo "OK: Plugin services array contains RegistrationPatterns::class\n";
	}

	/**
	 * Test 4: Verify register() hooks into WordPress 'init'.
	 *
	 * @return void
	 */
	public function test_register_hooks_into_init(): void {
		global $wp_actions;
		$patterns = RegistrationPatterns::getInstance();
		$patterns->register();

		$has_init_hook = false;
		foreach ( $wp_actions['init'] ?? [] as $hook_entry ) {
			if (
				is_array( $hook_entry['callback'] ) &&
				$hook_entry['callback'][0] === $patterns &&
				$hook_entry['callback'][1] === 'register_patterns'
			) {
				$has_init_hook = true;
				break;
			}
		}

		if ( ! $has_init_hook ) {
			fwrite( STDERR, "FAIL: RegistrationPatterns::register() did not hook register_patterns into 'init'\n" );
			exit( 1 );
		}
		echo "OK: RegistrationPatterns hooks register_patterns into WordPress 'init'\n";
	}

	/**
	 * Test 5: Verify patterns and category registration.
	 *
	 * @return void
	 */
	public function test_register_patterns_registers_category_and_patterns(): void {
		global $wp_block_patterns, $wp_pattern_categories, $is_admin_mock;
		$patterns = RegistrationPatterns::getInstance();

		$wp_block_patterns     = [];
		$wp_pattern_categories = [];
		$is_admin_mock         = false;

		$patterns->register_patterns();

		if ( ! isset( $wp_pattern_categories['gslider-blocks'] ) ) {
			fwrite( STDERR, "FAIL: Pattern category 'gslider-blocks' was not registered\n" );
			exit( 1 );
		}

		$category_props = $wp_pattern_categories['gslider-blocks'];
		if ( empty( $category_props['label'] ) || $category_props['label'] !== 'GSlider Blocks' ) {
			fwrite( STDERR, "FAIL: Pattern category 'gslider-blocks' label mismatch\n" );
			exit( 1 );
		}

		if ( count( $wp_block_patterns ) < 5 ) {
			fwrite( STDERR, "FAIL: Expected at least 5 registered patterns, found " . count( $wp_block_patterns ) . "\n" );
			exit( 1 );
		}
		echo "OK: Patterns and categories are registered on 'init' for any request type\n";
	}

	/**
	 * Test 5: Verify Registered Curated Patterns.
	 *
	 * @return void
	 */
	public function test_curated_starter_patterns(): void {
		global $wp_block_patterns;
		$expected_patterns = [
			'gslider-blocks/full-width-hero-slider'       => [
				'slug'  => 'image-slider',
				'title' => 'Full-Width Hero Slider',
				'cat'   => 'header',
			],
			'gslider-blocks/product-showcase-carousel'    => [
				'slug'  => 'image-slider',
				'title' => 'Image Showcase Carousel',
				'cat'   => 'gallery',
			],
			'gslider-blocks/thumbnail-gallery'             => [
				'slug'  => 'image-slider',
				'title' => 'Thumbnail Gallery',
				'cat'   => 'gallery',
			],
			'gslider-blocks/unfolding-panels'              => [
				'slug'  => 'image-slider',
				'title' => 'Unfolding Panels',
				'cat'   => 'gallery',
			],
			'gslider-blocks/social-proof-testimonial-cards' => [
				'slug'  => 'testimonial',
				'title' => 'Social Proof Testimonial Cards',
				'cat'   => 'testimonials',
			],
			'gslider-blocks/partner-brand-logo-carousel'  => [
				'slug'  => 'logo-carousel',
				'title' => 'Partner Brand Logo Carousel',
				'cat'   => 'clients',
			],
			'gslider-blocks/content-hero-slider'          => [
				'slug'  => 'base',
				'title' => 'Content Hero Slider',
				'cat'   => 'call-to-action',
			],
		];

		// These blocks are rendered in PHP, so each pattern is a single self-closing block comment.
		$rendered_patterns = [
			'gslider-blocks/breaking-news-ticker'       => [ 'Breaking News Ticker', 'news-ticker' ],
			'gslider-blocks/before-after-comparison'    => [ 'Before/After Comparison', 'before-after' ],
			'gslider-blocks/before-after-case-card'     => [ 'Before/After Case Card', 'before-after' ],
			'gslider-blocks/before-after-case-carousel' => [ 'Before/After Case Carousel', 'before-after' ],
		];
		foreach ( $rendered_patterns as $pattern_name => list( $title, $block ) ) {
			$pat = $wp_block_patterns[ $pattern_name ] ?? null;
			if ( ! is_array( $pat ) || $title !== $pat['title'] || ! in_array( 'gslider-blocks', $pat['categories'], true ) ) {
				fwrite( STDERR, "FAIL: Pattern '$pattern_name' was not registered with its title and category\n" );
				exit( 1 );
			}
			if ( 0 !== strpos( $pat['content'], "<!-- wp:gslider-blocks/$block " ) || '/-->' !== substr( $pat['content'], -4 ) ) {
				fwrite( STDERR, "FAIL: Pattern '$pattern_name' is not one self-closing $block block\n" );
				exit( 1 );
			}
			echo "OK: $title pattern registers one self-closing $block block\n";
		}

		foreach ( $expected_patterns as $pattern_name => $expected ) {
			if ( ! isset( $wp_block_patterns[ $pattern_name ] ) ) {
				fwrite( STDERR, "FAIL: Expected pattern '$pattern_name' was not registered\n" );
				exit( 1 );
			}

			$pat = $wp_block_patterns[ $pattern_name ];

			if ( empty( $pat['title'] ) || $expected['title'] !== $pat['title'] ) {
				fwrite( STDERR, "FAIL: Pattern '$pattern_name' title mismatch\n" );
				exit( 1 );
			}

			if ( ! in_array( 'gslider-blocks', $pat['categories'], true ) ||
				! in_array( $expected['cat'], $pat['categories'], true ) ) {
				fwrite( STDERR, "FAIL: Pattern '$pattern_name' missing required categories\n" );
				exit( 1 );
			}

			if ( empty( $pat['keywords'] ) || ! is_array( $pat['keywords'] ) ) {
				fwrite( STDERR, "FAIL: Pattern '$pattern_name' has invalid or empty keywords\n" );
				exit( 1 );
			}

			$content          = $pat['content'];
			$expected_opening = '<!-- wp:gslider-blocks/' . $expected['slug'];
			$expected_closing = '<!-- /wp:gslider-blocks/' . $expected['slug'] . ' -->';

			if ( 0 !== strpos( $content, $expected_opening ) ) {
				fwrite( STDERR, "FAIL: Pattern '$pattern_name' content does not start with '$expected_opening'\n" );
				exit( 1 );
			}

			if ( substr( $content, -strlen( $expected_closing ) ) !== $expected_closing ) {
				fwrite( STDERR, "FAIL: Pattern '$pattern_name' content does not end with '$expected_closing'\n" );
				exit( 1 );
			}

			if ( false === strpos( $content, 'data-swiper-settings' ) ) {
				fwrite( STDERR, "FAIL: Pattern '$pattern_name' content missing 'data-swiper-settings' attribute\n" );
				exit( 1 );
			}

			echo esc_html( "OK: Pattern '$pattern_name' verified (title, categories, keywords, and valid Gutenberg markup)\n" );
		}
	}

	/**
	 * Test 6 & 7: Verify File-Based Directory Architecture & Translations.
	 *
	 * @return void
	 */
	public function test_directory_architecture_and_translations(): void {
		$patterns     = RegistrationPatterns::getInstance();
		$patterns_dir = $patterns->get_patterns_dir();

		if ( ! is_dir( $patterns_dir ) ) {
			fwrite( STDERR, "FAIL: Patterns directory '$patterns_dir' does not exist\n" );
			exit( 1 );
		}
		echo esc_html( "OK: Patterns directory exists at $patterns_dir\n" );

		$pattern_files = glob( $patterns_dir . '/*.php' );
		if ( count( $pattern_files ) < 5 ) {
			fwrite( STDERR, "FAIL: Expected at least 5 pattern files in '$patterns_dir', found " . count( $pattern_files ) . "\n" );
			exit( 1 );
		}

		$ref = new ReflectionMethod( $patterns, 'get_pattern_translations' );
		if ( PHP_VERSION_ID < 80100 ) {
			$ref->setAccessible( true );
		}
		$translations = $ref->invoke( $patterns );

		foreach ( $pattern_files as $file ) {
			$slug = 'gslider-blocks/' . basename( $file, '.php' );
			if ( ! isset( $translations[ $slug ] ) ) {
				fwrite( STDERR, "FAIL: Bundled pattern file '" . basename( $file ) . "' has no entry in get_pattern_translations() for slug '$slug'\n" );
				exit( 1 );
			}
			if ( empty( $translations[ $slug ]['title'] ) || empty( $translations[ $slug ]['description'] ) || empty( $translations[ $slug ]['keywords'] ) ) {
				fwrite( STDERR, "FAIL: Bundled pattern '$slug' has incomplete translation metadata in get_pattern_translations()\n" );
				exit( 1 );
			}
		}
		echo "OK: All " . count( $pattern_files ) . " bundled pattern files have complete entries in get_pattern_translations()\n";
	}

	/**
	 * The WooCommerce pattern registers only while WooCommerce runs; a
	 * pattern that needs an unknown plugin never registers.
	 *
	 * @return void
	 */
	public function test_woocommerce_pattern_needs_woocommerce(): void {
		$patterns = RegistrationPatterns::getInstance();
		$file     = $patterns->get_patterns_dir() . '/woocommerce-best-sellers-carousel.php';

		foreach ( glob( $patterns->get_patterns_dir() . '/woocommerce-*.php' ) as $woo_file ) {
			if ( null !== $patterns->parse_pattern_file( $woo_file ) ) {
				fwrite( STDERR, 'FAIL: ' . basename( $woo_file ) . " registered without WooCommerce\n" );
				exit( 1 );
			}
		}
		echo "OK: The WooCommerce patterns are absent without WooCommerce\n";

		if ( ! class_exists( 'WooCommerce', false ) ) {
			eval( 'class WooCommerce {}' ); // phpcs:ignore Squiz.PHP.Eval.Discouraged -- Stands in for the WooCommerce class in this test.
		}
		$pattern = $patterns->parse_pattern_file( $file );
		if ( ! is_array( $pattern ) || 'gslider-blocks/woocommerce-best-sellers-carousel' !== $pattern['slug'] || 0 !== strpos( $pattern['content'], '<!-- wp:gslider-blocks/product-carousel ' ) || '/-->' !== substr( $pattern['content'], -4 ) ) {
			fwrite( STDERR, "FAIL: The WooCommerce pattern is not one self-closing product-carousel block\n" );
			exit( 1 );
		}
		if ( false === strpos( $pattern['content'], '"productSource":"best_selling"' ) ) {
			fwrite( STDERR, "FAIL: The WooCommerce pattern does not show the best sellers\n" );
			exit( 1 );
		}
		echo "OK: With WooCommerce it registers one product-carousel block of the best sellers\n";

		$tmp = tempnam( sys_get_temp_dir(), 'gslider-pattern' ) . '.php';
		file_put_contents( $tmp, "<?php\n/**\n * Title: Needs Another\n * Slug: gslider-blocks/needs-another\n * Requires Plugins: some-other-plugin\n */\n?>\n<!-- wp:paragraph --><p>x</p><!-- /wp:paragraph -->" );
		$other = $patterns->parse_pattern_file( $tmp );
		unlink( $tmp );
		if ( null !== $other ) {
			fwrite( STDERR, "FAIL: A pattern for an unknown plugin registered\n" );
			exit( 1 );
		}
		echo "OK: A pattern for an unknown plugin stays out\n";
	}

	/**
	 * The shop section patterns (#1104): each is one product-carousel block
	 * with its source and preset, translated, with no block ID so the editor
	 * gives it the preset's look; Related products suits the single product
	 * template.
	 *
	 * @return void
	 */
	public function test_shop_section_patterns(): void {
		$patterns = RegistrationPatterns::getInstance();
		$expected = array(
			'woocommerce-new-arrivals-carousel'      => array( 'latest', 'studio' ),
			'woocommerce-on-sale-countdown-carousel' => array( 'on_sale', 'big-sale' ),
			'woocommerce-best-sellers-carousel'      => array( 'best_selling', 'studio' ),
			'woocommerce-featured-product-hero'      => array( 'featured', 'launch' ),
			'woocommerce-related-products-carousel'  => array( 'related', 'studio' ),
			'woocommerce-shop-by-price-carousel'     => array( 'latest', 'studio' ),
		);
		$files = array_map(
			static function ( $file ) {
				return basename( $file, '.php' );
			},
			glob( $patterns->get_patterns_dir() . '/woocommerce-*.php' )
		);
		sort( $files );
		$names = array_keys( $expected );
		sort( $names );
		if ( $files !== $names ) {
			fwrite( STDERR, 'FAIL: The WooCommerce patterns are not the six shop sections: ' . implode( ', ', $files ) . "\n" );
			exit( 1 );
		}

		foreach ( $expected as $name => $want ) {
			$pattern = $patterns->parse_pattern_file( $patterns->get_patterns_dir() . '/' . $name . '.php' );
			$block   = is_array( $pattern ) && preg_match( '/^<!-- wp:gslider-blocks\/product-carousel (\{.*\}) \/-->$/', $pattern['content'], $match ) ? json_decode( $match[1], true ) : null;
			if ( ! is_array( $block ) ) {
				fwrite( STDERR, "FAIL: {$name} is not one self-closing product-carousel block\n" );
				exit( 1 );
			}
			if ( $want[0] !== ( $block['productSource'] ?? '' ) || $want[1] !== ( $block['presetStyle'] ?? '' ) ) {
				fwrite( STDERR, "FAIL: {$name} does not show {$want[0]} with the {$want[1]} preset\n" );
				exit( 1 );
			}
			if ( '' !== $want[1] && isset( $block['blockId'] ) ) {
				fwrite( STDERR, "FAIL: {$name} has a block ID, so the editor would not give it its preset's look\n" );
				exit( 1 );
			}
			if ( '' === (string) $pattern['description'] || $pattern['title'] === $name ) {
				fwrite( STDERR, "FAIL: {$name} has no title or description\n" );
				exit( 1 );
			}
			$templates = $pattern['templateTypes'] ?? array();
			if ( ( 'woocommerce-related-products-carousel' === $name ? array( 'single-product' ) : array() ) !== $templates ) {
				fwrite( STDERR, "FAIL: {$name} has the wrong template types\n" );
				exit( 1 );
			}
		}
		echo "OK: The six shop section patterns show their sources and presets\n";
	}
}

// Standalone execution entrypoint
( new RegistrationPatternsTest() )->run_all_tests();
