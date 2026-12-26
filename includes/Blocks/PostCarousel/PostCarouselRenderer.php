<?php
/**
 * Post Carousel Block Server-Side Renderer.
 *
 * Parses and validates block attributes, executes WP_Query safely with
 * sticky-post cap enforcement, compiles Swiper data attributes, and delegates
 * card and navigation rendering to dedicated builders.
 *
 * @package GSlider\Blocks\PostCarousel
 * @since   1.2.3
 */

namespace GSlider\Blocks\PostCarousel;

use GSlider\Carousel\AttributeSanitizer;
use GSlider\Carousel\CarouselEffect;
use GSlider\Carousel\IconMarkup;
use GSlider\Carousel\NavigationBuilder;
use GSlider\Carousel\RequestContext;
use GSlider\Carousel\SwiperSettingsBuilder;
use GSlider\Carousel\WrapperBuilder;
use GSlider\Classes\SupportSVG;
use GSlider\Query\PostQueryBuilder;
use WP_Query;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( PostCarouselRenderer::class, false ) ) {

    /**
     * Coordinates server-side rendering for the `gslider-blocks/post-carousel` block.
     *
     * @since 1.2.3
     */
    class PostCarouselRenderer {

        /**
         * Allowlisted card layout modes.
         *
         * @since 1.2.3
         *
         * @var string[]
         */
        private const ALLOWED_LAYOUT_MODES = array( 'classic', 'overlay', 'horizontal', 'hero', 'minimal', 'newsroom', 'timeline', 'grid' );

        /**
         * Overlay Grid page shapes and the posts each page holds: one large tile
         * with four, three or two small ones, or two large tiles.
         *
         * @since 1.2.3
         *
         * @var array<string, int>
         */
        private const GRID_PAGE_SIZES = array(
            '1-4' => 5,
            '1-3' => 4,
            '1-2' => 3,
            '2'   => 2,
        );

        /**
         * Allowlisted newsroom headline queue positions.
         *
         * @since 1.2.3
         *
         * @var string[]
         */
        private const ALLOWED_QUEUE_POSITIONS = array( 'right', 'left' );

        /**
         * Allowlisted hero content alignments.
         *
         * @since 1.2.3
         *
         * @var string[]
         */
        private const ALLOWED_HERO_ALIGNMENTS = array( 'bottom-left', 'center', 'bottom-center' );

        /**
         * Allowlisted horizontal media column positions.
         *
         * @since 1.2.3
         *
         * @var string[]
         */
        private const ALLOWED_MEDIA_POSITIONS = array( 'left', 'right' );

        /**
         * Class that names the block's wrapper.
         *
         * @since 1.2.4
         *
         * @var string
         */
        public const WRAPPER_CLASS = 'gslider-post-carousel-wrapper';

        /**
         * Class the Swiper settings select the pagination by.
         *
         * @since 1.2.4
         *
         * @var string
         */
        public const PAGINATION_CLASS = 'swiper-pagination-post-carousel';

        /**
         * Default ordered list of card content elements.
         *
         * @since 1.2.3
         *
         * @var string[]
         */
        private const DEFAULT_CONTENT_ORDER = array( 'thumbnail', 'categories', 'title', 'excerpt', 'meta', 'readmore' );

        /**
         * Renders the Post Carousel block HTML for the given block attributes.
         *
         * @since 1.2.3
         *
         * @param array  $attributes Block attributes.
         * @param string $content    Block default content.
         * @param mixed  $block      WP_Block instance or null.
         * @return string Rendered HTML markup, or empty string when no posts match.
         */
        public static function render( array $attributes, string $content = '', $block = null ): string {
            unset( $content, $block );

            $context       = self::build_render_context( $attributes );
            $query_options = PostQueryBuilder::parse_query_options( $attributes );
            $query_args    = PostQueryBuilder::build_query_args( $query_options );

            $posts_query = new WP_Query( $query_args );

            // Enforce the 1-30 cap even when WP_Query prepends sticky posts beyond posts_per_page.
            $posts_per_page = $query_options['posts_per_page'];
            if ( is_array( $posts_query->posts ) && count( $posts_query->posts ) > $posts_per_page ) {
                $posts_query->posts      = array_slice( $posts_query->posts, 0, $posts_per_page );
                $posts_query->post_count = count( $posts_query->posts );
            }

            if ( ! $posts_query->have_posts() ) {
                wp_reset_postdata();
                return '';
            }

            // Grid slides are pages of several posts.
            $post_total             = count( $posts_query->posts );
            $context['slide_count'] = 'grid' === $context['post_layout_mode']
                ? (int) ceil( $post_total / self::GRID_PAGE_SIZES[ $context['grid_page_shape'] ] )
                : $post_total;

            // Each Overlay Grid slide is a page of up to five posts.
            $carousel_attributes = 'grid' === $context['post_layout_mode']
                ? array( 'carouselPerColumn' => array( 'Desktop' => 1, 'Tablet' => 1, 'Mobile' => 1 ) ) + $attributes
                : $attributes;
            $swiper_settings     = SwiperSettingsBuilder::build( $carousel_attributes, $context, self::PAGINATION_CLASS );
            $wrapper_attributes  = WrapperBuilder::build(
                $context,
                $swiper_settings,
                self::WRAPPER_CLASS,
                array( 'is-layout-' . $context['post_layout_mode'], 'is-preset-' . $context['preset_style'] ),
                self::layout_classes( $context )
            );

            $is_grid_layout    = 'grid' === $context['post_layout_mode'];
            $cards_html        = array();
            $rendered_post_ids = array();
            while ( $posts_query->have_posts() ) {
                $posts_query->the_post();
                $post_id             = (int) get_the_ID();
                $rendered_post_ids[] = $post_id;
                $cards_html[]        = CardMarkupBuilder::render_card( $post_id, $context, $is_grid_layout ? 'gslider-post-grid-item' : 'swiper-slide' );
            }

            wp_reset_postdata();

            $slides_html = $is_grid_layout ? self::render_grid_pages( $cards_html, self::GRID_PAGE_SIZES[ $context['grid_page_shape'] ] ) : implode( '', $cards_html );

            $is_marquee         = 'marquee' === ( $context['carousel_mode'] ?? 'carousel' );
            $nav_inside         = ! $is_marquee ? NavigationBuilder::render_navigation( 'inside', $context['navigation'] ) : '';
            $pagination_inside  = ! $is_marquee ? NavigationBuilder::render_pagination( 'inside', $context['block_id'], $context['any_pagination_enabled'], $context['pagination_position_type'], self::PAGINATION_CLASS, SwiperSettingsBuilder::pagination_style( $attributes['paginationType'] ?? '' ) ) : '';
            $nav_outside        = ! $is_marquee ? NavigationBuilder::render_navigation( 'outside', $context['navigation'] ) : '';
            $pagination_outside = ! $is_marquee ? NavigationBuilder::render_pagination( 'outside', $context['block_id'], $context['any_pagination_enabled'], $context['pagination_position_type'], self::PAGINATION_CLASS, SwiperSettingsBuilder::pagination_style( $attributes['paginationType'] ?? '' ) ) : '';

            $is_newsroom_layout = 'newsroom' === $context['post_layout_mode'];
            $main_swiper_class  = $is_newsroom_layout ? 'gslider-newsroom-main swiper' : 'swiper';
            $main_aria_label    = $is_newsroom_layout
                ? __( 'Featured Story', 'gslider-blocks' )
                : __( 'Post Carousel', 'gslider-blocks' );

            $schema_markup = '';
            if ( ! empty( $context['enable_schema_markup'] ) && RequestContext::is_frontend_request() ) {
                $rendered_posts = is_array( $posts_query->posts ) ? $posts_query->posts : array();
                $schema_markup  = SchemaBuilder::build( $rendered_posts, $attributes, $posts_query );
            }

            ob_start();
            ?>
<div <?php echo $wrapper_attributes; ?>>
    <div class="<?php echo esc_attr( $main_swiper_class ); ?>" role="region" aria-label="<?php echo esc_attr( $main_aria_label ); ?>">
        <?php if ( ! empty( $context['show_play_pause'] ) ) : ?>
            <?php echo NavigationBuilder::render_play_pause(); ?>
        <?php endif; ?>
        <?php if ( ! $is_marquee && ! empty( $context['show_autoplay_progress'] ) && 'top' === $context['autoplay_progress_position'] ) : ?>
            <div class="gslider-autoplay-progress position-top" aria-hidden="true"><span class="gslider-autoplay-progress-fill"></span></div>
        <?php endif; ?>
        <div class="swiper-wrapper">
            <?php echo $slides_html; ?>
        </div>
        <?php if ( ! $is_marquee && ! empty( $context['show_autoplay_progress'] ) && 'bottom' === $context['autoplay_progress_position'] ) : ?>
            <div class="gslider-autoplay-progress position-bottom" aria-hidden="true"><span class="gslider-autoplay-progress-fill"></span></div>
        <?php endif; ?>
        <?php if ( '' !== $nav_inside ) : ?>
            <?php echo $nav_inside; ?>
        <?php endif; ?>
        <?php if ( '' !== $pagination_inside ) : ?>
            <?php echo $pagination_inside; ?>
        <?php endif; ?>
    </div>
    <?php if ( $is_newsroom_layout ) : ?>
        <?php echo NewsroomBuilder::render_queue( $rendered_post_ids, $context ); ?>
    <?php endif; ?>
    <?php if ( ! empty( $context['show_thumb_strip'] ) ) : ?>
        <?php echo NewsroomBuilder::render_queue( $rendered_post_ids, $context, 'thumbs' ); ?>
    <?php endif; ?>
    <?php if ( '' !== $nav_outside ) : ?>
        <?php echo $nav_outside; ?>
    <?php endif; ?>
    <?php if ( '' !== $pagination_outside ) : ?>
        <?php echo $pagination_outside; ?>
    <?php endif; ?>
</div>
<?php if ( '' !== $schema_markup ) : ?>
    <?php echo $schema_markup; ?>
<?php endif; ?>
            <?php

            return (string) ob_get_clean();
        }

        /**
         * Groups Overlay Grid cards into Swiper slides of one page each.
         *
         * Each page carries `has-{n}-posts`, so a last page with fewer posts is
         * laid out without empty cells.
         *
         * @since 1.2.3
         *
         * @param string[] $cards_html Card markup, one entry per post.
         * @param int      $page_size  Posts on one page.
         * @return string Slide markup.
         */
        private static function render_grid_pages( array $cards_html, int $page_size ): string {
            $pages_html = '';
            foreach ( array_chunk( $cards_html, max( 1, $page_size ) ) as $page ) {
                $pages_html .= '<div class="swiper-slide gslider-post-grid-page has-' . count( $page ) . '-posts">' . "\n"
                    . '    <div class="gslider-post-grid">' . "\n"
                    . implode( '', $page )
                    . '    </div>' . "\n"
                    . '</div>' . "\n";
            }

            return $pages_html;
        }

        /**
         * Normalizes and completes the ordered array of card element keys.
         *
         * @since 1.2.3
         *
         * @param mixed $raw_order Raw `contentOrder` attribute.
         * @return string[] Normalized complete list of card element slugs.
         */
        private static function normalize_content_order( $raw_order ): array {
            $order = is_array( $raw_order ) ? $raw_order : self::DEFAULT_CONTENT_ORDER;
            $order = array_values( array_unique( array_intersect( $order, self::DEFAULT_CONTENT_ORDER ) ) );

            foreach ( self::DEFAULT_CONTENT_ORDER as $key ) {
                if ( ! in_array( $key, $order, true ) ) {
                    $order[] = $key;
                }
            }

            return $order;
        }

        /**
         * What the card layout fixes about the slides, as CarouselEffect reads it.
         *
         * The Overlay Grid shows a page of posts per slide in any carousel
         * mode, and the Newsroom Stage shows one post at a time.
         *
         * @since 1.2.4
         *
         * @param array $attributes Block attributes.
         * @return array<string, bool> `paged` and `stage`.
         */
        private static function slide_layout( array $attributes ): array {
            $layout_mode = isset( $attributes['postLayoutMode'] ) && is_string( $attributes['postLayoutMode'] ) ? sanitize_key( $attributes['postLayoutMode'] ) : 'classic';

            return array(
                'paged' => 'grid' === $layout_mode,
                'stage' => 'newsroom' === $layout_mode,
            );
        }

        /**
         * Resolves the Swiper transition effect for a set of block attributes.
         *
         * An unknown value falls back to `slide`. Swiper's fade, cube, flip and
         * cards effects stack the slides and show one at a time, so they are kept
         * only for a standard carousel without spotlight that shows one post per
         * view: the newsroom stage, the Overlay Grid, or one column on every
         * device. Elsewhere they become `slide`. Mirrors carouselEffect.ts.
         *
         * @since 1.2.3
         *
         * @param array $attributes Block attributes.
         * @return string `slide`, `coverflow`, `fade`, `cube`, `flip` or `cards`.
         */
        public static function resolve_carousel_effect( array $attributes ): string {
            return CarouselEffect::resolve_effect( $attributes, self::slide_layout( $attributes ) );
        }

        /**
         * Whether the carousel shows one post (or one Overlay Grid page) at a time.
         *
         * True for the Overlay Grid, and for a standard carousel without
         * spotlight that is the newsroom stage or has one column on every
         * device. Mirrors canFade() in carouselEffect.ts.
         *
         * @since 1.2.3
         *
         * @param array $attributes Block attributes.
         * @return bool Whether one post shows per view.
         */
        public static function shows_one_post_per_view( array $attributes ): bool {
            return CarouselEffect::shows_one_per_view( $attributes, self::slide_layout( $attributes ) );
        }

        /**
         * Whether the block shows the thumbnail strip under the carousel.
         *
         * It needs the Standard Carousel mode: the marquee never stops on a
         * post and the desktop grid does not slide. The newsroom stage has its
         * own headline list and an Overlay Grid slide is a page of posts, so
         * neither gets one. With several columns the thumbnails of every post
         * in view are marked active.
         *
         * @since 1.2.3
         *
         * @param array $attributes Block attributes.
         * @return bool Whether to render the strip.
         */
        public static function shows_thumb_strip( array $attributes ): bool {
            return CarouselEffect::shows_thumb_strip( $attributes, self::slide_layout( $attributes ) );
        }

        /**
         * Resolves the direction the carousel slides in.
         *
         * Vertical needs the Standard Carousel mode without spotlight, a card
         * layout (the Newsroom Stage and the Overlay Grid have their own shape)
         * and an effect that is not 3D. Anything else, including an unknown
         * value, is horizontal. Mirrors resolveCarouselDirection() in
         * carouselEffect.ts.
         *
         * @since 1.2.3
         *
         * @param array $attributes Block attributes.
         * @return string `horizontal` or `vertical`.
         */
        public static function resolve_carousel_direction( array $attributes ): string {
            return CarouselEffect::resolve_direction( $attributes, self::slide_layout( $attributes ) );
        }

        /**
         * Wrapper classes that shape the current card layout: the Overlay Grid
         * page shape, the hero content alignment or the newsroom queue side.
         *
         * @since 1.2.4
         *
         * @param array $context Compiled block rendering context.
         * @return string[] Layout classes, empty for the other layouts.
         */
        private static function layout_classes( array $context ): array {
            switch ( $context['post_layout_mode'] ) {
                case 'grid':
                    return array( 'is-grid-shape-' . $context['grid_page_shape'] );
                case 'hero':
                    return array( 'hero-align-' . $context['hero_content_alignment'] );
                case 'newsroom':
                    return array( 'queue-position-' . $context['newsroom_queue_position'] );
                default:
                    return array();
            }
        }

        /**
         * Compiles the normalized rendering context shared across cards, wrapper, and navigation.
         *
         * @since 1.2.3
         *
         * @param array $attributes Raw block attributes.
         * @return array<string, mixed> Normalized rendering context.
         */
        public static function build_render_context( array $attributes ): array {
            $default_show = array(
                'Desktop' => true,
                'Tablet'  => true,
                'Mobile'  => true,
            );

            // Mirrors the attribute default: arrows are off on phones unless the author turns them on.
            $show_navigation     = isset( $attributes['showNavigation'] ) ? $attributes['showNavigation'] : array(
                'Desktop' => true,
                'Tablet'  => true,
                'Mobile'  => false,
            );
            $show_pagination     = isset( $attributes['showPagination'] ) ? $attributes['showPagination'] : $default_show;
            $show_featured_image = isset( $attributes['showFeaturedImage'] ) ? $attributes['showFeaturedImage'] : $default_show;
            $show_post_title     = isset( $attributes['showPostTitle'] ) ? $attributes['showPostTitle'] : $default_show;
            $show_excerpt        = isset( $attributes['showExcerpt'] ) ? $attributes['showExcerpt'] : $default_show;
            $show_meta           = isset( $attributes['showMeta'] ) ? $attributes['showMeta'] : $default_show;
            $show_meta_author    = isset( $attributes['showMetaAuthor'] ) ? $attributes['showMetaAuthor'] : $default_show;
            $show_meta_avatar    = isset( $attributes['showMetaAvatar'] ) ? $attributes['showMetaAvatar'] : $default_show;
            $show_meta_date      = isset( $attributes['showMetaDate'] ) ? $attributes['showMetaDate'] : $default_show;
            $show_taxonomy       = isset( $attributes['showTaxonomy'] ) ? $attributes['showTaxonomy'] : $default_show;
            $show_read_more      = isset( $attributes['showReadMoreButton'] ) ? $attributes['showReadMoreButton'] : $default_show;

            $card_entrance_animation = isset( $attributes['cardEntranceAnimation'] )
                ? sanitize_html_class( (string) $attributes['cardEntranceAnimation'] )
                : 'none';

            $read_more_icon_switcher = isset( $attributes['readMoreButtonIconSwitcher'] ) ? (bool) $attributes['readMoreButtonIconSwitcher'] : true;
            $read_more_icon_type     = isset( $attributes['readMoreButtonIconType'] ) ? sanitize_text_field( (string) $attributes['readMoreButtonIconType'] ) : 'icon';
            $read_more_icon_img_url  = isset( $attributes['readMoreButtonIconImageUrl'] ) ? esc_url_raw( (string) $attributes['readMoreButtonIconImageUrl'] ) : '';
            // IconMarkup::resolve() already sanitizes saved markup.
            $read_more_svg_icon_html = ( $read_more_icon_switcher && 'icon' === $read_more_icon_type )
                ? IconMarkup::resolve( $attributes, 'readMoreButtonIcon', 'arrow-right' )
                : '';

            $any_navigation_enabled = AttributeSanitizer::is_any_breakpoint_enabled( $show_navigation );
            $nav_position_type      = isset( $attributes['navigationArrowPositionType'] ) ? sanitize_text_field( (string) $attributes['navigationArrowPositionType'] ) : 'outside';
            $nav_arrow_position     = isset( $attributes['navigationArrowPosition'] ) ? sanitize_text_field( (string) $attributes['navigationArrowPosition'] ) : 'center';

            $raw_layout_mode    = isset( $attributes['postLayoutMode'] ) ? sanitize_key( (string) $attributes['postLayoutMode'] ) : 'classic';
            $post_layout_mode   = in_array( $raw_layout_mode, self::ALLOWED_LAYOUT_MODES, true ) ? $raw_layout_mode : 'classic';
            $preset_style       = isset( $attributes['presetStyle'] ) && '' !== sanitize_html_class( (string) $attributes['presetStyle'] )
                ? sanitize_html_class( (string) $attributes['presetStyle'] )
                : 'classic-card';
            $raw_hero_align     = isset( $attributes['heroContentAlignment'] ) ? sanitize_key( (string) $attributes['heroContentAlignment'] ) : 'bottom-left';
            $hero_content_align = in_array( $raw_hero_align, self::ALLOWED_HERO_ALIGNMENTS, true ) ? $raw_hero_align : 'bottom-left';
            $raw_media_position = isset( $attributes['horizontalMediaPosition'] ) ? sanitize_key( (string) $attributes['horizontalMediaPosition'] ) : 'left';
            $media_position     = in_array( $raw_media_position, self::ALLOWED_MEDIA_POSITIONS, true ) ? $raw_media_position : 'left';
            $raw_queue_position = isset( $attributes['newsroomQueuePosition'] ) ? sanitize_key( (string) $attributes['newsroomQueuePosition'] ) : 'right';
            $queue_position     = in_array( $raw_queue_position, self::ALLOWED_QUEUE_POSITIONS, true ) ? $raw_queue_position : 'right';
            $default_scrim      = 'linear-gradient(to top, rgba(0, 0, 0, 0.88) 0%, rgba(0, 0, 0, 0.64) 50%, rgba(0, 0, 0, 0.55) 88%, rgba(0, 0, 0, 0.2) 100%)';
            $raw_scrim          = isset( $attributes['overlayGradientScrim'] ) && is_string( $attributes['overlayGradientScrim'] )
                ? trim( (string) preg_replace( '/[;{}<>]/', '', $attributes['overlayGradientScrim'] ) )
                : '';

            $raw_meta_sep               = isset( $attributes['metaSeparator'] ) ? sanitize_key( (string) $attributes['metaSeparator'] ) : 'bullet';
            $meta_separator             = in_array( $raw_meta_sep, array( 'bullet', 'pipe', 'slash', 'dash', 'none' ), true ) ? $raw_meta_sep : 'bullet';
            $raw_date_format            = isset( $attributes['dateFormat'] ) ? sanitize_key( (string) $attributes['dateFormat'] ) : 'default';
            $date_format                = in_array( $raw_date_format, array( 'default', 'relative' ), true ) ? $raw_date_format : 'default';
            $taxonomy_max_count         = isset( $attributes['taxonomyMaxCount'] ) ? min( 5, max( 1, intval( $attributes['taxonomyMaxCount'] ) ) ) : 2;
            $show_reading_time          = isset( $attributes['showReadingTime'] ) ? (bool) $attributes['showReadingTime'] : true;
            $show_comment_count         = ! empty( $attributes['showCommentCount'] );

            $raw_mode                   = isset( $attributes['carouselMode'] ) ? sanitize_key( (string) $attributes['carouselMode'] ) : 'carousel';
            $carousel_mode              = in_array( $raw_mode, array( 'carousel', 'marquee', 'mobile-only' ), true ) ? $raw_mode : 'carousel';
            if ( 'grid' === $post_layout_mode ) {
                // A grid page is the slide, so the marquee and desktop grid modes do not apply.
                $carousel_mode = 'carousel';
            }
            $marquee_speed              = isset( $attributes['marqueeSpeed'] ) ? max( 500, min( 30000, intval( $attributes['marqueeSpeed'] ) ) ) : 6000;
            $marquee_pause_on_hover     = ! isset( $attributes['marqueePauseOnHover'] ) || ! empty( $attributes['marqueePauseOnHover'] );
            $show_autoplay_progress     = ! empty( $attributes['showAutoplayProgress'] );
            // Moving content must be pausable (WCAG 2.2.2). The option defaults to on, and Gutenberg omits defaults.
            $show_play_pause            = ( 'marquee' === $carousel_mode || ! empty( $attributes['autoplay'] ) )
                && ( ! isset( $attributes['showPlayPause'] ) || ! empty( $attributes['showPlayPause'] ) );
            $raw_progress_pos           = isset( $attributes['autoplayProgressPosition'] ) ? sanitize_key( (string) $attributes['autoplayProgressPosition'] ) : 'top';
            $autoplay_progress_position = in_array( $raw_progress_pos, array( 'top', 'bottom' ), true ) ? $raw_progress_pos : 'top';
            $autoplay_progress_color    = AttributeSanitizer::sanitize_color_value( $attributes['autoplayProgressColor'] ?? null, '#007cba' );
            $autoplay_progress_height   = isset( $attributes['autoplayProgressHeight'] ) ? max( 1, min( 30, intval( $attributes['autoplayProgressHeight'] ) ) ) : 4;
            $desktop_grid_columns       = isset( $attributes['desktopGridColumns'] ) ? max( 1, min( 6, intval( $attributes['desktopGridColumns'] ) ) ) : 3;
            $desktop_grid_gap           = isset( $attributes['desktopGridGap'] ) ? max( 0, min( 100, intval( $attributes['desktopGridGap'] ) ) ) : 24;

            return array(
                'block_id'                               => isset( $attributes['blockId'] ) ? sanitize_html_class( (string) $attributes['blockId'] ) : '',
                'global_id'                              => isset( $attributes['globalID'] ) ? sanitize_html_class( (string) $attributes['globalID'] ) : '',
                'global_class'                           => AttributeSanitizer::sanitize_global_classes( $attributes['globalClass'] ?? '' ),
                'post_layout_mode'                       => $post_layout_mode,
                'grid_page_shape'                        => isset( $attributes['gridPageShape'] ) && is_string( $attributes['gridPageShape'] ) && isset( self::GRID_PAGE_SIZES[ $attributes['gridPageShape'] ] ) ? $attributes['gridPageShape'] : '1-4',
                'preset_style'                           => $preset_style,
                'hero_height_desktop'                    => isset( $attributes['heroHeightDesktop'] ) ? min( 1200, max( 200, intval( $attributes['heroHeightDesktop'] ) ) ) : 520,
                'hero_height_tablet'                     => isset( $attributes['heroHeightTablet'] ) ? min( 1200, max( 200, intval( $attributes['heroHeightTablet'] ) ) ) : 420,
                'hero_height_mobile'                     => isset( $attributes['heroHeightMobile'] ) ? min( 1200, max( 200, intval( $attributes['heroHeightMobile'] ) ) ) : 400,
                'hero_content_alignment'                 => $hero_content_align,
                'enable_spotlight'                       => 'grid' !== $post_layout_mode && ! empty( $attributes['enableSpotlight'] ),
                'spotlight_scale_side'                   => isset( $attributes['spotlightScaleSide'] ) ? round( min( 0.98, max( 0.80, floatval( $attributes['spotlightScaleSide'] ) ) ), 2 ) : 0.92,
                'spotlight_opacity_side'                 => isset( $attributes['spotlightOpacitySide'] ) ? round( min( 1.0, max( 0.30, floatval( $attributes['spotlightOpacitySide'] ) ) ), 2 ) : 0.65,
                'horizontal_media_width'                 => isset( $attributes['horizontalMediaWidth'] ) ? min( 60, max( 30, intval( $attributes['horizontalMediaWidth'] ) ) ) : 45,
                'horizontal_media_position'              => $media_position,
                'newsroom_main_width'                    => isset( $attributes['newsroomMainWidth'] ) ? min( 80, max( 50, intval( $attributes['newsroomMainWidth'] ) ) ) : 65,
                'newsroom_queue_position'                => $queue_position,
                'overlay_gradient_scrim'                 => '' !== $raw_scrim ? $raw_scrim : $default_scrim,
                'overlay_scrim_height'                   => isset( $attributes['overlayScrimHeight'] ) ? min( 100, max( 40, intval( $attributes['overlayScrimHeight'] ) ) ) : 75,
                'timeline_stem_color'                    => AttributeSanitizer::sanitize_color_value( $attributes['timelineStemColor'] ?? null, '#e2e8f0' ),
                'timeline_stem_thickness'                => isset( $attributes['timelineStemThickness'] ) ? min( 10, max( 1, intval( $attributes['timelineStemThickness'] ) ) ) : 2,
                'timeline_dot_size'                      => isset( $attributes['timelineDotSize'] ) ? min( 48, max( 8, intval( $attributes['timelineDotSize'] ) ) ) : 16,
                'timeline_dot_color'                     => AttributeSanitizer::sanitize_color_value( $attributes['timelineDotColor'] ?? null, '#007cba' ),
                'timeline_date_position'                 => isset( $attributes['timelineDatePosition'] ) && in_array( $attributes['timelineDatePosition'], array( 'above', 'below' ), true ) ? $attributes['timelineDatePosition'] : 'above',
                'equal_height'                           => isset( $attributes['equalHeight'] ) ? (bool) $attributes['equalHeight'] : true,
                'enable_card_clickable_link'             => ! empty( $attributes['enableCardClickableLink'] ),
                'enable_lazy_load'                       => ! empty( $attributes['enableLazyLoad'] ),
                'enable_schema_markup'                   => SchemaBuilder::is_schema_enabled( $attributes ),
                'enable_fallback_thumbnail'              => isset( $attributes['enableFallbackThumbnail'] ) ? (bool) $attributes['enableFallbackThumbnail'] : true,
                'fallback_thumbnail_url'                 => isset( $attributes['fallbackThumbnailUrl'] ) ? esc_url_raw( (string) $attributes['fallbackThumbnailUrl'] ) : '',
                'fallback_thumbnail_id'                  => isset( $attributes['fallbackThumbnailId'] ) ? max( 0, intval( $attributes['fallbackThumbnailId'] ) ) : 0,
                'post_title_html_tag'                    => AttributeSanitizer::validate_html_tag( $attributes['postTitleHtmlTag'] ?? 'h3', 'h3' ),
                'post_excerpt_html_tag'                  => AttributeSanitizer::validate_html_tag( $attributes['postExcerptHtmlTag'] ?? 'p', 'p' ),
                'enable_post_excerpt_limit'              => ! empty( $attributes['enablePostExcerptLimit'] ),
                'post_excerpt_limit_type'                => isset( $attributes['postExcerptLimitType'] ) ? sanitize_text_field( (string) $attributes['postExcerptLimitType'] ) : 'words',
                'post_excerpt_limit'                     => AttributeSanitizer::get_responsive_int( $attributes['postExcerptLimit'] ?? null, array( 'Desktop' => 20, 'Tablet' => 20, 'Mobile' => 20 ) ),
                'post_excerpt_limit_suffix'              => isset( $attributes['postExcerptLimitSuffix'] ) ? sanitize_text_field( (string) $attributes['postExcerptLimitSuffix'] ) : '...',
                'post_excerpt_source'                    => isset( $attributes['postExcerptSource'] ) ? sanitize_text_field( (string) $attributes['postExcerptSource'] ) : 'auto',
                'enable_post_title_limit'                => ! empty( $attributes['enablePostTitleLimit'] ),
                'post_title_limit_type'                  => isset( $attributes['postTitleLimitType'] ) ? sanitize_text_field( (string) $attributes['postTitleLimitType'] ) : 'words',
                'post_title_limit'                       => AttributeSanitizer::get_responsive_int( $attributes['postTitleLimit'] ?? null, array( 'Desktop' => 10, 'Tablet' => 10, 'Mobile' => 10 ) ),
                'post_title_limit_suffix'                => isset( $attributes['postTitleLimitSuffix'] ) ? sanitize_text_field( (string) $attributes['postTitleLimitSuffix'] ) : '...',
                'enable_post_title_link'                 => isset( $attributes['enablePostTitleLink'] ) ? (bool) $attributes['enablePostTitleLink'] : true,
                'post_title_link_target'                 => ! empty( $attributes['postTitleLinkTarget'] ),
                'post_title_link_nofollow'               => ! empty( $attributes['postTitleLinkNofollow'] ),
                'post_title_link_sponsored'              => ! empty( $attributes['postTitleLinkSponsored'] ),
                'enable_post_title_hover_underline_anim' => ! empty( $attributes['enablePostTitleHoverUnderlineAnim'] ),
                'show_post_title_divider'                => ! empty( $attributes['showPostTitleDivider'] ),
                'card_entrance_animation'                => $card_entrance_animation,
                'has_entrance_animation'                 => 'none' !== $card_entrance_animation,
                'animation_duration'                     => AttributeSanitizer::get_responsive_int( $attributes['cardEntranceAnimationDuration'] ?? null, array( 'Desktop' => 600, 'Tablet' => 600, 'Mobile' => 600 ) ),
                'animation_delay'                        => AttributeSanitizer::get_responsive_int( $attributes['cardEntranceAnimationDelay'] ?? null, array( 'Desktop' => 0, 'Tablet' => 0, 'Mobile' => 0 ) ),
                'animation_offset'                       => AttributeSanitizer::get_responsive_int( $attributes['cardEntranceAnimationOffset'] ?? null, array( 'Desktop' => 15, 'Tablet' => 15, 'Mobile' => 15 ) ),
                'animation_easing'                       => isset( $attributes['cardEntranceAnimationEasing'] ) ? sanitize_text_field( (string) $attributes['cardEntranceAnimationEasing'] ) : 'ease-out',
                'enable_stagger'                         => ! empty( $attributes['enableStaggerAnimation'] ),
                'stagger_delay'                          => AttributeSanitizer::get_responsive_int( $attributes['cardStaggerDelay'] ?? null, array( 'Desktop' => 100, 'Tablet' => 100, 'Mobile' => 100 ) ),
                'card_hover_animation'                   => isset( $attributes['cardHoverAnimation'] ) ? sanitize_html_class( (string) $attributes['cardHoverAnimation'] ) : 'none',
                'enable_tilt'                            => ! empty( $attributes['enableCardTilt'] ),
                'tilt_max_angle'                         => AttributeSanitizer::get_responsive_int( $attributes['cardTiltMaxAngle'] ?? null, array( 'Desktop' => 12, 'Tablet' => 12, 'Mobile' => 12 ) ),
                'tilt_perspective'                       => AttributeSanitizer::get_responsive_int( $attributes['cardTiltPerspective'] ?? null, array( 'Desktop' => 800, 'Tablet' => 800, 'Mobile' => 800 ) ),
                'tilt_scale'                             => AttributeSanitizer::get_responsive_float( $attributes['cardTiltHoverScale'] ?? null, array( 'Desktop' => 1.02, 'Tablet' => 1.02, 'Mobile' => 1.02 ) ),
                'tilt_speed'                             => AttributeSanitizer::get_responsive_int( $attributes['cardTiltTransitionSpeed'] ?? null, array( 'Desktop' => 400, 'Tablet' => 400, 'Mobile' => 400 ) ),
                'read_more_button_text'                  => ! empty( $attributes['readMoreButtonText'] ) ? sanitize_text_field( (string) $attributes['readMoreButtonText'] ) : __( 'Read More', 'gslider-blocks' ),
                'read_more_button_link_type'             => isset( $attributes['readMoreButtonLinkType'] ) ? sanitize_text_field( (string) $attributes['readMoreButtonLinkType'] ) : 'post',
                'read_more_button_link'                  => isset( $attributes['readMoreButtonLink'] ) ? $attributes['readMoreButtonLink'] : '#',
                'read_more_button_target_link'           => isset( $attributes['readMoreButtonTargetLink'] ) ? (bool) $attributes['readMoreButtonTargetLink'] : true,
                'read_more_button_nofollow'              => ! empty( $attributes['readMoreButtonNofollow'] ),
                'read_more_button_sponsored'             => ! empty( $attributes['readMoreButtonSponsored'] ),
                'read_more_button_icon_position'         => isset( $attributes['readMoreButtonIconPosition'] ) ? sanitize_text_field( (string) $attributes['readMoreButtonIconPosition'] ) : 'right',
                'read_more_button_icon_img_url'          => $read_more_icon_img_url,
                'read_more_button_icon_img_alt'          => isset( $attributes['readMoreButtonIconImageAlt'] ) ? sanitize_text_field( (string) $attributes['readMoreButtonIconImageAlt'] ) : 'Right Arrow',
                'read_more_svg_icon_html'                => $read_more_svg_icon_html,
                // An icon named for a side (arrow-right, chevron-left) points somewhere and is mirrored on right-to-left pages.
                'read_more_icon_is_directional'          => 1 === preg_match( '/(^|-)(left|right)(-|$)/', isset( $attributes['readMoreButtonIcon'] ) ? sanitize_key( (string) $attributes['readMoreButtonIcon'] ) : 'arrow-right' ),
                'has_read_more_svg_icon'                 => '' !== $read_more_svg_icon_html,
                'has_read_more_image_icon'               => $read_more_icon_switcher && 'image' === $read_more_icon_type && '' !== $read_more_icon_img_url,
                'post_taxonomy_display'                  => isset( $attributes['postTaxonomyDisplay'] ) ? (string) $attributes['postTaxonomyDisplay'] : 'category',
                'enable_taxonomy_badge_overlay'          => isset( $attributes['enableTaxonomyBadgeOverlay'] ) ? (bool) $attributes['enableTaxonomyBadgeOverlay'] : true,
                'taxonomy_badge_overlay_position'        => isset( $attributes['taxonomyBadgeOverlayPosition'] ) ? sanitize_text_field( (string) $attributes['taxonomyBadgeOverlayPosition'] ) : 'top-left',
                'taxonomy_badge_overlay_visibility'      => isset( $attributes['taxonomyBadgeOverlayVisibility'] ) ? sanitize_text_field( (string) $attributes['taxonomyBadgeOverlayVisibility'] ) : 'always',
                'show_reading_time'                      => $show_reading_time,
                'show_comment_count'                     => $show_comment_count,
                'date_format'                            => $date_format,
                'taxonomy_max_count'                     => $taxonomy_max_count,
                'meta_separator'                         => $meta_separator,
                'carousel_mode'                          => $carousel_mode,
                'carousel_effect'                        => self::resolve_carousel_effect( $attributes ),
                'carousel_direction'                     => self::resolve_carousel_direction( $attributes ),
                'marquee_speed'                          => $marquee_speed,
                'marquee_pause_on_hover'                 => $marquee_pause_on_hover,
                'show_autoplay_progress'                 => $show_autoplay_progress,
                'show_play_pause'                        => $show_play_pause,
                'show_thumb_strip'                       => self::shows_thumb_strip( $attributes ),
                // Small thumbnails, or as many equal thumbnails as fill the width; anything else is small.
                'thumb_strip_size'                       => isset( $attributes['thumbStripSize'] ) && 'fill' === $attributes['thumbStripSize'] ? 'fill' : 'small',
                'autoplay_progress_position'             => $autoplay_progress_position,
                'autoplay_progress_color'                => $autoplay_progress_color,
                'autoplay_progress_height'               => $autoplay_progress_height,
                'desktop_grid_columns'                   => $desktop_grid_columns,
                'desktop_grid_gap'                       => $desktop_grid_gap,
                'any_image_enabled'                      => AttributeSanitizer::is_any_breakpoint_enabled( $show_featured_image ),
                'any_title_enabled'                      => AttributeSanitizer::is_any_breakpoint_enabled( $show_post_title ),
                'all_title_enabled'                      => ! empty( $show_post_title['Desktop'] ) && ! empty( $show_post_title['Tablet'] ) && ! empty( $show_post_title['Mobile'] ),
                'any_excerpt_enabled'                    => AttributeSanitizer::is_any_breakpoint_enabled( $show_excerpt ),
                'any_meta_enabled'                       => AttributeSanitizer::is_any_breakpoint_enabled( $show_meta ),
                'any_author_enabled'                     => AttributeSanitizer::is_any_breakpoint_enabled( $show_meta_author ),
                // get_avatar_url() ignores the site's "Show Avatars" setting, so ask for it here.
                'any_avatar_enabled'                     => get_option( 'show_avatars' ) && AttributeSanitizer::is_any_breakpoint_enabled( $show_meta_avatar ),
                'any_date_enabled'                       => AttributeSanitizer::is_any_breakpoint_enabled( $show_meta_date ),
                'any_taxonomy_enabled'                   => AttributeSanitizer::is_any_breakpoint_enabled( $show_taxonomy ),
                'any_navigation_enabled'                 => $any_navigation_enabled,
                'any_pagination_enabled'                 => AttributeSanitizer::is_any_breakpoint_enabled( $show_pagination ),
                'any_read_more_button_enabled'           => AttributeSanitizer::is_any_breakpoint_enabled( $show_read_more ),
                'pagination_position_type'               => isset( $attributes['paginationPositionType'] ) ? sanitize_text_field( (string) $attributes['paginationPositionType'] ) : 'outside',
                'content_order'                          => self::normalize_content_order( $attributes['contentOrder'] ?? null ),
                'navigation_enabled_data'                => array(
                    'Mobile'  => ! empty( $show_navigation['Mobile'] ),
                    'Tablet'  => ! empty( $show_navigation['Tablet'] ),
                    'Desktop' => ! empty( $show_navigation['Desktop'] ),
                ),
                'pagination_enabled_data'                => array(
                    'Mobile'  => ! empty( $show_pagination['Mobile'] ),
                    'Tablet'  => ! empty( $show_pagination['Tablet'] ),
                    'Desktop' => ! empty( $show_pagination['Desktop'] ),
                ),
                'navigation'                             => array(
                    'enabled'          => $any_navigation_enabled,
                    'position_type'    => $nav_position_type,
                    'arrow_position'   => $nav_arrow_position,
                    'visibility'       => 'hover' === ( $attributes['navigationArrowVisibility'] ?? '' ) ? 'hover' : 'always',
                    'use_custom_icons' => isset( $attributes['navigationArrowsIconSwitcher'] ) ? (bool) $attributes['navigationArrowsIconSwitcher'] : false,
                    'left'             => array(
                        'align'     => isset( $attributes['navigationArrowsIconLeftAlign'] ) ? sanitize_text_field( (string) $attributes['navigationArrowsIconLeftAlign'] ) : 'icon',
                        'html'      => IconMarkup::resolve( $attributes, 'navigationArrowsIconLeft', 'arrow-left' ),
                        'image_url' => isset( $attributes['navigationArrowsIconLeftImageUrl'] ) ? esc_url_raw( (string) $attributes['navigationArrowsIconLeftImageUrl'] ) : '',
                        'image_alt' => isset( $attributes['navigationArrowsIconLeftImageAlt'] ) ? sanitize_text_field( (string) $attributes['navigationArrowsIconLeftImageAlt'] ) : 'Left Arrow',
                    ),
                    'right'            => array(
                        'align'     => isset( $attributes['navigationArrowsIconRightAlign'] ) ? sanitize_text_field( (string) $attributes['navigationArrowsIconRightAlign'] ) : 'icon',
                        'html'      => IconMarkup::resolve( $attributes, 'navigationArrowsIconRight', 'arrow-right' ),
                        'image_url' => isset( $attributes['navigationArrowsIconRightImageUrl'] ) ? esc_url_raw( (string) $attributes['navigationArrowsIconRightImageUrl'] ) : '',
                        'image_alt' => isset( $attributes['navigationArrowsIconRightImageAlt'] ) ? sanitize_text_field( (string) $attributes['navigationArrowsIconRightImageAlt'] ) : 'Right Arrow',
                    ),
                ),
            );
        }
    }
}
