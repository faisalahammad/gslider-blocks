<?php
/**
 * Unit tests for GSlider\Query\PostQueryBuilder.
 *
 * Verifies that:
 * 1. The posts count is kept between 1 and 30 and the offset between 0 and 100; sticky posts are excluded, or alone with an empty list matching nothing.
 * 2. The post type, order by, order and custom field operator fall back to safe values, and valid values are kept.
 * 3. Related posts build a category and tag OR query, exclude the current post and match nothing without terms.
 * 4. Hand-picked posts (`includePosts`) replace the filters, keep their order, honour "Exclude Current Post" and reject bad IDs.
 * 5. Every custom field comparison operator, including `<` and `<=`, reaches the meta query.
 * 6. A query of WooCommerce products keeps to the products the shop lists (#1127).
 * 7. Related posts need a post to relate to: a page, a list and a 404 page run the normal query with its own filters (#2223).
 *
 * @package GSlider\Tests\Query
 */

require_once dirname( __DIR__ ) . '/stubs/woocommerce.php';
require_once dirname( __DIR__ ) . '/bootstrap.php';

// Test state read by the stubs below.
$GLOBALS['gslider_test_current_post']           = null;
$GLOBALS['gslider_test_current_page_id']        = 500;
$GLOBALS['gslider_test_current_page_post_type'] = 'post';
$GLOBALS['gslider_test_related_cats']           = array();
$GLOBALS['gslider_test_related_tags']           = array();

if ( ! class_exists( 'WP_Query' ) ) {
	/**
	 * The parts of WordPress WP_Query that tell a list from a single view.
	 */
	class WP_Query {
		/**
		 * Posts of the query.
		 *
		 * @var array
		 */
		public $posts = array();

		/**
		 * Whether the loop runs.
		 *
		 * @var bool
		 */
		public $in_the_loop = false;

		/**
		 * Whether the view is a single one.
		 *
		 * @var bool
		 */
		public $single = false;

		/**
		 * Stub for WordPress WP_Query::is_singular().
		 *
		 * @return bool
		 */
		public function is_singular() {
			return $this->single;
		}
	}
}

if ( ! function_exists( 'wp_json_encode' ) ) {
	/**
	 * Stub for WordPress wp_json_encode().
	 *
	 * @param mixed $data    Data to encode.
	 * @param int   $options JSON flags.
	 * @param int   $depth   Max depth.
	 * @return string|false Encoded JSON string.
	 */
	function wp_json_encode( $data, $options = 0, $depth = 512 ) {
		return json_encode( $data, $options, $depth );
	}
}

if ( ! function_exists( 'post_type_exists' ) ) {
	/**
	 * Stub for WordPress post_type_exists().
	 *
	 * @param string $post_type Post type slug.
	 * @return bool
	 */
	function post_type_exists( $post_type ) {
		return in_array( $post_type, array( 'post', 'page', 'portfolio', 'internal_secret' ), true );
	}
}

if ( ! function_exists( 'is_post_type_viewable' ) ) {
	/**
	 * Stub for WordPress is_post_type_viewable().
	 *
	 * @param string $post_type Post type slug.
	 * @return bool
	 */
	function is_post_type_viewable( $post_type ) {
		return in_array( $post_type, array( 'post', 'page', 'portfolio' ), true );
	}
}

if ( ! function_exists( 'get_the_ID' ) ) {
	/**
	 * Stub for WordPress get_the_ID().
	 *
	 * @return int Active loop post ID or current singular post ID.
	 */
	function get_the_ID() {
		return $GLOBALS['gslider_test_current_post']
			? (int) $GLOBALS['gslider_test_current_post']->ID
			: (int) $GLOBALS['gslider_test_current_page_id'];
	}
}

if ( ! function_exists( 'get_post_type' ) ) {
	/**
	 * Stub for WordPress get_post_type().
	 *
	 * @param mixed $post Optional post ID/object.
	 * @return string Post type slug.
	 */
	function get_post_type( $post = null ) {
		unset( $post );
		return (string) $GLOBALS['gslider_test_current_page_post_type'];
	}
}

