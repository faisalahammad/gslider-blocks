<?php
/**
 * Loads the stylesheet of the Before/After block: which file, and on which pages.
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
     * Helps WordPress to find the built `style-index-rtl.css` of the block, and keeps
     * the stylesheet off the pages that do not use the block.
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
         * Name of the block.
         *
         * @since 1.2.6
         *
         * @var string
         */
        const BLOCK = 'gslider-blocks/before-after';

        /**
         * Whether the stylesheet was in the queue before WordPress added the styles of all
         * blocks. Null while nobody has looked.
         *
         * @since 1.2.6
         *
         * @var bool|null
         */
        private $was_queued = null;

        /**
         * Registers the hooks: after the blocks are registered, and around the moment when
         * WordPress adds the styles of all blocks. That is priority 10 too: WordPress has
         * added its own callback first, so ours runs after it, and before those that were
         * added later. What they queue stays.
         *
         * @since 1.2.6
         *
         * @return void
         */
        public function register(): void {
            add_action( 'init', array( $this, 'find_right_to_left_file' ), 20 );
            add_action( 'enqueue_block_assets', array( $this, 'note_queue' ), 9 );
            add_action( 'enqueue_block_assets', array( $this, 'drop_unused' ) );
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

        /**
         * Notes whether a theme or a plugin has queued the stylesheet by itself.
         *
         * @since 1.2.6
         *
         * @return void
         */
        public function note_queue(): void {
            $this->was_queued = self::is_queued();
        }

        /**
         * Takes the stylesheet out of the queue on a page that does not use the block.
         *
         * In a classic theme before WordPress 6.9, and where a site has switched the loading
         * on demand off, WordPress adds the styles of all blocks to every page. A block that
         * is found only later still gets its style, because WordPress adds it once more when
         * it renders the block, and prints it at the end of the page. If anything goes wrong
         * before, the style stays.
         *
         * @since 1.2.6
         *
         * @return void
         */
        public function drop_unused(): void {
            $is_ours          = false === $this->was_queued && self::is_queued();
            $this->was_queued = null;

            if ( ! $is_ours || is_admin() || is_feed() || wp_is_rest_endpoint() || self::loads_on_demand() || self::is_used() ) {
                return;
            }
            wp_dequeue_style( self::HANDLE );
        }

        /**
         * Whether the stylesheet is in the queue itself, and not only needed by another one.
         *
         * @since 1.2.6
         *
         * @return bool
         */
        private static function is_queued(): bool {
            return in_array( self::HANDLE, wp_styles()->queue, true );
        }

        /**
         * Whether WordPress adds the style of a block only where the block is.
         *
         * @since 1.2.6
         *
         * @return bool
         */
        private static function loads_on_demand(): bool {
            // Since WordPress 6.8.
            return function_exists( 'wp_should_load_block_assets_on_demand' )
                ? wp_should_load_block_assets_on_demand()
                : wp_should_load_separate_core_block_assets();
        }

        /**
         * Whether a post of the page or a block widget in a sidebar has the block, or may have it.
         *
         * @since 1.2.6
         *
         * @return bool
         */
        private static function is_used(): bool {
            $contents = array();
            foreach ( $GLOBALS['wp_query']->posts ?? array() as $post ) {
                // Some queries hold only the IDs.
                $contents[] = get_post( $post )->post_content ?? '';
            }

            $widgets = (array) get_option( 'widget_block', array() );
            foreach ( (array) wp_get_sidebars_widgets() as $sidebar => $ids ) {
                foreach ( 'wp_inactive_widgets' === $sidebar ? array() : (array) $ids as $id ) {
                    if ( 0 === strpos( (string) $id, 'block-' ) ) {
                        $contents[] = $widgets[ (int) substr( $id, 6 ) ]['content'] ?? '';
                    }
                }
            }

            $seen = array();
            while ( $contents ) {
                $content = (string) array_pop( $contents );
                // A pattern or a template part of the theme can hold anything. A search that fails counts too.
                if ( 0 !== preg_match( '#<!-- wp:(?:' . self::BLOCK . '|pattern|template-part)\s#', $content ) ) {
                    return true;
                }

                if ( false === preg_match_all( '#<!-- wp:block\s+\{[^>]*?"ref":\s*(\d+)#', $content, $synced ) ) {
                    return true;
                }
                foreach ( array_diff( $synced[1], $seen ) as $id ) {
                    $seen[]     = $id;
                    $contents[] = get_post( (int) $id )->post_content ?? '';
                }
            }

            return false;
        }
    }
}
