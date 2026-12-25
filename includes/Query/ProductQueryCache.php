<?php
/**
 * Product Carousel query cache: the product IDs of each block query, kept
 * for a short time and dropped when the catalog changes.
 *
 * @package GSlider
 * @since 1.2.4
 */

namespace GSlider\Query;

use GSlider\Interfaces\Registrable;
use GSlider\Traits\SingletonTrait;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( '\GSlider\Query\ProductQueryCache', false ) ) {

    /**
     * Ordering by sales or rating reads meta for the whole catalog, so a page
     * without a page cache would run it on every view. The IDs of each query
     * are kept in a transient named by the query and a catalog version; any
     * change to a product, its stock, price, sale, terms, sales count or
     * reviews moves the version on, so the next render queries again. Old
     * entries expire on their own.
     *
     * Never cached: random order, the visitor's cart cross-sells, and the
     * products the browser fills in (they never reach the query). The filter
     * `gslider_product_carousel_query_cache` turns the cache off.
     */
    final class ProductQueryCache implements Registrable {

        use SingletonTrait;

        /** Option holding the catalog version. */
        public const VERSION_OPTION = 'gslider_product_query_version';

        /** Transient name prefix. */
        public const PREFIX = 'gslider_pq_';

        /** Whether the version moved on in this request already. */
        private static bool $flushed = false;

        /**
         * Hooks every catalog change that can change which products a block shows.
         *
         * @since 1.2.4
         *
         * @return void
         */
        public function register(): void {
            $flush = array( self::class, 'flush' );
            foreach ( array(
                'woocommerce_new_product',
                'woocommerce_update_product',
                'woocommerce_delete_product',
                'woocommerce_trash_product',
                'woocommerce_new_product_variation',
                'woocommerce_update_product_variation',
                'woocommerce_delete_product_variation',
                'woocommerce_product_set_stock',
                'woocommerce_variation_set_stock',
                'woocommerce_product_set_stock_status',
                'woocommerce_variation_set_stock_status',
                'woocommerce_product_set_visibility',
                'wc_after_products_starting_sales',
                'wc_after_products_ending_sales',
                'woocommerce_recorded_sales',
                'woocommerce_reduce_order_stock',
                'woocommerce_restore_order_stock',
            ) as $hook ) {
                add_action( $hook, $flush );
            }
            add_action( 'wp_update_comment_count', array( self::class, 'flush_for_post' ) );
            add_action( 'set_object_terms', array( self::class, 'flush_for_post' ) );
            add_action( 'trashed_post', array( self::class, 'flush_for_post' ) );
            add_action( 'untrashed_post', array( self::class, 'flush_for_post' ) );
            add_action( 'edited_term', array( self::class, 'flush_for_term' ), 10, 3 );
            add_action( 'delete_term', array( self::class, 'flush_for_term' ), 10, 3 );
        }

        /**
         * Whether a query may be cached.
         *
         * @since 1.2.4
         *
         * @param array $options Resolved query options.
         * @return bool
         */
        public static function cacheable( array $options ): bool {
            if ( 'rand' === ( $options['orderby'] ?? '' ) || isset( $options['cart_cross_sells'] ) ) {
                return false;
            }
            // "Published in the last days" moves with the clock, so its arguments differ on every request.
            if ( 'last_days' === ( $options['published']['range'] ?? '' ) ) {
                return false;
            }
            /**
             * Filters whether Product Carousel keeps its product queries in a transient.
             *
             * @since 1.2.4
             *
             * @param bool  $enabled Whether to cache. Default true.
             * @param array $options Resolved query options.
             */
            return (bool) apply_filters( 'gslider_product_carousel_query_cache', true, $options );
        }

        /**
         * The transient name for query arguments, in the current catalog
         * version, the running GSlider and WooCommerce versions and the
         * language of the request. An update
         * of either can change what the same arguments return (WooCommerce
         * orders by price, popularity and rating through its own clauses), so
         * results cached before it are not read after it.
         *
         * @since 1.2.4
         *
         * @param array $args WP_Query arguments.
         * @return string
         */
        public static function key( array $args ): string {
            $versions = ( defined( 'GSLIDER_VERSION' ) ? (string) GSLIDER_VERSION : '' ) . '|' . ( defined( 'WC_VERSION' ) ? (string) WC_VERSION : '' );
            return self::PREFIX . md5( (string) wp_json_encode( $args ) . '|' . (string) get_option( self::VERSION_OPTION, '0' ) . '|' . $versions . '|' . self::language() );
        }

        /**
         * The language of the request. A multilingual plugin narrows product
         * queries to the current language after the arguments are built, so
         * the same arguments return other products in another language. WPML
         * and Polylang both answer `wpml_current_language`; the locale covers
         * plugins that only switch it.
         *
         * @since 1.2.4
         *
         * @return string
         */
        private static function language(): string {
            $language = apply_filters( 'wpml_current_language', null ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- WPML's API filter, which Polylang also answers.
            return ( is_scalar( $language ) ? (string) $language : '' ) . '|' . ( function_exists( 'get_locale' ) ? (string) get_locale() : '' );
        }

        /**
         * How long a query is kept, in seconds.
         *
         * @since 1.2.4
         *
         * @return int
         */
        public static function ttl(): int {
            /**
             * Filters how long Product Carousel keeps a product query, in seconds.
             *
             * @since 1.2.4
             *
             * @param int $seconds Default 15 minutes.
             */
            return max( 1, (int) apply_filters( 'gslider_product_carousel_query_cache_ttl', 15 * 60 ) );
        }

        /**
         * The product IDs of a query: kept ones when the query is cacheable,
         * otherwise the query's own.
         *
         * @since 1.2.4
         *
         * @param array    $options Resolved query options.
         * @param array    $args    WP_Query arguments of the options.
         * @param callable $run     Runs the query and returns its IDs.
         * @return int[]
         */
        public static function ids( array $options, array $args, callable $run ): array {
            if ( ! self::cacheable( $options ) ) {
                return (array) $run();
            }
            $key  = self::key( $args );
            $kept = get_transient( $key );
            if ( is_array( $kept ) ) {
                return array_map( 'intval', $kept );
            }
            $ids = array_map( 'intval', (array) $run() );
            set_transient( $key, $ids, self::ttl() );
            return $ids;
        }

        /**
         * Moves the catalog version on, once per request.
         *
         * @since 1.2.4
         *
         * @return void
         */
        public static function flush(): void {
            if ( self::$flushed ) {
                return;
            }
            self::$flushed = true;
            update_option( self::VERSION_OPTION, (string) microtime( true ), true );
        }

        /**
         * Moves the version on when the post is a product or a variation.
         *
         * @since 1.2.4
         *
         * @param int $post_id Post ID.
         * @return void
         */
        public static function flush_for_post( $post_id ): void {
            if ( in_array( get_post_type( (int) $post_id ), array( 'product', 'product_variation' ), true ) ) {
                self::flush();
            }
        }

        /**
         * Moves the version on when a product term changes.
         *
         * @since 1.2.4
         *
         * @param int    $term_id  Term ID.
         * @param int    $tt_id    Term taxonomy ID.
         * @param string $taxonomy Taxonomy.
         * @return void
         */
        public static function flush_for_term( $term_id, $tt_id, $taxonomy ): void {
            unset( $term_id, $tt_id );
            if ( function_exists( 'is_object_in_taxonomy' ) && is_object_in_taxonomy( 'product', (string) $taxonomy ) ) {
                self::flush();
            }
        }

        /**
         * Forgets that this request already moved the version on (tests).
         *
         * @since 1.2.4
         *
         * @return void
         */
        public static function reset_request(): void {
            self::$flushed = false;
        }
    }
}
