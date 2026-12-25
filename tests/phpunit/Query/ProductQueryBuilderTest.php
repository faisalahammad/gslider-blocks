<?php
/**
 * Unit tests for GSlider\Query\ProductQueryBuilder.
 *
 * Verifies that:
 * 1. Missing and invalid attributes fall back to the defaults; the count is kept between 1 and 30 and the offset between 0 and 100.
 * 2. Every source keeps WooCommerce's catalog visibility rule, so catalog-hidden products never appear.
 * 3. Out-of-stock products follow the store setting, and the block toggle hides them as well.
 * 4. Latest, featured, on-sale, category and tag sources build the WooCommerce query for each.
 * 5. An empty on-sale, category, tag or hand-picked list matches no product, never every product.
 * 6. Hand-picked products keep their order, ignore the count and offset, and reject bad IDs.
 * 7. Without WooCommerce the query matches nothing.
 * 8. Best selling and top rated use WooCommerce's catalog orders, narrowed by the
 *    chosen categories and tags, and the order applies to this query only.
 * 9. The best-seller query asks for published products with sales, most sold first, as IDs, 1 to 100.
 * 10. Related products relate to the chosen product or the page's product, never include it,
 *     and fall back to the chosen source, or to nothing, without a visible product.
 * 11. Upsells and cross-sells keep the order set on the product; on the cart page,
 *     cross-sells come from the cart; empty lists match nothing.
 * 12. A product attribute with chosen terms narrows every source, matching any or all
 *     of them; an attribute without terms, or one the store does not have, does not filter.
 * 13. Brands and another public product taxonomy are sources and narrow every source;
 *     without brands, or for a taxonomy that is not public, nothing is offered or filtered.
 * 14. Products picked by SKU keep the order given; a variation's SKU gives its product,
 *     unknown and repeated SKUs give nothing more, and the offset does not apply.
 *
 * @package GSlider\Tests\Query
 */

require_once dirname( __DIR__ ) . '/stubs/woocommerce.php';

if ( ! function_exists( 'wp_date' ) ) {
	/**
	 * Stub for wp_date(): the site's timezone is UTC here.
	 *
	 * @param string   $format    Date format.
	 * @param int|null $timestamp Unix timestamp.
	 * @return string
	 */
	function wp_date( $format, $timestamp = null ) {
		return gmdate( $format, null === $timestamp ? time() : (int) $timestamp );
	}
}
require_once dirname( __DIR__ ) . '/bootstrap.php';

if ( ! class_exists( 'WP_Query' ) ) {
	/**
	 * WP_Query stub: keeps its arguments and runs `posts_clauses`, as WordPress does.
	 */
	class WP_Query {
		/**
		 * Query variables.
		 *
		 * @var array
		 */
		public $query_vars;

		/**
		 * Posts.
		 *
		 * @var array
		 */
		public $posts = array();

		/**
		 * Clauses after the filters.
		 *
		 * @var array
		 */
		public $clauses;

		/**
		 * Constructor.
		 *
		 * @param array $args Query arguments.
		 */
		public function __construct( $args ) {
			$this->query_vars = $args;
			$this->clauses    = apply_filters(
				'posts_clauses',
				array(
					'join'    => '',
					'orderby' => 'wp_posts.post_date DESC',
				),
				$this
			);
		}

		/**
		 * A query variable.
		 *
		 * @param string $key Key.
		 * @return mixed
		 */
		public function get( $key ) {
			return $this->query_vars[ $key ] ?? '';
		}
	}
}
if ( ! function_exists( 'get_term_by' ) ) {
	/**
	 * Stub for get_term_by(): the featured visibility term only.
	 *
	 * @param string $field    Field.
	 * @param string $value    Value.
	 * @param string $taxonomy Taxonomy.
	 * @return object|false
	 */
	function get_term_by( $field, $value, $taxonomy ) {
		return 'product_visibility' === $taxonomy && 'featured' === $value ? (object) array( 'term_taxonomy_id' => 77 ) : false;
	}
}
require_once ABSPATH . 'includes/Utils/Helper.php';
require_once ABSPATH . 'includes/Query/PostQueryBuilder.php';
require_once ABSPATH . 'includes/Query/ProductQueryBuilder.php';

use GSlider\Query\ProductQueryBuilder;

/**
 * Test class for GSlider\Query\ProductQueryBuilder.
 */
class ProductQueryBuilderTest {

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
	 * Whether the tax query has an OR group.
	 *
	 * @param array $args Query arguments.
	 * @return bool
	 */
	private function has_or_group( array $args ): bool {
		foreach ( $args['tax_query'] ?? array() as $clause ) {
			if ( is_array( $clause ) && 'OR' === ( $clause['relation'] ?? '' ) ) {
				return true;
			}
		}
		return false;
	}

	/**
	 * Builds the query arguments for block attributes.
	 *
	 * @param array $attributes Block attributes.
	 * @return array
	 */
	private function args( array $attributes ): array {
		return ProductQueryBuilder::build_query_args( ProductQueryBuilder::parse_query_options( $attributes ) );
	}

	/**
	 * Returns the terms of the product_visibility clauses that exclude products.
	 *
	 * @param array $args Query arguments.
	 * @return string[]
	 */
	private function excluded_visibility_terms( array $args ): array {
		$terms = array();
		foreach ( $args['tax_query'] ?? array() as $clause ) {
			if ( is_array( $clause ) && 'product_visibility' === ( $clause['taxonomy'] ?? '' ) && 'NOT IN' === ( $clause['operator'] ?? '' ) ) {
				$terms = array_merge( $terms, (array) $clause['terms'] );
			}
		}
		sort( $terms );
		return $terms;
	}

	/**
	 * Returns the first tax clause for a taxonomy that includes terms.
	 *
	 * @param array  $args     Query arguments.
	 * @param string $taxonomy Taxonomy.
	 * @return array|null
	 */
	private function included_clause( array $args, string $taxonomy ) {
		foreach ( $args['tax_query'] ?? array() as $clause ) {
			if ( is_array( $clause ) && $taxonomy === ( $clause['taxonomy'] ?? '' ) && 'IN' === ( $clause['operator'] ?? '' ) ) {
				return $clause;
			}
		}
		return null;
	}

	/**
	 * Clears products and options between tests.
	 *
	 * @return void
	 */
	private function reset(): void {
		global $wp_options;
		gslider_wc_stub_reset();
		$wp_options = array();
	}

	/**
	 * Runs every test.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		$this->test_defaults_and_bounds();
		$this->test_every_source_keeps_catalog_visibility();
		$this->test_out_of_stock_follows_store_and_toggle();
		$this->test_sources_build_woocommerce_queries();
		$this->test_empty_lists_match_nothing();
		$this->test_picked_products_keep_their_order();
		$this->test_without_woocommerce_matches_nothing();
		$this->test_best_selling_and_top_rated();
		$this->test_best_seller_query();
		$this->test_related_products();
		$this->test_upsells_and_cross_sells();
		$this->test_attribute_filter();
		$this->test_sale_filter();
		$this->test_keyword_and_dates();
		$this->test_price_range();
		$this->test_authors_and_custom_field();
		$this->test_more_orders();
		$this->test_product_types();
		$this->test_exclusions();
		$this->test_brand_and_other_taxonomies();
		$this->test_products_by_sku();
		fwrite( STDOUT, "\nAll ProductQueryBuilder tests passed.\n" );
	}

	/**
	 * Test 1: missing and invalid attributes fall back to the defaults; count and offset are bounded.
	 *
	 * @return void
	 */
	public function test_defaults_and_bounds(): void {
		$this->reset();

		$options = ProductQueryBuilder::parse_query_options( array() );
		$this->assert_same( 'latest', $options['source'], 'A missing source means latest products' );
		$this->assert_same( 6, $options['count'], 'A missing count means 6 products' );
		$this->assert_same( 0, $options['offset'], 'A missing offset means 0' );
		$this->assert_same( 'date', $options['orderby'], 'A missing order by means date' );
		$this->assert_same( 'DESC', $options['order'], 'A missing order means newest first' );
		$this->assert_same( false, $options['hide_out_of_stock'], 'Out-of-stock products are not hidden by the block by default' );

		$args = $this->args( array() );
		$this->assert_same( 'product', $args['post_type'], 'The query asks for products' );
		$this->assert_same( 'publish', $args['post_status'], 'Only published products are queried' );
		$this->assert_true( true === $args['no_found_rows'] && true === $args['ignore_sticky_posts'], 'The query skips counting rows and sticky posts' );

		$invalid = ProductQueryBuilder::parse_query_options(
			array(
				'productSource' => 'everything<script>',
				'orderBy'       => 'meta_value',
				'order'         => 'sideways',
			)
		);
		$this->assert_same( array( 'latest', 'date', 'DESC' ), array( $invalid['source'], $invalid['orderby'], $invalid['order'] ), 'Unknown source, order by and order fall back to the defaults' );

		$this->assert_same( 30, ProductQueryBuilder::parse_query_options( array( 'productsPerPage' => 500 ) )['count'], 'The count is capped at 30' );
		$this->assert_same( 1, ProductQueryBuilder::parse_query_options( array( 'productsPerPage' => -1 ) )['count'], 'A count of -1 cannot load every product' );
		$this->assert_same( 12, ProductQueryBuilder::parse_query_options( array( 'productsPerPage' => array( 'Desktop' => 12, 'Mobile' => 2 ) ) )['count'], 'A per-device count uses the desktop value' );
		$this->assert_same( 100, ProductQueryBuilder::parse_query_options( array( 'offset' => 999 ) )['offset'], 'The offset is capped at 100' );
		$this->assert_same( 0, ProductQueryBuilder::parse_query_options( array( 'offset' => -4 ) )['offset'], 'A negative offset becomes 0' );

		$args = $this->args(
			array(
				'productsPerPage' => 8,
				'offset'          => 3,
				'orderBy'         => 'title',
				'order'           => 'asc',
			)
		);
		$this->assert_same( array( 8, 3, 'title', 'ASC' ), array( $args['posts_per_page'], $args['offset'], $args['orderby'], $args['order'] ), 'Count, offset, order by and order reach the query' );
		$this->assert_same( 'rand', $this->args( array( 'orderBy' => 'rand' ) )['orderby'], 'Random order is kept' );
	}

