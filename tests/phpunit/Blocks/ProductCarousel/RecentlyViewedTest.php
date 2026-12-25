<?php
/**
 * Unit tests for GSlider\Blocks\ProductCarousel\RecentlyViewed.
 *
 * Verifies that:
 * 1. The product page script remembers the product only once a carousel with this source has shown, and only on product pages; it sets no cookie.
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
require_once ABSPATH . 'includes/Blocks/ProductCarousel/RecentlyViewed.php';

use GSlider\Blocks\ProductCarousel\RecentlyViewed;

/**
 * Test class for GSlider\Blocks\ProductCarousel\RecentlyViewed.
 */
class RecentlyViewedTest {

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
	 * Runs every test.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		gslider_wc_stub_reset();
		$this->test_remember_script();
		fwrite( STDOUT, "\nAll RecentlyViewed tests passed.\n" );
	}





	/**
	 * Test 1: the product page script.
	 *
	 * @return void
	 */
	public function test_remember_script(): void {
		$route = RecentlyViewed::getInstance();
		delete_option( RecentlyViewed::IN_USE_OPTION );
		$GLOBALS['gslider_test_is_product'] = true;

		ob_start();
		$route->print_remember_script();
		$this->assert_true( '' === ob_get_clean(), 'Nothing is remembered before a carousel with this source has shown' );

		RecentlyViewed::mark_in_use();
		$this->assert_true( 1 === get_option( RecentlyViewed::IN_USE_OPTION ), 'Showing the source turns remembering on' );
		ob_start();
		$route->print_remember_script();
		$out = (string) ob_get_clean();
		$this->assert_true( false !== strpos( $out, '"gslider_recently_viewed"' ) && false !== strpos( $out, 'id=42' ) && false !== strpos( $out, 'slice(0,30)' ), 'A product page puts its product first in local storage, keeping 30' );
		$this->assert_true( false === stripos( $out, 'cookie' ), 'No cookie is set' );

		$GLOBALS['gslider_test_is_product'] = false;
		ob_start();
		$route->print_remember_script();
		$this->assert_true( '' === ob_get_clean(), 'Other pages remember nothing' );
	}
}

( new RecentlyViewedTest() )->run_all_tests();
