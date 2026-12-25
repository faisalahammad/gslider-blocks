<?php
/**
 * Unit tests for GSlider\Blocks\ProductCarousel\ProductCardsRoute.
 *
 * Verifies that:
 * 1. The cards route is a public POST with settings, a signature and IDs, registered only with WooCommerce.
 * 2. Only settings this site signed are accepted; anything changed is refused with a 400.
 * 3. The cards come in the order of the IDs, up to the limit, only for products anyone may see, and without sold-out products when they are hidden.
 * 4. IDs are read as positive, unique whole numbers, at most 30.
 * 5. A variation shows as its product, once.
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
if ( ! function_exists( 'is_product' ) ) {
	/**
	 * Stub for WooCommerce is_product().
	 *
	 * @return bool
	 */
	function is_product() {
		return ! empty( $GLOBALS['gslider_test_is_product'] );
	}
}
if ( ! function_exists( 'wp_print_inline_script_tag' ) ) {
	/**
	 * Stub for WordPress wp_print_inline_script_tag().
	 *
	 * @param string $script     Script.
	 * @param array  $attributes Attributes.
	 * @return void
	 */
	function wp_print_inline_script_tag( $script, $attributes = array() ) {
		echo '<script id="' . esc_attr( $attributes['id'] ?? '' ) . '">' . $script . '</script>'; // phpcs:ignore
	}
}

require_once dirname( __DIR__, 2 ) . '/stubs/wp-kses-escaping.php';
require_once dirname( __DIR__, 2 ) . '/stubs/woocommerce.php';
require_once dirname( __DIR__, 2 ) . '/bootstrap.php';
require_once ABSPATH . 'includes/Interfaces/Registrable.php';
require_once ABSPATH . 'includes/Traits/SingletonTrait.php';
require_once ABSPATH . 'includes/Carousel/AttributeSanitizer.php';
require_once ABSPATH . 'includes/Utils/Helper.php';
require_once ABSPATH . 'includes/Query/PostQueryBuilder.php';
require_once ABSPATH . 'includes/Query/ProductQueryBuilder.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductBadges.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductDescription.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductVariations.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductCardBuilder.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductQuickView.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductCardsRoute.php';

use GSlider\Blocks\ProductCarousel\ProductCardsRoute;

/**
 * Test class for GSlider\Blocks\ProductCarousel\ProductCardsRoute.
 */
class ProductCardsRouteTest {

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
	 * Product IDs of rendered cards, in order.
	 *
	 * @param string $html Cards.
	 * @return int[]
	 */
	private function ids_in( string $html ): array {
		preg_match_all( '/data-product_id="(\d+)"/', $html, $matches );
		return array_values( array_unique( array_map( 'intval', $matches[1] ) ) );
	}

	/**
	 * A request for cards.
	 *
	 * @param array $signed Signed settings.
	 * @param array $ids    IDs.
	 * @return WP_REST_Request
	 */
	private function request( array $signed, array $ids ) {
		return new WP_REST_Request(
			array(
				'settings'  => $signed['settings'],
				'signature' => $signed['signature'],
				'ids'       => $ids,
			)
		);
	}

	/**
	 * Runs every test.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		gslider_wc_stub_reset();
		$this->test_route();
		$this->test_signature();
		$this->test_cards();
		$this->test_read_ids();
		$this->test_variations();
		fwrite( STDOUT, "\nAll ProductCardsRoute tests passed.\n" );
	}

	/**
	 * Test 1: the route.
	 *
	 * @return void
	 */
	public function test_route(): void {
		global $wp_rest_routes;
		$wp_rest_routes = array();
		ProductCardsRoute::getInstance()->register_routes();
		$route = $wp_rest_routes['gslider/v1']['/product-cards'] ?? null;
		$this->assert_true( is_array( $route ) && 'POST' === $route['methods'] && '__return_true' === $route['permission_callback'], 'The route is a public POST' );
		$this->assert_true( array( 'settings', 'signature', 'ids' ) === array_keys( $route['args'] ), 'It takes the settings, their signature and the IDs' );
	}

