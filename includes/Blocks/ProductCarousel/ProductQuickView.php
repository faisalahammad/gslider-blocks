<?php
/**
 * Product Carousel quick view: the read-only route that returns a product's
 * quick view, loaded when a visitor opens it.
 *
 * @package GSlider
 * @since 1.2.4
 */

namespace GSlider\Blocks\ProductCarousel;

use GSlider\Interfaces\Registrable;
use GSlider\Traits\SingletonTrait;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( '\GSlider\Blocks\ProductCarousel\ProductQuickView', false ) ) {

    /**
     * Registers `GET gslider/v1/product-quick-view/<id>` and builds its HTML:
     * the gallery, name, rating, price, short description and what buys the
     * product (the same chooser, quantity field and button as the card).
     *
     * It returns only what the shop page shows anyone: published, visible
     * products without a password. Nothing about the visitor is read or sent.
     */
    final class ProductQuickView implements Registrable {

        use SingletonTrait;

        /** REST namespace. */
        public const ROUTE_NAMESPACE = 'gslider/v1';

        /** REST route base. */
        public const ROUTE_BASE = 'product-quick-view';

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
         * Registers `GET gslider/v1/product-quick-view/<id>` when WooCommerce runs.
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
                self::ROUTE_NAMESPACE,
                '/' . self::ROUTE_BASE . '/(?P<id>\d+)',
                array(
                    'methods'             => 'GET',
                    'callback'            => array( $this, 'get_item' ),
                    // The route shows only what the shop page shows anyone; get_item() checks the product.
                    'permission_callback' => '__return_true',
                    'args'                => array(
                        'id' => array(
                            'type'              => 'integer',
                            'minimum'           => 1,
                            'required'          => true,
                            'sanitize_callback' => 'absint',
                        ),
                    ),
                )
            );
        }

        /**
         * Returns a product's quick view HTML, or a 404 for a product a visitor
         * may not see.
         *
         * @since 1.2.4
         *
         * @param \WP_REST_Request $request Request.
         * @return \WP_REST_Response|\WP_Error
         */
        public function get_item( $request ) {
            $product = function_exists( 'wc_get_product' ) ? wc_get_product( (int) $request->get_param( 'id' ) ) : false;
            if ( ! $product instanceof \WC_Product || ! self::can_show( $product ) ) {
                return new \WP_Error( 'gslider_quick_view_not_found', __( 'This product is not available.', 'gslider-blocks' ), array( 'status' => 404 ) );
            }
            return rest_ensure_response( array( 'html' => self::render( $product ) ) );
        }

        /**
         * Whether anyone may see the product: published, shown in the catalog,
         * not a variation and without a password.
         *
         * @since 1.2.4
         *
         * @param \WC_Product $product Product.
         * @return bool
         */
        public static function can_show( \WC_Product $product ): bool {
            return 'publish' === $product->get_status()
                && ! $product->is_type( 'variation' )
                && $product->is_visible()
                && ! post_password_required( $product->get_id() );
        }

        /**
         * The quick view: the gallery beside the name, rating, price, short
         * description, what buys the product and a link to its page.
         *
         * @since 1.2.4
         *
         * @param \WC_Product $product Product.
         * @return string HTML.
         */
        public static function render( \WC_Product $product ): string {
            return ProductCardBuilder::with_product(
                $product,
                static function ( \WP_Post $post ) use ( $product ) {
                    $name = trim( wp_strip_all_tags( get_the_title( $post ) ) );
                    $link = (string) $product->get_permalink();

                    $html  = '<div class="gslider-product-carousel-quick-view-product">';
                    $html .= self::gallery( $product, $name );
                    $html .= '<div class="gslider-product-carousel-quick-view-details">';
                    $html .= '<h2 class="gslider-product-carousel-quick-view-name">' . esc_html( $name ) . '</h2>';

                    $rating = function_exists( 'wc_get_rating_html' ) && wc_review_ratings_enabled() ? (string) wc_get_rating_html( (float) $product->get_average_rating(), (int) $product->get_rating_count() ) : '';
                    if ( '' !== $rating ) {
                        $html .= '<div class="gslider-product-carousel-rating">' . $rating . '</div>'; // WooCommerce's filtered rating HTML.
                    }
                    $price = (string) $product->get_price_html();
                    if ( '' !== $price ) {
                        $html .= '<div class="gslider-product-carousel-price"><span class="price">' . $price . '</span></div>'; // Filtered WooCommerce price HTML.
                    }
                    $description = (string) apply_filters( 'woocommerce_short_description', $product->get_short_description() );
                    if ( '' !== trim( $description ) ) {
                        $html .= '<div class="gslider-product-carousel-quick-view-description">' . wp_kses_post( $description ) . '</div>';
                    }

                    $buy = ProductCardBuilder::purchase_html(
                        $product,
                        $name,
                        array(
                            'show_variations' => true,
                            'show_quantity'   => true,
                        ),
                        'woocommerce_single'
                    );
                    if ( '' !== $buy ) {
                        $html .= '<div class="gslider-product-carousel-actions">' . $buy . '</div>'; // WooCommerce's filtered loop button and escaped fields.
                    }
                    $html .= '<a class="gslider-product-carousel-quick-view-link" href="' . esc_url( $link ) . '">' . esc_html__( 'View full details', 'gslider-blocks' ) . '</a>';
                    $html .= '</div></div>';

                    return $html;
                }
            );
        }

        /**
         * The main image and, with more than one image, a row of thumbnail
         * buttons that show each image in its place.
         *
         * @param \WC_Product $product Product.
         * @param string      $name    Plain product name.
         * @return string HTML.
         */
        private static function gallery( \WC_Product $product, string $name ): string {
            $ids = array_values(
                array_unique(
                    array_filter(
                        array_map( 'intval', array_merge( array( $product->get_image_id() ), (array) $product->get_gallery_image_ids() ) )
                    )
                )
            );

            $main_attr = array(
                'class'   => 'gslider-product-carousel-quick-view-image',
                'loading' => 'eager',
            );
            $main      = $ids ? (string) wp_get_attachment_image( $ids[0], 'woocommerce_single', false, $main_attr ) : '';
            if ( '' === $main ) {
                $main = (string) $product->get_image( 'woocommerce_single', $main_attr );
            }

            $html = '<div class="gslider-product-carousel-quick-view-gallery">' . $main; // Core and WooCommerce image HTML.
            if ( count( $ids ) > 1 ) {
                $html .= '<div class="gslider-product-carousel-quick-view-thumbs">';
                foreach ( $ids as $index => $id ) {
                    $src = (string) wp_get_attachment_image_url( $id, 'woocommerce_single' );
                    if ( '' === $src ) {
                        continue;
                    }
                    $srcset = function_exists( 'wp_get_attachment_image_srcset' ) ? (string) wp_get_attachment_image_srcset( $id, 'woocommerce_single' ) : '';
                    $html  .= '<button type="button" class="gslider-product-carousel-quick-view-thumb" aria-pressed="' . ( 0 === $index ? 'true' : 'false' ) . '"'
                        . ' data-src="' . esc_url( $src ) . '"' . ( '' !== $srcset ? ' data-srcset="' . esc_attr( $srcset ) . '"' : '' )
                        /* translators: 1: image number, 2: number of images, 3: product name. */
                        . ' aria-label="' . esc_attr( sprintf( __( 'Image %1$d of %2$d: %3$s', 'gslider-blocks' ), $index + 1, count( $ids ), $name ) ) . '">'
                        . wp_get_attachment_image( $id, 'woocommerce_gallery_thumbnail', false, array( 'alt' => '' ) ) // Core image HTML.
                        . '</button>';
                }
                $html .= '</div>';
            }
            return $html . '</div>';
        }
    }
}
