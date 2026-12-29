<?php
/**
 * Loads what only the carousel of cases needs.
 *
 * @package GSlider\Blocks\BeforeAfter
 * @since   1.2.6
 */

namespace GSlider\Blocks\BeforeAfter;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( CarouselAssets::class, false ) ) {

    /**
     * Swiper and the script that starts it. One comparison and a stack do without them,
     * so `block.json` does not name them for the page.
     *
     * @since 1.2.6
     */
    class CarouselAssets {

        /**
         * Handle of the script.
         *
         * @since 1.2.6
         *
         * @var string
         */
        private const SCRIPT = 'gslider-blocks-before-after-carousel-script';

        /**
         * Handle of the block's own stylesheet.
         *
         * @since 1.2.6
         *
         * @var string
         */
        private const BASE_STYLE = 'gslider-blocks-before-after-style';

        /**
         * Handle of the styles of Swiper.
         *
         * @since 1.2.6
         *
         * @var string
         */
        private const SWIPER_STYLE = 'gslider-blocks-swiper-style';

        /**
         * Loads the script and the styles, once for all blocks of the page.
         *
         * @since 1.2.6
         *
         * @return void
         */
        public static function load(): void {
            self::load_script();

            if ( ! in_array( self::BASE_STYLE, wp_styles()->done, true ) ) {
                // In a block theme the handle is not registered yet: WordPress keeps the call until it is.
                wp_enqueue_style( self::SWIPER_STYLE );
                return;
            }

            // Not in the markup itself: WordPress gives the first element of that the class of the parent layout.
            add_filter( 'render_block_gslider-blocks/before-after', array( self::class, 'print_styles' ), 30 );
        }

        /**
         * Prints the styles before the block, where the page has printed its own already: the
         * browser waits for a link before it paints what follows. WordPress prints a handle once.
         *
         * @since 1.2.6
         *
         * @param string|null $block_content Rendered block markup.
         * @return string The markup, after the link.
         */
        public static function print_styles( $block_content ): string {
            ob_start();
            wp_styles()->do_items( array( self::SWIPER_STYLE ) );
            return ob_get_clean() . $block_content;
        }

        /**
         * Registers the script, deferred and in the footer, and enqueues it.
         *
         * @since 1.2.6
         *
         * @return void
         */
        private static function load_script(): void {
            if ( ! wp_script_is( self::SCRIPT, 'registered' ) ) {
                $file = GSLIDER_DIR_PATH . 'build/blocks/before-after/carousel.asset.php';
                if ( ! is_readable( $file ) ) {
                    return;
                }
                $asset = require $file;

                wp_register_script(
                    self::SCRIPT,
                    GSLIDER_PLUGIN_URL . 'build/blocks/before-after/carousel.js',
                    array_merge( $asset['dependencies'], array( 'gslider-blocks-swiper-script' ) ),
                    $asset['version'],
                    array(
                        'in_footer' => true,
                        'strategy'  => 'defer',
                    )
                );
            }

            wp_enqueue_script( self::SCRIPT );
        }
    }
}