	/**
	 * Test 2: every source keeps WooCommerce's catalog visibility rule.
	 *
	 * @return void
	 */
	public function test_every_source_keeps_catalog_visibility(): void {
		$this->reset();
		gslider_wc_stub_add_product(
			array(
				'regular_price' => '20',
				'sale_price'    => '10',
			)
		);

		$attributes = array(
			'latest'       => array(),
			'featured'     => array(),
			'on_sale'      => array(),
			'best_selling' => array(),
			'top_rated'    => array( 'productCategories' => array( 15 ) ),
			'related'      => array( 'relatedProduct' => 1001 ),
			'upsells'      => array( 'relatedProduct' => 1001 ),
			'cross_sells'  => array( 'relatedProduct' => 1001 ),
			'category'     => array( 'productCategories' => array( 15 ) ),
			'tag'          => array( 'productTags' => array( 9 ) ),
			'brand'        => array( 'productBrands' => array( 4 ) ),
			'taxonomy'     => array(
				'productTaxonomy'      => 'collection',
				'productTaxonomyTerms' => array( 4 ),
			),
			'picked'          => array( 'includeProducts' => '12,13' ),
			'sku'             => array( 'productSkus' => 'A-1' ),
			'recently_viewed' => array( 'relatedFallback' => 'latest' ),
			'in_cart'         => array( 'relatedFallback' => 'latest' ),
		);
		foreach ( ProductQueryBuilder::SOURCES as $source ) {
			$args = $this->args( array_merge( array( 'productSource' => $source ), $attributes[ $source ] ) );
			$this->assert_same( array( 'exclude-from-catalog' ), $this->excluded_visibility_terms( $args ), "The {$source} source excludes catalog-hidden products" );
		}

		// Any or all (#1078): the term filters form one OR group; visibility, stock and exclusions stay.
		$any = ProductQueryBuilder::match_any_filter(
			array(
				array( 'taxonomy' => 'product_brand', 'field' => 'term_id', 'terms' => array( 4 ), 'operator' => 'IN' ),
				array( 'taxonomy' => 'pa_color', 'field' => 'term_id', 'terms' => array( 7 ), 'operator' => 'IN' ),
				array( 'taxonomy' => 'product_tag', 'field' => 'term_id', 'terms' => array( 9 ), 'operator' => 'NOT IN' ),
				array( 'taxonomy' => 'product_visibility', 'field' => 'name', 'terms' => 'outofstock', 'operator' => 'NOT IN' ),
			)
		);
		$this->assert_same( 3, count( $any ), 'Rules stay apart from the OR group' );
		$this->assert_same( array( 'relation' => 'OR' ), array_slice( $any[2], 0, 1, true ), 'The filters match any' );
		$this->assert_same( array( 'product_brand', 'pa_color' ), array( $any[2][0]['taxonomy'], $any[2][1]['taxonomy'] ), 'Brand and attribute are in the group' );
		$this->assert_same( 'NOT IN', $any[0]['operator'], 'An exclusion still applies to all' );
		$single = array( array( 'taxonomy' => 'product_brand', 'field' => 'term_id', 'terms' => array( 4 ), 'operator' => 'IN' ) );
		$this->assert_same( $single, ProductQueryBuilder::match_any_filter( $single ), 'One filter is left as it is' );
		$all = $this->args( array( 'productSource' => 'brand', 'productBrands' => array( 4 ), 'productAttribute' => 'pa_color', 'productAttributeTerms' => array( 7 ) ) );
		$this->assert_same( false, $this->has_or_group( $all ), 'All is the default' );

		// Featured filter (#1121): with any source, combined with the others; not for featured or picks.
		$featured_terms = static function ( array $args, string $operator ): bool {
			foreach ( $args['tax_query'] ?? array() as $clause ) {
				if ( is_array( $clause ) && 'product_visibility' === ( $clause['taxonomy'] ?? '' ) && 'featured' === ( $clause['terms'] ?? '' ) && $operator === ( $clause['operator'] ?? '' ) ) {
					return true;
				}
			}
			return false;
		};
		$only = $this->args( array( 'productSource' => 'category', 'productCategories' => array( 15 ), 'featuredFilter' => 'only', 'hideOutOfStock' => true ) );
		$this->assert_same( true, $featured_terms( $only, 'IN' ), 'Featured only narrows a category' );
		$this->assert_same( true, $featured_terms( $this->args( array( 'productSource' => 'on_sale', 'featuredFilter' => 'exclude' ) ), 'NOT IN' ), 'Not featured narrows the sale products' );
		$this->assert_same( false, $featured_terms( $this->args( array( 'productSource' => 'picked', 'includeProducts' => '12', 'featuredFilter' => 'only' ) ), 'IN' ), 'Picks stay as picked' );
		$this->assert_same( false, $featured_terms( $this->args( array( 'productSource' => 'latest', 'featuredFilter' => 'sometimes' ) ), 'IN' ) || $featured_terms( $this->args( array( 'productSource' => 'latest', 'featuredFilter' => 'sometimes' ) ), 'NOT IN' ), 'An unknown value does not filter' );

		// Stock status and low stock (#1072): meta clauses on every source but picks.
		$stock = $this->args( array( 'productSource' => 'latest', 'stockStatuses' => array( 'onbackorder', 'bogus' ), 'lowStockOnly' => true ) );
		$this->assert_same( array( 'key' => '_stock_status', 'value' => array( 'onbackorder' ), 'compare' => 'IN' ), $stock['meta_query'][0] ?? null, 'Only the chosen, known stock statuses' );
		$this->assert_same( '_manage_stock', $stock['meta_query'][1][0]['key'] ?? '', 'Low stock needs managed stock' );
		$this->assert_same( 'BETWEEN', $stock['meta_query'][1][1]['compare'] ?? '', 'Low stock is between one and the store threshold' );
		$this->assert_same( 1, $stock['meta_query'][1][1]['value'][0] ?? 0, 'Above zero' );
		$this->assert_same( false, isset( $this->args( array( 'productSource' => 'picked', 'includeProducts' => '12', 'stockStatuses' => array( 'instock' ) ) )['meta_query'] ), 'Picks stay as picked' );
		$this->assert_same( false, isset( $this->args( array( 'productSource' => 'latest', 'stockStatuses' => array( 'sold' ) ) )['meta_query'] ), 'Unknown statuses do not filter' );

		// Only products with an image (#1120): a meta clause on the featured image, never for picks.
		$image = $this->args( array( 'productSource' => 'category', 'productCategories' => array( 15 ), 'onlyWithImage' => true ) );
		$this->assert_same( array( array( 'key' => '_thumbnail_id', 'value' => 0, 'compare' => '>', 'type' => 'NUMERIC' ) ), $image['meta_query'] ?? null, 'Only products with an image are queried' );
		$this->assert_same( false, isset( $this->args( array( 'productSource' => 'picked', 'includeProducts' => '12,13', 'onlyWithImage' => true ) )['meta_query'] ), 'Picked products stay as picked' );
		$this->assert_same( false, isset( $this->args( array( 'productSource' => 'latest' ) )['meta_query'] ), 'Off by default' );

		// Recently viewed: the browser fills it; the page renders the fallback source, or no product.
		$none = ProductQueryBuilder::resolve_product_source( ProductQueryBuilder::parse_query_options( array( 'productSource' => 'recently_viewed' ) ), 0 );
		$this->assert_same( true, 'recently_viewed' === $none['client_source'] && 'picked' === $none['source'] && array() === $none['include_products'], 'Recently viewed without a fallback renders no product' );
		$this->assert_same( array( 0 ), ProductQueryBuilder::build_query_args( $none )['post__in'] ?? null, 'Its query matches nothing' );
		$latest = ProductQueryBuilder::resolve_product_source( ProductQueryBuilder::parse_query_options( array( 'productSource' => 'recently_viewed', 'relatedFallback' => 'on_sale' ) ), 0 );
		$this->assert_same( 'on_sale', $latest['source'], 'Recently viewed renders its fallback source on the page' );
		$cart = ProductQueryBuilder::resolve_product_source( ProductQueryBuilder::parse_query_options( array( 'productSource' => 'in_cart' ) ), 0 );
		$this->assert_same( true, 'in_cart' === $cart['client_source'] && array( 0 ) === ( ProductQueryBuilder::build_query_args( $cart )['post__in'] ?? null ), 'In the cart renders no product on the server' );
	}

