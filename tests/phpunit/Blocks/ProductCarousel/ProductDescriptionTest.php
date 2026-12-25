<?php
/**
 * Unit tests for GSlider\Blocks\ProductCarousel\ProductDescription.
 *
 * Verifies that:
 * 1. The short description is used, falling back to the full one; the full source reads the full one.
 * 2. Tags, script content and shortcodes are removed, entities are decoded, and whitespace is collapsed.
 * 3. A word limit keeps whole words and adds an ellipsis only when text was cut.
 * 4. A character limit cuts at a word boundary, never inside an entity or a multibyte letter.
 *
 * @package GSlider\Tests\Blocks\ProductCarousel
 */

require_once dirname( __DIR__, 2 ) . '/stubs/woocommerce.php';
require_once dirname( __DIR__, 2 ) . '/bootstrap.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductDescription.php';

use GSlider\Blocks\ProductCarousel\ProductDescription;

/**
 * Test class for GSlider\Blocks\ProductCarousel\ProductDescription.
 */
class ProductDescriptionTest {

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
	 * Runs every test.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		$this->test_sources();
		$this->test_plain_text();
		$this->test_words();
		$this->test_characters();
	}

	/**
	 * Test 1: sources.
	 *
	 * @return void
	 */
	public function test_sources(): void {
		gslider_wc_stub_reset();
		$both  = gslider_wc_stub_add_product(
			array(
				'short_description' => 'Short text.',
				'description'       => 'Long text.',
			)
		);
		$long  = gslider_wc_stub_add_product( array( 'description' => 'Only long.' ) );
		$empty = gslider_wc_stub_add_product();

		$this->assert_same( 'Short text.', ProductDescription::text( $both ), 'The short description comes first' );
		$this->assert_same( 'Long text.', ProductDescription::text( $both, 'full' ), 'The full source reads the full description' );
		$this->assert_same( 'Only long.', ProductDescription::text( $long ), 'Without a short description, the full one is used' );
		$this->assert_same( '', ProductDescription::text( $empty ), 'No description, no text' );
	}

	/**
	 * Test 2: plain text.
	 *
	 * @return void
	 */
	public function test_plain_text(): void {
		gslider_wc_stub_reset();
		$product = gslider_wc_stub_add_product( array( 'short_description' => "<p>Soft &amp; warm</p><p>cotton.</p>\n<script>alert(1)</script>[gallery ids=\"1\"]  Fits&nbsp;all." ) );
		$this->assert_same( 'Soft & warm cotton. Fits all.', ProductDescription::text( $product ), 'Tags, scripts and shortcodes go; entities are decoded; paragraphs and no-break spaces become one space' );
	}

	/**
	 * Test 3: word limit.
	 *
	 * @return void
	 */
	public function test_words(): void {
		$text = 'One two three, four five.';
		$this->assert_same( $text, ProductDescription::cut( $text, 'words', 5 ), 'Text within the limit is kept as it is, without an ellipsis' );
		$this->assert_same( 'One two three…', ProductDescription::cut( $text, 'words', 3 ), 'Three words, the trailing comma dropped, with an ellipsis' );
		$this->assert_same( 'One…', ProductDescription::cut( $text, 'words', 0 ), 'A limit below one keeps one word' );
		$this->assert_same( $text, ProductDescription::cut( $text, 'lines', 1 ), 'Lines are left to the styles' );
	}

	/**
	 * Test 4: character limit.
	 *
	 * @return void
	 */
	public function test_characters(): void {
		$text = 'Soft & warm cotton hoodie';
		$this->assert_same( 'Soft & warm…', ProductDescription::cut( $text, 'characters', 14 ), 'A cut inside "cotton" goes back to the last whole word' );
		$this->assert_same( 'Soft & warm…', ProductDescription::cut( $text, 'characters', 11 ), 'A cut right after a word keeps that word' );
		$this->assert_same( 'Soft &…', ProductDescription::cut( $text, 'characters', 6 ), 'The "&" is one whole character, never a broken entity' );
		$this->assert_same( 'Supercalifr…', ProductDescription::cut( 'Supercalifragilistic', 'characters', 11 ), 'One long word is cut at the limit' );
		$this->assert_same( $text, ProductDescription::cut( $text, 'characters', 25 ), 'Text within the limit keeps no ellipsis' );
		$this->assert_same( 'নরম সুতির…', ProductDescription::cut( 'নরম সুতির হুডি', 'characters', 11 ), 'Bengali text is cut by letters at a word boundary, with no broken bytes' );
		$this->assert_same( 'Size…', ProductDescription::cut( 'Size— small', 'words', 1 ), 'A trailing dash is dropped before the ellipsis' );
	}
}

( new ProductDescriptionTest() )->run_all_tests();