if ( ! function_exists( 'wp_get_post_categories' ) ) {
	/**
	 * Stub for WordPress wp_get_post_categories().
	 *
	 * @param int   $post_id Post ID.
	 * @param array $args    Query args.
	 * @return int[] Category term IDs.
	 */
	function wp_get_post_categories( $post_id = 0, $args = array() ) {
		unset( $args );
		return $GLOBALS['gslider_test_related_cats'][ $post_id ] ?? array();
	}
}

if ( ! function_exists( 'wp_get_post_terms' ) ) {
	/**
	 * Stub for WordPress wp_get_post_terms().
	 *
	 * @param int    $post_id  Post ID.
	 * @param string $taxonomy Taxonomy slug.
	 * @param array  $args     Query args.
	 * @return int[] Tag term IDs.
	 */
	function wp_get_post_terms( $post_id = 0, $taxonomy = 'post_tag', $args = array() ) {
		unset( $taxonomy, $args );
		return $GLOBALS['gslider_test_related_tags'][ $post_id ] ?? array();
	}
}

set_error_handler(
	static function ( $severity, $message, $file, $line ) {
		if ( ! ( error_reporting() & $severity ) ) {
			return false;
		}
		fwrite( STDERR, "FAIL: PHP warning {$message} in {$file}:{$line}\n" );
		exit( 1 );
	}
);

require_once ABSPATH . 'includes/Utils/Helper.php';
require_once ABSPATH . 'includes/Query/PostQueryBuilder.php';

use GSlider\Query\PostQueryBuilder;

/**
 * Test class for GSlider\Query\PostQueryBuilder.
 *
 * @package GSlider\Tests\Query
 */
class PostQueryBuilderTest {

	/**
	 * Helper assertion for strict boolean conditions.
	 *
	 * @param bool   $condition Evaluated boolean condition.
	 * @param string $message   Assertion message.
	 * @return void
	 */
	public function assert_true( bool $condition, string $message ): void {
		if ( true !== $condition ) {
			fwrite( STDERR, "FAIL: {$message}\n" );
			exit( 1 );
		}
		fwrite( STDOUT, "OK: {$message}\n" );
	}

	/**
	 * Helper assertion for strict identical comparisons.
	 *
	 * @param mixed  $expected Expected value.
	 * @param mixed  $actual   Actual value.
	 * @param string $message  Assertion message.
	 * @return void
	 */
	public function assert_same( $expected, $actual, string $message ): void {
		if ( $expected !== $actual ) {
			fwrite( STDERR, "FAIL: {$message} (Expected: " . var_export( $expected, true ) . ', Got: ' . var_export( $actual, true ) . ")\n" );
			exit( 1 );
		}
		fwrite( STDOUT, "OK: {$message}\n" );
	}

	/**
	 * Resets the options and the current post the stubs read.
	 *
	 * @return void
	 */
	private function reset_state(): void {
		global $wp_options;
		$wp_options = array();

		$GLOBALS['gslider_test_current_post']           = null;
		$GLOBALS['gslider_test_current_page_id']        = 500;
		$GLOBALS['gslider_test_current_page_post_type'] = 'post';
		$GLOBALS['gslider_test_related_cats']           = array( 500 => array( 10, 20 ) );
		$GLOBALS['gslider_test_related_tags']           = array( 500 => array( 30 ) );
	}

	/**
	 * Builds the WP_Query arguments for a set of block attributes.
	 *
	 * @param array $attributes   Block attributes.
	 * @param int   $host_post_id Host post ID.
	 * @return array WP_Query arguments.
	 */
	private function args_for( array $attributes, int $host_post_id = 0 ): array {
		return PostQueryBuilder::build_query_args( PostQueryBuilder::parse_query_options( $attributes, $host_post_id ), $host_post_id );
	}