	/**
	 * Test 3: out-of-stock products follow the store setting, and the block toggle hides them as well.
	 *
	 * @return void
	 */
	public function test_out_of_stock_follows_store_and_toggle(): void {
		global $wp_options;
		$this->reset();

		$this->assert_same( array( 'exclude-from-catalog', 'outofstock' ), $this->excluded_visibility_terms( $this->args( array( 'hideOutOfStock' => true ) ) ), 'The block toggle hides out-of-stock products' );

		$wp_options['woocommerce_hide_out_of_stock_items'] = 'yes';
		$terms = $this->excluded_visibility_terms( $this->args( array() ) );
		$this->assert_same( array( 'exclude-from-catalog', 'outofstock' ), $terms, 'A store that hides out-of-stock items hides them in the block too' );
	}

	/**
	 * Test 4: latest, featured, on-sale, category and tag sources build the WooCommerce query for each.
	 *
	 * @return void
	 */
	public function test_sources_build_woocommerce_queries(): void {
		$this->reset();
		$sale  = gslider_wc_stub_add_product(
			array(
				'regular_price' => '45',
				'sale_price'    => '42',
			)
		);
		$other = gslider_wc_stub_add_product( array( 'regular_price' => '18' ) );

		$latest = $this->args( array( 'productSource' => 'latest' ) );
		$this->assert_true( ! isset( $latest['post__in'] ), 'Latest products are not limited to a list of IDs' );
		$this->assert_same( 'date', $latest['orderby'], 'Latest products are ordered by date' );

		$featured = $this->included_clause( $this->args( array( 'productSource' => 'featured' ) ), 'product_visibility' );
		$this->assert_same( 'featured', $featured['terms'] ?? null, 'Featured products come from the featured visibility term' );

		$on_sale = $this->args( array( 'productSource' => 'on_sale' ) );
		$this->assert_same( array( $sale->get_id() ), $on_sale['post__in'], 'On-sale products come from wc_get_product_ids_on_sale()' );
		$this->assert_true( ! in_array( $other->get_id(), $on_sale['post__in'], true ), 'A product without a sale is left out' );

		$category = $this->included_clause(
			$this->args(
				array(
					'productSource'     => 'category',
					'productCategories' => array( '15', 0, -3, 15, 'x', 22 ),
				)
			),
			'product_cat'
		);
		$this->assert_same( array( 15, 22 ), $category['terms'] ?? null, 'The category source keeps positive category IDs once' );

		$tag = $this->included_clause(
			$this->args(
				array(
					'productSource'     => 'tag',
					'productTags'       => array( 9 ),
					'productCategories' => array( 15 ),
				)
			),
			'product_tag'
		);
		$this->assert_same( array( 9 ), $tag['terms'] ?? null, 'The tag source filters by product tag' );
		$this->assert_true(
			null === $this->included_clause(
				$this->args(
					array(
						'productSource'     => 'tag',
						'productTags'       => array( 9 ),
						'productCategories' => array( 15 ),
					)
				),
				'product_cat'
			),
			'The tag source ignores the categories of the category source'
		);
	}

	/**
	 * Test 5: an empty on-sale, category, tag or hand-picked list matches no product.
	 *
	 * @return void
	 */
	public function test_empty_lists_match_nothing(): void {
		$this->reset();
		gslider_wc_stub_add_product( array( 'regular_price' => '18' ) );

		$this->assert_same( array( 0 ), $this->args( array( 'productSource' => 'on_sale' ) )['post__in'], 'No product on sale matches nothing' );
		$this->assert_same( array( 0 ), $this->args( array( 'productSource' => 'category' ) )['post__in'], 'The category source without a category matches nothing' );
		$this->assert_same( array( 0 ), $this->args( array( 'productSource' => 'tag' ) )['post__in'], 'The tag source without a tag matches nothing' );
		$this->assert_same( array( 0 ), $this->args( array( 'productSource' => 'picked' ) )['post__in'], 'No hand-picked product matches nothing' );
		$this->assert_same( array( 0 ), $this->args( array( 'productSource' => 'picked', 'includeProducts' => 'abc, -4, 0' ) )['post__in'], 'Only invalid hand-picked IDs match nothing' );
	}

	/**
	 * Test 6: hand-picked products keep their order, ignore the count and offset, and reject bad IDs.
	 *
	 * @return void
	 */
	public function test_picked_products_keep_their_order(): void {
		$this->reset();

		$args = $this->args(
			array(
				'productSource'   => 'picked',
				'includeProducts' => '42, 7, 42, abc, 19',
				'productsPerPage' => 1,
				'offset'          => 5,
				'orderBy'         => 'title',
			)
		);
		$this->assert_same( array( 42, 7, 19 ), $args['post__in'], 'Hand-picked IDs keep their order, once each, without bad values' );
		$this->assert_same( 'post__in', $args['orderby'], 'Hand-picked products are shown in the picked order' );
		$this->assert_same( 3, $args['posts_per_page'], 'Every hand-picked product is shown, whatever the count' );
		$this->assert_true( ! isset( $args['offset'] ) && ! isset( $args['order'] ), 'Offset and order do not apply to hand-picked products' );

		$ids  = implode( ',', range( 1, 40 ) );
		$args = $this->args(
			array(
				'productSource'   => 'picked',
				'includeProducts' => $ids,
			)
		);
		$this->assert_same( 30, count( $args['post__in'] ), 'At most 30 products can be hand-picked' );
		$this->assert_same( array( 5, 6 ), $this->args( array( 'productSource' => 'picked', 'includeProducts' => array( 5, '6' ) ) )['post__in'], 'Hand-picked IDs may also be an array' );
	}

	/**
	 * Test 7: without WooCommerce the query matches nothing.
	 *
	 * Runs in a child process without the WooCommerce stubs.
	 *
	 * @return void
	 */
	public function test_without_woocommerce_matches_nothing(): void {
		$root   = var_export( dirname( __DIR__, 3 ) . '/', true );
		$script = '<?php define( "ABSPATH", ' . $root . ' ); require ' . var_export( dirname( __DIR__ ) . '/bootstrap.php', true ) . '; require ABSPATH . "includes/Utils/Helper.php"; require ABSPATH . "includes/Query/PostQueryBuilder.php"; require ABSPATH . "includes/Query/ProductQueryBuilder.php";'
			. ' $a = GSlider\\Query\\ProductQueryBuilder::build_query_args( GSlider\\Query\\ProductQueryBuilder::parse_query_options( array() ) );'
			. ' echo json_encode( array( function_exists( "WC" ), $a["post__in"] ?? null, isset( $a["tax_query"] ) ) );';
		$file   = tempnam( sys_get_temp_dir(), 'gslider-pq' );
		file_put_contents( $file, $script );
		$output = shell_exec( escapeshellarg( PHP_BINARY ) . ' ' . escapeshellarg( $file ) );
		unlink( $file );

		$this->assert_same( '[false,[0],false]', trim( (string) $output ), 'Without WooCommerce the query matches no product' );
	}

