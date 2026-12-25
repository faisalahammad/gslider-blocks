<?php
/**
 * Shared carousel Swiper settings builder.
 *
 * Compiles the responsive Swiper configuration a server-rendered carousel
 * prints on its wrapper, for the standard carousel, the marquee and the
 * phones-only carousel modes.
 *
 * @package GSlider\Carousel
 * @since   1.2.4
 */

namespace GSlider\Carousel;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( SwiperSettingsBuilder::class, false ) ) {

    /**
     * Builds the Swiper settings of a carousel block.
     *
     * @since 1.2.4
     */
    class SwiperSettingsBuilder {

        /**
         * Above this many slides the bullets switch to dynamic bullets, so a
         * long carousel shows a short row of dots instead of one per slide.
         *
         * @since 1.2.4
         *
         * @var int
         */
        private const MANY_SLIDES = 8;

        /**
         * Class of the scrollbar element the pagination style `scrollbar` prints.
         *
         * @since 1.2.4
         *
         * @var string
         */
        public const SCROLLBAR_CLASS = 'gslider-carousel-scrollbar';

        /**
         * Slides per view of one breakpoint of the standard carousel.
         *
         * A whole number stays an integer. A decimal, such as 1.2 to show part of
         * the next card, is kept to two places; the spotlight always uses one. A
         * missing or non-numeric value falls back, and the count is at least one.
         *
         * @since 1.2.4
         *
         * @param mixed $value        Stored column count for the breakpoint.
         * @param int   $fallback     Count used when the value is missing.
         * @param bool  $is_spotlight Whether the centred spotlight is on.
         * @return int|float Slides per view for Swiper.
         */
        public static function slides_per_view( $value, int $fallback, bool $is_spotlight ) {
            $count = is_numeric( $value ) ? max( 1.0, (float) $value ) : (float) $fallback;
            if ( $is_spotlight ) {
                return round( $count, 2 );
            }
            return floor( $count ) === $count ? (int) $count : round( $count, 2 );
        }

