<?php
/**
 * Unit tests for GSlider\Blocks\ProductCarousel\ProductQuickView.
 *
 * Verifies that:
 * 1. The route is a public GET with a numeric ID, registered only with WooCommerce.
 * 2. Only published, visible products without a password that are not variations are shown; others give a 404.
 * 3. The quick view has the gallery with thumbnail buttons, the name, price, short description, the purchase part and a link to the product.
 * 4. A variable product gets the chooser with single-size images and then the quantity field, a simple product gets the quantity field, and the caller's product is restored.
 *
 * @package GSlider\Tests\Blocks\ProductCarousel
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

require_once dirname( __DIR__, 2 ) . '/stubs/wp-kses-escaping.php';
require_once dirname( __DIR__, 2 ) . '/stubs/woocommerce.php';
require_once dirname( __DIR__, 2 ) . '/bootstrap.php';
require_once ABSPATH . 'includes/Interfaces/Registrable.php';
require_once ABSPATH . 'includes/Traits/SingletonTrait.php';
require_once ABSPATH . 'includes/Carousel/AttributeSanitizer.php';
require_once ABSPATH . 'includes/Query/PostQueryBuilder.php';
require_once ABSPATH . 'includes/Query/ProductQueryBuilder.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductBadges.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductDescription.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductVariations.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductCardBuilder.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductQuickView.php';

use GSlider\Blocks\ProductCarousel\ProductQuickView;

/**
 * Test class for GSlider\Blocks\ProductCarousel\ProductQuickView.
 */
class ProductQuickViewTest {

	/**
	 * Assert a condition is true.
	 *
	 * @param bool   $condition Condition.
	 * @param string $message   Message.
	 * @return void
	 */
	private function assert_true( bool $condition, string $message ): void {
		if ( ! $condition ) {
			fwrite( STDERR, "FAIL: {$message}\n" );
			exit( 1 );
		}
		fwrite( STDOUT, "OK: {$message}\n" );
	}

	/**
	 * Assert a string contains a part.
	 *
	 * @param string $needle   Expected part.
	 * @param string $haystack Actual string.
	 * @param string $message  Message.
	 * @return void
	 */
	private function assert_contains( string $needle, string $haystack, string $message ): void {
		if ( false === strpos( $haystack, $needle ) ) {
			fwrite( STDERR, "FAIL: {$message} (Missing: {$needle}, Got: {$haystack})\n" );
			exit( 1 );
		}
		fwrite( STDOUT, "OK: {$message}\n" );
	}

	/**
	 * The HTTP status of a route answer.
	 *
	 * @param mixed $response Route answer.
	 * @return int
	 */
	private function status_of( $response ): int {
		if ( $response instanceof WP_Error ) {
			return (int) ( $response->get_error_data()['status'] ?? 0 );
		}
		return (int) $response->get_status();
	}

	/**
	 * Runs every test.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		gslider_wc_stub_reset();
		$this->test_route();
		$this->test_who_can_see();
		$this->test_content();
		$this->test_purchase();
		fwrite( STDOUT, "\nAll ProductQuickView tests passed.\n" );
	}

	/**
	 * Test 1: the route.
	 *
	 * @return void
	 */
	public function test_route(): void {
		global $wp_rest_routes;
		$wp_rest_routes = array();
		ProductQuickView::getInstance()->register_routes();
		$route = $wp_rest_routes['gslider/v1']['/product-quick-view/(?P<id>\d+)'] ?? null;
		$this->assert_true( is_array( $route ) && 'GET' === $route['methods'] && '__return_true' === $route['permission_callback'], 'The route is a public GET' );
		$this->assert_true( 'absint' === $route['args']['id']['sanitize_callback'] && 1 === $route['args']['id']['minimum'], 'The ID is a positive whole number' );
	}

	/**
	 * Test 2: only products anyone may see.
	 *
	 * @return void
	 */
	public function test_who_can_see(): void {
		global $wp_mock_posts;
		$route = ProductQuickView::getInstance();

		$shown = gslider_wc_stub_add_product( array( 'name' => 'Cap' ) );
		$this->assert_true( 200 === $this->status_of( $route->get_item( new WP_REST_Request( array( 'id' => $shown->get_id() ) ) ) ), 'A published, visible product is shown' );

		$draft  = gslider_wc_stub_add_product( array( 'status' => 'draft' ) );
		$hidden = gslider_wc_stub_add_product( array( 'catalog_visibility' => 'hidden' ) );
		$locked = gslider_wc_stub_add_product();
		$wp_mock_posts[ $locked->get_id() ]->post_password = 'secret';
		foreach ( array( 'A draft' => $draft, 'A hidden product' => $hidden, 'A password-protected product' => $locked ) as $label => $product ) {
			$response = $route->get_item( new WP_REST_Request( array( 'id' => $product->get_id() ) ) );
			$this->assert_true( 404 === $this->status_of( $response ) && 'gslider_quick_view_not_found' === $response->get_error_code(), $label . ' gives a 404' );
		}
		$this->assert_true( 404 === $this->status_of( $route->get_item( new WP_REST_Request( array( 'id' => 987654 ) ) ) ), 'A missing product gives a 404' );
	}