	/**
	 * Test 8: best selling and top rated use WooCommerce's catalog orders.
	 *
	 * @return void
	 */
	public function test_best_selling_and_top_rated(): void {
		$this->reset();

		$best = $this->args(
			array(
				'productSource' => 'best_selling',
				'orderBy'       => 'title',
				'order'         => 'asc',
				'offset'        => 2,
			)
		);
		$this->assert_same( array( 'popularity', 'DESC' ), array( $best['orderby'], $best['order'] ), 'Best selling uses WooCommerce\'s popularity order, whatever the order setting' );
		$this->assert_same( 2, $best['offset'] ?? null, 'The offset applies' );
		$this->assert_same( false, isset( $best['post__in'] ), 'Every product can be listed' );
		$this->assert_same( null, $this->included_clause( $best, 'product_cat' ), 'No category limits it without a choice' );

		$rated = $this->args(
			array(
				'productSource'     => 'top_rated',
				'productCategories' => array( 15, 16 ),
				'productTags'       => array( 9 ),
			)
		);
		$this->assert_same( 'rating', $rated['orderby'], 'Top rated uses WooCommerce\'s rating order' );
		$this->assert_same( array( 15, 16 ), $this->included_clause( $rated, 'product_cat' )['terms'] ?? null, 'The chosen categories narrow the list' );
		$this->assert_same( array( 9 ), $this->included_clause( $rated, 'product_tag' )['terms'] ?? null, 'and so do the chosen tags' );
		$this->assert_same( array( 'exclude-from-catalog' ), $this->excluded_visibility_terms( $rated ), 'Catalog-hidden products stay out' );
	}

	/**
	 * Test 9: the best-seller query.
	 *
	 * @return void
	 */
	public function test_best_seller_query(): void {
		$args = ProductQueryBuilder::best_seller_query_args( 10 );
		$this->assert_same( 'product', $args['post_type'], 'Best sellers are products' );
		$this->assert_same( 'publish', $args['post_status'], 'Only published products count' );
		$this->assert_same( 'ids', $args['fields'], 'Only IDs are read' );
		$this->assert_same( 10, $args['posts_per_page'], 'The chosen number is asked' );
		$this->assert_same( 'total_sales', $args['meta_key'], 'Products are ranked by sales' );
		$this->assert_same( array( 'meta_value_num' => 'DESC', 'ID' => 'DESC' ), $args['orderby'], 'Most sold first, newest first on a tie' );
		$this->assert_same( '>', $args['meta_query'][0]['compare'], 'Products without sales are left out' );
		$this->assert_same( 1, ProductQueryBuilder::best_seller_query_args( 0 )['posts_per_page'], 'At least one product' );
		$this->assert_same( 100, ProductQueryBuilder::best_seller_query_args( 500 )['posts_per_page'], 'At most 100 products' );
	}

	/**
	 * Test 10: related products.
	 *
	 * @return void
	 */
	public function test_related_products(): void {
		$this->reset();
		$shirt  = gslider_wc_stub_add_product( array( 'category_ids' => array( 15 ) ) );
		$hoodie = gslider_wc_stub_add_product( array( 'category_ids' => array( 15 ) ) );
		$cap    = gslider_wc_stub_add_product( array( 'tag_ids' => array( 9 ) ) );
		$mug    = gslider_wc_stub_add_product( array( 'category_ids' => array( 20 ), 'tag_ids' => array( 9 ) ) );
		$hidden = gslider_wc_stub_add_product( array( 'category_ids' => array( 15 ), 'catalog_visibility' => 'hidden' ) );
		$page   = 77;

		$related = static function ( array $attributes, int $current ) {
			$options = ProductQueryBuilder::resolve_product_source( ProductQueryBuilder::parse_query_options( array_merge( array( 'productSource' => 'related' ), $attributes ) ), $current );
			return array( $options, ProductQueryBuilder::build_query_args( $options ) );
		};

		list( $options, $args ) = $related( array(), $shirt->get_id() );
		$this->assert_same( $shirt->get_id(), $options['related_product'], 'The product of the page is the one related to' );
		$this->assert_same( array( $hoodie->get_id() ), $args['post__in'], 'Products of the same category show, never the product itself' );

		list( $options, $args ) = $related( array( 'relatedProduct' => $cap->get_id() ), $shirt->get_id() );
		$this->assert_same( $cap->get_id(), $options['related_product'], 'A product chosen in the block wins over the page' );
		$this->assert_same( array( $mug->get_id() ), $args['post__in'], 'Products with the same tag show' );

		list( , $args ) = $related(
			array(
				'productsPerPage' => 1,
				'offset'          => 5,
			),
			$mug->get_id()
		);
		$this->assert_same( 1, count( $args['post__in'] ), 'No more related products than the count are asked' );
		$this->assert_same( false, isset( $args['offset'] ), 'The offset does not apply to related products' );

		add_filter(
			'woocommerce_related_products',
			$add_self = static function ( $ids, $product_id ) {
				return array_merge( array( (int) $product_id ), $ids );
			},
			10,
			2
		);
		list( , $args ) = $related( array(), $shirt->get_id() );
		remove_filter( 'woocommerce_related_products', $add_self, 10 );
		$this->assert_same( array( $hoodie->get_id() ), $args['post__in'], 'The product never shows in its own list, even when a filter adds it' );

		list( $options, $args ) = $related( array(), $page );
		$this->assert_same( array( 'related', 0, array( 0 ) ), array( $options['source'], $options['related_product'], $args['post__in'] ), 'On a page that is not a product, nothing shows by default' );

		list( $options ) = $related( array( 'relatedFallback' => 'best_selling' ), 0 );
		$this->assert_same( 'best_selling', $options['source'], 'The fallback source applies without a product' );

		list( $options ) = $related( array( 'relatedProduct' => $hidden->get_id(), 'relatedFallback' => 'latest' ), 0 );
		$this->assert_same( 'latest', $options['source'], 'A product hidden from the shop does not count' );

		list( $options ) = $related( array( 'relatedFallback' => 'picked' ), 0 );
		$this->assert_same( array( 'related', 'none' ), array( $options['source'], $options['related_fallback'] ), 'A fallback that needs a choice is not allowed' );

		$latest = ProductQueryBuilder::resolve_product_source( ProductQueryBuilder::parse_query_options( array( 'productSource' => 'latest' ) ), $shirt->get_id() );
		$this->assert_same( 'latest', $latest['source'], 'Other sources are left as they are' );
	}

	/**
	 * Test 11: upsells and cross-sells.
	 *
	 * @return void
	 */
	public function test_upsells_and_cross_sells(): void {
		$this->reset();
		$cap   = gslider_wc_stub_add_product();
		$mug   = gslider_wc_stub_add_product();
		$bag   = gslider_wc_stub_add_product();
		$shirt = gslider_wc_stub_add_product(
			array(
				'upsell_ids'     => array( $mug->get_id(), $cap->get_id() ),
				'cross_sell_ids' => array( $bag->get_id(), $cap->get_id() ),
			)
		);

		$list = static function ( array $attributes, int $current ) {
			$options = ProductQueryBuilder::resolve_product_source( ProductQueryBuilder::parse_query_options( $attributes ), $current );
			return array( $options, ProductQueryBuilder::build_query_args( $options ) );
		};

		list( , $args ) = $list(
			array(
				'productSource'   => 'upsells',
				'orderBy'         => 'title',
				'offset'          => 4,
				'productsPerPage' => 1,
			),
			$shirt->get_id()
		);
		$this->assert_same( array( $mug->get_id(), $cap->get_id() ), $args['post__in'], 'Upsells of the page\'s product, in the order set on it' );
		$this->assert_same( array( 'post__in', false, false, 1 ), array( $args['orderby'], isset( $args['order'] ), isset( $args['offset'] ), $args['posts_per_page'] ), 'Their order is kept, the offset does not apply and the count does' );

		list( , $args ) = $list( array( 'productSource' => 'cross_sells', 'relatedProduct' => $shirt->get_id() ), 0 );
		$this->assert_same( array( $bag->get_id(), $cap->get_id() ), $args['post__in'], 'Cross-sells of the chosen product, in their order' );

		list( , $args ) = $list( array( 'productSource' => 'upsells' ), $cap->get_id() );
		$this->assert_same( array( 0 ), $args['post__in'], 'A product without upsells shows nothing' );

		list( $options, $args ) = $list( array( 'productSource' => 'cross_sells' ), 0 );
		$this->assert_same( array( 'cross_sells', false, array( 0 ) ), array( $options['source'], isset( $options['cart_cross_sells'] ), $args['post__in'] ), 'Away from the cart and a product, nothing shows' );

		list( $options ) = $list( array( 'productSource' => 'upsells', 'relatedFallback' => 'featured' ), 0 );
		$this->assert_same( 'featured', $options['source'], 'Without a product, the fallback source applies' );

		$GLOBALS['gslider_wc_stub_is_cart'] = true;
		WC()->cart                          = new WC_Cart( array( $cap->get_id(), $bag->get_id() ) );
		list( $options, $args )             = $list( array( 'productSource' => 'cross_sells', 'relatedFallback' => 'latest' ), 0 );
		$this->assert_same( array( $cap->get_id(), $bag->get_id() ), $options['cart_cross_sells'] ?? null, 'On the cart page, cross-sells come from the cart' );
		$this->assert_same( array( 'cross_sells', array( $cap->get_id(), $bag->get_id() ) ), array( $options['source'], $args['post__in'] ), 'and the fallback does not replace them' );

		list( , $args ) = $list( array( 'productSource' => 'upsells' ), 0 );
		$this->assert_same( array( 0 ), $args['post__in'], 'The cart has no upsells' );

		WC()->cart                          = new WC_Cart( array() );
		list( , $args )                     = $list( array( 'productSource' => 'cross_sells' ), 0 );
		$GLOBALS['gslider_wc_stub_is_cart'] = false;
		WC()->cart                          = null;
		$this->assert_same( array( 0 ), $args['post__in'], 'An empty cart shows nothing' );
	}

