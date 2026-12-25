<?php
/**
 * Unit tests for GSlider\Query\ProductQueryCache.
 *
 * Verifies that:
 * 1. The second call with the same query reuses the kept IDs and runs no query.
 * 2. A catalog change (version moved on) makes the next call query again; the version moves once per request.
 * 3. Random order, the visitor's cart cross-sells and the filter skip the cache.
 * 4. Only product and variation posts, and product taxonomies, move the version on.
 * 5. Catalog hooks are registered.
 * 6. The key names the GSlider and WooCommerce versions.
 * 7. The key names the language of a multilingual plugin.
 *
 * @package GSlider\Tests\Query
 */

require_once dirname( __DIR__ ) . '/bootstrap.php';
require_once ABSPATH . 'includes/Interfaces/Registrable.php';
require_once ABSPATH . 'includes/Traits/SingletonTrait.php';
require_once ABSPATH . 'includes/Query/ProductQueryCache.php';

use GSlider\Query\ProductQueryCache;

if ( ! function_exists( 'wp_json_encode' ) ) {
	/**
	 * Stub for WordPress wp_json_encode().
	 *
	 * @param mixed $data Data.
	 * @return string|false
	 */
	function wp_json_encode( $data ) {
		return json_encode( $data );
	}
}

if ( ! function_exists( 'get_post_type' ) ) {
	/**
	 * Stub for WordPress get_post_type().
	 *
	 * @param int $id Post ID.
	 * @return string
	 */
	function get_post_type( $id ) {
		return $GLOBALS['gslider_test_post_types'][ (int) $id ] ?? 'post';
	}
}
if ( ! function_exists( 'is_object_in_taxonomy' ) ) {
	/**
	 * Stub for WordPress is_object_in_taxonomy().
	 *
	 * @param string $type     Object type.
	 * @param string $taxonomy Taxonomy.
	 * @return bool
	 */
	function is_object_in_taxonomy( $type, $taxonomy ) {
		return 'product' === $type && in_array( $taxonomy, array( 'product_cat', 'product_tag', 'product_brand', 'pa_color' ), true );
	}
}

/**
 * Test class for GSlider\Query\ProductQueryCache.
 */
class ProductQueryCacheTest {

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
		$GLOBALS['wp_transients'] = array();
		$runs                     = 0;
		$run                      = static function () use ( &$runs ) {
			++$runs;
			return array( 3, 1, 2 );
		};
		$options = array( 'source' => 'best_selling', 'orderby' => 'date' );
		$args    = array( 'post_type' => 'product', 'posts_per_page' => 3 );

		// 1.
		$this->assert_same( array( 3, 1, 2 ), ProductQueryCache::ids( $options, $args, $run ), 'The first call runs the query' );
		$this->assert_same( array( 3, 1, 2 ), ProductQueryCache::ids( $options, $args, $run ), 'The second call returns the same IDs' );
		$this->assert_same( 1, $runs, 'The second call runs no query' );
		ProductQueryCache::ids( $options, array_merge( $args, array( 'posts_per_page' => 4 ) ), $run );
		$this->assert_same( 2, $runs, 'Another query is kept on its own' );

		// 2.
		ProductQueryCache::reset_request();
		ProductQueryCache::flush();
		$first = get_option( ProductQueryCache::VERSION_OPTION );
		ProductQueryCache::flush();
		$this->assert_same( $first, get_option( ProductQueryCache::VERSION_OPTION ), 'The version moves on once per request' );
		ProductQueryCache::ids( $options, $args, $run );
		$this->assert_same( 3, $runs, 'After a catalog change the next call queries again' );

