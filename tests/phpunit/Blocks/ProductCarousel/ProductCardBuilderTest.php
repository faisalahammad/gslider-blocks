<?php
/**
 * Unit tests for GSlider\Blocks\ProductCarousel\ProductCardBuilder.
 *
 * Verifies that:
 * 1. A simple product card has the image, name, price and WooCommerce's product classes, with one focusable link.
 * 2. A sale product shows WooCommerce's sale badge and both prices, and a `woocommerce_sale_flash` filter can replace the badge; an emptied filter keeps the block's own.
 * 3. Variable, grouped and external products each render a correct card; a product without an image shows the placeholder.
 * 4. A product name with markup is printed as escaped text.
 * 5. The global post and product are the card's product while it renders, and are restored afterwards.
 * 6. The `woocommerce_loop_product_link` filter changes both links; the name tag and the hidden name are handled.
 * 7. A missing product renders nothing.
 * 8. The image, sale badge and price can each be left out; the badge goes with the image.
 * 9. WooCommerce's loop button prints for each product type, with a custom text and unique description IDs.
 * 10. The star rating prints with its text alternative, an optional review count and optional empty stars, and never with ratings off; it can take the price's place on hover.
 * 11. The stock text is WooCommerce's, and the sold / left bar prints only for products that track stock.
 * 12. The sale badge can show the discount, rounded, with "Up to" for variable and grouped products, through WooCommerce's filter.
 * 13. The out-of-stock badge shows on sold-out products only, in place of the sale badge, with plain custom text.
 * 14. Other badges stack in their corner; the sale or out-of-stock badge in the same corner is the first of the stack, never covered.
 * 15. Category and tag labels show up to their limit, linked or plain, with the number left out; names are escaped.
 * 16. The description shows under the name, cut or clamped, escaped, with an optional "Read more" link that names the product.
 * 17. A long name can be clamped to lines or cut to words or characters, keeping the full name for screen readers.
 * 18. The first gallery image is added for the hover effect: lazy, with an empty alt, hidden from screen readers; products without a gallery are unchanged.
 * 19. The chosen image size reaches WooCommerce's image, and a chosen placeholder replaces the store's only for products without an image.
 * 20. SKU, brand, weight and dimensions print with their labels in the store's units; empty values and hidden details print nothing.
 * 21. One public custom field prints as text with an optional label; protected fields, WooCommerce's own data, filtered keys and non-text values never print.
 * 22. The share area has a hidden share button named with the product, a status for "Link copied", and plain links to the chosen networks only.
 * 23. WooCommerce's AJAX add to cart button goes to the block's cart module with no nonce in the page; other buttons and the AJAX setting off keep WooCommerce's behaviour.
 * 24. A hidden quantity field with labelled buttons and the product's limits comes before a module button; sold-individually products and other buttons get none.
 * 25. A variable product's chooser comes before its "Select options" link, which gets the cart module's data but still opens the product page.
 * 26. "Buy now" is a checkout link that adds the product without JavaScript; hidden for a variable product until a variation is chosen; none for other buttons.
 * 27. A sale with a future end date gets a countdown under the price: the absolute end time, the end as text, and a timer hidden from screen readers; no end, a past end or no sale give none.
 * 28. The body parts print in the chosen order; a bad order is completed in the default order, and the default order is today's.
 * 29. With the lightbox on, the image links to its full size with the product and gallery images, reachable by keyboard; without an image or the option it keeps linking to the product.
 * 30. The theme card prints WooCommerce's loop template in a slide, inside a list, with the product as the global product, and restores the caller's globals.
 * 31. A product video from a custom field (YouTube, Vimeo, or a media library video by ID or URL) adds a click-to-load facade over the image, named with the product; other values and protected fields add none.
 * 32. The quick view button is hidden until the script shows it, opens a dialog, carries the route address and its messages, and prints only when turned on, with or without the add to cart button.
 * 33. A variation's card adds it with its attributes through the cart module, and its quick view opens its product.
 * 34. An automatic image carries no `loading` attribute, so WordPress decides; a lazy card stays lazy and an eager card keeps its high priority, for the product image and a chosen placeholder.
 * 35. A product on backorder gets WooCommerce's note when WooCommerce has one, escaped, in its own element; backorders without a notice, in-stock and sold-out products get none, and with the stock text on the note prints once.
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
require_once ABSPATH . 'includes/Carousel/AttributeSanitizer.php';
require_once ABSPATH . 'includes/Query/PostQueryBuilder.php';
require_once ABSPATH . 'includes/Query/ProductQueryBuilder.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductBadges.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductDescription.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductVariations.php';
if ( ! function_exists( 'get_post_mime_type' ) ) {
	/**
	 * Stub for WordPress get_post_mime_type(): attachment 70 is a video, 71 an image.
	 *
	 * @param int $post Attachment ID.
	 * @return string|false
	 */
	function get_post_mime_type( $post ) {
		return 70 === (int) $post ? 'video/mp4' : ( 71 === (int) $post ? 'image/jpeg' : false );
	}
}

if ( ! function_exists( 'wp_get_attachment_url' ) ) {
	/**
	 * Stub for WordPress wp_get_attachment_url().
	 *
	 * @param int $attachment_id Attachment ID.
	 * @return string|false
	 */
	function wp_get_attachment_url( $attachment_id ) {
		return 70 === (int) $attachment_id ? 'https://example.org/wp-content/uploads/demo.mp4' : ( 71 === (int) $attachment_id ? 'https://example.org/wp-content/uploads/photo.jpg' : false );
	}
}

require_once ABSPATH . 'includes/Carousel/EmbedVideoBuilder.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductCardBuilder.php';
require_once ABSPATH . 'includes/Interfaces/Registrable.php';
require_once ABSPATH . 'includes/Traits/SingletonTrait.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductQuickView.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductVariationCards.php';

use GSlider\Blocks\ProductCarousel\ProductCardBuilder;

/**
 * Test class for GSlider\Blocks\ProductCarousel\ProductCardBuilder.
 */
class ProductCardBuilderTest {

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
	 * Clears products, globals and filters between tests.
	 *
	 * @return void
	 */
	private function reset(): void {
		global $wp_filters;
		gslider_wc_stub_reset();
		$wp_filters = array();
	}

	/**
	 * Returns the links to the product page that a keyboard reaches.
	 *
	 * The add to cart button is an action of its own, so it is not counted.
	 *
	 * @param string $html Card HTML.
	 * @return string[] Opening tags of the focusable product links.
	 */
	private function focusable_links( string $html ): array {
		preg_match_all( '/<a\b[^>]*>/', $html, $matches );
		return array_values(
			array_filter(
				$matches[0],
				static function ( $tag ) {
					return false === strpos( $tag, 'tabindex="-1"' ) && false === strpos( $tag, 'class="button' );
				}
			)
		);
	}

	/**
	 * Runs every test.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		$this->test_simple_product_card();
		$this->test_sale_badge_and_filter();
		$this->test_each_product_type();
		$this->test_name_with_markup_is_escaped();
		$this->test_globals_are_set_and_restored();
		$this->test_link_filter_name_tag_and_hidden_name();
		$this->test_missing_product_renders_nothing();
		$this->test_parts_can_be_left_out();
		$this->test_add_to_cart_button();
		$this->test_star_rating();
		$this->test_stock_text_and_bar();
		$this->test_discount_badge();
		$this->test_out_of_stock_badge();
		$this->test_badge_stacks();
		$this->test_term_labels();
		$this->test_description();
		$this->test_name_limit();
		$this->test_hover_image();
		$this->test_image_size_and_placeholder();
		$this->test_meta();
		$this->test_custom_field();
		$this->test_share();
		$this->test_cart_module();
		$this->test_quantity();
		$this->test_variation_chooser();
		$this->test_buy_now();
		$this->test_countdown();
		$this->test_theme_card();
		$this->test_element_order();
		$this->test_image_lightbox();
		$this->test_video();
		$this->test_quick_view_button();
		$this->test_compact_rating();
		$this->test_variation_card();
		$this->test_image_loading();
		$this->test_backorder_note();
		fwrite( STDOUT, "\nAll ProductCardBuilder tests passed.\n" );
	}

	/**
	 * Test 1: a simple product card has the image, name, price and product classes, with one focusable link.
	 *
	 * @return void
	 */
	public function test_simple_product_card(): void {
		$this->reset();
		$product = gslider_wc_stub_add_product(
			array(
				'name'          => 'T-Shirt',
				'slug'          => 't-shirt',
				'regular_price' => '18',
				'image_id'      => 501,
			)
		);
		$html    = ProductCardBuilder::render_card( $product->get_id() );

		$this->assert_contains( '<div class="swiper-slide">', $html, 'The card is a Swiper slide' );
		$this->assert_contains( 'class="gslider-product-carousel-card product type-product post-' . $product->get_id() . ' status-publish instock product-type-simple has-post-thumbnail"', $html, 'The card carries WooCommerce\'s product classes' );
		$this->assert_contains( 'src="https://example.org/wp-content/uploads/image-501-woocommerce_thumbnail.jpg"', $html, 'The image uses the WooCommerce thumbnail size' );
		$this->assert_contains( 'alt="T-Shirt"', $html, 'The image is described by the product name' );
		$this->assert_contains( 'loading="lazy"', $html, 'The image loads lazily by default' );
		$this->assert_contains( '<h3 class="gslider-product-carousel-name"><a class="gslider-product-carousel-name-link" href="https://example.org/product/t-shirt/">T-Shirt</a></h3>', $html, 'The name links to the product page' );
		$this->assert_contains( '<span class="price"><span class="woocommerce-Price-amount amount">', $html, 'The price is WooCommerce\'s price HTML' );
		$this->assert_true( false === strpos( $html, 'onsale' ), 'A product without a sale has no badge' );
		$this->assert_true( false === strpos( $html, ' title=' ), 'No link carries a title attribute' );

		$links = $this->focusable_links( $html );
		$this->assert_same( 1, count( $links ), 'The card has one link for keyboard users' );
		$this->assert_contains( 'tabindex="-1" aria-hidden="true"', $html, 'The image link is hidden from keyboard and screen reader users' );

		add_filter(
			'woocommerce_post_class',
			static function ( $classes ) {
				return array_merge( $classes, array( 'first', 'ast-article-single', 'my-plugin-class' ) );
			}
		);
		$filtered = ProductCardBuilder::render_card( $product );
		$this->assert_contains( ' my-plugin-class', $filtered, 'Classes other plugins add to products reach the card' );
		$this->assert_true( 1 !== preg_match( '/class="[^"]*\bfirst\b/', $filtered ), 'The shop grid column class is left out' );
		$this->assert_true( false === strpos( $filtered, 'ast-article-single' ), 'The class Astra gives the post of a single page is left out' );

		$eager = ProductCardBuilder::render_card( $product, array( 'lazy_load' => false, 'image_size' => 'large' ) );
		$this->assert_contains( 'loading="eager"', $eager, 'Lazy loading can be turned off' );
		$this->assert_contains( 'image-501-large.jpg', $eager, 'Another image size can be chosen' );
	}

