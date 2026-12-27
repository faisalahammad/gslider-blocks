<?php
/**
 * Unit tests for GSlider\Blocks\ProductCarousel\ProductCarouselRenderer.
 *
 * Verifies that:
 * 1. On a site without WooCommerce the block prints nothing, whatever its attributes.
 * 2. A block with only defaults prints the queried products as a carousel with
 *    the shared wrapper, Swiper settings, arrows and pagination.
 * 3. No matching product prints nothing, or the block's escaped message.
 * 4. Arrows, pagination, loop, autoplay and the pause button each follow their setting.
 * 5. Peek shows part of the next product only on the devices where it is on.
 * 6. Inside arrows and pagination go inside the slider; two blocks keep their own selectors.
 * 7. The query follows the block and never prints more than 30 products,
 *    and the global post is left as it was.
 * 8. The ItemList structured data prints after the carousel only when switched on.
 * 9. Card parts print when they show on any device; equal heights are on unless switched off.
 * 10. The marquee and the desktop grid / mobile carousel modes; an unknown mode is the standard carousel.
 * 11. Effects and direction follow Post Carousel's rules for card layouts.
 * 12. The thumbnail strip lists the products by name, in slide order, and only where it can run.
 * 13. Centred slides and free scroll are off by default and follow their settings.
 * 14. Images load lazily; above the fold, the first view loads at once with a high
 *     priority; optional feature scripts load only for the features that are on.
 * 15. Related products relate to the product of the block's `postId` context.
 * 16. Cross-sells on the cart page come from the cart and keep the page out of page caches.
 * 17. The slides move in 500ms unless the block sets its own speed; one card per arrow press.
 *
 * Case 1 needs a site without WooCommerce, so this file runs itself again in
 * a child process without the WooCommerce stubs for that case.
 *
 * @package GSlider\Tests\Blocks\ProductCarousel
 */

$gslider_without_wc = '1' === getenv( 'GSLIDER_TEST_WITHOUT_WC' );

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

