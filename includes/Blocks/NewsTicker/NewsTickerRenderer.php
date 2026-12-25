<?php
/**
 * News Ticker Block Server-Side Renderer.
 *
 * Queries posts through the shared PostQueryBuilder and renders a label and
 * one headline at a time, with previous / next buttons and a play/pause
 * button. view.js starts the Swiper from the settings on the wrapper.
 *
 * @package GSlider\Blocks\NewsTicker
 * @since   1.2.3
 */

namespace GSlider\Blocks\NewsTicker;

use GSlider\Carousel\AttributeSanitizer;
use GSlider\Carousel\WrapperBuilder;
use GSlider\Query\PostQueryBuilder;
use WP_Query;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( NewsTickerRenderer::class, false ) ) {

    /**
     * Renders the `gslider-blocks/news-ticker` block.
     *
     * @since 1.2.3
     */
    class NewsTickerRenderer {

        /**
         * Effects the ticker changes headlines with.
         *
         * @since 1.2.3
         *
         * @var string[]
         */
        private const ALLOWED_EFFECTS = array( 'slide', 'fade' );

        /**
         * Ways the ticker shows its headlines: one at a time, a continuous
         * line, rolling up, or typed out letter by letter.
         *
         * @since 1.2.3
         *
         * @var string[]
         */
        private const ALLOWED_STYLES = array( 'step', 'marquee', 'vertical', 'typewriter' );

        /**
         * Renders the block.
         *
         * @since 1.2.3
         *
         * @param array    $attributes Block attributes.
         * @param string   $content    Block content (unused, the block is dynamic).
         * @param WP_Block $block      Block instance (unused).
         * @return string Rendered HTML, or an empty string when no post matches.
         */
        public static function render( array $attributes, string $content = '', $block = null ): string {
            unset( $content, $block );

            $query_options = PostQueryBuilder::parse_query_options( $attributes );
            $posts_query   = new WP_Query( PostQueryBuilder::build_query_args( $query_options ) );
            $posts         = is_array( $posts_query->posts ) ? $posts_query->posts : array();
            // Sticky posts can push the count over the limit.
            $posts = array_slice( $posts, 0, (int) $query_options['posts_per_page'] );

            if ( empty( $posts ) ) {
                return '';
            }

            $show_date = ! isset( $attributes['showDate'] ) || ! empty( $attributes['showDate'] );
            $typewriter = 'typewriter' === self::resolve_style( $attributes );
            $items      = '';
            foreach ( $posts as $post ) {
                $post_id = (int) ( is_object( $post ) ? $post->ID : $post );
                $items  .= self::render_item( $post_id, $show_date, $typewriter );
            }

            $label    = self::label_text( $attributes );
            $settings = self::build_settings( $attributes, count( $posts ) );

            $output  = '<div ' . self::wrapper_attributes( $attributes, $settings ) . '>';
            if ( ! isset( $attributes['showLabel'] ) || ! empty( $attributes['showLabel'] ) ) {
                $output .= '<div class="gslider-news-ticker-label"><span class="gslider-news-ticker-label-text">' . esc_html( $label ) . '</span></div>';
            }
            $output .= '<div class="gslider-news-ticker-track swiper" role="region" aria-label="' . esc_attr( $label ) . '">';
            $output .= '<div class="swiper-wrapper">' . $items . '</div>';
            $output .= '</div>';
            $output .= self::render_controls( $attributes, count( $posts ) );
            $output .= '</div>';

            return $output;
        }

        /**
         * The label text, or the translated default when it is empty.
         *
         * @since 1.2.3
         *
         * @param array $attributes Block attributes.
         * @return string Label text.
         */
        public static function label_text( array $attributes ): string {
            $label = isset( $attributes['labelText'] ) && is_string( $attributes['labelText'] ) ? trim( wp_strip_all_tags( $attributes['labelText'] ) ) : '';
            return '' !== $label ? $label : __( 'Breaking News', 'gslider-blocks' );
        }

        /**
         * The effect the ticker changes headlines with; anything unknown slides.
         *
         * @since 1.2.3
         *
         * @param array $attributes Block attributes.
         * @return string `slide` or `fade`.
         */
        public static function resolve_effect( array $attributes ): string {
            $effect = isset( $attributes['tickerEffect'] ) && is_string( $attributes['tickerEffect'] ) ? $attributes['tickerEffect'] : 'slide';
            return in_array( $effect, self::ALLOWED_EFFECTS, true ) ? $effect : 'slide';
        }

        /**
         * The ticker style; anything unknown is `step`.
         *
         * @since 1.2.3
         *
         * @param array $attributes Block attributes.
         * @return string `step`, `marquee`, `vertical` or `typewriter`.
         */
        public static function resolve_style( array $attributes ): string {
            $style = isset( $attributes['tickerStyle'] ) && is_string( $attributes['tickerStyle'] ) ? $attributes['tickerStyle'] : 'step';
            return in_array( $style, self::ALLOWED_STYLES, true ) ? $style : 'step';
        }

        /**
         * Builds the Swiper settings of the ticker.
         *
         * The navigation elements are found by view.js inside the block, so
         * the settings carry no selectors. A missing attribute means its
         * default, because Gutenberg leaves defaults out of the block comment.
         * The marquee runs on a CSS animation, not on Swiper: its settings are
         * its speed in pixels per second and whether hovering pauses it. The
         * vertical style slides up. The typewriter types each headline at
         * `typeSpeed` milliseconds a letter, holds it for the delay, then
         * moves on; it runs on its own script, not on Swiper.
         *
         * @since 1.2.3
         *
         * @param array $attributes Block attributes.
         * @param int   $post_count Number of headlines.
         * @return array<string, mixed> Swiper settings.
         */
        public static function build_settings( array $attributes, int $post_count ): array {
            $style          = self::resolve_style( $attributes );
            $pause_on_hover = ! isset( $attributes['pauseOnHover'] ) || ! empty( $attributes['pauseOnHover'] );

            if ( 'typewriter' === $style ) {
                return array(
                    'typeSpeed'    => AttributeSanitizer::get_clamped_responsive_int( $attributes['typeSpeed'] ?? null, 50, 10, 300 ),
                    'delay'        => AttributeSanitizer::get_clamped_responsive_int( $attributes['autoplayDelay'] ?? null, 4000, 1000, 30000 ),
                    'pauseOnHover' => $pause_on_hover,
                );
            }

            if ( 'marquee' === $style ) {
                return array(
                    'marqueeSpeed' => AttributeSanitizer::get_clamped_responsive_int( $attributes['marqueeSpeed'] ?? null, 60, 10, 400 ),
                    'pauseOnHover' => $pause_on_hover,
                );
            }

            $effect   = 'vertical' === $style ? 'slide' : self::resolve_effect( $attributes );
            $autoplay = ( ! isset( $attributes['autoplay'] ) || ! empty( $attributes['autoplay'] ) ) && $post_count > 1;
            $delay    = AttributeSanitizer::get_clamped_responsive_int( $attributes['autoplayDelay'] ?? null, 4000, 1000, 30000 );
            $speed    = AttributeSanitizer::get_clamped_responsive_int( $attributes['speed'] ?? null, 600, 0, 5000 );

            $breakpoints = array();
            foreach ( array( 0 => 'Mobile', 768 => 'Tablet', 1025 => 'Desktop' ) as $width => $device ) {
                $breakpoints[ $width ] = array(
                    'speed'    => $speed[ $device ],
                    'autoplay' => $autoplay ? array( 'delay' => $delay[ $device ] ) : false,
                );
            }

            $settings = array(
                'effect'         => $effect,
                'slidesPerView'  => 1,
                'spaceBetween'   => 0,
                'loop'           => $post_count > 1,
                'speed'          => $speed['Desktop'],
                'allowTouchMove' => ! isset( $attributes['allowTouchMove'] ) || ! empty( $attributes['allowTouchMove'] ),
                'autoplay'       => $autoplay ? array(
                    'delay'                => $delay['Desktop'],
                    'disableOnInteraction' => false,
                    'pauseOnMouseEnter'    => $pause_on_hover,
                ) : false,
                'breakpoints'    => $breakpoints,
            );

            if ( 'vertical' === $style ) {
                $settings['direction'] = 'vertical';
            }

            if ( 'fade' === $effect ) {
                // Cross-fade hides the outgoing headline, which would show through the transparent track.
                $settings['fadeEffect'] = array( 'crossFade' => true );
            }

            return $settings;
        }

        /**
         * Renders one headline.
         *
         * The typewriter types into an empty span hidden from assistive
         * technology; the full title stays in its own span and names the link.
         *
         * @param int  $post_id    Post ID.
         * @param bool $show_date  Whether the date follows the headline.
         * @param bool $typewriter Whether the ticker types its headlines.
         * @return string Slide HTML.
         */
        private static function render_item( int $post_id, bool $show_date, bool $typewriter = false ): string {
            $title = get_the_title( $post_id );
            if ( '' === trim( wp_strip_all_tags( $title ) ) ) {
                $title = __( '(no title)', 'gslider-blocks' );
            }

            $html  = '<div class="swiper-slide gslider-news-ticker-item">';
            $text  = esc_html( wp_strip_all_tags( $title ) );
            if ( $typewriter ) {
                $text = '<span class="gslider-news-ticker-typed" aria-hidden="true"></span><span class="gslider-news-ticker-full">' . $text . '</span>';
            }
            // The title attribute shows the whole headline when the line cuts it short.
            $html .= '<a class="gslider-news-ticker-link" href="' . esc_url( (string) get_permalink( $post_id ) ) . '" title="' . esc_attr( wp_strip_all_tags( $title ) ) . '">' . $text . '</a>';
            if ( $show_date ) {
                $html .= ' <time class="gslider-news-ticker-date" datetime="' . esc_attr( (string) get_the_date( 'c', $post_id ) ) . '">' . esc_html( (string) get_the_date( '', $post_id ) ) . '</time>';
            }
            $html .= '</div>';

            return $html;
        }

        /**
         * Renders the previous, play/pause and next buttons.
         *
         * @param array $attributes Block attributes.
         * @param int   $post_count Number of headlines.
         * @return string Controls HTML, or an empty string with one headline or no controls.
         */
        private static function render_controls( array $attributes, int $post_count ): string {
            if ( $post_count < 2 ) {
                return '';
            }

            $style      = self::resolve_style( $attributes );
            $is_marquee = 'marquee' === $style;
            // A marquee always moves and has no headline to step to; the typewriter always types.
            $show_navigation = ! $is_marquee && ( ! isset( $attributes['showNavigation'] ) || ! empty( $attributes['showNavigation'] ) );
            $autoplay        = $is_marquee || 'typewriter' === $style || ! isset( $attributes['autoplay'] ) || ! empty( $attributes['autoplay'] );
            $show_play_pause = $autoplay && ( ! isset( $attributes['showPlayPause'] ) || ! empty( $attributes['showPlayPause'] ) );
            if ( ! $show_navigation && ! $show_play_pause ) {
                return '';
            }

            $chevron = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M14.6 7l-1.2-1L8 12l5.4 6 1.2-1-4.6-5z"/></svg>';
            $html    = '<div class="gslider-news-ticker-controls">';
            if ( $show_navigation ) {
                $html .= '<button type="button" class="gslider-news-ticker-button gslider-news-ticker-prev" aria-label="' . esc_attr__( 'Previous headline', 'gslider-blocks' ) . '">' . $chevron . '</button>';
            }
            if ( $show_play_pause ) {
                $pause = __( 'Pause ticker', 'gslider-blocks' );
                $play  = __( 'Play ticker', 'gslider-blocks' );
                $html .= '<button type="button" class="gslider-news-ticker-button gslider-news-ticker-toggle" aria-label="' . esc_attr( $pause ) . '" data-label-pause="' . esc_attr( $pause ) . '" data-label-play="' . esc_attr( $play ) . '">'
                    . '<svg class="is-pause" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>'
                    . '<svg class="is-play" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>'
                    . '</button>';
            }
            if ( $show_navigation ) {
                $html .= '<button type="button" class="gslider-news-ticker-button gslider-news-ticker-next" aria-label="' . esc_attr__( 'Next headline', 'gslider-blocks' ) . '">' . $chevron . '</button>';
            }
            $html .= '</div>';

            return $html;
        }

        /**
         * Builds the wrapper attributes with `get_block_wrapper_attributes()`.
         *
         * @param array $attributes Block attributes.
         * @param array $settings   Swiper settings.
         * @return string Attribute string.
         */
        private static function wrapper_attributes( array $attributes, array $settings ): string {
            $classes = array(
                'gslider-news-ticker-wrapper',
                isset( $attributes['blockId'] ) ? sanitize_html_class( (string) $attributes['blockId'] ) : '',
                'is-effect-' . self::resolve_effect( $attributes ),
                'is-style-' . self::resolve_style( $attributes ),
                AttributeSanitizer::sanitize_global_classes( $attributes['globalClass'] ?? '' ),
            );

            $global_id = isset( $attributes['globalID'] ) ? sanitize_html_class( (string) $attributes['globalID'] ) : '';

            return WrapperBuilder::attributes( $classes, array( 'data-ticker-settings' => wp_json_encode( $settings ) ), $global_id );
        }
    }
}