	/**
	 * Returns the clause of a taxonomy in the query arguments.
	 *
	 * @param array  $args     Query arguments.
	 * @param string $taxonomy Taxonomy.
	 * @return array|null
	 */
	private function clause_of( array $args, string $taxonomy ): ?array {
		foreach ( $args['tax_query'] ?? array() as $clause ) {
			if ( is_array( $clause ) && ( $clause['taxonomy'] ?? '' ) === $taxonomy ) {
				return $clause;
			}
		}
		return null;
	}

	/**
	 * Test 12: the attribute filter.
	 *
	 * @return void
	 */
	public function test_attribute_filter(): void {
		$this->reset();

		$any = $this->args(
			array(
				'productAttribute'      => 'pa_color',
				'productAttributeTerms' => array( 66, '64', 66, -3 ),
			)
		);
		$this->assert_same(
			array(
				'taxonomy' => 'pa_color',
				'field'    => 'term_id',
				'terms'    => array( 66, 64 ),
				'operator' => 'IN',
			),
			$this->clause_of( $any, 'pa_color' ),
			'Products with any of the chosen terms match'
		);
		$this->assert_same( array( 'exclude-from-catalog' ), $this->excluded_visibility_terms( $any ), 'Catalog-hidden products stay out' );

		$all = $this->args(
			array(
				'productSource'         => 'category',
				'productCategories'     => array( 15 ),
				'productAttribute'      => 'pa_size',
				'productAttributeTerms' => array( 67, 68 ),
				'productAttributeMatch' => 'all',
			)
		);
		$this->assert_same( 'AND', $this->clause_of( $all, 'pa_size' )['operator'] ?? null, 'All the chosen terms can be required' );
		$this->assert_same( array( 15 ), $this->included_clause( $all, 'product_cat' )['terms'] ?? null, 'The filter combines with the source' );

		$picked = $this->args(
			array(
				'productSource'         => 'picked',
				'includeProducts'       => '12,13',
				'productAttribute'      => 'pa_color',
				'productAttributeTerms' => array( 66 ),
			)
		);
		$this->assert_same( array( array( 12, 13 ), 'IN' ), array( $picked['post__in'], $this->clause_of( $picked, 'pa_color' )['operator'] ?? null ), 'It narrows hand-picked products too' );

		$this->assert_same( null, $this->clause_of( $this->args( array( 'productAttribute' => 'pa_color' ) ), 'pa_color' ), 'An attribute without terms does not filter' );
		$this->assert_same( null, $this->clause_of( $this->args( array( 'productAttribute' => 'pa_weight', 'productAttributeTerms' => array( 5 ) ) ), 'pa_weight' ), 'An attribute the store does not have does not filter' );
		$this->assert_same( '', ProductQueryBuilder::parse_query_options( array( 'productAttribute' => 'product_cat' ) )['attribute'], 'Only product attributes are read' );
		$this->assert_same( 'any', ProductQueryBuilder::parse_query_options( array( 'productAttributeMatch' => 'some' ) )['attribute_match'], 'An unknown match means any' );
	}

	/**
	 * Test 13: brands and other product taxonomies.
	 *
	 * @return void
	 */
	public function test_brand_and_other_taxonomies(): void {
		$this->reset();
		$GLOBALS['gslider_wc_stub_product_taxonomies'] = array(
			'product_cat'        => true,
			'product_tag'        => true,
			'product_brand'      => true,
			'pa_material'        => true,
			'collection'         => true,
			'internal_flag'      => false,
			'product_visibility' => false,
		);

		$this->assert_same( array( 'collection' ), ProductQueryBuilder::other_taxonomies(), 'Only public taxonomies without their own control are offered' );

		$brand = $this->args(
			array(
				'productSource' => 'brand',
				'productBrands' => array( 89, '94', 89 ),
			)
		);
		$this->assert_same( array( 89, 94 ), $this->clause_of( $brand, 'product_brand' )['terms'] ?? null, 'The brand source shows the chosen brands' );
		$this->assert_same( false, isset( $brand['post__in'] ), 'Every product of those brands can show' );
		$this->assert_same( array( 0 ), $this->args( array( 'productSource' => 'brand' ) )['post__in'] ?? null, 'The brand source with no brand matches nothing' );

		$sale = $this->args(
			array(
				'productSource'        => 'featured',
				'productBrands'        => array( 89 ),
				'productTaxonomy'      => 'collection',
				'productTaxonomyTerms' => array( 7 ),
			)
		);
		$this->assert_same( array( array( 89 ), array( 7 ) ), array( $this->clause_of( $sale, 'product_brand' )['terms'] ?? null, $this->clause_of( $sale, 'collection' )['terms'] ?? null ), 'Brands and another taxonomy narrow any source' );
		$this->assert_same( array( 'exclude-from-catalog' ), $this->excluded_visibility_terms( $sale ), 'Catalog-hidden products stay out' );

		$this->assert_same( array( 0 ), $this->args( array( 'productSource' => 'taxonomy', 'productTaxonomy' => 'collection' ) )['post__in'] ?? null, 'The taxonomy source with no term matches nothing' );
		$hidden = $this->args(
			array(
				'productSource'        => 'taxonomy',
				'productTaxonomy'      => 'internal_flag',
				'productTaxonomyTerms' => array( 3 ),
			)
		);
		$this->assert_same( array( null, array( 0 ) ), array( $this->clause_of( $hidden, 'internal_flag' ), $hidden['post__in'] ?? null ), 'A taxonomy that is not public is never queried' );
		$this->assert_same( '', ProductQueryBuilder::parse_query_options( array( 'productTaxonomy' => 'product_cat' ) )['taxonomy'], 'Categories are not another taxonomy' );
		$this->assert_same( '', ProductQueryBuilder::parse_query_options( array( 'productTaxonomy' => 'pa_material' ) )['taxonomy'], 'Nor are attributes' );

		unset( $GLOBALS['gslider_wc_stub_product_taxonomies']['product_brand'] );
		$this->assert_same( array(), ProductQueryBuilder::parse_query_options( array( 'productBrands' => array( 89 ) ) )['brands'], 'Without brands on the store, saved brands do not filter' );
		$this->assert_same( array( 0 ), $this->args( array( 'productSource' => 'brand', 'productBrands' => array( 89 ) ) )['post__in'] ?? null, 'and the brand source shows nothing' );

		unset( $GLOBALS['gslider_wc_stub_product_taxonomies'] );
	}

