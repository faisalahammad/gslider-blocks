<?php
/**
 * Navigation and pagination builder of the server-rendered carousels.
 *
 * Renders accessible Swiper navigation arrows and pagination containers
 * for both inside and outside carousel placements.
 *
 * @package GSlider\Carousel
 * @since   1.2.3
 */

namespace GSlider\Carousel;

use GSlider\Classes\SupportSVG;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( NavigationBuilder::class, false ) ) {

    /**
     * Builds navigation arrows and pagination markup for the server-rendered carousel blocks.
     *
     * @since 1.2.3
     */
    class NavigationBuilder {

        /**
         * Renders prev/next navigation controls for the specified placement slot.
         *
         * @since 1.2.3
         *
         * @param string $position Target placement slot ('inside' or 'outside').
         * @param array  $config   Normalized navigation configuration.
         * @return string Rendered HTML markup, or empty string when disabled/not matched.
         */
        public static function render_navigation( string $position, array $config ): string {
            if ( empty( $config['enabled'] ) || ( $config['position_type'] ?? 'outside' ) !== $position ) {
                return '';
            }

            $use_custom_icons    = ! empty( $config['use_custom_icons'] );
            $nav_container_class = $use_custom_icons
                ? 'gslider-navigation-custom-icon-wrapper'
                : 'gslider-navigation-default-icon-wrapper';
            $arrow_position      = isset( $config['arrow_position'] ) ? (string) $config['arrow_position'] : 'center';
            $container_class     = $nav_container_class . ' ' . $position . ' ' . $arrow_position;

            // A block may name the arrows by what they move, such as "Previous products".
            $prev_label  = isset( $config['prev_label'] ) && '' !== (string) $config['prev_label'] ? (string) $config['prev_label'] : __( 'Previous slide', 'gslider-blocks' );
            $next_label  = isset( $config['next_label'] ) && '' !== (string) $config['next_label'] ? (string) $config['next_label'] : __( 'Next slide', 'gslider-blocks' );
            $prev_markup = self::render_arrow_button(
                'swiper-button-prev',
                $prev_label,
                isset( $config['left'] ) && is_array( $config['left'] ) ? $config['left'] : array(),
                $use_custom_icons
            );
            $next_markup = self::render_arrow_button(
                'swiper-button-next',
                $next_label,
                isset( $config['right'] ) && is_array( $config['right'] ) ? $config['right'] : array(),
                $use_custom_icons
            );

            return '<div class="' . esc_attr( $container_class ) . '">' . "\n"
                . '    ' . $prev_markup . "\n"
                . '    ' . $next_markup . "\n"
                . '</div>';
        }

        /**
         * Renders the Swiper pagination element for the specified placement slot.
         *
         * @since 1.2.3
         *
         * @param string $position                 Target placement slot ('inside' or 'outside').
         * @param string $block_id                 Sanitized unique block identifier.
         * @param bool   $enabled                  Whether pagination is enabled on any breakpoint.
         * @param string $pagination_position_type Configured pagination placement ('inside' or 'outside').
         * @param string $pagination_class         Class the block's Swiper settings select the pagination by.
         * @return string Rendered HTML markup, or empty string when disabled/not matched.
         */
        public static function render_pagination( string $position, string $block_id, bool $enabled, string $pagination_position_type, string $pagination_class, string $style = '' ): string {
            if ( ! $enabled || $pagination_position_type !== $position ) {
                return '';
            }

            // The scrollbar: view.js makes it a labelled slider that the arrow keys move.
            if ( 'scrollbar' === $style ) {
                return '<div class="' . esc_attr( 'swiper-scrollbar ' . SwiperSettingsBuilder::SCROLLBAR_CLASS . ' is-' . $position ) . '"'
                    . ' data-label="' . esc_attr( __( 'Carousel position', 'gslider-blocks' ) ) . '"'
                    /* translators: 1: current slide number, 2: number of slides. */
                    . ' data-value-text="' . esc_attr( __( 'Slide %1$s of %2$s', 'gslider-blocks' ) ) . '"></div>';
            }

            $class = 'swiper-pagination ' . $pagination_class;
            if ( 'outside' === $position ) {
                $class .= ' swiper-pagination-' . $block_id;
            }
            if ( 'numbers' === $style || 'lines' === $style ) {
                $class .= ' is-' . $style;
            }

            return '<div class="' . esc_attr( $class ) . '" aria-label="' . esc_attr( __( 'Carousel pagination', 'gslider-blocks' ) ) . '"></div>';
        }

        /**
         * Play/pause button for a carousel that moves on its own.
         *
         * It starts in the playing state, so its name says what pressing it does.
         * view.js swaps the name and the icon, and hides the button when reduced
         * motion keeps the carousel still.
         *
         * @param string $pause_label Name while it moves. Empty for the one of a carousel.
         * @param string $play_label  Name while it is paused. Empty for the one of a carousel.
         * @return string Button markup.
         */
        public static function render_play_pause( string $pause_label = '', string $play_label = '' ): string {
            $pause_label = '' !== $pause_label ? $pause_label : __( 'Pause carousel', 'gslider-blocks' );
            $play_label  = '' !== $play_label ? $play_label : __( 'Play carousel', 'gslider-blocks' );

            return '<button type="button" class="gslider-play-pause" aria-label="' . esc_attr( $pause_label ) . '"'
                . ' data-label-pause="' . esc_attr( $pause_label ) . '" data-label-play="' . esc_attr( $play_label ) . '">'
                . '<svg class="gslider-play-pause-icon is-pause" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>'
                . '<svg class="gslider-play-pause-icon is-play" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>'
                . '</button>';
        }

        /**
         * Renders a single previous/next arrow control button with optional custom SVG or image icon.
         *
         * @since 1.2.3
         *
         * @param string $direction_class  Button class ('swiper-button-prev' or 'swiper-button-next').
         * @param string $aria_label       Accessible button label.
         * @param array  $arrow_config     Custom icon alignment, SVG HTML, image URL, and alt text.
         * @param bool   $use_custom_icons Whether custom arrow icons are enabled.
         * @return string Rendered arrow button HTML.
         */
        private static function render_arrow_button( string $direction_class, string $aria_label, array $arrow_config, bool $use_custom_icons ): string {
            $inner_html = '';

            if ( $use_custom_icons ) {
                $align     = isset( $arrow_config['align'] ) ? (string) $arrow_config['align'] : 'icon';
                $html      = isset( $arrow_config['html'] ) ? (string) $arrow_config['html'] : '';
                $image_url = isset( $arrow_config['image_url'] ) ? (string) $arrow_config['image_url'] : '';
                $image_alt = isset( $arrow_config['image_alt'] ) ? (string) $arrow_config['image_alt'] : '';

                if ( 'icon' === $align && '' !== $html ) {
                    $inner_html = SupportSVG::sanitize_inline_svg( $html );
                } elseif ( 'image' === $align && '' !== $image_url ) {
                    $inner_html = '<img src="' . esc_url( $image_url ) . '" alt="' . esc_attr( $image_alt ) . '" />';
                }
            }

            return '<div class="' . esc_attr( $direction_class ) . '" role="button" tabindex="0" aria-label="' . esc_attr( $aria_label ) . '">'
                . $inner_html
                . '</div>';
        }
    }
}