	/**
	 * Test 3: what the quick view shows.
	 *
	 * @return void
	 */
	public function test_content(): void {
		$product = gslider_wc_stub_add_product(
			array(
				'name'              => 'Cap <b>Pro</b>',
				'regular_price'     => '20',
				'image_id'          => 41,
				'gallery_image_ids' => array( 42, 41 ),
				'short_description' => '<p>Warm.</p>',
			)
		);

		$data = ProductQuickView::getInstance()->get_item( new WP_REST_Request( array( 'id' => $product->get_id() ) ) )->get_data();
		$html = $data['html'];
		$this->assert_contains( '<div class="gslider-product-carousel-quick-view-product"><div class="gslider-product-carousel-quick-view-gallery"><img', $html, 'The gallery comes first' );
		$this->assert_contains( 'gslider-product-carousel-quick-view-image', $html, 'The main image is marked for the thumbnails and variations' );
		$this->assert_true( 2 === substr_count( $html, 'class="gslider-product-carousel-quick-view-thumb"' ), 'Each image once: the featured image and the other gallery image' );
		$this->assert_contains( 'aria-pressed="true" data-src="https://example.org/wp-content/uploads/image-41-woocommerce_single.jpg"', $html, 'The first thumbnail is the shown image' );
		$this->assert_contains( 'aria-label="Image 2 of 2: Cap Pro"', $html, 'Thumbnails are named by number and product' );
		$this->assert_contains( '<h2 class="gslider-product-carousel-quick-view-name">Cap Pro</h2>', $html, 'The name is a plain heading' );
		$this->assert_contains( '<div class="gslider-product-carousel-price"><span class="price">', $html, 'The price shows' );
		$this->assert_contains( '<div class="gslider-product-carousel-quick-view-description"><p>Warm.</p>', $html, 'The short description shows' );
		$this->assert_contains( 'class="gslider-product-carousel-quick-view-link" href="' . $product->get_permalink() . '">View full details</a>', $html, 'A link opens the product page' );

		$single = gslider_wc_stub_add_product( array( 'name' => 'Bare' ) );
		$html   = ProductQuickView::render( $single );
		$this->assert_true( false === strpos( $html, 'quick-view-thumbs' ) && false === strpos( $html, 'quick-view-description' ), 'One image has no thumbnails, and an empty description no box' );
	}

	/**
	 * Test 4: what buys the product.
	 *
	 * @return void
	 */
	public function test_purchase(): void {
		$GLOBALS['attachment_image_src_mock'] = array( 81 => array( 'https://example.org/red-600.jpg', 600, 600, true ) );
		$variable                             = gslider_wc_stub_add_product(
			array(
				'name'          => 'Hoodie',
				'regular_price' => '45',
				'children'      => array( 11 ),
				'meta'          => array(
					'_gslider_stub_variation_attributes'  => array( 'Color' => array( 'Red', 'Blue' ) ),
					'_gslider_stub_available_variations' => array(
						array( 'variation_id' => 11, 'attributes' => array( 'attribute_color' => 'Red' ), 'is_in_stock' => true, 'is_purchasable' => true, 'image_id' => 81 ),
					),
				),
			),
			'variable'
		);
		$GLOBALS['product'] = 'caller-product';
		$html               = ProductQuickView::render( $variable );
		$this->assert_contains( '<div class="gslider-product-carousel-actions"><div class="gslider-product-carousel-variations" hidden', $html, 'A variable product gets the chooser' );
		$this->assert_contains( 'data-gslider-variable="true"', $html, 'Its button waits for a variation' );
		$this->assert_true( strpos( $html, 'gslider-product-carousel-variations' ) < strpos( $html, 'gslider-product-carousel-quantity' ) && strpos( $html, 'gslider-product-carousel-quantity' ) < strpos( $html, 'data-gslider-variable' ), 'The chooser, then the quantity, then the button' );
		$this->assert_contains( 'red-600.jpg', $html, 'Variation images are the quick view size' );
		$this->assert_true( 'caller-product' === $GLOBALS['product'], 'The caller\'s product is restored' );
		unset( $GLOBALS['product'] );

		$simple = gslider_wc_stub_add_product( array( 'name' => 'Mug', 'regular_price' => '9' ) );
		$html   = ProductQuickView::render( $simple );
		$this->assert_contains( '<div class="gslider-product-carousel-quantity" hidden>', $html, 'A simple product gets the quantity field' );
		$this->assert_contains( 'data-gslider-add-to-cart="true"', $html, 'Its button goes to the cart module' );
	}
}

( new ProductQuickViewTest() )->run_all_tests();