	/**
	 * Sale filter: on sale only or not on sale, for every source but On Sale.
	 *
	 * @return void
	 */
	public function test_sale_filter(): void {
		$this->reset();
		$sale  = gslider_wc_stub_add_product( array( 'regular_price' => '45', 'sale_price' => '42' ) );
		$other = gslider_wc_stub_add_product( array( 'regular_price' => '18' ) );
		$third = gslider_wc_stub_add_product( array( 'regular_price' => '20' ) );

		$this->assert_same( 'all', ProductQueryBuilder::parse_query_options( array() )['sale_filter'], 'Every product shows by default' );
		$this->assert_same( 'all', ProductQueryBuilder::parse_query_options( array( 'saleFilter' => 'cheap' ) )['sale_filter'], 'An unknown filter shows every product' );
		$this->assert_same( $this->args( array() ), $this->args( array( 'saleFilter' => 'all' ) ), 'All products leave the query as it was' );
		$default = $this->args( array() );
		$this->assert_same( false, isset( $default['post__in'] ) || isset( $default['post__not_in'] ), 'The default query has no list of IDs' );

		$this->assert_same( array( $sale->get_id() ), $this->args( array( 'saleFilter' => 'on_sale' ) )['post__in'], 'On sale only keeps the products on sale' );
		$this->assert_same( array( $sale->get_id() ), $this->args( array( 'saleFilter' => 'not_on_sale' ) )['post__not_in'], 'Not on sale leaves them out' );

		$picked = $this->args( array( 'productSource' => 'picked', 'includeProducts' => $third->get_id() . ',' . $sale->get_id() . ',' . $other->get_id(), 'saleFilter' => 'not_on_sale' ) );
		$this->assert_same( array( $third->get_id(), $other->get_id() ), $picked['post__in'], 'A set list is narrowed in its own order' );
		$this->assert_same( array( 0 ), $this->args( array( 'productSource' => 'picked', 'includeProducts' => (string) $other->get_id(), 'saleFilter' => 'on_sale' ) )['post__in'], 'A list with nothing on sale matches nothing' );

		$this->assert_same( $this->args( array( 'productSource' => 'on_sale' ) ), $this->args( array( 'productSource' => 'on_sale', 'saleFilter' => 'not_on_sale' ) ), 'The On Sale source ignores the filter' );
	}

	/**
	 * Keyword and publish date range: narrow every source but picked products.
	 *
	 * @return void
	 */
	public function test_keyword_and_dates(): void {
		$this->reset();
		$wool   = gslider_wc_stub_add_product( array( 'name' => 'Wool Beanie', 'regular_price' => '20' ) );
		$scarf  = gslider_wc_stub_add_product( array( 'name' => 'Scarf', 'description' => 'Soft merino wool.', 'regular_price' => '30' ) );
		$sku    = gslider_wc_stub_add_product( array( 'name' => 'Gloves', 'sku' => 'WOOL-GL', 'regular_price' => '25' ) );
		$cotton = gslider_wc_stub_add_product( array( 'name' => 'Cotton Tee', 'regular_price' => '15' ) );

		$default = ProductQueryBuilder::parse_query_options( array() );
		$this->assert_same( array( '', 'any' ), array( $default['keyword'], $default['published']['range'] ), 'No keyword and any time by default' );
		$plain = $this->args( array() );
		$this->assert_same( false, isset( $plain['post__in'] ) || isset( $plain['date_query'] ), 'The default query has no list of IDs and no date clause' );

		$this->assert_same( array( $wool->get_id(), $scarf->get_id(), $sku->get_id() ), $this->args( array( 'productKeyword' => 'wool' ) )['post__in'], 'A keyword matches the name, the description and the SKU' );
		$this->assert_same( array( 0 ), $this->args( array( 'productKeyword' => 'silk' ) )['post__in'], 'A keyword nothing has matches nothing' );
		$this->assert_same( 'wool', ProductQueryBuilder::parse_query_options( array( 'productKeyword' => '  <b>wool</b> ' ) )['keyword'], 'The keyword is plain text' );
		$this->assert_same( 100, strlen( ProductQueryBuilder::parse_query_options( array( 'productKeyword' => str_repeat( 'a', 300 ) ) )['keyword'] ), 'The keyword is cut at 100 characters' );
		$this->assert_same( '', ProductQueryBuilder::parse_query_options( array( 'productKeyword' => array( 'wool' ) ) )['keyword'], 'A keyword that is not text is ignored' );

		$picked = $this->args( array( 'productSource' => 'picked', 'includeProducts' => $cotton->get_id() . ',' . $wool->get_id(), 'productKeyword' => 'wool', 'publishedRange' => 'last_days' ) );
		$this->assert_same( array( $cotton->get_id(), $wool->get_id() ), $picked['post__in'], 'Picked products stay as picked' );
		$this->assert_same( false, isset( $picked['date_query'] ), 'and keep no date clause' );

		$dates = $this->args( array( 'publishedRange' => 'dates', 'publishedAfter' => '2026-12-01', 'publishedBefore' => '2026-12-31' ) );
		$this->assert_same(
			array(
				'column'    => 'post_date',
				'inclusive' => true,
				'after'     => '2026-12-01 00:00:00',
				'before'    => '2026-12-31 23:59:59',
			),
			$dates['date_query'][0],
			'Dates cover whole days in the site timezone'
		);
		$swapped = $this->args( array( 'publishedRange' => 'dates', 'publishedAfter' => '2026-12-31', 'publishedBefore' => '2026-12-01' ) );
		$this->assert_same( '2026-12-01 00:00:00', $swapped['date_query'][0]['after'], 'Dates the wrong way round still make a range' );
		$this->assert_same( false, isset( $this->args( array( 'publishedRange' => 'dates', 'publishedAfter' => '2026-02-30', 'publishedBefore' => 'soon' ) )['date_query'] ), 'Invalid dates do not filter' );
		$this->assert_same( false, isset( $this->args( array( 'publishedAfter' => '2026-12-01' ) )['date_query'] ), 'Dates apply only with the dates range' );
		$only_after = $this->args( array( 'publishedRange' => 'dates', 'publishedAfter' => '2026-12-01' ) )['date_query'][0];
		$this->assert_same( false, isset( $only_after['before'] ), 'A range may have only a start' );

		$last = $this->args( array( 'publishedRange' => 'last_days', 'publishedLastDays' => 7 ) )['date_query'][0];
		$this->assert_same( gmdate( 'Y-m-d', time() - 7 * DAY_IN_SECONDS ), substr( $last['after'], 0, 10 ), 'The last 7 days reach back 7 days from now' );
		$this->assert_same( 3650, ProductQueryBuilder::parse_query_options( array( 'publishedLastDays' => 99999 ) )['published']['days'], 'The last days stop at ten years' );
		$this->assert_same( 1, ProductQueryBuilder::parse_query_options( array( 'publishedLastDays' => -4 ) )['published']['days'], 'and start at one day' );
	}

	/**
	 * Price range and free products (#1071): the product price lookup, as WooCommerce's price filter.
	 *
	 * @return void
	 */
	public function test_price_range(): void {
		global $wpdb;
		$this->assert_same( null, ProductQueryBuilder::read_price( '' ), 'An empty price is no limit' );
		$this->assert_same( 12.5, ProductQueryBuilder::read_price( '12,5' ), 'A comma decimal is read' );
		$this->assert_same( 0.0, ProductQueryBuilder::read_price( '-3' ), 'A price is never below zero' );
		$this->assert_same( null, ProductQueryBuilder::read_price( 'cheap' ), 'Text is no limit' );

		$wpdb->query_log  = array();
		$wpdb->return_col = array( '12', '15' );
		$args             = $this->args( array( 'productSource' => 'latest', 'priceMin' => '10', 'priceMax' => '20' ) );
		$sql              = (string) end( $wpdb->query_log );
		$this->assert_same( true, false !== strpos( $sql, 'FROM wp_wc_product_meta_lookup' ) && false !== strpos( $sql, 'max_price >= 10' ) && false !== strpos( $sql, 'min_price <= 20' ), 'A range meets the product price range' );
		$this->assert_same( array( 12, 15 ), $args['post__in'] ?? null, 'The matching products are kept' );

		$wpdb->query_log = array();
		$this->args( array( 'productSource' => 'latest', 'priceMin' => '20', 'priceMax' => '10' ) );
		$sql = (string) end( $wpdb->query_log );
		$this->assert_same( true, false !== strpos( $sql, 'max_price >= 10' ) && false !== strpos( $sql, 'min_price <= 20' ), 'Swapped limits are put in order' );

		$wpdb->query_log = array();
		$this->args( array( 'productSource' => 'latest', 'freeProducts' => 'only', 'priceMin' => '5' ) );
		$sql = (string) end( $wpdb->query_log );
		$this->assert_same( true, false !== strpos( $sql, 'max_price >= 0' ) && false !== strpos( $sql, 'min_price <= 0' ), 'Free only looks for a zero price' );

		$wpdb->query_log = array();
		$this->args( array( 'productSource' => 'latest', 'freeProducts' => 'exclude' ) );
		$this->assert_same( true, false !== strpos( (string) end( $wpdb->query_log ), 'max_price > 0' ), 'Leaving free products out needs a price above zero' );

		$wpdb->query_log = array();
		$none            = $this->args( array( 'productSource' => 'latest' ) );
		$this->assert_same( array( false, false ), array( isset( $none['post__in'] ), (bool) preg_grep( '/wc_product_meta_lookup/', $wpdb->query_log ) ), 'No price filter by default' );
		$this->assert_same( false, isset( $this->args( array( 'productSource' => 'picked', 'includeProducts' => '7', 'priceMax' => '1' ) )['date_query'] ), 'Picks stay as picked' );
		$wpdb->return_col = array();
	}