	/**
	 * Test 2: only signed settings.
	 *
	 * @return void
	 */
	public function test_signature(): void {
		$product = gslider_wc_stub_add_product( array( 'name' => 'Cap', 'regular_price' => '9' ) );
		$signed  = ProductCardsRoute::sign( array( 'show_image' => true ), 'gslider', 6 );
		$route   = ProductCardsRoute::getInstance();

		$ok = $route->get_cards( $this->request( $signed, array( $product->get_id() ) ) );
		$this->assert_true( $ok instanceof WP_REST_Response && 1 === $ok->get_data()['count'], 'Signed settings are accepted' );

		$tampered             = $signed;
		$tampered['settings'] = str_replace( '"limit":6', '"limit":30', $signed['settings'] );
		$error                = $route->get_cards( $this->request( $tampered, array( $product->get_id() ) ) );
		$this->assert_true( $error instanceof WP_Error && 'gslider_cards_invalid' === $error->get_error_code() && 400 === $error->get_error_data()['status'], 'Changed settings are refused' );

		$forged = $route->get_cards( $this->request( array( 'settings' => $signed['settings'], 'signature' => 'abc' ), array( $product->get_id() ) ) );
		$this->assert_true( $forged instanceof WP_Error, 'A wrong signature is refused' );
	}

	/**
	 * Test 3: the cards.
	 *
	 * @return void
	 */
	public function test_cards(): void {
		$a      = gslider_wc_stub_add_product( array( 'name' => 'A', 'regular_price' => '1' ) );
		$b      = gslider_wc_stub_add_product( array( 'name' => 'B', 'regular_price' => '1' ) );
		$c      = gslider_wc_stub_add_product( array( 'name' => 'C', 'regular_price' => '1' ) );
		$hidden = gslider_wc_stub_add_product( array( 'name' => 'Hidden', 'catalog_visibility' => 'hidden' ) );
		$draft  = gslider_wc_stub_add_product( array( 'name' => 'Draft', 'status' => 'draft' ) );
		$sold   = gslider_wc_stub_add_product( array( 'name' => 'Sold', 'regular_price' => '1', 'stock_status' => 'outofstock' ) );
		$route  = ProductCardsRoute::getInstance();

		$ids  = array( $c->get_id(), $hidden->get_id(), $a->get_id(), $draft->get_id(), 999999, $b->get_id() );
		$data = $route->get_cards( $this->request( ProductCardsRoute::sign( array(), 'gslider', 6 ), $ids ) )->get_data();
		$this->assert_true( array( $c->get_id(), $a->get_id(), $b->get_id() ) === $this->ids_in( $data['html'] ), 'Cards follow the IDs, without hidden, draft or missing products' );
		$this->assert_true( 3 === $data['count'] && false !== strpos( $data['html'], 'class="swiper-slide"' ), 'Each card is a slide' );

		$data = $route->get_cards( $this->request( ProductCardsRoute::sign( array(), 'gslider', 2 ), $ids ) )->get_data();
		$this->assert_true( 2 === $data['count'], 'The limit is kept' );

		$with_sold = array( $sold->get_id(), $a->get_id() );
		$this->assert_true( 2 === $route->get_cards( $this->request( ProductCardsRoute::sign( array(), 'gslider', 6 ), $with_sold ) )->get_data()['count'], 'Sold-out products show by default' );
		$this->assert_true( 1 === $route->get_cards( $this->request( ProductCardsRoute::sign( array(), 'gslider', 6, true ), $with_sold ) )->get_data()['count'], 'Sold-out products stay out when the block hides them' );

		$sale      = gslider_wc_stub_add_product( array( 'name' => 'Sale', 'regular_price' => '10', 'sale_price' => '8' ) );
		$with_sale = array( $sale->get_id(), $a->get_id() );
		$this->assert_true( ProductCardsRoute::sign( array(), 'gslider', 6 ) === ProductCardsRoute::sign( array(), 'gslider', 6, false, 'all' ), 'All products sign the settings as before' );
		$this->assert_true( 2 === $route->get_cards( $this->request( ProductCardsRoute::sign( array(), 'gslider', 6 ), $with_sale ) )->get_data()['count'], 'Products on sale show by default' );
		$this->assert_true( array( $sale->get_id() ) === $this->ids_in( $route->get_cards( $this->request( ProductCardsRoute::sign( array(), 'gslider', 6, false, 'on_sale' ), $with_sale ) )->get_data()['html'] ), 'On sale only keeps the products on sale' );
		$this->assert_true( array( $a->get_id() ) === $this->ids_in( $route->get_cards( $this->request( ProductCardsRoute::sign( array(), 'gslider', 6, false, 'not_on_sale' ), $with_sale ) )->get_data()['html'] ), 'Not on sale leaves them out' );

		$this->assert_true( ProductCardsRoute::sign( array(), 'gslider', 6 ) === ProductCardsRoute::sign( array(), 'gslider', 6, false, 'all', array( 'products' => array(), 'tags' => array( 0 ) ) ), 'No exclusion signs the settings as before' );
		$tagged = gslider_wc_stub_add_product( array( 'name' => 'Tagged', 'regular_price' => '1', 'tag_ids' => array( 41 ) ) );
		$filed  = gslider_wc_stub_add_product( array( 'name' => 'Filed', 'regular_price' => '1', 'category_ids' => array( 31 ) ) );
		$signed = ProductCardsRoute::sign( array(), 'gslider', 6, false, 'all', array( 'products' => array( $b->get_id() ), 'categories' => array( 31 ), 'tags' => array( 41 ) ) );
		$this->assert_true( array( $a->get_id() ) === $this->ids_in( $route->get_cards( $this->request( $signed, array( $b->get_id(), $tagged->get_id(), $filed->get_id(), $a->get_id() ) ) )->get_data()['html'] ), 'Excluded products, categories and tags never show here either' );

		$theme = $route->get_cards( $this->request( ProductCardsRoute::sign( array(), 'theme', 6 ), array( $a->get_id() ) ) )->get_data();
		$this->assert_true( false !== strpos( $theme['html'], 'gslider-product-carousel-theme-card' ), 'The theme card is used when the block uses it' );
	}

