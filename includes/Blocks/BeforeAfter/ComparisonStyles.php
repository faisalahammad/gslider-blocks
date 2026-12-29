<?php
/**
 * Loads the right-to-left stylesheet of the Before/After block.
 *
 * @package GSlider\Blocks\BeforeAfter
 * @since   1.2.6
 */

namespace GSlider\Blocks\BeforeAfter;

use GSlider\Interfaces\Registrable;
use GSlider\Traits\SingletonTrait;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( ComparisonStyles::class, false ) ) {

    /**
     * Helps WordPress to find the built `style-index-rtl.css` of the block.
     *
     * @since 1.2.6
     */
    class ComparisonStyles implements Registrable {

        use SingletonTrait;

        /**
         * Handle that WordPress gives the stylesheet of the block.
         *
         * @since 1.2.6
         *
         * @var string
         */
        const HANDLE = 'gslider-blocks-before-after-style';

        /**
         * Registers the hook, after the blocks are registered.
         *
         * @since 1.2.6
         *
         * @return void
         */
        public function register(): void {
            add_action( 'init', array( $this, 'find_right_to_left_file' ), 20 );
        }

        /**
         * WordPress looks for a name with `.min.css` in it, which is right for its own blocks
         * only, and so links the left-to-right file on a right-to-left site.
         *
         * @since 1.2.6
         *
         * @return void
         */
        public function find_right_to_left_file(): void {
            if ( isset( wp_styles()->registered[ self::HANDLE ] ) ) {
                wp_style_add_data( self::HANDLE, 'suffix', '' );
            }
        }
    }
}