	/**
	 * Authors and a custom field: narrow every source but picked products.
	 *
	 * @return void
	 */
	public function test_authors_and_custom_field(): void {
		$this->reset();
		$plain = $this->args( array() );
		$this->assert_same( false, isset( $plain['author__in'] ) || isset( $plain['author__not_in'] ) || isset( $plain['meta_query'] ), 'The default query has no author or custom field clause' );

		$this->assert_same( array( 3, 7 ), $this->args( array( 'productAuthors' => array( 3, '7', -2, 'x' ) ) )['author__in'], 'Chosen authors limit the products to theirs' );
		$this->assert_same( array( 3 ), $this->args( array( 'productAuthors' => array( 3 ), 'productAuthorFilter' => 'exclude' ) )['author__not_in'], 'or leave theirs out' );

		$number = $this->args( array( 'productMetaKey' => 'rating_points', 'productMetaCompare' => '>=', 'productMetaValue' => '4.5' ) )['meta_query'][0];
		$this->assert_same(
			array(
				'key'     => 'rating_points',
				'compare' => '>=',
				'value'   => '4.5',
				'type'    => 'DECIMAL(20,6)',
			),
			$number,
			'A number compares as a number'
		);
		$text = $this->args( array( 'productMetaKey' => 'origin', 'productMetaValue' => 'Italy' ) )['meta_query'][0];
		$this->assert_same( array( 'origin', '=', 'Italy' ), array( $text['key'], $text['compare'], $text['value'] ), 'Text compares as text' );
		$this->assert_same( false, isset( $this->args( array( 'productMetaKey' => 'origin', 'productMetaCompare' => 'EXISTS', 'productMetaValue' => 'x' ) )['meta_query'][0]['value'] ), 'Exists needs no value' );
		$this->assert_same( '=', ProductQueryBuilder::parse_query_options( array( 'productMetaCompare' => 'DROP' ) )['meta']['compare'], 'An unknown comparison is equals' );

		$this->assert_same( false, isset( $this->args( array( 'productMetaKey' => '_price', 'productMetaCompare' => '<', 'productMetaValue' => '10' ) )['meta_query'] ), 'A protected key is not read' );
		$this->assert_same( '', ProductQueryBuilder::parse_query_options( array( 'productMetaKey' => str_repeat( 'k', 300 ) ) )['meta']['key'], 'Nor is a key longer than 255 characters' );

		$both = $this->args( array( 'productMetaKey' => 'origin', 'productMetaValue' => 'Italy', 'onlyWithImage' => true ) )['meta_query'];
		$this->assert_same( array( 'origin', '_thumbnail_id' ), array( $both[0]['key'], $both[1]['key'] ), 'The custom field and the image rule both apply' );

		$picked = $this->args( array( 'productSource' => 'picked', 'includeProducts' => '5,6', 'productAuthors' => array( 3 ), 'productMetaKey' => 'origin' ) );
		$this->assert_same( false, isset( $picked['author__in'] ) || isset( $picked['meta_query'] ), 'Picked products stay as picked' );
	}

	/**
	 * More orders: WooCommerce's catalog orders, a numeric custom field and featured products first.
	 *
	 * @return void
	 */
	public function test_more_orders(): void {
		$this->reset();
		foreach ( array( 'price', 'popularity', 'rating', 'comment_count', 'modified', 'slug', 'menu_order', 'id' ) as $order ) {
			$this->assert_same( $order, $this->args( array( 'orderBy' => $order ) )['orderby'], 'Order by ' . $order . ' is kept' );
		}
		$this->assert_same( 'date', $this->args( array( 'orderBy' => 'meta_value_num' ) )['orderby'], 'A custom field order without a key is newest first' );
		$this->assert_same( 'date', $this->args( array( 'orderBy' => 'meta_value_num', 'orderMetaKey' => '_price' ) )['orderby'], 'and so is one with a protected key' );
		$field = $this->args( array( 'orderBy' => 'meta_value_num', 'orderMetaKey' => 'total_sales', 'order' => 'asc' ) );
		$this->assert_same( array( 'meta_value_num', 'total_sales', 'ASC' ), array( $field['orderby'], $field['meta_key'], $field['order'] ), 'A numeric custom field orders by its key' );
		$this->assert_same( false, isset( $this->args( array( 'orderMetaKey' => 'total_sales' ) )['meta_key'] ), 'The key is read only with that order' );

		$plain = $this->args( array( 'orderBy' => 'price' ) );
		$this->assert_same( false, isset( $plain[ ProductQueryBuilder::FEATURED_FIRST_VAR ] ), 'Featured products are not first by default' );
		$this->assert_same( true, $this->args( array( 'featuredFirst' => true ) )[ ProductQueryBuilder::FEATURED_FIRST_VAR ] ?? null, 'Featured products first is part of the arguments, so the cache keeps it apart' );
		foreach (
			array(
				'picked'          => array( 'productSource' => 'picked', 'includeProducts' => '4,5' ),
				'featured source' => array( 'productSource' => 'featured' ),
				'featured filter' => array( 'featuredFilter' => 'only' ),
				'upsells'         => array( 'productSource' => 'upsells', 'relatedProduct' => 4 ),
			) as $name => $attributes
		) {
			$this->assert_same( false, isset( $this->args( $attributes + array( 'featuredFirst' => true ) )[ ProductQueryBuilder::FEATURED_FIRST_VAR ] ), 'No featured first for ' . $name );
		}

		$query = ProductQueryBuilder::query( ProductQueryBuilder::parse_query_options( array( 'orderBy' => 'slug', 'order' => 'asc' ) ) );
		$this->assert_same( array( 'name', 'ASC' ), array( $query->query_vars['orderby'], $query->query_vars['order'] ), 'A slug orders by name, as the Store API does' );
		$query = ProductQueryBuilder::query( ProductQueryBuilder::parse_query_options( array( 'orderBy' => 'price', 'order' => 'desc' ) ) );
		$this->assert_same( array( 'price', 'DESC' ), array( $query->query_vars['orderby'], $query->query_vars['order'] ), 'Price goes through WooCommerce\'s catalog order' );
		$this->assert_same( '', WC()->query->active_ordering, 'and WooCommerce\'s order is removed after the query' );
		$query = ProductQueryBuilder::query( ProductQueryBuilder::parse_query_options( array( 'orderBy' => 'comment_count' ) ) );
		$this->assert_same( array( 'comment_count' => 'DESC', 'ID' => 'DESC' ), $query->query_vars['orderby'], 'Most reviews first, the product ID breaking a tie as in the preview' );

		$wpdb_before     = $GLOBALS['wpdb'];
		$GLOBALS['wpdb'] = new class() extends MockWPDB {
			/**
			 * Term relationships table.
			 *
			 * @var string
			 */
			public $term_relationships = 'wp_term_relationships';
		};
		$query = ProductQueryBuilder::query( ProductQueryBuilder::parse_query_options( array( 'featuredFirst' => true ) ) );
		$this->assert_true( 0 === strpos( $query->clauses['orderby'], 'gslider_featured.object_id IS NULL ASC, ' ), 'Featured products come first, then the chosen order' );
		$this->assert_true( false !== strpos( $query->clauses['join'], 'term_taxonomy_id = 77' ), 'by the featured visibility term' );
		$this->assert_same( 'wp_posts.post_date DESC', ( new WP_Query( array() ) )->clauses['orderby'], 'Other queries are left alone' );
		$GLOBALS['wpdb'] = $wpdb_before;
	}