	/**
	 * Test 2: a sale product shows WooCommerce's sale badge and both prices; a filter can replace the badge.
	 *
	 * @return void
	 */
	public function test_sale_badge_and_filter(): void {
		$this->reset();
		$product = gslider_wc_stub_add_product(
			array(
				'name'          => 'Hoodie',
				'regular_price' => '45',
				'sale_price'    => '42',
			)
		);
		$html    = ProductCardBuilder::render_card( $product );

		$this->assert_contains( '<span class="onsale">Sale!</span>', $html, 'A sale product shows WooCommerce\'s sale badge' );
		$this->assert_contains( '<del aria-hidden="true">', $html, 'The regular price is struck through' );
		$this->assert_contains( '<ins aria-hidden="true">', $html, 'The sale price is shown' );
		$this->assert_contains( ' sale', $html, 'The card has WooCommerce\'s sale class' );

		add_filter(
			'woocommerce_sale_flash',
			static function ( $badge, $post, $filtered_product ) use ( $product ) {
				return $filtered_product === $product && $post instanceof WP_Post ? '<span class="onsale my-badge">-7%</span>' : $badge;
			},
			10,
			3
		);
		$html = ProductCardBuilder::render_card( $product );
		$this->assert_contains( '<span class="onsale my-badge">-7%</span>', $html, 'A woocommerce_sale_flash filter replaces the badge' );
		$this->assert_true( false === strpos( $html, 'Sale!' ), 'The replaced badge is not printed as well' );

		// A theme that prints its own badge in its shop loop empties the filter (Astra's modern shop style).
		$empty = static function () {
			return '';
		};
		add_filter( 'woocommerce_sale_flash', $empty, 20 );
		$html = ProductCardBuilder::render_card( $product );
		remove_filter( 'woocommerce_sale_flash', $empty, 20 );
		$this->assert_contains( '<span class="onsale">Sale!</span>', $html, 'An emptied woocommerce_sale_flash filter leaves the block\'s own badge' );
		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $product, array( 'show_badge' => false ) ), 'onsale' ), 'The Show Sale Badge toggle still turns the badge off' );
	}

	/**
	 * Test 3: variable, grouped and external products each render a correct card; the placeholder fills a missing image.
	 *
	 * @return void
	 */
	public function test_each_product_type(): void {
		$this->reset();

		$variable = gslider_wc_stub_add_product(
			array(
				'name'          => 'Sweater',
				'regular_price' => '20',
				'meta'          => array( '_gslider_stub_price_max' => '45' ),
				'image_id'      => 7,
			),
			'variable'
		);
		$html     = ProductCardBuilder::render_card( $variable );
		$this->assert_contains( '&ndash;', $html, 'A variable product shows its price range' );
		$this->assert_contains( 'product-type-variable', $html, 'A variable product has its type class' );

		$grouped = gslider_wc_stub_add_product( array( 'name' => 'Winter Bundle' ), 'grouped' );
		$html    = ProductCardBuilder::render_card( $grouped );
		$this->assert_contains( '>Winter Bundle</a>', $html, 'A grouped product shows its name' );
		$this->assert_true( false === strpos( $html, 'gslider-product-carousel-price' ), 'A product without a price prints no empty price element' );
		$this->assert_contains( 'class="woocommerce-placeholder wp-post-image"', $html, 'A product without an image shows the WooCommerce placeholder' );

		$external = gslider_wc_stub_add_product(
			array(
				'name'          => 'Partner Store Backpack',
				'slug'          => 'partner-store-backpack',
				'regular_price' => '79',
				'meta'          => array( 'product_url' => 'https://partner.example/backpack' ),
			),
			'external'
		);
		$html     = ProductCardBuilder::render_card( $external );
		$this->assert_contains( 'href="https://example.org/product/partner-store-backpack/"', $html, 'An external product card links to its product page' );
		$this->assert_true( 1 !== preg_match( '/class="gslider-product-carousel-(?:image|name)-link" href="https:\/\/partner/', $html ), 'An external product\'s image and name link to its product page, not the other site' );
		$this->assert_contains( '79.00', $html, 'An external product shows its price' );
	}

	/**
	 * Test 4: a product name with markup is printed as escaped text.
	 *
	 * @return void
	 */
	public function test_name_with_markup_is_escaped(): void {
		$this->reset();
		$product = gslider_wc_stub_add_product(
			array(
				'name'          => 'Rock & Roll <em>Polo</em> <script>alert(1)</script>"Bold" <img src=x onerror=alert(2)>',
				'regular_price' => '30',
				'image_id'      => 9,
			)
		);
		$html    = ProductCardBuilder::render_card( $product );

		$this->assert_true( false === strpos( $html, '<script' ) && false === strpos( $html, '<img src=x' ) && false === strpos( $html, '<em>' ), 'No markup from the product name reaches the card' );
		$this->assert_contains( '>Rock &amp; Roll Polo &quot;Bold&quot;</a>', $html, 'The name keeps its text without tags, escaped' );
		$this->assert_contains( 'alt="Rock &amp; Roll &lt;em&gt;Polo', $html, 'WooCommerce\'s image alt text is escaped as an attribute' );

		$hidden_name = ProductCardBuilder::render_card( $product, array( 'show_name' => false ) );
		$this->assert_contains( 'aria-label="Rock &amp; Roll Polo &quot;Bold&quot;"', $hidden_name, 'The image link label is escaped plain text' );
	}

	/**
	 * Test 5: the global post and product are the card's product while it renders, and are restored afterwards.
	 *
	 * @return void
	 */
	public function test_globals_are_set_and_restored(): void {
		$this->reset();
		$host    = gslider_wc_stub_add_product( array( 'name' => 'Host product' ) );
		$product = gslider_wc_stub_add_product(
			array(
				'name'          => 'Beanie',
				'regular_price' => '20',
			)
		);

		$seen = array();
		add_filter(
			'woocommerce_get_price_html',
			static function ( $price ) use ( &$seen ) {
				$seen[] = array( $GLOBALS['product'] ?? null, $GLOBALS['post']->ID ?? 0 );
				return $price;
			}
		);

		setup_postdata( get_post( $host->get_id() ) );
		ProductCardBuilder::render_card( $product );
		$this->assert_true( $product === $seen[0][0], 'WooCommerce filters see the card\'s product as the global product' );
		$this->assert_same( $product->get_id(), $seen[0][1], 'WooCommerce filters see the card\'s post as the global post' );
		$this->assert_same( $host->get_id(), $GLOBALS['post']->ID, 'The caller\'s global post is restored' );
		$this->assert_true( $host === $GLOBALS['product'], 'The caller\'s global product is restored' );
		wp_reset_postdata();

		unset( $GLOBALS['post'], $GLOBALS['product'] );
		ProductCardBuilder::render_card( $product );
		$this->assert_true( ! isset( $GLOBALS['post'] ) && ! isset( $GLOBALS['product'] ), 'Without a caller post, no global post or product is left behind' );
	}

	/**
	 * Test 6: the link filter changes both links; the name tag and the hidden name are handled.
	 *
	 * @return void
	 */
	public function test_link_filter_name_tag_and_hidden_name(): void {
		$this->reset();
		$product = gslider_wc_stub_add_product(
			array(
				'name'          => 'Cap',
				'regular_price' => '16',
			)
		);

		add_filter(
			'woocommerce_loop_product_link',
			static function ( $link ) {
				return $link . '?ref=carousel';
			}
		);
		$html = ProductCardBuilder::render_card( $product );
		$this->assert_same( 2, substr_count( $html, '?ref=carousel' ), 'The woocommerce_loop_product_link filter changes the image and name links' );

		$this->assert_contains( '<h2 class="gslider-product-carousel-name">', ProductCardBuilder::render_card( $product, array( 'name_tag' => 'H2' ) ), 'The name tag can be changed' );
		$this->assert_contains( '<h3 class="gslider-product-carousel-name">', ProductCardBuilder::render_card( $product, array( 'name_tag' => 'script' ) ), 'An unknown name tag falls back to h3' );

		$hidden = ProductCardBuilder::render_card( $product, array( 'show_name' => false ) );
		$this->assert_true( false === strpos( $hidden, 'gslider-product-carousel-name' ), 'A hidden name is not printed' );
		$this->assert_contains( 'aria-label="Cap"', $hidden, 'With the name hidden, the image link is named by the product name' );
		$this->assert_same( 1, count( $this->focusable_links( $hidden ) ), 'With the name hidden, the image link is the one focusable link' );
	}

	/**
	 * Test 7: a missing product renders nothing.
	 *
	 * @return void
	 */
	public function test_missing_product_renders_nothing(): void {
		$this->reset();
		$this->assert_same( '', ProductCardBuilder::render_card( 123456 ), 'An unknown product ID renders nothing' );
		$this->assert_same( '', ProductCardBuilder::render_card( 0 ), 'Product ID 0 renders nothing' );
	}

	/**
	 * Test 8: the image, sale badge and price can each be left out.
	 *
	 * @return void
	 */
	public function test_parts_can_be_left_out(): void {
		$this->reset();
		$product = gslider_wc_stub_add_product(
			array(
				'name'          => 'Hoodie',
				'regular_price' => '45',
				'sale_price'    => '42',
				'image_id'      => 12,
			)
		);

		$no_badge = ProductCardBuilder::render_card( $product, array( 'show_badge' => false ) );
		$this->assert_true( false === strpos( $no_badge, 'onsale' ) && false !== strpos( $no_badge, 'image-12' ), 'Without the badge, the image stays' );

		$no_image = ProductCardBuilder::render_card( $product, array( 'show_image' => false ) );
		$this->assert_true( false === strpos( $no_image, 'gslider-product-carousel-image' ) && false === strpos( $no_image, 'onsale' ), 'Without the image, its link and the badge on it are left out' );
		$this->assert_same( 1, count( $this->focusable_links( $no_image ) ), 'Without the image, the name link is the one link' );

		$no_price = ProductCardBuilder::render_card( $product, array( 'show_price' => false ) );
		$this->assert_true( false === strpos( $no_price, 'gslider-product-carousel-price' ), 'Without the price, no price element prints' );

		$defaults = ProductCardBuilder::render_card( $product, array() );
		$this->assert_true( false !== strpos( $defaults, 'onsale' ) && false !== strpos( $defaults, 'gslider-product-carousel-price' ) && false !== strpos( $defaults, 'image-12' ), 'A missing context key means the part shows' );
	}

	/**
	 * Test 9: WooCommerce's loop button for each product type.
	 *
	 * @return void
	 */
	public function test_add_to_cart_button(): void {
		$this->reset();

		$simple   = gslider_wc_stub_add_product(
			array(
				'name'          => 'Beanie',
				'regular_price' => '20',
			)
		);
		$variable = gslider_wc_stub_add_product(
			array(
				'name'          => 'Sweater',
				'regular_price' => '20',
			),
			'variable'
		);
		$grouped  = gslider_wc_stub_add_product( array( 'name' => 'Winter Bundle' ), 'grouped' );
		$external = gslider_wc_stub_add_product(
			array(
				'name'          => 'Backpack',
				'regular_price' => '79',
				'meta'          => array(
					'product_url' => 'https://partner.example/bag',
					'button_text' => 'Buy at Partner',
				),
			),
			'external'
		);
		$sold_out = gslider_wc_stub_add_product(
			array(
				'name'          => 'Belt',
				'regular_price' => '65',
				'stock_status'  => 'outofstock',
			)
		);

		$html = ProductCardBuilder::render_card( $simple );
		$this->assert_contains( '<div class="gslider-product-carousel-actions"><a href="?add-to-cart=' . $simple->get_id() . '"', $html, 'A simple product links to its add-to-cart URL inside the actions area' );
		$this->assert_contains( 'class="button product_type_simple add_to_cart_button"', $html, 'A buyable simple product keeps WooCommerce\'s classes; the block\'s cart module replaces ajax_add_to_cart (test 23)' );
		$this->assert_contains( '>Add to cart</a>', $html, 'A simple product says Add to cart' );

		$this->assert_contains( '>Select options</a>', ProductCardBuilder::render_card( $variable ), 'A variable product says Select options' );
		$this->assert_contains( '>View products</a>', ProductCardBuilder::render_card( $grouped ), 'A grouped product says View products' );
		$html = ProductCardBuilder::render_card( $external );
		$this->assert_contains( 'href="https://partner.example/bag"', $html, 'An external product\'s button links to the other site' );
		$this->assert_contains( '>Buy at Partner</a>', $html, 'An external product keeps its own button text' );
		$html = ProductCardBuilder::render_card( $sold_out );
		$this->assert_contains( '>Read more</a>', $html, 'A sold-out product says Read more' );
		$this->assert_true( false === strpos( $html, 'add_to_cart_button' ), 'A sold-out product has no add-to-cart class' );

		$custom = ProductCardBuilder::render_card( $simple, array( 'button_text' => 'Buy <b>now</b>' ) );
		$this->assert_contains( '>Buy now</a>', $custom, 'A custom text replaces the button text, as plain text' );
		$this->assert_contains( 'aria-label="Buy now: &amp;ldquo;Beanie&amp;rdquo;"', $custom, 'The accessible name starts with the custom text' );
		$this->assert_contains( '>Add to cart</a>', ProductCardBuilder::render_card( $simple ), 'The custom text does not leak into the next card' );

		$first  = ProductCardBuilder::render_card( $variable );
		$second = ProductCardBuilder::render_card( $variable );
		preg_match( '/aria-describedby="([^"]+)"/', $first, $a );
		preg_match( '/aria-describedby="([^"]+)"/', $second, $b );
		$this->assert_true( isset( $a[1], $b[1] ) && $a[1] !== $b[1], 'The same product in two carousels gets two description IDs' );
		$this->assert_contains( 'id="' . $a[1] . '"', $first, 'The description element carries the ID the button points to' );

		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $simple, array( 'show_button' => false ) ), 'gslider-product-carousel-actions' ), 'The button can be left out' );
	}

	/**
	 * Test 10: the star rating.
	 *
	 * @return void
	 */
	public function test_star_rating(): void {
		global $wp_options;
		$this->reset();
		$wp_options = array();

		$rated   = gslider_wc_stub_add_product(
			array(
				'name'           => 'Hoodie',
				'regular_price'  => '45',
				'average_rating' => 4.5,
				'rating_count'   => 3,
				'review_count'   => 3,
			)
		);
		$unrated = gslider_wc_stub_add_product(
			array(
				'name'          => 'Cap',
				'regular_price' => '16',
			)
		);

		$html = ProductCardBuilder::render_card( $rated );
		$this->assert_contains( '<div class="gslider-product-carousel-rating"><div class="star-rating" role="img" aria-label="Rated 4.50 out of 5">', $html, 'A rated product prints WooCommerce\'s stars with their text alternative' );
		$this->assert_true( strpos( $html, 'gslider-product-carousel-rating' ) < strpos( $html, 'gslider-product-carousel-price' ), 'The rating comes before the price, as in WooCommerce\'s loop' );
		$this->assert_true( false === strpos( $html, 'review-count' ), 'The review count is off by default' );

		$count = ProductCardBuilder::render_card( $rated, array( 'show_review_count' => true ) );
		$this->assert_contains( '<span aria-hidden="true">(3)</span><span class="screen-reader-text">3 customer reviews</span>', $count, 'The review count shows a number and tells screen readers what it counts' );

		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $unrated ), 'star-rating' ), 'An unrated product prints no stars by default' );
		$empty = ProductCardBuilder::render_card( $unrated, array( 'show_empty_rating' => true, 'show_review_count' => true ) );
		$this->assert_contains( 'role="img" aria-label="Not yet rated"><span style="width:0%"></span>', $empty, 'Empty stars are named "Not yet rated"' );
		$this->assert_true( false === strpos( $empty, 'review-count' ), 'No review count prints for a product without reviews' );

		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $rated, array( 'show_rating' => false ) ), 'star-rating' ), 'The rating can be left out' );

		$swap = ProductCardBuilder::render_card( $rated, array( 'swap_price_rating' => true ) );
		$this->assert_contains( '<div class="gslider-product-carousel-rating is-shown-on-hover">', $swap, 'With the swap, the rating waits for hover' );
		$this->assert_contains( '<div class="gslider-product-carousel-price is-hidden-on-hover">', $swap, 'With the swap, the price makes way on hover' );
		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $unrated, array( 'swap_price_rating' => true ) ), 'on-hover' ), 'A product without a rating keeps its price' );
		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $rated, array( 'swap_price_rating' => true, 'show_price' => false ) ), 'on-hover' ), 'Without a price, the rating shows as usual' );
		$this->assert_true( false === strpos( $html, 'on-hover' ), 'The swap is off by default' );

		$wp_options['woocommerce_enable_review_rating'] = 'no';
		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $rated, array( 'show_empty_rating' => true ) ), 'star-rating' ), 'With star ratings off in WooCommerce, no rating prints' );
		$wp_options['woocommerce_enable_review_rating'] = 'yes';
		$wp_options['woocommerce_enable_reviews']       = 'no';
		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $rated ), 'star-rating' ), 'With reviews off in WooCommerce, no rating prints' );
		$wp_options = array();
	}

	/**
	 * Test 11: the stock text and bar.
	 *
	 * @return void
	 */
	public function test_stock_text_and_bar(): void {
		$this->reset();

		$managed   = gslider_wc_stub_add_product(
			array(
				'name'           => 'Zip Hoodie',
				'regular_price'  => '60',
				'manage_stock'   => true,
				'stock_quantity' => 3,
				'total_sales'    => 47,
			)
		);
		$unmanaged = gslider_wc_stub_add_product(
			array(
				'name'          => 'Cap',
				'regular_price' => '16',
			)
		);
		$sold_out  = gslider_wc_stub_add_product(
			array(
				'name'          => 'Belt',
				'regular_price' => '65',
				'stock_status'  => 'outofstock',
			)
		);

		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $managed ), 'gslider-product-carousel-stock' ), 'Stock is off by default' );

		$both = ProductCardBuilder::render_card(
			$managed,
			array(
				'show_stock'     => true,
				'show_stock_bar' => true,
			)
		);
		$this->assert_contains( '<div class="gslider-product-carousel-stock"><p class="stock in-stock">3 in stock</p>', $both, 'The stock text is WooCommerce\'s' );
		$this->assert_contains( '<div class="gslider-product-carousel-stock-bar" role="img" aria-label="47 sold, 3 left"><span class="gslider-product-carousel-stock-bar-fill" style="width:94%"></span></div>', $both, 'The bar shows the sold share and tells screen readers the numbers' );

		$unmanaged_html = ProductCardBuilder::render_card(
			$unmanaged,
			array(
				'show_stock'     => true,
				'show_stock_bar' => true,
			)
		);
		$this->assert_true( false === strpos( $unmanaged_html, 'stock-bar' ), 'A product that does not track stock gets no bar' );
		$this->assert_true( false === strpos( $unmanaged_html, 'gslider-product-carousel-stock' ), 'WooCommerce prints no text for an in-stock product that does not track stock, so nothing prints' );

		$sold_out_html = ProductCardBuilder::render_card( $sold_out, array( 'show_stock' => true, 'show_stock_bar' => true ) );
		$this->assert_contains( '<p class="stock out-of-stock">Out of stock</p>', $sold_out_html, 'A sold-out product says so, without a bar' );
		$this->assert_true( false === strpos( $sold_out_html, 'stock-bar' ), 'No bar for a product without stock to show' );

		$bar_only = ProductCardBuilder::render_card( $managed, array( 'show_stock_bar' => true ) );
		$this->assert_true( false !== strpos( $bar_only, 'stock-bar' ) && false === strpos( $bar_only, 'in stock</p>' ), 'The bar can show without the text' );
	}

	/**
	 * Test 12: the discount on the sale badge.
	 *
	 * @return void
	 */
	public function test_discount_badge(): void {
		$this->reset();

		$simple   = gslider_wc_stub_add_product(
			array(
				'name'          => 'Zip Hoodie',
				'regular_price' => '60',
				'sale_price'    => '45',
			)
		);
		$odd      = gslider_wc_stub_add_product(
			array(
				'name'          => 'Hoodie',
				'regular_price' => '45',
				'sale_price'    => '42',
			)
		);
		$variable = gslider_wc_stub_add_product(
			array(
				'name'          => 'Sweater',
				'regular_price' => '20',
				'sale_price'    => '18',
				'meta'          => array(
					'_gslider_stub_variation_prices' => array(
						'regular_price' => array( 11 => '20', 12 => '40', 13 => '40' ),
						'sale_price'    => array( 11 => '18', 12 => '30', 13 => '40' ),
					),
				),
			),
			'variable'
		);
		$child    = gslider_wc_stub_add_product(
			array(
				'regular_price' => '50',
				'sale_price'    => '35',
			)
		);
		$grouped  = gslider_wc_stub_add_product(
			array(
				'name'          => 'Bundle',
				'regular_price' => '10',
				'sale_price'    => '9',
				'children'      => array( $child->get_id() ),
			),
			'grouped'
		);
		$full     = gslider_wc_stub_add_product( array( 'regular_price' => '30' ) );

		$this->assert_contains( '<span class="onsale">Sale!</span>', ProductCardBuilder::render_card( $simple ), 'The badge says Sale! by default' );
		$this->assert_contains( '<span class="onsale">-25%</span>', ProductCardBuilder::render_card( $simple, array( 'badge_content' => 'percentage' ) ), 'The discount of a simple product is shown' );
		$this->assert_contains( '<span class="onsale">Sale! -25%</span>', ProductCardBuilder::render_card( $simple, array( 'badge_content' => 'both' ) ), 'Text and discount can show together' );
		$this->assert_contains( '<span class="onsale">-7%</span>', ProductCardBuilder::render_card( $odd, array( 'badge_content' => 'percentage' ) ), 'The discount is rounded to a whole number (6.67% to 7%)' );
		$this->assert_contains( '<span class="onsale">Up to -25%</span>', ProductCardBuilder::render_card( $variable, array( 'badge_content' => 'percentage' ) ), 'A variable product shows the largest discount of its variations' );
		$this->assert_contains( '<span class="onsale">Up to -30%</span>', ProductCardBuilder::render_card( $grouped, array( 'badge_content' => 'percentage' ) ), 'A grouped product shows the largest discount of its children' );
		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $full, array( 'badge_content' => 'percentage' ) ), 'onsale' ), 'A product not on sale shows no badge' );

		add_filter(
			'woocommerce_sale_flash',
			static function ( $badge ) {
				return str_replace( 'class="onsale"', 'class="onsale my-badge"', $badge );
			}
		);
		$this->assert_contains( '<span class="onsale my-badge">-25%</span>', ProductCardBuilder::render_card( $simple, array( 'badge_content' => 'percentage' ) ), 'The discount badge still passes through woocommerce_sale_flash' );

		$this->assert_contains( '<span class="onsale my-badge">Deal -25%</span>', ProductCardBuilder::render_card( $simple, array( 'badge_content' => 'both', 'badge_text' => 'Deal<b></b>' ) ), 'A custom badge text replaces Sale!, without tags, next to the discount' );
		$this->assert_contains( '>Deal</span>', ProductCardBuilder::render_card( $simple, array( 'badge_text' => '  Deal  ' ) ), 'A custom badge text is trimmed' );
		$this->assert_contains( '>Sale!</span>', ProductCardBuilder::render_card( $simple, array( 'badge_text' => '<i></i>' ) ), 'A custom text with no words keeps Sale!' );
	}

	/**
	 * Test 13: the out-of-stock badge.
	 *
	 * @return void
	 */
	public function test_out_of_stock_badge(): void {
		$this->reset();

		$sold_out  = gslider_wc_stub_add_product(
			array(
				'name'          => 'Cap',
				'regular_price' => '20',
				'sale_price'    => '15',
				'stock_status'  => 'outofstock',
			)
		);
		$in_stock  = gslider_wc_stub_add_product(
			array(
				'name'          => 'Belt',
				'regular_price' => '20',
				'sale_price'    => '15',
			)
		);
		$backorder = gslider_wc_stub_add_product(
			array(
				'name'          => 'Scarf',
				'regular_price' => '20',
				'stock_status'  => 'onbackorder',
			)
		);
		$on        = array( 'show_out_of_stock_badge' => true );

		$html = ProductCardBuilder::render_card( $sold_out, $on );
		$this->assert_contains( '<span class="gslider-product-carousel-out-of-stock">Out of stock</span>', $html, 'A sold-out product shows the out-of-stock badge' );
		$this->assert_true( false === strpos( $html, 'onsale' ), 'The out-of-stock badge replaces the sale badge' );
		$this->assert_true( 1 === substr_count( $html, 'gslider-product-carousel-out-of-stock' ), 'The badge prints once' );
		$this->assert_contains( '<span class="onsale">Sale!</span>', ProductCardBuilder::render_card( $sold_out ), 'With the badge off, a sold-out sale product keeps its sale badge' );

		$html = ProductCardBuilder::render_card( $in_stock, $on );
		$this->assert_true( false === strpos( $html, 'gslider-product-carousel-out-of-stock' ), 'An in-stock product shows no out-of-stock badge' );
		$this->assert_contains( '<span class="onsale">Sale!</span>', $html, 'An in-stock product keeps its sale badge' );
		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $backorder, $on ), 'gslider-product-carousel-out-of-stock' ), 'A backorder product can be bought, so it shows no out-of-stock badge' );

		$this->assert_contains( '>Sold out</span>', ProductCardBuilder::render_card( $sold_out, array_merge( $on, array( 'out_of_stock_text' => ' <b>Sold</b> out ' ) ) ), 'A custom text replaces "Out of stock", without tags' );
		$this->assert_contains( '>Out of stock</span>', ProductCardBuilder::render_card( $sold_out, array_merge( $on, array( 'out_of_stock_text' => '<i></i>' ) ) ), 'A custom text with no words keeps "Out of stock"' );
		$this->assert_contains( '>5 &gt; 3 &amp; more</span>', ProductCardBuilder::render_card( $sold_out, array_merge( $on, array( 'out_of_stock_text' => '5 > 3 & more' ) ) ), 'The text is escaped' );
		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $sold_out, array_merge( $on, array( 'show_image' => false ) ) ), 'gslider-product-carousel-out-of-stock' ), 'Without the image there is no place for the badge' );
	}

	/**
	 * Test 14: badge stacks.
	 *
	 * @return void
	 */
	public function test_badge_stacks(): void {
		$this->reset();

		$on      = array(
			'Desktop' => true,
			'Tablet'  => true,
			'Mobile'  => true,
		);
		$product = gslider_wc_stub_add_product(
			array(
				'regular_price' => '20',
				'sale_price'    => '15',
				'featured'      => true,
				'category_ids'  => array( 3 ),
			)
		);
		$badges  = static function ( array $attributes ) {
			return \GSlider\Blocks\ProductCarousel\ProductBadges::parse( $attributes );
		};

		$html = ProductCardBuilder::render_card(
			$product,
			array(
				'badges' => $badges(
					array(
						'showFeaturedBadge'     => $on,
						'featuredBadgePosition' => 'top-left',
						'showCustomBadge'       => $on,
						'customBadgeText'       => '5 > 3',
						'customBadgeCategories' => array( 3 ),
					)
				),
			)
		);
		$this->assert_contains( '<div class="gslider-product-carousel-badges is-top-left"><span class="onsale">Sale!</span><span class="gslider-product-carousel-badge is-featured">Featured</span></div>', $html, 'A badge in the sale badge\'s corner stacks under it' );
		$this->assert_contains( '<div class="gslider-product-carousel-badges is-top-right"><span class="gslider-product-carousel-badge is-custom">5 &gt; 3</span></div>', $html, 'A badge in another corner has its own stack, with escaped text' );
		$this->assert_same( 1, substr_count( $html, 'class="onsale"' ), 'The sale badge prints once' );

		$html = ProductCardBuilder::render_card(
			$product,
			array(
				'sale_position' => 'bottom-right',
				'badges'        => $badges( array( 'showFeaturedBadge' => $on ) ),
			)
		);
		$this->assert_contains( "<span class=\"onsale\">Sale!</span>\n            <div class=\"gslider-product-carousel-badges is-top-right\">", $html, 'With the sale badge elsewhere, it stays on its own' );

		$sold_out = gslider_wc_stub_add_product(
			array(
				'featured'     => true,
				'stock_status' => 'outofstock',
			)
		);
		$html     = ProductCardBuilder::render_card(
			$sold_out,
			array(
				'show_out_of_stock_badge' => true,
				'out_of_stock_position'   => 'bottom-left',
				'badges'                  => $badges(
					array(
						'showFeaturedBadge'     => $on,
						'featuredBadgePosition' => 'bottom-left',
					)
				),
			)
		);
		$this->assert_contains( '<div class="gslider-product-carousel-badges is-bottom-left"><span class="gslider-product-carousel-out-of-stock">Out of stock</span><span class="gslider-product-carousel-badge is-featured">', $html, 'The out-of-stock badge leads its corner\'s stack' );

		$plain = gslider_wc_stub_add_product( array( 'regular_price' => '20' ) );
		$this->assert_same( false, strpos( ProductCardBuilder::render_card( $plain, array( 'badges' => $badges( array( 'showFeaturedBadge' => $on ) ) ) ), 'gslider-product-carousel-badges' ), 'A product without badges gets no stack' );
		$this->assert_same( false, strpos( ProductCardBuilder::render_card( $product, array( 'show_image' => false, 'badges' => $badges( array( 'showFeaturedBadge' => $on ) ) ) ), 'gslider-product-carousel-badge' ), 'Without the image there are no badges' );
	}

	/**
	 * Test 15: category and tag labels.
	 *
	 * @return void
	 */
	public function test_term_labels(): void {
		$this->reset();
		gslider_wc_stub_add_term( 31, 'Hoodies' );
		gslider_wc_stub_add_term( 32, 'Shirts & Tops' );
		gslider_wc_stub_add_term( 33, 'Outlet' );
		gslider_wc_stub_add_term( 41, 'Cotton', 'product_tag' );

		$product = gslider_wc_stub_add_product(
			array(
				'name'         => 'Tee',
				'category_ids' => array( 31, 32, 33 ),
				'tag_ids'      => array( 41 ),
			)
		);
		$bare    = gslider_wc_stub_add_product( array( 'name' => 'Plain' ) );

		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $product ), 'gslider-product-carousel-terms' ), 'No labels by default' );

		$html = ProductCardBuilder::render_card( $product, array( 'show_categories' => true ) );
		$this->assert_contains( '<span class="gslider-product-carousel-categories"><a href="https://example.org/product_cat/term-31/" rel="tag">Hoodies</a>, <a href="https://example.org/product_cat/term-32/" rel="tag">Shirts &amp; Tops</a> <span class="gslider-product-carousel-terms-more"><span aria-hidden="true">+1</span><span class="screen-reader-text">1 more category</span></span></span>', $html, 'Two of three categories show by default, linked, with "+1" and its text alternative' );
		$this->assert_true( strpos( $html, 'gslider-product-carousel-terms' ) < strpos( $html, 'gslider-product-carousel-name' ), 'The labels sit above the name' );
		$this->assert_true( false === strpos( $html, 'gslider-product-carousel-tags' ), 'Tags stay off unless asked' );

		$html = ProductCardBuilder::render_card( $product, array( 'show_categories' => true, 'category_max' => 3 ) );
		$this->assert_contains( 'rel="tag">Outlet</a></span>', $html, 'A limit of three shows all three categories' );
		$this->assert_true( false === strpos( $html, 'terms-more' ), 'Nothing is left out, so no "+N"' );

		$html = ProductCardBuilder::render_card( $product, array( 'show_categories' => true, 'category_max' => 99, 'show_tags' => true, 'term_links' => false ) );
		$this->assert_contains( '<span class="gslider-product-carousel-categories">Hoodies, Shirts &amp; Tops, Outlet</span><span class="gslider-product-carousel-tags">Cotton</span>', $html, 'Plain labels when links are off; the limit is capped at 10' );

		$html = ProductCardBuilder::render_card( $product, array( 'show_categories' => true, 'category_max' => 0 ) );
		$this->assert_contains( '+2</span><span class="screen-reader-text">2 more categories</span>', $html, 'A limit below one shows one term' );

		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $bare, array( 'show_categories' => true, 'show_tags' => true ) ), 'gslider-product-carousel-terms' ), 'A product without terms prints no label box' );
	}

	/**
	 * Test 16: description and "Read more".
	 *
	 * @return void
	 */
	public function test_description(): void {
		$this->reset();
		$product = gslider_wc_stub_add_product(
			array(
				'name'              => 'Warm Hoodie',
				'short_description' => '<p>Soft <b>cotton</b> &amp; fleece, made to last <script>x</script></p>',
			)
		);
		$bare    = gslider_wc_stub_add_product( array( 'name' => 'Plain' ) );

		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $product ), 'gslider-product-carousel-description' ), 'No description by default' );

		$html = ProductCardBuilder::render_card( $product, array( 'show_description' => true ) );
		$this->assert_contains( '<div class="gslider-product-carousel-description"><p class="gslider-product-carousel-description-text">Soft cotton &amp; fleece, made to last</p></div>', $html, 'The plain, escaped description, uncut within 20 words' );
		$this->assert_true( strpos( $html, 'gslider-product-carousel-name' ) < strpos( $html, 'gslider-product-carousel-description' ), 'The description sits under the name' );

		$html = ProductCardBuilder::render_card( $product, array( 'show_description' => true, 'description_limit_type' => 'words', 'description_limit' => 3 ) );
		$this->assert_contains( '>Soft cotton &amp;…</p>', $html, 'Three words with an ellipsis' );

		$html = ProductCardBuilder::render_card( $product, array( 'show_description' => true, 'description_limit_type' => 'lines', 'description_limit' => 2 ) );
		$this->assert_contains( '<p class="gslider-product-carousel-description-text is-clamped">Soft cotton &amp; fleece, made to last</p>', $html, 'Lines keep the whole text and are clamped by the styles' );

		$html = ProductCardBuilder::render_card( $product, array( 'show_description' => true, 'show_read_more' => true ) );
		$this->assert_contains( '<a class="gslider-product-carousel-read-more" href="https://example.org/product/product-' . $product->get_id() . '/">Read more<span class="screen-reader-text">: Warm Hoodie</span></a>', $html, '"Read more" links the product and names it for screen readers' );
		$html = ProductCardBuilder::render_card( $product, array( 'show_description' => true, 'show_read_more' => true, 'read_more_text' => ' <i>See</i> more ' ) );
		$this->assert_contains( '>See more<span class="screen-reader-text">', $html, 'A custom link text is plain and trimmed' );

		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $bare, array( 'show_description' => true, 'show_read_more' => true ) ), 'gslider-product-carousel-description' ), 'A product without a description prints nothing, not even the link' );
	}

	/**
	 * Test 17: name limit.
	 *
	 * @return void
	 */
	public function test_name_limit(): void {
		$this->reset();
		$product = gslider_wc_stub_add_product( array( 'name' => 'Organic Cotton Zip Hoodie & Beanie Set' ) );
		$short   = gslider_wc_stub_add_product( array( 'name' => 'Cap' ) );

		$html = ProductCardBuilder::render_card( $product, array( 'name_limit_type' => 'lines', 'name_limit' => 2 ) );
		$this->assert_contains( '<h3 class="gslider-product-carousel-name is-clamped"><a class="gslider-product-carousel-name-link" href="https://example.org/product/product-' . $product->get_id() . '/">Organic Cotton Zip Hoodie &amp; Beanie Set</a></h3>', $html, 'Lines keep the whole name and add the clamp class' );

		$html = ProductCardBuilder::render_card( $product, array( 'name_limit_type' => 'words', 'name_limit' => 3 ) );
		$this->assert_contains( '<span aria-hidden="true">Organic Cotton Zip…</span><span class="screen-reader-text">Organic Cotton Zip Hoodie &amp; Beanie Set</span>', $html, 'Three words are shown; screen readers hear the full name' );

		$html = ProductCardBuilder::render_card( $product, array( 'name_limit_type' => 'characters', 'name_limit' => 28 ) );
		$this->assert_contains( '<span aria-hidden="true">Organic Cotton Zip Hoodie &amp;…</span>', $html, 'Characters cut at a word boundary; the "&" stays whole' );

		$html = ProductCardBuilder::render_card( $short, array( 'name_limit_type' => 'words', 'name_limit' => 3 ) );
		$this->assert_contains( 'gslider-product-carousel-name-link" href="https://example.org/product/product-' . $short->get_id() . '/">Cap</a>', $html, 'A name within the limit is printed as it is' );

		$this->assert_contains( '<div class="gslider-product-carousel-name"><a', ProductCardBuilder::render_card( $short, array( 'name_tag' => 'div' ) ), 'The name can be a div' );
		$this->assert_contains( '<h3 class="gslider-product-carousel-name"><a', ProductCardBuilder::render_card( $short, array( 'name_tag' => 'script' ) ), 'An unknown tag falls back to h3' );
	}

	/**
	 * Test 18: hover image.
	 *
	 * @return void
	 */
	public function test_hover_image(): void {
		$this->reset();
		$gallery = gslider_wc_stub_add_product(
			array(
				'image_id'          => 70,
				'gallery_image_ids' => array( 71, 72 ),
			)
		);
		$plain   = gslider_wc_stub_add_product( array( 'image_id' => 80 ) );

		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $gallery ), 'hover-image' ), 'No hover image by default' );

		$html = ProductCardBuilder::render_card( $gallery, array( 'hover_image' => 'fade' ) );
		$this->assert_contains( '<div class="gslider-product-carousel-image has-hover-image is-hover-fade">', $html, 'The image box names the effect' );
		$this->assert_contains( 'image-71-woocommerce_thumbnail.jpg', $html, 'The first gallery image is used' );
		$this->assert_true( false === strpos( $html, 'image-72-' ), 'Only one gallery image is loaded' );
		$this->assert_contains( 'class="gslider-product-carousel-hover-image"', $html, 'The hover image has its class' );
		$this->assert_contains( 'alt=""', $html, 'The hover image has an empty alt' );
		$this->assert_contains( 'aria-hidden="true"', $html, 'The hover image is hidden from screen readers' );
		$this->assert_contains( 'loading="lazy"', substr( $html, strpos( $html, 'gslider-product-carousel-hover-image"' ) - 300 ), 'The hover image loads lazily' );
		$this->assert_true( strpos( $html, 'image-70-' ) < strpos( $html, 'image-71-' ) && strpos( $html, 'image-71-' ) < strpos( $html, '</a>' ), 'The hover image follows the main image inside the image link' );

		$this->assert_contains( 'is-hover-flip', ProductCardBuilder::render_card( $gallery, array( 'hover_image' => 'flip', 'image_size' => 'large' ) ), 'Every effect is named' );
		$this->assert_contains( 'image-71-large.jpg', ProductCardBuilder::render_card( $gallery, array( 'hover_image' => 'flip', 'image_size' => 'large' ) ), 'The hover image uses the main image size' );

		$html = ProductCardBuilder::render_card( $plain, array( 'hover_image' => 'fade' ) );
		$this->assert_contains( '<div class="gslider-product-carousel-image">', $html, 'A product without a gallery is unchanged' );
		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $gallery, array( 'hover_image' => 'spin' ) ), 'hover-image' ), 'An unknown effect adds nothing' );
	}

	/**
	 * Test 19: image size and placeholder.
	 *
	 * @return void
	 */
	public function test_image_size_and_placeholder(): void {
		$this->reset();
		$with    = gslider_wc_stub_add_product( array( 'image_id' => 90 ) );
		$without = gslider_wc_stub_add_product( array( 'name' => 'No Photo' ) );

		$this->assert_contains( 'image-90-medium.jpg', ProductCardBuilder::render_card( $with, array( 'image_size' => 'medium' ) ), 'The chosen size reaches the product image' );

		$html = ProductCardBuilder::render_card( $without, array( 'placeholder_id' => 95, 'image_size' => 'medium' ) );
		$this->assert_contains( 'image-95-medium.jpg', $html, 'A chosen placeholder shows for a product without an image, at the chosen size' );
		$this->assert_contains( 'class="woocommerce-placeholder wp-post-image"', $html, 'The placeholder keeps WooCommerce\'s classes' );
		$this->assert_contains( 'alt="Placeholder"', $html, 'The placeholder keeps WooCommerce\'s text alternative' );
		$this->assert_true( false === strpos( $html, 'woocommerce-placeholder.png' ), 'The store placeholder is replaced' );

		$this->assert_contains( 'image-90-woocommerce_thumbnail.jpg', ProductCardBuilder::render_card( $with, array( 'placeholder_id' => 95 ) ), 'A product with an image keeps it' );
		$this->assert_contains( 'woocommerce-placeholder.png', ProductCardBuilder::render_card( $without ), 'Without a chosen placeholder the store\'s shows' );
		$this->assert_contains( 'woocommerce-placeholder.png', ProductCardBuilder::render_card( $without, array( 'placeholder_id' => -3 ) ), 'A bad placeholder ID keeps the store\'s' );
	}

	/**
	 * Test 20: product details.
	 *
	 * @return void
	 */
	public function test_meta(): void {
		$this->reset();
		gslider_wc_stub_add_term( 61, 'Black &amp; White', 'product_brand' );
		gslider_wc_stub_add_term( 62, 'Aurora', 'product_brand' );
		$full  = gslider_wc_stub_add_product(
			array(
				'sku'    => 'HD-<01>',
				'weight' => '0.7',
				'length' => '30',
				'width'  => '25',
				'height' => '3',
				'meta'   => array( '_gslider_stub_brand_ids' => array( 61, 62 ) ),
			)
		);
		$empty = gslider_wc_stub_add_product( array( 'name' => 'Bare' ) );
		$all   = array(
			'show_sku'        => true,
			'show_brand'      => true,
			'show_weight'     => true,
			'show_dimensions' => true,
		);

		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $full ), 'gslider-product-carousel-meta' ), 'No details by default' );

		$html = ProductCardBuilder::render_card( $full, $all );
		$this->assert_contains( '<dl class="gslider-product-carousel-meta"><div class="gslider-product-carousel-meta-item is-sku"><dt>SKU:</dt> <dd>HD-&lt;01&gt;</dd></div>', $html, 'The SKU prints escaped, with its label, first' );
		$this->assert_contains( '<dt>Brand:</dt> <dd>Black &amp; White, Aurora</dd>', $html, 'Every brand prints, once encoded' );
		$table = ProductCardBuilder::render_card( $full, array( 'meta_style' => 'table' ) + $all );
		$this->assert_contains( '<dl class="gslider-product-carousel-meta is-table">', $table, 'The details can be a table' );
		$this->assert_contains( '<dt>Brand</dt> <dd>Black &amp; White, Aurora</dd>', $table, 'A table label has no colon' );
		$this->assert_contains( '<dt>Weight:</dt> <dd>0.7 kg</dd>', $html, 'The weight uses the store unit' );
		$this->assert_contains( "<dt>Dimensions:</dt> <dd>30 \u{00d7} 25 \u{00d7} 3 cm</dd>", $html, 'The dimensions use the store unit, with a real multiplication sign' );
		$this->assert_true( strpos( $html, 'gslider-product-carousel-price' ) < strpos( $html, 'gslider-product-carousel-meta' ), 'The details sit under the price' );

		$html = ProductCardBuilder::render_card( $full, array( 'show_weight' => true, 'weight_label' => ' <b>Mass</b> ' ) );
		$this->assert_contains( '<dl class="gslider-product-carousel-meta"><div class="gslider-product-carousel-meta-item is-weight"><dt>Mass</dt> <dd>0.7 kg</dd></div></dl>', $html, 'One detail alone, with a plain custom label' );

		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $empty, $all ), 'gslider-product-carousel-meta' ), 'A product without values prints no details box' );
	}

	/**
	 * Test 21: custom field.
	 *
	 * @return void
	 */
	public function test_custom_field(): void {
		$this->reset();
		$product = gslider_wc_stub_add_product(
			array(
				'meta' => array(
					'material'      => ' Organic <b>cotton</b> & wool ',
					'_cost'         => '12.50',
					'secret_note'   => 'Supplier price 9',
					'size_chart'    => array( 'S', 'M' ),
					'limited'       => true,
					'warehouse_qty' => 42,
					'total_sales'   => 410,
					'wp_old_slug'   => 'old',
				),
			)
		);
		$on      = array( 'show_custom_field' => true );

		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $product, array( 'custom_field_key' => 'material' ) ), 'is-custom-field' ), 'Nothing unless the line is on' );

		$html = ProductCardBuilder::render_card( $product, array_merge( $on, array( 'custom_field_key' => 'material', 'custom_field_label' => 'Material:' ) ) );
		$this->assert_contains( '<div class="gslider-product-carousel-meta-item is-custom-field"><dt>Material:</dt> <dd>Organic cotton &amp; wool</dd></div>', $html, 'The value prints as escaped plain text with its label' );

		$html = ProductCardBuilder::render_card( $product, array_merge( $on, array( 'custom_field_key' => 'warehouse_qty' ) ) );
		$this->assert_contains( '<dl class="gslider-product-carousel-meta"><div class="gslider-product-carousel-meta-item is-custom-field"><dd>42</dd></div></dl>', $html, 'A number prints; without a label there is no term' );

		$this->assert_same( '', ProductCardBuilder::custom_field_value( $product, '_cost' ), 'A field that starts with an underscore never prints' );
		$this->assert_same( '', ProductCardBuilder::custom_field_value( $product, ' _cost ' ), 'Spaces do not get around the rule' );
		$this->assert_same( '', ProductCardBuilder::custom_field_value( $product, 'total_sales' ), 'WooCommerce\'s own product data (total_sales) never prints' );
		$this->assert_same( '', ProductCardBuilder::custom_field_value( $product, 'wp_old_slug' ), 'wp_ keys never print' );
		$this->assert_same( '', ProductCardBuilder::custom_field_value( $product, 'size_chart' ), 'An array never prints' );
		$this->assert_same( '', ProductCardBuilder::custom_field_value( $product, 'limited' ), 'A true or false value never prints' );
		$this->assert_same( '', ProductCardBuilder::custom_field_value( $product, 'missing' ), 'A missing field prints nothing' );
		$this->assert_same( '', ProductCardBuilder::custom_field_value( $product, '' ), 'No key, no value' );

		add_filter(
			'is_protected_meta',
			static function ( $protected, $key ) {
				return 'secret_note' === $key ? true : $protected;
			},
			10,
			2
		);
		$this->assert_same( '', ProductCardBuilder::custom_field_value( $product, 'secret_note' ), 'A field the is_protected_meta filter protects never prints' );
		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $product, array_merge( $on, array( 'custom_field_key' => 'secret_note' ) ) ), 'gslider-product-carousel-meta' ), 'A protected field leaves no empty line' );
	}

	/**
	 * Test 28: element order.
	 *
	 * @return void
	 */
	public function test_element_order(): void {
		$this->reset();
		$product = gslider_wc_stub_add_product(
			array(
				'name'              => 'Ordered Tee',
				'regular_price'     => '18',
				'sku'               => 'OT-1',
				'short_description' => 'A soft tee.',
				'average_rating'    => 4,
				'rating_count'      => 2,
			)
		);
		$classes = array(
			'name'        => 'gslider-product-carousel-name"',
			'description' => 'gslider-product-carousel-description"',
			'rating'      => 'gslider-product-carousel-rating"',
			'price'       => 'gslider-product-carousel-price"',
			'meta'        => 'gslider-product-carousel-meta"',
			'button'      => 'gslider-product-carousel-actions"',
		);
		$positions = static function ( string $html ) use ( $classes ): array {
			$found = array();
			foreach ( $classes as $part => $class ) {
				$found[ $part ] = strpos( $html, $class );
			}
			asort( $found );
			return array_keys( $found );
		};
		$context = array( 'show_description' => true, 'show_sku' => true );
		$this->assert_true( ! in_array( false, array_map( static function ( $class ) use ( $product, $context ) { return strpos( ProductCardBuilder::render_card( $product, $context ), $class ); }, $classes ), true ), 'Every compared part is on the card' );

		$this->assert_same( ProductCardBuilder::ELEMENT_ORDER, ProductCardBuilder::element_order( null ), 'No order gives the default one' );
		$this->assert_same( array( 'button', 'price', 'terms', 'name', 'description', 'rating', 'meta', 'stock' ), ProductCardBuilder::element_order( array( 'button', 'price', 'button', 'nope', 7 ) ), 'Unknown and repeated keys are dropped, missing ones added in order' );
		$this->assert_same( ProductCardBuilder::ELEMENT_ORDER, ProductCardBuilder::element_order( 'name,price' ), 'A string is not an order' );

		$default = ProductCardBuilder::render_card( $product, $context );
		$this->assert_same( array( 'name', 'description', 'rating', 'price', 'meta', 'button' ), $positions( $default ), 'The default order is name, description, rating, price, details, button' );
		$this->assert_same( $default, ProductCardBuilder::render_card( $product, $context + array( 'element_order' => ProductCardBuilder::ELEMENT_ORDER ) ), 'The default order prints the same card' );

		$html = ProductCardBuilder::render_card( $product, $context + array( 'element_order' => array( 'price', 'name', 'button', 'rating', 'description' ) ) );
		$this->assert_same( array( 'price', 'name', 'button', 'rating', 'description', 'meta' ), $positions( $html ), 'The parts print in the chosen order; the details, left out of it, come after' );
		$this->assert_same( substr_count( $default, '<' ), substr_count( $html, '<' ), 'Reordering adds and drops nothing' );
	}

	/**
	 * Test 22: share area.
	 *
	 * @return void
	 */
	public function test_share(): void {
		$this->reset();
		$product = gslider_wc_stub_add_product(
			array(
				'name'      => 'Tee & Cap',
				'image_id'  => 70,
				'permalink' => 'https://example.org/product/tee/',
			)
		);

		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $product ), 'gslider-product-carousel-share' ), 'No share area by default' );

		$html = ProductCardBuilder::render_card( $product, array( 'show_share' => true ) );
		$this->assert_contains( '<button type="button" class="gslider-product-carousel-share-button" hidden data-share-url="https://example.org/product/tee/" data-share-title="Tee &amp; Cap" data-copied-text="Link copied" aria-label="Share Tee &amp; Cap">', $html, 'A hidden button carries the link, the title, the copy message and a name with the product' );
		$this->assert_contains( '<span class="gslider-product-carousel-share-status screen-reader-text" role="status"></span>', $html, 'A status region announces the copy' );
		$this->assert_true( false === strpos( $html, 'gslider-product-carousel-share-link' ), 'No network links unless chosen' );
		$this->assert_true( strpos( $html, 'add_to_cart_button' ) < strpos( $html, 'gslider-product-carousel-share' ), 'The share area follows the add to cart button' );

		$html = ProductCardBuilder::render_card( $product, array( 'show_share' => true, 'show_button' => false, 'share_text' => '<b>Send</b>', 'share_networks' => array( 'email', 'facebook', 'myspace', 'pinterest' ) ) );
		$this->assert_contains( '<div class="gslider-product-carousel-actions"><div class="gslider-product-carousel-share">', $html, 'The share area shows without the button' );
		$this->assert_contains( 'aria-label="Send Tee &amp; Cap"><svg', $html, 'A custom text is plain' );
		$this->assert_contains( 'class="gslider-product-carousel-share-link is-facebook" href="https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fexample.org%2Fproduct%2Ftee%2F" target="_blank" rel="noopener noreferrer">Facebook<span class="screen-reader-text">: share Tee &amp; Cap (opens in a new tab)</span></a>', $html, 'Facebook gets a plain link that names the product' );
		$this->assert_contains( 'media=https%3A%2F%2Fexample.org%2Fwp-content%2Fuploads%2Fimage-70-large.jpg', $html, 'Pinterest gets the product image' );
		$this->assert_contains( 'href="mailto:?subject=Tee%20%26%20Cap&amp;body=https%3A%2F%2Fexample.org%2Fproduct%2Ftee%2F">Email<span class="screen-reader-text">: share Tee &amp; Cap</span></a>', $html, 'Email opens the mail app in the same tab' );
		$this->assert_true( strpos( $html, 'is-facebook' ) < strpos( $html, 'is-pinterest' ) && strpos( $html, 'is-pinterest' ) < strpos( $html, 'is-email' ), 'Links follow a fixed order' );
		$this->assert_true( false === strpos( $html, 'myspace' ), 'Unknown networks are ignored' );
		$this->assert_true( false === strpos( $html, '<script' ), 'No script is added' );
	}

	/**
	 * Test 23: the cart module takes over the AJAX button.
	 *
	 * @return void
	 */
	public function test_cart_module(): void {
		$this->reset();
		$simple   = gslider_wc_stub_add_product(
			array(
				'name'          => 'Cap',
				'regular_price' => '15',
			)
		);
		$variable = gslider_wc_stub_add_product( array( 'name' => 'Hoodie' ), 'variable' );

		$html = ProductCardBuilder::render_card( $simple );
		$this->assert_contains( 'data-gslider-add-to-cart="true"', $html, 'The simple product button goes to the cart module' );
		$this->assert_true( false === strpos( $html, 'ajax_add_to_cart' ), 'WooCommerce\'s AJAX handler no longer takes the click' );
		$this->assert_contains( 'href="?add-to-cart=' . $simple->get_id() . '"', $html, 'Without JavaScript the link still adds the product' );
		$this->assert_contains( 'data-store-api="http://example.org/wp-json/wc/store/v1/"', $html, 'The module gets the Store API address' );
		$this->assert_contains( 'data-cart-url="https://example.org/cart/"', $html, 'The module gets the cart address' );
		$this->assert_contains( 'data-added-text="Added to cart"', $html, 'The module gets its messages' );
		$this->assert_contains( '</a><span class="gslider-product-carousel-cart-message" role="status"></span>', $html, 'A status follows the button' );
		$this->assert_true( 1 !== preg_match( '/nonce/i', $html ), 'No nonce is in the page' );
		$this->assert_true( false === strpos( $html, 'data-cart-redirect' ), 'No redirect unless the store asks for it' );

		update_option( 'woocommerce_cart_redirect_after_add', 'yes' );
		$this->assert_contains( 'data-cart-redirect="true"', ProductCardBuilder::render_card( $simple ), 'The store\'s redirect to the cart is followed' );
		update_option( 'woocommerce_cart_redirect_after_add', 'no' );

		$html = ProductCardBuilder::render_card( $variable );
		$this->assert_true( false === strpos( $html, 'data-gslider-add-to-cart' ), 'A variable product keeps its Select options link' );
		$this->assert_true( false === strpos( $html, 'gslider-product-carousel-cart-message' ), 'and gets no status' );

		update_option( 'woocommerce_enable_ajax_add_to_cart', 'no' );
		$html = ProductCardBuilder::render_card( $simple );
		$this->assert_true( false === strpos( $html, 'data-gslider-add-to-cart' ), 'With AJAX add to cart off in WooCommerce, the button follows its link' );
		update_option( 'woocommerce_enable_ajax_add_to_cart', 'yes' );
	}

	/**
	 * Test 24: quantity field.
	 *
	 * @return void
	 */
	public function test_quantity(): void {
		$this->reset();
		$stocked  = gslider_wc_stub_add_product(
			array(
				'name'           => 'Cap',
				'regular_price'  => '15',
				'manage_stock'   => true,
				'stock_quantity' => 5,
			)
		);
		$single   = gslider_wc_stub_add_product(
			array(
				'name'              => 'Gift card',
				'regular_price'     => '25',
				'sold_individually' => true,
			)
		);
		$variable = gslider_wc_stub_add_product( array( 'name' => 'Hoodie' ), 'variable' );
		$on       = array( 'show_quantity' => true );

		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $stocked ), 'gslider-product-carousel-quantity' ), 'No quantity field by default' );

		$html = ProductCardBuilder::render_card( $stocked, $on );
		$this->assert_contains( '<div class="gslider-product-carousel-actions"><div class="gslider-product-carousel-quantity" hidden>', $html, 'A hidden field comes first in the actions area' );
		$this->assert_contains( 'aria-label="Fewer of Cap"', $html, 'The minus button is labelled with the product' );
		$this->assert_contains( 'aria-label="More of Cap"', $html, 'The plus button is labelled with the product' );
		$this->assert_contains( 'value="1" min="1" max="5" step="1" aria-label="Quantity of Cap"', $html, 'The field keeps the product\'s limits' );
		$this->assert_true( strpos( $html, 'gslider-product-carousel-quantity' ) < strpos( $html, 'data-gslider-add-to-cart' ), 'The field comes before the button' );

		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $single, $on ), 'gslider-product-carousel-quantity' ), 'A sold-individually product shows no quantity field' );
		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $variable, $on ), 'gslider-product-carousel-quantity' ), 'A product the cart module does not handle shows no quantity field' );

		$unlimited = gslider_wc_stub_add_product( array( 'name' => 'Pen', 'regular_price' => '2' ) );
		$this->assert_contains( 'value="1" min="1" step="1"', ProductCardBuilder::render_card( $unlimited, $on ), 'No maximum when stock is not limited' );
	}

	/**
	 * Test 25: variation chooser.
	 *
	 * @return void
	 */
	public function test_variation_chooser(): void {
		$this->reset();
		$variable = gslider_wc_stub_add_product(
			array(
				'name'          => 'Hoodie',
				'regular_price' => '45',
				'children'      => array( 11 ),
				'meta'          => array(
					'_gslider_stub_variation_attributes'  => array( 'Color' => array( 'Red' ) ),
					'_gslider_stub_available_variations' => array( array( 'variation_id' => 11, 'attributes' => array( 'attribute_color' => 'Red' ), 'is_in_stock' => true, 'is_purchasable' => true ) ),
				),
			),
			'variable'
		);

		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $variable ), 'gslider-product-carousel-variations' ), 'No chooser by default' );

		$html = ProductCardBuilder::render_card( $variable, array( 'show_variations' => true ) );
		$this->assert_contains( '<div class="gslider-product-carousel-actions"><div class="gslider-product-carousel-variations" hidden', $html, 'The chooser comes first in the actions area' );
		$this->assert_contains( 'data-gslider-variable="true"', $html, 'The Select options link is ready for the cart module' );
		$this->assert_contains( 'data-add-text="Add to cart"', $html, 'It knows the text it takes once a variation is chosen' );
		$this->assert_true( false === strpos( $html, 'data-gslider-add-to-cart' ), 'Until a variation is chosen it opens the product page' );
		$this->assert_contains( '>Select options</a>', $html, 'It keeps its text' );
		$this->assert_true( strpos( $html, '>Select options</a>' ) < strpos( $html, '<span class="gslider-product-carousel-cart-message" role="status"></span>' ), 'and gets a status after it' );
		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $variable, array( 'show_variations' => true, 'show_button' => false ) ), 'gslider-product-carousel-variations' ), 'Without the button there is no chooser' );
	}

	/**
	 * Test 26: Buy now.
	 *
	 * @return void
	 */
	public function test_buy_now(): void {
		$this->reset();
		$simple   = gslider_wc_stub_add_product(
			array(
				'name'          => 'Cap',
				'regular_price' => '15',
			)
		);
		$variable = gslider_wc_stub_add_product(
			array(
				'name'          => 'Hoodie',
				'regular_price' => '45',
				'children'      => array( 11 ),
				'meta'          => array(
					'_gslider_stub_variation_attributes'  => array( 'Color' => array( 'Red' ) ),
					'_gslider_stub_available_variations' => array( array( 'variation_id' => 11, 'attributes' => array( 'attribute_color' => 'Red' ), 'is_in_stock' => true, 'is_purchasable' => true ) ),
				),
			),
			'variable'
		);
		$sold_out = gslider_wc_stub_add_product(
			array(
				'name'          => 'Belt',
				'regular_price' => '10',
				'stock_status'  => 'outofstock',
			)
		);

		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $simple ), 'gslider-product-carousel-buy-now' ), 'No Buy now by default' );

		$html = ProductCardBuilder::render_card( $simple, array( 'show_buy_now' => true ) );
		$this->assert_contains( '<a class="button gslider-product-carousel-buy-now" data-gslider-buy-now="true" href="https://example.org/checkout/?add-to-cart=' . $simple->get_id() . '" data-checkout-url="https://example.org/checkout/" aria-label="Buy now: Cap" rel="nofollow">Buy now</a>', $html, 'A simple product gets a checkout link that adds it' );
		$this->assert_true( strpos( $html, 'data-gslider-add-to-cart' ) < strpos( $html, 'gslider-product-carousel-buy-now' ), 'It follows the add to cart button' );
		$this->assert_contains( '>Get it</a>', ProductCardBuilder::render_card( $simple, array( 'show_buy_now' => true, 'buy_now_text' => '<b>Get</b> it' ) ), 'A custom text is plain' );

		$html = ProductCardBuilder::render_card( $variable, array( 'show_buy_now' => true, 'show_variations' => true ) );
		$this->assert_contains( 'data-gslider-buy-now="true" hidden', $html, 'A variable product\'s button waits for a variation' );
		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $variable, array( 'show_buy_now' => true ) ), 'gslider-product-carousel-buy-now' ), 'No chooser, no Buy now for a variable product' );
		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $sold_out, array( 'show_buy_now' => true ) ), 'gslider-product-carousel-buy-now' ), 'A product that cannot be bought gets none' );
	}

	/**
	 * Test 27: sale countdown.
	 *
	 * @return void
	 */
	public function test_countdown(): void {
		$this->reset();
		$end     = time() + 3 * DAY_IN_SECONDS;
		$ending  = gslider_wc_stub_add_product(
			array(
				'regular_price'   => '20',
				'sale_price'      => '15',
				'date_on_sale_to' => $end,
			)
		);
		$endless = gslider_wc_stub_add_product(
			array(
				'regular_price' => '20',
				'sale_price'    => '15',
			)
		);
		$full    = gslider_wc_stub_add_product(
			array(
				'regular_price'   => '20',
				'date_on_sale_to' => $end,
			)
		);
		$on      = array( 'show_countdown' => true );

		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $ending ), 'gslider-product-carousel-countdown' ), 'No countdown by default' );

		$html = ProductCardBuilder::render_card( $ending, $on );
		$this->assert_contains( '<div class="gslider-product-carousel-countdown is-inline" data-sale-end="' . gmdate( 'c', $end ) . '"', $html, 'The countdown carries the absolute end time' );
		$this->assert_contains( '<span class="gslider-product-carousel-countdown-text">Sale ends ', $html, 'The end is there as text' );
		$this->assert_contains( '<span class="gslider-product-carousel-countdown-timer" aria-hidden="true" hidden></span>', $html, 'The ticking timer is hidden from screen readers and waits for the script' );
		$this->assert_contains( '&quot;d&quot;:&quot;days&quot;', $html, 'The unit names come with it' );
		$this->assert_true( strpos( $html, 'gslider-product-carousel-price' ) < strpos( $html, 'gslider-product-carousel-countdown' ), 'It sits under the price' );
		$this->assert_contains( 'gslider-product-carousel-countdown is-boxed', ProductCardBuilder::render_card( $ending, array( 'show_countdown' => true, 'countdown_style' => 'boxed' ) ), 'The boxed look is a class' );

		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $endless, $on ), 'gslider-product-carousel-countdown' ), 'A sale without an end date has no countdown' );
		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $full, $on ), 'gslider-product-carousel-countdown' ), 'A product not on sale has no countdown' );
	}

	/**
	 * Test 30: theme card.
	 *
	 * @return void
	 */
	public function test_theme_card(): void {
		$this->reset();
		$product = gslider_wc_stub_add_product( array( 'name' => 'Cap' ) );
		$hidden  = gslider_wc_stub_add_product(
			array(
				'name'               => 'Hidden',
				'catalog_visibility' => 'hidden',
			)
		);
		$GLOBALS['product'] = 'caller-product';

		$html = ProductCardBuilder::render_theme_card( $product );
		$this->assert_contains( '<div class="swiper-slide"><ul class="products gslider-product-carousel-theme-card"><li class="product type-product post-' . $product->get_id() . '"><h2 class="woocommerce-loop-product__title">Cap</h2></li></ul></div>', $html, 'WooCommerce\'s loop item sits in a list inside the slide' );
		$this->assert_same( 'caller-product', $GLOBALS['product'], 'The caller\'s product is restored' );
		$this->assert_same( '', ProductCardBuilder::render_theme_card( $hidden ), 'A product the template leaves out gives no slide' );
		unset( $GLOBALS['product'] );
	}

	/**
	 * Test 29: image lightbox.
	 *
	 * @return void
	 */
	public function test_image_lightbox(): void {
		$this->reset();
		$product = gslider_wc_stub_add_product(
			array(
				'name'              => 'Linen & Shirt',
				'image_id'          => 90,
				'gallery_image_ids' => array( 91, 92, 91, 0 ),
			)
		);
		$GLOBALS['gslider_test_post_meta'] = array( 91 => array( '_wp_attachment_image_alt' => ' A "folded" <b>shirt</b> ' ) );
		$bare    = gslider_wc_stub_add_product( array( 'name' => 'No Photo' ) );
		$link    = 'https://example.org/product/product-' . $product->get_id() . '/';

		$this->assert_same(
			array(
				array( 'src' => 'https://example.org/wp-content/uploads/image-90-full.jpg', 'alt' => 'Linen & Shirt' ),
				array( 'src' => 'https://example.org/wp-content/uploads/image-91-full.jpg', 'alt' => 'A "folded" shirt' ),
				array( 'src' => 'https://example.org/wp-content/uploads/image-92-full.jpg', 'alt' => 'Linen & Shirt' ),
			),
			ProductCardBuilder::lightbox_images( $product, 'Linen & Shirt' ),
			'The main image, then each gallery image once, full size, with its own text or the product name'
		);
		$this->assert_same( array(), ProductCardBuilder::lightbox_images( $bare, 'No Photo' ), 'A product without an image has none' );

		$html = ProductCardBuilder::render_card( $product );
		$this->assert_contains( '<a class="gslider-product-carousel-image-link" href="' . $link . '" tabindex="-1" aria-hidden="true">', $html, 'Without the option the image is the pointer-only product link' );

		$html = ProductCardBuilder::render_card( $product, array( 'image_lightbox' => true ) );
		$this->assert_contains( '<a class="gslider-product-carousel-image-link" href="https://example.org/wp-content/uploads/image-90-full.jpg" aria-haspopup="dialog" aria-label="View larger images of Linen &amp; Shirt" data-gslider-lightbox="', $html, 'With the option the image links to its full size, named, keyboard-reachable' );
		$this->assert_contains( 'image-92-full.jpg&quot;]"', $html, 'The sources are an escaped JSON list' );
		preg_match( '/data-gslider-lightbox-alt="([^"]*)"/', $html, $match );
		$this->assert_same( array( 'Linen & Shirt', 'A "folded" shirt', 'Linen & Shirt' ), json_decode( html_entity_decode( $match[1] ?? '', ENT_QUOTES ), true ), 'So are their texts, in the same order' );
		$this->assert_true( false === strpos( $html, 'tabindex="-1"' ), 'The lightbox link is not taken out of the tab order' );
		$this->assert_contains( '<a class="gslider-product-carousel-name-link" href="' . $link . '">', $html, 'The name still links to the product' );

		$html = ProductCardBuilder::render_card( $bare, array( 'image_lightbox' => true ) );
		$this->assert_true( false === strpos( $html, 'data-gslider-lightbox' ), 'A product without an image keeps the product link' );
		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $product, array( 'image_lightbox' => true, 'show_image' => false ) ), 'data-gslider-lightbox' ), 'A hidden image prints no lightbox' );
		unset( $GLOBALS['gslider_test_post_meta'] );
	}

	/**
	 * Test 31: product video.
	 *
	 * @return void
	 */
	public function test_video(): void {
		$this->reset();
		$make = static function ( $value ) {
			return gslider_wc_stub_add_product(
				array(
					'name'     => 'Trail Shoe',
					'image_id' => 90,
					'meta'     => array(
						'product_video' => $value,
						'_secret_video' => 'https://youtu.be/dQw4w9WgXcQ',
					),
				)
			);
		};
		$youtube = $make( 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' );
		$on      = array( 'video_key' => 'product_video' );

		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $youtube ), 'gslider-embed-video' ), 'No video without a field' );

		$html = ProductCardBuilder::render_card( $youtube, $on );
		$this->assert_contains( '<div class="gslider-product-carousel-image has-video">', $html, 'The image box is marked' );
		$this->assert_contains( '<div class="gslider-embed-video gslider-product-carousel-video" data-embed-type="youtube" data-embed-id="dQw4w9WgXcQ"><button type="button" class="gslider-embed-video-play" aria-label="Play video: Trail Shoe"></button></div>', $html, 'A YouTube facade, named with the product' );
		$this->assert_true( strpos( $html, 'gslider-product-carousel-image-link' ) < strpos( $html, 'gslider-embed-video' ), 'The facade comes after the image link, over it' );
		$this->assert_true( false === strpos( $html, 'youtube-nocookie' ) && false === strpos( $html, '<iframe' ), 'Nothing loads from the video host' );

		$this->assert_contains( 'data-embed-type="vimeo" data-embed-id="76979871/a1b2c3"', ProductCardBuilder::render_card( $make( 'https://vimeo.com/76979871/a1b2c3' ), $on ), 'A Vimeo facade' );
		$this->assert_contains( 'data-embed-type="file" data-embed-id="https://example.org/wp-content/uploads/demo.mp4"', ProductCardBuilder::render_card( $make( '70' ), $on ), 'A media library video by ID' );
		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $make( '71' ), $on ), 'gslider-embed-video' ), 'An image attachment is not a video' );
		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $make( 'just text' ), $on ), 'gslider-embed-video' ), 'Text that is not a video link adds nothing' );
		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $youtube, array( 'video_key' => '_secret_video' ) ), 'gslider-embed-video' ), 'A protected field is never read' );
		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $youtube, $on + array( 'show_image' => false ) ), 'gslider-embed-video' ), 'Without the image there is no video' );
	}

	/**
	 * Test 32: quick view button.
	 *
	 * @return void
	 */
	public function test_quick_view_button(): void {
		$this->reset();
		$product = gslider_wc_stub_add_product( array( 'name' => 'Cap', 'regular_price' => '9' ) );
		$id      = $product->get_id();

		$html = ProductCardBuilder::render_card( $product, array( 'show_quick_view' => true ) );
		$this->assert_contains( '<button type="button" class="gslider-product-carousel-quick-view-button" hidden data-gslider-quick-view="' . $id . '" data-quick-view-url="http://example.org/wp-json/gslider/v1/product-quick-view/' . $id . '" data-product-name="Cap"', $html, 'The button is hidden until the script shows it and carries the route address' );
		$this->assert_contains( 'data-close-text="Close" data-loading-text="Loading…" data-error-text="The product could not be loaded." data-open-text="Open the product page" aria-haspopup="dialog" aria-label="Quick view: Cap">Quick view</button>', $html, 'It opens a dialog, is named with the product and carries its messages' );
		$this->assert_true( strpos( $html, 'gslider-product-carousel-quick-view-button' ) > strpos( $html, 'add_to_cart_button' ), 'It comes after the add to cart button' );

		$html = ProductCardBuilder::render_card( $product, array( 'show_quick_view' => true, 'quick_view_text' => '<b>Peek</b>', 'show_button' => false ) );
		$this->assert_contains( '<div class="gslider-product-carousel-actions"><button type="button" class="gslider-product-carousel-quick-view-button"', $html, 'It shows without the add to cart button' );
		$this->assert_contains( 'aria-label="Peek: Cap">Peek</button>', $html, 'Custom text is plain text' );
		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $product ), 'quick-view' ), 'No button unless turned on' );

		$html = ProductCardBuilder::render_card( $product, array( 'show_quick_view' => true, 'quick_view_style' => 'icon' ) );
		$this->assert_same( 1, substr_count( $html, 'data-gslider-quick-view=' ), 'As an icon there is still one button' );
		$this->assert_contains( 'class="gslider-product-carousel-quick-view-button is-icon" hidden', $html, 'The icon button is hidden until the script shows it' );
		$this->assert_contains( 'aria-label="Quick view: Cap"><svg aria-hidden="true"', $html, 'The icon is decorative; the button keeps its name' );
		$this->assert_true( strpos( $html, 'quick-view-button is-icon' ) < strpos( $html, 'gslider-product-carousel-body' ), 'The icon sits on the image, before the body' );

		$html = ProductCardBuilder::render_card( $product, array( 'show_quick_view' => true, 'quick_view_style' => 'icon', 'show_image' => false ) );
		$this->assert_contains( 'aria-label="Quick view: Cap">Quick view</button>', $html, 'Without an image the button keeps its text' );

		$html = ProductCardBuilder::render_card( $product, array( 'show_quick_view' => true, 'quick_view_style' => 'icon', 'image_on_every_device' => false ) );
		$this->assert_same( 2, substr_count( $html, 'data-gslider-quick-view=' ), 'An image that some devices hide gets a text button beside the icon' );
		$this->assert_true( strpos( $html, 'aria-label="Quick view: Cap">Quick view</button>' ) > strpos( $html, 'add_to_cart_button' ), 'The text button is in the actions row' );
	}

	/**
	 * The compact rating, and the rating on the line of the category labels.
	 *
	 * @return void
	 */
	public function test_compact_rating(): void {
		global $wp_options;
		$this->reset();
		$wp_options = array();

		$rated   = gslider_wc_stub_add_product( array( 'name' => 'Hoodie', 'regular_price' => '45', 'average_rating' => 4.67, 'rating_count' => 3, 'review_count' => 3 ) );
		$unrated = gslider_wc_stub_add_product( array( 'name' => 'Cap', 'regular_price' => '16' ) );

		$html = ProductCardBuilder::render_card( $rated, array( 'rating_style' => 'compact', 'show_review_count' => true ) );
		$this->assert_contains( '<div class="gslider-product-carousel-rating is-compact"><span class="gslider-product-carousel-rating-star" aria-hidden="true">★</span><span aria-hidden="true">4.7</span><span class="screen-reader-text">Rated 4.67 out of 5</span>', $html, 'One star and the average, with the full rating for screen readers' );
		$this->assert_contains( '<span aria-hidden="true">(3)</span>', $html, 'The review count follows' );
		$this->assert_true( false === strpos( $html, 'class="star-rating"' ), 'WooCommerce\'s stars do not print too' );
		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $unrated, array( 'rating_style' => 'compact' ) ), 'gslider-product-carousel-rating' ), 'An unrated product prints nothing' );
		$this->assert_contains( 'is-compact">Not yet rated</div>', ProductCardBuilder::render_card( $unrated, array( 'rating_style' => 'compact', 'show_empty_rating' => true ) ), 'Unless the block asks for it' );

		$html = ProductCardBuilder::render_card( $rated, array( 'rating_beside_labels' => true, 'swap_price_rating' => true ) );
		$this->assert_contains( '<div class="gslider-product-carousel-top-line"><div class="gslider-product-carousel-rating">', $html, 'The rating stands on the line of the labels' );
		$this->assert_same( 1, substr_count( $html, 'gslider-product-carousel-rating"' ), 'It prints once' );
		$this->assert_true( strpos( $html, 'gslider-product-carousel-top-line' ) < strpos( $html, 'gslider-product-carousel-name' ), 'The line comes where the labels do, before the name' );
		$this->assert_true( false === strpos( $html, 'is-hidden-on-hover' ), 'It does not take the price\'s place on hover' );
		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $unrated, array( 'rating_beside_labels' => true ) ), 'gslider-product-carousel-top-line' ), 'No empty line without labels and a rating' );

		$html = ProductCardBuilder::render_card( $rated, array( 'price_beside_name' => true, 'swap_price_rating' => true ) );
		$this->assert_true( 1 === preg_match( '#<div class="gslider-product-carousel-name-line"><h3 class="gslider-product-carousel-name[^>]*>.*Hoodie.*</h3><div class="gslider-product-carousel-price"><span class="price">.*</span></div></div>#', $html ), 'The price stands at the end of the name\'s line' );
		$this->assert_same( 1, substr_count( $html, 'class="gslider-product-carousel-price' ), 'The price prints once' );
		$this->assert_true( false === strpos( $html, 'is-hidden-on-hover' ), 'The rating does not take its place there' );
		$html = ProductCardBuilder::render_card( $rated, array( 'price_beside_name' => true, 'show_name' => false ) );
		$this->assert_true( false === strpos( $html, 'name-line' ) && 1 === substr_count( $html, 'class="gslider-product-carousel-price' ), 'Without a name the price keeps its own place' );

		$line = array( 'price_beside_button' => true, 'swap_price_rating' => true, 'element_order' => array( 'button', 'price', 'name' ) );
		$html = ProductCardBuilder::render_card( $rated, $line );
		$this->assert_true( 1 === preg_match( '#<div class="gslider-product-carousel-buy-line"><div class="gslider-product-carousel-price"><span class="price">.*</span></div><div class="gslider-product-carousel-actions">.*</div></div>#', $html ), 'The price stands before the buttons, on their line' );
		$this->assert_same( 1, substr_count( $html, 'class="gslider-product-carousel-price' ), 'The price prints once beside the button' );
		$this->assert_true( strpos( $html, 'buy-line' ) < strpos( $html, 'gslider-product-carousel-name' ), 'The line has the place of the buttons' );
		$html = ProductCardBuilder::render_card( $rated, array( 'show_button' => false ) + $line );
		$this->assert_true( false === strpos( $html, 'buy-line' ) && 1 === substr_count( $html, 'class="gslider-product-carousel-price' ), 'Without buttons the price keeps its own place' );
		$html = ProductCardBuilder::render_card( $rated, array( 'price_beside_name' => true ) + $line );
		$this->assert_true( false === strpos( $html, 'buy-line' ) && 1 === substr_count( $html, 'class="gslider-product-carousel-price' ), 'Beside the name comes first' );
	}

	/**
	 * Test 33: a variation's card.
	 *
	 * @return void
	 */
	public function test_variation_card(): void {
		$this->reset();
		$parent    = gslider_wc_stub_add_product( array( 'name' => 'Polo', 'regular_price' => '20' ), 'variable' );
		$variation = gslider_wc_stub_add_product( array( 'name' => 'Polo - Red', 'regular_price' => '20', 'parent_id' => $parent->get_id(), 'meta' => array( '_gslider_stub_attributes' => array( 'attribute_pa_color' => 'red' ) ) ), 'variation' );

		$html = ProductCardBuilder::render_card( $variation, array( 'show_quick_view' => true ) );
		$this->assert_contains( 'Polo - Red', $html, 'The card shows the variation\'s name' );
		$this->assert_contains( 'data-gslider-add-to-cart="true"', $html, 'Its button goes to the cart module' );
		$this->assert_contains( 'data-variation="[{&quot;attribute&quot;:&quot;pa_color&quot;,&quot;value&quot;:&quot;red&quot;}]"', $html, 'With its attributes' );
		$this->assert_contains( 'data-gslider-quick-view="' . $parent->get_id() . '"', $html, 'Its quick view opens the product' );

		$open = gslider_wc_stub_add_product( array( 'name' => 'Polo - Any', 'regular_price' => '20', 'parent_id' => $parent->get_id(), 'meta' => array( '_gslider_stub_attributes' => array( 'attribute_pa_color' => '' ) ) ), 'variation' );
		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $open ), 'data-gslider-add-to-cart' ), 'A variation with an open attribute keeps WooCommerce\'s link' );
	}

	/**
	 * Test 34: how the card image loads.
	 *
	 * @return void
	 */
	public function test_image_loading(): void {
		$this->reset();
		$with    = gslider_wc_stub_add_product( array( 'name' => 'Lamp', 'image_id' => 610, 'gallery_image_ids' => array( 611 ) ) );
		$without = gslider_wc_stub_add_product( array( 'name' => 'No Photo' ) );
		$image   = static function ( string $html ): string {
			return preg_match( '/<img[^>]*class="[^"]*(?:wp-post-image|attachment-woocommerce_thumbnail)[^"]*"[^>]*>/', $html, $match ) ? $match[0] : '';
		};

		$card = ProductCardBuilder::render_card( $with, array( 'lazy_load' => 'auto', 'hover_image' => 'fade' ) );
		$auto = $image( $card );
		$this->assert_contains( 'image-610-woocommerce_thumbnail.jpg', $auto, 'The automatic card shows the product image' );
		$this->assert_true( false === strpos( $auto, 'loading=' ), 'An automatic image has no loading attribute, so WordPress decides' );
		$this->assert_true( false === strpos( $auto, 'fetchpriority=' ), 'and no forced priority' );
		$this->assert_contains( 'loading="lazy"', substr( $card, (int) strpos( $card, 'gslider-product-carousel-hover-image"' ) - 300 ), 'The hover image still loads lazily' );

		$placeholder = $image( ProductCardBuilder::render_card( $without, array( 'lazy_load' => 'auto', 'placeholder_id' => 95 ) ) );
		$this->assert_contains( 'image-95-woocommerce_thumbnail.jpg', $placeholder, 'The automatic card shows a chosen placeholder' );
		$this->assert_true( false === strpos( $placeholder, 'loading=' ), 'also without a loading attribute' );

		$this->assert_contains( 'loading="lazy"', $image( ProductCardBuilder::render_card( $with, array( 'lazy_load' => true ) ) ), 'A later card stays lazy' );
		$this->assert_contains( 'loading="lazy"', $image( ProductCardBuilder::render_card( $without, array( 'placeholder_id' => 95 ) ) ), 'and so does a chosen placeholder' );

		$eager = $image( ProductCardBuilder::render_card( $with, array( 'lazy_load' => false, 'fetch_priority' => 'high' ) ) );
		$this->assert_contains( 'loading="eager"', $eager, 'An above-the-fold card loads at once' );
		$this->assert_contains( 'fetchpriority="high"', $eager, 'with a high priority' );
	}

	/**
	 * Test 35: the backorder note.
	 *
	 * @return void
	 */
	public function test_backorder_note(): void {
		$this->reset();
		$notify   = gslider_wc_stub_add_product( array( 'name' => 'Rain Jacket', 'regular_price' => '90', 'stock_status' => 'onbackorder' ) );
		$silent   = gslider_wc_stub_add_product( array( 'name' => 'Wool Scarf', 'regular_price' => '25', 'stock_status' => 'onbackorder' ) );
		$in_stock = gslider_wc_stub_add_product( array( 'name' => 'Cap', 'regular_price' => '16', 'manage_stock' => true, 'stock_quantity' => 4 ) );
		$sold_out = gslider_wc_stub_add_product( array( 'name' => 'Belt', 'regular_price' => '65', 'stock_status' => 'outofstock' ) );
		// Backorders allowed without a notice: WooCommerce's availability text is empty.
		$allow = static function ( $availability, $product ) use ( $silent ) {
			return $product->get_id() === $silent->get_id() ? array( 'availability' => '', 'class' => 'available-on-backorder' ) : $availability;
		};
		add_filter( 'woocommerce_get_availability', $allow, 10, 2 );

		$html = ProductCardBuilder::render_card( $notify );
		$this->assert_contains( '<div class="gslider-product-carousel-stock"><p class="gslider-product-carousel-backorder">Available on backorder</p></div>', $html, 'A backorder product with a notice shows WooCommerce\'s note by default, in its own element' );
		$this->assert_true( false === strpos( $html, 'class="stock' ), 'outside the stock text the per-device rule hides' );
		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $silent ), 'gslider-product-carousel-stock' ), 'Backorders allowed without a notice show nothing, as in the shop' );
		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $in_stock ), 'gslider-product-carousel-stock' ), 'An in-stock product shows nothing' );
		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $sold_out ), 'gslider-product-carousel-backorder' ), 'A sold-out product gets no backorder note' );

		$with_label = ProductCardBuilder::render_card( $notify, array( 'show_stock' => true ) );
		$this->assert_contains( '<p class="stock available-on-backorder">Available on backorder</p>', $with_label, 'With the stock text on, WooCommerce\'s stock text says it' );
		$this->assert_same( 1, substr_count( $with_label, 'Available on backorder' ), 'and the note prints once' );
		$this->assert_true( false === strpos( ProductCardBuilder::render_card( $silent, array( 'show_stock' => true ) ), 'gslider-product-carousel-backorder' ), 'With the stock text on, a silent backorder still gets no note' );

		remove_filter( 'woocommerce_get_availability', $allow, 10 );
		$markup = static function () {
			return array( 'availability' => 'Ships in <strong>2 weeks</strong> & more', 'class' => 'available-on-backorder' );
		};
		add_filter( 'woocommerce_get_availability', $markup );
		$this->assert_contains( '<p class="gslider-product-carousel-backorder">Ships in 2 weeks &amp; more</p>', ProductCardBuilder::render_card( $notify ), 'A filtered note prints as plain, escaped text' );
		remove_filter( 'woocommerce_get_availability', $markup );
	}
}

( new ProductCardBuilderTest() )->run_all_tests();
