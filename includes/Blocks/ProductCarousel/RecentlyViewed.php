<?php
/**
 * Product Carousel "Recently viewed" source: what the visitor's browser
 * remembers, rendered with the block's own cards after the page loads.
 *
 * @package GSlider
 * @since 1.2.4
 */

namespace GSlider\Blocks\ProductCarousel;

use GSlider\Interfaces\Registrable;
use GSlider\Traits\SingletonTrait;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( '\GSlider\Blocks\ProductCarousel\RecentlyViewed', false ) ) {

    /**
     * A product page remembers its product in the browser's local storage
     * (`gslider_recently_viewed`), once a carousel with this source has been
     * shown on the site. Nothing about the visitor reaches the server's page
     * or a cookie: the block's script sends the remembered IDs to
     * ProductCardsRoute, which answers with the block's cards.
     */
    final class RecentlyViewed implements Registrable {

        use SingletonTrait;

        /** Source slug. */
        public const SOURCE = 'recently_viewed';

        /** Local storage key of the remembered product IDs. */
        public const STORAGE_KEY = 'gslider_recently_viewed';

        /** Most products remembered. */
        public const MAX_REMEMBERED = 30;

        /** Option set once a carousel with this source is shown. */
        public const IN_USE_OPTION = 'gslider_recently_viewed_in_use';

        /**
         * Registers the product page script.
         *
         * @since 1.2.4
         *
         * @return void
         */
        public function register(): void {
            add_action( 'wp_footer', array( $this, 'print_remember_script' ) );
        }

        /**
         * Notes that a carousel with this source is shown, so product pages
         * start remembering what the visitor views. Written once.
         *
         * @since 1.2.4
         *
         * @return void
         */
        public static function mark_in_use(): void {
            if ( ! get_option( self::IN_USE_OPTION ) ) {
                update_option( self::IN_USE_OPTION, 1, true );
            }
        }

        /**
         * On a product page, a few lines that put the product first in the
         * browser's list. No cookie, and nothing is sent anywhere.
         *
         * @since 1.2.4
         *
         * @return void
         */
        public function print_remember_script(): void {
            if ( ! get_option( self::IN_USE_OPTION ) || ! function_exists( 'is_product' ) || ! is_product() ) {
                return;
            }
            $id = (int) get_queried_object_id();
            if ( $id <= 0 ) {
                return;
            }
            $script = '(function(){try{var k=' . wp_json_encode( self::STORAGE_KEY ) . ',id=' . $id . ',s=window.localStorage,l=JSON.parse(s.getItem(k)||"[]");'
                . 'l=Array.isArray(l)?l.filter(function(x){return x!==id&&x>0;}):[];l.unshift(id);s.setItem(k,JSON.stringify(l.slice(0,' . self::MAX_REMEMBERED . ')));}catch(e){}})();';
            wp_print_inline_script_tag( $script, array( 'id' => 'gslider-recently-viewed' ) );
        }
    }
}
