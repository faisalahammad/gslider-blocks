<?php
/**
 * Shared carousel wrapper attribute builder.
 *
 * Builds the classes and data attributes of the outer element of a
 * server-rendered carousel block through `get_block_wrapper_attributes()`.
 *
 * @package GSlider\Carousel
 * @since   1.2.4
 */

namespace GSlider\Carousel;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( WrapperBuilder::class, false ) ) {

    /**
     * Builds the wrapper attributes of a carousel block.
     *
     * @since 1.2.4
     */
    class WrapperBuilder {

        /**
         * Builds the serialized wrapper attribute string of a carousel.
         *
         * The classes follow this order: the wrapper class, the block ID, the
         * lead classes (what the block shows, such as its layout and preset),
         * the carousel mode, the arrow placement, the custom classes, the
         * autoplay progress, direction and thumbnail strip states, the layout
         * classes (modifiers of the layout), and the spotlight, hover,
         * pagination and equal height states.
         *
         * @since 1.2.4
         *
         * @param array    $context         Compiled block rendering context.
         * @param array    $swiper_settings Compiled Swiper configuration.
         * @param string   $wrapper_class   Class that names the block's wrapper.
         * @param string[] $lead_classes    Classes printed right after the block ID.
         * @param string[] $layout_classes  Classes printed after the thumbnail strip states.
         * @return string Escaped wrapper attribute string.
         */
        public static function build( array $context, array $swiper_settings, string $wrapper_class, array $lead_classes = array(), array $layout_classes = array() ): string {
            $wrapper_classes = self::classes( $context, $wrapper_class, $lead_classes, $layout_classes );

            $wrapper_data = array(
                'data-swiper-settings' => wp_json_encode( $swiper_settings ),
            );

            $global_id = $context['global_id'] ?? '';
            if ( '' !== $global_id ) {
                $wrapper_data['id'] = $global_id;
            }

            $has_entrance_animation = ! empty( $context['has_entrance_animation'] );
            if ( $has_entrance_animation ) {
                $wrapper_data['data-animation-settings'] = wp_json_encode(
                    array(
                        'duration' => $context['animation_duration'],
                        'delay'    => $context['animation_delay'],
                        'offset'   => $context['animation_offset'],
                        'easing'   => $context['animation_easing'],
                    )
                );
            }

            if ( ! empty( $context['enable_stagger'] ) && $has_entrance_animation ) {
                $wrapper_data['data-stagger-enabled'] = '1';
                $wrapper_data['data-stagger-delay']   = wp_json_encode( $context['stagger_delay'] );
            }

            if ( ! empty( $context['enable_tilt'] ) ) {
                $wrapper_data['data-tilt-max']         = wp_json_encode( $context['tilt_max_angle'] );
                $wrapper_data['data-tilt-perspective'] = wp_json_encode( $context['tilt_perspective'] );
                $wrapper_data['data-tilt-scale']       = wp_json_encode( $context['tilt_scale'] );
                $wrapper_data['data-tilt-speed']       = wp_json_encode( $context['tilt_speed'] );
            }

            return self::attributes( $wrapper_classes, $wrapper_data );
        }

        /**
         * The wrapper classes of a carousel, in the order build() prints
         * them. The block editor adds the same ones to its preview.
         *
         * @since 1.2.4
         *
         * @param array    $context        Compiled block rendering context.
         * @param string   $wrapper_class  Class that names the block's wrapper.
         * @param string[] $lead_classes   Classes printed right after the block ID.
         * @param string[] $layout_classes Classes printed after the thumbnail strip states.
         * @return string[] Classes; empty ones are dropped when printed.
         */
        public static function classes( array $context, string $wrapper_class, array $lead_classes = array(), array $layout_classes = array() ): array {
            $carousel_mode   = $context['carousel_mode'] ?? 'carousel';
            $navigation      = isset( $context['navigation'] ) && is_array( $context['navigation'] ) ? $context['navigation'] : array();
            $wrapper_classes = array_merge(
                array( $wrapper_class, $context['block_id'] ?? '' ),
                $lead_classes,
                array(
                    'is-mode-' . $carousel_mode,
                    $navigation['position_type'] ?? '',
                    $navigation['arrow_position'] ?? '',
                    $context['global_class'] ?? '',
                )
            );

            if ( ! empty( $context['show_autoplay_progress'] ) && 'marquee' !== $carousel_mode ) {
                $wrapper_classes[] = 'has-autoplay-progress';
            }

            // Arrows that show on hover and keyboard focus only; never in the marquee, which has none.
            if ( ! empty( $navigation['enabled'] ) && 'hover' === ( $navigation['visibility'] ?? 'always' ) && 'marquee' !== $carousel_mode ) {
                $wrapper_classes[] = 'has-arrows-on-hover';
            }

            if ( 'vertical' === ( $context['carousel_direction'] ?? 'horizontal' ) ) {
                $wrapper_classes[] = 'is-direction-vertical';
            }

            if ( ! empty( $context['show_thumb_strip'] ) ) {
                $wrapper_classes[] = 'has-thumb-strip';
                if ( 'fill' === ( $context['thumb_strip_size'] ?? 'small' ) ) {
                    $wrapper_classes[] = 'is-thumbs-fill';
                }
            }

            $wrapper_classes = array_merge( $wrapper_classes, $layout_classes );

            if ( ! empty( $context['enable_spotlight'] ) ) {
                $wrapper_classes[] = 'is-spotlight';
            }

            $card_hover_animation = $context['card_hover_animation'] ?? 'none';
            if ( 'none' !== $card_hover_animation ) {
                $wrapper_classes[] = 'gslider-card-hover-' . $card_hover_animation;
            }

            if ( ! empty( $context['any_pagination_enabled'] ) ) {
                $wrapper_classes[] = 'has-pagination';
            }

            if ( ! empty( $context['equal_height'] ) ) {
                $wrapper_classes[] = 'has-equal-height';
            }

            return $wrapper_classes;
        }

        /**
         * Builds a wrapper attribute string from classes, data attributes and an ID.
         *
         * Empty classes are dropped. The ID is added only when it is not empty.
         *
         * @since 1.2.4
         *
         * @param string[]              $classes   Wrapper classes, in order.
         * @param array<string, string> $data      Other attributes, in order.
         * @param string                $global_id Sanitized HTML ID, or an empty string.
         * @return string Escaped wrapper attribute string.
         */
        public static function attributes( array $classes, array $data, string $global_id = '' ): string {
            $wrapper = array( 'class' => implode( ' ', array_filter( $classes ) ) ) + $data;

            if ( '' !== $global_id ) {
                $wrapper['id'] = $global_id;
            }

            return get_block_wrapper_attributes( $wrapper );
        }
    }
}