	/**
	 * Product types left out, and the downloadable and virtual filters.
	 *
	 * @return void
	 */
	public function test_product_types(): void {
		$this->reset();
		$type_clause = static function ( array $args ) {
			foreach ( $args['tax_query'] ?? array() as $clause ) {
				if ( is_array( $clause ) && 'product_type' === ( $clause['taxonomy'] ?? '' ) ) {
					return $clause;
				}
			}
			return null;
		};
		$plain = $this->args( array() );
		$this->assert_same( null, $type_clause( $plain ), 'Every product type shows by default' );
		$this->assert_same( false, isset( $plain['meta_query'] ), 'and no downloadable or virtual clause is added' );

		$external = $type_clause( $this->args( array( 'hiddenProductTypes' => array( 'external', 'grouped', 'external', '<b>', array() ) ) ) );
		$this->assert_same( array( 'slug', array( 'external', 'grouped', 'b' ), 'NOT IN' ), array( $external['field'], $external['terms'], $external['operator'] ), 'Unchecked types are left out by slug; other types stay' );
		$any = $type_clause( $this->args( array( 'hiddenProductTypes' => array( 'external' ), 'filterRelation' => 'any', 'productCategories' => array( 3 ), 'productTags' => array( 4 ) ) ) );
		$this->assert_same( 'NOT IN', $any['operator'] ?? null, 'Matching any filter still leaves the types out' );

		$only = $this->args( array( 'downloadableFilter' => 'only' ) )['meta_query'][0];
		$this->assert_same( array( 'key' => '_downloadable', 'value' => 'yes' ), $only, 'Downloadable only reads the product\'s own setting' );
		$none = $this->args( array( 'virtualFilter' => 'exclude' ) )['meta_query'][0];
		$this->assert_same( array( 'OR', '_virtual', 'NOT EXISTS', '!=' ), array( $none['relation'], $none[0]['key'], $none[0]['compare'], $none[1]['compare'] ), 'Leaving virtual products out keeps products without the setting' );
		$this->assert_same( 'all', ProductQueryBuilder::parse_query_options( array( 'virtualFilter' => 'maybe' ) )['virtual'], 'An unknown filter is no filter' );
		$both = $this->args( array( 'downloadableFilter' => 'only', 'productMetaKey' => 'origin', 'onlyWithImage' => true ) )['meta_query'];
		$this->assert_same( 3, count( $both ), 'The clauses add to the custom field and image clauses' );

		$picked = $this->args( array( 'productSource' => 'picked', 'includeProducts' => '5', 'hiddenProductTypes' => array( 'simple' ), 'downloadableFilter' => 'only' ) );
		$this->assert_same( array( null, false ), array( $type_clause( $picked ), isset( $picked['meta_query'] ) ), 'Picked products stay as picked' );
	}

	/**
	 * Exclusions: categories, tags and products, in every source, over every inclusion.
	 *
	 * @return void
	 */
	public function test_exclusions(): void {
		$this->reset();
		$excluded_clause = static function ( array $args, string $taxonomy ) {
			foreach ( $args['tax_query'] ?? array() as $clause ) {
				if ( is_array( $clause ) && $taxonomy === ( $clause['taxonomy'] ?? '' ) && 'NOT IN' === ( $clause['operator'] ?? '' ) ) {
					return $clause;
				}
			}
			return null;
		};
		$plain = $this->args( array() );
		$this->assert_same( array( null, null, false ), array( $excluded_clause( $plain, 'product_cat' ), $excluded_clause( $plain, 'product_tag' ), isset( $plain['post__not_in'] ) ), 'Nothing is excluded by default' );

		$category = $this->args( array( 'productSource' => 'category', 'productCategories' => array( 5 ), 'excludeCategories' => array( 5, 6 ), 'excludeTags' => array( 9 ) ) );
		$this->assert_same( array( 5, 6 ), $excluded_clause( $category, 'product_cat' )['terms'] ?? null, 'Excluded categories win over the chosen ones' );
		$this->assert_same( array( 9 ), $excluded_clause( $category, 'product_tag' )['terms'] ?? null, 'Excluded tags are left out' );
		$any = $this->args( array( 'filterRelation' => 'any', 'productCategories' => array( 3 ), 'productTags' => array( 4 ), 'excludeCategories' => array( 6 ) ) );
		$this->assert_same( array( 6 ), $excluded_clause( $any, 'product_cat' )['terms'] ?? null, 'and stay out when any filter may match' );

		$latest = $this->args( array( 'excludeProducts' => '7, 8,x', 'saleFilter' => 'not_on_sale' ) );
		$this->assert_same( array( 7, 8 ), array_values( array_intersect( $latest['post__not_in'], array( 7, 8 ) ) ), 'Excluded products are left out' );
		$picked = $this->args( array( 'productSource' => 'picked', 'includeProducts' => '7,9,8', 'excludeProducts' => '8,7', 'excludeCategories' => array( 2 ) ) );
		$this->assert_same( array( 9 ), $picked['post__in'], 'Picked products lose the excluded ones, keeping their order' );
		$this->assert_same( array( 2 ), $excluded_clause( $picked, 'product_cat' )['terms'] ?? null, 'and the excluded categories' );
		$this->assert_same( array( 0 ), $this->args( array( 'productSource' => 'picked', 'includeProducts' => '7', 'excludeProducts' => '7' ) )['post__in'], 'A list left empty matches nothing' );
		$this->assert_same( array(), ProductQueryBuilder::parse_query_options( array( 'excludeCategories' => 'all' ) )['exclude_cats'], 'Malformed exclusions are ignored' );
	}

	/**
	 * Test 14: products picked by SKU.
	 *
	 * @return void
	 */
	public function test_products_by_sku(): void {
		$this->reset();
		$cap    = gslider_wc_stub_add_product( array( 'sku' => 'CAP-1' ) );
		$hoodie = gslider_wc_stub_add_product( array( 'sku' => 'HOOD' ), 'variable' );
		gslider_wc_stub_add_product(
			array(
				'sku'       => 'HOOD-RED',
				'parent_id' => $hoodie->get_id(),
			),
			'variation'
		);
		gslider_wc_stub_add_product(
			array(
				'sku'       => 'HOOD-BLUE',
				'parent_id' => $hoodie->get_id(),
			),
			'variation'
		);

		$args = $this->args(
			array(
				'productSource' => 'sku',
				'productSkus'   => ' hood-red , CAP-1,NOPE,, HOOD-BLUE,CAP-1 ',
				'offset'        => 3,
				'orderBy'       => 'title',
			)
		);
		$this->assert_same( array( $hoodie->get_id(), $cap->get_id() ), $args['post__in'], 'SKUs show their products in the order given; a variation\'s SKU shows its product once' );
		$this->assert_same( array( 2, 'post__in', false ), array( $args['posts_per_page'], $args['orderby'], isset( $args['offset'] ) ), 'Every found product shows, in that order, without an offset' );
		$this->assert_same( array( 'exclude-from-catalog' ), $this->excluded_visibility_terms( $args ), 'Catalog-hidden products stay out' );

		$this->assert_same( array( 0 ), $this->args( array( 'productSource' => 'sku', 'productSkus' => 'NOPE, ,' ) )['post__in'], 'Only unknown SKUs match nothing' );
		$this->assert_same( array( 0 ), $this->args( array( 'productSource' => 'sku' ) )['post__in'], 'No SKU matches nothing, never every product' );

		$many = implode( ',', array_map( static function ( $n ) { return 'S' . $n; }, range( 1, 40 ) ) );
		$this->assert_same( 30, count( ProductQueryBuilder::parse_query_options( array( 'productSkus' => $many ) )['skus'] ), 'At most 30 SKUs are read' );
		$this->assert_same( array( 'x' ), ProductQueryBuilder::parse_query_options( array( 'productSkus' => '<b>x</b>' ) )['skus'], 'Markup is stripped from SKUs' );

		$filtered = $this->args(
			array(
				'productSource'      => 'sku',
				'productSkus'        => 'CAP-1',
				'featuredFilter'     => 'only',
				'onlyWithImage'      => true,
				'hiddenProductTypes' => array( 'simple' ),
			)
		);
		$this->assert_same( array( array( $cap->get_id() ), null, null ), array( $filtered['post__in'], $this->clause_of( $filtered, 'product_type' ), $filtered['meta_query'] ?? null ), 'Like hand-picked products, products chosen by SKU stay as chosen' );
	}
}

( new ProductQueryBuilderTest() )->run_all_tests();
