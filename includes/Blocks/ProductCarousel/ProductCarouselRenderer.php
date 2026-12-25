<?php
/**
 * Product Carousel Server-Side Renderer.
 *
 * Runs the product query, prints each product as a slide with the product
 * card, and wraps the slides in the shared carousel wrapper, Swiper settings
 * and navigation.
 *
 * @package GSlider\Blocks\ProductCarousel
 * @since   1.2.4
 */

namespace GSlider\Blocks\ProductCarousel;

use GSlider\Carousel\AnimationContext;
use GSlider\Carousel\AttributeSanitizer;
use GSlider\Carousel\CarouselEffect;
use GSlider\Carousel\IconMarkup;
use GSlider\Carousel\NavigationBuilder;
use GSlider\Carousel\RequestContext;
use GSlider\Carousel\SwiperSettingsBuilder;
use GSlider\Carousel\ThumbStripBuilder;
use GSlider\Carousel\WrapperBuilder;
use GSlider\Query\ProductQueryBuilder;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( ProductCarouselRenderer::class, false ) ) {

    /**
     * Renders the Product Carousel block on the front end.
     *
     * @since 1.2.4
     */
    class ProductCarouselRenderer {

        /**
         * Class of the block's outer element.
         *
         * @since 1.2.4
         *
         * @var string
         */
        public const WRAPPER_CLASS = 'gslider-product-carousel-wrapper';

        /**
         * Class of the pagination element, selected by the Swiper settings.
         *
         * @since 1.2.4
         *
         * @var string
         */
        public const PAGINATION_CLASS = 'swiper-pagination-product-carousel';

        /**
         * How much of the next product shows on a device with peek on, in columns.
         *
         * @since 1.2.4
         *
         * @var float
         */
        public const PEEK = 0.25;

        /**
         * Scripts of optional features, loaded only on pages where a block has
         * the feature on: the attribute that turns the feature on, mapped to
         * the handle of its registered script. The carousel itself needs only
         * the block's view script. A feature issue (lightbox, quick view,
         * countdown, variations) registers its script and adds it here.
         *
         * @since 1.2.4
         *
         * @var array<string, string>
         */
        public const FEATURE_SCRIPTS = array(
            'imageLightbox' => 'gslider-blocks-fslightbox-script',
        );

        /**
         * Preset a block without a `presetStyle` attribute uses.
         *
         * @since 1.2.4
         *
         * @var string
         */
        public const DEFAULT_PRESET = 'studio';

        /**
         * Renders the block.
         *
         * Without a supported WooCommerce nothing is printed, so a page keeps
         * working when WooCommerce is switched off. With no matching product
         * nothing is printed either, unless the block has a message for that.
         *
         * @since 1.2.4
         *
         * @param array          $attributes Block attributes.
         * @param string         $content    Block content (unused, the block is dynamic).
         * @param \WP_Block|null $block      Block instance; its `postId` context is the page's product for the related source.
         * @return string Rendered HTML, or an empty string.
         */
        public static function render( array $attributes, string $content = '', $block = null ): string {
            unset( $content );

            if ( ! WooCommerceSupport::is_supported() ) {
                return '';
            }

            // Badge data is read once per block, before the products.
            $card_settings          = self::build_card_context( $attributes );
            $card_context           = $card_settings;
            $card_context['badges'] = ProductBadges::load( $card_context['badges'] );

            $query_options = ProductQueryBuilder::resolve_product_source( ProductQueryBuilder::parse_query_options( $attributes ), self::current_post_id( $block ) );
            if ( isset( $query_options['cart_cross_sells'] ) ) {
                self::keep_out_of_page_cache();
            }
            $posts         = array_slice( ProductQueryBuilder::product_ids( $query_options ), 0, ProductQueryBuilder::MAX_PRODUCTS );

            $queried = array();
            foreach ( $posts as $post ) {
                $product = wc_get_product( (int) ( is_object( $post ) ? $post->ID : $post ) );
                if ( $product ) {
                    $queried[] = $product;
                }
            }
            // Variations as cards: the cap counts cards, as many as the block asks for.
            $variation_mode = ProductVariationCards::mode( $attributes );
            if ( ProductVariationCards::applies( $variation_mode, (string) ( $query_options['source'] ?? '' ) ) ) {
                $queried = ProductVariationCards::expand( $queried, $variation_mode, (string) $query_options['source'], ! empty( $query_options['hide_out_of_stock'] ), in_array( $query_options['source'], ProductQueryBuilder::CHOSEN_SOURCES, true ) ? ProductQueryBuilder::MAX_PRODUCTS : (int) $query_options['count'] );
            }

            // The first view's images load at once with the block above the fold; otherwise WordPress decides for them.
            $first_view   = self::first_view_count( $attributes );
            $first_images = ! empty( $attributes['aboveTheFold'] )
                ? array(
                    'lazy_load'      => false,
                    'fetch_priority' => 'high',
                )
                : array( 'lazy_load' => 'auto' );
            $slides       = array();
            $shown        = array();
            foreach ( $queried as $product ) {
                $options = count( $slides ) < $first_view ? array_merge( $card_context, $first_images ) : $card_context;
                $options['card_index'] = count( $slides );
                $card = 'theme' === ( $attributes['cardSource'] ?? '' ) ? ProductCardBuilder::render_theme_card( $product ) : ProductCardBuilder::render_card( $product, $options );
                if ( '' !== $card ) {
                    $slides[] = $card;
                    $shown[]  = $product;
                }
            }

            // Recently viewed and in the cart: an empty carousel, or the fallback, that the visitor's browser fills in.
            $client  = (string) ( $query_options['client_source'] ?? '' );
            $recent  = '' !== $client;
            $context = self::build_render_context( $attributes, $recent ? max( count( $slides ), (int) $query_options['count'] ) : count( $slides ) );

            if ( empty( $slides ) && ! $recent ) {
                return self::render_empty( $attributes, $context );
            }
            if ( $recent ) {
                // The cards change per visitor, so no thumbnail strip and no product list for search engines.
                $context['show_thumb_strip'] = false;
                if ( RecentlyViewed::SOURCE === $client && RequestContext::is_frontend_request() ) {
                    RecentlyViewed::mark_in_use();
                }
            }

            foreach ( self::feature_script_handles( $attributes, self::FEATURE_SCRIPTS ) as $handle ) {
                wp_enqueue_script( $handle );
            }

            $parts    = self::slider_parts( $attributes, $context );
            $settings = $parts['settings'];
            $layout   = array_merge( false !== ( $attributes['equalHeight'] ?? true ) ? array( 'has-equal-height' ) : array(), ! empty( $attributes['wholeCardLink'] ) ? array( 'has-card-link' ) : array(), ! empty( $attributes['salePriceFirst'] ) ? array( 'has-sale-price-first' ) : array(), 'icon' === ( $attributes['addToCartStyle'] ?? '' ) ? array( 'has-icon-button' ) : array(), ! empty( $attributes['centeredSlides'] ) && 'carousel' === $context['carousel_mode'] ? array( 'has-centered-slides' ) : array(), 'theme' === ( $attributes['cardSource'] ?? '' ) ? array( 'is-theme-card' ) : array(), self::badge_classes( $attributes ), self::image_classes( $attributes ), self::grid_classes( $attributes ), self::visibility_classes( $attributes ) );
            $wrapper  = WrapperBuilder::build( $context, $settings, self::WRAPPER_CLASS, array( 'woocommerce', 'is-preset-' . $context['preset_style'] ), $layout );
            if ( $recent ) {
                $page_id  = self::current_post_id( $block );
                $wrapper .= self::client_products_attributes( $client, $attributes, $card_settings, $query_options, $page_id > 0 && 'product' === get_post_type( $page_id ) ? $page_id : 0, empty( $slides ) );
            }

            $nav_inside         = $parts['nav_inside'];
            $nav_outside        = $parts['nav_outside'];
            $pagination_inside  = $parts['pagination_inside'];
            $pagination_outside = $parts['pagination_outside'];

            $html  = '<div ' . $wrapper . '>' . "\n";
            $html .= '    <div class="swiper" role="region" aria-label="' . esc_attr( self::region_label( $attributes ) ) . '">' . "\n";
            if ( '' !== $parts['play_pause'] ) {
                $html .= '        ' . $parts['play_pause'] . "\n";
            }
            $html .= '        <div class="swiper-wrapper">' . "\n";
            $html .= implode( '', $slides );
            $html .= '        </div>' . "\n";
            $html .= '' !== $nav_inside ? $nav_inside . "\n" : '';
            $html .= '' !== $pagination_inside ? $pagination_inside . "\n" : '';
            $html .= '    </div>' . "\n";
            if ( $context['show_thumb_strip'] ) {
                $html .= self::render_thumb_strip( $shown );
            }
            $html .= '' !== $nav_outside ? $nav_outside . "\n" : '';
            $html .= '' !== $pagination_outside ? $pagination_outside . "\n" : '';
            $html .= '</div>' . "\n";

            if ( ! $recent && ProductSchemaBuilder::is_enabled( $attributes ) && RequestContext::is_frontend_request() ) {
                $html .= ProductSchemaBuilder::build( $shown, $attributes );
            }

            return $html;
        }

        /**
         * The slider around the cards: the Swiper settings, the arrows, the
         * pagination and the play/pause button, for the page and for the
         * editor preview (ProductSliderPreview), so both build them the same.
         *
         * @since 1.2.4
         *
         * @param array $attributes Block attributes.
         * @param array $context    Context from build_render_context().
         * @return array{settings: array, nav_inside: string, nav_outside: string, pagination_inside: string, pagination_outside: string, play_pause: string}
         */
        public static function slider_parts( array $attributes, array $context ): array {
            $settings = SwiperSettingsBuilder::build( self::swiper_attributes( $attributes ), $context, self::PAGINATION_CLASS );
            // Swiper's accessibility module renames the arrows when it starts: give it the same names.
            $settings['a11y'] = array(
                'prevSlideMessage' => self::arrow_labels()['prev'],
                'nextSlideMessage' => self::arrow_labels()['next'],
            );
            // The marquee never stops on a product, so it has no arrows or pagination.
            $is_marquee = 'marquee' === $context['carousel_mode'];
            $style      = SwiperSettingsBuilder::pagination_style( $attributes['paginationType'] ?? '' );
            return array(
                'settings'           => $settings,
                'nav_inside'         => $is_marquee ? '' : NavigationBuilder::render_navigation( 'inside', $context['navigation'] ),
                'nav_outside'        => $is_marquee ? '' : NavigationBuilder::render_navigation( 'outside', $context['navigation'] ),
                'pagination_inside'  => $is_marquee ? '' : NavigationBuilder::render_pagination( 'inside', $context['block_id'], $context['any_pagination_enabled'], $context['pagination_position_type'], self::PAGINATION_CLASS, $style ),
                'pagination_outside' => $is_marquee ? '' : NavigationBuilder::render_pagination( 'outside', $context['block_id'], $context['any_pagination_enabled'], $context['pagination_position_type'], self::PAGINATION_CLASS, $style ),
                'play_pause'         => ! empty( $context['show_play_pause'] ) ? NavigationBuilder::render_play_pause() : '',
            );
        }

        /**
         * The wrapper attributes of a carousel the browser fills in: its
         * source, where it asks for the cards, the signed card settings, how
         * many to show and the product of the page, which never shows. With
         * no fallback products the carousel stays hidden until it is filled.
         *
         * @since 1.2.4
         *
         * @param string $source       `recently_viewed` or `in_cart`.
         * @param array $attributes    Block attributes.
         * @param array $card_settings Card options before the badges load.
         * @param array $query_options Resolved query options.
         * @param int   $current_id    Product of the page, 0 elsewhere.
         * @param bool  $empty         Whether no fallback product printed.
         * @return string Escaped attributes, each with a leading space.
         */
        private static function client_products_attributes( string $source, array $attributes, array $card_settings, array $query_options, int $current_id, bool $empty ): string {
            $signed = ProductCardsRoute::sign( $card_settings, (string) ( $attributes['cardSource'] ?? '' ), (int) $query_options['count'], ! empty( $query_options['hide_out_of_stock'] ), (string) ( $query_options['sale_filter'] ?? 'all' ),
                array(
                    'products'   => $query_options['exclude_ids'] ?? array(),
                    'categories' => $query_options['exclude_cats'] ?? array(),
                    'tags'       => $query_options['exclude_tags'] ?? array(),
                )
            );
            $data   = array(
                'source'    => $source,
                'url'       => rest_url( ProductQuickView::ROUTE_NAMESPACE . '/' . ProductCardsRoute::ROUTE_BASE ),
                'cart'      => rest_url( 'wc/store/v1/cart' ),
                'settings'  => $signed['settings'],
                'signature' => $signed['signature'],
                'limit'     => (int) $query_options['count'],
                'exclude'   => $current_id,
            );
            return ' data-client-products="' . esc_attr( (string) wp_json_encode( $data ) ) . '"' . ( $empty ? ' hidden' : '' );
        }

        /**
         * A registered image size, or `woocommerce_thumbnail`.
         *
         * @since 1.2.4
         *
         * @param mixed $size Chosen size.
         * @return string
         */
        private static function image_size( $size ): string {
            $size = is_string( $size ) ? $size : '';
            if ( 'full' === $size || ( '' !== $size && function_exists( 'get_intermediate_image_sizes' ) && in_array( $size, get_intermediate_image_sizes(), true ) ) ) {
                return $size;
            }
            return 'woocommerce_thumbnail';
        }

        /**
         * The description limit from the Desktop key, within the range of its
         * type: 1 to 200 words, 1 to 1000 characters or 1 to 10 lines.
         *
         * @since 1.2.4
         *
         * @param array  $attributes Block attributes.
         * @param string $type       Limit type.
         * @return int
         */
        private static function description_limit( array $attributes, string $type ): int {
            return self::limit_for( $attributes['productDescriptionLimit'] ?? null, $type, 'lines' === $type ? 2 : 20 );
        }

        /**
         * A text limit from the Desktop key, within the range of its type:
         * 1 to 200 words, 1 to 1000 characters or 1 to 10 lines.
         *
         * @since 1.2.4
         *
         * @param mixed  $raw      Responsive map or number.
         * @param string $type     `words`, `characters` or `lines`.
         * @param int    $fallback Default.
         * @return int
         */
        private static function limit_for( $raw, string $type, int $fallback ): int {
            $value = is_array( $raw ) ? ( $raw['Desktop'] ?? null ) : $raw;
            $max   = array(
                'words'      => 200,
                'characters' => 1000,
                'lines'      => 10,
            );
            return is_numeric( $value ) ? min( $max[ $type ] ?? 10, max( 1, (int) $value ) ) : $fallback;
        }

        /**
         * A whole number from the Desktop key, which the editor syncs to every
         * device, kept between 1 and 10.
         *
         * @since 1.2.4
         *
         * @param mixed $raw      Responsive map or number.
         * @param int   $fallback Default.
         * @return int
         */
        private static function desktop_number( $raw, int $fallback ): int {
            $value = is_array( $raw ) ? ( $raw['Desktop'] ?? null ) : $raw;
            return is_numeric( $value ) ? min( 10, max( 1, (int) $value ) ) : $fallback;
        }

        /**
         * The carousel region's name for screen readers: the block's own label,
         * or what the chosen source shows ("On sale products"). It never
         * says "carousel": the region role already tells what it is.
         *
         * @since 1.2.4
         *
         * @param array $attributes Block attributes.
         * @return string Plain text.
         */
        public static function region_label( array $attributes ): string {
            $custom = isset( $attributes['carouselLabel'] ) && is_string( $attributes['carouselLabel'] ) ? trim( wp_strip_all_tags( $attributes['carouselLabel'] ) ) : '';
            if ( '' !== $custom ) {
                return $custom;
            }
            $source = isset( $attributes['productSource'] ) ? sanitize_key( (string) $attributes['productSource'] ) : 'latest';
            $labels = array(
                'latest'       => __( 'Latest products', 'gslider-blocks' ),
                'featured'     => __( 'Featured products', 'gslider-blocks' ),
                'on_sale'      => __( 'On sale products', 'gslider-blocks' ),
                'best_selling' => __( 'Best-selling products', 'gslider-blocks' ),
                'top_rated'    => __( 'Top rated products', 'gslider-blocks' ),
                'related'      => __( 'Related products', 'gslider-blocks' ),
                'upsells'      => __( 'You may also like', 'gslider-blocks' ),
                'cross_sells'  => __( 'You may be interested in', 'gslider-blocks' ),
                'picked'       => __( 'Selected products', 'gslider-blocks' ),
                'sku'          => __( 'Selected products', 'gslider-blocks' ),
            );
            return $labels[ $source ] ?? __( 'Products', 'gslider-blocks' );
        }

        /**
         * Arrow names by what they move, for the markup and for Swiper's
         * accessibility messages.
         *
         * @since 1.2.4
         *
         * @return array{prev: string, next: string}
         */
        public static function arrow_labels(): array {
            return array(
                'prev' => __( 'Previous products', 'gslider-blocks' ),
                'next' => __( 'Next products', 'gslider-blocks' ),
            );
        }

        /**
         * A way to move that is not a drag is never taken away by the screen
         * width alone (WCAG 2.5.7): on a device where both the arrows and the
         * pagination are off while another device has one of them, the
         * pagination stays. Turned off on every device, they stay off.
         *
         * @since 1.2.4
         *
         * @param array $show_navigation Arrows per device.
         * @param array $show_pagination Pagination per device.
         * @return array Pagination per device.
         */
        public static function keep_a_way_to_move( array $show_navigation, array $show_pagination ): array {
            if ( ! AttributeSanitizer::is_any_breakpoint_enabled( $show_navigation ) && ! AttributeSanitizer::is_any_breakpoint_enabled( $show_pagination ) ) {
                return $show_pagination;
            }
            foreach ( array( 'Desktop', 'Tablet', 'Mobile' ) as $device ) {
                if ( empty( $show_navigation[ $device ] ) && empty( $show_pagination[ $device ] ) ) {
                    $show_pagination[ $device ] = true;
                }
            }
            return $show_pagination;
        }

        /**
         * Wrapper classes for the devices the block is hidden on. The block's
         * stylesheet hides it at the plugin breakpoints, so every visitor gets
         * the same page and nothing is decided per visitor on the server.
         *
         * @since 1.2.4
         *
         * @param array $attributes Block attributes.
         * @return string[] Classes: `is-hidden-desktop`, `is-hidden-tablet`, `is-hidden-mobile`.
         */
        public static function visibility_classes( array $attributes ): array {
            $hidden  = isset( $attributes['hideOnDevice'] ) && is_array( $attributes['hideOnDevice'] ) ? $attributes['hideOnDevice'] : array();
            $classes = array();
            foreach ( array( 'Desktop', 'Tablet', 'Mobile' ) as $device ) {
                if ( true === ( $hidden[ $device ] ?? false ) ) {
                    $classes[] = 'is-hidden-' . strtolower( $device );
                }
            }
            return $classes;
        }

        /**
         * Wrapper classes for the desktop grid with a large first product.
         * One column has no room for it.
         *
         * @since 1.2.4
         *
         * @param array $attributes Block attributes.
         * @return string[] Classes: `has-large-first`, and `is-grid-4` with four columns.
         */
        public static function grid_classes( array $attributes ): array {
            $columns = (int) ( $attributes['desktopGridColumns'] ?? 3 );
            if ( empty( $attributes['largeFirstProduct'] ) || 'mobile-only' !== ( $attributes['carouselMode'] ?? '' ) || $columns < 2 ) {
                return array();
            }
            return 4 === $columns ? array( 'has-large-first', 'is-grid-4' ) : array( 'has-large-first' );
        }

        /**
         * Wrapper classes for the image hover effect and colour mode. An empty
         * or unknown value adds no class, so the image stays as it is.
         *
         * @since 1.2.4
         *
         * @param array $attributes Block attributes.
         * @return string[] Classes.
         */
        public static function image_classes( array $attributes ): array {
            $classes = array();
            $effect  = (string) ( $attributes['imageHoverZoom'] ?? '' );
            $color   = (string) ( $attributes['imageColorMode'] ?? '' );
            if ( in_array( $effect, array( 'zoom-in', 'zoom-out', 'fade' ), true ) ) {
                $classes[] = 'has-image-' . $effect;
            }
            if ( in_array( $color, array( 'grayscale', 'grayscale-hover', 'color-hover', 'tint' ), true ) ) {
                $classes[] = 'has-image-' . $color;
            }
            return $classes;
        }

        /**
         * Wrapper classes for the badges: the sale badge's position and shape,
         * the out-of-stock badge's position, and dimmed sold-out images.
         *
         * An empty or unknown value adds no class, so the theme's sale badge stays
         * and the out-of-stock badge sits at the top start corner.
         *
         * @since 1.2.4
         *
         * @param array $attributes Block attributes.
         * @return string[] Classes.
         */
        public static function badge_classes( array $attributes ): array {
            $classes  = array();
            $position = (string) ( $attributes['saleBadgePosition'] ?? '' );
            $shape    = (string) ( $attributes['saleBadgeShape'] ?? '' );
            if ( in_array( $position, array( 'top-left', 'top-right', 'bottom-left', 'bottom-right' ), true ) ) {
                $classes[] = 'has-badge-' . $position;
            }
            if ( in_array( $shape, array( 'pill', 'square', 'circle', 'ribbon' ), true ) ) {
                $classes[] = 'has-badge-' . $shape;
            }
            $stock_position = (string) ( $attributes['outOfStockBadgePosition'] ?? '' );
            if ( in_array( $stock_position, array( 'top-right', 'bottom-left', 'bottom-right' ), true ) ) {
                $classes[] = 'has-stock-badge-' . $stock_position;
            }
            if ( ! empty( $attributes['dimOutOfStockImage'] ) ) {
                $classes[] = 'has-dimmed-out-of-stock';
            }
            return $classes;
        }

        /**
         * The context the card builder reads: which card parts print.
         *
         * A part prints when it shows on at least one device; styling.js
         * hides it on the devices where it is off, as in Post Carousel. A
         * missing toggle means the part shows.
         *
         * @since 1.2.4
         *
         * @param array $attributes Block attributes.
         * @return array<string, bool|string> Card context.
         */
        public static function build_card_context( array $attributes ): array {
            $context = array( 'lazy_load' => true );
            foreach ( array(
                'show_image'  => 'showProductImage',
                'show_name'   => 'showProductName',
                'show_price'  => 'showProductPrice',
                'show_badge'  => 'showSaleBadge',
                'show_button' => 'showAddToCart',
            ) as $key => $attribute ) {
                $context[ $key ] = isset( $attributes[ $attribute ] ) && is_array( $attributes[ $attribute ] )
                    ? AttributeSanitizer::is_any_breakpoint_enabled( $attributes[ $attribute ] )
                    : true;
            }
            $context['button_text']             = isset( $attributes['addToCartText'] ) && is_string( $attributes['addToCartText'] ) ? $attributes['addToCartText'] : '';
            $context['show_rating']             = ! isset( $attributes['showProductRating'] ) || ! is_array( $attributes['showProductRating'] ) || AttributeSanitizer::is_any_breakpoint_enabled( $attributes['showProductRating'] );
            $context['show_review_count']       = ! empty( $attributes['showReviewCount'] );
            $context['show_empty_rating']       = ! empty( $attributes['showEmptyRating'] );
            $context['swap_price_rating']       = ! empty( $attributes['swapPriceWithRating'] );
            $context['rating_style']            = isset( $attributes['ratingStyle'] ) && 'compact' === $attributes['ratingStyle'] ? 'compact' : 'stars';
            $context['rating_beside_labels']    = ! empty( $attributes['ratingBesideLabels'] );
            $context['price_beside_name']       = ! empty( $attributes['priceBesideName'] );
            // Buttons over the image leave the card's flow, so no line can hold them.
            $context['price_beside_button']     = ! empty( $attributes['priceBesideButton'] ) && ! ( isset( $attributes['actionsOverImage'] ) && is_array( $attributes['actionsOverImage'] ) && AttributeSanitizer::is_any_breakpoint_enabled( $attributes['actionsOverImage'] ) );
            $context['meta_style']              = isset( $attributes['productMetaStyle'] ) && 'table' === $attributes['productMetaStyle'] ? 'table' : 'inline';
            $context['show_stock']              = isset( $attributes['showStockLabel'] ) && is_array( $attributes['showStockLabel'] ) && AttributeSanitizer::is_any_breakpoint_enabled( $attributes['showStockLabel'] );
            $context['badge_content']           = isset( $attributes['saleBadgeContent'] ) && in_array( $attributes['saleBadgeContent'], array( 'text', 'percentage', 'both' ), true ) ? $attributes['saleBadgeContent'] : 'text';
            $context['badge_text']              = isset( $attributes['saleBadgeText'] ) && is_string( $attributes['saleBadgeText'] ) ? $attributes['saleBadgeText'] : '';
            $context['show_out_of_stock_badge'] = ! isset( $attributes['showOutOfStockBadge'] ) || ! is_array( $attributes['showOutOfStockBadge'] ) || AttributeSanitizer::is_any_breakpoint_enabled( $attributes['showOutOfStockBadge'] );
            $context['out_of_stock_text']       = isset( $attributes['outOfStockBadgeText'] ) && is_string( $attributes['outOfStockBadgeText'] ) ? $attributes['outOfStockBadgeText'] : '';
            $context['sale_position']           = isset( $attributes['saleBadgePosition'] ) && in_array( $attributes['saleBadgePosition'], ProductBadges::POSITIONS, true ) ? $attributes['saleBadgePosition'] : 'top-left';
            $context['out_of_stock_position']   = isset( $attributes['outOfStockBadgePosition'] ) && in_array( $attributes['outOfStockBadgePosition'], ProductBadges::POSITIONS, true ) ? $attributes['outOfStockBadgePosition'] : 'top-left';
            $context['badges']                  = ProductBadges::parse( $attributes );
            foreach ( array(
                'sku'        => array( 'showProductSku', 'skuLabel' ),
                'brand'      => array( 'showProductBrand', 'brandLabel' ),
                'weight'     => array( 'showProductWeight', 'weightLabel' ),
                'dimensions' => array( 'showProductDimensions', 'dimensionsLabel' ),
            ) as $key => list( $toggle, $label ) ) {
                $context[ 'show_' . $key ]   = isset( $attributes[ $toggle ] ) && is_array( $attributes[ $toggle ] ) && AttributeSanitizer::is_any_breakpoint_enabled( $attributes[ $toggle ] );
                $context[ $key . '_label' ] = isset( $attributes[ $label ] ) && is_string( $attributes[ $label ] ) ? $attributes[ $label ] : '';
            }
            $context['show_custom_field']       = isset( $attributes['showCustomField'] ) && is_array( $attributes['showCustomField'] ) && AttributeSanitizer::is_any_breakpoint_enabled( $attributes['showCustomField'] );
            $context['custom_field_key']        = isset( $attributes['customFieldKey'] ) && is_string( $attributes['customFieldKey'] ) ? $attributes['customFieldKey'] : '';
            $context['custom_field_label']      = isset( $attributes['customFieldLabel'] ) && is_string( $attributes['customFieldLabel'] ) ? $attributes['customFieldLabel'] : '';
            // Entrance and tilt classes for the shared front-end animation script.
            $context['card_classes']            = AnimationContext::card_classes( AnimationContext::build( $attributes ) );
            $context['card_colors']             = ! empty( $attributes['cardColors'] );
            $context['show_variations']         = isset( $attributes['showVariations'] ) && is_array( $attributes['showVariations'] ) && AttributeSanitizer::is_any_breakpoint_enabled( $attributes['showVariations'] );
            $context['show_countdown']          = isset( $attributes['showSaleCountdown'] ) && is_array( $attributes['showSaleCountdown'] ) && AttributeSanitizer::is_any_breakpoint_enabled( $attributes['showSaleCountdown'] );
            $context['countdown_style']         = isset( $attributes['saleCountdownStyle'] ) && 'boxed' === $attributes['saleCountdownStyle'] ? 'boxed' : 'inline';
            $context['show_buy_now']            = isset( $attributes['showBuyNow'] ) && is_array( $attributes['showBuyNow'] ) && AttributeSanitizer::is_any_breakpoint_enabled( $attributes['showBuyNow'] );
            $context['buy_now_text']            = isset( $attributes['buyNowText'] ) && is_string( $attributes['buyNowText'] ) ? $attributes['buyNowText'] : '';
            $context['show_quick_view']         = isset( $attributes['showQuickView'] ) && is_array( $attributes['showQuickView'] ) && AttributeSanitizer::is_any_breakpoint_enabled( $attributes['showQuickView'] );
            $context['quick_view_text']         = isset( $attributes['quickViewText'] ) && is_string( $attributes['quickViewText'] ) ? $attributes['quickViewText'] : '';
            $context['quick_view_style']        = isset( $attributes['quickViewStyle'] ) && 'icon' === $attributes['quickViewStyle'] ? 'icon' : 'text';
            $context['image_on_every_device']   = ! isset( $attributes['showProductImage'] ) || ! is_array( $attributes['showProductImage'] ) || ! in_array( false, $attributes['showProductImage'], true );
            $context['show_quantity']           = isset( $attributes['showQuantity'] ) && is_array( $attributes['showQuantity'] ) && AttributeSanitizer::is_any_breakpoint_enabled( $attributes['showQuantity'] );
            $context['show_share']              = isset( $attributes['showShareButton'] ) && is_array( $attributes['showShareButton'] ) && AttributeSanitizer::is_any_breakpoint_enabled( $attributes['showShareButton'] );
            $context['share_text']              = isset( $attributes['shareButtonText'] ) && is_string( $attributes['shareButtonText'] ) ? $attributes['shareButtonText'] : '';
            $context['share_networks']          = isset( $attributes['shareNetworks'] ) && is_array( $attributes['shareNetworks'] ) ? array_values( array_filter( $attributes['shareNetworks'], 'is_string' ) ) : array();
            $context['show_categories']         = isset( $attributes['showCategoryLabel'] ) && is_array( $attributes['showCategoryLabel'] ) && AttributeSanitizer::is_any_breakpoint_enabled( $attributes['showCategoryLabel'] );
            $context['show_tags']               = isset( $attributes['showTagLabel'] ) && is_array( $attributes['showTagLabel'] ) && AttributeSanitizer::is_any_breakpoint_enabled( $attributes['showTagLabel'] );
            $context['category_max']            = self::desktop_number( $attributes['categoryLabelMax'] ?? null, 2 );
            $context['tag_max']                 = self::desktop_number( $attributes['tagLabelMax'] ?? null, 2 );
            $context['term_links']              = false !== ( $attributes['termLabelLink'] ?? true );
            $context['image_size']              = self::image_size( $attributes['productImageSize'] ?? '' );
            $context['placeholder_id']          = isset( $attributes['productPlaceholderId'] ) && is_numeric( $attributes['productPlaceholderId'] ) ? max( 0, (int) $attributes['productPlaceholderId'] ) : 0;
            $context['image_lightbox']          = ! empty( $attributes['imageLightbox'] );
            $context['video_key']               = isset( $attributes['productVideoKey'] ) && is_string( $attributes['productVideoKey'] ) ? trim( $attributes['productVideoKey'] ) : '';
            $context['hover_image']             = isset( $attributes['imageHoverEffect'] ) && in_array( $attributes['imageHoverEffect'], ProductCardBuilder::HOVER_EFFECTS, true ) ? $attributes['imageHoverEffect'] : 'none';
            $context['element_order']           = ProductCardBuilder::element_order( $attributes['cardElementOrder'] ?? null );
            $context['name_tag']                = isset( $attributes['productNameTag'] ) && is_string( $attributes['productNameTag'] ) ? $attributes['productNameTag'] : 'h3';
            $context['name_limit_type']         = isset( $attributes['productNameLimitType'] ) && in_array( $attributes['productNameLimitType'], array( 'none', 'lines', 'words', 'characters' ), true ) ? $attributes['productNameLimitType'] : 'lines';
            $context['name_limit']              = 'none' === $context['name_limit_type'] ? 2 : self::limit_for( $attributes['productNameLimit'] ?? null, $context['name_limit_type'], 2 );
            $context['show_description']        = isset( $attributes['showProductDescription'] ) && is_array( $attributes['showProductDescription'] ) && AttributeSanitizer::is_any_breakpoint_enabled( $attributes['showProductDescription'] );
            $context['description_source']      = 'full' === ( $attributes['productDescriptionSource'] ?? 'short' ) ? 'full' : 'short';
            $context['description_limit_type']  = isset( $attributes['productDescriptionLimitType'] ) && in_array( $attributes['productDescriptionLimitType'], array( 'words', 'characters', 'lines' ), true ) ? $attributes['productDescriptionLimitType'] : 'words';
            $context['description_limit']       = self::description_limit( $attributes, $context['description_limit_type'] );
            $context['show_read_more']          = ! empty( $attributes['showReadMore'] );
            $context['read_more_text']          = isset( $attributes['readMoreText'] ) && is_string( $attributes['readMoreText'] ) ? $attributes['readMoreText'] : '';
            $context['show_stock_bar']          = isset( $attributes['showStockBar'] ) && is_array( $attributes['showStockBar'] ) && AttributeSanitizer::is_any_breakpoint_enabled( $attributes['showStockBar'] );
            return $context;
        }

        /**
         * Compiles the context the shared carousel builders read.
         *
         * A missing attribute means its default, because Gutenberg leaves
         * defaults out of the block comment. The mode, effect, direction and
         * thumbnail strip follow Post Carousel's rules for a card layout,
         * so a combination the carousel cannot run falls back the same way
         * in both blocks.
         *
         * @since 1.2.4
         *
         * @param array $attributes  Block attributes.
         * @param int   $slide_count Number of products printed.
         * @return array<string, mixed> Rendering context.
         */
        public static function build_render_context( array $attributes, int $slide_count = 0 ): array {
            // Phones swipe and use the bullets, so arrows are off there by default, as in Post Carousel.
            $show_navigation = isset( $attributes['showNavigation'] ) && is_array( $attributes['showNavigation'] ) ? $attributes['showNavigation'] : array(
                'Desktop' => true,
                'Tablet'  => true,
                'Mobile'  => false,
            );
            $show_pagination = isset( $attributes['showPagination'] ) && is_array( $attributes['showPagination'] ) ? $attributes['showPagination'] : array(
                'Desktop' => true,
                'Tablet'  => true,
                'Mobile'  => true,
            );
            $show_pagination = self::keep_a_way_to_move( $show_navigation, $show_pagination );
            $any_navigation  = AttributeSanitizer::is_any_breakpoint_enabled( $show_navigation );
            $raw_mode        = isset( $attributes['carouselMode'] ) ? sanitize_key( (string) $attributes['carouselMode'] ) : 'carousel';
            $carousel_mode   = in_array( $raw_mode, array( 'carousel', 'marquee', 'mobile-only' ), true ) ? $raw_mode : 'carousel';
            // A carousel that moves on its own needs a way to pause it (WCAG 2.2.2); the button is on by default.
            $show_play_pause = ( 'marquee' === $carousel_mode || ! empty( $attributes['autoplay'] ) )
                && ( ! isset( $attributes['showPlayPause'] ) || ! empty( $attributes['showPlayPause'] ) );

            $animation = AnimationContext::build( $attributes );

            return array_merge( $animation, array(
                'block_id'                 => isset( $attributes['blockId'] ) ? sanitize_html_class( (string) $attributes['blockId'] ) : '',
                'global_id'                => isset( $attributes['globalID'] ) ? sanitize_html_class( (string) $attributes['globalID'] ) : '',
                'global_class'             => AttributeSanitizer::sanitize_global_classes( $attributes['globalClass'] ?? '' ),
                // The preset the look started from; a missing or empty slug is the default preset.
                'preset_style'             => isset( $attributes['presetStyle'] ) && '' !== sanitize_html_class( (string) $attributes['presetStyle'] ) ? sanitize_html_class( (string) $attributes['presetStyle'] ) : self::DEFAULT_PRESET,
                'carousel_mode'            => $carousel_mode,
                'carousel_effect'          => CarouselEffect::resolve_effect( $attributes ),
                'carousel_direction'       => CarouselEffect::resolve_direction( $attributes ),
                'marquee_speed'            => isset( $attributes['marqueeSpeed'] ) ? max( 500, min( 30000, intval( $attributes['marqueeSpeed'] ) ) ) : 6000,
                'marquee_pause_on_hover'   => ! isset( $attributes['marqueePauseOnHover'] ) || ! empty( $attributes['marqueePauseOnHover'] ),
                'show_thumb_strip'         => CarouselEffect::shows_thumb_strip( $attributes ),
                // Small thumbnails, or as many equal thumbnails as fill the width; anything else is small.
                'thumb_strip_size'         => isset( $attributes['thumbStripSize'] ) && 'fill' === $attributes['thumbStripSize'] ? 'fill' : 'small',
                'slide_count'              => $slide_count,
                'enable_spotlight'         => false,
                'show_play_pause'          => $show_play_pause,
                'any_navigation_enabled'   => $any_navigation,
                'any_pagination_enabled'   => AttributeSanitizer::is_any_breakpoint_enabled( $show_pagination ),
                'pagination_position_type' => isset( $attributes['paginationPositionType'] ) && 'inside' === $attributes['paginationPositionType'] ? 'inside' : 'outside',
                'navigation_enabled_data'  => array(
                    'Mobile'  => ! empty( $show_navigation['Mobile'] ),
                    'Tablet'  => ! empty( $show_navigation['Tablet'] ),
                    'Desktop' => ! empty( $show_navigation['Desktop'] ),
                ),
                'pagination_enabled_data'  => array(
                    'Mobile'  => ! empty( $show_pagination['Mobile'] ),
                    'Tablet'  => ! empty( $show_pagination['Tablet'] ),
                    'Desktop' => ! empty( $show_pagination['Desktop'] ),
                ),
                'navigation'               => array(
                    'enabled'          => $any_navigation,
                    'position_type'    => isset( $attributes['navigationArrowPositionType'] ) ? sanitize_html_class( (string) $attributes['navigationArrowPositionType'] ) : 'outside',
                    'arrow_position'   => isset( $attributes['navigationArrowPosition'] ) ? sanitize_html_class( (string) $attributes['navigationArrowPosition'] ) : 'center',
                    'visibility'       => 'hover' === ( $attributes['navigationArrowVisibility'] ?? '' ) ? 'hover' : 'always',
                    'prev_label'       => self::arrow_labels()['prev'],
                    'next_label'       => self::arrow_labels()['next'],
                    'use_custom_icons' => ! empty( $attributes['navigationArrowsIconSwitcher'] ),
                    'left'             => self::arrow_config( $attributes, 'Left', __( 'Left Arrow', 'gslider-blocks' ) ),
                    'right'            => self::arrow_config( $attributes, 'Right', __( 'Right Arrow', 'gslider-blocks' ) ),
                ),
            ) );
        }

        /**
         * Thumbnail strip under the carousel, one thumbnail per product.
         *
         * Each thumbnail is the product's gallery thumbnail (or WooCommerce's
         * placeholder), decorative, with the product name as its label.
         *
         * @since 1.2.4
         *
         * @param \WC_Product[] $products Products in slide order.
         * @return string Strip HTML.
         */
        private static function render_thumb_strip( array $products ): string {
            $items = array();
            foreach ( array_values( $products ) as $index => $product ) {
                $items[ $index ] = array(
                    'image' => (string) $product->get_image(
                        'woocommerce_gallery_thumbnail',
                        array(
                            'alt'     => '',
                            'loading' => 'lazy',
                        )
                    ),
                    'label' => trim( wp_strip_all_tags( (string) $product->get_name() ) ),
                );
            }

            return ThumbStripBuilder::render( $items, 'gslider-post-thumbs gslider-product-thumbs swiper', __( 'Product thumbnails', 'gslider-blocks' ) );
        }

        /**
         * Number of cards in the carousel's first view: the most columns it
         * shows on any device, peek included, rounded up. With the block
         * above the fold, their images load at once with a high priority.
         *
         * @since 1.2.4
         *
         * @param array $attributes Block attributes.
         * @return int Cards.
         */
        public static function first_view_count( array $attributes ): int {
            $columns = self::swiper_attributes( $attributes )['carouselPerColumn'] ?? array();
            $most    = 1.0;
            foreach ( array(
                'Desktop' => 3,
                'Tablet'  => 2,
                'Mobile'  => 1,
            ) as $device => $fallback ) {
                $count = is_array( $columns ) && isset( $columns[ $device ] ) && is_numeric( $columns[ $device ] ) ? (float) $columns[ $device ] : (float) $fallback;
                $most  = max( $most, $count );
            }
            return (int) ceil( $most );
        }

        /**
         * Handles of the optional feature scripts a block needs: one per
         * feature that is on.
         *
         * @since 1.2.4
         *
         * @param array                 $attributes Block attributes.
         * @param array<string, string> $features   Feature attribute => script handle.
         * @return string[] Script handles.
         */
        public static function feature_script_handles( array $attributes, array $features ): array {
            $handles = array();
            foreach ( $features as $attribute => $handle ) {
                if ( ! empty( $attributes[ $attribute ] ) && is_string( $handle ) && '' !== $handle ) {
                    $handles[] = $handle;
                }
            }
            return array_values( array_unique( $handles ) );
        }

        /**
         * The attributes the Swiper settings are built from, with peek applied.
         *
         * Peek adds a quarter of a column on the devices where it is on, so
         * part of the next product shows. By default it is on for phones
         * only; a block without the attribute takes that default.
         *
         * The speed is a shared carousel attribute (800ms by default). The
         * Product Carousel declares its own default, 500ms, so a block
         * without it gets that here.
         *
         * @since 1.2.4
         *
         * @param array $attributes Block attributes.
         * @return array Attributes for SwiperSettingsBuilder.
         */
        public static function swiper_attributes( array $attributes ): array {
            if ( ! isset( $attributes['speed'] ) || ! is_array( $attributes['speed'] ) ) {
                $attributes['speed'] = array(
                    'Desktop' => 500,
                    'Tablet'  => 500,
                    'Mobile'  => 500,
                );
            }

            $peek = isset( $attributes['peekNextProduct'] ) && is_array( $attributes['peekNextProduct'] ) ? $attributes['peekNextProduct'] : array( 'Mobile' => true );
            if ( empty( array_filter( $peek ) ) ) {
                return $attributes;
            }

            $columns = isset( $attributes['carouselPerColumn'] ) && is_array( $attributes['carouselPerColumn'] ) ? $attributes['carouselPerColumn'] : array();
            $default = array(
                'Desktop' => 3,
                'Tablet'  => 2,
                'Mobile'  => 1,
            );
            foreach ( $default as $device => $fallback ) {
                $count = isset( $columns[ $device ] ) && is_numeric( $columns[ $device ] ) ? max( 1.0, (float) $columns[ $device ] ) : (float) $fallback;
                if ( ! empty( $peek[ $device ] ) ) {
                    $count += self::PEEK;
                }
                $columns[ $device ] = $count;
            }
            $attributes['carouselPerColumn'] = $columns;

            return $attributes;
        }

        /**
         * Custom icon settings of one arrow, as NavigationBuilder reads them.
         *
         * @since 1.2.4
         *
         * @param array  $attributes  Block attributes.
         * @param string $side        `Left` or `Right`.
         * @param string $default_alt Alt text when none is set.
         * @return array<string, string> Arrow settings.
         */
        private static function arrow_config( array $attributes, string $side, string $default_alt ): array {
            $prefix = 'navigationArrowsIcon' . $side;

            return array(
                'align'     => isset( $attributes[ $prefix . 'Align' ] ) ? sanitize_text_field( (string) $attributes[ $prefix . 'Align' ] ) : 'icon',
                'html'      => IconMarkup::resolve( $attributes, $prefix, 'arrow-' . strtolower( $side ) ),
                'image_url' => isset( $attributes[ $prefix . 'ImageUrl' ] ) ? esc_url_raw( (string) $attributes[ $prefix . 'ImageUrl' ] ) : '',
                'image_alt' => isset( $attributes[ $prefix . 'ImageAlt' ] ) ? sanitize_text_field( (string) $attributes[ $prefix . 'ImageAlt' ] ) : $default_alt,
            );
        }

        /**
         * Keeps the page out of page caches, as WooCommerce does for the cart:
         * cross-sells read from the cart belong to one visitor only.
         *
         * @since 1.2.4
         *
         * @return void
         */
        private static function keep_out_of_page_cache(): void {
            if ( class_exists( '\WC_Cache_Helper' ) ) {
                \WC_Cache_Helper::set_nocache_constants();
            }
            if ( function_exists( 'nocache_headers' ) && ! headers_sent() ) {
                nocache_headers();
            }
        }

        /**
         * ID of the post the block shows on: the block's `postId` context,
         * which WordPress sets from the current post, including in a single
         * product template; on a single product page without it, the
         * queried product.
         *
         * @since 1.2.4
         *
         * @param \WP_Block|null $block Block instance.
         * @return int Post ID, or 0 when unknown.
         */
        private static function current_post_id( $block ): int {
            if ( $block instanceof \WP_Block && ! empty( $block->context['postId'] ) ) {
                return (int) $block->context['postId'];
            }

            return function_exists( 'is_singular' ) && is_singular( 'product' ) ? (int) get_queried_object_id() : 0;
        }

        /**
         * What prints when no product matches: nothing, or the block's message.
         *
         * @since 1.2.4
         *
         * @param array $attributes Block attributes.
         * @param array $context    Rendering context.
         * @return string Message HTML, or an empty string.
         */
        private static function render_empty( array $attributes, array $context ): string {
            $message = isset( $attributes['noProductsMessage'] ) && is_string( $attributes['noProductsMessage'] ) ? trim( wp_strip_all_tags( $attributes['noProductsMessage'] ) ) : '';
            if ( '' === $message ) {
                return '';
            }

            $attributes_html = WrapperBuilder::attributes(
                array_merge( array( self::WRAPPER_CLASS, $context['block_id'], 'is-empty', 'woocommerce', $context['global_class'] ), self::visibility_classes( $attributes ) ),
                array(),
                $context['global_id']
            );

            return '<div ' . $attributes_html . '><p class="gslider-product-carousel-empty">' . esc_html( $message ) . '</p></div>' . "\n";
        }
    }
}