	/**
	 * Runs every test.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		$this->test_query_bounds_and_sticky_post_modes();
		$this->test_allowlists_for_post_types_orderby_and_meta();
		$this->test_related_posts_query();
		$this->test_related_posts_without_a_post();
		$this->test_products_keep_to_the_catalog();
		$this->test_hand_picked_posts_query();
		$this->test_meta_compare_operators_reach_query();

		echo "\nAll PostQueryBuilder unit tests passed successfully!\n";
	}

	/**
	 * The posts count and offset stay in bounds; sticky posts are excluded or shown alone.
	 *
	 * @return void
	 */
	public function test_query_bounds_and_sticky_post_modes(): void {
		global $wp_options;
		$this->reset_state();

		$wp_options['sticky_posts'] = array( 88, 99 );
		$low                        = $this->args_for(
			array(
				'postsPerPage' => -5,
				'offset'       => -10,
				'excludePosts' => '11,12',
				'stickyPosts'  => 'exclude',
			)
		);
		$this->assert_same( 1, $low['posts_per_page'], 'A negative posts count becomes 1' );
		$this->assert_true( ! isset( $low['offset'] ), 'A negative offset is left out' );
		$this->assert_same( array( 11, 12, 88, 99 ), $low['post__not_in'], 'Sticky exclude adds the sticky posts to the excluded posts' );
		$this->assert_same( true, $low['ignore_sticky_posts'] ?? null, 'The standard query ignores sticky ordering' );

		$this->reset_state();
		$high = $this->args_for(
			array(
				'postsPerPage' => array( 'Desktop' => 500 ),
				'offset'       => array( 'Desktop' => 999 ),
			)
		);
		$this->assert_same( 30, $high['posts_per_page'], 'The posts count is at most 30' );
		$this->assert_same( 100, $high['offset'], 'The offset is at most 100' );

		$only = $this->args_for( array( 'stickyPosts' => 'only' ) );
		$this->assert_same( array( 0 ), $only['post__in'], 'Sticky only without sticky posts matches nothing' );

		$wp_options['sticky_posts'] = array( 7, 8 );
		$this->assert_same( array( 7, 8 ), $this->args_for( array( 'stickyPosts' => 'only' ) )['post__in'], 'Sticky only queries the sticky posts' );
		$this->assert_same( 6, $this->args_for( array() )['posts_per_page'], 'The default posts count is 6' );
	}

	/**
	 * Unsafe values fall back to safe defaults and valid ones are kept.
	 *
	 * @return void
	 */
	public function test_allowlists_for_post_types_orderby_and_meta(): void {
		$this->reset_state();

		$args = $this->args_for(
			array(
				'postType'    => 'internal_secret',
				'orderBy'     => 'sql_injection',
				'order'       => 'INVALID_ORDER',
				'metaKey'     => 'views',
				'metaValue'   => '10',
				'metaCompare' => 'REGEXP_DROP',
			)
		);
		$this->assert_same( 'post', $args['post_type'], 'A post type that is not viewable falls back to post' );
		$this->assert_same( 'date', $args['orderby'], 'An unknown order by falls back to date' );
		$this->assert_same( 'DESC', $args['order'], 'An unknown order falls back to DESC' );
		$this->assert_same( '=', $args['meta_query'][0]['compare'], 'An unknown operator falls back to =' );

		$valid = $this->args_for(
			array(
				'postType'    => 'portfolio',
				'orderBy'     => 'meta_value_num',
				'order'       => 'asc',
				'metaKey'     => 'rank',
				'metaCompare' => 'exists',
			)
		);
		$this->assert_same( 'portfolio', $valid['post_type'], 'A viewable custom post type is kept' );
		$this->assert_same( 'meta_value_num', $valid['orderby'], 'Custom field order is kept with a field key' );
		$this->assert_same( 'ASC', $valid['order'], 'The order is upper-cased' );
		$this->assert_same( 'EXISTS', $valid['meta_query'][0]['compare'], 'The operator is upper-cased' );
		$this->assert_same( 'rank', $valid['meta_key'], 'meta_key is set for custom field order' );
		$this->assert_same( 'ID', $this->args_for( array( 'orderBy' => 'id' ) )['orderby'], 'Order by id becomes ID' );
		$this->assert_same( 'date', $this->args_for( array( 'orderBy' => 'meta_value' ) )['orderby'], 'Custom field order without a field key falls back to date' );
	}

