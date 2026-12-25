<?php
/**
 * Unit tests for GSlider\Blocks\ProductCarousel\ProductBadges.
 *
 * Verifies that:
 * 1. No badge is on by default, and a badge is on when it shows on any device.
 * 2. Texts are plain, defaults fill empty texts, a custom badge needs a text, and unknown positions fall back to top right.
 * 3. Number settings are read from the Desktop key and kept within their range.
 * 4. Each badge appears only on products that meet its rule.
 * 5. Best sellers come from one query per block, only when that badge is on, and only products with sales count.
 *
 * @package GSlider\Tests\Blocks\ProductCarousel
 */

require_once dirname( __DIR__, 2 ) . '/stubs/woocommerce.php';
require_once dirname( __DIR__, 2 ) . '/bootstrap.php';

if ( ! class_exists( 'WP_Query', false ) ) {
	/**
	 * WP_Query stand-in for the best-seller query: stub products with sales,
	 * most sold first, as IDs. Counts the queries it runs.
	 */
	class WP_Query {

		/**
		 * Matching product IDs.
		 *
		 * @var int[]
		 */
		public $posts = array();

		/**
		 * Runs the query.
		 *
		 * @param array $args Query arguments.
		 */
		public function __construct( $args = array() ) {
			$GLOBALS['gslider_test_query_count'] = ( $GLOBALS['gslider_test_query_count'] ?? 0 ) + 1;
			$GLOBALS['gslider_test_query_args']  = $args;

			$products = array_filter(
				$GLOBALS['gslider_wc_stub_products'] ?? array(),
				static function ( $product ) {
					return $product->get_total_sales() > 0;
				}
			);
			uasort(
				$products,
				static function ( $a, $b ) {
					return $b->get_total_sales() <=> $a->get_total_sales();
				}
			);
			$this->posts = array_slice( array_keys( $products ), 0, (int) ( $args['posts_per_page'] ?? 10 ) );
		}
	}
}

require_once ABSPATH . 'includes/Carousel/AttributeSanitizer.php';
require_once ABSPATH . 'includes/Query/PostQueryBuilder.php';
require_once ABSPATH . 'includes/Query/ProductQueryBuilder.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductBadges.php';

use GSlider\Blocks\ProductCarousel\ProductBadges;

/**
 * Test class for GSlider\Blocks\ProductCarousel\ProductBadges.
 */
class ProductBadgesTest {

	/**
	 * Assert two values are identical.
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
	 * A per-device toggle.
	 *
	 * @param bool $desktop Desktop.
	 * @param bool $tablet  Tablet.
	 * @param bool $mobile  Mobile.
	 * @return array
	 */
	private function on( bool $desktop = true, bool $tablet = true, bool $mobile = true ): array {
		return array(
			'Desktop' => $desktop,
			'Tablet'  => $tablet,
			'Mobile'  => $mobile,
		);
	}

	/**
	 * Texts of the badges a product earns.
	 *
	 * @param WC_Product $product Product.
	 * @param array      $badges  Settings.
	 * @return string[]
	 */
	private function texts( $product, array $badges ): array {
		return array_column( ProductBadges::for_product( $product, $badges ), 'text' );
	}

	/**
	 * Runs every test.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		$this->test_parse();
		$this->test_numbers();
		$this->test_rules();
		$this->test_best_sellers();
	}

	/**
	 * Tests 1 and 2: which badges are on, their texts and positions.
	 *
	 * @return void
	 */
	public function test_parse(): void {
		$this->assert_same( array(), ProductBadges::parse( array() ), 'No badge is on by default' );
		$this->assert_same( array(), ProductBadges::parse( array( 'showNewBadge' => $this->on( false, false, false ) ) ), 'A badge off on every device is off' );
		$this->assert_same( array(), ProductBadges::parse( array( 'showNewBadge' => true ) ), 'A malformed toggle is off' );

		$badges = ProductBadges::parse(
			array(
				'showNewBadge'          => $this->on( false, false, true ),
				'showFeaturedBadge'     => $this->on(),
				'featuredBadgeText'     => ' <b>Staff</b> pick ',
				'featuredBadgePosition' => 'bottom-left',
				'showTopRatedBadge'     => $this->on(),
				'topRatedBadgePosition' => 'middle" onclick="x',
				'showCustomBadge'       => $this->on(),
				'customBadgeText'       => '<i></i>',
			)
		);
		$this->assert_same( array( 'new', 'featured', 'top_rated' ), array_keys( $badges['items'] ), 'Badges on any device are on; a custom badge without words is off' );
		$this->assert_same(
			array(
				'text'     => 'New',
				'position' => 'top-right',
				'class'    => 'new',
			),
			$badges['items']['new'],
			'An empty text keeps the default, and the default corner is top right'
		);
		$this->assert_same( 'Staff pick', $badges['items']['featured']['text'], 'Texts are plain and trimmed' );
		$this->assert_same( 'bottom-left', $badges['items']['featured']['position'], 'A valid position is kept' );
		$this->assert_same( 'top-right', $badges['items']['top_rated']['position'], 'An unknown position falls back to top right' );
		$this->assert_same( false, isset( $badges['best_sellers'] ), 'No best-seller data without that badge' );

		$custom = ProductBadges::parse(
			array(
				'showCustomBadge'       => $this->on(),
				'customBadgeText'       => 'Eco',
				'customBadgeCategories' => array( '5', 5, -2, 'x', 7 ),
				'customBadgeTags'       => 'not-a-list',
			)
		);
		$this->assert_same( array( 5, 7 ), $custom['custom_categories'], 'Custom badge categories are positive, unique IDs' );
		$this->assert_same( array(), $custom['custom_tags'], 'A malformed tag list is empty' );
	}

