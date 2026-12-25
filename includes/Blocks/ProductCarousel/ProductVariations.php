<?php
/**
 * Product Carousel variation chooser: buttons (or a select) for the
 * attributes of a variable product, so a variation can be added from the card.
 *
 * @package GSlider
 * @since 1.2.4
 */

namespace GSlider\Blocks\ProductCarousel;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( '\GSlider\Blocks\ProductCarousel\ProductVariations', false ) ) {

    /**
     * Prints the chooser and the variation data the block's script reads.
     *
     * The chooser is hidden until the script shows it; without JavaScript the
     * card keeps WooCommerce's "Select options" link. Products with more than
     * two attributes or many variations keep that link too.
     */
    final class ProductVariations {

        /** Most attributes a card chooser offers. */
        public const MAX_ATTRIBUTES = 2;

        /** Most variations a card carries. */
        public const MAX_VARIATIONS = 30;

        /** More values than this use a select instead of buttons. */
        public const MAX_BUTTONS = 6;

        /** Count of printed choosers, for unique IDs. */
        private static int $count = 0;

        /**
         * Whether a product gets a chooser on the card.
         *
         * @param \WC_Product $product Product.
         * @return bool
         */
        public static function applies( \WC_Product $product ): bool {
            if ( ! $product->is_type( 'variable' ) || ! $product->is_purchasable() || ! $product->is_in_stock() ) {
                return false;
            }
            $attributes = $product->get_variation_attributes();
            return is_array( $attributes ) && count( $attributes ) >= 1 && count( $attributes ) <= self::MAX_ATTRIBUTES
                && count( (array) $product->get_children() ) <= self::MAX_VARIATIONS;
        }

        /**
         * The chooser of a variable product.
         *
         * @param \WC_Product $product    Variable product.
         * @param string      $image_size Card image size.
         * @return string Escaped HTML, or an empty string.
         */
        public static function render( \WC_Product $product, string $image_size = 'woocommerce_thumbnail' ): string {
            if ( ! self::applies( $product ) ) {
                return '';
            }
            $variations = self::variations( $product, $image_size );
            if ( empty( $variations ) ) {
                return '';
            }

            ++self::$count;
            $html = '';
            foreach ( $product->get_variation_attributes() as $name => $options ) {
                $key    = 'attribute_' . sanitize_title( (string) $name );
                $label  = wc_attribute_label( (string) $name, $product );
                $id     = 'gslider-variation-' . $product->get_id() . '-' . self::$count . '-' . sanitize_html_class( $key );
                $values = self::option_labels( $product, (string) $name, array_map( 'strval', (array) $options ) );

                if ( count( $values ) > self::MAX_BUTTONS ) {
                    $html .= '<div class="gslider-product-carousel-variation" data-attribute="' . esc_attr( $key ) . '">'
                        . '<label for="' . esc_attr( $id ) . '">' . esc_html( $label ) . '</label> '
                        . '<select id="' . esc_attr( $id ) . '" class="gslider-product-carousel-variation-select"><option value="">' . esc_html__( 'Choose an option', 'gslider-blocks' ) . '</option>';
                    foreach ( $values as $value => $text ) {
                        $html .= '<option value="' . esc_attr( $value ) . '">' . esc_html( $text ) . '</option>';
                    }
                    $html .= '</select></div>';
                    continue;
                }

                $html .= '<div class="gslider-product-carousel-variation" role="group" aria-labelledby="' . esc_attr( $id ) . '" data-attribute="' . esc_attr( $key ) . '">'
                    . '<span class="gslider-product-carousel-variation-label" id="' . esc_attr( $id ) . '">' . esc_html( $label ) . '</span>';
                foreach ( $values as $value => $text ) {
                    $html .= '<button type="button" class="gslider-product-carousel-swatch" data-value="' . esc_attr( $value ) . '" aria-pressed="false">' . esc_html( $text ) . '</button>';
                }
                $html .= '</div>';
            }

            return '<div class="gslider-product-carousel-variations" hidden data-variations="' . esc_attr( (string) wp_json_encode( $variations ) ) . '">' . $html . '</div>';
        }

        /**
         * Visible labels of an attribute's values, keyed by the value the
         * variations use (a term slug, or the text of a custom attribute).
         *
         * @param \WC_Product $product Product.
         * @param string      $name    Attribute name.
         * @param string[]    $options Values.
         * @return array<string, string>
         */
        private static function option_labels( \WC_Product $product, string $name, array $options ): array {
            $labels = array();
            if ( taxonomy_exists( $name ) ) {
                $terms = wc_get_product_terms( $product->get_id(), $name, array( 'fields' => 'all' ) );
                foreach ( (array) $terms as $term ) {
                    if ( in_array( $term->slug, $options, true ) ) {
                        $labels[ $term->slug ] = html_entity_decode( (string) $term->name, ENT_QUOTES | ENT_HTML5, 'UTF-8' );
                    }
                }
            }
            foreach ( $options as $option ) {
                if ( ! isset( $labels[ $option ] ) ) {
                    $labels[ $option ] = $option;
                }
            }
            return $labels;
        }

        /**
         * The variations the script chooses from: attributes, whether they can
         * be bought, price HTML and the image at the card's size.
         *
         * @param \WC_Product $product    Variable product.
         * @param string      $image_size Card image size.
         * @return array<int, array<string, mixed>>
         */
        private static function variations( \WC_Product $product, string $image_size ): array {
            $list = array();
            foreach ( (array) $product->get_available_variations() as $variation ) {
                if ( ! is_array( $variation ) || empty( $variation['variation_id'] ) ) {
                    continue;
                }
                $image_id = (int) ( $variation['image_id'] ?? 0 );
                $image    = $image_id > 0 ? wp_get_attachment_image_src( $image_id, $image_size ) : false;
                $list[]   = array(
                    'id'         => (int) $variation['variation_id'],
                    'attributes' => array_map( 'strval', (array) ( $variation['attributes'] ?? array() ) ),
                    'buyable'    => ! empty( $variation['is_in_stock'] ) && ! empty( $variation['is_purchasable'] ) && ( $variation['variation_is_active'] ?? true ),
                    'price'      => (string) ( $variation['price_html'] ?? '' ),
                    'image'      => is_array( $image ) ? array(
                        'src'    => (string) $image[0],
                        'srcset' => (string) wp_get_attachment_image_srcset( $image_id, $image_size ),
                    ) : null,
                );
            }
            return $list;
        }
    }
}
