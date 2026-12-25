<?php
/**
 * Unit tests for GSlider\Blocks\ProductCarousel\ProductVariationCards.
 *
 * Verifies that:
 * 1. The mode is off unless a known mode is chosen, and applies to category, tag, brand, taxonomy, picked and on-sale sources only.
 * 2. A variable product shows as its variations, or as itself and its variations; other products stay one card.
 * 3. Disabled variations and variations without a price never show; sold-out ones stay out when the block or the store hides them; the on-sale source shows only variations on sale.
 * 4. The cap counts cards, and a variable product without a variation to show keeps its own card.
 * 5. A variation with three attributes gets them after its name; one named by WooCommerce keeps its name.
 *
 * @package GSlider\Tests\Blocks\ProductCarousel
 */

require_once dirname( __DIR__, 2 ) . '/stubs/wp-kses-escaping.php';
require_once dirname( __DIR__, 2 ) . '/stubs/woocommerce.php';
require_once dirname( __DIR__, 2 ) . '/bootstrap.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductVariationCards.php';

use GSlider\Blocks\ProductCarousel\ProductVariationCards;

if ( ! function_exists( 'wc_get_formatted_variation' ) ) {
	/**
	 * Stub for wc_get_formatted_variation(): the values, comma separated.
	 *
	 * @param WC_Product $variation Variation.
	 * @return string
	 */
	function wc_get_formatted_variation( $variation ) {
		return implode( ', ', array_values( $variation->get_variation_attributes() ) );
	}
}

/**
 * Test class for GSlider\Blocks\ProductCarousel\ProductVariationCards.
 */
class ProductVariationCardsTest {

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
	 * Names of the cards.
	 *
	 * @param array $cards Products.
	 * @return string
	 */
	private function names( array $cards ): string {
		return implode( ',', array_map( static function ( $card ) { return $card->get_name(); }, $cards ) );
	}

	/**
	 * A variable product with variations.
	 *
	 * @param array $variations Variation data.
	 * @return WC_Product
	 */
	private function variable( array $variations ): WC_Product {
		$ids    = array();
		$parent = gslider_wc_stub_add_product( array( 'name' => 'Tee', 'regular_price' => '10' ), 'variable' );
		foreach ( $variations as $data ) {
			$ids[] = gslider_wc_stub_add_product( array_merge( array( 'parent_id' => $parent->get_id(), 'regular_price' => '10', 'status' => 'publish' ), $data ), 'variation' )->get_id();
		}
		return gslider_wc_stub_add_product( array( 'id' => $parent->get_id(), 'name' => 'Tee', 'regular_price' => '10', 'children' => $ids ), 'variable' );
	}

	/**
	 * Runs every test.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		gslider_wc_stub_reset();
		delete_option( 'woocommerce_hide_out_of_stock_items' );

		// 1.
		$this->assert_true( 'off' === ProductVariationCards::mode( array() ) && 'off' === ProductVariationCards::mode( array( 'variationCards' => 'all' ) ), 'Off unless a known mode is chosen' );
		$this->assert_true( 'both' === ProductVariationCards::mode( array( 'variationCards' => 'both' ) ), 'A known mode is kept' );
		$this->assert_true( ProductVariationCards::applies( 'variations', 'category' ) && ProductVariationCards::applies( 'both', 'on_sale' ) && ProductVariationCards::applies( 'variations', 'picked' ), 'It applies to category, on sale and picked sources' );
		$this->assert_true( ! ProductVariationCards::applies( 'variations', 'best_selling' ) && ! ProductVariationCards::applies( 'off', 'category' ), 'Not to ranked sources, and not when off' );

		// 2.
		$tee    = $this->variable( array( array( 'name' => 'Tee - Red' ), array( 'name' => 'Tee - Blue' ) ) );
		$mug    = gslider_wc_stub_add_product( array( 'name' => 'Mug', 'regular_price' => '5' ) );
		$this->assert_true( 'Mug,Tee - Red,Tee - Blue' === $this->names( ProductVariationCards::expand( array( $mug, $tee ), 'variations', 'category', false, 10 ) ), 'A variable product shows as its variations; a simple product stays' );
		$this->assert_true( 'Tee,Tee - Red,Tee - Blue' === $this->names( ProductVariationCards::expand( array( $tee ), 'both', 'category', false, 10 ) ), 'Or as itself, then its variations' );

		// 3.
		$mixed = $this->variable(
			array(
				array( 'name' => 'Tee - S' ),
				array( 'name' => 'Tee - M', 'status' => 'private' ),
				array( 'name' => 'Tee - L', 'regular_price' => '' ),
				array( 'name' => 'Tee - XL', 'stock_status' => 'outofstock' ),
				array( 'name' => 'Tee - XXL', 'sale_price' => '8' ),
			)
		);
		$this->assert_true( 'Tee - S,Tee - XL,Tee - XXL' === $this->names( ProductVariationCards::expand( array( $mixed ), 'variations', 'category', false, 10 ) ), 'Disabled variations and variations without a price never show' );
		$this->assert_true( 'Tee - S,Tee - XXL' === $this->names( ProductVariationCards::expand( array( $mixed ), 'variations', 'category', true, 10 ) ), 'Sold-out variations stay out when the block hides them' );
		update_option( 'woocommerce_hide_out_of_stock_items', 'yes' );
		$this->assert_true( 'Tee - S,Tee - XXL' === $this->names( ProductVariationCards::expand( array( $mixed ), 'variations', 'category', false, 10 ) ), 'And when the store hides them' );
		delete_option( 'woocommerce_hide_out_of_stock_items' );
		$this->assert_true( 'Tee - XXL' === $this->names( ProductVariationCards::expand( array( $mixed ), 'variations', 'on_sale', false, 10 ) ), 'The on-sale source shows only variations on sale' );

		// 4.
		$this->assert_true( 'Mug,Tee - Red' === $this->names( ProductVariationCards::expand( array( $mug, $tee ), 'variations', 'category', false, 2 ) ), 'The cap counts cards' );
		$empty = $this->variable( array( array( 'name' => 'Tee - Off', 'status' => 'private' ) ) );
		$this->assert_true( 'Tee' === $this->names( ProductVariationCards::expand( array( $empty ), 'variations', 'category', false, 10 ) ), 'A variable product with no variation to show keeps its card' );

		// 5.
		$three = gslider_wc_stub_add_product( array( 'name' => 'Suit', 'meta' => array( '_gslider_stub_attributes' => array( 'attribute_size' => 'M', 'attribute_fit' => 'Slim', 'attribute_color' => 'Navy' ) ) ), 'variation' );
		$this->assert_true( 'Suit – M, Slim, Navy' === ProductVariationCards::name( $three ), 'A variation named only by its product gets its attributes' );
		$named = gslider_wc_stub_add_product( array( 'name' => 'Tee - Red' ), 'variation' );
		$this->assert_true( 'Tee - Red' === ProductVariationCards::name( $named ), 'A variation WooCommerce named keeps its name' );

		fwrite( STDOUT, "\nAll ProductVariationCards tests passed.\n" );
	}
}

( new ProductVariationCardsTest() )->run_all_tests();
