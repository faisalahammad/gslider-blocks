<?php
/**
 * Frontend asset management for GSlider Blocks.
 *
 * Handles registration and enqueueing of frontend-specific
 * styles and scripts including Swiper, fsLightbox and ZenLightbox.
 *
 * @package GSlider\Assets
 * @since   1.0.0
 */

namespace GSlider\Assets;

use GSlider\Carousel\LightboxLabels;
use GSlider\Carousel\RequestContext;
use GSlider\Carousel\WrapperAttribute;
use GSlider\Interfaces\Registrable;
use GSlider\Traits\SingletonTrait;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

/**
 * Manages frontend asset loading.
 *
 * Registers Swiper CSS/JS, fsLightbox JS and ZenLightbox CSS/JS for use
 * by individual blocks on the frontend.
 *
 * @since 1.0.0
 */
class FrontendAssets implements Registrable {
    use SingletonTrait;

    /**
     * Attribute of a wrapper that stays with the previous lightbox. src/carousel/lightbox.ts reads it.
     *
     * @since 1.2.5
     * @var string
     */
    private const LEGACY_LIGHTBOX_ATTRIBUTE = 'data-gslider-legacy-lightbox';

    /**
     * Registers frontend asset hooks.
     *
     * @since 1.0.0
     *
     * @return void
     */
    public function register(): void {
        // Register vendor scripts early (before blocks register on init:10) so block
        // view scripts can declare Swiper as a real dependency.
        add_action( 'init', [ $this, 'register_vendor_scripts' ], 5 );
        add_action( 'enqueue_block_assets', [ $this, 'enqueue_assets' ] );
        add_filter( 'render_block_gslider-blocks/flexi-content', [ $this, 'enqueue_slide_lightbox' ], 10, 2 );
        add_filter( 'render_block_gslider-blocks/image-slider', [ $this, 'enqueue_image_lightbox' ], 10, 2 );
    }

    /**
     * Registers the Swiper, fsLightbox and ZenLightbox scripts once, deferred and in the footer,
     * and the ZenLightbox stylesheet.
     *
     * Safe to call multiple times: already registered handles are left untouched.
     *
     * @since 1.2.0
     *
     * @return void
     */
    public function register_vendor_scripts(): void {
        $scripts = [
            'gslider-blocks-swiper-script'      => [ 'assets/js/swiper-bundle.min.js', [] ],
            'gslider-blocks-fslightbox-script'  => [ 'assets/js/fslightbox.min.js', [] ],
            'gslider-blocks-zenlightbox-script' => [ 'assets/js/zenlightbox.min.js', [ 'gslider-blocks-swiper-script' ] ],
        ];

        foreach ( $scripts as $handle => list( $path, $dependencies ) ) {
            if ( wp_script_is( $handle, 'registered' ) ) {
                continue;
            }

            wp_register_script(
                $handle,
                GSLIDER_PLUGIN_URL . $path,
                $dependencies,
                GSLIDER_VERSION,
                [
                    'in_footer' => true,
                    'strategy'  => 'defer',
                ]
            );
        }

        // Here and not with the other styles: a theme may render its blocks before enqueue_block_assets.
        if ( ! wp_style_is( 'gslider-blocks-zenlightbox-style', 'registered' ) ) {
            wp_register_style(
                'gslider-blocks-zenlightbox-style',
                GSLIDER_PLUGIN_URL . 'assets/css/zenlightbox.min.css',
                [],
                GSLIDER_VERSION
            );
        }
    }

    /**
     * Loads ZenLightbox on this page: its script, with Swiper before it, and its stylesheet.
     *
     * @since 1.2.5
     *
     * @return void
     */
    public function enqueue_lightbox(): void {
        wp_enqueue_script( 'gslider-blocks-zenlightbox-script' );
        wp_enqueue_style( 'gslider-blocks-zenlightbox-style' );
    }

    /**
     * Asks the site whether to load the lightbox for a block. Enqueues nothing.
     *
     * @since 1.2.5
     *
     * @param bool        $load          The block's own answer: whether its markup has a lightbox link.
     * @param string|null $block_content Rendered block HTML.
     * @param array       $block         Parsed block.
     * @return bool Whether to load the lightbox files.
     */
    public function should_load_lightbox( bool $load, ?string $block_content, array $block ): bool {
        /**
         * Filters whether the lightbox files load for a block.
         *
         * @since 1.2.5
         *
         * @param bool        $load          True loads the files for this block, false keeps them off.
         * @param string|null $block_content Rendered block HTML.
         * @param array       $block         Parsed block.
         */
        return (bool) apply_filters( 'gslider_load_lightbox', $load, $block_content, $block );
    }