        /**
         * Compiles responsive Swiper configuration payload from block attributes and render context.
         *
         * The `centeredSlides` and `freeMode` attributes turn on centred
         * slides and free scrolling in the standard carousel.
         *
         * The context carries the resolved values: `carousel_mode`,
         * `carousel_effect`, `carousel_direction`, `slide_count`, `block_id`,
         * the per-device navigation and pagination maps, and the spotlight,
         * tilt and hover options. The pagination class names the element the
         * pagination is drawn into inside the block.
         *
         * @since 1.2.4
         *
         * @param array  $attributes       Raw block attributes.
         * @param array  $context          Compiled block rendering context.
         * @param string $pagination_class Class of the pagination element.
         * @return array<string, mixed> Swiper configuration array.
         */
        public static function build( array $attributes, array $context, string $pagination_class ): array {
            $carousel_mode = $context['carousel_mode'] ?? 'carousel';
            if ( 'marquee' === $carousel_mode ) {
                $marquee_speed           = isset( $context['marquee_speed'] ) ? (int) $context['marquee_speed'] : 6000;
                $marquee_pause           = ! empty( $context['marquee_pause_on_hover'] );
                $carousel_per_column     = isset( $attributes['carouselPerColumn'] ) && is_array( $attributes['carouselPerColumn'] )
                    ? $attributes['carouselPerColumn']
                    : array( 'Desktop' => 3, 'Tablet' => 2, 'Mobile' => 1 );
                $carousel_per_column_gap = isset( $attributes['carouselPerColumnGap'] ) && is_array( $attributes['carouselPerColumnGap'] )
                    ? $attributes['carouselPerColumnGap']
                    : array( 'Desktop' => 10, 'Tablet' => 10, 'Mobile' => 10 );

                return array(
                    'effect'         => 'slide',
                    'freeMode'       => array(
                        'enabled'  => true,
                        'momentum' => false,
                    ),
                    'loop'           => true,
                    'allowTouchMove' => false,
                    'speed'          => $marquee_speed,
                    'autoplay'       => array(
                        'delay'                => 0,
                        'disableOnInteraction' => false,
                        'pauseOnMouseEnter'    => $marquee_pause,
                    ),
                    'breakpoints'    => array(
                        0    => array(
                            'slidesPerView' => isset( $carousel_per_column['Mobile'] ) ? (int) $carousel_per_column['Mobile'] : 1,
                            'spaceBetween'  => isset( $carousel_per_column_gap['Mobile'] ) ? (int) $carousel_per_column_gap['Mobile'] : 0,
                            'speed'         => $marquee_speed,
                            'autoplay'      => array( 'delay' => 0 ),
                            'navigation'    => array( 'enabled' => false ),
                            'pagination'    => array( 'enabled' => false ),
                        ),
                        768  => array(
                            'slidesPerView' => isset( $carousel_per_column['Tablet'] ) ? (int) $carousel_per_column['Tablet'] : 2,
                            'spaceBetween'  => isset( $carousel_per_column_gap['Tablet'] ) ? (int) $carousel_per_column_gap['Tablet'] : 20,
                            'speed'         => $marquee_speed,
                            'autoplay'      => array( 'delay' => 0 ),
                            'navigation'    => array( 'enabled' => false ),
                            'pagination'    => array( 'enabled' => false ),
                        ),
                        1025 => array(
                            'slidesPerView' => isset( $carousel_per_column['Desktop'] ) ? (int) $carousel_per_column['Desktop'] : 3,
                            'spaceBetween'  => isset( $carousel_per_column_gap['Desktop'] ) ? (int) $carousel_per_column_gap['Desktop'] : 20,
                            'speed'         => $marquee_speed,
                            'autoplay'      => array( 'delay' => 0 ),
                            'navigation'    => array( 'enabled' => false ),
                            'pagination'    => array( 'enabled' => false ),
                        ),
                    ),
                    'navigation'     => array( 'enabled' => false ),
                    'pagination'     => array( 'enabled' => false ),
                );
            }

            $carousel_per_column     = isset( $attributes['carouselPerColumn'] ) && is_array( $attributes['carouselPerColumn'] )
                ? $attributes['carouselPerColumn']
                : array( 'Desktop' => 3, 'Tablet' => 2, 'Mobile' => 1 );
            $carousel_per_column_gap = isset( $attributes['carouselPerColumnGap'] ) && is_array( $attributes['carouselPerColumnGap'] )
                ? $attributes['carouselPerColumnGap']
                : array( 'Desktop' => 10, 'Tablet' => 10, 'Mobile' => 10 );
            $speed                   = isset( $attributes['speed'] ) && is_array( $attributes['speed'] )
                ? $attributes['speed']
                : array( 'Desktop' => 800, 'Tablet' => 800, 'Mobile' => 800 );
            $autoplay                = ! empty( $attributes['autoplay'] );
            $autoplay_delay          = isset( $attributes['autoplayDelay'] ) && is_array( $attributes['autoplayDelay'] )
                ? $attributes['autoplayDelay']
                : array( 'Desktop' => 5000, 'Tablet' => 5000, 'Mobile' => 5000 );
            $infinite_loop           = isset( $attributes['infiniteLoop'] ) ? (bool) $attributes['infiniteLoop'] : true;
            $allow_touch_move        = isset( $attributes['allowTouchMove'] ) ? (bool) $attributes['allowTouchMove'] : true;
            // Gutenberg omits attributes left at their default (on), so a missing value means on.
            $pause_on_hover          = ! isset( $attributes['pauseOnHover'] ) || ! empty( $attributes['pauseOnHover'] );
            $stop_on_last_slide      = ! empty( $attributes['stopOnLastSlide'] );
            $reverse_direction       = ! empty( $attributes['reverseDirection'] );
            $carousel_effect         = $context['carousel_effect'] ?? 'slide';
            $mousewheel_control      = ! empty( $attributes['mousewheelControl'] );
            $keyboard_navigation     = ! empty( $attributes['keyboardNavigation'] );
            $pagination_type         = isset( $attributes['paginationType'] ) ? sanitize_text_field( (string) $attributes['paginationType'] ) : 'bullets';
            // Dynamic bullets follow the slide direction; a vertical carousel keeps its bullets in a row.
            // A long carousel gets them even when the setting is off: one dot per slide would wrap.
            $dynamic_bullets         = ( ! empty( $attributes['dynamicBullets'] ) || ( $context['slide_count'] ?? 0 ) > self::MANY_SLIDES )
                && 'vertical' !== ( $context['carousel_direction'] ?? 'horizontal' );

            $nav_enabled_data        = $context['navigation_enabled_data'];
            $pagination_enabled_data = $context['pagination_enabled_data'];
            // Patterns and old posts can carry no block ID; a selector must not start with ". " then.
            $scope                   = '' !== $context['block_id'] ? '.' . $context['block_id'] . ' ' : '';
            $is_spotlight            = ! empty( $context['enable_spotlight'] );

            $swiper_config = array(
                'effect'         => $carousel_effect,
                'breakpoints'    => array(
                    0    => array(
                        'slidesPerView' => self::slides_per_view( $carousel_per_column['Mobile'] ?? null, 1, $is_spotlight ),
                        'spaceBetween'  => isset( $carousel_per_column_gap['Mobile'] ) ? (int) $carousel_per_column_gap['Mobile'] : 0,
                        'speed'         => isset( $speed['Mobile'] ) ? (int) $speed['Mobile'] : 800,
                        'autoplay'      => $autoplay ? array( 'delay' => isset( $autoplay_delay['Mobile'] ) ? (int) $autoplay_delay['Mobile'] : 5000 ) : false,
                        'navigation'    => array( 'enabled' => $nav_enabled_data['Mobile'] ),
                        'pagination'    => array( 'enabled' => $pagination_enabled_data['Mobile'] ),
                    ),
                    768  => array(
                        'slidesPerView' => self::slides_per_view( $carousel_per_column['Tablet'] ?? null, 2, $is_spotlight ),
                        'spaceBetween'  => isset( $carousel_per_column_gap['Tablet'] ) ? (int) $carousel_per_column_gap['Tablet'] : 20,
                        'speed'         => isset( $speed['Tablet'] ) ? (int) $speed['Tablet'] : 800,
                        'autoplay'      => $autoplay ? array( 'delay' => isset( $autoplay_delay['Tablet'] ) ? (int) $autoplay_delay['Tablet'] : 5000 ) : false,
                        'navigation'    => array( 'enabled' => $nav_enabled_data['Tablet'] ),
                        'pagination'    => array( 'enabled' => $pagination_enabled_data['Tablet'] ),
                    ),
                    1025 => array(
                        'slidesPerView' => self::slides_per_view( $carousel_per_column['Desktop'] ?? null, 3, $is_spotlight ),
                        'spaceBetween'  => isset( $carousel_per_column_gap['Desktop'] ) ? (int) $carousel_per_column_gap['Desktop'] : 20,
                        'speed'         => isset( $speed['Desktop'] ) ? (int) $speed['Desktop'] : 800,
                        'autoplay'      => $autoplay ? array( 'delay' => isset( $autoplay_delay['Desktop'] ) ? (int) $autoplay_delay['Desktop'] : 5000 ) : false,
                        'navigation'    => array( 'enabled' => $nav_enabled_data['Desktop'] ),
                        'pagination'    => array( 'enabled' => $pagination_enabled_data['Desktop'] ),
                    ),
                ),
                'loop'           => $infinite_loop,
                'autoplay'       => $autoplay ? array(
                    'pauseOnMouseEnter'    => $pause_on_hover || ! empty( $context['enable_tilt'] ) || 'none' !== ( $context['card_hover_animation'] ?? 'none' ),
                    'disableOnInteraction' => false,
                    'stopOnLastSlide'      => $stop_on_last_slide,
                    'reverseDirection'     => $reverse_direction,
                ) : false,
                'allowTouchMove' => $allow_touch_move,
                'mousewheel'     => $mousewheel_control,
                'keyboard'       => $keyboard_navigation ? array(
                    'enabled'        => true,
                    'onlyInViewport' => true,
                    'pageUpDown'     => false,
                ) : false,
                // Swiper 14 injects its own arrow icon unless `addIcons` is off.
                // Our stylesheet draws the default arrow, sized by the saved
                // `font-size` on `::after`, so the injected icon stays off.
                'navigation'     => array(
                    'enabled'  => $context['any_navigation_enabled'],
                    'nextEl'   => $scope . '.swiper-button-next',
                    'prevEl'   => $scope . '.swiper-button-prev',
                    'addIcons' => false,
                ),
                'pagination'     => array(
                    'enabled'        => $context['any_pagination_enabled'],
                    'el'             => $scope . '.' . $pagination_class,
                    'type'           => $pagination_type,
                    'dynamicBullets' => 'bullets' === $pagination_type ? $dynamic_bullets : false,
                    'clickable'      => true,
                ),
            );

            // Numbers and lines are bullets drawn differently; the scrollbar replaces the pagination.
            $pagination_style = self::pagination_style( $pagination_type );
            if ( 'numbers' === $pagination_style || 'lines' === $pagination_style ) {
                $swiper_config['pagination']['type']           = 'bullets';
                $swiper_config['pagination']['dynamicBullets'] = false;
                if ( 'numbers' === $pagination_style ) {
                    // view.js turns this into a renderBullet that prints the slide number.
                    $swiper_config['pagination']['renderNumbers'] = true;
                }
            } elseif ( 'scrollbar' === $pagination_style ) {
                $swiper_config['pagination']['enabled'] = false;
                $swiper_config['scrollbar']             = array(
                    'enabled'       => $context['any_pagination_enabled'],
                    'el'            => $scope . '.' . self::SCROLLBAR_CLASS,
                    'draggable'     => true,
                    'hide'          => false,
                    'snapOnRelease' => true,
                );
                foreach ( array( 0 => 'Mobile', 768 => 'Tablet', 1025 => 'Desktop' ) as $breakpoint => $device ) {
                    $swiper_config['breakpoints'][ $breakpoint ]['scrollbar']  = array( 'enabled' => $pagination_enabled_data[ $device ] );
                    $swiper_config['breakpoints'][ $breakpoint ]['pagination'] = array( 'enabled' => false );
                }
            }

            if ( $is_spotlight || ! empty( $attributes['centeredSlides'] ) ) {
                $swiper_config['centeredSlides'] = true;
            }

            // Free scroll: the carousel glides with the swipe and stops anywhere.
            if ( ! empty( $attributes['freeMode'] ) ) {
                $swiper_config['freeMode'] = array(
                    'enabled'  => true,
                    'momentum' => true,
                );
            }

            if ( 'vertical' === ( $context['carousel_direction'] ?? 'horizontal' ) ) {
                $swiper_config['direction'] = 'vertical';
                // The progress bar stays a horizontal bar, as in a horizontal carousel.
                $swiper_config['pagination']['progressbarOpposite'] = true;
            }

            // Cross-fade hides the outgoing slide, which would show through a transparent card.
            if ( 'fade' === $carousel_effect ) {
                $swiper_config['fadeEffect'] = array( 'crossFade' => true );
            }

            // Slides per step: only when set, so carousels at the default keep their settings.
            if ( ! $is_spotlight && empty( $swiper_config['centeredSlides'] ) ) {
                $steps = self::steps( $attributes['slidesPerStep'] ?? null );
                if ( $steps ) {
                    foreach ( array( 0 => 'Mobile', 768 => 'Tablet', 1025 => 'Desktop' ) as $breakpoint => $device ) {
                        $swiper_config['breakpoints'][ $breakpoint ]['slidesPerGroup'] = self::slides_per_group( $steps[ $device ], $swiper_config['breakpoints'][ $breakpoint ]['slidesPerView'] );
                    }
                }
            }

            // Rows: only when set, so carousels at the default keep their settings.
            $rows = self::carousel_rows( $attributes, $context, ! empty( $swiper_config['centeredSlides'] ) );
            if ( $rows ) {
                // Swiper's grid slides, never loops and never follows one slide's height.
                $swiper_config['effect'] = 'slide';
                $swiper_config['loop']   = false;
                unset( $swiper_config['fadeEffect'] );
                foreach ( array( 0 => 'Mobile', 768 => 'Tablet', 1025 => 'Desktop' ) as $breakpoint => $device ) {
                    $swiper_config['breakpoints'][ $breakpoint ]['grid'] = array(
                        'rows' => $rows[ $device ],
                        'fill' => 'column',
                    );
                }
            }

            // Adaptive height: only when set, so carousels at the default keep their settings.
            if ( ! $rows && self::adaptive_height( $attributes, $context ) ) {
                $swiper_config['autoHeight'] = true;
            }

            if ( 'mobile-only' === $carousel_mode ) {
                $swiper_config['breakpoints'][1025] = array(
                    'enabled'       => false,
                    'slidesPerView' => isset( $carousel_per_column['Desktop'] ) ? (int) $carousel_per_column['Desktop'] : 3,
                );
            }

            return $swiper_config;
        }

