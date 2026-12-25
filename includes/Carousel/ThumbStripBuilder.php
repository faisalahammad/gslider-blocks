<?php
/**
 * Shared carousel thumbnail strip builder.
 *
 * Prints a strip of thumbnails that moves a carousel, from a list of items
 * that each carry an image, a label and an optional line of meta text. It
 * knows nothing about posts, so any carousel block can print one.
 *
 * @package GSlider\Carousel
 * @since   1.2.4
 */

namespace GSlider\Carousel;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( ThumbStripBuilder::class, false ) ) {

    /**
     * Builds the thumbnail strip of a carousel block.
     *
     * @since 1.2.4
     */
    class ThumbStripBuilder {

        /**
         * Placeholder shown when an item has no image.
         *
         * @since 1.2.4
         *
         * @var string
         */
        private const PLACEHOLDER_SVG = '<svg class="gslider-queue-placeholder-svg" viewBox="0 0 64 48" width="64" height="48" aria-hidden="true" focusable="false"><rect width="64" height="48" fill="#e2e8f0"/><circle cx="32" cy="24" r="8" fill="#94a3b8"/></svg>';

        /**
         * Renders one thumbnail of the strip.
         *
         * The item is a button that moves the carousel to slide `$index`; the
         * first one starts active. `image` is ready image markup, built and
         * escaped by the caller (decorative, with an empty alt, because the
         * label names the item); an empty image prints a placeholder. `label`
         * is plain text. `meta` is plain text and is left out when missing.
         *
         * @since 1.2.4
         *
         * @param array $item  Item with `image`, `label` and optional `meta`.
         * @param int   $index 0-based slide index.
         * @return string Rendered item HTML.
         */
        public static function render_item( array $item, int $index = 0 ): string {
            $image_html   = isset( $item['image'] ) && is_string( $item['image'] ) && '' !== $item['image'] ? $item['image'] : self::PLACEHOLDER_SVG;
            $label        = isset( $item['label'] ) && is_scalar( $item['label'] ) ? (string) $item['label'] : '';
            $active_class = 0 === $index ? ' swiper-slide-thumb-active' : '';

            $output  = '            <div class="swiper-slide gslider-newsroom-queue-item' . esc_attr( $active_class ) . '" role="button" tabindex="0" data-slide-index="' . esc_attr( (string) $index ) . '">' . "\n";
            $output .= '                <div class="gslider-queue-active-indicator" aria-hidden="true"></div>' . "\n";
            $output .= '                <div class="gslider-queue-thumb">' . $image_html . '</div>' . "\n";
            $output .= '                <div class="gslider-queue-content">' . "\n";
            $output .= '                    <h4 class="gslider-queue-title">' . esc_html( $label ) . '</h4>' . "\n";
            if ( isset( $item['meta'] ) && is_scalar( $item['meta'] ) ) {
                $output .= '                    <span class="gslider-queue-meta">' . esc_html( (string) $item['meta'] ) . '</span>' . "\n";
            }
            $output .= '                </div>' . "\n";
            $output .= '            </div>' . "\n";

            return $output;
        }

        /**
         * Renders the whole strip.
         *
         * @since 1.2.4
         *
         * @param array[] $items Items in slide order, keyed by slide index, as render_item() takes them.
         * @param string  $class Classes of the strip element, such as `gslider-post-thumbs swiper`.
         * @param string  $label Accessible name of the strip.
         * @return string Rendered strip HTML, or an empty string without items.
         */
        public static function render( array $items, string $class, string $label ): string {
            if ( empty( $items ) ) {
                return '';
            }

            $items_html = '';
            foreach ( $items as $index => $item ) {
                $items_html .= self::render_item( is_array( $item ) ? $item : array(), (int) $index );
            }

            $output  = '    <aside class="' . esc_attr( $class ) . '" aria-label="' . esc_attr( $label ) . '">' . "\n";
            $output .= '        <div class="swiper-wrapper">' . "\n";
            $output .= $items_html;
            $output .= '        </div>' . "\n";
            $output .= '    </aside>' . "\n";

            return $output;
        }
    }
}