		// 3.
		ProductQueryCache::ids( array( 'orderby' => 'rand' ), $args, $run );
		ProductQueryCache::ids( array( 'orderby' => 'rand' ), $args, $run );
		$this->assert_same( 5, $runs, 'Random order is never cached' );
		ProductQueryCache::ids( array( 'cart_cross_sells' => array( 4 ) ), $args, $run );
		ProductQueryCache::ids( array( 'cart_cross_sells' => array( 4 ) ), $args, $run );
		$this->assert_same( 7, $runs, 'The visitor\'s cart cross-sells are never cached' );
		ProductQueryCache::ids( array( 'published' => array( 'range' => 'last_days' ) ), $args, $run );
		ProductQueryCache::ids( array( 'published' => array( 'range' => 'last_days' ) ), $args, $run );
		$this->assert_same( 9, $runs, 'The last days, which move with the clock, are never cached' );
		add_filter( 'gslider_product_carousel_query_cache', static function () { return false; } );
		ProductQueryCache::ids( $options, $args, $run );
		$this->assert_same( 10, $runs, 'The filter turns the cache off' );
		$GLOBALS['wp_filters']['gslider_product_carousel_query_cache'] = array();

		// 4.
		$GLOBALS['gslider_test_post_types'] = array( 10 => 'page', 11 => 'product', 12 => 'product_variation' );
		ProductQueryCache::reset_request();
		$before = get_option( ProductQueryCache::VERSION_OPTION );
		usleep( 2000 );
		ProductQueryCache::flush_for_post( 10 );
		$this->assert_same( $before, get_option( ProductQueryCache::VERSION_OPTION ), 'A page change keeps the cache' );
		ProductQueryCache::flush_for_post( 12 );
		$this->assert_same( true, $before !== get_option( ProductQueryCache::VERSION_OPTION ), 'A variation change drops it' );
		ProductQueryCache::reset_request();
		$before = get_option( ProductQueryCache::VERSION_OPTION );
		usleep( 2000 );
		ProductQueryCache::flush_for_term( 5, 5, 'category' );
		$this->assert_same( $before, get_option( ProductQueryCache::VERSION_OPTION ), 'A post category keeps the cache' );
		ProductQueryCache::flush_for_term( 5, 5, 'product_cat' );
		$this->assert_same( true, $before !== get_option( ProductQueryCache::VERSION_OPTION ), 'A product category change drops it' );

		// 5.
		$GLOBALS['wp_actions'] = array();
		ProductQueryCache::getInstance()->register();
		foreach ( array( 'woocommerce_update_product', 'woocommerce_product_set_stock', 'wc_after_products_starting_sales', 'wc_after_products_ending_sales', 'woocommerce_recorded_sales', 'wp_update_comment_count', 'set_object_terms' ) as $hook ) {
			$this->assert_same( true, ! empty( $GLOBALS['wp_actions'][ $hook ] ), "{$hook} drops the cache" );
		}

		// 6.
		$catalog = (string) get_option( ProductQueryCache::VERSION_OPTION, '0' );
		$wc      = defined( 'WC_VERSION' ) ? (string) WC_VERSION : '';
		$plain = ProductQueryCache::key( $args );
		$this->assert_same( false, ProductQueryCache::PREFIX . md5( wp_json_encode( $args ) . '|' . $catalog ) === $plain, 'A key from before the versions were in it is not read' );

		// 7.
		add_filter( 'wpml_current_language', static function () { return 'en'; } );
		$english = ProductQueryCache::key( $args );
		$GLOBALS['wp_filters']['wpml_current_language'] = array();
		add_filter( 'wpml_current_language', static function () { return 'fr'; } );
		$french = ProductQueryCache::key( $args );
		$GLOBALS['wp_filters']['wpml_current_language'] = array();
		$this->assert_same( false, $english === $french, 'Another language of a multilingual plugin reads its own cached result' );
		$this->assert_same( false, $plain === $english, 'and a site without one keeps its own key' );
		$this->assert_same( $plain, ProductQueryCache::key( $args ), 'The same request gets the same key' );

		fwrite( STDOUT, "\nAll ProductQueryCache tests passed.\n" );
	}
}

( new ProductQueryCacheTest() )->run_all_tests();
