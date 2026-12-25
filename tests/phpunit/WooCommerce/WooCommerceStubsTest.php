<?php
/**
 * Example tests for the WooCommerce stubs in tests/phpunit/stubs/woocommerce.php.
 *
 * Shows how a product test loads the stubs and verifies that:
 * 1. WC() and its query helper exist and add the catalog visibility rules.
 * 2. A stubbed product returns its price, and a sale changes the price HTML only while it runs.
 * 3. The rating HTML matches WooCommerce's markup and follows the store's rating setting.
 * 4. setup_postdata() sets the global $product, and the loop button passes WooCommerce's filters.
 * 5. Each product type prints its own button.
 * 6. Stock, category, related, featured and image helpers return WooCommerce's shapes.
 *
 * @package GSlider\Tests\WooCommerce
 */

require_once dirname( __DIR__ ) . '/stubs/woocommerce.php';
require_once dirname( __DIR__ ) . '/bootstrap.php';

/**
 * Test class for the WooCommerce test stubs.
 */
class WooCommerceStubsTest {

	/**
	 * One day in seconds.
	 *
	 * @var int
	 */
	const DAY = 86400;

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
	 * Clears products, options and filters between tests.
	 *
	 * @return void
	 */
	private function reset(): void {
		global $wp_options, $wp_filters;
		gslider_wc_stub_reset();
		$wp_options = [];
		$wp_filters = [];
	}

	/**
	 * Captures the loop add-to-cart button for a product.
	 *
	 * @param WC_Product $product Product.
	 * @return string
	 */
	private function loop_button( WC_Product $product ): string {
		setup_postdata( get_post( $product->get_id() ) );
		ob_start();
		woocommerce_template_loop_add_to_cart();
		$html = (string) ob_get_clean();
		wp_reset_postdata();
		return $html;
	}

	/**
	 * Runs every test.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		$this->test_wc_query_adds_catalog_visibility_rules();
		$this->test_product_returns_price_and_sale_state();
		$this->test_rating_html_matches_woocommerce();
		$this->test_loop_button_uses_global_product_and_filters();
		$this->test_each_product_type_prints_its_own_button();
		$this->test_catalog_helpers_return_woocommerce_shapes();
		fwrite( STDOUT, "\nAll WooCommerce stub tests passed.\n" );
	}

	/**
	 * Test 1: WC() and its query helper exist and add the catalog visibility rules.
	 *
	 * @return void
	 */
	public function test_wc_query_adds_catalog_visibility_rules(): void {
		global $wp_options;
		$this->reset();

		$this->assert_true( class_exists( 'WooCommerce' ) && WC() === WC(), 'WC() returns one WooCommerce instance' );
		$this->assert_true( WC()->query instanceof WC_Query, 'WC()->query is a WC_Query' );
		$this->assert_same( 1, did_action( 'woocommerce_loaded' ), 'woocommerce_loaded counts as fired' );

		$rules = WC()->query->get_tax_query();
		$last  = end( $rules );
		$this->assert_same( [ 'exclude-from-catalog' ], $last['terms'], 'Catalog-hidden products are excluded' );
		$this->assert_same( 'NOT IN', $last['operator'], 'The visibility rule excludes terms' );

		$wp_options['woocommerce_hide_out_of_stock_items'] = 'yes';
		$rules = WC()->query->get_tax_query( [ [ 'taxonomy' => 'product_cat' ] ] );
		$last  = end( $rules );
		$this->assert_same( [ 'exclude-from-catalog', 'outofstock' ], $last['terms'], 'Out-of-stock products are excluded when the store hides them' );
		$this->assert_same( 'product_cat', $rules[0]['taxonomy'], 'An existing tax query is kept' );
	}