	/**
	 * Test 3: number settings.
	 *
	 * @return void
	 */
	public function test_numbers(): void {
		$on = $this->on();

		$badges = ProductBadges::parse( array( 'showNewBadge' => $on, 'newBadgeDays' => array( 'Desktop' => 7, 'Tablet' => 99, 'Mobile' => 99 ) ) );
		$this->assert_same( true, abs( $badges['new_after'] - ( time() - 7 * DAY_IN_SECONDS ) ) <= 2, 'The New cut-off is the Desktop number of days ago' );

		$badges = ProductBadges::parse( array( 'showNewBadge' => $on, 'newBadgeDays' => array( 'Desktop' => 5000 ) ) );
		$this->assert_same( true, abs( $badges['new_after'] - ( time() - 365 * DAY_IN_SECONDS ) ) <= 2, 'Days are capped at 365' );

		$badges = ProductBadges::parse( array( 'showBestSellerBadge' => $on ) );
		$this->assert_same( 10, $badges['best_seller_count'], 'Ten best sellers by default' );
		$badges = ProductBadges::parse( array( 'showBestSellerBadge' => $on, 'bestSellerBadgeCount' => array( 'Desktop' => 0 ) ) );
		$this->assert_same( 1, $badges['best_seller_count'], 'At least one best seller' );

		$badges = ProductBadges::parse( array( 'showTopRatedBadge' => $on, 'topRatedBadgeMin' => array( 'Desktop' => 'abc' ) ) );
		$this->assert_same( 4.0, $badges['top_rated_min'], 'A non-numeric minimum rating falls back to 4' );
		$badges = ProductBadges::parse( array( 'showTopRatedBadge' => $on, 'topRatedBadgeMin' => 4.5 ) );
		$this->assert_same( 4.5, $badges['top_rated_min'], 'A plain number is read too' );
	}

