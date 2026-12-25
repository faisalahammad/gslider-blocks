<?php
/**
 * Unit tests for GSlider\Blocks\ProductCarousel\ProductSchemaBuilder.
 *
 * Verifies that:
 * 1. The structured data is off unless the block switches it on.
 * 2. It is an ItemList of the product URLs in carousel order, with no Product markup.
 * 3. Products without a usable URL are skipped, and nothing is printed when none is left.
 * 4. A filter can change the payload or remove it.
 * 5. Text that could close the script tag is escaped.
 *
 * @package GSlider\Tests\Blocks\ProductCarousel
 */

if ( ! function_exists( 'wp_json_encode' ) ) {
	/**
	 * Stub for WordPress wp_json_encode().
	 *
	 * @param mixed $data    Data to encode.
	 * @param int   $options JSON flags.
	 * @return string|false JSON.
	 */
	function wp_json_encode( $data, $options = 0 ) {
		return json_encode( $data, $options );
	}
}

require_once dirname( __DIR__, 2 ) . '/stubs/woocommerce.php';
require_once dirname( __DIR__, 2 ) . '/bootstrap.php';
require_once ABSPATH . 'includes/Blocks/PostCarousel/SchemaBuilder.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductSchemaBuilder.php';

use GSlider\Blocks\ProductCarousel\ProductSchemaBuilder;

/**
 * Test class for GSlider\Blocks\ProductCarousel\ProductSchemaBuilder.
 */
class ProductSchemaBuilderTest {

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
	 * Decodes the JSON inside a script tag.
	 *
	 * @param string $html Script tag.
	 * @return array|null Payload.
	 */
	private function payload( string $html ) {
		if ( ! preg_match( '#^<script type="application/ld\+json">(.*)</script>$#s', $html, $match ) ) {
			return null;
		}
		return json_decode( $match[1], true );
	}

	/**
	 * Registers three products and returns them.
	 *
	 * @return WC_Product[]
	 */
	private function products(): array {
		global $wp_filters;
		gslider_wc_stub_reset();
		$wp_filters = array();
		return array(
			gslider_wc_stub_add_product( array( 'slug' => 'hoodie' ) ),
			gslider_wc_stub_add_product( array( 'slug' => 'beanie' ) ),
			gslider_wc_stub_add_product( array( 'slug' => 'belt' ) ),
		);
	}

	/**
	 * Runs every test.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		$this->test_off_unless_switched_on();
		$this->test_item_list_of_urls();
		$this->test_products_without_url_are_skipped();
		$this->test_filter_changes_or_removes_payload();
		$this->test_script_closing_text_is_escaped();
		fwrite( STDOUT, "\nAll ProductSchemaBuilder tests passed.\n" );
	}

	/**
	 * Test 1: off unless switched on.
	 *
	 * @return void
	 */
	public function test_off_unless_switched_on(): void {
		$products = $this->products();

		$this->assert_same( false, ProductSchemaBuilder::is_enabled( array() ), 'A missing switch means off' );
		$this->assert_same( '', ProductSchemaBuilder::build( $products, array() ), 'Nothing is printed by default' );
		$this->assert_same( '', ProductSchemaBuilder::build( $products, array( 'enableSchemaMarkup' => false ) ), 'Nothing is printed when switched off' );
		$this->assert_same( false, ProductSchemaBuilder::is_enabled( array( 'enableSchemaMarkup' => 'false' ) ), 'The string "false" means off' );
		$this->assert_same( true, ProductSchemaBuilder::is_enabled( array( 'enableSchemaMarkup' => 'true' ) ), 'The string "true" means on' );
		$this->assert_same( '', ProductSchemaBuilder::build( array(), array( 'enableSchemaMarkup' => true ) ), 'No products print nothing' );
	}

	/**
	 * Test 2: an ItemList of the product URLs in carousel order.
	 *
	 * @return void
	 */
	public function test_item_list_of_urls(): void {
		$products = $this->products();
		$data     = $this->payload( ProductSchemaBuilder::build( array( $products[2], $products[0], $products[1] ), array( 'enableSchemaMarkup' => true ) ) );

		$this->assert_same(
			array(
				'@context'        => 'https://schema.org',
				'@type'           => 'ItemList',
				'itemListElement' => array(
					array(
						'@type'    => 'ListItem',
						'position' => 1,
						'url'      => 'https://example.org/product/belt/',
					),
					array(
						'@type'    => 'ListItem',
						'position' => 2,
						'url'      => 'https://example.org/product/hoodie/',
					),
					array(
						'@type'    => 'ListItem',
						'position' => 3,
						'url'      => 'https://example.org/product/beanie/',
					),
				),
			),
			$data,
			'The ItemList lists each product URL with its position in carousel order, and nothing else'
		);
	}

	/**
	 * Test 3: products without a usable URL are skipped.
	 *
	 * @return void
	 */
	public function test_products_without_url_are_skipped(): void {
		$products = $this->products();
		$bad      = gslider_wc_stub_add_product( array( 'permalink' => 'javascript:alert(1)' ) );

		$data = $this->payload( ProductSchemaBuilder::build( array( $bad, $products[0], 'not a product' ), array( 'enableSchemaMarkup' => true ) ) );
		$this->assert_same( 1, count( $data['itemListElement'] ), 'A product with a script URL and a value that is not a product are skipped' );
		$this->assert_same( 1, $data['itemListElement'][0]['position'], 'Positions count only the listed products' );
		$this->assert_same( '', ProductSchemaBuilder::build( array( $bad ), array( 'enableSchemaMarkup' => true ) ), 'Nothing is printed when no product has a usable URL' );
	}

	/**
	 * Test 4: a filter can change the payload or remove it.
	 *
	 * @return void
	 */
	public function test_filter_changes_or_removes_payload(): void {
		$products = $this->products();

		add_filter(
			'gslider_product_carousel_schema_data',
			static function ( $data, $attributes, $listed ) {
				$data['name']     = 'Featured';
				$data['numberOf'] = count( $listed ) . '/' . ( $attributes['blockId'] ?? '' );
				return $data;
			},
			10,
			3
		);
		$data = $this->payload( ProductSchemaBuilder::build( $products, array( 'enableSchemaMarkup' => true, 'blockId' => 'b1' ) ) );
		$this->assert_same( array( 'Featured', '3/b1' ), array( $data['name'], $data['numberOf'] ), 'The filter receives the payload, the attributes and the products' );

		add_filter( 'gslider_product_carousel_schema_data', '__return_false', 20 );
		$this->assert_same( '', ProductSchemaBuilder::build( $products, array( 'enableSchemaMarkup' => true ) ), 'Returning false from the filter prints nothing' );
	}

	/**
	 * Test 5: text that could close the script tag is escaped.
	 *
	 * @return void
	 */
	public function test_script_closing_text_is_escaped(): void {
		$products = $this->products();
		add_filter(
			'gslider_product_carousel_schema_data',
			static function ( $data ) {
				$data['name'] = '</script><script>alert(1)</script>';
				return $data;
			}
		);
		$html = ProductSchemaBuilder::build( $products, array( 'enableSchemaMarkup' => true ) );
		$this->assert_same( 1, substr_count( $html, '</script>' ), 'Only the closing tag of the script itself is in the output' );
		$this->assert_same( '</script><script>alert(1)</script>', $this->payload( $html )['name'], 'The text survives as data' );
	}
}

( new ProductSchemaBuilderTest() )->run_all_tests();