    /**
     * Registers and enqueues frontend styles and scripts.
     *
     * Registers the Swiper CSS bundle and the arrow styles on top of it, makes sure the vendor scripts are
     * registered, and enqueues fsLightbox in the admin editor only.
     *
     * @since 1.0.0
     *
     * @return void
     */
    public function enqueue_assets() {
        // Swiper's own stylesheet, as Swiper ships it.
        wp_register_style(
            'gslider-blocks-swiper-library-style',
            GSLIDER_PLUGIN_URL . 'assets/css/swiper-bundle.min.css',
            [],
            GSLIDER_VERSION
        );

        // The handle every slider block names: GSlider's arrows, after Swiper.
        wp_register_style(
            'gslider-blocks-swiper-style',
            GSLIDER_PLUGIN_URL . 'assets/css/swiper-arrows.css',
            [ 'gslider-blocks-swiper-library-style' ],
            GSLIDER_VERSION
        );

        $this->register_vendor_scripts();

        // Enqueue fsLightbox for admin editor only.
        if ( is_admin() ) {
            wp_enqueue_script( 'gslider-blocks-fslightbox-script' );
        }
    }

    /**
     * Loads the lightbox only for Flexi Content sliders with the image lightbox on.
     *
     * Keeps its files off pages where no slider uses the lightbox.
     *
     * @since 1.2.2
     *
     * @param string|null $block_content Rendered block HTML.
     * @param array       $block         Parsed block.
     * @return string|null Block HTML, marked for the lightbox it uses.
     */
    public function enqueue_slide_lightbox( ?string $block_content, array $block ): ?string {
        $lightbox = $block['attrs']['enableSlideLightbox'] ?? [];
        $is_on    = is_array( $lightbox ) && in_array( true, $lightbox, true );

        if ( ! $this->should_load_lightbox( $is_on, $block_content, $block ) ) {
            return $block_content;
        }

        return $this->prepare_lightbox( $block_content, $block, 'gslider-flexi-content-wrapper' );
    }

    /**
     * Loads the lightbox only for Image Sliders with a lightbox link.
     *
     * The rendered markup decides, not the attributes: every released version wrote
     * `data-fslightbox` on the link, but not the same `enableLightbox`.
     *
     * @since 1.2.5
     *
     * @param string|null $block_content Rendered block HTML.
     * @param array       $block         Parsed block.
     * @return string|null Block HTML, marked for the lightbox it uses.
     */
    public function enqueue_image_lightbox( ?string $block_content, array $block ): ?string {
        $has_link = false !== strpos( (string) $block_content, 'data-fslightbox' );

        if ( ! $this->should_load_lightbox( $has_link, $block_content, $block ) ) {
            return $block_content;
        }

        return $this->prepare_lightbox( $block_content, $block, 'gslider-image-slider-wrapper' );
    }

    /**
     * Loads the lightbox files a block uses, and marks its wrapper for the view script.
     *
     * For a block that should_load_lightbox() answered true for. Does nothing outside a
     * public page: a feed or a REST response has no use for the files or the labels.
     *
     * @since 1.2.5
     *
     * @param string|null $block_content Rendered block HTML.
     * @param array       $block         Parsed block.
     * @param string      $wrapper_class Class of the slider's wrapper.
     * @return string|null Block HTML with one attribute more, or unchanged. Null stays null.
     */
    public function prepare_lightbox( ?string $block_content, array $block, string $wrapper_class ): ?string {
        if ( ! RequestContext::is_frontend_request() ) {
            return $block_content;
        }

        /**
         * Filters whether a block opens the lightbox of version 1.2.4 instead of ZenLightbox.
         *
         * Temporary: it will be removed in a later release.
         *
         * @since 1.2.5
         *
         * @param bool        $legacy        True keeps the previous lightbox for this block.
         * @param string|null $block_content Rendered block HTML.
         * @param array       $block         Parsed block.
         */
        if ( (bool) apply_filters( 'gslider_legacy_lightbox', false, $block_content, $block ) ) {
            wp_enqueue_script( 'gslider-blocks-fslightbox-script' );

            return null === $block_content
                ? null
                : WrapperAttribute::add( $block_content, $wrapper_class, self::LEGACY_LIGHTBOX_ATTRIBUTE, true );
        }

        $this->enqueue_lightbox();

        return null === $block_content ? null : LightboxLabels::attach( $block_content, $wrapper_class );
    }
}
