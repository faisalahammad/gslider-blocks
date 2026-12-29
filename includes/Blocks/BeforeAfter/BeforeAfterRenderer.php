<?php
/**
 * Before/After Block Server-Side Renderer.
 *
 * Prints two images on top of each other, a native range input and a divider.
 * The stylesheet cuts the before image at the start position, so the page
 * shows the comparison without any script.
 *
 * @package GSlider\Blocks\BeforeAfter
 * @since   1.2.6
 */

namespace GSlider\Blocks\BeforeAfter;

use GSlider\Carousel\AttributeSanitizer;
use GSlider\Carousel\IconMarkup;
use GSlider\Carousel\WrapperBuilder;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( BeforeAfterRenderer::class, false ) ) {

    /**
     * Renders the `gslider-blocks/before-after` block.
     *
     * @since 1.2.6
     */
    class BeforeAfterRenderer {

        /**
         * Where the divider stands without a setting: the share of the before image, in percent.
         *
         * @since 1.2.6
         *
         * @var int
         */
        private const START_POSITION = 50;

        /**
         * Schemes the address of an image can have. The editor refuses the same ones.
         *
         * @since 1.2.6
         *
         * @var string[]
         */
        private const PROTOCOLS = array( 'http', 'https' );

        /**
         * Shapes of the handle that have a class of their own.
         *
         * @since 1.2.6
         *
         * @var string[]
         */
        private const HANDLE_SHAPES = array( 'pill', 'bar', 'arrows', 'none' );

        /**
         * Renders the block.
         *
         * @since 1.2.6
         *
         * @param array         $attributes Block attributes.
         * @param string        $content    Block content (unused, the block is dynamic).
         * @param WP_Block|null $block      Block instance.
         * @return string Rendered HTML, or an empty string when no comparison has both images.
         */
        public static function render( array $attributes, string $content = '', $block = null ): string {
            unset( $content );

            // The fonts of the page are collected from the attributes of each block after it is rendered. No label needs one here.
            if ( false === ( $attributes['showLabels'] ?? true ) && $block instanceof \WP_Block ) {
                unset( $block->parsed_block['attrs']['labelFontFamily'] );
            }

            $items = isset( $attributes['items'] ) && is_array( $attributes['items'] ) ? $attributes['items'] : array();
            foreach ( $items as $item ) {
                $comparison = is_array( $item ) ? self::render_comparison( $item, $attributes ) : '';
                if ( '' !== $comparison ) {
                    return '<div ' . self::wrapper_attributes( $attributes ) . '>' . $comparison . '</div>';
                }
            }

            return '';
        }

        /**
         * Decides which image a side shows: the attachment, or the stored address when there is none.
         *
         * @since 1.2.6
         *
         * @param array  $item Stored item.
         * @param string $side `before` or `after`.
         * @return array{id: int, url: string, alt: string} The attachment ID, 0 for an image by address;
         *               the address, empty without an image; and the alt text, of the item or else of the media library.
         */
        public static function image_of( array $item, string $side ): array {
            $item  = ItemDefaults::complete( $item );
            $id    = $item[ $side . 'Id' ];
            $alt   = $item[ $side . 'Alt' ];
            $image = $id > 0 ? wp_get_attachment_image_src( $id, 'full' ) : false;

            if ( $image ) {
                return array(
                    'id'  => $id,
                    'url' => (string) $image[0],
                    'alt' => '' !== $alt ? $alt : trim( wp_strip_all_tags( (string) get_post_meta( $id, '_wp_attachment_image_alt', true ) ) ),
                );
            }

            return array(
                'id'  => 0,
                'url' => '' !== esc_url( $item[ $side . 'Url' ], self::PROTOCOLS ) ? $item[ $side . 'Url' ] : '',
                'alt' => $alt,
            );
        }

        /**
         * Renders one comparison.
         *
         * @since 1.2.6
         *
         * @param array $item       Stored item.
         * @param array $attributes Block attributes.
         * @return string The figure, or an empty string when an image is missing.
         */
        private static function render_comparison( array $item, array $attributes ): string {
            $before = self::render_image( $item, 'before' );
            $after  = self::render_image( $item, 'after' );
            if ( '' === $before || '' === $after ) {
                return '';
            }

            $before_label = self::typed_label( $attributes, 'before' );
            $after_label  = self::typed_label( $attributes, 'after' );

            if ( '' !== $before_label ) {
                /* translators: {value} is a number from 0 to 100, {label} a text of the author, such as 2019. Both stay as they are: how much of this image shows. */
                $value_text = str_replace( '{label}', $before_label, __( '{value}% {label}', 'gslider-blocks' ) );
            } else {
                /* translators: {value} is a number from 0 to 100 and stays as it is: how much of the before image shows. */
                $value_text = __( '{value}% before', 'gslider-blocks' );
            }

            // The script puts in the one of a smaller screen.
            $start = self::start_positions( $attributes )['desktop'];

            $output  = '<figure class="gslider-before-after"><div class="gslider-before-after-frame">';
            $output .= $before . $after;
            if ( false !== ( $attributes['showLabels'] ?? true ) ) {
                $output .= '<span class="gslider-before-after-label is-before">' . esc_html( '' !== $before_label ? $before_label : __( 'Before', 'gslider-blocks' ) ) . '</span>';
                $output .= '<span class="gslider-before-after-label is-after">' . esc_html( '' !== $after_label ? $after_label : __( 'After', 'gslider-blocks' ) ) . '</span>';
            }
            // The divider follows the input: the focus ring of the handle needs this order.
            // Without autocomplete="off" a browser puts the old value back after its Back button, but not the divider.
            $output .= '<input type="range" class="gslider-before-after-range" min="0" max="100" step="1" autocomplete="off" value="' . esc_attr( (string) $start ) . '"';
            $output .= ' aria-label="' . esc_attr( __( 'Compare before and after', 'gslider-blocks' ) ) . '"';
            $output .= ' aria-valuetext="' . esc_attr( str_replace( '{value}', (string) $start, $value_text ) ) . '"';
            $output .= ' data-value-text="' . esc_attr( $value_text ) . '">';
            $output .= '<div class="gslider-before-after-divider" aria-hidden="true"><span class="gslider-before-after-handle">' . self::render_handle_icon( $attributes ) . '</span></div>';
            $output .= '</div></figure>';

            return $output;
        }

        /**
         * The label the author typed for one side.
         *
         * @since 1.2.6
         *
         * @param array  $attributes Block attributes.
         * @param string $side       `before` or `after`.
         * @return string Text for esc_html() or esc_attr(), empty when the translated word shows.
         */
        private static function typed_label( array $attributes, string $side ): string {
            $label = $attributes[ $side . 'Label' ] ?? '';
            if ( ! is_string( $label ) ) {
                return '';
            }

            // The same as savedText() and trim() of the editor: every space of Unicode counts, also one that is stored as an entity.
            $label = html_entity_decode( $label, ENT_QUOTES | ENT_HTML5, 'UTF-8' );
            $label = (string) preg_replace( '/^[\s\p{Z}\x{FEFF}]+|[\s\p{Z}\x{FEFF}]+$/u', '', $label );

            // esc_html() and esc_attr() leave an entity as it is. This text has none left.
            return str_replace( '&', '&amp;', $label );
        }

        /**
         * The classes that tell when and where the labels show. The defaults have none.
         *
         * @since 1.2.6
         *
         * @param array $attributes Block attributes.
         * @return string Class names, or an empty string.
         */
        private static function label_classes( array $attributes ): string {
            $classes = array();
            if ( 'hover' === ( $attributes['labelVisibility'] ?? '' ) ) {
                $classes[] = 'has-labels-on-hover';
            }
            $position = $attributes['labelPosition'] ?? '';
            if ( 'start' === $position || 'center' === $position ) {
                $classes[] = 'is-labels-' . $position;
            }

            return implode( ' ', $classes );
        }

        /**
         * The shape of the handle; an unknown one is a circle.
         *
         * @since 1.2.6
         *
         * @param array $attributes Block attributes.
         * @return string `circle`, `pill`, `bar`, `arrows` or `none`.
         */
        private static function handle_shape( array $attributes ): string {
            $shape = $attributes['handleShape'] ?? '';
            return in_array( $shape, self::HANDLE_SHAPES, true ) ? $shape : 'circle';
        }

        /**
         * Renders the picked icon of the handle. Without one the stylesheet draws two arrows.
         *
         * @since 1.2.6
         *
         * @param array $attributes Block attributes.
         * @return string The icon, or an empty string for a shape that has no room for it.
         */
        private static function render_handle_icon( array $attributes ): string {
            if ( in_array( self::handle_shape( $attributes ), array( 'bar', 'none' ), true ) ) {
                return '';
            }

            // Sanitized there.
            $icon = IconMarkup::resolve( $attributes, 'handleIcon', '' );
            // An SVG can be left without anything to draw. The arrows are better than an empty handle.
            $is_drawn = 1 === preg_match( '/<(?:path|circle|ellipse|rect|polygon|polyline|line)\b/i', $icon );
            return $is_drawn ? '<span class="gslider-before-after-handle-icon">' . $icon . '</span>' : '';
        }

        /**
         * Renders the image of one side.
         *
         * @since 1.2.6
         *
         * @param array  $item Stored item.
         * @param string $side `before` or `after`.
         * @return string The image, or an empty string without one.
         */
        private static function render_image( array $item, string $side ): string {
            $image = self::image_of( $item, $side );
            $class = 'gslider-before-after-image is-' . $side;

            if ( $image['id'] > 0 ) {
                $attr = array(
                    'class'     => $class,
                    'loading'   => 'lazy',
                    'decoding'  => 'async',
                    'draggable' => 'false',
                    'alt'       => $image['alt'],
                );
                // WordPress adds "auto" to the sizes of a lazy image. Without a width and a height,
                // as for an SVG, the browser would then ignore the ratio the file has.
                $source = wp_get_attachment_image_src( $image['id'], 'full' );
                if ( ! empty( $source[1] ) && ! empty( $source[2] ) ) {
                    $attr['sizes'] = self::image_sizes();
                }

                return (string) wp_get_attachment_image( $image['id'], 'full', false, $attr );
            }

            if ( '' === $image['url'] ) {
                return '';
            }

            return '<img src="' . esc_url( $image['url'], self::PROTOCOLS ) . '" class="' . esc_attr( $class ) . '" alt="' . esc_attr( $image['alt'] ) . '" loading="lazy" decoding="async" draggable="false">';
        }

        /**
         * The `sizes` of a library image: how wide the comparison stands on the page.
         *
         * @since 1.2.6
         *
         * @return string Value of the attribute.
         */
        private static function image_sizes(): string {
            return '100vw';
        }

        /**
         * Where the divider stands before a visitor moves it: the share of the before image, in percent.
         *
         * An empty tablet or phone value takes the one of the next larger device. A value that is
         * no number from 0 to 100 counts as the middle.
         *
         * @since 1.2.6
         *
         * @param array $attributes Block attributes.
         * @return array{desktop: int, tablet: int, mobile: int} Whole numbers from 0 to 100.
         */
        private static function start_positions( array $attributes ): array {
            $stored    = $attributes['startPosition'] ?? array();
            $stored    = is_array( $stored ) ? $stored : array();
            $positions = array();
            $position  = self::START_POSITION;
            foreach ( array( 'Desktop', 'Tablet', 'Mobile' ) as $device ) {
                $value = $stored[ $device ] ?? '';
                if ( '' !== $value ) {
                    // The control stores a number as a string.
                    $is_number = ( is_int( $value ) || is_float( $value ) || is_string( $value ) ) && 1 === preg_match( '/^\d+(\.\d+)?$/D', (string) $value );
                    $position  = $is_number && (float) $value <= 100 ? (int) round( (float) $value ) : self::START_POSITION;
                }
                $positions[ strtolower( $device ) ] = $position;
            }

            return $positions;
        }

        /**
         * The classes of the devices whose divider goes up and down. Left/right has none.
         *
         * An empty tablet or phone value follows the next larger device, and so does one that is no
         * text. A text that is not known counts as left/right.
         *
         * @since 1.2.6
         *
         * @param array $attributes Block attributes.
         * @return string Class names, or an empty string.
         */
        private static function vertical_classes( array $attributes ): string {
            $stored      = $attributes['orientation'] ?? array();
            $stored      = is_array( $stored ) ? $stored : array();
            $orientation = '';
            $classes     = array();
            foreach ( array( 'Desktop', 'Tablet', 'Mobile' ) as $device ) {
                $value       = $stored[ $device ] ?? '';
                $orientation = is_string( $value ) && '' !== $value ? $value : $orientation;
                if ( 'vertical' === $orientation ) {
                    $classes[] = 'is-vertical-' . strtolower( $device );
                }
            }

            return implode( ' ', $classes );
        }

        /**
         * The classes that tell the script how the divider moves. A drag has none.
         *
         * @since 1.2.6
         *
         * @param array $attributes Block attributes.
         * @return string Class names, or an empty string.
         */
        private static function move_classes( array $attributes ): string {
            $move_on = $attributes['moveOn'] ?? 'drag';
            if ( 'hover' === $move_on ) {
                return empty( $attributes['hoverReturn'] ) ? 'is-move-hover' : 'is-move-hover is-hover-return';
            }

            return 'click' === $move_on ? 'is-move-click' : '';
        }

        /**
         * Builds the attributes of the wrapper.
         *
         * @since 1.2.6
         *
         * @param array $attributes Block attributes.
         * @return string Escaped attribute string.
         */
        private static function wrapper_attributes( array $attributes ): string {
            $block_id  = $attributes['blockId'] ?? '';
            $global_id = $attributes['globalID'] ?? '';
            $shape     = self::handle_shape( $attributes );
            $classes   = array(
                'gslider-before-after-wrapper',
                is_string( $block_id ) ? sanitize_html_class( $block_id ) : '',
                'is-type-wipe',
                true === ( $attributes['swapSides'] ?? false ) ? 'is-swapped' : '',
                self::vertical_classes( $attributes ),
                self::move_classes( $attributes ),
                self::label_classes( $attributes ),
                'circle' !== $shape ? 'is-handle-' . $shape : '',
                false === ( $attributes['showDivider'] ?? true ) ? 'has-no-divider' : '',
                AttributeSanitizer::sanitize_global_classes( $attributes['globalClass'] ?? '' ),
            );

            // The stylesheet takes the one that fits the screen. Always with the percent sign.
            $start = array();
            foreach ( self::start_positions( $attributes ) as $device => $position ) {
                $start[] = '--gslider-ba-start-' . $device . ':' . $position . '%';
            }

            return WrapperBuilder::attributes(
                $classes,
                array( 'style' => implode( ';', $start ) ),
                is_string( $global_id ) ? sanitize_html_class( $global_id ) : ''
            );
        }
    }
}
