<?php
/**
 * Product Carousel variations as cards: a variable product shows as one
 * card per variation, with or without its own card.
 *
 * @package GSlider
 * @since 1.2.4
 */

namespace GSlider\Blocks\ProductCarousel;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( '\GSlider\Blocks\ProductCarousel\ProductVariationCards', false ) ) {

    /**
     * Turns the queried products into the cards to show. Variations follow
     * the store's rules: disabled variations and variations without a price
     * never show, sold-out ones stay out when the store or the block hides
     * sold-out products, and the on-sale source shows only variations on
     * sale. The product cap counts cards.
     */
    final class ProductVariationCards {

        /** `off`: one card per product; `variations`: its variations; `both`: the product, then its variations. */
        public const MODES = array( 'off', 'variations', 'both' );

        /** Sources whose products can show as variations. */
        public const SOURCES = array( 'category', 'tag', 'brand', 'taxonomy', 'picked', 'sku', 'on_sale' );

        /**
         * The chosen mode, or `off`.
         *
         * @since 1.2.4
         *
         * @param array $attributes Block attributes.
         * @return string
         */
        public static function mode( array $attributes ): string {
            $mode = isset( $attributes['variationCards'] ) && is_string( $attributes['variationCards'] ) ? $attributes['variationCards'] : 'off';
            return in_array( $mode, self::MODES, true ) ? $mode : 'off';
        }

        /**
         * Whether variations show as cards for this mode and source.
         *
         * @since 1.2.4
         *
         * @param string $mode   Mode from mode().
         * @param string $source Resolved product source.
         * @return bool
         */
        public static function applies( string $mode, string $source ): bool {
            return 'off' !== $mode && in_array( $source, self::SOURCES, true );
        }

        /**
         * The cards for the queried products, at most `$limit`.
         *
         * A variable product without a variation to show keeps its own card.
         *
         * @since 1.2.4
         *
         * @param \WC_Product[] $products          Queried products, in order.
         * @param string        $mode              `variations` or `both`.
         * @param string        $source            Resolved product source.
         * @param bool          $hide_out_of_stock Whether the block hides sold-out products.
         * @param int           $limit             Most cards.
         * @return \WC_Product[]
         */
        public static function expand( array $products, string $mode, string $source, bool $hide_out_of_stock, int $limit ): array {
            $cards = array();
            foreach ( $products as $product ) {
                if ( count( $cards ) >= $limit ) {
                    break;
                }
                if ( ! $product instanceof \WC_Product ) {
                    continue;
                }
                if ( ! $product->is_type( 'variable' ) ) {
                    $cards[] = $product;
                    continue;
                }
                $variations = self::variations( $product, $source, $hide_out_of_stock );
                if ( 'both' === $mode || ! $variations ) {
                    $cards[] = $product;
                }
                foreach ( $variations as $variation ) {
                    $cards[] = $variation;
                }
            }
            return array_slice( $cards, 0, max( 0, $limit ) );
        }

        /**
         * The variations of a product that may show, in the product's order.
         *
         * @param \WC_Product $product           Variable product.
         * @param string      $source            Resolved product source.
         * @param bool        $hide_out_of_stock Whether the block hides sold-out products.
         * @return \WC_Product[]
         */
        private static function variations( \WC_Product $product, string $source, bool $hide_out_of_stock ): array {
            $hide_out_of_stock = $hide_out_of_stock || 'yes' === get_option( 'woocommerce_hide_out_of_stock_items', 'no' );
            $variations        = array();
            foreach ( (array) $product->get_children() as $id ) {
                $variation = wc_get_product( (int) $id );
                if ( ! $variation instanceof \WC_Product || ! $variation->is_type( 'variation' ) ) {
                    continue;
                }
                // Disabled variations and variations without a price, as WooCommerce hides them.
                if ( ! $variation->variation_is_visible() ) {
                    continue;
                }
                if ( $hide_out_of_stock && ! $variation->is_in_stock() ) {
                    continue;
                }
                if ( 'on_sale' === $source && ! $variation->is_on_sale() ) {
                    continue;
                }
                $variations[] = $variation;
            }
            return $variations;
        }

        /**
         * A variation's name with what it is: WooCommerce names variations
         * with one or two attributes "Product - Blue", others only by the
         * product, so those get their attributes after a dash.
         *
         * @since 1.2.4
         *
         * @param \WC_Product $variation Variation.
         * @return string Plain text.
         */
        public static function name( \WC_Product $variation ): string {
            $name = trim( wp_strip_all_tags( $variation->get_name() ) );
            if ( false !== strpos( $name, ' - ' ) || ! function_exists( 'wc_get_formatted_variation' ) ) {
                return $name;
            }
            $attributes = trim( wp_strip_all_tags( (string) wc_get_formatted_variation( $variation, true, false, false ) ) );
            return '' !== $attributes ? $name . ' – ' . $attributes : $name;
        }
    }
}
