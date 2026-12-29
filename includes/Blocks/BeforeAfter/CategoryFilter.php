<?php
/**
 * The buttons over a grid of cases, one for each category.
 *
 * @package GSlider\Blocks\BeforeAfter
 * @since   1.2.6
 */

namespace GSlider\Blocks\BeforeAfter;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( CategoryFilter::class, false ) ) {

    /**
     * Shows the cases of one category. The script takes the attribute `hidden` of the row away, so nobody has buttons that do nothing.
     *
     * @since 1.2.6
     */
    class CategoryFilter {

        /**
         * The categories of one case.
         *
         * @since 1.2.6
         *
         * @param array $item Stored item.
         * @return array<string, string> Text for esc_html() by slug. Two spellings with one slug are one category.
         */
        public static function categories( array $item ): array {
            $categories = array();
            foreach ( ItemDefaults::complete( $item )['categories'] as $stored ) {
                $name = BeforeAfterRenderer::plain_text( $stored );
                $slug = self::slug( $name );
                if ( '' !== $slug ) {
                    $categories += array( $slug => $name );
                }
            }
            return $categories;
        }

        /**
         * The slug of a name. Two names have the same one where `keyOf()` in categories.ts makes them one category.
         *
         * @since 1.2.6
         *
         * @param string $name Name of a category.
         * @return string The slug, empty for a name without a letter or a number.
         */
        private static function slug( string $name ): string {
            $words = trim( (string) preg_replace( '/[^\p{L}\p{M}\p{N}_]+/u', '-', remove_accents( $name ) ), '-' );
            $slug  = sanitize_title( $words );

            // WordPress cuts the encoded name after 200 bytes, which are 22 letters of Bangla: the rest is in the hash.
            if ( strlen( rawurlencode( $words ) ) > 200 ) {
                $slug .= '-' . substr( md5( function_exists( 'mb_strtolower' ) ? mb_strtolower( $words, 'UTF-8' ) : $words ), 0, 8 );
            }
            return $slug;
        }

        /**
         * Renders the row of buttons, and the line that tells a screen reader how many cases show.
         *
         * @since 1.2.6
         *
         * @param array[] $items      The printed cases.
         * @param array   $attributes Block attributes.
         * @return string The markup, empty when the setting is off or there are less than two categories.
         */
        public static function render( array $items, array $attributes ): string {
            if ( true !== ( $attributes['showCategoryFilter'] ?? false ) ) {
                return '';
            }

            $names  = array();
            $counts = array();
            foreach ( $items as $item ) {
                foreach ( self::categories( $item ) as $slug => $name ) {
                    $names          += array( $slug => $name );
                    $counts[ $slug ] = ( $counts[ $slug ] ?? 0 ) + 1;
                }
            }
            if ( count( $names ) < 2 ) {
                return '';
            }

            $total = count( $items );
            $all   = BeforeAfterRenderer::typed_text( $attributes, 'categoryAllLabel' );
            $row   = self::render_button( '', '' !== $all ? $all : __( 'All', 'gslider-blocks' ), $total );
            foreach ( $names as $slug => $name ) {
                $row .= self::render_button( (string) $slug, $name, $counts[ $slug ] );
            }

            /* translators: Leave {shown} and {total} as they are: the numbers of cases. */
            $status = _n( '{shown} of {total} case shown', '{shown} of {total} cases shown', $total, 'gslider-blocks' );
            return '<div class="gslider-before-after-filter" role="group" aria-label="' . esc_attr__( 'Filter cases by category', 'gslider-blocks' ) . '" hidden>' . $row . '</div>'
                . '<p class="gslider-before-after-filter-status" role="status" data-text="' . esc_attr( $status ) . '"></p>';
        }

        /**
         * Renders one button.
         *
         * @since 1.2.6
         *
         * @param string $slug  The category, or an empty string for all cases, which are shown at the start.
         * @param string $name  Its text.
         * @param int    $count How many cases it shows.
         * @return string The button.
         */
        private static function render_button( string $slug, string $name, int $count ): string {
            /* translators: 1: the name of a category. 2: how many cases it has. */
            $label = sprintf( _n( '%1$s, %2$d case', '%1$s, %2$d cases', $count, 'gslider-blocks' ), $name, $count );
            return '<button type="button" class="gslider-before-after-filter-button" aria-pressed="' . ( '' === $slug ? 'true' : 'false' ) . '" aria-label="' . esc_attr( $label ) . '" data-category="' . esc_attr( $slug ) . '">'
                . esc_html( $name ) . '<span class="gslider-before-after-filter-count">' . esc_html( (string) $count ) . '</span></button>';
        }
    }
}
