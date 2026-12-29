<?php
/**
 * The type Side by Side of the Before/After block.
 *
 * @package GSlider\Blocks\BeforeAfter
 * @since   1.2.6
 */

namespace GSlider\Blocks\BeforeAfter;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( SideBySide::class, false ) ) {

    /**
     * Two images next to each other, each with its label above it. Nothing moves, so there is no control.
     *
     * @since 1.2.6
     */
    class SideBySide {

        /**
         * The class of images that stay next to each other on a phone. Stacked, the default, has none.
         *
         * @since 1.2.6
         *
         * @param array $attributes Block attributes.
         * @return string Class name, or an empty string.
         */
        public static function row_class( array $attributes ): string {
            return false === ( $attributes['sideStack'] ?? true ) ? 'is-side-row' : '';
        }

        /**
         * How much of the frame an image fills on each device, in percent.
         *
         * @since 1.2.6
         *
         * @param array $attributes Block attributes.
         * @return array{Desktop: int, Tablet: int, Mobile: int}
         */
        public static function shares( array $attributes ): array {
            return array(
                'Desktop' => 50,
                'Tablet'  => 50,
                'Mobile'  => '' === self::row_class( $attributes ) ? 100 : 50,
            );
        }

        /**
         * Renders both images, the before image first, also when the stylesheet swaps them.
         *
         * @since 1.2.6
         *
         * @param array{before: string, after: string} $images Markup of each image.
         * @param array<string, string>                $labels The label of each side, empty when they are off.
         * @param array{width: int, height: int}       $size   Size of the after image, 0 when it is not known.
         * @param string                               $mark   The watermark, which each image has, or an empty string.
         * @param string                               $button The button that opens both images large, or an empty string.
         * @param bool                                 $swaps  Whether the stylesheet swaps the images.
         * @return string The frame.
         */
        public static function render( array $images, array $labels, array $size, string $mark, string $button, bool $swaps ): string {
            // Both images have the shape of the after image, so they are equally high.
            $ratio  = $size['width'] > 0 && $size['height'] > 0 ? ' style="--gslider-ba-ratio:' . $size['width'] . ' / ' . $size['height'] . '"' : '';
            $output = '<div class="gslider-before-after-frame"' . $ratio . '>';
            // In the end corner of the two.
            $images[ $swaps ? 'before' : 'after' ] .= $button;
            foreach ( $images as $side => $image ) {
                $label   = isset( $labels[ $side ] ) ? '<span class="gslider-before-after-label is-' . $side . '">' . esc_html( $labels[ $side ] ) . '</span>' : '';
                $output .= '<div class="gslider-before-after-side is-' . $side . '">' . $label . $image . $mark . '</div>';
            }
            return $output . '</div>';
        }
    }
}