	/**
	 * Test 4: each badge's rule.
	 *
	 * @return void
	 */
	public function test_rules(): void {
		gslider_wc_stub_reset();
		$on = $this->on();

		$badges = ProductBadges::parse(
			array(
				'showNewBadge'          => $on,
				'newBadgeDays'          => array( 'Desktop' => 30 ),
				'showFeaturedBadge'     => $on,
				'showTopRatedBadge'     => $on,
				'topRatedBadgeMin'      => array( 'Desktop' => 4 ),
				'showCustomBadge'       => $on,
				'customBadgeText'       => 'Eco',
				'customBadgeCategories' => array( 11 ),
				'customBadgeTags'       => array( 21 ),
			)
		);

		$fresh   = gslider_wc_stub_add_product( array( 'date_created' => time() - 3 * DAY_IN_SECONDS ) );
		$old     = gslider_wc_stub_add_product( array( 'date_created' => time() - 90 * DAY_IN_SECONDS ) );
		$undated = gslider_wc_stub_add_product();
		$this->assert_same( array( 'New' ), $this->texts( $fresh, $badges ), 'A product published three days ago is new' );
		$this->assert_same( array(), $this->texts( $old, $badges ), 'A product published 90 days ago is not new' );
		$this->assert_same( array(), $this->texts( $undated, $badges ), 'A product without a date is not new' );

		$featured = gslider_wc_stub_add_product( array( 'featured' => true ) );
		$this->assert_same( array( 'Featured' ), $this->texts( $featured, $badges ), 'A featured product shows the Featured badge' );

		$top    = gslider_wc_stub_add_product( array( 'average_rating' => '4.00', 'rating_count' => 3 ) );
		$low    = gslider_wc_stub_add_product( array( 'average_rating' => '3.99', 'rating_count' => 3 ) );
		$unrated = gslider_wc_stub_add_product( array( 'average_rating' => '5', 'rating_count' => 0 ) );
		$this->assert_same( array( 'Top rated' ), $this->texts( $top, $badges ), 'A rating at the minimum is top rated' );
		$this->assert_same( array(), $this->texts( $low, $badges ), 'A rating below the minimum is not' );
		$this->assert_same( array(), $this->texts( $unrated, $badges ), 'A product without ratings is not top rated' );
		update_option( 'woocommerce_enable_review_rating', 'no' );
		$this->assert_same( array(), $this->texts( $top, $badges ), 'With star ratings off in WooCommerce, no product is top rated' );
		update_option( 'woocommerce_enable_review_rating', 'yes' );

		$in_category = gslider_wc_stub_add_product( array( 'category_ids' => array( 10, 11 ) ) );
		$with_tag    = gslider_wc_stub_add_product( array( 'tag_ids' => array( 21 ) ) );
		$other       = gslider_wc_stub_add_product( array( 'category_ids' => array( 12 ), 'tag_ids' => array( 22 ) ) );
		$this->assert_same( array( 'Eco' ), $this->texts( $in_category, $badges ), 'A product in a chosen category shows the custom badge' );
		$this->assert_same( array( 'Eco' ), $this->texts( $with_tag, $badges ), 'A product with a chosen tag shows the custom badge' );
		$this->assert_same( array(), $this->texts( $other, $badges ), 'Other products do not' );

		$all = gslider_wc_stub_add_product(
			array(
				'date_created'   => time(),
				'featured'       => true,
				'average_rating' => '5',
				'rating_count'   => 1,
				'category_ids'   => array( 11 ),
			)
		);
		$this->assert_same( array( 'New', 'Featured', 'Top rated', 'Eco' ), $this->texts( $all, $badges ), 'A product can earn several badges, in a fixed order' );
		$this->assert_same( array(), ProductBadges::for_product( $all, array() ), 'No settings, no badges' );
	}

	/**
	 * Test 5: best sellers.
	 *
	 * @return void
	 */
	public function test_best_sellers(): void {
		gslider_wc_stub_reset();
		$GLOBALS['gslider_test_query_count'] = 0;

		$first  = gslider_wc_stub_add_product( array( 'total_sales' => 50 ) );
		$second = gslider_wc_stub_add_product( array( 'total_sales' => 20 ) );
		$third  = gslider_wc_stub_add_product( array( 'total_sales' => 5 ) );
		$none   = gslider_wc_stub_add_product( array( 'total_sales' => 0 ) );

		$this->assert_same( array(), ProductBadges::load( array() ), 'Loading without badges runs no query' );
		ProductBadges::load( ProductBadges::parse( array( 'showNewBadge' => $this->on() ) ) );
		$this->assert_same( 0, $GLOBALS['gslider_test_query_count'], 'Other badges run no query' );

		$badges = ProductBadges::load( ProductBadges::parse( array( 'showBestSellerBadge' => $this->on(), 'bestSellerBadgeCount' => array( 'Desktop' => 2 ) ) ) );
		$this->assert_same( 1, $GLOBALS['gslider_test_query_count'], 'One query for the best sellers' );
		$this->assert_same( 2, $GLOBALS['gslider_test_query_args']['posts_per_page'], 'The query asks for the chosen number' );
		$this->assert_same( array( $first->get_id(), $second->get_id() ), $badges['best_sellers'], 'The top sellers, most sold first' );
		$this->assert_same( array( 'Best seller' ), $this->texts( $first, $badges ), 'A top seller shows the badge' );
		$this->assert_same( array(), $this->texts( $third, $badges ), 'A product outside the top N does not' );
		$this->assert_same( array(), $this->texts( $none, $badges ), 'A product without sales does not' );

		ProductBadges::load( ProductBadges::parse( array( 'showBestSellerBadge' => $this->on(), 'bestSellerBadgeCount' => array( 'Desktop' => 2 ) ) ) );
		$this->assert_same( 1, $GLOBALS['gslider_test_query_count'], 'A second block with the same number reuses the ranking' );
	}
}

( new ProductBadgesTest() )->run_all_tests();