	/**
	 * Related posts share a category or tag with the current post.
	 *
	 * @return void
	 */
	public function test_related_posts_query(): void {
		$this->reset_state();

		$related = $this->args_for(
			array(
				'useRelatedPostsQuery' => true,
				'relatedPostsTaxonomy' => 'both',
				'orderBy'              => 'meta_value',
				'metaKey'              => 'views',
				'excludePosts'         => '12, 500',
			)
		);
		$this->assert_same( 'date', $related['orderby'], 'Related posts fall back from custom field order to date' );
		$this->assert_same( 'OR', $related['tax_query']['relation'], 'Categories and tags are joined with OR' );
		$this->assert_same( array( 10, 20 ), $related['tax_query'][0]['terms'], 'The current post categories are matched' );
		$this->assert_same( array( 30 ), $related['tax_query'][1]['terms'], 'The current post tags are matched' );
		$this->assert_same( array( 500, 12 ), array_values( $related['post__not_in'] ), 'The current post and the excluded posts are left out once each' );
		$this->assert_same( true, $related['ignore_sticky_posts'] ?? null, 'Related posts ignore sticky ordering' );

		$category = $this->args_for( array( 'useRelatedPostsQuery' => true ) );
		$this->assert_same( 'category', $category['tax_query'][0]['taxonomy'] ?? null, 'Related posts match categories by default' );
		$this->assert_true( ! isset( $category['tax_query']['relation'] ), 'One taxonomy needs no relation' );

		$GLOBALS['gslider_test_related_cats'] = array();
		$GLOBALS['gslider_test_related_tags'] = array();
		$empty                                = $this->args_for(
			array(
				'useRelatedPostsQuery' => true,
				'relatedPostsTaxonomy' => 'both',
			)
		);
		$this->assert_same( array( 0 ), $empty['post__in'], 'A current post without terms matches nothing' );

		$this->reset_state();
		$GLOBALS['gslider_test_related_cats'][ 42 ] = array( 5 );
		$host                                       = $this->args_for( array( 'useRelatedPostsQuery' => true ), 42 );
		$this->assert_same( array( 5 ), $host['tax_query'][0]['terms'], 'A host post ID wins over the loop post' );
		$this->assert_same( array( 42 ), array_values( $host['post__not_in'] ), 'The host post is left out' );
	}

	/**
	 * Where no post can be related to, the block runs the query it has with the setting off.
	 *
	 * @return void
	 */
	public function test_related_posts_without_a_post(): void {
		$normal  = array(
			'categories'   => array( 7 ),
			'searchQuery'  => 'slider',
			'orderBy'      => 'meta_value',
			'metaKey'      => 'views',
			'postsPerPage' => array( 'Desktop' => 4 ),
		);
		$related = array( 'useRelatedPostsQuery' => true ) + $normal;
		$picked  = array( 'includePosts' => '3,1,2,9' );

		// A page has no categories and tags.
		$this->reset_state();
		$GLOBALS['gslider_test_current_page_post_type'] = 'page';
		$expected                                       = $this->args_for( $normal );
		$this->assert_same( array( 7 ), $expected['tax_query'][0]['terms'] ?? null, 'The normal query has its category filter' );
		foreach ( array( 'category', 'post_tag', 'both' ) as $taxonomy ) {
			$this->assert_same( $expected, $this->args_for( array( 'relatedPostsTaxonomy' => $taxonomy ) + $related ), "A page runs the normal query, by $taxonomy" );
		}
		$this->assert_same( $expected, $this->args_for( $related, 42 ), 'A host page runs the normal query' );
		$this->assert_same( $this->args_for( $picked ), $this->args_for( array( 'useRelatedPostsQuery' => true ) + $picked ), 'A page shows the hand-picked posts' );
		$this->assert_same( 4, PostQueryBuilder::parse_query_options( array( 'useRelatedPostsQuery' => true ) + $picked )['posts_per_page'], 'All hand-picked posts count' );

		// A 404 page has no post.
		$this->reset_state();
		$GLOBALS['gslider_test_current_page_id'] = 0;
		$this->assert_same( $expected, $this->args_for( $related ), 'A 404 page runs the normal query' );

		// A list: WordPress sets its first post before the loop and leaves its last one after it.
		$this->reset_state();
		$first = (object) array( 'ID' => 500 );
		$last  = (object) array( 'ID' => 500 );
		$query               = new WP_Query();
		$query->posts        = array( $first, $last );
		$GLOBALS['wp_query'] = $query;
		$is_related          = function () use ( $related ): bool {
			return array( 10, 20 ) === ( $this->args_for( $related )['tax_query'][0]['terms'] ?? null );
		};

		foreach ( array( 'before' => $first, 'after' => $last ) as $when => $post ) {
			$GLOBALS['post'] = $post;
			$this->assert_same( $expected, $this->args_for( $related ), "A list runs the normal query $when its loop" );
		}

		$query->in_the_loop = true;
		$this->assert_true( $is_related(), 'Inside the loop of a list, a post has related posts' );

		$query->in_the_loop = false;
		$GLOBALS['post']    = clone $first;
		$this->assert_true( $is_related(), 'Inside another loop, a post has related posts' );

		$GLOBALS['post'] = $first;
		$query->single   = true;
		$this->assert_true( $is_related(), 'A single post has related posts outside the loop, as in a header' );

		unset( $GLOBALS['wp_query'], $GLOBALS['post'] );
		$this->reset_state();
	}

