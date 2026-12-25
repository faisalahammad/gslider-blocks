<?php
/**
 * WooCommerce support check for the Product Carousel block.
 *
 * @package GSlider\Blocks\ProductCarousel
 * @since   1.2.4
 */

namespace GSlider\Blocks\ProductCarousel;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( WooCommerceSupport::class, false ) ) {

    /**
     * Tells whether the site runs a WooCommerce the block can use.
     *
     * The block is always registered, so the plugin keeps activating on sites
     * without WooCommerce and saved blocks stay valid. Without a supported
     * WooCommerce the editor shows a notice and the front end and the REST
     * output render nothing. An older WooCommerce counts as missing.
     *
     * @since 1.2.4
     */
    class WooCommerceSupport {

        /**
         * Oldest WooCommerce the block supports: the first whose Store API
         * returns every field and filter the editor preview uses (brands
         * arrived in 9.8). See issue #1035.
         *
         * @since 1.2.4
         *
         * @var string
         */
        public const MIN_VERSION = '9.8';

        /**
         * Whether WooCommerce is active at all.
         *
         * @since 1.2.4
         *
         * @return bool
         */
        public static function is_active(): bool {
            return class_exists( 'WooCommerce', false ) && defined( 'WC_VERSION' );
        }

        /**
         * Whether WooCommerce is active, new enough, and its product functions are loaded.
         *
         * @since 1.2.4
         *
         * @return bool
         */
        public static function is_supported(): bool {
            return self::is_active()
                && version_compare( (string) WC_VERSION, self::MIN_VERSION, '>=' )
                && function_exists( 'wc_get_product' );
        }

        /**
         * What the editor needs to know to show the right notice.
         *
         * @since 1.2.4
         *
         * @return array{active: bool, supported: bool, version: string, minVersion: string}
         */
        public static function editor_status(): array {
            return array(
                'active'     => self::is_active(),
                'supported'  => self::is_supported(),
                'version'    => self::is_active() ? (string) WC_VERSION : '',
                'minVersion' => self::MIN_VERSION,
            );
        }
    }
}
