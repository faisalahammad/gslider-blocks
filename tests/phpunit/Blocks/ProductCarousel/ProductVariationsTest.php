<?php
/**
 * Unit tests for GSlider\Blocks\ProductCarousel\ProductVariations.
 *
 * Verifies that:
 * 1. A buyable variable product with one or two attributes gets a hidden chooser with labelled button groups.
 * 2. The variation data carries IDs, attributes, whether each can be bought, the price and the card-size image.
 * 3. Many values use a labelled select; more than two attributes, too many variations or products that cannot be bought get no chooser.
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
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductVariations.php';

use GSlider\Blocks\ProductCarousel\ProductVariations;

/**
 * Test class for GSlider\Blocks\ProductCarousel\ProductVariations.
 */
class ProductVariationsTest {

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
	 * A variable product with variations.
	 *
	 * @param array $attributes Attributes => values.
	 * @param array $variations Available variations.
	 * @param array $props      Extra product data.
	 * @return WC_Product
	 */
	private function variable( array $attributes, array $variations, array $props = array() ) {
		return gslider_wc_stub_add_product(
			array_merge(
				array(
					'name'          => 'Hoodie',
					'regular_price' => '45',
					'children'      => array_column( $variations, 'variation_id' ),
					'meta'          => array(
						'_gslider_stub_variation_attributes'  => $attributes,
						'_gslider_stub_available_variations' => $variations,
					),
				),
				$props
			),
			'variable'
		);
	}

	/**
	 * Runs every test.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		gslider_wc_stub_reset();
		$GLOBALS['attachment_image_src_mock'] = array( 81 => array( 'https://example.org/red-300.jpg', 300, 300, true ) );

		$variations = array(
			array( 'variation_id' => 11, 'attributes' => array( 'attribute_color' => 'Red', 'attribute_size' => 'S' ), 'is_in_stock' => true, 'is_purchasable' => true, 'price_html' => '<span>42</span>', 'image_id' => 81 ),
			array( 'variation_id' => 12, 'attributes' => array( 'attribute_color' => 'Blue', 'attribute_size' => '' ), 'is_in_stock' => false, 'is_purchasable' => true, 'price_html' => '<span>45</span>', 'image_id' => 0 ),
		);
		$product    = $this->variable( array( 'Color' => array( 'Red', 'Blue' ), 'Size' => array( 'S', 'M' ) ), $variations );

		$this->assert_true( ProductVariations::applies( $product ), 'A buyable variable product with two attributes gets a chooser' );
		$html = ProductVariations::render( $product, 'woocommerce_thumbnail' );
		$this->assert_contains( '<div class="gslider-product-carousel-variations" hidden data-variations="', $html, 'The chooser is hidden until the script shows it' );
		$this->assert_contains( 'role="group" aria-labelledby="gslider-variation-' . $product->get_id() . '-1-attribute_color" data-attribute="attribute_color"><span class="gslider-product-carousel-variation-label" id="gslider-variation-' . $product->get_id() . '-1-attribute_color">Color</span>', $html, 'Each attribute is a group named by its label' );
		$this->assert_contains( '<button type="button" class="gslider-product-carousel-swatch" data-value="Red" aria-pressed="false">Red</button>', $html, 'Values are buttons with their text, not colour alone' );

		preg_match( '/data-variations="([^"]*)"/', $html, $m );
		$data = json_decode( html_entity_decode( $m[1] ?? '', ENT_QUOTES ), true );
		$this->assert_true( 11 === $data[0]['id'] && 'Red' === $data[0]['attributes']['attribute_color'] && true === $data[0]['buyable'], 'The data carries the ID, attributes and buyable state' );
		$this->assert_true( 'https://example.org/red-300.jpg' === $data[0]['image']['src'] && '' !== $data[0]['image']['srcset'], 'The data carries the card-size image' );
		$this->assert_true( false === $data[1]['buyable'] && null === $data[1]['image'], 'An out-of-stock variation is not buyable' );

		$many = $this->variable( array( 'Size' => array( 'XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL' ) ), array( array( 'variation_id' => 21, 'attributes' => array( 'attribute_size' => '' ), 'is_in_stock' => true, 'is_purchasable' => true ) ) );
		$html = ProductVariations::render( $many );
		$this->assert_contains( '<label for="gslider-variation-' . $many->get_id() . '-2-attribute_size">Size</label> <select id="gslider-variation-' . $many->get_id() . '-2-attribute_size" class="gslider-product-carousel-variation-select"><option value="">Choose an option</option><option value="XS">XS</option>', $html, 'Many values use a labelled select' );

		$three = $this->variable( array( 'A' => array( '1' ), 'B' => array( '2' ), 'C' => array( '3' ) ), array( array( 'variation_id' => 31, 'attributes' => array(), 'is_in_stock' => true, 'is_purchasable' => true ) ) );
		$this->assert_true( ! ProductVariations::applies( $three ) && '' === ProductVariations::render( $three ), 'Three attributes keep "Select options"' );

		$lots = $this->variable( array( 'Size' => array( 'S' ) ), array_map( static function ( $i ) { return array( 'variation_id' => 100 + $i, 'attributes' => array( 'attribute_size' => 'S' ), 'is_in_stock' => true, 'is_purchasable' => true ); }, range( 1, 31 ) ) );
		$this->assert_true( ! ProductVariations::applies( $lots ), 'More than 30 variations keep "Select options"' );

		$no_price = $this->variable( array( 'Size' => array( 'S' ) ), array( array( 'variation_id' => 41, 'attributes' => array(), 'is_in_stock' => true, 'is_purchasable' => true ) ), array( 'regular_price' => '' ) );
		$this->assert_true( ! ProductVariations::applies( $no_price ), 'A product that cannot be bought gets no chooser' );

		$simple = gslider_wc_stub_add_product( array( 'regular_price' => '5' ) );
		$this->assert_true( ! ProductVariations::applies( $simple ), 'A simple product gets no chooser' );
	}
}

( new ProductVariationsTest() )->run_all_tests();