        /**
         * Rows per device, 1 to 3, filled column by column (Swiper's grid).
         * Null when every device has one row, and in a carousel that cannot
         * have rows: vertical, centred or spotlight, and the Post Carousel's
         * Overlay Grid and Newsroom layouts. A marquee returns before this.
         *
         * @param array $attributes Block attributes.
         * @param array $context    Normalized render context.
         * @param bool  $centered   Whether the slides are centred.
         * @return array<string,int>|null
         */
        public static function carousel_rows( array $attributes, array $context, bool $centered = false ): ?array {
            if ( $centered || ! empty( $context['enable_spotlight'] )
                || 'vertical' === ( $context['carousel_direction'] ?? 'horizontal' )
                || in_array( $context['post_layout_mode'] ?? '', array( 'grid', 'newsroom' ), true ) ) {
                return null;
            }
            $value = isset( $attributes['carouselRows'] ) && is_array( $attributes['carouselRows'] ) ? $attributes['carouselRows'] : array();
            $rows  = array();
            foreach ( array( 'Desktop', 'Tablet', 'Mobile' ) as $device ) {
                $rows[ $device ] = isset( $value[ $device ] ) && is_numeric( $value[ $device ] ) ? max( 1, min( 3, (int) $value[ $device ] ) ) : 1;
            }
            return array( 1, 1, 1 ) === array_values( $rows ) ? null : $rows;
        }