	/**
	 * Hand-picked posts replace the filters and keep the order they were picked in.
	 *
	 * @return void
	 */
	public function test_hand_picked_posts_query(): void {
		$this->reset_state();

		$args_for = static function ( array $attributes, int $host_post_id = 0 ): array {
			return PostQueryBuilder::build_query_args( PostQueryBuilder::parse_query_options( $attributes ), $host_post_id );
		};

		// 1. Every filter is set, and none of them reaches the query once posts are picked.
		$filters = array(
			'postType'            => 'post',
			'postsPerPage'        => array( 'Desktop' => 2 ),
			'categories'          => array( 10 ),
			'tags'                => array( 30 ),
			'authors'             => array( 7 ),
			'taxonomyQuery'       => array( 'genre' => array( 4 ) ),
			'excludePosts'        => '12',
			'offset'              => array( 'Desktop' => 5 ),
			'searchQuery'         => 'carousel',
			'stickyPosts'         => 'only',
			'dateRange'           => 'last_7_days',
			'metaKey'             => 'price',
			'metaValue'           => '10',
			'metaCompare'         => '<',
			'excludeCurrentPost'  => false,
		);
		$picked  = $args_for( $filters + array( 'includePosts' => '12, 7,abc,7,-3,0,12,4.5, 9 ' ) );
		$this->assert_same( array( 12, 7, 9 ), $picked['post__in'], 'Picked IDs keep their order, lose duplicates, and drop text, negative, zero and decimal values' );
		$this->assert_same( 3, $picked['posts_per_page'], 'Every picked post is shown, whatever the posts count says' );
		$this->assert_same( 'publish', $picked['post_status'], 'Picked posts must be published' );
		$this->assert_same( 'post', $picked['post_type'], 'Picked posts must be of the block post type' );
		$this->assert_same( true, $picked['ignore_sticky_posts'], 'Sticky posts are not moved to the front of picked posts' );
		foreach ( array( 'tax_query', 'author__in', 'author__not_in', 'offset', 's', 'date_query', 'meta_query', 'meta_key', 'post__not_in' ) as $unused ) {
			$this->assert_true( ! array_key_exists( $unused, $picked ), 'Picked posts ignore the ' . $unused . ' filter' );
		}
		$this->assert_same( 'date', $picked['orderby'], 'The default date order is kept for picked posts' );

		// 2. Without picked posts the same filters build exactly the query they built before.
		$unpicked = $args_for( $filters );
		$this->assert_same( $unpicked, $args_for( $filters + array( 'includePosts' => '' ) ), 'An empty pick list leaves the filtered query unchanged' );
		$this->assert_same( $unpicked, $args_for( $filters + array( 'includePosts' => ' , ,abc,-1,0' ) ), 'A pick list without a valid ID leaves the filtered query unchanged' );
		$this->assert_same( $unpicked, $args_for( $filters + array( 'includePosts' => array( 'nested' => array( 3 ) ) ) ), 'A nested value is not read as a pick list' );
		$this->assert_true( isset( $unpicked['tax_query'], $unpicked['s'], $unpicked['meta_query'] ), 'The filtered query still uses its filters' );

		// 3. Order By.
		$selected = $args_for( array( 'includePosts' => '5,3,8', 'orderBy' => 'post__in' ) );
		$this->assert_same( 'post__in', $selected['orderby'], 'Selected Order keeps the order of picking' );
		$this->assert_same( 'date', $args_for( array( 'orderBy' => 'post__in' ) )['orderby'], 'Selected Order without picked posts falls back to date' );
		$this->assert_same( 'title', $args_for( array( 'includePosts' => '5,3', 'orderBy' => 'title', 'order' => 'asc' ) )['orderby'], 'Picked posts can be ordered by title' );
		$this->assert_same( 'date', $args_for( array( 'includePosts' => '5,3', 'orderBy' => 'relevance' ) )['orderby'], 'Relevance needs a search term, so picked posts fall back to date' );
		$this->assert_same( 'date', $args_for( array( 'includePosts' => '5,3', 'orderBy' => 'meta_value', 'metaKey' => 'price' ) )['orderby'], 'Custom field order does not apply to picked posts' );

		// 4. Input shapes and the cap.
		$this->assert_same( array( 5, 6 ), $args_for( array( 'includePosts' => array( 5, '6', 'x', null, true, array( 7 ) ) ) )['post__in'], 'An array of IDs is read, skipping values that are not IDs' );
		$many = $args_for( array( 'includePosts' => implode( ',', range( 1, 40 ) ) ) );
		$this->assert_same( range( 1, 30 ), $many['post__in'], 'At most 30 posts are picked, the first 30' );
		$this->assert_same( 30, $many['posts_per_page'], 'The count follows the capped pick list' );

		// 5. Exclude Current Post still applies.
		$without_current = $args_for( array( 'includePosts' => '10,20,30', 'excludeCurrentPost' => true ), 20 );
		$this->assert_same( array( 10, 30 ), $without_current['post__in'], 'The current post is removed from the picked posts' );
		$this->assert_same( 2, $without_current['posts_per_page'], 'The count drops with the removed current post' );
		$only_current = $args_for( array( 'includePosts' => '20', 'excludeCurrentPost' => true ), 20 );
		$this->assert_same( array( 0 ), $only_current['post__in'], 'When the current post was the only pick, nothing is shown instead of every post' );
		$GLOBALS['gslider_test_current_page_id'] = 30;
		$this->assert_same( array( 10, 20 ), $args_for( array( 'includePosts' => '10,20,30', 'excludeCurrentPost' => true ) )['post__in'], 'Without a host ID the current post comes from the loop' );
		$GLOBALS['gslider_test_current_page_id'] = 500;
		$this->assert_same( array( 10, 20 ), $args_for( array( 'includePosts' => '10,20', 'excludeCurrentPost' => false ), 20 )['post__in'], 'The current post stays when Exclude Current Post is off' );

		// 6. Related posts mode wins over picked posts.
		$related = $args_for(
			array(
				'includePosts'         => '10,20',
				'useRelatedPostsQuery' => true,
				'orderBy'              => 'post__in',
			),
			500
		);
		$this->assert_true( isset( $related['tax_query'] ) && ! isset( $related['post__in'] ), 'Related posts mode ignores picked posts' );
		$this->assert_same( 'date', $related['orderby'], 'Selected Order falls back to date in related posts mode' );
		$this->assert_same( 6, $related['posts_per_page'], 'Related posts mode keeps the posts count' );
	}

