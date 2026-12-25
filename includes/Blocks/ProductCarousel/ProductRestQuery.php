<?php
/**
 * Product Carousel filters in the core REST route of products: authors,
 * downloadable and virtual products, and a stable reviews order.
 *
 * @package GSlider
 * @since 1.2.4
 */

namespace GSlider\Blocks\ProductCarousel;

use GSlider\Interfaces\Registrable;
use GSlider\Query\ProductQueryBuilder;
use GSlider\Traits\SingletonTrait;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( '\GSlider\Blocks\ProductCarousel\ProductRestQuery', false ) ) {

    /**
     * WooCommerce registers products without author support, so the core
     * route `/wp/v2/product` has no `author` filter. The Product Carousel
     * editor preview finds the products of the chosen authors there, as the
     * page does with ProductQueryBuilder; this adds `author` and
     * `author_exclude`, the parameters the posts route has. Who created a
     * product is no more private than who wrote a post. It adds
     * `downloadable` and `virtual` (`only` or `exclude`), which the Store
     * API lacks, read as the page reads them (ProductQueryBuilder::flag_clause()):
     * whether a product can be downloaded or needs no shipping is public.
     * The preview also lists products by number of reviews there, with ties
     * broken as on the page.
     */
    final class ProductRestQuery implements Registrable {

        use SingletonTrait;

        /**
         * Registers the route filters.
         *
         * @since 1.2.4
         *
         * @return void
         */
        public function register(): void {
            add_filter( 'rest_product_collection_params', array( $this, 'add_params' ) );
            add_filter( 'rest_product_query', array( $this, 'apply_params' ), 10, 2 );
            // After GSlider's QueryManager, which sets the reviews order.
            add_filter( 'rest_product_query', array( $this, 'apply_reviews_order' ), 20 );
        }

        /**
         * Adds `author` and `author_exclude`, unless the route has them.
         *
         * @since 1.2.4
         *
         * @param array $params Collection parameters.
         * @return array Parameters.
         */
        public function add_params( $params ) {
            if ( ! is_array( $params ) ) {
                return $params;
            }
            foreach ( array( 'downloadable', 'virtual' ) as $flag ) {
                if ( ! isset( $params[ $flag ] ) ) {
                    $params[ $flag ] = array(
                        /* translators: %s: downloadable or virtual. */
                        'description' => sprintf( __( 'Limit result set to %s products, or leave them out.', 'gslider-blocks' ), $flag ),
                        'type'        => 'string',
                        'enum'        => array( 'only', 'exclude' ),
                    );
                }
            }
            if ( isset( $params['author'] ) ) {
                return $params;
            }
            $ids                      = array(
                'type'    => 'array',
                'items'   => array( 'type' => 'integer' ),
                'default' => array(),
            );
            $params['author']         = array( 'description' => __( 'Limit result set to products created by specific users.', 'gslider-blocks' ) ) + $ids;
            $params['author_exclude'] = array( 'description' => __( 'Ensure result set excludes products created by specific users.', 'gslider-blocks' ) ) + $ids;
            return $params;
        }

        /**
         * Breaks ties of the number of reviews order by product ID, as the
         * Product Carousel does on the page (ProductQueryBuilder::reviews_order()),
         * so the editor preview lists tied products alike.
         *
         * @since 1.2.4
         *
         * @param array $args Query arguments.
         * @return array Query arguments.
         */
        public function apply_reviews_order( $args ) {
            if ( is_array( $args ) && 'comment_count' === ( $args['orderby'] ?? '' ) ) {
                $args['orderby'] = ProductQueryBuilder::reviews_order( (string) ( $args['order'] ?? 'DESC' ) );
            }
            return $args;
        }

        /**
         * Narrows the query to downloadable or virtual products, or away from
         * them, and to, or away from, the products of the users given.
         * Products with author support already get the authors from WordPress.
         *
         * @since 1.2.4
         *
         * @param array            $args    Query arguments.
         * @param \WP_REST_Request $request Request.
         * @return array Query arguments.
         */
        public function apply_params( $args, $request ) {
            if ( ! is_array( $args ) ) {
                return $args;
            }
            foreach ( array(
                'downloadable' => '_downloadable',
                'virtual'      => '_virtual',
            ) as $flag => $key ) {
                $clause = ProductQueryBuilder::flag_clause( $key, (string) $request->get_param( $flag ) );
                if ( $clause ) {
                    $args['meta_query']   = isset( $args['meta_query'] ) && is_array( $args['meta_query'] ) ? $args['meta_query'] : array(); // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query
                    $args['meta_query'][] = $clause;
                }
            }
            if ( post_type_supports( 'product', 'author' ) ) {
                return $args;
            }
            $authors = wp_parse_id_list( (array) $request->get_param( 'author' ) );
            $exclude = wp_parse_id_list( (array) $request->get_param( 'author_exclude' ) );
            $authors = array_values( array_filter( $authors ) );
            $exclude = array_values( array_filter( $exclude ) );
            if ( $authors ) {
                $args['author__in'] = $authors;
            }
            if ( $exclude ) {
                $args['author__not_in'] = $exclude;
            }
            return $args;
        }
    }
}
