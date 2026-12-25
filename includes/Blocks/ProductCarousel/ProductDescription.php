<?php
/**
 * Product Carousel description: the product's short or full description as
 * plain text, cut to a number of words or characters.
 *
 * @package GSlider
 * @since 1.2.4
 */

namespace GSlider\Blocks\ProductCarousel;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( '\GSlider\Blocks\ProductCarousel\ProductDescription', false ) ) {

    /**
     * Reads and cuts the card description.
     *
     * The text is plain: shortcodes and tags are removed and entities are
     * decoded before it is cut, so a cut never splits `&amp;`. The caller
     * escapes the result.
     */
    final class ProductDescription {

        /** Ellipsis added when text was cut. */
        public const ELLIPSIS = '…';

        /**
         * The plain description of a product.
         *
         * @param \WC_Product $product Product.
         * @param string      $source  `short` (falls back to the full description) or `full`.
         * @return string Plain text, or an empty string.
         */
        public static function text( \WC_Product $product, string $source = 'short' ): string {
            $text = 'full' === $source ? '' : self::plain( (string) $product->get_short_description() );
            if ( '' === $text ) {
                $text = self::plain( (string) $product->get_description() );
            }
            return $text;
        }

        /**
         * Cuts text to a number of words or characters, at a word boundary,
         * with an ellipsis only when something was cut.
         *
         * @param string $text  Plain text.
         * @param string $type  `words` or `characters`; anything else keeps the text.
         * @param int    $limit Most words or characters, at least 1.
         * @return string
         */
        public static function cut( string $text, string $type, int $limit ): string {
            $limit = max( 1, $limit );

            if ( 'words' === $type ) {
                $words = preg_split( '/\s+/u', $text, -1, PREG_SPLIT_NO_EMPTY );
                if ( ! is_array( $words ) || count( $words ) <= $limit ) {
                    return $text;
                }
                return self::finish( implode( ' ', array_slice( $words, 0, $limit ) ) );
            }

            if ( 'characters' === $type ) {
                if ( mb_strlen( $text ) <= $limit ) {
                    return $text;
                }
                $cut = mb_substr( $text, 0, $limit );
                // Cut inside a word: go back to the last whole word, if there is one.
                if ( ! preg_match( '/\s/u', mb_substr( $text, $limit, 1 ) ) ) {
                    $space = mb_strrpos( $cut, ' ' );
                    if ( false !== $space && $space > 0 ) {
                        $cut = mb_substr( $cut, 0, $space );
                    }
                }
                return self::finish( $cut );
            }

            return $text;
        }

        /**
         * Plain text of description HTML.
         *
         * @param string $html Stored description.
         * @return string
         */
        private static function plain( string $html ): string {
            // A space before each tag keeps "<p>One</p><p>Two</p>" from becoming "OneTwo".
            $text = wp_strip_all_tags( str_replace( '<', ' <', strip_shortcodes( $html ) ) );
            $text = html_entity_decode( $text, ENT_QUOTES | ENT_HTML5, 'UTF-8' );
            return trim( (string) preg_replace( '/\s+/u', ' ', $text ) );
        }

        /**
         * Cut text with the ellipsis, without trailing spaces or punctuation.
         *
         * @param string $cut Cut text.
         * @return string
         */
        private static function finish( string $cut ): string {
            // Unicode-aware: rtrim() with multibyte dashes would cut bytes of other letters.
            return (string) preg_replace( '/[\s,;:.\-–—]+$/u', '', $cut ) . self::ELLIPSIS;
        }
    }
}
