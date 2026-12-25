<?php
/**
 * Shared check of the request a carousel renders in.
 *
 * @package GSlider\Carousel
 * @since   1.2.4
 */

namespace GSlider\Carousel;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( RequestContext::class, false ) ) {

    /**
     * Tells a carousel whether it renders on a public page.
     *
     * Output meant only for visitors, such as structured data, is left out of
     * admin screens, editor and REST previews, and feeds.
     *
     * @since 1.2.4
     */
    class RequestContext {

        /**
         * Determines whether the current execution context is a public frontend page render.
         *
         * Excludes admin screens, Gutenberg REST block previews, and syndication feeds.
         * Moved unchanged from `PostCarouselRenderer` (1.2.3).
         *
         * @since 1.2.4
         *
         * @return bool True on frontend page requests.
         */
        public static function is_frontend_request(): bool {
            if ( is_admin() ) {
                return false;
            }

            if ( function_exists( 'wp_is_serving_rest_request' ) && wp_is_serving_rest_request() ) {
                return false;
            }

            if ( defined( 'REST_REQUEST' ) && REST_REQUEST ) {
                return false;
            }

            if ( function_exists( 'is_feed' ) && is_feed() ) {
                return false;
            }

            return true;
        }
    }
}