	/**
	 * Test 2: a stubbed product returns its price, and a sale changes the price HTML only while it runs.
	 *
	 * @return void
	 */
	public function test_product_returns_price_and_sale_state(): void {
		$this->reset();

		$plain = gslider_wc_stub_add_product(
			[
				'name'          => 'T-Shirt',
				'regular_price' => '18',
			]
		);
		$this->assert_same( '18', $plain->get_price(), 'A product without a sale costs its regular price' );
		$this->assert_true( ! $plain->is_on_sale(), 'A product without a sale price is not on sale' );
		$this->assert_same(
			'<span class="woocommerce-Price-amount amount"><bdi><span class="woocommerce-Price-currencySymbol">&#36;</span>18.00</bdi></span>',
			$plain->get_price_html(),
			'The price HTML is WooCommerce\'s amount markup'
		);

		$sale = gslider_wc_stub_add_product(
			[
				'name'            => 'Hoodie',
				'regular_price'   => '45',
				'sale_price'      => '42',
				'date_on_sale_to' => time() + self::DAY,
			]
		);
		$this->assert_true( $sale->is_on_sale(), 'A running sale puts the product on sale' );
		$this->assert_same( '42', $sale->get_price(), 'The sale price is the active price' );
		$html = $sale->get_price_html();
		$this->assert_contains( '<del aria-hidden="true">', $html, 'The regular price is struck through' );
		$this->assert_contains( '<ins aria-hidden="true"><span class="woocommerce-Price-amount amount"><bdi><span class="woocommerce-Price-currencySymbol">&#36;</span>42.00', $html, 'The sale price is inserted' );
		$this->assert_contains( 'Original price was: &#36;45.00.', $html, 'Screen readers hear the original price' );

		$upcoming = gslider_wc_stub_add_product(
			[
				'regular_price'     => '56',
				'sale_price'        => '50',
				'date_on_sale_from' => time() + self::DAY,
			]
		);
		$ended    = gslider_wc_stub_add_product(
			[
				'regular_price'   => '20',
				'sale_price'      => '15',
				'date_on_sale_to' => time() - self::DAY,
			]
		);
		$this->assert_true( ! $upcoming->is_on_sale(), 'A sale that has not started is not on sale' );
		$this->assert_true( ! $ended->is_on_sale(), 'A sale that has ended is not on sale' );
		$this->assert_same( [ $sale->get_id() ], wc_get_product_ids_on_sale(), 'wc_get_product_ids_on_sale() lists only the running sale' );

		$free = gslider_wc_stub_add_product( [ 'regular_price' => '' ] );
		$this->assert_same( '', $free->get_price_html(), 'A product without a price prints no price' );

		add_filter(
			'woocommerce_get_price_html',
			static function ( $price ) {
				return $price . ' per item';
			}
		);
		$this->assert_contains( ' per item', $plain->get_price_html(), 'woocommerce_get_price_html filters apply' );
	}

	/**
	 * Test 3: the rating HTML matches WooCommerce's markup and follows the store's rating setting.
	 *
	 * @return void
	 */
	public function test_rating_html_matches_woocommerce(): void {
		global $wp_options;
		$this->reset();

		$product = gslider_wc_stub_add_product(
			[
				'average_rating' => 4.5,
				'rating_count'   => 3,
				'review_count'   => 3,
			]
		);
		$this->assert_same( '4.50', $product->get_average_rating(), 'The average rating is a two-decimal string, as WooCommerce stores it' );
		$this->assert_same(
			'<div class="star-rating" role="img" aria-label="Rated 4.50 out of 5"><span style="width:90%">Rated <strong class="rating">4.50</strong> out of 5 based on <span class="rating">3</span> customer ratings</span></div>',
			wc_get_rating_html( $product->get_average_rating(), $product->get_rating_count() ),
			'The rating HTML is WooCommerce\'s star rating markup'
		);
		$this->assert_same( '', wc_get_rating_html( 0 ), 'An unrated product prints no stars' );

		$this->assert_true( wc_review_ratings_enabled(), 'Ratings are on by default' );
		$wp_options['woocommerce_enable_review_rating'] = 'no';
		$this->assert_true( ! wc_review_ratings_enabled(), 'Ratings are off when the store turns them off' );
	}

	/**
	 * Test 4: setup_postdata() sets the global $product, and the loop button passes WooCommerce's filters.
	 *
	 * @return void
	 */
	public function test_loop_button_uses_global_product_and_filters(): void {
		$this->reset();

		$product = gslider_wc_stub_add_product(
			[
				'name'          => 'Beanie',
				'sku'           => 'woo-beanie',
				'regular_price' => '20',
			]
		);

		setup_postdata( get_post( $product->get_id() ) );
		$this->assert_true( $product === $GLOBALS['product'], 'setup_postdata() sets the global $product' );
		wp_reset_postdata();
		$this->assert_true( ! isset( $GLOBALS['product'] ), 'wp_reset_postdata() clears the product set inside the loop' );

		$html = $this->loop_button( $product );
		$this->assert_contains( 'href="?add-to-cart=' . $product->get_id() . '"', $html, 'A buyable simple product links to the add-to-cart URL' );
		$this->assert_contains( 'class="button product_type_simple add_to_cart_button ajax_add_to_cart"', $html, 'The button has WooCommerce\'s AJAX classes' );
		$this->assert_contains( 'aria-label="Add to cart: &amp;ldquo;Beanie&amp;rdquo;"', $html, 'The button has WooCommerce\'s accessible name' );
		$this->assert_contains( 'role="button"', $html, 'The AJAX button gets the button role' );
		$this->assert_contains( '>Add to cart</a>', $html, 'The button says Add to cart' );

		add_filter(
			'woocommerce_loop_add_to_cart_args',
			static function ( $args ) {
				$args['class'] .= ' my-theme-button';
				return $args;
			}
		);
		add_filter(
			'woocommerce_loop_add_to_cart_link',
			static function ( $link ) {
				return '<div class="wrapped">' . $link . '</div>';
			}
		);
		$html = $this->loop_button( $product );
		$this->assert_contains( 'ajax_add_to_cart my-theme-button', $html, 'woocommerce_loop_add_to_cart_args filters apply' );
		$this->assert_contains( '<div class="wrapped"><a ', $html, 'woocommerce_loop_add_to_cart_link filters apply' );

		$GLOBALS['product'] = null;
		ob_start();
		woocommerce_template_loop_add_to_cart();
		$this->assert_same( '', (string) ob_get_clean(), 'Nothing is printed without a global product' );
	}