if ( ! class_exists( 'WP_Block' ) ) {
	/**
	 * WP_Block stand-in: only the context the renderer reads.
	 */
	class WP_Block {
		/**
		 * Block context.
		 *
		 * @var array
		 */
		public $context = array();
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

require_once dirname( __DIR__, 2 ) . '/stubs/wp-kses-escaping.php';
if ( ! $gslider_without_wc ) {
	require_once dirname( __DIR__, 2 ) . '/stubs/woocommerce.php';
}
require_once dirname( __DIR__, 2 ) . '/bootstrap.php';

$GLOBALS['gslider_test_query_args'] = array();

if ( ! class_exists( 'WP_Query' ) ) {
	/**
	 * WP_Query stand-in that returns the registered stub products.
	 *
	 * It honours `post__in` (an ID of 0 matches nothing, as in WordPress) and
	 * `posts_per_page`, except when a test asks it to ignore the limit.
	 */
	class WP_Query {

		/**
		 * Matching posts.
		 *
		 * @var WP_Post[]
		 */
		public $posts = array();

		/**
		 * Records the arguments and finds the posts.
		 *
		 * @param array $args Query arguments.
		 */
		public function __construct( $args = array() ) {
			$GLOBALS['gslider_test_query_args']     = $args;
			$GLOBALS['gslider_test_query_ordering'] = function_exists( 'WC' ) && isset( WC()->query->active_ordering ) ? WC()->query->active_ordering : '';

			$ids = array_keys( $GLOBALS['gslider_wc_stub_products'] ?? array() );
			if ( isset( $args['post__in'] ) ) {
				$ids = array_values( array_intersect( array_map( 'intval', $args['post__in'] ), $ids ) );
			}
			if ( empty( $GLOBALS['gslider_test_ignore_limit'] ) && isset( $args['posts_per_page'] ) ) {
				$ids = array_slice( $ids, 0, (int) $args['posts_per_page'] );
			}

			$this->posts = array_map( 'get_post', $ids );
		}
	}
}

if ( ! function_exists( 'get_intermediate_image_sizes' ) ) {
	/**
	 * Stub for WordPress get_intermediate_image_sizes().
	 *
	 * @return string[]
	 */
	function get_intermediate_image_sizes() {
		return array( 'thumbnail', 'medium', 'large', 'woocommerce_thumbnail', 'woocommerce_single' );
	}
}

require_once ABSPATH . 'includes/Carousel/AttributeSanitizer.php';
require_once ABSPATH . 'includes/Carousel/AnimationContext.php';
require_once ABSPATH . 'includes/Carousel/IconMarkup.php';
require_once ABSPATH . 'includes/Carousel/SwiperSettingsBuilder.php';
require_once ABSPATH . 'includes/Carousel/WrapperBuilder.php';
require_once ABSPATH . 'includes/Carousel/ThumbStripBuilder.php';
require_once ABSPATH . 'includes/Carousel/RequestContext.php';
require_once ABSPATH . 'includes/Classes/SupportSVG.php';
require_once ABSPATH . 'includes/Carousel/NavigationBuilder.php';
require_once ABSPATH . 'includes/Utils/Helper.php';
require_once ABSPATH . 'includes/Query/PostQueryBuilder.php';
require_once ABSPATH . 'includes/Query/ProductQueryBuilder.php';
require_once ABSPATH . 'includes/Interfaces/Registrable.php';
require_once ABSPATH . 'includes/Traits/SingletonTrait.php';
require_once ABSPATH . 'includes/Query/ProductQueryCache.php';
// These tests change products between renders without WooCommerce's hooks: no query cache.
add_filter( 'gslider_product_carousel_query_cache', static function () { return false; } );
require_once ABSPATH . 'includes/Blocks/ProductCarousel/WooCommerceSupport.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductBadges.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductDescription.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductVariations.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductCardBuilder.php';
require_once ABSPATH . 'includes/Blocks/PostCarousel/SchemaBuilder.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductSchemaBuilder.php';
require_once ABSPATH . 'includes/Blocks/PostCarousel/PostCarouselRenderer.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductCarouselRenderer.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductVariationCards.php';
require_once ABSPATH . 'includes/Interfaces/Registrable.php';
require_once ABSPATH . 'includes/Traits/SingletonTrait.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductQuickView.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/RecentlyViewed.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductCardsRoute.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductSliderPreview.php';

if ( ! function_exists( 'wp_hash' ) ) {
	/**
	 * Stub for WordPress wp_hash(): an HMAC with a test salt.
	 *
	 * @param string $data   Data.
	 * @param string $scheme Salt scheme.
	 * @return string
	 */
	function wp_hash( $data, $scheme = 'auth' ) {
		return hash_hmac( 'md5', (string) $data, 'test-salt-' . $scheme );
	}
}

use GSlider\Blocks\ProductCarousel\ProductCardBuilder;
use GSlider\Blocks\ProductCarousel\ProductCarouselRenderer;

/**
 * Test class for GSlider\Blocks\ProductCarousel\ProductCarouselRenderer.
 *
 * @package GSlider\Tests\Blocks\ProductCarousel
 */
class ProductCarouselRendererTest {

	/**
	 * Asserts two values are identical.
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
	 * Asserts that a string contains another.
	 *
	 * @param string $needle   Expected part.
	 * @param string $haystack Text searched.
	 * @param string $message  Message.
	 * @return void
	 */
	private function assert_contains( string $needle, string $haystack, string $message ): void {
		$this->assert_same( true, false !== strpos( $haystack, $needle ), $message );
	}

	/**
	 * Asserts that a string does not contain another.
	 *
	 * @param string $needle   Unexpected part.
	 * @param string $haystack Text searched.
	 * @param string $message  Message.
	 * @return void
	 */
	private function assert_not_contains( string $needle, string $haystack, string $message ): void {
		$this->assert_same( false, strpos( $haystack, $needle ), $message );
	}

	/**
	 * Registers products named Product 1 to Product $count.
	 *
	 * @param int $count Number of products.
	 * @return void
	 */
	private function add_products( int $count ): void {
		gslider_wc_stub_reset();
		for ( $i = 1; $i <= $count; $i++ ) {
			gslider_wc_stub_add_product(
				array(
					'name'          => 'Product ' . $i,
					'slug'          => 'product-' . $i,
					'regular_price' => (string) ( 10 + $i ),
				)
			);
		}
	}

	/**
	 * Reads the Swiper settings from rendered markup.
	 *
	 * @param string $html Rendered block.
	 * @return array Settings.
	 */
	private function settings_of( string $html ): array {
		if ( ! preg_match( '/data-swiper-settings="([^"]*)"/', $html, $match ) ) {
			return array();
		}
		return (array) json_decode( html_entity_decode( $match[1], ENT_QUOTES ), true );
	}

	/**
	 * Reads the wrapper classes from rendered markup.
	 *
	 * @param string $html Rendered block.
	 * @return string Class attribute.
	 */
	private function wrapper_class_of( string $html ): string {
		return preg_match( '/^<div class="([^"]*)"/', $html, $match ) ? $match[1] : '';
	}

	/**
	 * Runs case 1 only, in a child process without WooCommerce.
	 *
	 * @return void
	 */
	public function run_without_woocommerce(): void {
		$this->test_renders_nothing_without_woocommerce();
	}

	/**
	 * The editor preview gets the slider the page prints: the same Swiper
	 * settings, arrows and pagination, and the wrapper classes; only users
	 * who edit posts may ask for it.
	 *
	 * @return void
	 */
	public function test_editor_slider_matches_the_page(): void {
		global $current_caps;
		$attributes = array(
			'blockId'        => 'gslider-product-carousel-slide1',
			'autoplay'       => true,
			'showPlayPause'  => true,
			'paginationType' => 'fraction',
		);
		$context    = ProductCarouselRenderer::build_render_context( $attributes, 6 );
		$parts      = ProductCarouselRenderer::slider_parts( $attributes, $context );
		$route      = \GSlider\Blocks\ProductCarousel\ProductSliderPreview::getInstance();

		$current_caps = array();
		$this->assert_same( false, $route->can_edit(), 'A visitor may not ask for the editor slider' );
		$current_caps = array( 'edit_posts' => true );
		$this->assert_same( true, $route->can_edit(), 'An editor may' );

		$data = $route->get_slider( new WP_REST_Request( array( 'attributes' => $attributes, 'count' => 6 ) ) )->get_data();
		$this->assert_same( $parts['settings'], $data['settings'], 'The editor gets the page\'s Swiper settings' );
		$this->assert_same( 'Previous products', $data['settings']['a11y']['prevSlideMessage'] ?? '', 'with the arrow names' );
		$this->assert_same( array( $parts['nav_inside'], $parts['nav_outside'], $parts['pagination_inside'], $parts['pagination_outside'], $parts['play_pause'] ), array( $data['navInside'], $data['navOutside'], $data['paginationInside'], $data['paginationOutside'], $data['playPause'] ), 'and the page\'s arrows, pagination and play/pause button' );
		$this->assert_same( true, '' !== $data['playPause'] && in_array( 'is-mode-carousel', $data['classes'], true ) && in_array( 'has-pagination', $data['classes'], true ), 'The wrapper classes name the mode and the pagination' );
		$this->assert_same( false, in_array( 'has-thumb-strip', $data['classes'], true ), 'The editor shows no thumbnail strip' );

		$html = ProductCarouselRenderer::render( $attributes );
		$this->assert_same( true, false !== strpos( $html, $parts['nav_inside'] ) || '' === $parts['nav_inside'], 'The page prints the same arrows' );

		$huge = $route->get_slider( new WP_REST_Request( array( 'attributes' => 'not an object', 'count' => 999 ) ) )->get_data();
		$this->assert_same( true, is_array( $huge['settings'] ), 'Attributes that are not an object give the default slider' );
		$current_caps = array();
	}

	/**
	 * Runs every test.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		$this->run_child_without_woocommerce();
		$this->test_defaults_print_a_carousel();
		$this->test_editor_slider_matches_the_page();
		$this->test_empty_result();
		$this->test_settings_turn_parts_off();
		$this->test_peek_per_device();
		$this->test_inside_controls_and_two_blocks();
		$this->test_query_cap_and_globals();
		$this->test_item_list_only_when_switched_on();
		$this->test_card_parts_and_equal_height();
		$this->test_carousel_modes();
		$this->test_effects_and_direction();
		$this->test_thumbnail_strip();
		$this->test_centered_and_free_scroll();
		$this->test_image_loading_and_feature_scripts();
		$this->test_related_products_follow_the_page();
		$this->test_cart_cross_sells_skip_page_cache();
		$this->test_speed_default();
		fwrite( STDOUT, "\nAll ProductCarouselRenderer tests passed.\n" );
	}

	/**
	 * Runs this file again without the WooCommerce stubs for case 1.
	 *
	 * @return void
	 */
	private function run_child_without_woocommerce(): void {
		$command = 'GSLIDER_TEST_WITHOUT_WC=1 ' . escapeshellarg( PHP_BINARY ) . ' ' . escapeshellarg( __FILE__ ) . ' 2>&1';
		exec( $command, $output, $status ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.system_calls_exec -- Test harness only.
		fwrite( STDOUT, implode( "\n", $output ) . "\n" );
		$this->assert_same( 0, $status, 'The run without WooCommerce passed' );
	}

	/**
	 * Test 1: without WooCommerce the block prints nothing.
	 *
	 * @return void
	 */
	public function test_renders_nothing_without_woocommerce(): void {
		$this->assert_same( false, class_exists( 'WooCommerce', false ), 'This test runs without WooCommerce' );
		$this->assert_same( '', ProductCarouselRenderer::render( array() ), 'A block with only defaults prints nothing' );
		$this->assert_same(
			'',
			ProductCarouselRenderer::render(
				array(
					'blockId'           => 'gslider-product-carousel-1a2b3c4d',
					'productSource'     => 'featured',
					'productsPerPage'   => array( 'Desktop' => 12 ),
					'noProductsMessage' => 'Nothing here',
				),
				'<p>content</p>'
			),
			'A configured block prints nothing either, not even its message'
		);
	}

	/**
	 * Test 2: missing attributes fall back to their defaults.
	 *
	 * @return void
	 */
	public function test_defaults_print_a_carousel(): void {
		$this->add_products( 4 );
		$html     = ProductCarouselRenderer::render( array( 'blockId' => 'gslider-product-carousel-aaaa1111' ) );
		$settings = $this->settings_of( $html );

		$this->assert_same( 'gslider-product-carousel-wrapper gslider-product-carousel-aaaa1111 woocommerce is-preset-studio is-mode-carousel outside center has-equal-height has-pagination', $this->wrapper_class_of( $html ), 'The wrapper carries the block, WooCommerce, default preset and carousel classes' );
		$this->assert_contains( 'is-preset-noir', $this->wrapper_class_of( ProductCarouselRenderer::render( array( 'presetStyle' => 'noir' ) ) ), 'The preset slug is printed on the wrapper' );
		$this->assert_same( false, ProductCarouselRenderer::build_card_context( array( 'showProductImage' => array( 'Desktop' => true, 'Tablet' => true, 'Mobile' => false ) ) )['image_on_every_device'], 'An image off on phones is known to the card' );
		$this->assert_contains( 'has-sale-price-first', $this->wrapper_class_of( ProductCarouselRenderer::render( array( 'salePriceFirst' => true ) ) ), 'The sale price first is a wrapper class' );
		$this->assert_contains( 'has-centered-slides', $this->wrapper_class_of( ProductCarouselRenderer::render( array( 'centeredSlides' => true ) ) ), 'Centred slides are a wrapper class' );
		$this->assert_not_contains( 'has-centered-slides', $this->wrapper_class_of( ProductCarouselRenderer::render( array( 'centeredSlides' => true, 'carouselMode' => 'marquee' ) ) ), 'A marquee has no middle slide' );
		$this->assert_same( array( 'has-large-first', 'is-grid-4' ), ProductCarouselRenderer::grid_classes( array( 'largeFirstProduct' => true, 'carouselMode' => 'mobile-only', 'desktopGridColumns' => 4 ) ), 'A large first product in a grid of four columns' );
		$this->assert_same( array( 'has-large-first' ), ProductCarouselRenderer::grid_classes( array( 'largeFirstProduct' => true, 'carouselMode' => 'mobile-only' ) ), 'The default grid has three columns' );
		$this->assert_same( array(), ProductCarouselRenderer::grid_classes( array( 'largeFirstProduct' => true, 'carouselMode' => 'mobile-only', 'desktopGridColumns' => 1 ) ), 'One column has no large product' );
		$this->assert_same( array(), ProductCarouselRenderer::grid_classes( array( 'largeFirstProduct' => true ) ), 'Only the desktop grid has a large first product' );
		$this->assert_contains( 'is-preset-x-y ', $this->wrapper_class_of( ProductCarouselRenderer::render( array( 'presetStyle' => 'x"-y' ) ) ) . ' ', 'An unsafe preset slug is sanitized' );
		$this->assert_contains( 'is-preset-studio', $this->wrapper_class_of( ProductCarouselRenderer::render( array( 'presetStyle' => '"<>' ) ) ), 'A slug with nothing usable falls back to the default preset' );
		$this->assert_contains( '<div class="swiper" role="region" aria-label="Latest products">', $html, 'The slider is a region named by its source' );
		$this->assert_not_contains( 'aria-label="Product Carousel"', $html, 'The region name does not say "carousel"' );
		$this->assert_same( 4, substr_count( $html, '<div class="swiper-slide">' ), 'Every product is a slide' );
		$this->assert_contains( 'Product 4', $html, 'The product cards are printed' );
		$this->assert_same( 'slide', $settings['effect'] ?? null, 'The carousel slides' );
		$this->assert_same( array( 3, 2, 1.25 ), array( $settings['breakpoints']['1025']['slidesPerView'] ?? null, $settings['breakpoints']['768']['slidesPerView'] ?? null, $settings['breakpoints']['0']['slidesPerView'] ?? null ), 'Three, two and one columns by default, with a quarter of the next product on phones' );
		$this->assert_same( true, $settings['loop'] ?? null, 'Loop is on by default' );
		$this->assert_same( false, $settings['autoplay'] ?? null, 'Autoplay is off by default' );
		$this->assert_same( false, $settings['breakpoints']['0']['navigation']['enabled'] ?? null, 'Arrows are off on phones by default' );
		$this->assert_same( true, $settings['breakpoints']['1025']['navigation']['enabled'] ?? null, 'Arrows are on on desktops by default' );
		$this->assert_same( '.gslider-product-carousel-aaaa1111 .swiper-pagination-product-carousel', $settings['pagination']['el'] ?? null, 'The pagination is selected inside this block' );
		$this->assert_contains( '<div class="gslider-navigation-default-icon-wrapper outside center">', $html, 'The arrows sit outside the slider' );
		$this->assert_contains( '<div class="swiper-pagination swiper-pagination-product-carousel swiper-pagination-gslider-product-carousel-aaaa1111" aria-label="Carousel pagination"></div>', $html, 'The pagination sits outside the slider' );
		$this->assert_not_contains( 'gslider-play-pause', $html, 'No pause button without autoplay' );
		$this->assert_same( '', ProductCarouselRenderer::build_render_context( array() )['global_class'], 'No custom class by default' );
	}

	/**
	 * Test 3: no product prints nothing, or the escaped message.
	 *
	 * @return void
	 */
	public function test_empty_result(): void {
		gslider_wc_stub_reset();
		$this->assert_same( '', ProductCarouselRenderer::render( array( 'blockId' => 'gslider-product-carousel-empty' ) ), 'No product and no message prints nothing' );
		$this->assert_same( '', ProductCarouselRenderer::render( array( 'noProductsMessage' => "   \n" ) ), 'A blank message prints nothing' );

		$html = ProductCarouselRenderer::render(
			array(
				'blockId'           => 'gslider-product-carousel-empty',
				'globalID'          => 'shop-row',
				'noProductsMessage' => 'No <b>products</b> "yet" <script>alert(1)</script>',
			)
		);
		$this->assert_same( '<div class="gslider-product-carousel-wrapper gslider-product-carousel-empty is-empty woocommerce" id="shop-row"><p class="gslider-product-carousel-empty">No products &quot;yet&quot;</p></div>' . "\n", $html, 'The message prints as plain text inside the block wrapper, without tags or script content' );
		$this->assert_not_contains( 'data-swiper-settings', $html, 'The message is not a carousel' );
		$html = ProductCarouselRenderer::render( array( 'noProductsMessage' => 'None', 'hideOnDevice' => array( 'Mobile' => true ) ) );
		$this->assert_contains( 'is-empty woocommerce is-hidden-mobile', $html, 'The message hides on the same devices as the carousel' );

		$this->add_products( 3 );
		$this->assert_same( '', ProductCarouselRenderer::render( array( 'productSource' => 'picked', 'includeProducts' => '99999' ) ), 'Hand-picked products that do not exist print nothing' );
	}

	/**
	 * Test 4: arrows, pagination, loop, autoplay and the pause button follow their settings.
	 *
	 * @return void
	 */
	public function test_settings_turn_parts_off(): void {
		$this->add_products( 5 );
		$off  = array(
			'Desktop' => false,
			'Tablet'  => false,
			'Mobile'  => false,
		);
		$html = ProductCarouselRenderer::render(
			array(
				'blockId'        => 'gslider-product-carousel-off',
				'showNavigation' => $off,
				'showPagination' => $off,
				'infiniteLoop'   => false,
			)
		);
		$settings = $this->settings_of( $html );

		$this->assert_not_contains( '<div class="swiper-button-next"', $html, 'No arrows when they are off on every device' );
		$this->assert_not_contains( '<div class="swiper-pagination', $html, 'No pagination element when it is off on every device' );
		$this->assert_same( false, $settings['navigation']['enabled'] ?? null, 'Navigation is off in the settings' );
		$this->assert_same( false, $settings['loop'] ?? null, 'Loop can be turned off' );
		$this->assert_not_contains( 'has-pagination', $this->wrapper_class_of( $html ), 'No pagination class on the wrapper' );

		$html     = ProductCarouselRenderer::render(
			array(
				'blockId'            => 'gslider-product-carousel-auto',
				'autoplay'           => true,
				'autoplayDelay'      => array( 'Desktop' => 3000, 'Tablet' => 4000, 'Mobile' => 6000 ),
				'pauseOnHover'       => false,
				'keyboardNavigation' => true,
				'speed'              => array( 'Desktop' => 500, 'Tablet' => 500, 'Mobile' => 500 ),
			)
		);
		$settings = $this->settings_of( $html );

		$this->assert_contains( '<button type="button" class="gslider-play-pause" aria-label="Pause carousel"', $html, 'Autoplay prints the pause button' );
		$this->assert_same( array( 'delay' => 6000 ), $settings['breakpoints']['0']['autoplay'] ?? null, 'Each device has its own delay' );
		$this->assert_same( false, $settings['autoplay']['pauseOnMouseEnter'] ?? null, 'Pause on hover can be turned off' );
		$this->assert_same( true, $settings['keyboard']['enabled'] ?? null, 'Keyboard arrow keys can be turned on' );
		$this->assert_same( 500, $settings['breakpoints']['1025']['speed'] ?? null, 'The speed is used' );

		$html = ProductCarouselRenderer::render(
			array(
				'autoplay'      => true,
				'showPlayPause' => false,
			)
		);
		$this->assert_not_contains( 'gslider-play-pause', $html, 'The pause button can be turned off' );
	}

	/**
	 * Test 5: peek adds part of a column only where it is on.
	 *
	 * @return void
	 */
	public function test_peek_per_device(): void {
		$this->add_products( 6 );
		$settings = $this->settings_of(
			ProductCarouselRenderer::render(
				array(
					'peekNextProduct'   => array(
						'Desktop' => false,
						'Tablet'  => true,
						'Mobile'  => true,
					),
					'carouselPerColumn' => array(
						'Desktop' => 4,
						'Tablet'  => 2,
					),
				)
			)
		);

		$this->assert_same( 4, $settings['breakpoints']['1025']['slidesPerView'] ?? null, 'Desktop shows whole cards' );
		$this->assert_same( 2.25, $settings['breakpoints']['768']['slidesPerView'] ?? null, 'Tablets show a quarter of the next product' );
		$this->assert_same( 1.25, $settings['breakpoints']['0']['slidesPerView'] ?? null, 'A missing column count uses its default before the peek is added' );
		$off = array(
			'blockId'         => 'x',
			'speed'           => array(
				'Desktop' => 800,
				'Tablet'  => 800,
				'Mobile'  => 800,
			),
			'peekNextProduct' => array(
				'Desktop' => false,
				'Tablet'  => false,
				'Mobile'  => false,
			),
		);
		$this->assert_same( $off, ProductCarouselRenderer::swiper_attributes( $off ), 'With peek off on every device and the speed set, the attributes are left as they are' );

		$settings = $this->settings_of( ProductCarouselRenderer::render( array() ) );
		$this->assert_same( 1.25, $settings['breakpoints']['0']['slidesPerView'] ?? null, 'A block without the attribute shows a quarter of the next product on phones' );
		$this->assert_same( 2, $settings['breakpoints']['768']['slidesPerView'] ?? null, 'and whole cards on tablets' );
		$this->assert_same( 3, $settings['breakpoints']['1025']['slidesPerView'] ?? null, 'and on desktops' );
		$settings = $this->settings_of( ProductCarouselRenderer::render( array( 'peekNextProduct' => $off['peekNextProduct'] ) ) );
		$this->assert_same( 1, $settings['breakpoints']['0']['slidesPerView'] ?? null, 'Peek turned off shows one whole card on phones' );
	}

	/**
	 * Test 6: inside controls and two blocks on one page.
	 *
	 * @return void
	 */
	public function test_inside_controls_and_two_blocks(): void {
		$this->add_products( 4 );
		$html = ProductCarouselRenderer::render(
			array(
				'blockId'                     => 'gslider-product-carousel-in',
				'navigationArrowPositionType' => 'inside',
				'paginationPositionType'      => 'inside',
				'globalClass'                 => 'shop-row "><x',
			)
		);
		$slider_end = strpos( $html, "\n    </div>\n" );

		$this->assert_same( true, strpos( $html, 'gslider-navigation-default-icon-wrapper inside center' ) < $slider_end, 'Inside arrows sit in the slider' );
		$this->assert_same( true, strpos( $html, '<div class="swiper-pagination swiper-pagination-product-carousel" aria-label' ) < $slider_end, 'Inside pagination sits in the slider' );
		$this->assert_contains( 'is-mode-carousel inside center shop-row x', $this->wrapper_class_of( $html ), 'Custom classes are sanitized' );

		$first  = $this->settings_of( ProductCarouselRenderer::render( array( 'blockId' => 'gslider-product-carousel-one' ) ) );
		$second = $this->settings_of( ProductCarouselRenderer::render( array( 'blockId' => 'gslider-product-carousel-two' ) ) );
		$this->assert_same( '.gslider-product-carousel-one .swiper-button-next', $first['navigation']['nextEl'] ?? null, 'The first block selects its own arrows' );
		$this->assert_same( '.gslider-product-carousel-two .swiper-button-next', $second['navigation']['nextEl'] ?? null, 'The second block selects its own arrows' );

		$custom = ProductCarouselRenderer::render( array( 'navigationArrowsIconSwitcher' => true ) );
		$this->assert_contains( 'M447.1 256C', $custom, 'A custom previous arrow without saved markup shows the default icon' );
		$this->assert_contains( 'M438.6 278.6', $custom, 'A custom next arrow without saved markup shows the default icon' );
	}

	/**
	 * Test 7: the query, the 30-product cap and the global post.
	 *
	 * @return void
	 */
	public function test_query_cap_and_globals(): void {
		$this->add_products( 35 );
		ProductCarouselRenderer::render( array( 'productsPerPage' => array( 'Desktop' => 8 ) ) );
		$this->assert_same( 8, $GLOBALS['gslider_test_query_args']['posts_per_page'] ?? null, 'The product count reaches the query' );
		$this->assert_same( 'product', $GLOBALS['gslider_test_query_args']['post_type'] ?? null, 'The query is for products' );

		$html = ProductCarouselRenderer::render( array( 'productsPerPage' => array( 'Desktop' => 8 ), 'showBestSellerBadge' => array( 'Desktop' => true ) ) );
		$this->assert_same( 8, $GLOBALS['gslider_test_query_args']['posts_per_page'] ?? null, 'The best-seller ranking is read before the products, once per block' );
		$this->assert_contains( 'gslider-product-carousel-badge is-best-seller', $html, 'Best sellers get the badge on the page' );

		$GLOBALS['gslider_test_ignore_limit'] = true;
		$html                                 = ProductCarouselRenderer::render( array( 'productsPerPage' => array( 'Desktop' => 30 ) ) );
		$GLOBALS['gslider_test_ignore_limit'] = false;
		$this->assert_same( 30, substr_count( $html, '<div class="swiper-slide">' ), 'Never more than 30 products, whatever the query returns' );
		$this->assert_same( true, ( $this->settings_of( $html )['pagination']['dynamicBullets'] ?? null ), 'A long carousel gets dynamic bullets' );

		$page            = new WP_Post();
		$page->ID        = 368;
		$page->post_type = 'page';
		$GLOBALS['post'] = $page;
		ProductCarouselRenderer::render( array() );
		$this->assert_same( 368, $GLOBALS['post']->ID ?? null, 'The page\'s global post is restored after the cards' );
		$this->assert_same( false, isset( $GLOBALS['product'] ), 'No global product is left behind' );
	}

	/**
	 * Test 8: the ItemList structured data prints after the carousel only when switched on.
	 *
	 * @return void
	 */
	public function test_item_list_only_when_switched_on(): void {
		$this->add_products( 3 );

		$this->assert_not_contains( 'application/ld+json', ProductCarouselRenderer::render( array() ), 'No structured data by default' );

		// The bootstrap's is_admin() is true unless told otherwise; a visitor's page is not an admin screen.
		$GLOBALS['is_admin_mock'] = true;
		$this->assert_not_contains( 'application/ld+json', ProductCarouselRenderer::render( array( 'enableSchemaMarkup' => true ) ), 'No structured data on an admin screen, such as the editor' );

		$GLOBALS['is_admin_mock'] = false;
		$html                     = ProductCarouselRenderer::render( array( 'enableSchemaMarkup' => true ) );
		unset( $GLOBALS['is_admin_mock'] );
		$this->assert_same( 1, substr_count( $html, '<script type="application/ld+json">' ), 'Switched on, one ItemList is printed on a page' );
		$this->assert_same( true, strpos( $html, '<script type="application/ld+json">' ) > strrpos( $html, '</div>' ), 'The ItemList follows the carousel markup' );
		preg_match( '#<script type="application/ld\+json">(.*)</script>#', $html, $json );
		$urls = array_column( (array) ( json_decode( $json[1] ?? '', true )['itemListElement'] ?? array() ), 'url' );
		$this->assert_same( array( 'https://example.org/product/product-1/', 'https://example.org/product/product-2/', 'https://example.org/product/product-3/' ), $urls, 'It lists every product shown, in order' );
	}

	/**
	 * Test 9: card parts and equal heights.
	 *
	 * @return void
	 */
	public function test_card_parts_and_equal_height(): void {
		$this->assert_same(
			array(
				'lazy_load'               => true,
				'show_image'              => true,
				'show_name'               => true,
				'show_price'              => true,
				'show_badge'              => true,
				'show_button'             => true,
				'button_text'             => '',
				'show_rating'             => true,
				'show_review_count'       => false,
				'show_empty_rating'       => false,
				'swap_price_rating'       => false,
				'rating_style'            => 'stars',
				'rating_beside_labels'    => false,
				'price_beside_name'       => false,
				'price_beside_button'     => false,
				'meta_style'              => 'inline',
				'show_stock'              => false,
				'badge_content'           => 'text',
				'badge_text'              => '',
				'show_out_of_stock_badge' => true,
				'out_of_stock_text'       => '',
				'sale_position'           => 'top-left',
				'out_of_stock_position'   => 'top-left',
				'badges'                  => array(),
				'show_sku'                => false,
				'sku_label'               => '',
				'show_brand'              => false,
				'brand_label'             => '',
				'show_weight'             => false,
				'weight_label'            => '',
				'show_dimensions'         => false,
				'dimensions_label'        => '',
				'show_custom_field'       => false,
				'custom_field_key'        => '',
				'custom_field_label'      => '',
				'card_classes'            => array(),
				'card_colors'             => false,
				'show_variations'         => false,
				'show_countdown'          => false,
				'countdown_style'         => 'inline',
				'show_buy_now'            => false,
				'buy_now_text'            => '',
				'show_quick_view'         => false,
				'quick_view_text'         => '',
				'quick_view_style'        => 'text',
				'image_on_every_device'   => true,
				'show_quantity'           => false,
				'show_share'              => false,
				'share_text'              => '',
				'share_networks'          => array(),
				'show_categories'         => false,
				'show_tags'               => false,
				'category_max'            => 2,
				'tag_max'                 => 2,
				'term_links'              => true,
				'image_size'              => 'woocommerce_thumbnail',
				'placeholder_id'          => 0,
				'image_lightbox'          => false,
				'video_key'               => '',
				'hover_image'             => 'none',
				'element_order'           => ProductCardBuilder::ELEMENT_ORDER,
				'name_tag'                => 'h3',
				'name_limit_type'         => 'lines',
				'name_limit'              => 2,
				'show_description'        => false,
				'description_source'      => 'short',
				'description_limit_type'  => 'words',
				'description_limit'       => 20,
				'show_read_more'          => false,
				'read_more_text'          => '',
				'show_stock_bar'          => false,
			),
			ProductCarouselRenderer::build_card_context( array() ),
			'Missing toggles mean every card part prints'
		);
		$parts = ProductCarouselRenderer::build_card_context(
			array(
				'showProductPrice' => array( 'Desktop' => false, 'Tablet' => false, 'Mobile' => true ),
				'showSaleBadge'    => array( 'Desktop' => false, 'Tablet' => false, 'Mobile' => false ),
			)
		);
		$this->assert_same( array( true, false ), array( $parts['show_price'], $parts['show_badge'] ), 'A part shown on one device prints; a part off everywhere does not' );

		$this->add_products( 2 );
		$this->assert_contains( 'has-equal-height', $this->wrapper_class_of( ProductCarouselRenderer::render( array() ) ), 'Equal heights are on by default' );
		$this->assert_not_contains( 'has-equal-height', $this->wrapper_class_of( ProductCarouselRenderer::render( array( 'equalHeight' => false ) ) ), 'Equal heights can be switched off' );
		$this->assert_not_contains( 'gslider-product-carousel-price', ProductCarouselRenderer::render( array( 'showProductPrice' => array( 'Desktop' => false, 'Tablet' => false, 'Mobile' => false ) ) ), 'A price hidden on every device is not printed' );

		$this->assert_same( array(), ProductCarouselRenderer::badge_classes( array() ), 'No badge class by default, so the theme\'s badge stays' );
		$this->assert_same( array(), ProductCarouselRenderer::image_classes( array() ), 'No image effect class by default' );
		$this->assert_not_contains( 'has-card-link', $this->wrapper_class_of( ProductCarouselRenderer::render( array() ) ), 'The card is not one link by default' );
		$on  = ProductCarouselRenderer::render( array( 'wholeCardLink' => true ) );
		$off = ProductCarouselRenderer::render( array() );
		$this->assert_contains( 'has-card-link', $this->wrapper_class_of( $on ), 'The whole-card link is a wrapper class' );
		$theme = ProductCarouselRenderer::render( array( 'cardSource' => 'theme' ) );
		$this->assert_contains( 'is-theme-card', $this->wrapper_class_of( $theme ), 'The theme card is a wrapper class' );
		$this->assert_contains( 'gslider-product-carousel-theme-card', $theme, 'Every slide holds the theme\'s loop item' );
		$this->assert_not_contains( 'gslider-product-carousel-card', $theme, 'The GSlider card is not printed' );
		$this->assert_not_contains( 'is-theme-card', $this->wrapper_class_of( ProductCarouselRenderer::render( array( 'cardSource' => 'other' ) ) ), 'An unknown card value keeps the GSlider card' );
		$this->assert_contains( 'has-arrows-on-hover', $this->wrapper_class_of( ProductCarouselRenderer::render( array( 'navigationArrowVisibility' => 'hover' ) ) ), 'Arrows on hover are a wrapper class' );
		$this->assert_not_contains( 'has-arrows-on-hover', $this->wrapper_class_of( ProductCarouselRenderer::render( array( 'navigationArrowVisibility' => 'sometimes' ) ) ), 'An unknown visibility keeps the arrows always visible' );

		// Recently viewed (#1087): an empty, hidden carousel the browser fills, or the fallback.
		$recent = ProductCarouselRenderer::render( array( 'productSource' => 'recently_viewed', 'productsPerPage' => array( 'Desktop' => 4 ) ) );
		$this->assert_contains( 'data-client-products="', $recent, 'The carousel carries what the browser needs' );
		$this->assert_contains( ' hidden>', $recent, 'With no fallback it is hidden until it is filled' );
		$this->assert_not_contains( 'gslider-product-carousel-card', $recent, 'No product is rendered for the visitor on the server' );
		preg_match( '/data-client-products="([^"]*)"/', $recent, $m );
		$data = json_decode( html_entity_decode( $m[1] ?? '', ENT_QUOTES ), true );
		$this->assert_same( 'http://example.org/wp-json/gslider/v1/product-cards', $data['url'] ?? '', 'The browser asks the cards route' );
		$this->assert_same( 4, $data['limit'] ?? 0, 'Up to the block\'s number of products' );
		$this->assert_same( wp_hash( $data['settings'], 'nonce' ), $data['signature'] ?? '', 'The card settings are signed' );
		$this->assert_not_contains( 'application/ld+json', $recent, 'No product list for search engines' );
		$fallback = ProductCarouselRenderer::render( array( 'productSource' => 'recently_viewed', 'relatedFallback' => 'latest' ) );
		$this->assert_contains( 'gslider-product-carousel-card', $fallback, 'The fallback source renders on the server' );
		$this->assert_not_contains( ' hidden>', $fallback, 'With fallback products it shows at once' );
		$this->assert_contains( 'data-client-products="', $fallback, 'And the browser can still fill it' );
		$this->assert_same( 'recently_viewed', $data['source'] ?? '', 'The browser knows the source' );

		// In the cart (#1123): the same empty carousel, with the Store API cart address.
		$cart = ProductCarouselRenderer::render( array( 'productSource' => 'in_cart' ) );
		preg_match( '/data-client-products="([^"]*)"/', $cart, $m );
		$data = json_decode( html_entity_decode( $m[1] ?? '', ENT_QUOTES ), true );
		$this->assert_same( 'in_cart', $data['source'] ?? '', 'The in-the-cart source is filled by the browser' );
		$this->assert_same( 'http://example.org/wp-json/wc/store/v1/cart', $data['cart'] ?? '', 'It reads the Store API cart' );
		$this->assert_contains( ' hidden>', $cart, 'An empty cart shows nothing until it is read' );

		// Variations as cards (#1079): picked products show their variations; the cap counts cards.
		$red  = gslider_wc_stub_add_product( array( 'name' => 'Polo - Red', 'regular_price' => '20', 'meta' => array( '_gslider_stub_attributes' => array( 'attribute_color' => 'Red' ) ) ), 'variation' );
		$blue = gslider_wc_stub_add_product( array( 'name' => 'Polo - Blue', 'regular_price' => '20', 'meta' => array( '_gslider_stub_attributes' => array( 'attribute_color' => 'Blue' ) ) ), 'variation' );
		$polo = gslider_wc_stub_add_product( array( 'name' => 'Polo', 'regular_price' => '20', 'children' => array( $red->get_id(), $blue->get_id() ) ), 'variable' );
		$cards = ProductCarouselRenderer::render( array( 'productSource' => 'picked', 'includeProducts' => (string) $polo->get_id(), 'variationCards' => 'variations' ) );
		$this->assert_contains( 'Polo - Red', $cards, 'Each variation gets a card' );
		$this->assert_contains( 'Polo - Blue', $cards, 'Every variation shows' );
		$this->assert_same( 2, substr_count( $cards, '<article class="gslider-product-carousel-card' ), 'Only the variations, not the product' );
		$both = ProductCarouselRenderer::render( array( 'productSource' => 'picked', 'includeProducts' => (string) $polo->get_id(), 'variationCards' => 'both' ) );
		$this->assert_same( 3, substr_count( $both, '<article class="gslider-product-carousel-card' ), 'Or the product and its variations' );
		$ranked = ProductCarouselRenderer::render( array( 'productSource' => 'picked', 'includeProducts' => (string) $polo->get_id() ) );
		$this->assert_same( 1, substr_count( $ranked, '<article class="gslider-product-carousel-card' ), 'Off by default' );

		// Accessibility (#1116): the region name, the arrow names and no title on image links.
		$this->assert_same( 'On sale products', ProductCarouselRenderer::region_label( array( 'productSource' => 'on_sale' ) ), 'The region is named by the source' );
		$this->assert_same( 'Products', ProductCarouselRenderer::region_label( array( 'productSource' => 'category' ) ), 'Other sources get a plain name' );
		$this->assert_same( 'Winter picks', ProductCarouselRenderer::region_label( array( 'carouselLabel' => ' <b>Winter</b> picks ' ) ), 'A custom name is plain text' );
		$this->assert_same( 'Latest products', ProductCarouselRenderer::region_label( array( 'carouselLabel' => '   ' ) ), 'A blank custom name keeps the source name' );
		$a11y = ProductCarouselRenderer::render( array( 'productSource' => 'featured', 'carouselLabel' => 'Staff "picks"', 'navigationArrowPositionType' => 'outside' ) );
		$this->assert_contains( 'role="region" aria-label="Staff &quot;picks&quot;"', $a11y, 'The custom name is escaped' );
		$this->assert_contains( 'class="swiper-button-prev" role="button" tabindex="0" aria-label="Previous products"', $a11y, 'The previous arrow says what it does' );
		$this->assert_contains( 'class="swiper-button-next" role="button" tabindex="0" aria-label="Next products"', $a11y, 'The next arrow says what it does' );
		$this->assert_same( array( 'prevSlideMessage' => 'Previous products', 'nextSlideMessage' => 'Next products' ), $this->settings_of( $a11y )['a11y'] ?? null, 'Swiper keeps the arrow names when it starts' );
		$this->assert_same( true, 0 === preg_match( '/<a class="gslider-product-carousel-image-link"[^>]*\stitle=/', $a11y ) && 0 === preg_match( '/<a class="gslider-product-carousel-image-link"[^>]*>(?:(?!<\/a>).)*\stitle=/s', $a11y ), 'Image links and their images have no title' );
		$this->assert_same(
			array( 'Desktop' => true, 'Tablet' => false, 'Mobile' => true ),
			ProductCarouselRenderer::keep_a_way_to_move( array( 'Desktop' => true, 'Tablet' => true, 'Mobile' => false ), array( 'Desktop' => true, 'Tablet' => false, 'Mobile' => false ) ),
			'With arrows and pagination both off on a device, the pagination stays there'
		);
		$this->assert_same(
			array( 'Desktop' => false, 'Tablet' => false, 'Mobile' => false ),
			ProductCarouselRenderer::keep_a_way_to_move( array( 'Desktop' => false, 'Tablet' => false, 'Mobile' => false ), array( 'Desktop' => false, 'Tablet' => false, 'Mobile' => false ) ),
			'Turned off on every device, they stay off'
		);

		$this->assert_same( array(), ProductCarouselRenderer::visibility_classes( array() ), 'The block shows on every device by default' );
		$this->assert_same( array( 'is-hidden-desktop', 'is-hidden-mobile' ), ProductCarouselRenderer::visibility_classes( array( 'hideOnDevice' => array( 'Desktop' => true, 'Tablet' => false, 'Mobile' => true ) ) ), 'Each hidden device is a wrapper class' );
		$this->assert_same( array(), ProductCarouselRenderer::visibility_classes( array( 'hideOnDevice' => array( 'Desktop' => 'true', 'Tablet' => 1, 'Watch' => true ) ) ), 'Only a true value for a known device hides the block' );
		$this->assert_same( array(), ProductCarouselRenderer::visibility_classes( array( 'hideOnDevice' => 'Desktop' ) ), 'A value that is not an object hides nothing' );
		$this->assert_contains( 'is-hidden-tablet', $this->wrapper_class_of( ProductCarouselRenderer::render( array( 'hideOnDevice' => array( 'Tablet' => true ) ) ) ), 'The carousel wrapper carries the class' );

		$html = ProductCarouselRenderer::render( array( 'cardEntranceAnimation' => 'fadeInUp', 'enableStaggerAnimation' => true, 'cardHoverAnimation' => 'lift', 'enableCardTilt' => true ) );
		$this->assert_contains( 'gslider-card-hover-lift', $this->wrapper_class_of( $html ), 'The hover animation is a wrapper class' );
		$this->assert_contains( 'data-animation-settings=', $html, 'The entrance settings reach the shared script' );
		$this->assert_contains( 'data-stagger-enabled="1"', $html, 'The stagger reaches the shared script' );
		$this->assert_contains( 'data-tilt-max=', $html, 'The tilt reaches the shared script' );
		$this->assert_contains( 'gslider-has-entrance-anim gslider-entrance-fadeInUp gslider-has-tilt', $html, 'Every card names its entrance and carries the tilt class' );
		$this->assert_not_contains( ' animated ', $html, 'No card starts animating from the markup, so it shows without JavaScript' );
		$html = ProductCarouselRenderer::render( array() );
		$this->assert_not_contains( 'gslider-has-entrance-anim', $html, 'No animation by default' );
		$this->assert_not_contains( 'data-animation-settings', $html, 'No animation settings by default' );
		$this->assert_not_contains( 'gslider-card-hover-', $html, 'No hover class by default' );
		$this->assert_same( preg_match_all( '/<(a|button)\\b/', $off ), preg_match_all( '/<(a|button)\\b/', $on ), 'The option adds no link or button, so the tab order and the link list stay the same' );
		$this->assert_same( array( 'has-image-zoom-out', 'has-image-grayscale-hover' ), ProductCarouselRenderer::image_classes( array( 'imageHoverZoom' => 'zoom-out', 'imageColorMode' => 'grayscale-hover' ) ), 'The hover effect and colour mode become wrapper classes' );
		$html = ProductCarouselRenderer::render( array( 'cardColors' => true, 'addToCartStyle' => 'icon' ) );
		preg_match_all( '/is-color-(\d)/', $html, $colors );
		$this->assert_same( true, count( $colors[1] ) > 1, 'Every card takes a colour' );
		foreach ( $colors[1] as $index => $number ) {
			$this->assert_same( (string) ( $index % 4 + 1 ), $number, 'The colours follow the order of the cards' );
		}
		$this->assert_contains( 'has-icon-button', $this->wrapper_class_of( $html ), 'The wrapper carries the icon button class' );
		$this->assert_not_contains( 'is-color-', ProductCarouselRenderer::render( array() ), 'No card colours by default' );
		$this->assert_same( array(), ProductCarouselRenderer::image_classes( array( 'imageHoverZoom' => 'spin" onload="x', 'imageColorMode' => 'normal' ) ), 'Unknown effects and the normal colour add nothing' );
		$this->assert_contains( 'has-image-fade has-image-tint', $this->wrapper_class_of( ProductCarouselRenderer::render( array( 'imageHoverZoom' => 'fade', 'imageColorMode' => 'tint' ) ) ), 'The wrapper carries the image effect classes' );
		$this->assert_same( array( 'has-badge-bottom-right', 'has-badge-ribbon' ), ProductCarouselRenderer::badge_classes( array( 'saleBadgePosition' => 'bottom-right', 'saleBadgeShape' => 'ribbon' ) ), 'Position and shape become wrapper classes' );
		$this->assert_same( array(), ProductCarouselRenderer::badge_classes( array( 'saleBadgePosition' => 'middle" onload="x', 'saleBadgeShape' => 'star' ) ), 'Unknown positions and shapes add nothing' );
		$this->assert_same( array( 'has-stock-badge-bottom-right', 'has-dimmed-out-of-stock' ), ProductCarouselRenderer::badge_classes( array( 'outOfStockBadgePosition' => 'bottom-right', 'dimOutOfStockImage' => true ) ), 'The out-of-stock badge position and dimmed images become wrapper classes' );
		$this->assert_same( array(), ProductCarouselRenderer::badge_classes( array( 'outOfStockBadgePosition' => 'top-left', 'dimOutOfStockImage' => false ) ), 'The default out-of-stock position and undimmed images add no class' );
		$this->assert_same( array(), ProductCarouselRenderer::badge_classes( array( 'outOfStockBadgePosition' => 'x" onclick="y' ) ), 'An unknown out-of-stock position adds nothing' );
		$parts = ProductCarouselRenderer::build_card_context( array( 'showOutOfStockBadge' => array( 'Desktop' => false, 'Tablet' => false, 'Mobile' => true ), 'outOfStockBadgeText' => 'Gone' ) );
		$this->assert_same( array( true, 'Gone' ), array( $parts['show_out_of_stock_badge'], $parts['out_of_stock_text'] ), 'The out-of-stock badge prints when it shows on any device' );
		$parts = ProductCarouselRenderer::build_card_context( array( 'showOutOfStockBadge' => true, 'outOfStockBadgeText' => array( 'x' ) ) );
		$this->assert_same( array( true, '' ), array( $parts['show_out_of_stock_badge'], $parts['out_of_stock_text'] ), 'Malformed out-of-stock attributes fall back to the defaults: shown, with the store text' );
		$parts = ProductCarouselRenderer::build_card_context( array( 'showOutOfStockBadge' => array( 'Desktop' => false, 'Tablet' => false, 'Mobile' => false ) ) );
		$this->assert_same( false, $parts['show_out_of_stock_badge'], 'The out-of-stock badge turned off on every device does not print' );
		$parts = ProductCarouselRenderer::build_card_context(
			array(
				'showCategoryLabel' => array( 'Desktop' => false, 'Tablet' => true, 'Mobile' => false ),
				'categoryLabelMax'  => array( 'Desktop' => 3, 'Tablet' => 9, 'Mobile' => 9 ),
				'tagLabelMax'       => array( 'Desktop' => 'x' ),
				'termLabelLink'     => false,
			)
		);
		$this->assert_same( array( true, false, 3, 2, false ), array( $parts['show_categories'], $parts['show_tags'], $parts['category_max'], $parts['tag_max'], $parts['term_links'] ), 'Term labels: on for any device, Desktop limits, fallbacks and the link switch' );
		$parts = ProductCarouselRenderer::build_card_context( array( 'productDescriptionLimitType' => 'lines', 'productDescriptionLimit' => array( 'Desktop' => 40 ), 'productDescriptionSource' => 'full' ) );
		$this->assert_same( array( 'full', 'lines', 10 ), array( $parts['description_source'], $parts['description_limit_type'], $parts['description_limit'] ), 'Lines are capped at 10' );
		$parts = ProductCarouselRenderer::build_card_context( array( 'productDescriptionLimitType' => 'pages', 'productDescriptionLimit' => array( 'Desktop' => 999 ), 'productDescriptionSource' => 'x' ) );
		$this->assert_same( array( 'short', 'words', 200 ), array( $parts['description_source'], $parts['description_limit_type'], $parts['description_limit'] ), 'Unknown values fall back; words are capped at 200' );
		$parts = ProductCarouselRenderer::build_card_context( array( 'productDescriptionLimitType' => 'characters', 'productDescriptionLimit' => array( 'Desktop' => 5000 ) ) );
		$this->assert_same( 1000, $parts['description_limit'], 'Characters are capped at 1000' );
		$parts = ProductCarouselRenderer::build_card_context( array( 'productNameTag' => 'h5', 'productNameLimitType' => 'words', 'productNameLimit' => array( 'Desktop' => 4, 'Tablet' => 9 ) ) );
		$this->assert_same( array( 'h5', 'words', 4 ), array( $parts['name_tag'], $parts['name_limit_type'], $parts['name_limit'] ), 'The name tag and the Desktop word limit reach the cards' );
		$parts = ProductCarouselRenderer::build_card_context( array( 'productNameTag' => array( 'h1' ), 'productNameLimitType' => 'pages' ) );
		$this->assert_same( array( 'h3', 'lines' ), array( $parts['name_tag'], $parts['name_limit_type'] ), 'A malformed tag and an unknown limit fall back to the defaults' );
		$parts = ProductCarouselRenderer::build_card_context( array( 'productNameLimitType' => 'none', 'productNameLimit' => array( 'Desktop' => 5 ) ) );
		$this->assert_same( array( 'none', 2 ), array( $parts['name_limit_type'], $parts['name_limit'] ), 'An explicit None keeps the whole name' );
		$this->assert_same( 'zoom', ProductCarouselRenderer::build_card_context( array( 'imageHoverEffect' => 'zoom' ) )['hover_image'], 'The hover effect reaches the cards' );
		$parts = ProductCarouselRenderer::build_card_context( array( 'showProductBrand' => array( 'Desktop' => false, 'Tablet' => false, 'Mobile' => true ), 'brandLabel' => 'Maker:', 'skuLabel' => array( 'x' ) ) );
		$this->assert_same( array( true, 'Maker:', false, '' ), array( $parts['show_brand'], $parts['brand_label'], $parts['show_sku'], $parts['sku_label'] ), 'Details: on for any device, custom labels, malformed labels empty' );
		$this->assert_same( array( 'price', 'name', 'terms', 'description', 'rating', 'meta', 'stock', 'button' ), ProductCarouselRenderer::build_card_context( array( 'cardElementOrder' => array( 'price', 'name', 'price' ) ) )['element_order'], 'The card element order reaches the cards, completed' );
		$this->assert_same( 'medium', ProductCarouselRenderer::build_card_context( array( 'productImageSize' => 'medium' ) )['image_size'], 'A registered image size reaches the cards' );
		$this->assert_same( 'full', ProductCarouselRenderer::build_card_context( array( 'productImageSize' => 'full' ) )['image_size'], 'The full size is allowed' );
		$this->assert_same( 'woocommerce_thumbnail', ProductCarouselRenderer::build_card_context( array( 'productImageSize' => 'huge' ) )['image_size'], 'An unregistered size falls back to the WooCommerce thumbnail' );
		$this->assert_same( array( 12, 0 ), array( ProductCarouselRenderer::build_card_context( array( 'productPlaceholderId' => '12' ) )['placeholder_id'], ProductCarouselRenderer::build_card_context( array( 'productPlaceholderId' => -4 ) )['placeholder_id'] ), 'The placeholder ID is a whole number, never negative' );
		$this->assert_same( 'none', ProductCarouselRenderer::build_card_context( array( 'imageHoverEffect' => 'spin' ) )['hover_image'], 'An unknown hover effect is none' );
		$this->assert_contains( 'has-badge-top-left has-badge-pill', $this->wrapper_class_of( ProductCarouselRenderer::render( array( 'saleBadgePosition' => 'top-left', 'saleBadgeShape' => 'pill' ) ) ), 'The wrapper carries the badge classes' );
	}

	/**
	 * Test 10: the marquee and the desktop grid / mobile carousel modes.
	 *
	 * @return void
	 */
	public function test_carousel_modes(): void {
		$this->add_products( 6 );
		$html     = ProductCarouselRenderer::render(
			array(
				'blockId'      => 'gslider-product-carousel-marquee',
				'carouselMode' => 'marquee',
				'marqueeSpeed' => 9000,
			)
		);
		$settings = $this->settings_of( $html );

		$this->assert_contains( 'is-mode-marquee', $this->wrapper_class_of( $html ), 'The wrapper names the marquee mode' );
		$this->assert_same( true, $settings['freeMode']['enabled'] ?? null, 'The marquee scrolls freely' );
		$this->assert_same( 9000, $settings['speed'] ?? null, 'The marquee speed is used' );
		$this->assert_not_contains( '<div class="swiper-button-next"', $html, 'The marquee has no arrows' );
		$this->assert_not_contains( '<div class="swiper-pagination', $html, 'The marquee has no pagination' );
		$this->assert_contains( 'class="gslider-play-pause"', $html, 'The marquee moves on its own, so it has a pause button' );
		$this->assert_not_contains(
			'gslider-play-pause',
			ProductCarouselRenderer::render(
				array(
					'carouselMode'  => 'marquee',
					'showPlayPause' => false,
				)
			),
			'The marquee pause button can be turned off'
		);

		$settings = $this->settings_of( ProductCarouselRenderer::render( array( 'carouselMode' => 'mobile-only' ) ) );
		$this->assert_same( false, $settings['breakpoints']['1025']['enabled'] ?? null, 'Desktops show a grid, not a carousel' );
		$this->assert_same( 'carousel', ProductCarouselRenderer::build_render_context( array( 'carouselMode' => 'ticker' ) )['carousel_mode'], 'An unknown mode is the standard carousel' );
	}

	/**
	 * Test 11: effects and direction follow Post Carousel's rules for card layouts.
	 *
	 * @return void
	 */
	public function test_effects_and_direction(): void {
		$this->add_products( 4 );
		$one = array(
			'Desktop' => 1,
			'Tablet'  => 1,
			'Mobile'  => 1,
		);

		$settings = $this->settings_of(
			ProductCarouselRenderer::render(
				array(
					'carouselEffect'    => 'fade',
					'carouselPerColumn' => $one,
				)
			)
		);
		$this->assert_same( 'fade', $settings['effect'] ?? null, 'Fade runs with one product per view' );
		$this->assert_same( array( 'crossFade' => true ), $settings['fadeEffect'] ?? null, 'Fade cross-fades' );
		$this->assert_same( 'slide', $this->settings_of( ProductCarouselRenderer::render( array( 'carouselEffect' => 'cube' ) ) )['effect'] ?? null, 'Cube with several columns slides instead' );
		$this->assert_same( 'coverflow', $this->settings_of( ProductCarouselRenderer::render( array( 'carouselEffect' => 'coverflow' ) ) )['effect'] ?? null, 'Coverflow runs with several columns' );
		$this->assert_same( 'slide', $this->settings_of( ProductCarouselRenderer::render( array( 'carouselEffect' => 'ripple' ) ) )['effect'] ?? null, 'An unknown effect slides' );

		$html = ProductCarouselRenderer::render( array( 'carouselDirection' => 'vertical' ) );
		$this->assert_contains( 'is-direction-vertical', $this->wrapper_class_of( $html ), 'The wrapper names the vertical direction' );
		$this->assert_same( 'vertical', $this->settings_of( $html )['direction'] ?? null, 'The carousel moves up and down' );
		$this->assert_same(
			'horizontal',
			ProductCarouselRenderer::build_render_context(
				array(
					'carouselDirection' => 'vertical',
					'carouselEffect'    => 'cube',
					'carouselPerColumn' => $one,
				)
			)['carousel_direction'],
			'A 3D effect keeps the carousel horizontal'
		);
		$this->assert_same( 'horizontal', ProductCarouselRenderer::build_render_context( array( 'carouselDirection' => 'vertical', 'carouselMode' => 'marquee' ) )['carousel_direction'], 'The marquee stays horizontal' );
	}

	/**
	 * Test 12: the thumbnail strip lists the products, in slide order, by name.
	 *
	 * @return void
	 */
	public function test_thumbnail_strip(): void {
		$this->add_products( 3 );
		$html = ProductCarouselRenderer::render(
			array(
				'blockId'       => 'gslider-product-carousel-thumbs',
				'showThumbsNav' => true,
			)
		);

		$this->assert_contains( 'has-thumb-strip', $this->wrapper_class_of( $html ), 'The wrapper names the strip' );
		$this->assert_contains( '<aside class="gslider-post-thumbs gslider-product-thumbs swiper" aria-label="Product thumbnails">', $html, 'The strip is labelled and uses the shared strip class' );
		$this->assert_same( 3, substr_count( $html, 'gslider-newsroom-queue-item' ), 'One thumbnail per product' );
		$this->assert_contains( 'data-slide-index="2"><', str_replace( "\n", '', preg_replace( '/>\s+</', '><', $html ) ), 'The last thumbnail moves to slide 2' );
		$this->assert_contains( '<h4 class="gslider-queue-title">Product 2</h4>', $html, 'Each thumbnail is named by its product' );
		$this->assert_not_contains( 'gslider-queue-meta', $html, 'Product thumbnails have no meta line' );
		$this->assert_same( true, strpos( $html, '<aside class="gslider-post-thumbs' ) > strpos( $html, "\n    </div>\n" ), 'The strip follows the slider' );
		$this->assert_contains( 'is-thumbs-fill', $this->wrapper_class_of( ProductCarouselRenderer::render( array( 'showThumbsNav' => true, 'thumbStripSize' => 'fill' ) ) ), 'The fill size is named on the wrapper' );
		$this->assert_not_contains( 'gslider-post-thumbs', ProductCarouselRenderer::render( array( 'showThumbsNav' => true, 'carouselMode' => 'marquee' ) ), 'The marquee has no strip' );
		$this->assert_not_contains( 'gslider-post-thumbs', ProductCarouselRenderer::render( array() ), 'No strip by default' );
	}

	/**
	 * Test 13: centred slides and free scroll are off by default and follow their settings.
	 *
	 * @return void
	 */
	public function test_centered_and_free_scroll(): void {
		$this->add_products( 5 );
		$default = $this->settings_of( ProductCarouselRenderer::render( array() ) );
		$this->assert_same( false, isset( $default['centeredSlides'] ) || isset( $default['freeMode'] ), 'Neither is on by default' );

		$settings = $this->settings_of(
			ProductCarouselRenderer::render(
				array(
					'centeredSlides' => true,
					'freeMode'       => true,
				)
			)
		);
		$this->assert_same( true, $settings['centeredSlides'] ?? null, 'The active product can be centred' );
		$this->assert_same(
			array(
				'enabled'  => true,
				'momentum' => true,
			),
			$settings['freeMode'] ?? null,
			'The carousel can scroll freely'
		);
	}

	/**
	 * Case 14: images load lazily; above the fold the first view loads at once.
	 *
	 * @return void
	 */
	public function test_image_loading_and_feature_scripts(): void {
		$this->add_products( 6 );
		$calls  = array();
		$record = static function ( $image, $product, $size, $attr ) use ( &$calls ) {
			$calls[] = (array) $attr;
			return $image;
		};
		add_filter( 'woocommerce_product_get_image', $record, 10, 4 );

		ProductCarouselRenderer::render( array( 'productSource' => 'best_selling' ) );
		$this->assert_same( 'popularity', $GLOBALS['gslider_test_query_ordering'] ?? null, 'Best selling runs with WooCommerce\'s popularity order' );
		$this->assert_same( '', WC()->query->active_ordering, 'and the order is removed after the query' );
		ProductCarouselRenderer::render( array( 'productSource' => 'top_rated' ) );
		$this->assert_same( 'rating', $GLOBALS['gslider_test_query_ordering'] ?? null, 'Top rated runs with WooCommerce\'s rating order' );
		ProductCarouselRenderer::render( array() );
		$this->assert_same( '', $GLOBALS['gslider_test_query_ordering'] ?? null, 'Other sources keep their own order' );
		$calls = array();

		ProductCarouselRenderer::render( array() );
		$this->assert_same( array(), array_column( array_slice( $calls, 0, 3 ), 'loading' ), 'By default WordPress decides for the three cards of the first view' );
		$this->assert_same( array( 'lazy', 'lazy', 'lazy' ), array_column( array_slice( $calls, 3 ), 'loading' ), 'and the later cards load lazily' );
		$this->assert_same( array(), array_filter( array_column( $calls, 'fetchpriority' ) ), 'No image asks for a high priority by default' );

		$calls = array();
		ProductCarouselRenderer::render( array( 'aboveTheFold' => true ) );
		$this->assert_same( array( 'eager', 'eager', 'eager', 'lazy', 'lazy', 'lazy' ), array_column( $calls, 'loading' ), 'Above the fold, the three cards of the first view load at once' );
		$this->assert_same( array( 'high', 'high', 'high' ), array_values( array_filter( array_column( $calls, 'fetchpriority' ) ) ), 'and ask for a high priority' );

		remove_filter( 'woocommerce_product_get_image', $record, 10 );

		$this->assert_same( 3, ProductCarouselRenderer::first_view_count( array() ), 'The first view is the most columns on any device' );
		$this->assert_same( 4, ProductCarouselRenderer::first_view_count( array( 'peekNextProduct' => array( 'Desktop' => true ) ) ), 'A peeking card counts' );
		$this->assert_same( 5, ProductCarouselRenderer::first_view_count( array( 'carouselPerColumn' => array( 'Desktop' => 2, 'Tablet' => 5, 'Mobile' => 1 ) ) ), 'whichever device has the most columns' );

		$handles = static function ( array $attributes, $block = null ): array {
			$GLOBALS['enqueued_scripts'] = array();
			$GLOBALS['enqueued_styles']  = array();
			$html = ProductCarouselRenderer::render( $attributes, '', $block );
			$used = array_merge( array_keys( $GLOBALS['enqueued_scripts'] ), array_keys( $GLOBALS['enqueued_styles'] ) );
			return array(
				array_values( preg_grep( '/lightbox/', $used ) ),
				substr_count( $html, ' data-gslider-lightbox-labels="' ),
				substr_count( $html, ' data-gslider-legacy-lightbox' ),
			);
		};
		// The files are for a visitor's page only.
		$GLOBALS['is_admin_mock'] = false;
		$new = array( 'gslider-blocks-zenlightbox-script', 'gslider-blocks-zenlightbox-style' );
		$on  = array( 'imageLightbox' => true );
		$this->assert_same( array( array(), 0, 0 ), $handles( array() ), 'Without the image lightbox no lightbox file loads' );
		$this->assert_same( array( $new, 1, 0 ), $handles( $on ), 'With it both ZenLightbox files load and the wrapper gets the labels' );
		$given = array();
		$ask   = static function ( $legacy, $html, $block ) use ( &$given ) {
			$given = $block;
			return true;
		};
		add_filter( 'gslider_legacy_lightbox', $ask, 10, 3 );
		$this->assert_same( array( array( 'gslider-blocks-fslightbox-script' ), 0, 1 ), $handles( $on ), 'gslider_legacy_lightbox brings back the previous one' );
		$this->assert_same( array( 'blockName' => 'gslider-blocks/product-carousel', 'attrs' => $on ), $given, 'The filter gets the name and the attributes of the block' );
		remove_all_filters( 'gslider_legacy_lightbox' );
		add_filter( 'gslider_load_lightbox', '__return_false' );
		$this->assert_same( array( array(), 0, 0 ), $handles( $on ), 'gslider_load_lightbox keeps it off' );
		remove_all_filters( 'gslider_load_lightbox' );
		unset( $GLOBALS['is_admin_mock'] );
		$this->assert_same( array( array(), 0, 0 ), $handles( $on ), 'The admin gets the block without them' );
		$this->assert_same( array( true, false ), array( ProductCarouselRenderer::build_card_context( array( 'imageLightbox' => true ) )['image_lightbox'], ProductCarouselRenderer::build_card_context( array() )['image_lightbox'] ), 'The lightbox option reaches the cards' );
	}

	/**
	 * Case 15: related products relate to the product of the block's context.
	 *
	 * @return void
	 */
	public function test_related_products_follow_the_page(): void {
		gslider_wc_stub_reset();
		$shirt  = gslider_wc_stub_add_product( array( 'name' => 'Shirt', 'category_ids' => array( 15 ) ) );
		$hoodie = gslider_wc_stub_add_product( array( 'name' => 'Hoodie', 'category_ids' => array( 15 ) ) );
		gslider_wc_stub_add_product( array( 'name' => 'Mug', 'category_ids' => array( 20 ) ) );

		$block                    = new WP_Block();
		$block->context['postId'] = $shirt->get_id();
		$html                     = ProductCarouselRenderer::render( array( 'productSource' => 'related' ), '', $block );
		$this->assert_same( array( $hoodie->get_id() ), $GLOBALS['gslider_test_query_args']['post__in'] ?? null, 'The product of the page relates to its category, without itself' );
		$this->assert_contains( 'Hoodie', $html, 'The related product prints' );
		$this->assert_same( false, strpos( $html, 'Shirt' ), 'The product itself does not print' );

		$this->assert_same( '', ProductCarouselRenderer::render( array( 'productSource' => 'related' ) ), 'Without a product to relate to, nothing prints' );

		$html = ProductCarouselRenderer::render(
			array(
				'productSource'   => 'related',
				'relatedFallback' => 'latest',
			)
		);
		$this->assert_contains( 'Mug', $html, 'The fallback source prints without a product' );
	}

	/**
	 * Case 16: cross-sells on the cart page.
	 *
	 * @return void
	 */
	public function test_cart_cross_sells_skip_page_cache(): void {
		gslider_wc_stub_reset();
		$cap   = gslider_wc_stub_add_product( array( 'name' => 'Cap' ) );
		$bag   = gslider_wc_stub_add_product( array( 'name' => 'Bag' ) );
		$shirt = gslider_wc_stub_add_product( array( 'name' => 'Shirt', 'cross_sell_ids' => array( $bag->get_id() ) ) );

		$GLOBALS['gslider_wc_stub_nocache'] = 0;
		$block                              = new WP_Block();
		$block->context['postId']           = $shirt->get_id();
		$html                               = ProductCarouselRenderer::render( array( 'productSource' => 'cross_sells' ), '', $block );
		$this->assert_contains( 'Bag', $html, 'A product page shows the cross-sells of its product' );
		$this->assert_same( 0, $GLOBALS['gslider_wc_stub_nocache'], 'and stays cacheable' );

		$GLOBALS['gslider_wc_stub_is_cart'] = true;
		WC()->cart                          = new WC_Cart( array( $cap->get_id() ) );
		$html                               = ProductCarouselRenderer::render( array( 'productSource' => 'cross_sells' ) );
		$GLOBALS['gslider_wc_stub_is_cart'] = false;
		WC()->cart                          = null;
		$this->assert_contains( 'Cap', $html, 'The cart page shows the cross-sells of the cart' );
		$this->assert_same( false, strpos( $html, 'Bag' ), 'and only those' );
		$this->assert_same( 1, $GLOBALS['gslider_wc_stub_nocache'], 'A list read from the cart keeps the page out of page caches' );
	}

	/**
	 * Case 17: the slides move in 500ms by default, one card per press.
	 *
	 * @return void
	 */
	public function test_speed_default(): void {
		$this->add_products( 12 );
		$page = function ( array $settings ): array {
			$out = array();
			foreach ( array( '1025', '768', '0' ) as $breakpoint ) {
				$out[] = array(
					$settings['breakpoints'][ $breakpoint ]['speed'] ?? null,
					$settings['breakpoints'][ $breakpoint ]['slidesPerGroup'] ?? null,
				);
			}
			return $out;
		};

		$this->assert_same(
			array( array( 500, null ), array( 500, null ), array( 500, null ) ),
			$page( $this->settings_of( ProductCarouselRenderer::render( array() ) ) ),
			'A block without the speed moves in 500ms, one card per press, on every device'
		);
		$this->assert_same(
			array( array( 300, null ), array( 900, null ), array( 1200, null ) ),
			$page( $this->settings_of( ProductCarouselRenderer::render( array( 'speed' => array( 'Desktop' => 300, 'Tablet' => 900, 'Mobile' => 1200 ) ) ) ) ),
			'An explicit speed is kept'
		);
		$this->assert_same( array( 500, 500, 500 ), array_values( ProductCarouselRenderer::swiper_attributes( array( 'speed' => 'x' ) )['speed'] ), 'A malformed speed falls back to the default' );
	}
}

if ( $gslider_without_wc ) {
	( new ProductCarouselRendererTest() )->run_without_woocommerce();
	exit( 0 );
}

( new ProductCarouselRendererTest() )->run_all_tests();