	/**
	 * Every custom field comparison operator reaches the meta query unchanged.
	 *
	 * `<` and `<=` used to become `=`, because sanitize_text_field() encoded `<` before the allowlist check.
	 *
	 * @return void
	 */
	public function test_meta_compare_operators_reach_query(): void {
		$this->reset_state();

		foreach ( array( '=', '!=', '>', '>=', '<', '<=', 'LIKE', 'NOT LIKE', 'EXISTS', 'NOT EXISTS' ) as $operator ) {
			$args = PostQueryBuilder::build_query_args(
				PostQueryBuilder::parse_query_options(
					array(
						'metaKey'     => 'price',
						'metaValue'   => '10',
						'metaCompare' => $operator,
					)
				)
			);
			$this->assert_same( $operator, $args['meta_query'][0]['compare'] ?? null, "metaCompare '{$operator}' reaches the meta query" );
		}

		$this->assert_same( '<=', PostQueryBuilder::parse_query_options( array( 'metaCompare' => ' <= ' ) )['meta_compare'], 'A padded operator is trimmed' );
		$this->assert_same( 'LIKE', PostQueryBuilder::parse_query_options( array( 'metaCompare' => 'like' ) )['meta_compare'], 'A lowercase operator is upper-cased' );
		foreach ( array( '&lt;', '<script>', 'REGEXP', array( '<' ) ) as $invalid ) {
			$this->assert_same( '=', PostQueryBuilder::parse_query_options( array( 'metaCompare' => $invalid ) )['meta_compare'], 'Operator ' . wp_json_encode( $invalid ) . ' falls back to =' );
		}
	}

