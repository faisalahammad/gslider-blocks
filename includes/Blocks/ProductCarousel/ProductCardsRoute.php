<?php
/**
 * Product Carousel cards route: the block's own cards for products the
 * visitor's browser names, for the sources it fills in after the page loads
 * (recently viewed products and the products in the cart).
 *
 * @package GSlider
 * @since 1.2.4
 */

namespace GSlider\Blocks\ProductCarousel;

use GSlider\Interfaces\Registrable;
use GSlider\Query\ProductQueryBuilder;
use GSlider\Traits\SingletonTrait;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( '\GSlider\Blocks\ProductCarousel\ProductCardsRoute', false ) ) {

    /**
     * `POST gslider/v1/product-cards`: the page carries the block's card
     * settings, signed, and the browser sends them back with product IDs.
     * The route answers with the same cards as the server renders, only for
     * products anyone may see. It reads nothing about the visitor; the IDs
     * come from the browser.
     */
    final class ProductCardsRoute implements Registrable {

        use SingletonTrait;

        /** REST route base. */
        public const ROUTE_BASE = 'product-cards';

        /** Most IDs read from one request. */
        public const MAX_IDS = 30;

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
         * Registers `POST gslider/v1/product-cards` when WooCommerce runs.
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
                    'callback'            => array( $this, 'get_cards' ),
                    // Only products anyone may see, with settings the server signed; get_cards() checks both.
                    'permission_callback' => '__return_true',
                    'args'                => array(
                        'settings'  => array(
                            'type'     => 'string',
                            'required' => true,
                        ),
                        'signature' => array(
                            'type'     => 'string',
                            'required' => true,
                        ),
                        'ids'       => array(
                            'type'     => 'array',
                            'required' => true,
                            'items'    => array( 'type' => 'integer' ),
                        ),
                    ),
                )
            );
        }

        /**
         * The block's card settings for the page, and their signature.
         *
         * @since 1.2.4
         *
         * @param array  $card_context Card options from ProductCarouselRenderer::build_card_context(), before the badges load.
         * @param string $card_source  `gslider` or `theme`.
         * @param int    $limit        Most products to show.
         * @param bool   $hide_out_of_stock Whether sold-out products are left out.
         * @param string $sale_filter  `all`, `on_sale` or `not_on_sale`.
         * @param array  $exclude      Excluded `products`, `categories` and `tags` (IDs).
         * @return array{settings: string, signature: string}
         */
        public static function sign( array $card_context, string $card_source, int $limit, bool $hide_out_of_stock = false, string $sale_filter = 'all', array $exclude = array() ): array {
            $data = array(
                'context'           => $card_context,
                'card'              => 'theme' === $card_source ? 'theme' : 'gslider',
                'limit'             => max( 1, min( ProductQueryBuilder::MAX_PRODUCTS, $limit ) ),
                'hide_out_of_stock' => $hide_out_of_stock,
            );
            // Only when set, so the settings of every other block stay as they were.
            if ( in_array( $sale_filter, array( 'on_sale', 'not_on_sale' ), true ) ) {
                $data['sale_filter'] = $sale_filter;
            }
            // Exclusions likewise only when set: an excluded product never shows, here either.
            $exclude = array_filter(
                array(
                    'products'   => array_values( array_filter( array_map( 'intval', (array) ( $exclude['products'] ?? array() ) ) ) ),
                    'categories' => array_values( array_filter( array_map( 'intval', (array) ( $exclude['categories'] ?? array() ) ) ) ),
                    'tags'       => array_values( array_filter( array_map( 'intval', (array) ( $exclude['tags'] ?? array() ) ) ) ),
                )
            );
            if ( $exclude ) {
                $data['exclude'] = $exclude;
            }
            $settings = (string) wp_json_encode( $data );
            return array(
                'settings'  => $settings,
                'signature' => wp_hash( $settings, 'nonce' ),
            );
        }

        /**
         * The cards of the remembered products, in the order given.
         *
         * @since 1.2.4
         *
         * @param \WP_REST_Request $request Request.
         * @return \WP_REST_Response|\WP_Error
         */
        public function get_cards( $request ) {
            $settings  = (string) $request->get_param( 'settings' );
            $signature = (string) $request->get_param( 'signature' );
            if ( '' === $settings || ! hash_equals( wp_hash( $settings, 'nonce' ), $signature ) ) {
                return new \WP_Error( 'gslider_cards_invalid', __( 'These settings were not made by this site.', 'gslider-blocks' ), array( 'status' => 400 ) );
            }
            $data = json_decode( $settings, true );
            if ( ! is_array( $data ) || ! is_array( $data['context'] ?? null ) ) {
                return new \WP_Error( 'gslider_cards_invalid', __( 'These settings were not made by this site.', 'gslider-blocks' ), array( 'status' => 400 ) );
            }

            $context           = $data['context'];
            $context['badges'] = ProductBadges::load( (array) ( $context['badges'] ?? array() ) );
            $limit = max( 1, min( ProductQueryBuilder::MAX_PRODUCTS, (int) ( $data['limit'] ?? 6 ) ) );
            $theme = 'theme' === ( $data['card'] ?? '' );

            $on_sale = in_array( $data['sale_filter'] ?? '', array( 'on_sale', 'not_on_sale' ), true ) ? array_map( 'intval', wc_get_product_ids_on_sale() ) : null;

            $html  = '';
            $count = 0;
            $shown = array();
            foreach ( self::read_ids( $request->get_param( 'ids' ) ) as $id ) {
                if ( $count >= $limit ) {
                    break;
                }
                $product = wc_get_product( $id );
                // A variation in the cart shows as its product, once.
                if ( $product instanceof \WC_Product && $product->is_type( 'variation' ) ) {
                    $product = wc_get_product( $product->get_parent_id() );
                }
                if ( ! $product instanceof \WC_Product || in_array( $product->get_id(), $shown, true ) || ! ProductQuickView::can_show( $product ) ) {
                    continue;
                }
                $shown[] = $product->get_id();
                if ( ! empty( $data['hide_out_of_stock'] ) && ! $product->is_in_stock() ) {
                    continue;
                }
                if ( self::is_excluded( $product, (array) ( $data['exclude'] ?? array() ) ) ) {
                    continue;
                }
                // WooCommerce's list of products on sale, as the query and the Store API read it:
                // a variable product is on it when one of its variations is.
                if ( null !== $on_sale ) {
                    $is_on_sale = in_array( $product->get_id(), $on_sale, true );
                    if ( ( 'on_sale' === $data['sale_filter'] ) !== $is_on_sale ) {
                        continue;
                    }
                }
                $card = $theme ? ProductCardBuilder::render_theme_card( $product ) : ProductCardBuilder::render_card( $product, array_merge( $context, array( 'card_index' => $count ) ) );
                if ( '' !== $card ) {
                    $html .= $card;
                    ++$count;
                }
            }

            return rest_ensure_response(
                array(
                    'html'  => $html,
                    'count' => $count,
                )
            );
        }

        /**
         * Whether the block leaves a product out: by its ID, or by one of its
         * categories or tags.
         *
         * @since 1.2.4
         *
         * @param \WC_Product $product Product.
         * @param array       $exclude Excluded `products`, `categories` and `tags`.
         * @return bool
         */
        private static function is_excluded( \WC_Product $product, array $exclude ): bool {
            if ( in_array( $product->get_id(), (array) ( $exclude['products'] ?? array() ), true ) ) {
                return true;
            }
            return (bool) array_intersect( array_map( 'intval', $product->get_category_ids() ), (array) ( $exclude['categories'] ?? array() ) )
                || (bool) array_intersect( array_map( 'intval', $product->get_tag_ids() ), (array) ( $exclude['tags'] ?? array() ) );
        }

        /**
         * Positive, unique product IDs, at most MAX_IDS.
         *
         * @since 1.2.4
         *
         * @param mixed $raw IDs.
         * @return int[]
         */
        public static function read_ids( $raw ): array {
            $ids = array();
            foreach ( is_array( $raw ) ? $raw : array() as $value ) {
                $id = is_int( $value ) || ( is_string( $value ) && ctype_digit( $value ) ) ? (int) $value : 0;
                if ( $id > 0 && ! in_array( $id, $ids, true ) ) {
                    $ids[] = $id;
                }
            }
            return array_slice( $ids, 0, self::MAX_IDS );
        }
    }
}
