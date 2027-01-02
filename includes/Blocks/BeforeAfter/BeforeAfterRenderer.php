<?php
/**
 * Before/After Block Server-Side Renderer.
 *
 * Prints the images on top of each other, a native range input for each divider
 * and what else the type of the comparison has. The stylesheet draws the start
 * position, so the page shows the comparison without any script.
 *
 * @package GSlider\Blocks\BeforeAfter
 * @since   1.2.6
 */

namespace GSlider\Blocks\BeforeAfter;

use GSlider\Carousel\AttributeSanitizer;
use GSlider\Carousel\CarouselEffect;
use GSlider\Carousel\IconMarkup;
use GSlider\Carousel\NavigationBuilder;
use GSlider\Carousel\RequestContext;
use GSlider\Carousel\ResponsiveImages;
use GSlider\Carousel\SwiperSettingsBuilder;
use GSlider\Carousel\ThumbStripBuilder;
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
         * Where the two dividers of three images stand at first, in percent.
         *
         * @since 1.2.6
         *
         * @var int[]
         */
        private const THREE_STARTS = array( 33, 67 );

        /**
         * Closer together than this, in percent, the two ends of the sweep are no path.
         *
         * @since 1.2.6
         *
         * @var int
         */
        private const SHORTEST_SWEEP = 5;

        /**
         * Two dividers never get closer than this, in percent. The script has the same.
         *
         * @since 1.2.6
         *
         * @var int
         */
        private const DIVIDER_GAP = 5;

        /**
         * Schemes the address of an image can have. The editor refuses the same ones.
         *
         * @since 1.2.6
         *
         * @var string[]
         */
        private const PROTOCOLS = array( 'http', 'https' );

        /**
         * Layouts of a comparison and its content that have a class of their own.
         *
         * @since 1.2.6
         *
         * @var string[]
         */
        private const CONTENT_LAYOUTS = array( 'card', 'split', 'hero' );

        /**
         * Width in px from which a comparison and its content stand beside each other, as in styles/_case.scss.
         *
         * @since 1.2.6
         *
         * @var int
         */
        private const SPLIT_WIDTH = 760;

        /**
         * Corners for a content over the picture. The first is the default.
         *
         * @since 1.2.6
         *
         * @var string[]
         */
        private const HERO_POSITIONS = array( 'bottom-start', 'bottom-end', 'top-start', 'top-end' );

        /**
         * Smallest height in px of a picture with a content over it, as in styles/_hero.scss.
         *
         * @since 1.2.6
         *
         * @var int
         */
        private const HERO_HEIGHT = 480;

        /**
         * Share of the comparison beside its content without a setting, in percent, as in styles/_case.scss.
         *
         * @since 1.2.6
         *
         * @var int
         */
        private const SPLIT_SHARE = 50;

        /**
         * Shapes of the handle that have a class of their own.
         *
         * @since 1.2.6
         *
         * @var string[]
         */
        private const HANDLE_SHAPES = array( 'pill', 'bar', 'arrows', 'none' );

        /**
         * Tags that stay in a caption and in the text of a case. Of any other, the contents stay. The editor has the same lists in src/blocks/before-after/captionHtml.ts.
         *
         * @since 1.2.6
         *
         * @var string[]
         */
        private const CAPTION_TAGS = array( 'a', 'b', 'br', 'code', 'em', 'i', 'mark', 's', 'small', 'span', 'strong', 'sub', 'sup', 'u' );

        /**
         * Attributes that every tag of a caption can have.
         *
         * @since 1.2.6
         *
         * @var string[]
         */
        private const CAPTION_ATTRIBUTES = array( 'class', 'dir', 'lang', 'title' );

        /**
         * Attributes that only a link in a caption can have.
         *
         * @since 1.2.6
         *
         * @var string[]
         */
        private const LINK_ATTRIBUTES = array( 'href', 'rel', 'target' );

        /**
         * Protocols of a link in a caption and of the button. An address without one stays too.
         *
         * @since 1.2.6
         *
         * @var string[]
         */
        private const LINK_PROTOCOLS = array( 'http', 'https', 'mailto', 'tel' );

        /**
         * Elements that go with their contents, which are code or no text of a page.
         *
         * @since 1.2.6
         *
         * @var string[]
         */
        private const REMOVED_ELEMENTS = array( 'iframe', 'math', 'noembed', 'noframes', 'noscript', 'object', 'plaintext', 'script', 'style', 'svg', 'template', 'textarea', 'title', 'xmp' );

        /**
         * Places of the watermark. An unknown one counts as the last.
         *
         * @since 1.2.6
         *
         * @var string[]
         */
        private const WATERMARK_PLACES = array( 'top-start', 'top-center', 'top-end', 'center-start', 'center-center', 'center-end', 'bottom-start', 'bottom-center', 'bottom-end' );

        /**
         * Class of the pagination of a carousel of cases.
         *
         * @since 1.2.6
         *
         * @var string
         */
        private const PAGINATION_CLASS = 'gslider-before-after-pagination';

        /**
         * With more cases the count takes the place of the dots where arrows are.
         *
         * @since 1.2.6
         *
         * @var int
         */
        private const MAX_DOTS_WITH_COUNT = 5;

        /**
         * Columns of a grid without a number of its own, as in the stylesheet.
         *
         * @since 1.2.6
         *
         * @var array<string, int>
         */
        private const GRID_COLUMNS = array(
            'Desktop' => 3,
            'Tablet'  => 2,
            'Mobile'  => 1,
        );

        /**
         * Above this the dots of a row would not fit on a phone.
         *
         * @since 1.2.6
         *
         * @var int
         */
        private const MAX_ROW_DOTS = 8;

        /**
         * The switch of each text, and the keys of an item that it hides. The editor has the same in withoutHidden.ts.
         *
         * @since 1.2.6
         *
         * @var array<string, string[]>
         */
        private const TEXT_SWITCHES = array(
            'showCaption' => array( 'captionHtml' ),
            'showCredits' => array( 'beforeCredit', 'middleCredit', 'afterCredit' ),
            'showEyebrow' => array( 'eyebrow' ),
            'showTitle'   => array( 'title' ),
            'showText'    => array( 'textHtml' ),
            'showDetails' => array( 'details' ),
            'showButton'  => array( 'buttonText' ),
        );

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
            $has_labels = false !== ( $attributes['showLabels'] ?? true ) && CompareType::has_labels( CompareType::resolve( $attributes ) );
            if ( ! $has_labels && $block instanceof \WP_Block ) {
                unset( $block->parsed_block['attrs']['labelFontFamily'] );
            }
            if ( $block instanceof \WP_Block ) {
                foreach ( array( 'Title', 'Text', 'Details', 'Button' ) as $part ) {
                    if ( false === ( $attributes[ 'show' . $part ] ?? true ) ) {
                        unset( $block->parsed_block['attrs'][ 'case' . $part . 'FontFamily' ] );
                    }
                }
                if ( false === ( $attributes['showCaption'] ?? true ) && false === ( $attributes['showCredits'] ?? true ) ) {
                    unset( $block->parsed_block['attrs']['captionFontFamily'] );
                }
            }

            $size  = self::image_size( $attributes['imageSize'] ?? '' );
            $items = isset( $attributes['items'] ) && is_array( $attributes['items'] ) ? $attributes['items'] : array();
            $items = array_filter(
                $items,
                static function ( $item ) use ( $attributes, $size ) {
                    return is_array( $item ) && self::has_images( FilterType::item( $item, $attributes ), array( 'before', 'after' ), $size );
                }
            );
            if ( 'three' === CompareType::resolve( $attributes ) ) {
                $complete = array_filter(
                    $items,
                    static function ( $item ) use ( $size ) {
                        return self::has_images( $item, array( 'middle' ), $size );
                    }
                );
                // The type is the one of the whole block. Without any middle image it is a wipe.
                $items = $complete ? $complete : $items;
                if ( ! $complete ) {
                    // Read before the type changes: three images have no hero, a wipe has one.
                    $attributes['contentLayout'] = self::content_layout( $attributes );
                    $attributes['compareType']   = 'wipe';
                }
            }
            if ( ! $items ) {
                return '';
            }

            $items = array_values( $items );
            $count = count( $items );
            if ( 1 === $count ) {
                // The only case has no layout of several.
                unset( $attributes['collectionLayout'] );
            }
            $filter = self::is_grid( $attributes ) ? CategoryFilter::render( $items, $attributes ) : '';
            if ( '' === $filter && $block instanceof \WP_Block ) {
                unset( $block->parsed_block['attrs']['filterButtonFontFamily'] );
            }
            if ( 1 === $count ) {
                return '<div ' . self::wrapper_attributes( $attributes ) . '>' . self::render_case( $items[0], $size, $attributes ) . '</div>';
            }

            $is_carousel = self::is_carousel( $attributes );
            $cases = '';
            foreach ( $items as $index => $item ) {
                $cases .= self::render_case( $item, $size, $attributes, self::case_name( $item, $index + 1, $count ), $is_carousel, '' !== $filter ? array_keys( CategoryFilter::categories( $item ) ) : array(), array( $index + 1, $count ) );
            }
            if ( $is_carousel ) {
                return self::render_carousel( $cases, $attributes, $items );
            }
            $is_row = self::is_grid_row( $attributes );
            $layout = array( self::is_grid( $attributes ) ? 'is-cases-grid' : 'is-cases-stack', $is_row ? 'is-grid-row' : '' );
            return '<div ' . self::wrapper_attributes( $attributes, $layout ) . '>' . $filter . '<div class="gslider-before-after-cases" role="list">' . $cases . '</div>'
                . ( $is_row && $count <= self::MAX_ROW_DOTS ? self::render_row_dots( $count ) : '' ) . '</div>';
        }

        /**
         * Whether several cases stand in a carousel.
         *
         * @since 1.2.6
         *
         * @param array $attributes Block attributes.
         * @return bool False for a list, which an unknown value counts as.
         */
        public static function is_carousel( array $attributes ): bool {
            return 'carousel' === ( $attributes['collectionLayout'] ?? '' );
        }

        /**
         * Whether several cases stand in a grid.
         *
         * @since 1.2.6
         *
         * @param array $attributes Block attributes.
         * @return bool
         */
        private static function is_grid( array $attributes ): bool {
            return 'grid' === ( $attributes['collectionLayout'] ?? '' );
        }

        /**
         * Whether the grid is a row that scrolls sideways where the block is narrow, as on a phone.
         *
         * @since 1.2.6
         *
         * @param array $attributes Block attributes.
         * @return bool
         */
        private static function is_grid_row( array $attributes ): bool {
            return self::is_grid( $attributes ) && true === ( $attributes['gridPhoneRow'] ?? false );
        }

        /**
         * Renders a dot for each case of such a row. The script takes the attribute `hidden` away.
         *
         * @since 1.2.6
         *
         * @param int $count How many cases there are.
         * @return string The dots.
         */
        private static function render_row_dots( int $count ): string {
            $dots = '';
            for ( $place = 1; $place <= $count; $place++ ) {
                /* translators: 1: the place of a comparison. 2: how many there are. */
                $label = sprintf( __( 'Show case %1$d of %2$d', 'gslider-blocks' ), $place, $count );
                $dots .= '<button type="button" class="gslider-before-after-row-dot"' . ( 1 === $place ? ' aria-current="true"' : '' ) . ' aria-label="' . esc_attr( $label ) . '"></button>';
            }
            return '<div class="gslider-before-after-row-dots" role="group" aria-label="' . esc_attr__( 'Choose a case', 'gslider-blocks' ) . '" hidden>' . $dots . '</div>';
        }

        /**
         * How many cases stand beside each other on each device. gridColumns() of the editor decides the same.
         *
         * @since 1.2.6
         *
         * @param array $attributes Block attributes.
         * @return array<string, int> From 1 to 6, and 1 in another layout.
         */
        private static function grid_columns( array $attributes ): array {
            $stored  = self::is_grid( $attributes ) ? $attributes['gridColumns'] ?? array() : array();
            $largest = self::is_grid( $attributes ) ? self::GRID_COLUMNS : array_fill_keys( array( 'Desktop', 'Tablet', 'Mobile' ), 1 );
            $columns = array();
            $larger  = 6;
            foreach ( $largest as $device => $most ) {
                $own = is_array( $stored ) ? $stored[ $device ] ?? null : null;
                // A device without a number never has more than the next larger one.
                $larger             = is_numeric( $own ) ? max( 1, min( 6, (int) $own ) ) : min( $larger, $most );
                $columns[ $device ] = $larger;
            }
            if ( self::is_grid_row( $attributes ) ) {
                // One case is nearly as wide as the row.
                $columns['Mobile'] = 1;
            }
            return $columns;
        }

        /**
         * Renders the carousel around the cases, and loads what it needs on a page.
         *
         * @since 1.2.6
         *
         * @param string  $slides     Markup of the cases.
         * @param array   $attributes Block attributes.
         * @param array[] $items      The stored item of each case.
         * @return string The block.
         */
        private static function render_carousel( string $slides, array $attributes, array $items ): string {
            if ( RequestContext::is_frontend_request() ) {
                CarouselAssets::load();
            }

            $count    = count( $items );
            $context  = self::build_render_context( $attributes, $count );
            $style    = SwiperSettingsBuilder::pagination_style( $attributes['paginationType'] ?? '' );
            $controls = array();
            foreach ( array( 'inside', 'outside' ) as $place ) {
                $controls[ $place ] = NavigationBuilder::render_navigation( $place, $context['navigation'] )
                    . NavigationBuilder::render_pagination( $place, $context['block_id'], $context['any_pagination_enabled'], $context['pagination_position_type'], self::PAGINATION_CLASS, $style );
            }

            return '<div ' . self::wrapper_attributes( $attributes, array( 'is-cases-carousel' ), $context ) . '>'
                . '<div class="swiper" role="region" aria-label="' . esc_attr( __( 'Before and after cases', 'gslider-blocks' ) ) . '">'
                . '<div class="swiper-wrapper">' . $slides . '</div>' . $controls['inside'] . '</div>'
                . ( $context['show_thumb_strip'] ? self::render_thumb_strip( $items ) : '' )
                . ( self::shows_case_count( $attributes ) ? sprintf( '<span class="gslider-before-after-count" aria-hidden="true" dir="ltr">01 / %02d</span>', $count ) : '' )
                . $controls['outside'] . '</div>';
        }

        /**
         * Renders the thumbnails under the carousel: the after image of each case.
         *
         * @since 1.2.6
         *
         * @param array[] $items The stored item of each case, in the order of the slides.
         * @return string The strip.
         */
        private static function render_thumb_strip( array $items ): string {
            $thumbs = array();
            foreach ( $items as $index => $item ) {
                $title    = self::plain_text( ItemDefaults::complete( $item )['title'] );
                $image    = self::image_of( $item, 'after' );
                $thumbs[] = array(
                    'image' => $image['id'] > 0
                        ? (string) wp_get_attachment_image(
                            $image['id'],
                            'thumbnail',
                            false,
                            array(
                                'alt'     => '',
                                'loading' => 'lazy',
                            )
                        )
                        : '<img src="' . esc_url( $image['url'], self::PROTOCOLS ) . '" alt="" loading="lazy">',
                    /* translators: %d: the place of a comparison in a list. */
                    'label' => '' !== $title ? $title : sprintf( __( 'Case %d', 'gslider-blocks' ), $index + 1 ),
                );
            }
            return ThumbStripBuilder::render( $thumbs, 'gslider-post-thumbs gslider-before-after-thumbs swiper', __( 'Case thumbnails', 'gslider-blocks' ) );
        }

        /**
         * Whether the number of the case in view stands beside the controls.
         *
         * @since 1.2.6
         *
         * @param array $attributes Block attributes.
         * @return bool
         */
        private static function shows_case_count( array $attributes ): bool {
            return true === ( $attributes['showCaseCount'] ?? false );
        }

        /**
         * The names of the arrows, for the markup and for Swiper, which writes them again.
         *
         * @since 1.2.6
         *
         * @return array{prev: string, next: string}
         */
        private static function arrow_labels(): array {
            return array(
                'prev' => __( 'Previous case', 'gslider-blocks' ),
                'next' => __( 'Next case', 'gslider-blocks' ),
            );
        }

        /**
         * What the shared builders have to know about the carousel.
         *
         * @since 1.2.6
         *
         * @param array $attributes Block attributes.
         * @param int   $count      How many cases there are.
         * @return array<string, mixed> Render context.
         */
        private static function build_render_context( array $attributes, int $count ): array {
            $text = static function ( string $name, string $fallback ) use ( $attributes ): string {
                return isset( $attributes[ $name ] ) && is_string( $attributes[ $name ] ) ? sanitize_html_class( $attributes[ $name ] ) : $fallback;
            };
            // A finger swipes and has the dots: no arrows on a phone.
            $arrows     = self::per_device( $attributes['showNavigation'] ?? null, array( true, true, false ), 'is_bool' );
            $pagination = self::per_device( $attributes['showPagination'] ?? null, array( true, true, true ), 'is_bool' );
            if ( $count > self::MAX_DOTS_WITH_COUNT && self::shows_case_count( $attributes ) ) {
                // The count and the arrows do the same in less room.
                foreach ( array_keys( array_filter( $arrows ) ) as $device ) {
                    $pagination[ $device ] = false;
                }
            }
            $pagination = AttributeSanitizer::keep_a_way_to_move( $arrows, $pagination );
            $has_arrows = AttributeSanitizer::is_any_breakpoint_enabled( $arrows );
            $labels     = self::arrow_labels();

            return array(
                'block_id'                 => $text( 'blockId', '' ),
                'global_id'                => $text( 'globalID', '' ),
                'global_class'             => AttributeSanitizer::sanitize_global_classes( $attributes['globalClass'] ?? '' ),
                'carousel_mode'            => 'carousel',
                'carousel_effect'          => 'slide',
                'carousel_direction'       => 'horizontal',
                'slide_count'              => $count,
                // Whatever mode is stored, this is a carousel.
                'show_thumb_strip'         => CarouselEffect::shows_thumb_strip( array( 'showThumbsNav' => true === ( $attributes['showThumbsNav'] ?? false ) ) ),
                'thumb_strip_size'         => 'fill' === ( $attributes['thumbStripSize'] ?? '' ) ? 'fill' : 'small',
                'enable_spotlight'         => false,
                'show_play_pause'          => false,
                'any_navigation_enabled'   => $has_arrows,
                'any_pagination_enabled'   => AttributeSanitizer::is_any_breakpoint_enabled( $pagination ),
                'navigation_enabled_data'  => $arrows,
                'pagination_enabled_data'  => $pagination,
                'pagination_position_type' => 'inside' === ( $attributes['paginationPositionType'] ?? '' ) ? 'inside' : 'outside',
                'navigation'               => array(
                    'enabled'          => $has_arrows,
                    'position_type'    => 'inside' === ( $attributes['navigationArrowPositionType'] ?? '' ) ? 'inside' : 'outside',
                    'arrow_position'   => $text( 'navigationArrowPosition', 'center' ),
                    'visibility'       => 'hover' === ( $attributes['navigationArrowVisibility'] ?? '' ) ? 'hover' : 'always',
                    'prev_label'       => $labels['prev'],
                    'next_label'       => $labels['next'],
                    'use_custom_icons' => true === ( $attributes['navigationArrowsIconSwitcher'] ?? false ),
                    'left'             => self::arrow_icon( $attributes, 'Left', __( 'Left Arrow', 'gslider-blocks' ) ),
                    'right'            => self::arrow_icon( $attributes, 'Right', __( 'Right Arrow', 'gslider-blocks' ) ),
                ),
            );
        }

        /**
         * The own icon of an arrow.
         *
         * @since 1.2.6
         *
         * @param array  $attributes Block attributes.
         * @param string $side       `Left` or `Right`, as in the names of the attributes.
         * @param string $alt        Alt text of an image without one of its own.
         * @return array{align: string, html: string, image_url: string, image_alt: string}
         */
        private static function arrow_icon( array $attributes, string $side, string $alt ): array {
            $name = 'navigationArrowsIcon' . $side;
            $text = static function ( string $key, string $fallback ) use ( $attributes, $name ): string {
                $value = $attributes[ $name . $key ] ?? $fallback;
                return is_string( $value ) ? $value : $fallback;
            };
            return array(
                'align'     => $text( 'Align', 'icon' ),
                'html'      => IconMarkup::resolve( $attributes, $name, 'arrow-' . strtolower( $side ) ),
                'image_url' => $text( 'ImageUrl', '' ),
                'image_alt' => $text( 'ImageAlt', $alt ),
            );
        }

        /**
         * A stored value of each device, or the default where there is none.
         *
         * @since 1.2.6
         *
         * @param mixed    $value    Stored value.
         * @param array    $defaults For the desktop, the tablet and the phone.
         * @param callable $is_valid Whether a value can be used.
         * @return array<string, mixed> Values by device.
         */
        private static function per_device( $value, array $defaults, callable $is_valid ): array {
            $values = array_combine( array( 'Desktop', 'Tablet', 'Mobile' ), $defaults );
            foreach ( $values as $device => $fallback ) {
                $stored            = is_array( $value ) ? $value[ $device ] ?? null : null;
                $values[ $device ] = $is_valid( $stored ) ? $stored : $fallback;
            }
            return $values;
        }

        /**
         * The Swiper settings of a carousel of cases, for the page and for REST.
         *
         * @since 1.2.6
         *
         * @param array $attributes Block attributes.
         * @param int   $count      How many cases there are.
         * @return array<string, mixed> Swiper settings.
         */
        public static function build_settings( array $attributes, int $count ): array {
            $labels   = self::arrow_labels();
            $settings = SwiperSettingsBuilder::build( self::swiper_attributes( $attributes ), self::build_render_context( $attributes, $count ), self::PAGINATION_CLASS );

            $settings['a11y'] = array(
                'prevSlideMessage'        => $labels['prev'],
                'nextSlideMessage'        => $labels['next'],
                /* translators: %s: the place of a comparison in a list. */
                'paginationBulletMessage' => sprintf( __( 'Go to case %s', 'gslider-blocks' ), '{{index}}' ),
            );
            return $settings;
        }

        /**
         * The attributes for the settings, with the defaults of this block: a post does not store
         * a default, and the shared builder has others. A carousel of cases never moves by itself,
         * always stops at a case and has one row, whatever is stored.
         *
         * @since 1.2.6
         *
         * @param array $attributes Block attributes.
         * @return array Attributes for SwiperSettingsBuilder.
         */
        private static function swiper_attributes( array $attributes ): array {
            return array(
                'carouselPerColumn'    => self::per_device( $attributes['carouselPerColumn'] ?? null, array( 1, 1, 1 ), 'is_numeric' ),
                'carouselPerColumnGap' => self::per_device( $attributes['carouselPerColumnGap'] ?? null, array( 24, 24, 16 ), 'is_numeric' ),
                'infiniteLoop'         => true === ( $attributes['infiniteLoop'] ?? false ),
                'autoplay'             => false,
                'freeMode'             => false,
                'carouselRows'         => null,
            ) + $attributes;
        }

        /**
         * Whether an item has an image for each of these sides.
         *
         * @since 1.2.6
         *
         * @param array    $item  Stored item.
         * @param string[] $sides `before`, `middle` or `after`.
         * @param string   $size  Registered image size.
         * @return bool False when one is missing.
         */
        private static function has_images( array $item, array $sides, string $size ): bool {
            foreach ( $sides as $side ) {
                if ( '' === self::image_of( $item, $side, $size )['url'] ) {
                    return false;
                }
            }
            return true;
        }

        /**
         * What tells a case from the others of its block, for the names of its controls.
         *
         * @since 1.2.6
         *
         * @param array $item  Stored item.
         * @param int   $place Its place among the printed cases, from 1.
         * @param int   $count How many are printed.
         * @return string Its title, or its place. Text for esc_attr().
         */
        private static function case_name( array $item, int $place, int $count ): string {
            $title = self::plain_text( ItemDefaults::complete( $item )['title'] );
            /* translators: 1: the place of a comparison in a list. 2: how many there are. */
            return '' !== $title ? $title : sprintf( __( 'case %1$d of %2$d', 'gslider-blocks' ), $place, $count );
        }

        /**
         * The name of a control.
         *
         * @since 1.2.6
         *
         * @param string $name      What it does.
         * @param string $case_name What case_name() gives, or an empty string for the only case.
         * @return string Text for esc_attr().
         */
        private static function control_name( string $name, string $case_name ): string {
            /* translators: 1: what a control does, such as Compare before and after. 2: the title of its comparison, or "case 2 of 5". */
            return '' === $case_name ? $name : sprintf( __( '%1$s, %2$s', 'gslider-blocks' ), $name, $case_name );
        }

        /**
         * Decides which image a side shows: the attachment, or the stored address when there is none.
         *
         * @since 1.2.6
         *
         * @param array  $item Stored item.
         * @param string $side `before` or `after`.
         * @param string $size Registered image size. An image without a file of it shows the full one.
         * @return array{id: int, url: string, alt: string} The attachment ID, 0 for an image by address;
         *               the address, empty without an image; and the alt text, of the item or else of the media library.
         */
        public static function image_of( array $item, string $side, string $size = 'full' ): array {
            $item  = ItemDefaults::complete( $item );
            $id    = $item[ $side . 'Id' ];
            $alt   = $item[ $side . 'Alt' ];
            $image = $id > 0 ? wp_get_attachment_image_src( $id, 'full' ) : false;

            if ( $image ) {
                return array(
                    'id'  => $id,
                    'url' => self::file_of_size( $id, (string) $image[0], $size )['src'] ?? (string) $image[0],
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
         * Renders one comparison with its content.
         *
         * @since 1.2.6
         *
         * @param array  $item       Stored item.
         * @param string $size       Registered image size.
         * @param array  $attributes Block attributes.
         * @param string $case_name  Its name in a list of cases, or an empty string for the only one.
         * @param bool   $is_slide   Whether it is a slide of the carousel, and not an item of the list.
         * @param array  $categories Slugs of its categories, when the filter needs them.
         * @param int[]  $place      Its place from 1 and how many cases there are, or empty for the only one.
         * @return string The case, the figure alone when there is nothing around it, or an empty string when an image is missing.
         */
        private static function render_case( array $item, string $size, array $attributes, string $case_name = '', bool $is_slide = false, array $categories = array(), array $place = array() ): string {
            $layout  = self::content_layout( $attributes );
            $content = self::render_content( self::without_hidden( ItemDefaults::complete( $item ), $attributes ), $attributes );
            if ( '' === $content && 'card' !== $layout ) {
                // Nothing stands beside the comparison or over it: it has the whole width and its own height.
                $attributes['contentLayout'] = 'plain';
            }

            $is_hero = 'hero' === $layout;
            $figure  = self::render_comparison( $item, $size, $attributes, $is_hero ? $content : '', $case_name, $place );
            if ( '' === $figure ) {
                return '';
            }
            if ( '' === $content && 'card' !== $layout && '' === $case_name ) {
                return $figure;
            }

            if ( $is_hero ) {
                $content = '';
            }

            $is_reversed = 'split' === $layout && self::is_split_reverse( $attributes );
            $case        = '<div class="gslider-before-after-case"' . ( '' !== $case_name ? ' role="listitem"' : '' )
                . ( $categories ? ' data-categories="' . esc_attr( implode( ' ', $categories ) ) . '"' : '' ) . '>';
            if ( $is_slide ) {
                // Swiper gives it a role and its place.
                $case = '<div class="swiper-slide gslider-before-after-case">';
            }
            return $case . ( $is_reversed ? $content . $figure : $figure . $content ) . '</div>';
        }

        /**
         * Empties each text that the author has switched off. What is left prints as if the text was never there.
         *
         * @since 1.2.6
         *
         * @param array $item       Item with every key.
         * @param array $attributes Block attributes.
         * @return array The item to show.
         */
        private static function without_hidden( array $item, array $attributes ): array {
            foreach ( self::TEXT_SWITCHES as $switch => $keys ) {
                if ( false === ( $attributes[ $switch ] ?? true ) ) {
                    foreach ( $keys as $key ) {
                        $item[ $key ] = 'details' === $key ? array() : '';
                    }
                }
            }
            return $item;
        }

        /**
         * Renders what the author tells about a comparison: only the parts that are filled in.
         *
         * @since 1.2.6
         *
         * @param array $item       Item with every key.
         * @param array $attributes Block attributes.
         * @return string The content element, or an empty string without a part.
         */
        private static function render_content( array $item, array $attributes ): string {
            $eyebrow = self::plain_text( $item['eyebrow'] );
            $title   = self::plain_text( $item['title'] );
            $text    = self::clean_caption( $item['textHtml'] );
            $tag     = AttributeSanitizer::validate_html_tag( $attributes['caseTitleTag'] ?? '', 'h3' );
            $details = '';
            foreach ( $item['details'] as $detail ) {
                $label = self::plain_text( $detail['label'] );
                $value = self::plain_text( $detail['value'] );
                if ( '' !== $label && '' !== $value ) {
                    $details .= '<div><dt>' . esc_html( $label ) . '</dt><dd>' . esc_html( $value ) . '</dd></div>';
                }
            }

            $output  = '' !== $eyebrow ? '<p class="gslider-before-after-eyebrow">' . esc_html( $eyebrow ) . '</p>' : '';
            $output .= '' !== $title ? '<' . $tag . ' class="gslider-before-after-title">' . esc_html( $title ) . '</' . $tag . '>' : '';
            $output .= '' !== $text ? '<p class="gslider-before-after-text">' . $text . '</p>' : '';
            $button  = self::render_button( $item );
            // The details do not show over the picture, so they alone are no content there.
            if ( '' === $output . $button && 'hero' === self::content_layout( $attributes ) ) {
                return '';
            }
            $output .= '' !== $details ? '<dl class="gslider-before-after-details">' . $details . '</dl>' : '';
            $output .= $button;
            return '' !== $output ? '<div class="gslider-before-after-content">' . $output . '</div>' : '';
        }

        /**
         * Renders the button of a case.
         *
         * @since 1.2.6
         *
         * @param array $item Item with every key.
         * @return string The link, or an empty string without a text or an address.
         */
        private static function render_button( array $item ): string {
            $text = self::plain_text( $item['buttonText'] );
            $url  = esc_url( $item['buttonUrl'], self::LINK_PROTOCOLS );
            if ( '' === $text || '' === $url ) {
                return '';
            }

            // A call, a mail and a place on the same page open no tab and are no link to a site.
            $is_site = 1 !== preg_match( '/^(?:#|mailto:|tel:)/i', $url );
            $new_tab = $is_site && $item['buttonNewTab'];
            // The same order as linkRel() of the editor.
            $rel = array_filter(
                array(
                    $is_site && $item['buttonNofollow'] ? 'nofollow' : '',
                    $is_site && $item['buttonSponsored'] ? 'sponsored' : '',
                    $new_tab ? 'noopener noreferrer' : '',
                )
            );

            $output  = '<a class="gslider-before-after-button" href="' . $url . '"';
            $output .= $new_tab ? ' target="_blank"' : '';
            $output .= $rel ? ' rel="' . esc_attr( implode( ' ', $rel ) ) . '"' : '';
            return $output . '>' . esc_html( $text ) . '</a>';
        }

        /**
         * Cleans the address of the button for REST, with the check of the page.
         *
         * @since 1.2.6
         *
         * @param string $url Stored address.
         * @return string The address, not escaped for HTML, or an empty string for a scheme that is not in the list.
         */
        public static function clean_link( string $url ): string {
            return esc_url_raw( $url, self::LINK_PROTOCOLS );
        }

        /**
         * How the comparison and its content stand to each other.
         *
         * @since 1.2.6
         *
         * @param array $attributes Block attributes.
         * @return string `plain`, `card`, `split` or `hero`; `plain` for an unknown value, and for `hero` with a type that has none.
         */
        private static function content_layout( array $attributes ): string {
            $layout = $attributes['contentLayout'] ?? '';
            if ( 'hero' === $layout && ! CompareType::uses( CompareType::resolve( $attributes ), 'hero' ) ) {
                return 'plain';
            }
            return in_array( $layout, self::CONTENT_LAYOUTS, true ) ? $layout : 'plain';
        }

        /**
         * Whether the content comes before the comparison that it stands beside.
         *
         * @since 1.2.6
         *
         * @param array $attributes Block attributes.
         * @return bool True for the content first.
         */
        private static function is_split_reverse( array $attributes ): bool {
            return true === ( $attributes['splitReverse'] ?? false );
        }

        /**
         * The classes of the layout. The default has none.
         *
         * @since 1.2.6
         *
         * @param array $attributes Block attributes.
         * @return string Class names with a space between them, or an empty string.
         */
        private static function content_classes( array $attributes ): string {
            $layout = self::content_layout( $attributes );
            if ( 'plain' === $layout ) {
                return '';
            }

            $classes = array( 'is-content-' . $layout );
            if ( 'split' === $layout ) {
                if ( self::is_split_reverse( $attributes ) ) {
                    $classes[] = 'is-split-reverse';
                }
                $align = $attributes['splitVerticalAlign'] ?? '';
                if ( 'top' === $align || 'bottom' === $align ) {
                    $classes[] = 'is-split-' . $align;
                }
            }
            if ( 'hero' === $layout ) {
                $position  = $attributes['heroContentPosition'] ?? '';
                $classes[] = 'is-hero-' . ( in_array( $position, self::HERO_POSITIONS, true ) ? $position : self::HERO_POSITIONS[0] );
                $overlay   = $attributes['heroOverlay'] ?? '';
                if ( 'none' !== $overlay ) {
                    $classes[] = 'panel' === $overlay ? 'has-hero-panel' : 'has-hero-gradient';
                }
            }
            return implode( ' ', $classes );
        }

        /**
         * The share of a comparison beside its content, on each device.
         *
         * @since 1.2.6
         *
         * @param array $attributes Block attributes.
         * @return array<string, int> Percent. A phone is too narrow for two, so it has 100, as every device has in another layout.
         */
        private static function split_shares( array $attributes ): array {
            $shares = array(
                'Desktop' => 100,
                'Tablet'  => 100,
                'Mobile'  => 100,
            );
            if ( 'split' !== self::content_layout( $attributes ) ) {
                return $shares;
            }

            $stored = $attributes['splitMediaWidth'] ?? array();
            $share  = self::SPLIT_SHARE;
            foreach ( array( 'Desktop', 'Tablet' ) as $device ) {
                // An empty value has the share of the next larger device.
                $own               = is_array( $stored ) && is_numeric( $stored[ $device ] ?? null ) ? (int) $stored[ $device ] : 0;
                $share             = $own > 0 && $own <= 100 ? $own : $share;
                $shares[ $device ] = $share;
            }
            return $shares;
        }

        /**
         * Renders one comparison.
         *
         * @since 1.2.6
         *
         * @param array  $item       Stored item.
         * @param string $size       Registered image size.
         * @param array  $attributes Block attributes.
         * @param string $content    Content element that stands over the picture, or an empty string.
         * @param string $case_name  Its name in a list of cases, or an empty string for the only one.
         * @param int[]  $place      Its place from 1 and how many cases there are, or empty for the only one.
         * @return string The figure, or an empty string when an image is missing.
         */
        private static function render_comparison( array $item, string $size, array $attributes, string $content, string $case_name, array $place ): string {
            $item   = FilterType::item( $item, $attributes );
            $before = self::render_image( $item, 'before', $size, $attributes );
            $after  = self::render_image( $item, 'after', $size, $attributes );
            if ( '' === $before || '' === $after ) {
                return '';
            }

            $type   = CompareType::resolve( $attributes );
            $videos = VideoPair::files( $item, $type );
            if ( $videos ) {
                $before = self::render_video( $item, 'before', $videos['before'], $size );
                $after  = self::render_video( $item, 'after', $videos['after'], $size ) . VideoPair::render_button(
                    self::control_name( __( 'Play videos', 'gslider-blocks' ), $case_name ),
                    self::control_name( __( 'Pause videos', 'gslider-blocks' ), $case_name )
                );
            }

            $before_label = self::typed_text( $attributes, 'beforeLabel' );
            $middle_label = self::typed_text( $attributes, 'middleLabel' );
            $after_label  = self::typed_text( $attributes, 'afterLabel' );
            // In the order of the images. The caption names each credit by them, also with the labels off.
            $names = array(
                'before' => '' !== $before_label ? $before_label : __( 'Before', 'gslider-blocks' ),
                'middle' => '' !== $middle_label ? $middle_label : __( 'During', 'gslider-blocks' ),
                'after'  => '' !== $after_label ? $after_label : __( 'After', 'gslider-blocks' ),
            );
            if ( 'three' !== $type ) {
                unset( $names['middle'] );
            }

            if ( '' !== $before_label ) {
                /* translators: {value} is a number from 0 to 100, {label} a text of the author, such as 2019. Both stay as they are: how much of this image shows. */
                $value_text = str_replace( '{label}', $before_label, __( '{value}% {label}', 'gslider-blocks' ) );
            } else {
                /* translators: {value} is a number from 0 to 100 and stays as it is: how much of the before image shows. */
                $value_text = __( '{value}% before', 'gslider-blocks' );
            }

            // The script puts in the one of a smaller screen.
            $start = self::start_positions( $attributes )['desktop'];

            $labels = false !== ( $attributes['showLabels'] ?? true ) ? $names : array();
            $data   = $videos ? VideoPair::frame_attributes( $attributes ) : '';

            $is_expandable = CompareType::uses( $type, 'expand' ) && true === ( $attributes['showExpandButton'] ?? false );
            $expand        = $is_expandable ? self::render_expand_button( $case_name ) : '';
            $middle        = 'three' === $type ? self::render_image( $item, 'middle', $size, $attributes ) : '';
            $images        = $before . $middle . $after . $expand;

            switch ( $type ) {
                case 'fade':
                    $picture = self::render_fade( $images, $labels, $start, $value_text, $attributes, $case_name, $data );
                    break;
                case 'switch':
                    $picture = self::render_switch( $images, $labels, $names, $attributes, $case_name );
                    break;
                case 'three':
                    $picture = self::render_three( $images, $labels, $before_label, $after_label, $attributes, $case_name );
                    break;
                case 'sideBySide':
                    $picture = SideBySide::render( compact( 'before', 'after' ), $labels, self::size_of( self::image_of( $item, 'after', $size ), $size ), self::render_watermark( $attributes ), $expand, true === ( $attributes['swapSides'] ?? false ) );
                    break;
                case 'spotlight':
                    $picture = self::render_spotlight( $images, self::render_watermark( $attributes ), $case_name );
                    break;
                case 'diagonal': // The stylesheet cuts it another way.
                case 'curve':
                case 'filter': // The stylesheet has the filter.
                default:
                    $picture = self::render_wipe( $images, $labels, $start, $value_text, $attributes, $case_name, $data );
            }

            if ( '' !== $content ) {
                // Not in the frame: a press on the content does not move the divider.
                $picture = '<div class="gslider-before-after-stage">' . $picture . $content . '</div>';
            }

            return '<figure class="gslider-before-after">' . $picture . ( $is_expandable ? self::render_dialog( $item, $attributes, $place ) : '' ) . self::render_caption( self::without_hidden( ItemDefaults::complete( $item ), $attributes ), $names ) . '</figure>';
        }

        /**
         * Renders the button that opens the comparison large. The script shows it: without one it would do nothing.
         *
         * @since 1.2.6
         *
         * @param string $case_name Its name in a list of cases, or an empty string for the only one.
         * @return string The button.
         */
        private static function render_expand_button( string $case_name ): string {
            return '<button type="button" class="gslider-before-after-expand" aria-haspopup="dialog" aria-label="' . esc_attr( self::control_name( __( 'Enlarge comparison', 'gslider-blocks' ), $case_name ) ) . '" hidden>'
                . '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg></button>';
        }

        /**
         * Renders the empty dialog of the large view. The script moves the comparison into it.
         *
         * @since 1.2.6
         *
         * @param array $item       Stored item.
         * @param array $attributes Block attributes.
         * @param int[] $place      Its place from 1 and how many cases there are, or empty for the only one.
         * @return string The dialog. One of several cases has a head that tells which one it is.
         */
        private static function render_dialog( array $item, array $attributes, array $place ): string {
            $button = static function ( string $name, string $label, string $path ): string {
                return '<button type="button" class="gslider-before-after-' . $name . '" aria-label="' . esc_attr( $label ) . '">'
                    . '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' . $path . '"/></svg></button>';
            };
            $close  = $button( 'close', __( 'Close', 'gslider-blocks' ), 'M5 5l14 14M19 5L5 19' );
            // It stands in the slide around it too: a press in it is none for the slider.
            if ( ! $place ) {
                return '<dialog class="gslider-before-after-dialog swiper-no-swiping" aria-label="' . esc_attr( __( 'Enlarged comparison', 'gslider-blocks' ) ) . '">' . $close . '</dialog>';
            }

            $item     = self::without_hidden( ItemDefaults::complete( $item ), $attributes );
            $eyebrow  = self::plain_text( $item['eyebrow'] );
            $title    = self::plain_text( $item['title'] );
            $block_id = $attributes['blockId'] ?? '';
            $id       = ( is_string( $block_id ) ? sanitize_html_class( $block_id ) : '' ) . '-large-' . $place[0];
            if ( '' === $title ) {
                /* translators: 1: the place of a comparison in a list. 2: how many there are. */
                $title = sprintf( __( 'Case %1$d of %2$d', 'gslider-blocks' ), $place[0], $place[1] );
            }
            // The other cases of a carousel are out of view, and so would be their dialogs.
            $steps = self::is_carousel( $attributes ) ? '' : $button( 'previous', __( 'Previous case', 'gslider-blocks' ), 'M15 5l-7 7 7 7' )
                . $button( 'next', __( 'Next case', 'gslider-blocks' ), 'M9 5l7 7-7 7' );
            return '<dialog class="gslider-before-after-dialog has-head swiper-no-swiping" aria-labelledby="' . esc_attr( $id ) . '">'
                . '<div class="gslider-before-after-dialog-head"><div class="gslider-before-after-dialog-name">'
                . ( '' !== $eyebrow ? '<p class="gslider-before-after-dialog-eyebrow">' . esc_html( $eyebrow ) . '</p>' : '' )
                . '<h2 class="gslider-before-after-dialog-title" id="' . esc_attr( $id ) . '">' . esc_html( $title ) . '</h2></div>'
                . $steps . $close . '</div></dialog>';
        }

        /**
         * Renders the type Wipe: a divider between the two images.
         *
         * @since 1.2.6
         *
         * @param string                $images     Both images, and the button that opens them large.
         * @param array<string, string> $labels     The label of each side, empty when they are off.
         * @param int                   $start      Start position on the desktop, in percent.
         * @param string                $value_text Value text with `{value}` in it.
         * @param array                 $attributes Block attributes.
         * @param string                $case_name  Its name in a list of cases, or an empty string for the only one.
         * @param string                $data       What the script of two videos reads from the frame.
         * @return string The frame.
         */
        private static function render_wipe( string $images, array $labels, int $start, string $value_text, array $attributes, string $case_name, string $data ): string {
            $name = self::control_name( __( 'Compare before and after', 'gslider-blocks' ), $case_name );
            // Swiper leaves a press alone that starts in an element with its class: in a slide, a drag moves the divider only.
            $output = '<div class="gslider-before-after-frame swiper-no-swiping"' . $data . '>' . $images . self::render_labels( $labels ) . self::render_watermark( $attributes );
            // The divider follows the input: the focus ring of the handle needs this order.
            $output .= self::render_range( 'gslider-before-after-range', $start, $value_text, $name );
            return $output . self::render_divider( $attributes ) . self::render_pause_button( $attributes ) . '</div>';
        }

        /**
         * Renders the type Three Images: a divider on each side of the middle image.
         *
         * @since 1.2.6
         *
         * @param string                $images       The three images, and the button that opens them large.
         * @param array<string, string> $labels       The label of each image, empty when they are off.
         * @param string                $before_label Typed label of the before image, as typed_text() gives it.
         * @param string                $after_label  Typed label of the after image.
         * @param array                 $attributes   Block attributes.
         * @param string                $case_name    Its name in a list of cases, or an empty string for the only one.
         * @return string The frame.
         */
        private static function render_three( string $images, array $labels, string $before_label, string $after_label, array $attributes, string $case_name ): string {
            if ( '' !== $before_label ) {
                /* translators: {value} is a number from 0 to 100, {label} a text of the author, such as 2019. Both stay as they are: where the first of three images ends. */
                $before_text = str_replace( '{label}', $before_label, __( '{label} ends at {value}%', 'gslider-blocks' ) );
            } else {
                /* translators: {value} is a number from 0 to 100 and stays as it is: where the first of three images ends. */
                $before_text = __( 'Before ends at {value}%', 'gslider-blocks' );
            }
            if ( '' !== $after_label ) {
                /* translators: {value} is a number from 0 to 100, {label} a text of the author, such as 2024. Both stay as they are: where the last of three images starts. */
                $after_text = str_replace( '{label}', $after_label, __( '{label} starts at {value}%', 'gslider-blocks' ) );
            } else {
                /* translators: {value} is a number from 0 to 100 and stays as it is: where the last of three images starts. */
                $after_text = __( 'After starts at {value}%', 'gslider-blocks' );
            }

            list( $first, $second ) = self::THREE_STARTS;

            // Each divider follows its input. The limits keep the two apart; the script renews them.
            $output  = '<div class="gslider-before-after-frame swiper-no-swiping">' . $images . self::render_labels( $labels ) . self::render_watermark( $attributes );
            $output .= self::render_range( 'gslider-before-after-range', $first, $before_text, self::control_name( __( 'Divider between before and middle', 'gslider-blocks' ), $case_name ), 0, $second - self::DIVIDER_GAP );
            $output .= self::render_divider( $attributes );
            $output .= self::render_range( 'gslider-before-after-range', $second, $after_text, self::control_name( __( 'Divider between middle and after', 'gslider-blocks' ), $case_name ), $first + self::DIVIDER_GAP );
            return $output . self::render_divider( $attributes, ' is-second' ) . '</div>';
        }

        /**
         * Renders the labels on the picture.
         *
         * @since 1.2.6
         *
         * @param array<string, string> $labels The label of each image, empty when they are off.
         * @return string The labels.
         */
        private static function render_labels( array $labels ): string {
            $output = '';
            foreach ( $labels as $side => $label ) {
                $output .= '<span class="gslider-before-after-label is-' . $side . '">' . esc_html( $label ) . '</span>';
            }
            return $output;
        }

        /**
         * Renders a line with its handle. The input before it does the work.
         *
         * @since 1.2.6
         *
         * @param array  $attributes Block attributes.
         * @param string $more_class One more class name after a space, or an empty string.
         * @return string The divider.
         */
        private static function render_divider( array $attributes, string $more_class = '' ): string {
            return '<div class="gslider-before-after-divider' . $more_class . '" aria-hidden="true"><span class="gslider-before-after-handle">' . self::render_handle_icon( $attributes ) . '</span></div>';
        }

        /**
         * Renders the type Fade: one image blends into the other. The control is under the picture,
         * between two words that go to its ends.
         *
         * @since 1.2.6
         *
         * @param string                $images     Both images, and the button that opens them large.
         * @param array<string, string> $labels     The label of each side, empty when they are off.
         * @param int                   $start      Start position on the desktop, in percent.
         * @param string                $value_text Value text with `{value}` in it.
         * @param array                 $attributes Block attributes.
         * @param string                $case_name  Its name in a list of cases, or an empty string for the only one.
         * @param string                $data       What the script of two videos reads from the frame.
         * @return string The frame and what is under it.
         */
        private static function render_fade( string $images, array $labels, int $start, string $value_text, array $attributes, string $case_name, string $data ): string {
            $name   = self::control_name( __( 'Compare before and after', 'gslider-blocks' ), $case_name );
            $output = '<div class="gslider-before-after-frame swiper-no-swiping"' . $data . '>' . $images;
            if ( ! $labels ) {
                return $output . self::render_watermark( $attributes ) . self::render_pause_button( $attributes ) . '</div>' . self::render_range( 'gslider-before-after-range swiper-no-swiping', $start, $value_text, $name );
            }

            // What is drawn: one image alone, or how much of the first one. The script keeps it up to date.
            $drawn = array(
                0   => $labels['after'],
                100 => $labels['before'],
            );
            $text  = $drawn[ $start ] ?? str_replace( '{value}', (string) $start, $value_text );

            $output .= '<span class="gslider-before-after-readout" aria-hidden="true">' . esc_html( $text ) . '</span>' . self::render_watermark( $attributes ) . self::render_pause_button( $attributes ) . '</div>';
            $output .= '<div class="gslider-before-after-ends swiper-no-swiping">';
            foreach ( $labels as $side => $label ) {
                $output .= '<button type="button" class="gslider-before-after-end is-' . $side . '">' . esc_html( $label ) . '</button>';
            }
            return $output . '</div>' . self::render_range( 'gslider-before-after-range swiper-no-swiping', $start, $value_text, $name );
        }

        /**
         * Renders the type Spotlight: a round lens shows the after image. The two range inputs in it
         * move it by key, the button under the picture shows the whole image.
         *
         * @since 1.2.6
         *
         * @param string $images    Both images, and the button that opens them large.
         * @param string $mark      The watermark, or an empty string.
         * @param string $case_name Its name in a list of cases, or an empty string for the only one.
         * @return string The frame and the button.
         */
        private static function render_spotlight( string $images, string $mark, string $case_name ): string {
            $output = '<div class="gslider-before-after-frame swiper-no-swiping">' . $images . $mark . '<div class="gslider-before-after-lens">';
            $names  = array(
                'x' => __( 'Lens, left to right', 'gslider-blocks' ),
                'y' => __( 'Lens, bottom to top', 'gslider-blocks' ),
            );
            foreach ( $names as $axis => $name ) {
                // The lens is a place on the picture: the left arrow moves it left on every page.
                $output .= '<input type="range" class="gslider-before-after-lens-range is-' . $axis . '" dir="ltr" min="0" max="100" step="1" autocomplete="off" value="50"';
                $output .= ( 'y' === $axis ? ' aria-orientation="vertical"' : '' ) . ' aria-label="' . esc_attr( self::control_name( $name, $case_name ) ) . '">';
            }
            $text = __( 'Show whole picture', 'gslider-blocks' );
            $name = '' !== $case_name ? ' aria-label="' . esc_attr( self::control_name( $text, $case_name ) ) . '"' : '';
            return $output . '</div></div><button type="button" class="gslider-before-after-reveal swiper-no-swiping" aria-pressed="false"' . $name . '>' . esc_html( $text ) . '</button>';
        }

        /**
         * Renders the type Switch: the whole image changes, with two buttons above the picture or
         * with one below it that is held down.
         *
         * @since 1.2.6
         *
         * @param string                $images     Both images, and the button that opens them large.
         * @param array<string, string> $labels     The label of each side, empty when they are off.
         * @param array<string, string> $words      The name of each side, also when the labels are off.
         * @param array                 $attributes Block attributes.
         * @param string                $case_name  Its name in a list of cases, or an empty string for the only one.
         * @return string The frame and its buttons.
         */
        private static function render_switch( string $images, array $labels, array $words, array $attributes, string $case_name ): string {
            $images .= self::render_labels( $labels ) . self::render_watermark( $attributes );

            if ( 'hold' === ( $attributes['switchMode'] ?? 'buttons' ) ) {
                $text = __( 'Hold to see after', 'gslider-blocks' );
                $name = '' !== $case_name ? ' aria-label="' . esc_attr( self::control_name( $text, $case_name ) ) . '"' : '';
                return '<div class="gslider-before-after-frame is-hold swiper-no-swiping">' . $images . '</div>'
                    . '<button type="button" class="gslider-before-after-hold swiper-no-swiping" aria-pressed="false"' . $name . '>' . esc_html( $text ) . '</button>';
            }

            return '<div class="gslider-before-after-switch" role="group" aria-label="' . esc_attr( self::control_name( __( 'Image shown', 'gslider-blocks' ), $case_name ) ) . '">'
                . '<button type="button" aria-pressed="true">' . esc_html( $words['before'] ) . '</button>'
                . '<button type="button" aria-pressed="false">' . esc_html( $words['after'] ) . '</button></div>'
                . '<div class="gslider-before-after-frame">' . $images . '</div>';
        }

        /**
         * Renders a control: a range input with the share of the before image, or of how far the
         * middle one of three goes.
         *
         * @since 1.2.6
         *
         * @param string $classes    Class names.
         * @param int    $start      Start position on the desktop, in percent.
         * @param string $value_text Value text with `{value}` in it.
         * @param string $name       Name for a screen reader.
         * @param int    $min        Lowest value.
         * @param int    $max        Highest value.
         * @return string The input.
         */
        private static function render_range( string $classes, int $start, string $value_text, string $name, int $min = 0, int $max = 100 ): string {
            // Without autocomplete="off" a browser puts the old value back after its Back button, but not the divider.
            $output  = '<input type="range" class="' . esc_attr( $classes ) . '" min="' . esc_attr( (string) $min ) . '" max="' . esc_attr( (string) $max ) . '" step="1" autocomplete="off" value="' . esc_attr( (string) $start ) . '"';
            $output .= ' aria-label="' . esc_attr( $name ) . '"';
            $output .= ' aria-valuetext="' . esc_attr( str_replace( '{value}', (string) $start, $value_text ) ) . '"';
            return $output . ' data-value-text="' . esc_attr( $value_text ) . '">';
        }

        /**
         * A text the author typed, such as a label.
         *
         * @since 1.2.6
         *
         * @param array  $attributes Block attributes.
         * @param string $key        Name of the attribute.
         * @return string Text for esc_html() or esc_attr(), empty when none was typed.
         */
        public static function typed_text( array $attributes, string $key ): string {
            $label = $attributes[ $key ] ?? '';
            return is_string( $label ) ? self::plain_text( $label ) : '';
        }

        /**
         * A text as its author wrote it, without the spaces around it.
         *
         * @since 1.2.6
         *
         * @param string $text Stored text, which can have entities.
         * @return string Text for esc_html() or esc_attr().
         */
        public static function plain_text( string $text ): string {
            // The same as savedText() and trim() of the editor: every space of Unicode counts, also one that is stored as an entity.
            $text = html_entity_decode( $text, ENT_QUOTES | ENT_HTML5, 'UTF-8' );
            $text = (string) preg_replace( '/^[\s\p{Z}\x{FEFF}]+|[\s\p{Z}\x{FEFF}]+$/u', '', $text );

            // esc_html() and esc_attr() leave an entity as it is. This text has none left.
            return str_replace( '&', '&amp;', $text );
        }

        /**
         * Renders the watermark. It is decoration: a screen reader does not hear it.
         *
         * @since 1.2.6
         *
         * @param array $attributes Block attributes.
         * @return string The mark, or an empty string without a text or an image.
         */
        private static function render_watermark( array $attributes ): string {
            $type = $attributes['watermarkType'] ?? '';
            $mark = '';
            if ( 'text' === $type ) {
                $mark = esc_html( self::typed_text( $attributes, 'watermarkText' ) );
            } elseif ( 'image' === $type ) {
                $mark = self::render_watermark_image( $attributes );
            }
            if ( '' === $mark ) {
                return '';
            }

            $place = $attributes['watermarkPosition'] ?? '';
            $place = in_array( $place, self::WATERMARK_PLACES, true ) ? $place : 'bottom-end';
            return '<span class="gslider-before-after-watermark is-' . $place . '" aria-hidden="true">' . $mark . '</span>';
        }

        /**
         * Renders the image of the watermark.
         *
         * @since 1.2.6
         *
         * @param array $attributes Block attributes.
         * @return string The image, or an empty string without one.
         */
        private static function render_watermark_image( array $attributes ): string {
            $item  = array(
                'beforeId'  => $attributes['watermarkImageId'] ?? 0,
                'beforeUrl' => $attributes['watermarkImageUrl'] ?? '',
            );
            $image = self::image_of( $item, 'before', 'large' );
            $class = 'gslider-before-after-watermark-image';

            if ( $image['id'] > 0 ) {
                $attr = array(
                    'class'     => $class,
                    'loading'   => 'lazy',
                    'decoding'  => 'async',
                    'draggable' => 'false',
                    'alt'       => '',
                );
                $source = wp_get_attachment_image_src( $image['id'], 'full' );
                $file   = self::file_of_size( $image['id'], (string) ( $source[0] ?? '' ), 'large' );
                // Of its small share of the frame, so that the browser takes a small file.
                if ( ! empty( $source[1] ) && ! empty( $source[2] ) ) {
                    $attr['sizes'] = self::image_sizes( $attributes, self::watermark_widths( $attributes ) );
                }
                return (string) wp_get_attachment_image( $image['id'], $file ? 'large' : 'full', false, $attr );
            }

            return '' !== $image['url'] ? '<img src="' . esc_url( $image['url'], self::PROTOCOLS ) . '" class="' . $class . '" alt="" loading="lazy" decoding="async" draggable="false">' : '';
        }

        /**
         * How wide the image of the watermark is on each device, in percent of the frame.
         *
         * @since 1.2.6
         *
         * @param array $attributes Block attributes.
         * @return array<string, int> Without a setting, the widths of the stylesheet.
         */
        private static function watermark_widths( array $attributes ): array {
            $stored = $attributes['watermarkImageWidth'] ?? array();
            $width  = 0;
            $widths = array();
            foreach ( array( 'Desktop' => 20, 'Tablet' => 20, 'Mobile' => 25 ) as $device => $default ) {
                // An empty value has the width of the next larger device.
                $own               = is_array( $stored ) ? $stored[ $device ] ?? '' : '';
                $width             = is_numeric( $own ) && $own > 0 && $own <= 100 ? (int) ceil( (float) $own ) : $width;
                $widths[ $device ] = $width > 0 ? $width : $default;
            }
            return $widths;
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
         * Renders the caption and the credits of a comparison.
         *
         * @since 1.2.6
         *
         * @param array                 $item   Item with every key.
         * @param array<string, string> $labels The name of each image that shows.
         * @return string The caption of the figure, or an empty string without a text.
         */
        private static function render_caption( array $item, array $labels ): string {
            $caption = self::clean_caption( $item['captionHtml'] );
            $credits = '';
            foreach ( $labels as $side => $label ) {
                $credit = trim( $item[ $side . 'Credit' ] );
                if ( '' !== $credit ) {
                    /* translators: 1: the label of an image, such as Before. 2: who made the image, or where it is from. */
                    $credits .= '<span class="gslider-before-after-credit is-' . $side . '">' . esc_html( sprintf( __( '%1$s: %2$s', 'gslider-blocks' ), $label, $credit ) ) . '</span>';
                }
            }
            if ( '' === $caption . $credits ) {
                return '';
            }

            $output  = '<figcaption class="gslider-before-after-caption">';
            $output .= '' !== $caption ? '<span class="gslider-before-after-caption-text">' . $caption . '</span>' : '';
            $output .= '' !== $credits ? '<span class="gslider-before-after-credits">' . $credits . '</span>' : '';
            return $output . '</figcaption>';
        }

        /**
         * Takes out of a caption, or of the text of a case, what the lists do not name.
         *
         * @since 1.2.6
         *
         * @param string $html Stored text, which can hold anything.
         * @return string Safe HTML, or an empty string without a text to see.
         */
        public static function clean_caption( string $html ): string {
            $attributes = array_fill_keys( self::CAPTION_ATTRIBUTES, true );
            $allowed    = array_fill_keys( self::CAPTION_TAGS, $attributes );

            $allowed['a'] += array_fill_keys( self::LINK_ATTRIBUTES, true );

            // A sign that starts no tag is text, as in "1 <= 2". wp_kses() would take it for a tag.
            $html = (string) preg_replace( '@<(?![a-z/!?])@i', '&lt;', $html );
            // Comments go, and wp_kses() leaves the contents of a tag that it takes out. Without an end, a browser takes the rest as contents.
            $html = (string) preg_replace( '@<!--(?:-?>|.*?(?:--!?>|$))|<(' . implode( '|', self::REMOVED_ELEMENTS ) . ')(?=[\s/>])[^>]*>.*?(?:</\\1(?=[\s/>])[^>]*>|$)@is', '', $html );
            // A tag that is not closed would take in the rest of the page.
            $html = trim( force_balance_tags( wp_kses( $html, $allowed, self::LINK_PROTOCOLS ) ) );

            // Not only spaces and signs that nobody sees.
            $text = html_entity_decode( wp_strip_all_tags( $html ), ENT_QUOTES | ENT_HTML5, 'UTF-8' );
            return preg_match( '/[^\s\p{Z}\p{Cf}]/u', $text ) ? $html : '';
        }

        /**
         * Renders the image of one side.
         *
         * @since 1.2.6
         *
         * @param array  $item       Stored item.
         * @param string $side       `before` or `after`.
         * @param string $size       Registered image size.
         * @param array  $attributes Block attributes.
         * @return string The image, or an empty string without one.
         */
        private static function render_image( array $item, string $side, string $size, array $attributes ): string {
            $image = self::image_of( $item, $side, $size );
            if ( FilterType::is_copy( $attributes, $side ) ) {
                $image['alt'] = '';
            }
            $class = 'gslider-before-after-image is-' . $side;
            $style = self::focus_style( $item, $side );

            if ( $image['id'] > 0 ) {
                $attr = array(
                    'class'     => $class,
                    'loading'   => 'lazy',
                    'decoding'  => 'async',
                    'draggable' => 'false',
                    'alt'       => $image['alt'],
                );
                $source = wp_get_attachment_image_src( $image['id'], 'full' );
                $file   = self::file_of_size( $image['id'], (string) ( $source[0] ?? '' ), $size );

                list( 'width' => $width, 'height' => $height ) = self::size_of( $image, $size );

                $shares = array_fill_keys( array( 'Desktop', 'Tablet', 'Mobile' ), 100 );
                $area   = 0.0;
                if ( 'sideBySide' === CompareType::resolve( $attributes ) ) {
                    $shares = SideBySide::shares( $attributes );
                    $after  = self::size_of( self::image_of( $item, 'after', $size ), $size );
                    $area   = $after['width'] > 0 && $after['height'] > 0 ? $after['width'] / $after['height'] : 3 / 2;
                }
                // WordPress adds "auto" to the sizes of a lazy image. Without a width and a height,
                // as for an SVG, the browser would then ignore the ratio the file has.
                $widths = array();
                $least  = 0;
                if ( $width > 0 && $height > 0 ) {
                    $widths        = self::image_widths( $attributes, $width / $height, $shares, $area );
                    $least         = self::hero_image_width( $attributes, $width / $height );
                    $attr['sizes'] = self::image_sizes( $attributes, $widths, $least );
                }
                if ( '' !== $style ) {
                    $attr['style'] = $style;
                }
                if ( $file ) {
                    // WordPress would add every larger file of the same shape, and the browser would take one.
                    $attr['srcset'] = $file['srcset'] ?? $file['src'] . ' ' . $file['width'] . 'w';
                }

                $html = (string) wp_get_attachment_image( $image['id'], $file ? $size : 'full', false, $attr );
                if ( ! $widths || ( $widths === $shares && 0 === $least ) ) {
                    return $html;
                }

                // With "auto" the browser would go by the frame, and not by the wider image that it cuts.
                ResponsiveImages::keep_from_auto( $attr['sizes'] );
                return (string) ResponsiveImages::remove_auto_size( $html );
            }

            if ( '' === $image['url'] ) {
                return '';
            }

            return '<img src="' . esc_url( $image['url'], self::PROTOCOLS ) . '" class="' . esc_attr( $class ) . '" alt="' . esc_attr( $image['alt'] ) . '" loading="lazy" decoding="async" draggable="false"' . ( '' !== $style ? ' style="' . esc_attr( $style ) . '"' : '' ) . '>';
        }

        /**
         * The style of an image whose focus point is not the middle.
         *
         * @since 1.2.6
         *
         * @param array  $item Stored item.
         * @param string $side `before` or `after`.
         * @return string Declaration, or an empty string.
         */
        private static function focus_style( array $item, string $side ): string {
            $focus = ItemDefaults::complete( $item )[ $side . 'Focus' ];
            return ItemDefaults::CENTER === $focus ? '' : '--gslider-ba-focus:' . $focus['x'] . '% ' . $focus['y'] . '%';
        }

        /**
         * Renders the video of one side, with the image of the side as its poster.
         *
         * @since 1.2.6
         *
         * @param array  $item Stored item.
         * @param string $side `before` or `after`.
         * @param string $file Address of the video file.
         * @param string $size Registered image size.
         * @return string The video.
         */
        private static function render_video( array $item, string $side, string $file, string $size ): string {
            $image = self::image_of( $item, $side, $size );
            // The after side gives the frame its height, before any file arrives.
            $shape = 'after' === $side ? self::size_of( $image, $size ) : array(
                'width'  => 0,
                'height' => 0,
            );
            return VideoPair::render( $side, $file, $image, $shape, self::focus_style( $item, $side ) );
        }

        /**
         * Returns a registered image size, or `full`.
         *
         * @since 1.2.6
         *
         * @param mixed $size Chosen size.
         * @return string Name of a size.
         */
        public static function image_size( $size ): string {
            return is_string( $size ) && in_array( $size, get_intermediate_image_sizes(), true ) ? $size : 'full';
        }

        /**
         * The file an attachment has for an image size.
         *
         * @since 1.2.6
         *
         * @param int    $id   Attachment ID.
         * @param string $url  Address of its full file.
         * @param string $size Registered image size.
         * @return array{src?: string, srcset?: string, width?: int, height?: int} Empty for the full
         *               size and for an image that has no such file.
         */
        private static function file_of_size( int $id, string $url, string $size ): array {
            $file = 'full' === $size ? array() : ResponsiveImages::image_attributes( $id, $url, $size );
            return isset( $file['src'] ) ? $file : array();
        }

        /**
         * The size of the file an image shows.
         *
         * @since 1.2.6
         *
         * @param array  $image Image, as image_of() gives it.
         * @param string $size  Registered image size.
         * @return array{width: int, height: int} In px, 0 when it is not known, as for an image by address.
         */
        private static function size_of( array $image, string $size ): array {
            $source = $image['id'] > 0 ? wp_get_attachment_image_src( $image['id'], 'full' ) : false;
            $file   = $source ? self::file_of_size( $image['id'], (string) $source[0], $size ) : array();
            return array(
                'width'  => (int) ( $file['width'] ?? $source[1] ?? 0 ),
                'height' => (int) ( $file['height'] ?? $source[2] ?? 0 ),
            );
        }

        /**
         * How wide a library image is drawn on each device, in percent of its frame.
         *
         * @since 1.2.6
         *
         * @param array $attributes  Block attributes.
         * @param float $image_ratio Width of the image by its height.
         * @param array $shares      Per device, the part of the frame that is for the image, in percent.
         * @param float $area_ratio  Width by height of that part where the author chose no ratio, 0 for the ratio of the image.
         * @return array<string, int> The share, or more for an image that a narrower frame cuts at its sides.
         */
        private static function image_widths( array $attributes, float $image_ratio, array $shares, float $area_ratio ): array {
            $is_cut = 'contain' !== ( $attributes['imageFit'] ?? '' );
            $widths = array();
            foreach ( self::frame_ratios( $attributes ) as $device => $ratio ) {
                $ratio = $ratio > 0 ? $ratio : $area_ratio;
                // An image that fills a narrower frame is as high as the frame, and wider than it.
                $wider             = $is_cut && $ratio > 0 ? max( 1, $image_ratio / $ratio ) : 1;
                $widths[ $device ] = (int) ceil( round( $shares[ $device ] * $wider, 2 ) );
            }
            return $widths;
        }

        /**
         * How wide an image under a content is at least: it fills a frame that can be higher than the image would be.
         *
         * @since 1.2.6
         *
         * @param array $attributes  Block attributes.
         * @param float $image_ratio Width of the image by its height.
         * @return int Width in px, 0 in another layout and for the whole image, which is never cut.
         */
        private static function hero_image_width( array $attributes, float $image_ratio ): int {
            if ( 'hero' !== self::content_layout( $attributes ) || 'contain' === ( $attributes['imageFit'] ?? '' ) ) {
                return 0;
            }
            return (int) ceil( round( self::HERO_HEIGHT * $image_ratio, 2 ) );
        }

        /**
         * The `sizes` of a library image. Only a largest width in px, a content beside it and the columns of a grid make the frame narrower than the window.
         *
         * @since 1.2.6
         *
         * @param array              $attributes   Block attributes.
         * @param array<string, int> $image_widths Width of the image on each device, in percent of the frame.
         * @param int                $least        Width in px that the image has at least, 0 for none.
         * @return string Value of the attribute.
         */
        private static function image_sizes( array $attributes, array $image_widths, int $least = 0 ): string {
            $widths  = $attributes['frameMaxWidth'] ?? array();
            $units   = $attributes['frameMaxWidthUnits'] ?? array();
            $shares  = self::split_shares( $attributes );
            $columns = self::grid_columns( $attributes );
            $limit   = 0;
            $sizes   = array();
            foreach ( $image_widths as $device => $percent ) {
                $width = is_array( $widths ) ? $widths[ $device ] ?? '' : '';
                // A device without a width has the one of the next larger device, and 0 is no limit, as in the stylesheet.
                if ( ( is_string( $width ) || is_int( $width ) || is_float( $width ) ) && preg_match( '/^\d+(\.\d+)?$/D', (string) $width ) ) {
                    $unit  = is_array( $units ) ? $units[ $device ] ?? '' : '';
                    $limit = in_array( $unit, array( '', 'px' ), true ) ? (float) $width : 0;
                }
                $size = (int) ceil( round( $percent / $columns[ $device ], 2 ) ) . 'vw';
                if ( $shares[ $device ] < 100 && ( $limit <= 0 || $limit > self::SPLIT_WIDTH ) ) {
                    // The window does not tell how wide the case is. In a narrow one the image has its whole width, which is less than this many px.
                    $size = 'max(' . (int) ceil( round( $shares[ $device ] * $percent / 100 / $columns[ $device ], 2 ) ) . "vw, min({$size}, " . (int) ceil( round( self::SPLIT_WIDTH * $percent / 100, 2 ) ) . 'px))';
                }
                $sizes[ $device ] = $limit > 0 ? "min({$size}, " . (int) ceil( round( $limit * $percent / 100, 2 ) ) . 'px)' : $size;
                if ( $least > 0 ) {
                    $sizes[ $device ] = 'max(' . $sizes[ $device ] . ", {$least}px)";
                }
            }

            // The browser takes the first one that fits. The media queries are the ones of the stylesheet.
            $value = $sizes['Desktop'];
            if ( $sizes['Tablet'] !== $sizes['Desktop'] ) {
                $value = '(max-width: 1024px) ' . $sizes['Tablet'] . ', ' . $value;
            }
            if ( $sizes['Mobile'] !== $sizes['Tablet'] ) {
                $value = '(max-width: 767px) ' . $sizes['Mobile'] . ', ' . $value;
            }
            return $value;
        }

        /**
         * The ratio of the frame on each device.
         *
         * @since 1.2.6
         *
         * @param array $attributes Block attributes.
         * @return array<string, float> Width by height, 0 for a frame with the ratio of the image.
         */
        private static function frame_ratios( array $attributes ): array {
            $stored = $attributes['aspectRatio'] ?? array();
            $ratio  = '';
            $ratios = array();
            foreach ( array( 'Desktop', 'Tablet', 'Mobile' ) as $device ) {
                // An empty value has the ratio of the next larger device.
                $own               = is_array( $stored ) && is_string( $stored[ $device ] ?? null ) ? $stored[ $device ] : '';
                $ratio             = '' !== $own ? $own : $ratio;
                $ratios[ $device ] = preg_match( '/^([1-9]\d*)\/([1-9]\d*)$/D', $ratio, $sides ) ? $sides[1] / $sides[2] : 0.0;
            }
            return $ratios;
        }

        /**
         * The classes for the shape of the frame and the fit of the images.
         *
         * @since 1.2.6
         *
         * @param array $attributes Block attributes.
         * @return string Class names with a space between them, or an empty string.
         */
        private static function frame_classes( array $attributes ): string {
            $classes = array();
            foreach ( self::frame_ratios( $attributes ) as $device => $ratio ) {
                if ( $ratio > 0 ) {
                    $classes[] = 'has-ratio-' . strtolower( $device );
                }
            }
            if ( 'contain' === ( $attributes['imageFit'] ?? '' ) ) {
                $classes[] = 'is-fit-contain';
            }
            return implode( ' ', $classes );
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
                    $is_number = is_int( $value ) || is_float( $value ) || ( is_string( $value ) && 1 === preg_match( '/^\d+(\.\d+)?$/D', $value ) );
                    $position  = $is_number && (float) $value >= 0 && (float) $value <= 100 ? (int) round( (float) $value ) : self::START_POSITION;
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
         * @param bool  $can_hover  Whether the type can follow the mouse. If not, a hover is a drag.
         * @return string Class names, or an empty string.
         */
        private static function move_classes( array $attributes, bool $can_hover ): string {
            $move_on = $attributes['moveOn'] ?? 'drag';
            if ( 'hover' === $move_on ) {
                if ( ! $can_hover ) {
                    return '';
                }
                return empty( $attributes['hoverReturn'] ) ? 'is-move-hover' : 'is-move-hover is-hover-return';
            }

            return 'click' === $move_on ? 'is-move-click' : '';
        }

        /**
         * The button that stops the sweep. The last element of the frame, so that it is above the divider.
         *
         * @since 1.2.6
         *
         * @param array $attributes Block attributes.
         * @return string The button, or an empty string.
         */
        private static function render_pause_button( array $attributes ): string {
            return self::sweep_path( $attributes ) && false !== ( $attributes['showPauseButton'] ?? true )
                ? NavigationBuilder::render_play_pause( __( 'Pause movement', 'gslider-blocks' ), __( 'Play movement', 'gslider-blocks' ) )
                : '';
        }

        /**
         * Between which positions the divider travels by itself.
         *
         * @since 1.2.6
         *
         * @param array $attributes Block attributes.
         * @return array{from?: int, to?: int} The lower and the higher end, or an empty array when the divider stands still.
         */
        private static function sweep_path( array $attributes ): array {
            // With the scroll movement on too, the scroll wins.
            if ( ! CompareType::uses( CompareType::resolve( $attributes ), 'movement' ) || true !== ( $attributes['autoSweep'] ?? false ) || true === ( $attributes['moveWithScroll'] ?? false ) ) {
                return array();
            }

            $ends = array();
            foreach ( array(
                'autoSweepFrom' => 0,
                'autoSweepTo'   => 100,
            ) as $name => $fallback ) {
                $value     = $attributes[ $name ] ?? $fallback;
                $is_number = ( is_int( $value ) || is_float( $value ) || is_string( $value ) ) && 1 === preg_match( '/^-?\d+(\.\d+)?$/D', (string) $value );
                $ends[]    = $is_number ? (int) round( min( 100, max( 0, (float) $value ) ) ) : $fallback;
            }

            return max( $ends ) - min( $ends ) < self::SHORTEST_SWEEP ? array() : array(
                'from' => min( $ends ),
                'to'   => max( $ends ),
            );
        }

        /**
         * The classes of the preset and of its layout.
         *
         * They stay when the preset left the list. A name that is empty, or has other signs than
         * lower-case letters, digits and hyphens, counts as the one of a block without it.
         *
         * @since 1.2.6
         *
         * @param array $attributes Block attributes.
         * @return string Class names.
         */
        private static function preset_classes( array $attributes ): string {
            $name_or = static function ( $name, string $fallback ): string {
                return is_string( $name ) && preg_match( '/^[a-z0-9-]+$/D', $name ) ? sanitize_html_class( $name ) : $fallback;
            };

            return 'is-preset-' . $name_or( $attributes['presetStyle'] ?? '', 'slider' )
                . ' has-layout-' . $name_or( $attributes['presetLayout'] ?? '', 'classic' );
        }

        /**
         * Builds the attributes of the wrapper.
         *
         * @since 1.2.6
         *
         * @param array      $attributes Block attributes.
         * @param string[]   $layout     Class of the layout of several cases.
         * @param array|null $context    What build_render_context() gives, for a carousel.
         * @return string Escaped attribute string.
         */
        private static function wrapper_attributes( array $attributes, array $layout = array(), ?array $context = null ): string {
            $block_id  = $attributes['blockId'] ?? '';
            $global_id = $attributes['globalID'] ?? '';
            $type      = CompareType::resolve( $attributes );
            $shape     = CompareType::uses( $type, 'handle' ) ? self::handle_shape( $attributes ) : 'circle';
            $has_line  = ! CompareType::uses( $type, 'handle' ) || false !== ( $attributes['showDivider'] ?? true );
            $sweep     = self::sweep_path( $attributes );
            $scrolls   = CompareType::uses( $type, 'movement' ) && true === ( $attributes['moveWithScroll'] ?? false );
            $states    = array(
                self::preset_classes( $attributes ),
                CompareType::class_name( $type ),
                'curve' === $type ? ( 'arc' === ( $attributes['curveShape'] ?? '' ) ? 'is-curve-arc' : 'is-curve-wave' ) : '',
                CompareType::uses( $type, 'swapSides' ) && true === ( $attributes['swapSides'] ?? false ) ? 'is-swapped' : '',
                CompareType::uses( $type, 'direction' ) ? self::vertical_classes( $attributes ) : '',
                CompareType::uses( $type, 'moveOn' ) ? self::move_classes( $attributes, CompareType::uses( $type, 'hover' ) ) : '',
                CompareType::uses( $type, 'labelPlace' ) ? self::label_classes( $attributes ) : '',
                'circle' !== $shape ? 'is-handle-' . $shape : '',
                $has_line ? '' : 'has-no-divider',
                'sideBySide' === $type ? SideBySide::row_class( $attributes ) : '',
                self::frame_classes( $attributes ),
                $scrolls ? 'has-scroll-move' : '',
                $sweep ? 'has-auto-sweep' : '',
                // A divider that moves needs no hint.
                CompareType::uses( $type, 'movement' ) && ! $sweep && ! $scrolls && true === ( $attributes['hintOnView'] ?? false ) ? 'has-hint' : '',
                self::content_classes( $attributes ),
            );
            $lead      = array_merge( $states, $layout );
            $name      = 'gslider-before-after-wrapper';
            $classes   = $context
                ? WrapperBuilder::classes( $context, $name, $lead )
                : array_merge(
                    array( $name, is_string( $block_id ) ? sanitize_html_class( $block_id ) : '' ),
                    $lead,
                    array( AttributeSanitizer::sanitize_global_classes( $attributes['globalClass'] ?? '' ) )
                );

            // The stylesheet takes the one that fits the screen. Always with the percent sign.
            $start = array();
            foreach ( 'three' === $type || CompareType::uses( $type, 'startPosition' ) ? self::start_positions( $attributes ) : array() as $device => $position ) {
                $start[] = '--gslider-ba-start-' . $device . ':' . ( 'three' === $type ? self::THREE_STARTS[0] : $position ) . '%';
            }
            if ( 'three' === $type ) {
                $start[] = '--gslider-ba-position-2:' . self::THREE_STARTS[1] . '%';
            }

            $data = $start ? array( 'style' => implode( ';', $start ) ) : array();
            foreach ( $sweep as $end => $position ) {
                $data[ 'data-sweep-' . $end ] = (string) $position;
            }
            if ( $context ) {
                $data['data-swiper-settings'] = (string) wp_json_encode( self::build_settings( $attributes, $context['slide_count'] ) );
            }

            return WrapperBuilder::attributes(
                $classes,
                $data,
                is_string( $global_id ) ? sanitize_html_class( $global_id ) : ''
            );
        }
    }
}
