<?php
/**
 * Unit tests for GSlider\Blocks\ProductCarousel\ProductRestQuery.
 *
 * Verifies that:
 * 1. The core REST route of products gets `author` and `author_exclude`, unless it has them, and `downloadable` and `virtual`.
 * 2. They narrow the query to, or away from, the products of the users given, and do nothing when products support authors.
 * 3. The number of reviews order breaks ties by product ID, as on the page.
 *
 * @package GSlider\Tests\Blocks\ProductCarousel
 */

if ( ! function_exists( 'post_type_supports' ) ) {
	/**
	 * Stub for WordPress post_type_supports(), controlled by a test global.
	 *
	 * @param string $post_type Post type.
	 * @param string $feature   Feature.
	 * @return bool
	 */
	function post_type_supports( $post_type, $feature ) {
		return ! empty( $GLOBALS['gslider_test_supports'][ $post_type ][ $feature ] );
	}
}
if ( ! function_exists( 'absint' ) ) {
	/**
	 * Stub for WordPress absint().
	 *
	 * @param mixed $maybeint Value.
	 * @return int
	 */
	function absint( $maybeint ) {
		return abs( (int) $maybeint );
	}
}
if ( ! function_exists( 'wp_parse_id_list' ) ) {
	/**
	 * Stub for WordPress wp_parse_id_list().
	 *
	 * @param array|string $input_list IDs.
	 * @return int[]
	 */
	function wp_parse_id_list( $input_list ) {
		if ( ! is_array( $input_list ) ) {
			$input_list = preg_split( '/[\s,]+/', (string) $input_list, -1, PREG_SPLIT_NO_EMPTY );
		}
		return array_values( array_unique( array_map( 'absint', $input_list ) ) );
	}
}

require_once dirname( __DIR__, 2 ) . '/bootstrap.php';
require_once ABSPATH . 'includes/Interfaces/Registrable.php';
require_once ABSPATH . 'includes/Traits/SingletonTrait.php';
require_once ABSPATH . 'includes/Utils/Helper.php';
require_once ABSPATH . 'includes/Query/PostQueryBuilder.php';
require_once ABSPATH . 'includes/Query/ProductQueryBuilder.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/ProductRestQuery.php';

use GSlider\Blocks\ProductCarousel\ProductRestQuery;

/**
 * Test class for GSlider\Blocks\ProductCarousel\ProductRestQuery.
 */
class ProductRestQueryTest {

	/**
	 * Assert two values are the same.
	 *
	 * @param mixed  $expected Expected.
	 * @param mixed  $actual   Actual.
	 * @param string $message  Message.
	 * @return void
	 */
	private function assert_same( $expected, $actual, string $message ): void {
		if ( $expected !== $actual ) {
			fwrite( STDERR, "FAIL: {$message}\nExpected: " . var_export( $expected, true ) . "\nActual: " . var_export( $actual, true ) . "\n" );
			exit( 1 );
		}
		fwrite( STDOUT, "OK: {$message}\n" );
	}

	/**
	 * A REST request with the given parameters.
	 *
	 * @param array $params Parameters.
	 * @return object
	 */
	private function request( array $params ) {
		return new class( $params ) {
			/**
			 * Parameters.
			 *
			 * @var array
			 */
			private $params;

			/**
			 * Constructor.
			 *
			 * @param array $params Parameters.
			 */
			public function __construct( array $params ) {
				$this->params = $params;
			}

			/**
			 * A parameter.
			 *
			 * @param string $key Key.
			 * @return mixed
			 */
			public function get_param( $key ) {
				return $this->params[ $key ] ?? null;
			}
		};
	}

	/**
	 * Runs every test.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		$this->test_params();
		$this->test_query();
		$this->test_reviews_order();
		fwrite( STDOUT, "\nAll ProductRestQuery tests passed.\n" );
	}

	/**
	 * Test 1: the parameters.
	 *
	 * @return void
	 */
	public function test_params(): void {
		$filter = ProductRestQuery::getInstance();
		$params = $filter->add_params( array( 'per_page' => array() ) );
		$this->assert_same( array( 'array', 'integer' ), array( $params['author']['type'], $params['author']['items']['type'] ), 'The route gets an author list' );
		$this->assert_same( array(), $params['author_exclude']['default'], 'and an author exclusion list, empty by default' );
		$this->assert_same( array( 'only', 'exclude' ), $params['downloadable']['enum'], 'The route gets a downloadable filter' );
		$this->assert_same( array( 'only', 'exclude' ), $params['virtual']['enum'], 'and a virtual filter' );

		$own = array( 'author' => array( 'type' => 'array', 'mine' => true ) );
		$kept = $filter->add_params( $own );
		$this->assert_same( array( $own['author'], false, true ), array( $kept['author'], isset( $kept['author_exclude'] ), isset( $kept['downloadable'] ) ), 'A route that has an author filter keeps its own, and still gets the downloadable filter' );
	}

	/**
	 * Test 2: the query.
	 *
	 * @return void
	 */
	public function test_query(): void {
		$filter = ProductRestQuery::getInstance();
		$base   = array( 'post_type' => 'product' );

		$this->assert_same( $base, $filter->apply_params( $base, $this->request( array() ) ), 'No author leaves the query as it was' );
		$this->assert_same( array( 2, 5 ), $filter->apply_params( $base, $this->request( array( 'author' => array( '2', 5, 0 ) ) ) )['author__in'], 'Authors narrow the query to their products' );
		$this->assert_same( array( 1 ), $filter->apply_params( $base, $this->request( array( 'author_exclude' => array( 1 ) ) ) )['author__not_in'], 'Excluded authors leave theirs out' );

		$flags = $filter->apply_params( $base, $this->request( array( 'downloadable' => 'only', 'virtual' => 'exclude' ) ) )['meta_query'];
		$this->assert_same( array( '_downloadable', 'OR' ), array( $flags[0]['key'], $flags[1]['relation'] ), 'Downloadable and virtual read the product\'s own settings, as the page does' );

		$GLOBALS['gslider_test_supports']['product']['author'] = true;
		$this->assert_same( $base, $filter->apply_params( $base, $this->request( array( 'author' => array( 2 ) ) ) ), 'With author support WordPress handles it' );
		unset( $GLOBALS['gslider_test_supports'] );
	}

	/**
	 * Test 3: the number of reviews order.
	 *
	 * @return void
	 */
	public function test_reviews_order(): void {
		$filter = ProductRestQuery::getInstance();
		$this->assert_same( array( 'comment_count' => 'ASC', 'ID' => 'ASC' ), $filter->apply_reviews_order( array( 'orderby' => 'comment_count', 'order' => 'ASC' ) )['orderby'], 'Ties of the reviews order go by product ID' );
		$this->assert_same( array( 'orderby' => 'date' ), $filter->apply_reviews_order( array( 'orderby' => 'date' ) ), 'Other orders are left alone' );
	}
}

( new ProductRestQueryTest() )->run_all_tests();
