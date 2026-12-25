<?php
/**
 * Product Carousel ItemList structured data.
 *
 * @package GSlider\Blocks\ProductCarousel
 * @since   1.2.4
 */

namespace GSlider\Blocks\ProductCarousel;

use GSlider\Utils\Helper;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( ProductSchemaBuilder::class, false ) ) {

    /**
     * Builds an optional ItemList of the product URLs a carousel shows.
     *
     * Only the summary form: each list item has its position and the product
     * URL, nothing else. `Product` markup is left to WooCommerce and SEO
     * plugins on the product page, so the carousel never prints a second,
     * partial copy of it.
     *
     * @since 1.2.4
     */
    class ProductSchemaBuilder {

        /**
         * Whether the block asks for structured data. Off unless switched on.
         *
         * @since 1.2.4
         *
         * @param array $attributes Block attributes.
         * @return bool
         */
        public static function is_enabled( array $attributes ): bool {
            $raw = $attributes['enableSchemaMarkup'] ?? false;
            if ( is_string( $raw ) ) {
                return in_array( strtolower( trim( $raw ) ), array( '1', 'true', 'yes', 'on' ), true );
            }
            return true === $raw || 1 === $raw;
        }

        /**
         * Builds the `<script type="application/ld+json">` tag for the products.
         *
         * @since 1.2.4
         *
         * @param \WC_Product[] $products   Products in the order the carousel shows them.
         * @param array         $attributes Block attributes.
         * @return string Script tag, or an empty string.
         */
        public static function build( array $products, array $attributes ): string {
            if ( empty( $products ) || ! self::is_enabled( $attributes ) ) {
                return '';
            }

            $items    = array();
            $position = 1;
            foreach ( $products as $product ) {
                if ( ! $product instanceof \WC_Product ) {
                    continue;
                }
                $url = Helper::sanitize_http_url( (string) $product->get_permalink() );
                if ( '' === $url ) {
                    continue;
                }
                $items[] = array(
                    '@type'    => 'ListItem',
                    'position' => $position++,
                    'url'      => $url,
                );
            }

            if ( empty( $items ) ) {
                return '';
            }

            $schema_data = array(
                '@context'        => 'https://schema.org',
                '@type'           => 'ItemList',
                'itemListElement' => $items,
            );

            /**
             * Filters the ItemList structured data of a Product Carousel.
             *
             * Return `false` or an empty value to print nothing.
             *
             * @since 1.2.4
             *
             * @param array         $schema_data Schema.org ItemList payload.
             * @param array         $attributes  Block attributes.
             * @param \WC_Product[] $products    Products the carousel shows.
             */
            $schema_data = apply_filters( 'gslider_product_carousel_schema_data', $schema_data, $attributes, $products );

            if ( empty( $schema_data ) || ! is_array( $schema_data ) ) {
                return '';
            }

            $json = wp_json_encode( $schema_data, JSON_HEX_TAG | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE );
            if ( ! is_string( $json ) || '' === $json ) {
                return '';
            }

            return '<script type="application/ld+json">' . $json . '</script>';
        }
    }
}
