<?php
/**
 * Transition effect, direction and thumbnail strip rules of a carousel.
 *
 * @package GSlider\Carousel
 * @since   1.2.4
 */

namespace GSlider\Carousel;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( CarouselEffect::class, false ) ) {

    /**
     * Decides which effect and direction a carousel runs with.
     *
     * Swiper's fade, cube, flip and cards effects stack the slides and show
     * one at a time, so they are kept only where the carousel shows one slide
     * per view. Mirrors carouselEffect.js.
     *
     * A block whose own layout fixes the shape of its slides says so in
     * `$layout`:
     * - `paged`: every slide is a full page of items, in any carousel mode.
     * - `stage`: one item shows at a time in the standard carousel.
     *
     * @since 1.2.4
     */
    class CarouselEffect {

        /**
         * Transition effects a carousel accepts.
         *
         * @since 1.2.4
         *
         * @var string[]
         */
        private const ALLOWED_EFFECTS = array( 'slide', 'coverflow', 'fade', 'cube', 'flip', 'cards' );

        /**
         * Effects that stack the slides and show one at a time.
         *
         * @since 1.2.4
         *
         * @var string[]
         */
        private const SINGLE_SLIDE_EFFECTS = array( 'fade', 'cube', 'flip', 'cards' );

        /**
         * Effects that turn or stack the slides in 3D and cannot run vertically.
         *
         * @since 1.2.4
         *
         * @var string[]
         */
        private const HORIZONTAL_ONLY_EFFECTS = array( 'coverflow', 'cube', 'flip', 'cards' );

        /**
         * Resolves the Swiper transition effect for a set of block attributes.
         *
         * An unknown value falls back to `slide`, and so does a single-slide
         * effect where several slides show per view.
         *
         * @since 1.2.4
         *
         * @param array $attributes Block attributes.
         * @param array $layout     What the block's layout fixes: `paged`, `stage`.
         * @return string `slide`, `coverflow`, `fade`, `cube`, `flip` or `cards`.
         */
        public static function resolve_effect( array $attributes, array $layout = array() ): string {
            $effect = isset( $attributes['carouselEffect'] ) && is_string( $attributes['carouselEffect'] ) ? $attributes['carouselEffect'] : 'slide';
            if ( ! in_array( $effect, self::ALLOWED_EFFECTS, true ) ) {
                return 'slide';
            }

            if ( in_array( $effect, self::SINGLE_SLIDE_EFFECTS, true ) && ! self::shows_one_per_view( $attributes, $layout ) ) {
                return 'slide';
            }

            return $effect;
        }

        /**
         * Whether the carousel shows one slide at a time.
         *
         * True for a paged layout, and for a standard carousel without
         * spotlight that is a stage or has one column on every device.
         *
         * @since 1.2.4
         *
         * @param array $attributes Block attributes.
         * @param array $layout     What the block's layout fixes: `paged`, `stage`.
         * @return bool Whether one slide shows per view.
         */
        public static function shows_one_per_view( array $attributes, array $layout = array() ): bool {
            if ( ! empty( $layout['paged'] ) ) {
                // A paged layout always shows one page and ignores the carousel mode and spotlight.
                return true;
            }

            if ( in_array( self::carousel_mode( $attributes ), array( 'marquee', 'mobile-only' ), true ) || ! empty( $attributes['enableSpotlight'] ) ) {
                return false;
            }

            if ( ! empty( $layout['stage'] ) ) {
                return true;
            }

            $per_column = isset( $attributes['carouselPerColumn'] ) && is_array( $attributes['carouselPerColumn'] ) ? $attributes['carouselPerColumn'] : array();
            $defaults   = array(
                'Desktop' => 3,
                'Tablet'  => 2,
                'Mobile'  => 1,
            );
            foreach ( $defaults as $device => $default ) {
                $columns = isset( $per_column[ $device ] ) && is_scalar( $per_column[ $device ] ) ? (int) $per_column[ $device ] : $default;
                if ( 1 !== $columns ) {
                    return false;
                }
            }

            return true;
        }

        /**
         * Whether the block shows the thumbnail strip under the carousel.
         *
         * It needs the Standard Carousel mode: the marquee never stops on a
         * slide and the desktop grid does not slide. A paged layout and a
         * stage have their own shape, so neither gets one.
         *
         * @since 1.2.4
         *
         * @param array $attributes Block attributes.
         * @param array $layout     What the block's layout fixes: `paged`, `stage`.
         * @return bool Whether to render the strip.
         */
        public static function shows_thumb_strip( array $attributes, array $layout = array() ): bool {
            if ( empty( $attributes['showThumbsNav'] ) || self::has_own_shape( $layout ) ) {
                return false;
            }

            return 'carousel' === self::carousel_mode( $attributes );
        }

        /**
         * Resolves the direction the carousel slides in.
         *
         * Vertical needs the Standard Carousel mode without spotlight, a
         * layout without a shape of its own and an effect that is not 3D.
         * Anything else, including an unknown value, is horizontal.
         *
         * @since 1.2.4
         *
         * @param array $attributes Block attributes.
         * @param array $layout     What the block's layout fixes: `paged`, `stage`.
         * @return string `horizontal` or `vertical`.
         */
        public static function resolve_direction( array $attributes, array $layout = array() ): string {
            if ( ! isset( $attributes['carouselDirection'] ) || 'vertical' !== $attributes['carouselDirection'] ) {
                return 'horizontal';
            }

            if ( 'carousel' !== self::carousel_mode( $attributes ) || ! empty( $attributes['enableSpotlight'] ) || self::has_own_shape( $layout ) ) {
                return 'horizontal';
            }

            if ( in_array( self::resolve_effect( $attributes, $layout ), self::HORIZONTAL_ONLY_EFFECTS, true ) ) {
                return 'horizontal';
            }

            return 'vertical';
        }

        /**
         * The carousel mode of a set of block attributes.
         *
         * @since 1.2.4
         *
         * @param array $attributes Block attributes.
         * @return string Sanitized mode; `carousel` when none is set.
         */
        private static function carousel_mode( array $attributes ): string {
            return isset( $attributes['carouselMode'] ) && is_string( $attributes['carouselMode'] ) ? sanitize_key( $attributes['carouselMode'] ) : 'carousel';
        }

        /**
         * Whether the block's layout fixes the shape of its slides.
         *
         * @since 1.2.4
         *
         * @param array $layout What the block's layout fixes: `paged`, `stage`.
         * @return bool True for a paged layout or a stage.
         */
        private static function has_own_shape( array $layout ): bool {
            return ! empty( $layout['paged'] ) || ! empty( $layout['stage'] );
        }
    }
}