	/**
	 * Test 4: IDs.
	 *
	 * @return void
	 */
	public function test_read_ids(): void {
		$this->assert_true( array( 5, 3 ) === ProductCardsRoute::read_ids( array( 5, '3', 5, -1, 0, 'x', 2.5, null ) ), 'IDs are positive, unique whole numbers' );
		$this->assert_true( 30 === count( ProductCardsRoute::read_ids( range( 1, 40 ) ) ), 'At most 30 IDs are read' );
		$this->assert_true( array() === ProductCardsRoute::read_ids( 'not a list' ), 'Something else than a list gives no ID' );
	}

	/**
	 * Test 5: variations.
	 *
	 * @return void
	 */
	public function test_variations(): void {
		$parent = gslider_wc_stub_add_product( array( 'name' => 'Hoodie', 'regular_price' => '45' ), 'variable' );
		$red    = gslider_wc_stub_add_product( array( 'name' => 'Hoodie Red', 'parent_id' => $parent->get_id() ), 'variation' );
		$blue   = gslider_wc_stub_add_product( array( 'name' => 'Hoodie Blue', 'parent_id' => $parent->get_id() ), 'variation' );
		$data   = ProductCardsRoute::getInstance()->get_cards( $this->request( ProductCardsRoute::sign( array(), 'gslider', 6 ), array( $red->get_id(), $blue->get_id() ) ) )->get_data();
		$this->assert_true( 1 === $data['count'] && false !== strpos( $data['html'], 'Hoodie' ), 'Two variations of one product show it once' );
	}
}

( new ProductCardsRouteTest() )->run_all_tests();
