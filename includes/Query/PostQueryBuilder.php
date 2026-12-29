<?php
/**
 * Shared post query builder.
 *
 * Turns the query attributes of a post block (post type, taxonomies, authors,
 * custom fields, hand-picked and related posts, order and exclusions) into
 * sanitized options and WP_Query arguments. Used by the Post Carousel and by
 * the REST block parser, so every block that lists posts queries them the
 * same way.
 *
 * @package GSlider\Query
 * @since   1.2.3
 */

namespace GSlider\Query;

use GSlider\Utils\Helper;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( PostQueryBuilder::class, false ) ) {

    /**
     * Builds sanitized query options and WP_Query arguments from block attributes.
     *
     * @since 1.2.3
     */
    class PostQueryBuilder {

        /**
         * Allowlisted WP_Query orderby keys.
         *
         * @since 1.2.3
         *
         * @var string[]
         */
        private const ALLOWED_ORDERBY = array(
            'date',
            'title',
            'name',
            'id',
            'ID',
            'author',
            'modified',
            'relevance',
            'rand',
            'comment_count',
            'menu_order',
            'meta_value',
            'meta_value_num',
            'post__in',
        );

        /**
         * Most posts a block can hand-pick, the same cap as the posts count.
         *
         * @since 1.2.3
         *
         * @var int
         */
        private const MAX_PICKED_POSTS = 30;

        /**
         * Resolves a post type slug against registered viewable post types.
         *
         * @since 1.2.3
         *
         * @param string $candidate Raw or retrieved post type slug.
         * @param string $fallback  Fallback post type slug.
         * @return string Validated viewable post type slug.
         */
        public static function resolve_post_type( string $candidate, string $fallback = 'post' ): string {
            $sanitized = sanitize_key( $candidate );
            if ( '' === $sanitized || ! post_type_exists( $sanitized ) || ! is_post_type_viewable( $sanitized ) ) {
                return $fallback;
            }

            return $sanitized;
        }

        /**
         * Parses and sanitizes query-related attributes with bounded defaults.
         *
         * @since 1.2.3
         *
         * @param array $attributes   Raw block attributes.
         * @param int   $host_post_id Optional host post ID for REST/headless contexts without global `$post`.
         * @return array<string, mixed> Sanitized query options map.
         */
        public static function parse_query_options( array $attributes, int $host_post_id = 0 ): array {
            $default_bool_map = array(
                'Desktop' => true,
                'Tablet'  => true,
                'Mobile'  => true,
            );
            unset( $default_bool_map );

            $post_type = self::resolve_post_type(
                isset( $attributes['postType'] ) ? sanitize_text_field( (string) $attributes['postType'] ) : 'post',
                'post'
            );

            $posts_per_page = 6;
            if ( isset( $attributes['postsPerPage'] ) ) {
                if ( is_array( $attributes['postsPerPage'] ) ) {
                    $posts_per_page = isset( $attributes['postsPerPage']['Desktop'] ) ? intval( $attributes['postsPerPage']['Desktop'] ) : 6;
                } else {
                    $posts_per_page = intval( $attributes['postsPerPage'] );
                }
            }
            // Cap the count so a value like -1 cannot load every post.
            $posts_per_page = max( 1, min( 30, $posts_per_page ) );

            $offset = 0;
            if ( isset( $attributes['offset'] ) ) {
                if ( is_array( $attributes['offset'] ) ) {
                    $offset = isset( $attributes['offset']['Desktop'] ) ? intval( $attributes['offset']['Desktop'] ) : 0;
                } else {
                    $offset = intval( $attributes['offset'] );
                }
            }
            $offset = max( 0, min( 100, $offset ) );

            $related_posts_taxonomy  = isset( $attributes['relatedPostsTaxonomy'] ) ? sanitize_text_field( (string) $attributes['relatedPostsTaxonomy'] ) : 'category';
            // Without a post to relate to, the block runs its normal query, as if the setting were off.
            $use_related_posts_query = ! empty( $attributes['useRelatedPostsQuery'] ) && self::can_relate_posts( $related_posts_taxonomy, $host_post_id );
            $include_posts           = $use_related_posts_query ? array() : self::parse_post_ids( $attributes['includePosts'] ?? '' );
            $is_picked               = ! empty( $include_posts );
            if ( $is_picked ) {
                // Every picked post is shown; the posts count does not apply.
                $posts_per_page = count( $include_posts );
            }
            $meta_key                = isset( $attributes['metaKey'] ) ? sanitize_text_field( (string) $attributes['metaKey'] ) : '';
            $meta_value              = isset( $attributes['metaValue'] ) ? sanitize_text_field( (string) $attributes['metaValue'] ) : '';
            $meta_compare            = Helper::sanitize_meta_compare( $attributes['metaCompare'] ?? '=' );

            $orderby = isset( $attributes['orderBy'] ) ? sanitize_text_field( (string) $attributes['orderBy'] ) : 'date';
            if ( ! in_array( $orderby, self::ALLOWED_ORDERBY, true ) ) {
                $orderby = 'date';
            }
            if ( 'id' === $orderby ) {
                $orderby = 'ID';
            }
            if ( in_array( $orderby, array( 'meta_value', 'meta_value_num' ), true ) && ( '' === $meta_key || $use_related_posts_query || $is_picked ) ) {
                $orderby = 'date';
            }
            // Selected order needs picked posts; picked posts have no search term to rank by.
            if ( ( 'post__in' === $orderby && ! $is_picked ) || ( 'relevance' === $orderby && $is_picked ) ) {
                $orderby = 'date';
            }

            $order = strtoupper( isset( $attributes['order'] ) ? sanitize_text_field( (string) $attributes['order'] ) : 'desc' );
            if ( ! in_array( $order, array( 'ASC', 'DESC' ), true ) ) {
                $order = 'DESC';
            }

            return array(
                'post_type'               => $post_type,
                'posts_per_page'          => $posts_per_page,
                'categories'              => isset( $attributes['categories'] ) ? array_map( 'intval', (array) $attributes['categories'] ) : array(),
                'category_filter_type'    => isset( $attributes['categoryFilterType'] ) ? sanitize_text_field( (string) $attributes['categoryFilterType'] ) : 'include',
                'tags'                    => isset( $attributes['tags'] ) ? array_map( 'intval', (array) $attributes['tags'] ) : array(),
                'tag_filter_type'         => isset( $attributes['tagFilterType'] ) ? sanitize_text_field( (string) $attributes['tagFilterType'] ) : 'include',
                'authors'                 => isset( $attributes['authors'] ) ? array_map( 'intval', (array) $attributes['authors'] ) : array(),
                'author_filter_type'      => isset( $attributes['authorFilterType'] ) ? sanitize_text_field( (string) $attributes['authorFilterType'] ) : 'include',
                'exclude_posts'           => isset( $attributes['excludePosts'] ) ? sanitize_text_field( (string) $attributes['excludePosts'] ) : '',
                'include_posts'           => $include_posts,
                'offset'                  => $offset,
                'orderby'                 => $orderby,
                'order'                   => $order,
                'search_query'            => isset( $attributes['searchQuery'] ) ? sanitize_text_field( (string) $attributes['searchQuery'] ) : '',
                'sticky_posts'            => isset( $attributes['stickyPosts'] ) ? sanitize_text_field( (string) $attributes['stickyPosts'] ) : 'include',
                'taxonomy_query'          => isset( $attributes['taxonomyQuery'] ) && is_array( $attributes['taxonomyQuery'] ) ? $attributes['taxonomyQuery'] : array(),
                'taxonomy_filter_types'   => isset( $attributes['taxonomyFilterTypes'] ) && is_array( $attributes['taxonomyFilterTypes'] ) ? $attributes['taxonomyFilterTypes'] : array(),
                'meta_key'                => $meta_key,
                'meta_value'              => $meta_value,
                'meta_compare'            => $meta_compare,
                'date_range'              => isset( $attributes['dateRange'] ) ? sanitize_text_field( (string) $attributes['dateRange'] ) : 'any',
                'exclude_current_post'    => ! empty( $attributes['excludeCurrentPost'] ),
                'use_related_posts_query' => $use_related_posts_query,
                'related_posts_taxonomy'  => $related_posts_taxonomy,
            );
        }

        /**
         * Builds the WP_Query arguments array for standard or related-post mode.
         *
         * @since 1.2.3
         *
         * @param array $options      Normalized query options from `parse_query_options()`.
         * @param int   $host_post_id Optional host post ID for REST/headless contexts without global `$post`.
         * @return array<string, mixed> Arguments ready for `WP_Query`.
         */
        public static function build_query_args( array $options, int $host_post_id = 0 ): array {
            if ( ! empty( $options['use_related_posts_query'] ) ) {
                return self::with_product_visibility( self::build_related_query_args( $options, $host_post_id ) );
            }

            if ( ! empty( $options['include_posts'] ) ) {
                return self::with_product_visibility( self::build_picked_query_args( $options, $host_post_id ) );
            }

            return self::with_product_visibility( self::build_standard_query_args( $options, $host_post_id ) );
        }

        /**
         * Keeps a query of WooCommerce products to the ones the shop lists:
         * WooCommerce's catalog rules leave out products whose catalog
         * visibility is "Hidden" or "Search results only", and sold-out
         * products when the store hides them. The Product Carousel applies
         * the same rules (ProductQueryBuilder). Other post types, and sites
         * without WooCommerce, are left as they are.
         *
         * @since 1.2.4
         *
         * @param array $args WP_Query arguments.
         * @return array WP_Query arguments.
         */
        public static function with_product_visibility( array $args ): array {
            if ( 'product' !== ( $args['post_type'] ?? '' ) || ! function_exists( 'WC' ) || ! isset( WC()->query ) || ! is_callable( array( WC()->query, 'get_tax_query' ) ) ) {
                return $args;
            }
            $tax_query = isset( $args['tax_query'] ) && is_array( $args['tax_query'] ) ? $args['tax_query'] : array();
            // WooCommerce adds its rule beside the clauses it is given: the block's filters go in a group of their own, so an OR between them stays inside it.
            $args['tax_query'] = WC()->query->get_tax_query( $tax_query ? array( 'relation' => 'AND', $tax_query ) : array() ); // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_tax_query
            return $args;
        }

        /**
         * Reads a list of post IDs from a block attribute.
         *
         * Accepts a comma-separated string or an array of integers and numeric
         * strings. Keeps positive IDs in their first-seen order, without
         * duplicates, up to MAX_PICKED_POSTS. Public so the product query reads
         * hand-picked products the same way.
         *
         * @since 1.2.3
         *
         * @param mixed $raw Attribute value.
         * @return int[] Post IDs.
         */
        public static function parse_post_ids( $raw ): array {
            if ( is_string( $raw ) ) {
                $raw = explode( ',', $raw );
            }
            if ( ! is_array( $raw ) ) {
                return array();
            }

            $ids = array();
            foreach ( $raw as $value ) {
                if ( ! ( is_int( $value ) || is_string( $value ) ) || ! preg_match( '/^\s*\d+\s*$/', (string) $value ) ) {
                    continue;
                }
                $id = (int) $value;
                if ( $id > 0 && ! in_array( $id, $ids, true ) ) {
                    $ids[] = $id;
                }
                if ( count( $ids ) >= self::MAX_PICKED_POSTS ) {
                    break;
                }
            }

            return $ids;
        }

        /**
         * Builds WP_Query arguments for hand-picked posts.
         *
         * Shows exactly the picked posts that are published and of the block's
         * post type. The taxonomy, author, date, meta, search, offset, exclude
         * and sticky filters do not apply. "Exclude Current Post" still does.
         *
         * @since 1.2.3
         *
         * @param array $options      Normalized query options with a non-empty `include_posts`.
         * @param int   $host_post_id Optional host post ID fallback when `get_the_ID()` is empty.
         * @return array<string, mixed> WP_Query arguments for the picked posts.
         */
        private static function build_picked_query_args( array $options, int $host_post_id = 0 ): array {
            $post_ids = array_map( 'intval', (array) $options['include_posts'] );

            if ( ! empty( $options['exclude_current_post'] ) ) {
                $current_post_id = $host_post_id > 0 ? $host_post_id : (int) get_the_ID();
                $post_ids        = array_values( array_diff( $post_ids, array( $current_post_id ) ) );
            }

            return array(
                'post_type'           => $options['post_type'],
                // post__in of [0] matches nothing, where an empty array would match every post.
                'post__in'            => ! empty( $post_ids ) ? $post_ids : array( 0 ),
                'posts_per_page'      => max( 1, count( $post_ids ) ),
                'post_status'         => 'publish',
                'orderby'             => $options['orderby'],
                'order'               => $options['order'],
                'no_found_rows'       => true,
                'ignore_sticky_posts' => true,
            );
        }

        /**
         * Whether there is a current post that other posts can be related to.
         *
         * There is one on a single view, inside a loop and for a given host
         * post, when its type has the taxonomy of the setting. A post without
         * terms counts too: it has no related posts. The editor follows the
         * same rule (src/utils/relatedPosts.ts).
         *
         * @since 1.2.6
         *
         * @param string $taxonomy     Taxonomy of the setting: `category`, `post_tag` or `both`.
         * @param int    $host_post_id Optional host post ID for REST/headless contexts without global `$post`.
         * @return bool
         */
        private static function can_relate_posts( string $taxonomy, int $host_post_id = 0 ): bool {
            if ( $host_post_id <= 0 && self::is_leftover_post() ) {
                return false;
            }

            $post_id   = $host_post_id > 0 ? $host_post_id : (int) get_the_ID();
            $post_type = $post_id ? get_post_type( $post_id ) : false;
            if ( ! is_string( $post_type ) ) {
                return false;
            }

            return ( 'post_tag' !== $taxonomy && is_object_in_taxonomy( $post_type, 'category' ) )
                || ( 'category' !== $taxonomy && is_object_in_taxonomy( $post_type, 'post_tag' ) );
        }

        /**
         * Whether the global post is only one of the posts a list shows.
         *
         * On the blog page, an archive or a search, WordPress sets the first
         * post of the list before its loop starts and leaves the last one after
         * it. A header or footer is not about either of them. A post of another
         * loop is a different object, so it still counts as the current post.
         *
         * @since 1.2.6
         *
         * @return bool
         */
        private static function is_leftover_post(): bool {
            $main_query = $GLOBALS['wp_query'] ?? null;

            return $main_query instanceof \WP_Query
                && ! $main_query->is_singular()
                && ! $main_query->in_the_loop
                && in_array( $GLOBALS['post'] ?? null, (array) $main_query->posts, true );
        }

        /**
         * Builds WP_Query arguments when "Related Posts Query" mode is enabled.
         *
         * @since 1.2.3
         *
         * @param array $options      Normalized query options.
         * @param int   $host_post_id Optional host post ID fallback when `get_the_ID()` is empty.
         * @return array<string, mixed> WP_Query arguments for related posts.
         */
        private static function build_related_query_args( array $options, int $host_post_id = 0 ): array {
            $current_post_id    = $host_post_id > 0 ? $host_post_id : (int) get_the_ID();
            $fallback_post_type = (string) $options['post_type'];
            $raw_post_type      = $current_post_id ? get_post_type( $current_post_id ) : $fallback_post_type;
            $resolved_post_type = is_string( $raw_post_type )
                ? self::resolve_post_type( $raw_post_type, $fallback_post_type )
                : $fallback_post_type;

            $query_args = array(
                'post_type'           => $resolved_post_type,
                'posts_per_page'      => $options['posts_per_page'],
                'post_status'         => 'publish',
                'orderby'             => $options['orderby'],
                'order'               => $options['order'],
                'no_found_rows'       => true,
                'ignore_sticky_posts' => true,
            );

            $related_tax = (string) $options['related_posts_taxonomy'];
            $tax_query   = array();

            if ( $current_post_id ) {
                if ( 'category' === $related_tax || 'both' === $related_tax ) {
                    $current_cats = wp_get_post_categories( $current_post_id );
                    if ( ! empty( $current_cats ) ) {
                        $tax_query[] = array(
                            'taxonomy' => 'category',
                            'field'    => 'term_id',
                            'terms'    => $current_cats,
                            'operator' => 'IN',
                        );
                    }
                }

                if ( 'post_tag' === $related_tax || 'both' === $related_tax ) {
                    $current_tags = wp_get_post_terms( $current_post_id, 'post_tag', array( 'fields' => 'ids' ) );
                    if ( ! empty( $current_tags ) && ! is_wp_error( $current_tags ) ) {
                        $tax_query[] = array(
                            'taxonomy' => 'post_tag',
                            'field'    => 'term_id',
                            'terms'    => $current_tags,
                            'operator' => 'IN',
                        );
                    }
                }

                if ( ! empty( $tax_query ) ) {
                    if ( count( $tax_query ) > 1 ) {
                        $tax_query['relation'] = 'OR';
                    }
                    $query_args['tax_query'] = $tax_query;
                } else {
                    // Force return empty query if no tax matches exist (avoid showing all posts).
                    $query_args['post__in'] = array( 0 );
                }
            }

            $excluded_ids = array();
            if ( $current_post_id ) {
                $excluded_ids[] = $current_post_id;
            }
            if ( '' !== $options['exclude_posts'] ) {
                $additional_excludes = array_map( 'intval', explode( ',', (string) $options['exclude_posts'] ) );
                $excluded_ids        = array_merge( $excluded_ids, $additional_excludes );
            }
            $query_args['post__not_in'] = array_unique( $excluded_ids );

            if ( $options['offset'] > 0 ) {
                $query_args['offset'] = $options['offset'];
            }

            return $query_args;
        }

        /**
         * Builds WP_Query arguments for standard post queries.
         *
         * @since 1.2.3
         *
         * @param array $options      Normalized query options.
         * @param int   $host_post_id Optional host post ID fallback when `get_the_ID()` is empty.
         * @return array<string, mixed> WP_Query arguments for standard queries.
         */
        private static function build_standard_query_args( array $options, int $host_post_id = 0 ): array {
            $query_args = array(
                'post_type'           => $options['post_type'],
                'posts_per_page'      => $options['posts_per_page'],
                'post_status'         => 'publish',
                'orderby'             => $options['orderby'],
                'order'               => $options['order'],
                'no_found_rows'       => true,
                'ignore_sticky_posts' => true,
            );

            $tax_query = Helper::build_tax_query(
                $options['categories'],
                $options['category_filter_type'],
                $options['tags'],
                $options['tag_filter_type'],
                $options['taxonomy_query'],
                $options['taxonomy_filter_types']
            );
            if ( ! empty( $tax_query ) ) {
                $query_args['tax_query'] = $tax_query;
            }

            $author_query = Helper::build_author_query( $options['authors'], $options['author_filter_type'] );
            if ( ! empty( $author_query ) ) {
                $query_args = array_merge( $query_args, $author_query );
            }

            if ( $options['offset'] > 0 ) {
                $query_args['offset'] = $options['offset'];
            }

            $excluded_ids = Helper::build_excluded_posts( $options['exclude_posts'], $options['exclude_current_post'] );
            if ( ! empty( $options['exclude_current_post'] ) && $host_post_id > 0 ) {
                $excluded_ids[] = $host_post_id;
                $excluded_ids   = array_values( array_unique( array_map( 'intval', $excluded_ids ) ) );
            }
            if ( ! empty( $excluded_ids ) ) {
                $query_args['post__not_in'] = $excluded_ids;
            }

            if ( '' !== $options['search_query'] ) {
                $query_args['s'] = $options['search_query'];
            }

            $date_query = Helper::build_date_query( $options['date_range'] );
            if ( ! empty( $date_query ) ) {
                $query_args['date_query'] = $date_query;
            }

            $meta_query = Helper::build_meta_query( $options['meta_key'], $options['meta_value'], $options['meta_compare'] );
            if ( ! empty( $meta_query ) ) {
                $query_args['meta_query'] = $meta_query;
                if ( in_array( $options['orderby'], array( 'meta_value', 'meta_value_num' ), true ) ) {
                    $query_args['meta_key'] = $options['meta_key'];
                }
            }

            if ( 'exclude' === $options['sticky_posts'] ) {
                $sticky_ids = get_option( 'sticky_posts' );
                if ( ! empty( $sticky_ids ) && is_array( $sticky_ids ) ) {
                    $query_args['post__not_in'] = isset( $query_args['post__not_in'] )
                        ? array_merge( $query_args['post__not_in'], $sticky_ids )
                        : $sticky_ids;
                }
            } elseif ( 'only' === $options['sticky_posts'] ) {
                $sticky_ids             = get_option( 'sticky_posts' );
                $query_args['post__in'] = ( ! empty( $sticky_ids ) && is_array( $sticky_ids ) ) ? $sticky_ids : array( 0 );
            }

            return $query_args;
        }
    }
}