	/**
	 * Test 5: each product type prints its own button.
	 *
	 * @return void
	 */
	public function test_each_product_type_prints_its_own_button(): void {
		$this->reset();

		$sold_out = gslider_wc_stub_add_product(
			[
				'name'          => 'Leather Belt',
				'regular_price' => '65',
				'stock_status'  => 'outofstock',
			]
		);
		$html     = $this->loop_button( $sold_out );
		$this->assert_contains( '>Read more</a>', $html, 'A sold-out product says Read more' );
		$this->assert_true( false === strpos( $html, 'add_to_cart_button' ), 'A sold-out product has no add-to-cart class' );

		$variable = gslider_wc_stub_add_product(
			[
				'name'          => 'Sweater',
				'regular_price' => '20',
				'meta'          => [ '_gslider_stub_price_max' => '45' ],
			],
			'variable'
		);
		$this->assert_contains( '&ndash;</span> <span class="woocommerce-Price-amount', $variable->get_price_html(), 'A variable product shows a price range' );
		$html = $this->loop_button( $variable );
		$this->assert_contains( '>Select options</a>', $html, 'A variable product says Select options' );
		$this->assert_contains( 'id="woocommerce_loop_add_to_cart_link_describedby_' . $variable->get_id() . '"', $html, 'A variable product prints its described-by note' );

		$external = gslider_wc_stub_add_product(
			[
				'name'          => 'Partner Store Backpack',
				'regular_price' => '79',
				'meta'          => [
					'product_url' => 'https://partner.example/backpack',
					'button_text' => 'Buy at Partner Store',
				],
			],
			'external'
		);
		$html     = $this->loop_button( $external );
		$this->assert_contains( 'href="https://partner.example/backpack"', $html, 'An external product links to the other site' );
		$this->assert_contains( '>Buy at Partner Store</a>', $html, 'An external product uses its own button text' );

		$grouped = gslider_wc_stub_add_product( [ 'name' => 'Winter Bundle' ], 'grouped' );
		$this->assert_contains( '>View products</a>', $this->loop_button( $grouped ), 'A grouped product says View products' );
	}

	/**
	 * Test 6: stock, category, related, featured and image helpers return WooCommerce's shapes.
	 *
	 * @return void
	 */
	public function test_catalog_helpers_return_woocommerce_shapes(): void {
		$this->reset();
		$GLOBALS['gslider_wc_stub_terms'] = [ 15 => 'Hoodies' ];

		$low    = gslider_wc_stub_add_product(
			[
				'name'           => 'Zip Hoodie',
				'regular_price'  => '60',
				'manage_stock'   => true,
				'stock_quantity' => 3,
				'category_ids'   => [ 15 ],
				'featured'       => true,
				'image_id'       => 77,
			]
		);
		$hidden = gslider_wc_stub_add_product(
			[
				'name'               => 'Hoodie with Pocket',
				'regular_price'      => '35',
				'catalog_visibility' => 'hidden',
				'category_ids'       => [ 15 ],
			]
		);
		$other  = gslider_wc_stub_add_product(
			[
				'name'          => 'Hoodie',
				'regular_price' => '45',
				'category_ids'  => [ 15 ],
			]
		);

		$this->assert_same( '<p class="stock in-stock">3 in stock</p>', wc_get_stock_html( $low ), 'A managed stock count prints WooCommerce\'s stock line' );
		$this->assert_same( '', wc_get_stock_html( $other ), 'Unmanaged stock in stock prints nothing' );
		$this->assert_same( '<a href="https://example.org/product-category/term-15/" rel="tag">Hoodies</a>', wc_get_product_category_list( $low->get_id() ), 'The category list links each category' );
		$this->assert_true( ! $hidden->is_visible(), 'A catalog-hidden product is not visible' );
		$this->assert_same( [ $other->get_id() ], wc_get_related_products( $low->get_id() ), 'Related products share a category and leave out hidden products' );
		$this->assert_same( [ $low->get_id() ], wc_get_featured_product_ids(), 'wc_get_featured_product_ids() lists featured products' );
		$this->assert_same( [ $low->get_id(), $other->get_id() ], wc_get_products( [ 'visibility' => 'catalog', 'return' => 'ids' ] ), 'wc_get_products() leaves out catalog-hidden products' );

		$this->assert_same( 77, get_post_thumbnail_id( $low->get_id() ), 'get_post_thumbnail_id() returns the product image' );
		$this->assert_contains( 'src="https://example.org/wp-content/uploads/image-77-woocommerce_thumbnail.jpg"', $low->get_image(), 'The product image is the attachment image' );
		$this->assert_contains( 'class="woocommerce-placeholder wp-post-image"', $other->get_image(), 'A product without an image shows the placeholder' );
		$this->assert_same( '', wp_get_attachment_image( 0 ), 'Attachment 0 prints no image' );
	}
}

( new WooCommerceStubsTest() )->run_all_tests();