	/**
	 * A query of products gets WooCommerce's catalog rules; other post types
	 * are left alone, and the block's own tax query keeps its relation in a
	 * group of its own.
	 *
	 * @return void
	 */
	public function test_products_keep_to_the_catalog(): void {
		global $wp_options;
		$this->reset_state();

		$plain = PostQueryBuilder::with_product_visibility( array( 'post_type' => 'product' ) );
		$this->assert_same( 'product_visibility', $plain['tax_query'][0]['taxonomy'] ?? null, 'Products leave out the ones hidden from the catalog' );
		$this->assert_same( 'NOT IN', $plain['tax_query'][0]['operator'] ?? null, 'with a NOT IN rule' );
		$this->assert_same( true, in_array( 'exclude-from-catalog', (array) ( $plain['tax_query'][0]['terms'] ?? array() ), true ), 'of the exclude-from-catalog term' );

		$wp_options['woocommerce_hide_out_of_stock_items'] = 'yes';
		$hidden = PostQueryBuilder::with_product_visibility( array( 'post_type' => 'product' ) );
		$this->assert_same( true, in_array( 'outofstock', (array) ( $hidden['tax_query'][0]['terms'] ?? array() ), true ), 'and sold-out products when the store hides them' );
		unset( $wp_options['woocommerce_hide_out_of_stock_items'] );

		$related = array(
			'post_type' => 'product',
			'tax_query' => array(
				array( 'taxonomy' => 'product_cat', 'terms' => array( 3 ) ),
				array( 'taxonomy' => 'product_tag', 'terms' => array( 4 ) ),
				'relation' => 'OR',
			),
		);
		$grouped = PostQueryBuilder::with_product_visibility( $related )['tax_query'];
		$this->assert_same( 'AND', $grouped['relation'] ?? null, 'The block\'s filters and the catalog rule must both hold' );
		$this->assert_same( $related['tax_query'], $grouped[0] ?? null, 'The block\'s OR group is kept whole' );
		$this->assert_same( 'product_visibility', $grouped[1]['taxonomy'] ?? null, 'The catalog rule sits beside it' );

		$post = array( 'post_type' => 'post', 'tax_query' => array( array( 'taxonomy' => 'category' ) ) );
		$this->assert_same( $post, PostQueryBuilder::with_product_visibility( $post ), 'Other post types are left alone' );
	}
}

try {
	( new PostQueryBuilderTest() )->run_all_tests();
} finally {
	restore_error_handler();
}
