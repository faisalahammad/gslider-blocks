<?php
/**
 * Product Carousel badges beside the sale badge: New, Featured, Best seller,
 * Top rated and a custom badge for chosen categories or tags.
 *
 * @package GSlider
 * @since 1.2.4
 */

namespace GSlider\Blocks\ProductCarousel;

use GSlider\Carousel\AttributeSanitizer;
use GSlider\Query\ProductQueryBuilder;
use WP_Query;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( '\GSlider\Blocks\ProductCarousel\ProductBadges', false ) ) {

    /**
     * Reads the badge settings of a block once and tells which badges a
     * product earns.
     *
     * The rules read data WooCommerce already loads with each product (date,
     * featured flag, rating, categories and tags). Best sellers need the
     * shop's sales ranking, which one query per block reads; no badge adds a
     * query per card.
     */
    final class ProductBadges {

        /** Badge keys, with the attribute name part and the class suffix. */
        private const BADGES = array(
            'new'         => array( 'NewBadge', 'new' ),
            'featured'    => array( 'FeaturedBadge', 'featured' ),
            'best_seller' => array( 'BestSellerBadge', 'best-seller' ),
            'top_rated'   => array( 'TopRatedBadge', 'top-rated' ),
            'custom'      => array( 'CustomBadge', 'custom' ),
        );

        /** Corners a badge can sit in. */
        public const POSITIONS = array( 'top-left', 'top-right', 'bottom-left', 'bottom-right' );

        /** Corner of a badge without a valid position. */
        public const DEFAULT_POSITION = 'top-right';

        /**
         * Badge settings of a block, without any query.
         *
         * A badge counts as on when it shows on any device; the per-device
         * display comes from the block styles. Returns an empty array when no
         * badge is on.
         *
         * @param array $attributes Block attributes.
         * @return array{items?: array<string, array{text: string, position: string, class: string}>, new_after?: int, best_seller_count?: int, best_sellers?: int[], top_rated_min?: float, custom_categories?: int[], custom_tags?: int[]}
         */
        public static function parse( array $attributes ): array {
            $items = array();
            foreach ( self::BADGES as $key => list( $name, $class ) ) {
                $toggle = $attributes[ 'show' . $name ] ?? null;
                if ( ! is_array( $toggle ) || ! AttributeSanitizer::is_any_breakpoint_enabled( $toggle ) ) {
                    continue;
                }
                $prefix   = lcfirst( $name );
                $text     = isset( $attributes[ $prefix . 'Text' ] ) && is_string( $attributes[ $prefix . 'Text' ] ) ? trim( wp_strip_all_tags( $attributes[ $prefix . 'Text' ] ) ) : '';
                $position = (string) ( $attributes[ $prefix . 'Position' ] ?? '' );
                if ( 'custom' === $key && '' === $text ) {
                    continue; // A custom badge has no default wording.
                }
                $items[ $key ] = array(
                    'text'     => '' !== $text ? $text : self::default_text( $key ),
                    'position' => in_array( $position, self::POSITIONS, true ) ? $position : self::DEFAULT_POSITION,
                    'class'    => $class,
                );
            }
            if ( empty( $items ) ) {
                return array();
            }

            $badges = array( 'items' => $items );
            if ( isset( $items['new'] ) ) {
                $days                = self::number( $attributes['newBadgeDays'] ?? null, 30, 1, 365 );
                $badges['new_after'] = time() - (int) $days * DAY_IN_SECONDS;
            }
            if ( isset( $items['best_seller'] ) ) {
                $badges['best_seller_count'] = (int) self::number( $attributes['bestSellerBadgeCount'] ?? null, 10, 1, 100 );
                $badges['best_sellers']      = array();
            }
            if ( isset( $items['top_rated'] ) ) {
                $badges['top_rated_min'] = (float) self::number( $attributes['topRatedBadgeMin'] ?? null, 4, 1, 5 );
            }
            if ( isset( $items['custom'] ) ) {
                $badges['custom_categories'] = self::term_ids( $attributes['customBadgeCategories'] ?? array() );
                $badges['custom_tags']       = self::term_ids( $attributes['customBadgeTags'] ?? array() );
            }
            return $badges;
        }

        /**
         * Adds the shop's best sellers to parsed settings: one query per block,
         * and none when the Best seller badge is off.
         *
         * @param array $badges Settings from parse().
         * @return array Settings with `best_sellers` filled.
         */
        public static function load( array $badges ): array {
            if ( isset( $badges['best_seller_count'] ) ) {
                $badges['best_sellers'] = self::best_seller_ids( (int) $badges['best_seller_count'] );
            }
            return $badges;
        }

        /**
         * The badges a product earns, in the order the settings list them.
         *
         * @param \WC_Product $product Product.
         * @param array       $badges  Settings from parse() and load().
         * @return array<int, array{text: string, position: string, class: string}>
         */
        public static function for_product( \WC_Product $product, array $badges ): array {
            $earned = array();
            foreach ( (array) ( $badges['items'] ?? array() ) as $key => $item ) {
                if ( self::earns( $product, (string) $key, $badges ) ) {
                    $earned[] = $item;
                }
            }
            return $earned;
        }

        /**
         * Whether a product meets one badge's rule.
         *
         * @param \WC_Product $product Product.
         * @param string      $key     Badge key.
         * @param array       $badges  Settings.
         * @return bool
         */
        private static function earns( \WC_Product $product, string $key, array $badges ): bool {
            switch ( $key ) {
                case 'new':
                    $created = $product->get_date_created();
                    return $created instanceof \DateTimeInterface && $created->getTimestamp() >= (int) ( $badges['new_after'] ?? 0 );
                case 'featured':
                    return $product->is_featured();
                case 'best_seller':
                    return in_array( (int) $product->get_id(), (array) ( $badges['best_sellers'] ?? array() ), true );
                case 'top_rated':
                    return function_exists( 'wc_review_ratings_enabled' ) && wc_review_ratings_enabled()
                        && $product->get_rating_count() > 0
                        && (float) $product->get_average_rating() >= (float) ( $badges['top_rated_min'] ?? 4 );
                case 'custom':
                    return array() !== array_intersect( $product->get_category_ids(), (array) ( $badges['custom_categories'] ?? array() ) )
                        || array() !== array_intersect( $product->get_tag_ids(), (array) ( $badges['custom_tags'] ?? array() ) );
            }
            return false;
        }

        /**
         * IDs of the shop's best-selling products, those with at least one sale.
         *
         * @param int $count How many.
         * @return int[]
         */
        private static function best_seller_ids( int $count ): array {
            static $cache = array();
            if ( ! isset( $cache[ $count ] ) ) {
                $query           = new WP_Query( ProductQueryBuilder::best_seller_query_args( $count ) );
                $cache[ $count ] = array_map(
                    static function ( $post ) {
                        return (int) ( is_object( $post ) ? $post->ID : $post );
                    },
                    is_array( $query->posts ) ? $query->posts : array()
                );
            }
            return $cache[ $count ];
        }

        /**
         * The default wording of a badge.
         *
         * @param string $key Badge key.
         * @return string
         */
        private static function default_text( string $key ): string {
            switch ( $key ) {
                case 'new':
                    return __( 'New', 'gslider-blocks' );
                case 'featured':
                    return __( 'Featured', 'gslider-blocks' );
                case 'best_seller':
                    return __( 'Best seller', 'gslider-blocks' );
                case 'top_rated':
                    return __( 'Top rated', 'gslider-blocks' );
            }
            return '';
        }

        /**
         * A number setting, read from the Desktop key the editor syncs to
         * every device, kept within its range.
         *
         * @param mixed $raw      Stored value: a responsive map or a number.
         * @param float $fallback Default.
         * @param float $min      Lowest value.
         * @param float $max      Highest value.
         * @return float
         */
        private static function number( $raw, float $fallback, float $min, float $max ): float {
            $value = is_array( $raw ) ? ( $raw['Desktop'] ?? null ) : $raw;
            if ( ! is_numeric( $value ) ) {
                return $fallback;
            }
            return max( $min, min( $max, (float) $value ) );
        }

        /**
         * Positive, unique term IDs.
         *
         * @param mixed $raw Stored list.
         * @return int[]
         */
        private static function term_ids( $raw ): array {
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
