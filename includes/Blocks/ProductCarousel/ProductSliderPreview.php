<?php
/**
 * The slider of the Product Carousel editor preview.
 *
 * @package GSlider
 * @since 1.2.4
 */

namespace GSlider\Blocks\ProductCarousel;

use GSlider\Carousel\WrapperBuilder;
use GSlider\Interfaces\Registrable;
use GSlider\Traits\SingletonTrait;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( '\GSlider\Blocks\ProductCarousel\ProductSliderPreview', false ) ) {

    /**
     * `POST gslider/v1/product-carousel-slider`: the editor sends the block's
     * attributes and the number of cards it shows, and gets back the slider
     * the page builds around the cards: the Swiper settings, the wrapper
     * classes, the arrows, the pagination and the play/pause button, from
     * ProductCarouselRenderer::slider_parts(). So the editor preview moves as
     * the page does, without a second copy of the settings in JavaScript.
     */
    final class ProductSliderPreview implements Registrable {

        use SingletonTrait;

        /** REST route base. */
        public const ROUTE_BASE = 'product-carousel-slider';

        /**
         * Registers the route.
         *
         * @since 1.2.4
         *
         * @return void
         */
        public function register(): void {
            add_action( 'rest_api_init', array( $this, 'register_routes' ) );
        }

        /**
         * Registers `POST gslider/v1/product-carousel-slider` when WooCommerce runs.
         *
         * @since 1.2.4
         *
         * @return void
         */
        public function register_routes(): void {
            if ( ! function_exists( 'wc_get_product' ) ) {
                return;
            }
            register_rest_route(
                ProductQuickView::ROUTE_NAMESPACE,
                '/' . self::ROUTE_BASE,
                array(
                    'methods'             => 'POST',
                    'callback'            => array( $this, 'get_slider' ),
                    // Only the block editor asks for it.
                    'permission_callback' => array( $this, 'can_edit' ),
                    'args'                => array(
                        'attributes' => array(
                            'type'     => 'object',
                            'required' => true,
                        ),
                        'count'      => array(
                            'type'    => 'integer',
                            'minimum' => 0,
                            'maximum' => \GSlider\Query\ProductQueryBuilder::MAX_PRODUCTS,
                            'default' => 0,
                        ),
                    ),
                )
            );
        }

        /**
         * Whether the user may edit posts, as anyone who sees the block editor.
         *
         * @since 1.2.4
         *
         * @return bool
         */
        public function can_edit(): bool {
            return current_user_can( 'edit_posts' );
        }

        /**
         * The slider for the attributes and the number of cards given.
         *
         * @since 1.2.4
         *
         * @param \WP_REST_Request $request Request.
         * @return \WP_REST_Response
         */
        public function get_slider( $request ) {
            $attributes = $request->get_param( 'attributes' );
            $attributes = is_array( $attributes ) ? $attributes : array();
            $count      = max( 0, min( \GSlider\Query\ProductQueryBuilder::MAX_PRODUCTS, (int) $request->get_param( 'count' ) ) );

            $context = ProductCarouselRenderer::build_render_context( $attributes, $count );
            // The editor shows no thumbnail strip.
            $context['show_thumb_strip'] = false;
            $parts                       = ProductCarouselRenderer::slider_parts( $attributes, $context );

            return new \WP_REST_Response(
                array(
                    'settings'          => $parts['settings'],
                    'classes'           => array_values( array_unique( array_filter( WrapperBuilder::classes( $context, '' ) ) ) ),
                    'regionLabel'       => ProductCarouselRenderer::region_label( $attributes ),
                    'navInside'         => $parts['nav_inside'],
                    'navOutside'        => $parts['nav_outside'],
                    'paginationInside'  => $parts['pagination_inside'],
                    'paginationOutside' => $parts['pagination_outside'],
                    'playPause'         => $parts['play_pause'],
                ),
                200
            );
        }
    }
}
