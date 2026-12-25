<?php
/**
 * Product query builder.
 *
 * Turns the query attributes of the Product Carousel block (source, count,
 * offset, order, categories, tags, hand-picked products and the out-of-stock
 * toggle) into sanitized options and WP_Query arguments that follow
 * WooCommerce's catalog rules.
 *
 * @package GSlider\Query
 * @since   1.2.4
 */

namespace GSlider\Query;

use GSlider\Utils\Helper;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( ProductQueryBuilder::class, false ) ) {

    /**
     * Builds sanitized product query options and WP_Query arguments.
     *
     * Why WP_Query arguments and not wc_get_products(): wc_get_products() has
     * no on-sale flag and no popularity or rating order, and it cannot take
     * WooCommerce's own catalog visibility tax query. WooCommerce's Products
     * shortcode and Product Collection block build WP_Query arguments the
     * same way: the visibility and stock rules come from
     * WC()->query->get_tax_query(), sales from wc_get_product_ids_on_sale()
     * and featured products from the `featured` product_visibility term. So
     * catalog-hidden products never appear, and out-of-stock products follow
     * the store setting unless the block hides them as well.
     *
     * Random order is chosen when the page is rendered. On a cached page it
     * only changes when the cache is rebuilt.
     *
     * @since 1.2.4
     */
    class ProductQueryBuilder {

        /**
         * Product sources this builder supports.
         *
         * @since 1.2.4
         *
         * @var string[]
         */
        public const SOURCES = array( 'latest', 'featured', 'on_sale', 'best_selling', 'top_rated', 'related', 'upsells', 'cross_sells', 'category', 'tag', 'brand', 'taxonomy', 'picked', 'sku', 'recently_viewed', 'in_cart' );

        /**
         * Sources the visitor's browser fills in after the page loads: the
         * page renders their fallback source, or no product.
         *
         * @since 1.2.4
         *
         * @var string[]
         */
        public const CLIENT_SOURCES = array( 'recently_viewed', 'in_cart' );

        /**
         * Sources of products chosen one by one, hand-picked or by SKU: they
         * show every product found in the order given, and the filters
         * leave them as chosen.
         *
         * @since 1.2.4
         *
         * @var string[]
         */
        public const CHOSEN_SOURCES = array( 'picked', 'sku' );

        /**
         * Product taxonomies with their own controls, never offered as another
         * taxonomy; product attributes (`pa_*`) have their own filter too.
         *
         * @since 1.2.4
         *
         * @var string[]
         */
        private const OWN_TAXONOMIES = array( 'product_cat', 'product_tag', 'product_brand' );

        /**
         * Sources that show products of one product: its related products,
         * upsells or cross-sells.
         *
         * @since 1.2.4
         *
         * @var string[]
         */
        public const PRODUCT_SOURCES = array( 'related', 'upsells', 'cross_sells' );

        /**
         * Sale filters: every product, products on sale only, or products not on sale.
         *
         * @since 1.2.4
         *
         * @var string[]
         */
        public const SALE_FILTERS = array( 'all', 'on_sale', 'not_on_sale' );

        /**
         * WooCommerce's product types, each shown unless it is unchecked;
         * other plugins' types are kept unless left out by slug.
         *
         * @since 1.2.4
         *
         * @var string[]
         */
        public const PRODUCT_TYPES = array( 'simple', 'variable', 'grouped', 'external' );

        /**
         * Downloadable and virtual filters: every product, only those, or none of them.
         *
         * @since 1.2.4
         *
         * @var string[]
         */
        public const FLAG_FILTERS = array( 'all', 'only', 'exclude' );

        /**
         * Publish date ranges: any time, between two dates, or the last days.
         *
         * @since 1.2.4
         *
         * @var string[]
         */
        public const PUBLISHED_RANGES = array( 'any', 'dates', 'last_days' );

        /**
         * Longest keyword read, in characters.
         *
         * @since 1.2.4
         *
         * @var int
         */
        public const MAX_KEYWORD_LENGTH = 100;

        /**
         * Most days "published in the last days" reaches back.
         *
         * @since 1.2.4
         *
         * @var int
         */
        public const MAX_LAST_DAYS = 3650;

        /**
         * What the related, upsell and cross-sell sources show when there is
         * no product: nothing, or one of the sources that need no choice.
         *
         * @since 1.2.4
         *
         * @var string[]
         */
        public const RELATED_FALLBACKS = array( 'none', 'latest', 'featured', 'on_sale', 'best_selling', 'top_rated' );

        /**
         * Allowlisted order by keys.
         *
         * @since 1.2.4
         *
         * @var string[]
         */
        public const ORDERBY = array( 'date', 'title', 'rand', 'price', 'popularity', 'rating', 'comment_count', 'modified', 'slug', 'menu_order', 'id', 'meta_value_num' );

        /**
         * Orders WooCommerce sets up, as the Store API does for the editor
         * preview, so the page and the preview order alike.
         *
         * @since 1.2.4
         *
         * @var string[]
         */
        public const CATALOG_ORDERS = array( 'price', 'popularity', 'rating', 'comment_count', 'modified', 'slug', 'menu_order', 'id' );

        /**
         * Query variable that asks query() to show featured products first;
         * it is part of the arguments, so the query cache keeps the two apart.
         *
         * @since 1.2.4
         *
         * @var string
         */
        public const FEATURED_FIRST_VAR = 'gslider_featured_first';

        /**
         * Most products one block shows.
         *
         * @since 1.2.4
         *
         * @var int
         */
        public const MAX_PRODUCTS = 30;

        /**
         * Largest offset, the same as Post Carousel's.
         *
         * @since 1.2.4
         *
         * @var int
         */
        private const MAX_OFFSET = 100;

        /**
         * Parses and sanitizes the query attributes; a missing attribute means its default.
         *
         * @since 1.2.4
         *
         * @param array $attributes Raw block attributes.
         * @return array<string, mixed> Sanitized query options.
         */
        public static function parse_query_options( array $attributes ): array {
            $source = isset( $attributes['productSource'] ) ? sanitize_key( (string) $attributes['productSource'] ) : 'latest';
            if ( ! in_array( $source, self::SOURCES, true ) ) {
                $source = 'latest';
            }

            $count  = max( 1, min( self::MAX_PRODUCTS, self::read_desktop_int( $attributes, 'productsPerPage', 6 ) ) );
            $offset = max( 0, min( self::MAX_OFFSET, self::read_desktop_int( $attributes, 'offset', 0 ) ) );

            $orderby = isset( $attributes['orderBy'] ) ? sanitize_key( (string) $attributes['orderBy'] ) : 'date';
            if ( ! in_array( $orderby, self::ORDERBY, true ) ) {
                $orderby = 'date';
            }
            // A custom field order needs a key it may read; without one, newest first.
            $order_meta_key = self::read_meta_key( $attributes['orderMetaKey'] ?? '' );
            if ( 'meta_value_num' === $orderby && '' === $order_meta_key ) {
                $orderby = 'date';
            }

            $order = strtoupper( isset( $attributes['order'] ) ? sanitize_key( (string) $attributes['order'] ) : 'desc' );
            if ( ! in_array( $order, array( 'ASC', 'DESC' ), true ) ) {
                $order = 'DESC';
            }

            $related_fallback = isset( $attributes['relatedFallback'] ) ? sanitize_key( (string) $attributes['relatedFallback'] ) : 'none';
            if ( ! in_array( $related_fallback, self::RELATED_FALLBACKS, true ) ) {
                $related_fallback = 'none';
            }

            $sale_filter = isset( $attributes['saleFilter'] ) ? sanitize_key( (string) $attributes['saleFilter'] ) : 'all';
            if ( ! in_array( $sale_filter, self::SALE_FILTERS, true ) ) {
                $sale_filter = 'all';
            }

            return array(
                'source'            => $source,
                'count'             => $count,
                'offset'            => $offset,
                'orderby'           => $orderby,
                'order'             => $order,
                'categories'        => self::read_term_ids( $attributes['productCategories'] ?? array() ),
                'tags'              => self::read_term_ids( $attributes['productTags'] ?? array() ),
                'include_products'  => PostQueryBuilder::parse_post_ids( $attributes['includeProducts'] ?? '' ),
                'skus'              => self::read_skus( $attributes['productSkus'] ?? '' ),
                'hide_out_of_stock' => ! empty( $attributes['hideOutOfStock'] ),
                'with_image_only'   => ! empty( $attributes['onlyWithImage'] ),
                'stock_statuses'    => array_values( array_intersect( array( 'instock', 'outofstock', 'onbackorder' ), array_map( 'strval', (array) ( $attributes['stockStatuses'] ?? array() ) ) ) ),
                'low_stock_only'    => ! empty( $attributes['lowStockOnly'] ),
                'filter_relation'   => 'any' === ( $attributes['filterRelation'] ?? 'all' ) ? 'any' : 'all',
                'sale_filter'       => $sale_filter,
                'order_meta_key'    => 'meta_value_num' === $orderby ? $order_meta_key : '',
                'featured_first'    => ! empty( $attributes['featuredFirst'] ),
                'keyword'           => self::read_keyword( $attributes['productKeyword'] ?? '' ),
                'price_min'         => self::read_price( $attributes['priceMin'] ?? '' ),
                'price_max'         => self::read_price( $attributes['priceMax'] ?? '' ),
                'free_products'     => in_array( $attributes['freeProducts'] ?? 'include', array( 'only', 'exclude' ), true ) ? (string) $attributes['freeProducts'] : 'include',
                'authors'           => self::read_term_ids( $attributes['productAuthors'] ?? array() ),
                'author_filter'     => 'exclude' === ( $attributes['productAuthorFilter'] ?? 'include' ) ? 'exclude' : 'include',
                'meta'              => self::read_meta( $attributes ),
                'hidden_types'      => self::read_slugs( $attributes['hiddenProductTypes'] ?? array() ),
                'exclude_cats'      => self::read_term_ids( $attributes['excludeCategories'] ?? array() ),
                'exclude_tags'      => self::read_term_ids( $attributes['excludeTags'] ?? array() ),
                'exclude_ids'       => PostQueryBuilder::parse_post_ids( $attributes['excludeProducts'] ?? '' ),
                'downloadable'      => self::read_flag_filter( $attributes['downloadableFilter'] ?? 'all' ),
                'virtual'           => self::read_flag_filter( $attributes['virtualFilter'] ?? 'all' ),
                'published'         => self::read_published( $attributes ),
                'featured_filter'   => in_array( $attributes['featuredFilter'] ?? 'all', array( 'only', 'exclude' ), true ) ? (string) $attributes['featuredFilter'] : 'all',
                'related_product'   => max( 0, self::read_desktop_int( $attributes, 'relatedProduct', 0 ) ),
                'related_fallback'  => $related_fallback,
                'attribute'         => self::read_attribute_taxonomy( $attributes['productAttribute'] ?? '' ),
                'attribute_terms'   => self::read_term_ids( $attributes['productAttributeTerms'] ?? array() ),
                'attribute_match'   => 'all' === ( $attributes['productAttributeMatch'] ?? 'any' ) ? 'all' : 'any',
                'brands'            => function_exists( 'taxonomy_exists' ) && taxonomy_exists( 'product_brand' ) ? self::read_term_ids( $attributes['productBrands'] ?? array() ) : array(),
                'taxonomy'          => self::read_other_taxonomy( $attributes['productTaxonomy'] ?? '' ),
                'taxonomy_terms'    => self::read_term_ids( $attributes['productTaxonomyTerms'] ?? array() ),
            );
        }

        /**
         * Picks the product whose related products, upsells or cross-sells
         * show.
         *
         * The product chosen in the block wins; otherwise the product of the
         * page, such as in a single product template. A product that does
         * not exist or is hidden from the shop does not count. On the cart
         * page, cross-sells come from the products in the visitor's cart and
         * `cart_cross_sells` lists them. Otherwise the fallback source
         * applies, or nothing shows.
         *
         * @since 1.2.4
         *
         * @param array $options         Options from parse_query_options().
         * @param int   $current_post_id ID of the post the block shows on, 0 when unknown.
         * @return array Options; for these sources, with `related_product` set, `cart_cross_sells` set or the fallback source.
         */
        public static function resolve_product_source( array $options, int $current_post_id ): array {
            $source = (string) ( $options['source'] ?? '' );

            // The visitor's browser fills these in; the page renders the fallback, or nothing.
            if ( in_array( $source, self::CLIENT_SOURCES, true ) ) {
                $options['client_source'] = $source;
                $fallback                   = (string) ( $options['related_fallback'] ?? 'none' );
                if ( 'none' !== $fallback && in_array( $fallback, self::RELATED_FALLBACKS, true ) ) {
                    $options['source'] = $fallback;
                } else {
                    $options['source']           = 'picked';
                    $options['include_products'] = array();
                }
                return $options;
            }

            if ( ! in_array( $source, self::PRODUCT_SOURCES, true ) ) {
                return $options;
            }

            $product_id = (int) ( $options['related_product'] ?? 0 );
            if ( $product_id <= 0 ) {
                $product_id = $current_post_id;
            }

            $product = $product_id > 0 && function_exists( 'wc_get_product' ) ? wc_get_product( $product_id ) : null;
            if ( $product && $product->is_visible() ) {
                $options['related_product'] = (int) $product->get_id();
                return $options;
            }

            $options['related_product'] = 0;

            // The visitor's cart is read on the cart page only, which WooCommerce keeps out of page caches.
            if ( 'cross_sells' === $source && function_exists( 'is_cart' ) && is_cart() && function_exists( 'WC' ) && isset( WC()->cart ) ) {
                $options['cart_cross_sells'] = array_map( 'intval', (array) WC()->cart->get_cross_sells() );
                return $options;
            }

            $fallback = (string) ( $options['related_fallback'] ?? 'none' );
            if ( 'none' !== $fallback && in_array( $fallback, self::RELATED_FALLBACKS, true ) ) {
                $options['source'] = $fallback;
            }

            return $options;
        }

        /**
         * WP_Query arguments for the shop's best sellers: published products
         * with at least one sale, most sold first, as IDs.
         *
         * Used by the Best seller badge, which reads this ranking once per block.
         *
         * @since 1.2.4
         *
         * @param int $count How many products, 1 to 100.
         * @return array
         */
        public static function best_seller_query_args( int $count ): array {
            return array(
                'post_type'           => 'product',
                'post_status'         => 'publish',
                'posts_per_page'      => max( 1, min( 100, $count ) ),
                'fields'              => 'ids',
                'no_found_rows'       => true,
                'ignore_sticky_posts' => true,
                'meta_key'            => 'total_sales', // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key -- One ranked query per block, as WooCommerce's own popularity sort.
                'orderby'             => array(
                    'meta_value_num' => 'DESC',
                    'ID'             => 'DESC',
                ),
                'meta_query'          => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query -- See above.
                    array(
                        'key'     => 'total_sales',
                        'value'   => 0,
                        'compare' => '>',
                        'type'    => 'NUMERIC',
                    ),
                ),
            );
        }

        /**
         * Builds the WP_Query arguments for the parsed options.
         *
         * A source with nothing to show (no sale, no featured product, no
         * chosen category, tag or product) matches no product, never every
         * product. Without WooCommerce it matches nothing either.
         *
         * @since 1.2.4
         *
         * @param array $options Options from parse_query_options().
         * @return array<string, mixed> Arguments ready for WP_Query.
         */
        public static function build_query_args( array $options ): array {
            $args = array(
                'post_type'           => 'product',
                'post_status'         => 'publish',
                'posts_per_page'      => (int) $options['count'],
                'orderby'             => $options['orderby'],
                'order'               => $options['order'],
                'no_found_rows'       => true,
                'ignore_sticky_posts' => true,
            );

            if ( ! function_exists( 'WC' ) || ! isset( WC()->query ) ) {
                $args['post__in'] = array( 0 );
                return $args;
            }

            $source    = (string) $options['source'];
            $is_chosen = in_array( $source, self::CHOSEN_SOURCES, true );
            $tax_query = array();

            switch ( $source ) {
                case 'featured':
                    $tax_query[] = array(
                        'taxonomy' => 'product_visibility',
                        'field'    => 'name',
                        'terms'    => 'featured',
                        'operator' => 'IN',
                    );
                    break;

                case 'on_sale':
                    $args['post__in'] = self::ids_or_none( wc_get_product_ids_on_sale() );
                    break;

                case 'best_selling':
                case 'top_rated':
                    // WooCommerce's own orders; query() applies them. The chosen categories and tags narrow the list.
                    $args['orderby'] = 'best_selling' === $source ? 'popularity' : 'rating';
                    $args['order']   = 'DESC';
                    $tax_query       = Helper::build_tax_query(
                        array(),
                        'include',
                        array(),
                        'include',
                        array(
                            'product_cat' => $options['categories'],
                            'product_tag' => $options['tags'],
                        )
                    );
                    break;

                case 'related':
                    // Products in the same category or with the same tag, as WooCommerce relates them;
                    // resolve_product_source() picked the product, which never shows in its own list.
                    $product_id       = (int) $options['related_product'];
                    $related          = $product_id > 0 ? wc_get_related_products( $product_id, (int) $options['count'] ) : array();
                    $args['post__in'] = self::ids_or_none( array_diff( array_map( 'intval', $related ), array( $product_id ) ) );
                    break;

                case 'upsells':
                case 'cross_sells':
                    // In the order set on the product, or of the cart; resolve_product_source() picked them.
                    $product = $options['related_product'] > 0 ? wc_get_product( (int) $options['related_product'] ) : null;
                    if ( $product ) {
                        $ids = 'upsells' === $source ? $product->get_upsell_ids() : $product->get_cross_sell_ids();
                    } else {
                        $ids = 'cross_sells' === $source ? ( $options['cart_cross_sells'] ?? array() ) : array();
                    }
                    $args['post__in'] = self::ids_or_none( (array) $ids );
                    $args['orderby']  = 'post__in';
                    unset( $args['order'] );
                    break;

                case 'brand':
                case 'taxonomy':
                    // Chosen brands or terms narrow every source below; as a source, nothing chosen matches nothing.
                    $chosen = 'brand' === $source ? $options['brands'] : ( '' !== $options['taxonomy'] ? $options['taxonomy_terms'] : array() );
                    if ( empty( $chosen ) ) {
                        $args['post__in'] = array( 0 );
                    }
                    break;

                case 'category':
                case 'tag':
                    $taxonomy = 'category' === $source ? 'product_cat' : 'product_tag';
                    $term_ids = 'category' === $source ? $options['categories'] : $options['tags'];
                    if ( empty( $term_ids ) ) {
                        $args['post__in'] = array( 0 );
                        break;
                    }
                    $tax_query = Helper::build_tax_query( array(), 'include', array(), 'include', array( $taxonomy => $term_ids ) );
                    break;

                case 'picked':
                case 'sku':
                    // In the order given; a variation's SKU shows its product, an unknown SKU nothing.
                    $ids                    = self::ids_or_none( 'sku' === $source ? self::product_ids_by_sku( $options['skus'] ) : $options['include_products'] );
                    $args['post__in']       = $ids;
                    $args['posts_per_page'] = count( $ids );
                    $args['orderby']        = 'post__in';
                    unset( $args['order'] );
                    break;
            }

            // Hand-picked products and a product's own lists are set lists; an offset does not apply.
            if ( ! $is_chosen && ! in_array( $source, self::PRODUCT_SOURCES, true ) && $options['offset'] > 0 ) {
                $args['offset'] = (int) $options['offset'];
            }

            // On sale only, or not on sale: narrows every source but On Sale itself.
            $sale_filter = (string) ( $options['sale_filter'] ?? 'all' );
            if ( 'on_sale' !== $source && 'all' !== $sale_filter ) {
                $args = self::filter_by_sale( $args, $sale_filter );
            }

            // A keyword and a publish date range narrow every source; picks stay as picked.
            if ( ! $is_chosen ) {
                if ( '' !== (string) ( $options['keyword'] ?? '' ) ) {
                    $args = self::narrow_to_ids( $args, self::search_ids( (string) $options['keyword'] ) );
                }
                $price_ids = self::price_ids( $options['price_min'] ?? null, $options['price_max'] ?? null, (string) ( $options['free_products'] ?? 'include' ) );
                if ( null !== $price_ids ) {
                    $args = self::narrow_to_ids( $args, $price_ids );
                }
                $date_query = self::date_query( (array) ( $options['published'] ?? array() ) );
                if ( $date_query ) {
                    $args['date_query'] = array( $date_query );
                }
            }

            // Brands and another taxonomy narrow every source, and are the brand and taxonomy sources.
            if ( ! empty( $options['brands'] ) ) {
                $tax_query[] = array(
                    'taxonomy' => 'product_brand',
                    'field'    => 'term_id',
                    'terms'    => $options['brands'],
                    'operator' => 'IN',
                );
            }
            if ( '' !== $options['taxonomy'] && ! empty( $options['taxonomy_terms'] ) ) {
                $tax_query[] = array(
                    'taxonomy' => $options['taxonomy'],
                    'field'    => 'term_id',
                    'terms'    => $options['taxonomy_terms'],
                    'operator' => 'IN',
                );
            }

            // An attribute narrows every source; with no term chosen it does not filter.
            if ( '' !== ( $options['attribute'] ?? '' ) && ! empty( $options['attribute_terms'] ) ) {
                $tax_query[] = array(
                    'taxonomy' => $options['attribute'],
                    'field'    => 'term_id',
                    'terms'    => $options['attribute_terms'],
                    'operator' => 'all' === $options['attribute_match'] ? 'AND' : 'IN',
                );
            }

            // Featured only, or not featured, with any source but the featured one and a set of picks.
            $featured = (string) ( $options['featured_filter'] ?? 'all' );
            if ( 'all' !== $featured && 'featured' !== $source && ! $is_chosen ) {
                $tax_query[] = array(
                    'taxonomy' => 'product_visibility',
                    'field'    => 'name',
                    'terms'    => 'featured',
                    'operator' => 'only' === $featured ? 'IN' : 'NOT IN',
                );
            }

            // Excluded categories and tags win over every inclusion, in every source.
            foreach ( array(
                'product_cat' => 'exclude_cats',
                'product_tag' => 'exclude_tags',
            ) as $taxonomy => $key ) {
                if ( ! empty( $options[ $key ] ) ) {
                    $tax_query[] = array(
                        'taxonomy' => $taxonomy,
                        'field'    => 'term_id',
                        'terms'    => $options[ $key ],
                        'operator' => 'NOT IN',
                    );
                }
            }

            // Unchecked product types are left out; other plugins' types stay unless left out too.
            if ( ! $is_chosen && ! empty( $options['hidden_types'] ) ) {
                $tax_query[] = array(
                    'taxonomy' => 'product_type',
                    'field'    => 'slug',
                    'terms'    => $options['hidden_types'],
                    'operator' => 'NOT IN',
                );
            }

            if ( ! empty( $options['hide_out_of_stock'] ) ) {
                $tax_query[] = array(
                    'taxonomy' => 'product_visibility',
                    'field'    => 'name',
                    'terms'    => 'outofstock',
                    'operator' => 'NOT IN',
                );
            }

            if ( 'any' === ( $options['filter_relation'] ?? 'all' ) ) {
                $tax_query = self::match_any_filter( $tax_query );
            }

            $args['tax_query'] = WC()->query->get_tax_query( $tax_query ); // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query

            // Authors and a custom field narrow every source; picks stay as picked.
            if ( ! $is_chosen ) {
                $args = array_merge( $args, Helper::build_author_query( (array) ( $options['authors'] ?? array() ), (string) ( $options['author_filter'] ?? 'include' ) ) );
                $meta = (array) ( $options['meta'] ?? array() );
                if ( '' !== (string) ( $meta['key'] ?? '' ) ) {
                    $args['meta_query'] = array_merge( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query
                        isset( $args['meta_query'] ) && is_array( $args['meta_query'] ) ? $args['meta_query'] : array(),
                        Helper::build_meta_query( (string) $meta['key'], (string) $meta['value'], (string) $meta['compare'] )
                    );
                }
            }

            // Only products with an image: the query skips the others, so the carousel still fills. Picks stay as picked.
            if ( ! empty( $options['with_image_only'] ) && ! $is_chosen ) {
                // Added to any other meta clause, which all must match.
                $args['meta_query']   = isset( $args['meta_query'] ) && is_array( $args['meta_query'] ) ? $args['meta_query'] : array(); // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query
                $args['meta_query'][] = array(
                    'key'     => '_thumbnail_id',
                    'value'   => 0,
                    'compare' => '>',
                    'type'    => 'NUMERIC',
                );
            }

            // Stock status and low stock narrow every source but a set of picks.
            if ( ! $is_chosen && ( ! empty( $options['stock_statuses'] ) || ! empty( $options['low_stock_only'] ) ) ) {
                $args['meta_query'] = isset( $args['meta_query'] ) && is_array( $args['meta_query'] ) ? $args['meta_query'] : array(); // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query
                if ( ! empty( $options['stock_statuses'] ) ) {
                    $args['meta_query'][] = array(
                        'key'     => '_stock_status',
                        'value'   => $options['stock_statuses'],
                        'compare' => 'IN',
                    );
                }
                if ( ! empty( $options['low_stock_only'] ) ) {
                    // Low stock as WooCommerce counts it: managed stock above zero, at or under the store's threshold.
                    $args['meta_query'][] = array(
                        'relation' => 'AND',
                        array(
                            'key'   => '_manage_stock',
                            'value' => 'yes',
                        ),
                        array(
                            'key'     => '_stock',
                            'value'   => array( 1, max( 1, (int) get_option( 'woocommerce_notify_low_stock_amount', 2 ) ) ),
                            'compare' => 'BETWEEN',
                            'type'    => 'NUMERIC',
                        ),
                    );
                }
            }

            // A custom field order reads its key; a product without the field does not show.
            if ( 'meta_value_num' === ( $args['orderby'] ?? '' ) ) {
                $args['meta_key'] = (string) $options['order_meta_key']; // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key
            }

            // Product types, downloadable and virtual narrow every source; picks stay as picked.
            if ( ! $is_chosen ) {
                foreach ( array(
                    'downloadable' => '_downloadable',
                    'virtual'      => '_virtual',
                ) as $flag => $key ) {
                    $clause = self::flag_clause( $key, (string) ( $options[ $flag ] ?? 'all' ) );
                    if ( $clause ) {
                        $args['meta_query']   = isset( $args['meta_query'] ) && is_array( $args['meta_query'] ) ? $args['meta_query'] : array(); // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query
                        $args['meta_query'][] = $clause;
                    }
                }
            }

            // An excluded product never shows, in any source: a set list loses it, others leave it out.
            if ( ! empty( $options['exclude_ids'] ) ) {
                $excluded = array_map( 'intval', $options['exclude_ids'] );
                if ( isset( $args['post__in'] ) ) {
                    $args['post__in'] = self::ids_or_none( array_values( array_diff( array_map( 'intval', (array) $args['post__in'] ), $excluded ) ) );
                } else {
                    $args['post__not_in'] = array_values( array_unique( array_merge( array_map( 'intval', (array) ( $args['post__not_in'] ?? array() ) ), $excluded ) ) );
                }
            }

            // Featured products first, then the chosen order; a set list keeps its own order.
            if ( ! empty( $options['featured_first'] ) && 'post__in' !== ( $args['orderby'] ?? '' ) && 'featured' !== $source && 'all' === (string) ( $options['featured_filter'] ?? 'all' ) ) {
                $args[ self::FEATURED_FIRST_VAR ] = true;
            }

            return $args;
        }

        /**
         * Keeps only the products on sale, or leaves them out. WooCommerce's
         * list of products on sale holds the variations on sale and their
         * variable products, so "not on sale" also leaves out a variable
         * product with a variation on sale. A set list of IDs is narrowed in
         * its own order.
         *
         * @since 1.2.4
         *
         * @param array  $args        Query arguments.
         * @param string $sale_filter `on_sale` or `not_on_sale`.
         * @return array Query arguments.
         */
        private static function filter_by_sale( array $args, string $sale_filter ): array {
            $on_sale = array_map( 'intval', wc_get_product_ids_on_sale() );
            if ( 'on_sale' === $sale_filter ) {
                return self::narrow_to_ids( $args, $on_sale );
            }
            if ( isset( $args['post__in'] ) ) {
                $ids              = array_map( 'intval', (array) $args['post__in'] );
                $args['post__in'] = self::ids_or_none( array_values( array_diff( $ids, $on_sale ) ) );
            } elseif ( ! empty( $on_sale ) ) {
                $args['post__not_in'] = $on_sale;
            }
            return $args;
        }

        /**
         * Match any of the term filters instead of all of them: the chosen
         * categories, tags, brands, attribute and other taxonomy terms form
         * one OR group. Visibility, stock and featured rules and every
         * exclusion still apply to all products, and WooCommerce adds its
         * own catalog rules around them.
         *
         * @since 1.2.4
         *
         * @param array $tax_query Tax query clauses.
         * @return array Tax query clauses.
         */
        public static function match_any_filter( array $tax_query ): array {
            $rules   = array();
            $filters = array();
            foreach ( $tax_query as $clause ) {
                if ( ! is_array( $clause ) ) {
                    continue;
                }
                if ( 'product_visibility' === ( $clause['taxonomy'] ?? '' ) || 'NOT IN' === ( $clause['operator'] ?? '' ) ) {
                    $rules[] = $clause;
                } else {
                    $filters[] = $clause;
                }
            }
            if ( count( $filters ) < 2 ) {
                return $tax_query;
            }
            $rules[] = array_merge( array( 'relation' => 'OR' ), $filters );
            return $rules;
        }

        /**
         * The product IDs for the options, from the query cache when it
         * holds them (see ProductQueryCache), else from the query, with
         * their posts, meta and terms loaded in a few queries.
         *
         * @since 1.2.4
         *
         * @param array $options Resolved query options.
         * @return int[] Product IDs, in order.
         */
        public static function product_ids( array $options ): array {
            $args = self::build_query_args( $options );
            $ids  = ProductQueryCache::ids(
                $options,
                $args,
                static function () use ( $options, $args ) {
                    $posts = self::query( $options, $args )->posts;
                    return array_map(
                        static function ( $post ) {
                            return (int) ( is_object( $post ) ? $post->ID : $post );
                        },
                        is_array( $posts ) ? $posts : array()
                    );
                }
            );
            // Kept IDs skip WP_Query, which loads the posts and their meta in one go: do that here.
            if ( $ids && function_exists( '_prime_post_caches' ) ) {
                _prime_post_caches( $ids, true, true );
            }
            return $ids;
        }

        /**
         * A price from a field: a number zero or above, or null when empty.
         *
         * @since 1.2.4
         *
         * @param mixed $raw Field value.
         * @return float|null
         */
        public static function read_price( $raw ): ?float {
            $raw = is_string( $raw ) || is_numeric( $raw ) ? trim( str_replace( ',', '.', (string) $raw ) ) : '';
            if ( '' === $raw || ! is_numeric( $raw ) ) {
                return null;
            }
            return max( 0.0, (float) $raw );
        }

        /**
         * Products whose price matches, as WooCommerce's price filter finds
         * them: from the product price lookup, so a variable product matches
         * when its price range meets the chosen range. Prices are in the
         * store currency; when the shop shows prices with tax but stores them
         * without, the chosen prices lose the tax first, as WooCommerce does.
         *
         * @since 1.2.4
         *
         * @param float|null $min  Lowest price, or null.
         * @param float|null $max  Highest price, or null.
         * @param string     $free `include`, `only` (free products only) or `exclude`.
         * @return int[]|null Product IDs, or null when no price filter is set.
         */
        private static function price_ids( ?float $min, ?float $max, string $free ): ?array {
            if ( 'only' === $free ) {
                $min = 0.0;
                $max = 0.0;
            } elseif ( null === $min && null === $max && 'exclude' !== $free ) {
                return null;
            }
            if ( null !== $min && null !== $max && $min > $max ) {
                list( $min, $max ) = array( $max, $min );
            }

            if ( 'only' !== $free && function_exists( 'wc_tax_enabled' ) && wc_tax_enabled() && 'incl' === get_option( 'woocommerce_tax_display_shop' ) && function_exists( 'wc_prices_include_tax' ) && ! wc_prices_include_tax() && class_exists( '\WC_Tax' ) ) {
                $rates = \WC_Tax::get_rates( (string) apply_filters( 'woocommerce_price_filter_widget_tax_class', '' ) );
                if ( $rates ) {
                    $min = null !== $min ? $min - \WC_Tax::get_tax_total( \WC_Tax::calc_inclusive_tax( $min, $rates ) ) : null;
                    $max = null !== $max ? $max - \WC_Tax::get_tax_total( \WC_Tax::calc_inclusive_tax( $max, $rates ) ) : null;
                }
            }

            global $wpdb;
            $where  = array( '1=1' );
            $values = array();
            if ( null !== $min ) {
                $where[]  = 'max_price >= %f';
                $values[] = $min;
            }
            if ( null !== $max ) {
                $where[]  = 'min_price <= %f';
                $values[] = $max;
            }
            if ( 'exclude' === $free ) {
                $where[] = 'max_price > 0';
            }
            $sql = "SELECT product_id FROM {$wpdb->wc_product_meta_lookup} WHERE " . implode( ' AND ', $where );
            // phpcs:ignore WordPress.DB.DirectDatabaseQuery, WordPress.DB.PreparedSQL.NotPrepared -- The lookup table has no API; values are prepared.
            $ids = $values ? $wpdb->get_col( $wpdb->prepare( $sql, $values ) ) : $wpdb->get_col( $sql );
            return array_map( 'intval', (array) $ids );
        }

        /**
         * Keeps only the given products: a set list of IDs is narrowed in its
         * own order; otherwise the IDs become the list.
         *
         * @since 1.2.4
         *
         * @param array $args Query arguments.
         * @param int[] $ids  Products to keep.
         * @return array Query arguments.
         */
        private static function narrow_to_ids( array $args, array $ids ): array {
            $ids = array_map( 'intval', $ids );
            if ( isset( $args['post__in'] ) ) {
                $ids = array_values( array_intersect( array_map( 'intval', (array) $args['post__in'] ), $ids ) );
            }
            $args['post__in'] = self::ids_or_none( $ids );
            return $args;
        }

        /**
         * Products that match a keyword as WooCommerce's product search finds
         * them: in the name, the short or long description, or the SKU, and a
         * variable product whose variation has the SKU.
         *
         * @since 1.2.4
         *
         * @param string $keyword Keyword from read_keyword().
         * @return int[] Product IDs.
         */
        private static function search_ids( string $keyword ): array {
            if ( ! class_exists( '\WC_Data_Store' ) ) {
                return array();
            }
            $ids = \WC_Data_Store::load( 'product' )->search_products( $keyword, '', true, false );
            return array_values( array_filter( array_map( 'intval', (array) $ids ) ) );
        }

        /**
         * The custom field filter: `key`, `value` and `compare`. A protected
         * key (one starting with an underscore, such as WooCommerce's own
         * product data) is not read, as the editor preview and the custom
         * field display do not read it either; the key is empty then.
         *
         * @since 1.2.4
         *
         * @param array $attributes Raw block attributes.
         * @return array{key: string, value: string, compare: string}
         */
        private static function read_meta( array $attributes ): array {
            $key   = self::read_meta_key( $attributes['productMetaKey'] ?? '' );
            $value = is_scalar( $attributes['productMetaValue'] ?? '' ) ? sanitize_text_field( (string) ( $attributes['productMetaValue'] ?? '' ) ) : '';

            return array(
                'key'     => $key,
                'value'   => $value,
                'compare' => Helper::sanitize_meta_compare( $attributes['productMetaCompare'] ?? '=' ),
            );
        }

        /**
         * The meta clause of a downloadable or virtual filter, on the
         * product's own WooCommerce setting (`yes` when it is set). A
         * variable product sets these per variation, so it counts as
         * neither. The editor preview reads the same clause through
         * ProductRestQuery.
         *
         * @since 1.2.4
         *
         * @param string $key    `_downloadable` or `_virtual`.
         * @param string $filter `only` or `exclude`; anything else is no filter.
         * @return array Meta clause, or an empty array.
         */
        public static function flag_clause( string $key, string $filter ): array {
            if ( 'only' === $filter ) {
                return array(
                    'key'   => $key,
                    'value' => 'yes',
                );
            }
            if ( 'exclude' === $filter ) {
                return array(
                    'relation' => 'OR',
                    array(
                        'key'     => $key,
                        'compare' => 'NOT EXISTS',
                    ),
                    array(
                        'key'     => $key,
                        'value'   => 'yes',
                        'compare' => '!=',
                    ),
                );
            }
            return array();
        }

        /**
         * A downloadable or virtual filter from FLAG_FILTERS.
         *
         * @since 1.2.4
         *
         * @param mixed $raw Raw attribute.
         * @return string Filter.
         */
        private static function read_flag_filter( $raw ): string {
            $filter = is_scalar( $raw ) ? sanitize_key( (string) $raw ) : 'all';
            return in_array( $filter, self::FLAG_FILTERS, true ) ? $filter : 'all';
        }

        /**
         * Unique slugs, such as product types to leave out.
         *
         * @since 1.2.4
         *
         * @param mixed $raw Raw attribute.
         * @return string[] Slugs.
         */
        private static function read_slugs( $raw ): array {
            if ( ! is_array( $raw ) ) {
                return array();
            }
            $slugs = array();
            foreach ( $raw as $value ) {
                $slug = is_scalar( $value ) ? sanitize_key( (string) $value ) : '';
                if ( '' !== $slug && ! in_array( $slug, $slugs, true ) ) {
                    $slugs[] = $slug;
                }
            }
            return $slugs;
        }

        /**
         * A custom field key the query may read: plain text, at most 255
         * characters, and not protected (not starting with an underscore).
         *
         * @since 1.2.4
         *
         * @param mixed $raw Raw key.
         * @return string Key, or an empty string.
         */
        private static function read_meta_key( $raw ): string {
            $key = is_scalar( $raw ) ? trim( sanitize_text_field( (string) $raw ) ) : '';
            return '' !== $key && strlen( $key ) <= 255 && ! is_protected_meta( $key, 'post' ) ? $key : '';
        }

        /**
         * The keyword, as plain text, at most MAX_KEYWORD_LENGTH characters.
         *
         * @since 1.2.4
         *
         * @param mixed $raw Raw attribute.
         * @return string Keyword, or an empty string.
         */
        private static function read_keyword( $raw ): string {
            if ( ! is_scalar( $raw ) ) {
                return '';
            }
            $keyword = trim( sanitize_text_field( (string) $raw ) );
            return function_exists( 'mb_substr' ) ? mb_substr( $keyword, 0, self::MAX_KEYWORD_LENGTH ) : substr( $keyword, 0, self::MAX_KEYWORD_LENGTH );
        }

        /**
         * The publish date range: `range` (`any`, `dates` or `last_days`),
         * `after` and `before` (valid `Y-m-d` dates or empty), and `days`.
         *
         * @since 1.2.4
         *
         * @param array $attributes Raw block attributes.
         * @return array{range: string, after: string, before: string, days: int}
         */
        private static function read_published( array $attributes ): array {
            $range = isset( $attributes['publishedRange'] ) ? sanitize_key( (string) $attributes['publishedRange'] ) : 'any';
            if ( ! in_array( $range, self::PUBLISHED_RANGES, true ) ) {
                $range = 'any';
            }
            $after  = self::read_date( $attributes['publishedAfter'] ?? '' );
            $before = self::read_date( $attributes['publishedBefore'] ?? '' );
            // Dates typed the wrong way round still make a range.
            if ( '' !== $after && '' !== $before && $after > $before ) {
                list( $after, $before ) = array( $before, $after );
            }
            $days = isset( $attributes['publishedLastDays'] ) && is_numeric( $attributes['publishedLastDays'] ) ? (int) $attributes['publishedLastDays'] : 30;

            return array(
                'range'  => $range,
                'after'  => $after,
                'before' => $before,
                'days'   => max( 1, min( self::MAX_LAST_DAYS, $days ) ),
            );
        }

        /**
         * A valid `Y-m-d` date, or an empty string.
         *
         * @since 1.2.4
         *
         * @param mixed $raw Raw date.
         * @return string
         */
        private static function read_date( $raw ): string {
            $date = is_scalar( $raw ) ? trim( (string) $raw ) : '';
            if ( ! preg_match( '/^(\d{4})-(\d{2})-(\d{2})$/', $date, $parts ) || ! checkdate( (int) $parts[2], (int) $parts[3], (int) $parts[1] ) ) {
                return '';
            }
            return $date;
        }

        /**
         * The date clause of a publish date range, in the site's timezone as
         * the publish date is stored: whole days from the start of the first
         * to the end of the last, or from this moment back the chosen days.
         *
         * @since 1.2.4
         *
         * @param array $published Range from read_published().
         * @return array Date clause, or an empty array for any time.
         */
        private static function date_query( array $published ): array {
            $clause = array(
                'column'    => 'post_date',
                'inclusive' => true,
            );
            if ( 'last_days' === ( $published['range'] ?? '' ) ) {
                $clause['after'] = wp_date( 'Y-m-d H:i:s', time() - (int) $published['days'] * DAY_IN_SECONDS );
                return $clause;
            }
            if ( 'dates' !== ( $published['range'] ?? '' ) ) {
                return array();
            }
            if ( '' !== (string) ( $published['after'] ?? '' ) ) {
                $clause['after'] = $published['after'] . ' 00:00:00';
            }
            if ( '' !== (string) ( $published['before'] ?? '' ) ) {
                $clause['before'] = $published['before'] . ' 23:59:59';
            }
            return isset( $clause['after'] ) || isset( $clause['before'] ) ? $clause : array();
        }

        /**
         * Runs the product query for the parsed options.
         *
         * The orders in CATALOG_ORDERS are WooCommerce's catalog orders, set
         * up as the Store API sets them up for the editor preview: price by
         * the lowest price of a variable product going up and its highest
         * going down, as the shop sorts; best selling and top rated by most
         * sales, or highest average rating and then most reviews; menu order
         * then title; a slug orders by `name`. WooCommerce adds some of these
         * as a `posts_clauses` filter, removed right after this query so no
         * other query of the page is reordered. Featured products first adds
         * one more such filter, for this query only.
         *
         * @since 1.2.4
         *
         * @param array      $options Options from parse_query_options().
         * @param array|null $args    Arguments already built from the options, or null to build them.
         * @return \WP_Query Query with its posts.
         */
        public static function query( array $options, ?array $args = null ): \WP_Query {
            $args     = null !== $args ? $args : self::build_query_args( $options );
            $ordering = isset( $args['orderby'] ) && is_string( $args['orderby'] ) && in_array( $args['orderby'], self::CATALOG_ORDERS, true ) ? $args['orderby'] : '';
            $featured = ! empty( $args[ self::FEATURED_FIRST_VAR ] ) ? array( self::class, 'featured_first_clauses' ) : null;

            if ( '' === $ordering || ! function_exists( 'WC' ) || ! isset( WC()->query ) ) {
                $ordering = '';
            } else {
                // The direction of a best seller or top rated list is WooCommerce's: most first.
                $ordering_args   = WC()->query->get_catalog_ordering_args( $ordering, (string) ( $args['order'] ?? 'DESC' ) );
                $args['orderby'] = 'slug' === $ordering ? 'name' : $ordering_args['orderby'];
                $args['order']   = $ordering_args['order'];
                // Many products share a review count: the product ID breaks the tie, as in the preview.
                if ( 'comment_count' === $ordering ) {
                    $args['orderby'] = self::reviews_order( $args['order'] );
                }
                if ( ! empty( $ordering_args['meta_key'] ) ) {
                    $args['meta_key'] = $ordering_args['meta_key']; // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_key
                }
            }

            if ( $featured ) {
                // After WooCommerce's own order clauses, which replace the order.
                add_filter( 'posts_clauses', $featured, 20, 2 );
            }
            try {
                return new \WP_Query( $args );
            } finally {
                if ( $featured ) {
                    remove_filter( 'posts_clauses', $featured, 20 );
                }
                if ( '' !== $ordering ) {
                    WC()->query->remove_ordering_args();
                }
            }
        }

        /**
         * The number of reviews order, with the product ID breaking a tie in
         * the same direction, so the page and the editor preview (through
         * ProductRestQuery) list tied products alike.
         *
         * @since 1.2.4
         *
         * @param string $order `ASC` or `DESC`.
         * @return array<string,string> WP_Query orderby.
         */
        public static function reviews_order( string $order ): array {
            $order = 'ASC' === strtoupper( $order ) ? 'ASC' : 'DESC';
            return array(
                'comment_count' => $order,
                'ID'            => $order,
            );
        }

        /**
         * Puts featured products first in the query that asks for it, then
         * the order it already has.
         *
         * @since 1.2.4
         *
         * @param array     $clauses  Query clauses.
         * @param \WP_Query $wp_query Query.
         * @return array Clauses.
         */
        public static function featured_first_clauses( $clauses, $wp_query ) {
            if ( ! is_array( $clauses ) || ! $wp_query instanceof \WP_Query || ! $wp_query->get( self::FEATURED_FIRST_VAR ) ) {
                return $clauses;
            }
            $term = get_term_by( 'name', 'featured', 'product_visibility' );
            if ( ! $term || empty( $term->term_taxonomy_id ) ) {
                return $clauses;
            }
            global $wpdb;
            $clauses['join']   .= $wpdb->prepare( " LEFT JOIN {$wpdb->term_relationships} AS gslider_featured ON ( {$wpdb->posts}.ID = gslider_featured.object_id AND gslider_featured.term_taxonomy_id = %d ) ", (int) $term->term_taxonomy_id );
            $order              = trim( (string) ( $clauses['orderby'] ?? '' ) );
            $clauses['orderby'] = 'gslider_featured.object_id IS NULL ASC' . ( '' !== $order ? ', ' . $order : '' );
            return $clauses;
        }

        /**
         * Returns the IDs, or a list that matches nothing when it is empty.
         *
         * @since 1.2.4
         *
         * @param array $ids Product IDs.
         * @return int[] IDs for post__in.
         */
        private static function ids_or_none( array $ids ): array {
            $ids = array_values( array_unique( array_filter( array_map( 'intval', $ids ) ) ) );
            // post__in of [0] matches nothing, where an empty array would match every product.
            return ! empty( $ids ) ? $ids : array( 0 );
        }

        /**
         * Reads a whole number that may be stored per device; the desktop value applies.
         *
         * @since 1.2.4
         *
         * @param array  $attributes Raw block attributes.
         * @param string $key        Attribute name.
         * @param int    $fallback   Value when the attribute is missing.
         * @return int
         */
        private static function read_desktop_int( array $attributes, string $key, int $fallback ): int {
            if ( ! isset( $attributes[ $key ] ) ) {
                return $fallback;
            }

            $value = $attributes[ $key ];
            if ( is_array( $value ) ) {
                $value = $value['Desktop'] ?? $fallback;
            }

            return is_numeric( $value ) ? (int) $value : $fallback;
        }

        /**
         * Public product taxonomies, other than categories, tags, brands and
         * attributes, that a carousel can show or filter by: those another
         * plugin or the theme registers.
         *
         * @since 1.2.4
         *
         * @return string[] Taxonomy names.
         */
        public static function other_taxonomies(): array {
            $names = array();
            if ( ! function_exists( 'get_object_taxonomies' ) ) {
                return $names;
            }
            foreach ( get_object_taxonomies( 'product', 'objects' ) as $taxonomy ) {
                if ( ! empty( $taxonomy->public ) && ! in_array( $taxonomy->name, self::OWN_TAXONOMIES, true ) && 0 !== strpos( $taxonomy->name, 'pa_' ) ) {
                    $names[] = $taxonomy->name;
                }
            }
            return $names;
        }

        /**
         * Reads another product taxonomy; one that is not public, or has its
         * own control, does not count.
         *
         * @since 1.2.4
         *
         * @param mixed $raw Attribute value.
         * @return string Taxonomy name, or an empty string.
         */
        private static function read_other_taxonomy( $raw ): string {
            $taxonomy = is_string( $raw ) ? sanitize_key( $raw ) : '';
            return '' !== $taxonomy && in_array( $taxonomy, self::other_taxonomies(), true ) ? $taxonomy : '';
        }

        /**
         * Reads a global product attribute taxonomy, such as `pa_color`.
         *
         * Only a taxonomy WooCommerce lists as a product attribute counts, as
         * in the Store API's attribute filter. A variable product holds the
         * terms of its variations, so it matches through them.
         *
         * @since 1.2.4
         *
         * @param mixed $raw Attribute value.
         * @return string Taxonomy name, or an empty string.
         */
        private static function read_attribute_taxonomy( $raw ): string {
            $taxonomy = is_string( $raw ) ? sanitize_key( $raw ) : '';
            if ( '' === $taxonomy || ! function_exists( 'wc_get_attribute_taxonomy_names' ) ) {
                return '';
            }

            return in_array( $taxonomy, wc_get_attribute_taxonomy_names(), true ) ? $taxonomy : '';
        }

        /**
         * Reads a comma-separated list of SKUs: trimmed, without empty or
         * repeated entries, at most MAX_PRODUCTS.
         *
         * @since 1.2.4
         *
         * @param mixed $raw Attribute value.
         * @return string[] SKUs in the order given.
         */
        private static function read_skus( $raw ): array {
            if ( ! is_string( $raw ) || '' === trim( $raw ) ) {
                return array();
            }

            $skus = array();
            foreach ( explode( ',', $raw ) as $sku ) {
                $sku = trim( sanitize_text_field( $sku ) );
                if ( '' !== $sku && ! in_array( $sku, $skus, true ) ) {
                    $skus[] = $sku;
                }
            }

            return array_slice( $skus, 0, self::MAX_PRODUCTS );
        }

        /**
         * Product IDs of SKUs, in their order. A variation's SKU gives its
         * parent product; an unknown SKU gives nothing; a product found
         * twice shows once.
         *
         * @since 1.2.4
         *
         * @param string[] $skus SKUs.
         * @return int[] Product IDs.
         */
        public static function product_ids_by_sku( array $skus ): array {
            $ids = array();
            if ( ! function_exists( 'wc_get_product_id_by_sku' ) ) {
                return $ids;
            }

            foreach ( $skus as $sku ) {
                $id      = (int) wc_get_product_id_by_sku( (string) $sku );
                $product = $id > 0 ? wc_get_product( $id ) : null;
                if ( $product && $product->is_type( 'variation' ) ) {
                    $id = (int) $product->get_parent_id();
                }
                if ( $id > 0 && ! in_array( $id, $ids, true ) ) {
                    $ids[] = $id;
                }
            }

            return $ids;
        }

        /**
         * Reads positive term IDs from an attribute.
         *
         * @since 1.2.4
         *
         * @param mixed $raw Attribute value.
         * @return int[] Term IDs.
         */
        private static function read_term_ids( $raw ): array {
            if ( ! is_array( $raw ) ) {
                return array();
            }

            $ids = array_filter(
                array_map( 'intval', $raw ),
                static function ( $id ) {
                    return $id > 0;
                }
            );

            return array_values( array_unique( $ids ) );
        }
    }
}