        /**
         * Whether the carousel follows the height of the slides in view
         * (Swiper's `autoHeight`): turned on, with Equal Heights off, in a
         * carousel that moves sideways. A marquee returns before this.
         *
         * @param array $attributes Block attributes.
         * @param array $context    Normalized render context.
         * @return bool
         */
        public static function adaptive_height( array $attributes, array $context ): bool {
            return ! empty( $attributes['adaptiveHeight'] )
                && false === ( $attributes['equalHeight'] ?? true )
                && 'vertical' !== ( $context['carousel_direction'] ?? 'horizontal' );
        }

        /**
         * The pagination styles drawn on top of Swiper's own types: numbered
         * bullets, short lines, and a draggable scrollbar. Any other value is
         * one of Swiper's types (bullets, fraction, progress bar) and gives an
         * empty string, so existing carousels keep their pagination.
         *
         * @since 1.2.4
         *
         * @param mixed $type Stored `paginationType`.
         * @return string `numbers`, `lines`, `scrollbar` or an empty string.
         */
        public static function pagination_style( $type ): string {
            return is_string( $type ) && in_array( $type, array( 'numbers', 'lines', 'scrollbar' ), true ) ? $type : '';
        }

        /**
         * The slides each arrow press moves on each device, from the
         * `slidesPerStep` attribute: a whole number, or 0 for a full page. A
         * missing or malformed value counts as one slide.
         *
         * @since 1.2.4
         *
         * @param mixed $value Stored `slidesPerStep`.
         * @return array<string, int>|null Steps per device, or null while every device moves one slide.
         */
        public static function steps( $value ): ?array {
            $steps = array();
            foreach ( array( 'Desktop', 'Tablet', 'Mobile' ) as $device ) {
                $step             = is_array( $value ) && isset( $value[ $device ] ) && is_numeric( $value[ $device ] ) ? (int) $value[ $device ] : 1;
                $steps[ $device ] = $step < 0 ? 1 : $step;
            }
            return array( 1, 1, 1 ) === array_values( $steps ) ? null : $steps;
        }

        /**
         * Swiper's `slidesPerGroup` for one breakpoint: the step, never more
         * than the whole slides in view, so no slide is skipped; a full page
         * (0) is every whole slide in view.
         *
         * @since 1.2.4
         *
         * @param int       $step     Step from steps().
         * @param int|float $per_view slidesPerView of the breakpoint.
         * @return int Slides per group, at least one.
         */
        public static function slides_per_group( int $step, $per_view ): int {
            $whole = max( 1, (int) floor( (float) $per_view ) );
            return 0 === $step ? $whole : max( 1, min( $step, $whole ) );
        }
    }
}
