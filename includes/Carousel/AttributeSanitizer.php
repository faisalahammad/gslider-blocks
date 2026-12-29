<?php
/**
 * Shared carousel attribute sanitizing helpers.
 *
 * Reads responsive values, toggles, class lists, colours and wrapper tags
 * from raw block attributes for every server-rendered carousel block.
 *
 * @package GSlider\Carousel
 * @since   1.2.4
 */

namespace GSlider\Carousel;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( AttributeSanitizer::class, false ) ) {

    /**
     * Sanitizes raw carousel block attributes.
     *
     * @since 1.2.4
     */
    class AttributeSanitizer {

        /**
         * Allowlisted HTML wrapper tags for text elements such as titles and excerpts.
         *
         * @since 1.2.4
         *
         * @var string[]
         */
        public const ALLOWED_HTML_TAGS = array( 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'div', 'span' );

        /**
         * Extracts responsive integer values across Desktop, Tablet, and Mobile breakpoints.
         *
         * @since 1.2.4
         *
         * @param mixed $attr     Scalar value or breakpoint array.
         * @param array $defaults Default integer map keyed by breakpoint.
         * @return array<string, int> Responsive integer map.
         */
        public static function get_responsive_int( $attr, array $defaults ): array {
            if ( ! isset( $attr ) ) {
                return $defaults;
            }
            if ( is_array( $attr ) ) {
                return array(
                    'Desktop' => intval( $attr['Desktop'] ?? $defaults['Desktop'] ),
                    'Tablet'  => intval( $attr['Tablet'] ?? $defaults['Tablet'] ),
                    'Mobile'  => intval( $attr['Mobile'] ?? $defaults['Mobile'] ),
                );
            }
            $val = intval( $attr );
            return array(
                'Desktop' => $val,
                'Tablet'  => $val,
                'Mobile'  => $val,
            );
        }

        /**
         * Reads a responsive integer attribute, clamped, with a default for each device.
         *
         * @since 1.2.4
         *
         * @param mixed $value    Attribute value.
         * @param int   $fallback Value for a missing or invalid device.
         * @param int   $min      Smallest allowed value.
         * @param int   $max      Largest allowed value.
         * @return array<string, int> Values keyed by device.
         */
        public static function get_clamped_responsive_int( $value, int $fallback, int $min, int $max ): array {
            $values = array();
            foreach ( array( 'Desktop', 'Tablet', 'Mobile' ) as $device ) {
                $raw               = is_array( $value ) && isset( $value[ $device ] ) && is_numeric( $value[ $device ] ) ? (int) $value[ $device ] : $fallback;
                $values[ $device ] = max( $min, min( $max, $raw ) );
            }
            return $values;
        }

        /**
         * Extracts responsive float values across Desktop, Tablet, and Mobile breakpoints.
         *
         * @since 1.2.4
         *
         * @param mixed $attr     Scalar value or breakpoint array.
         * @param array $defaults Default float map keyed by breakpoint.
         * @return array<string, float> Responsive float map.
         */
        public static function get_responsive_float( $attr, array $defaults ): array {
            if ( ! isset( $attr ) ) {
                return $defaults;
            }
            if ( is_array( $attr ) ) {
                return array(
                    'Desktop' => floatval( $attr['Desktop'] ?? $defaults['Desktop'] ),
                    'Tablet'  => floatval( $attr['Tablet'] ?? $defaults['Tablet'] ),
                    'Mobile'  => floatval( $attr['Mobile'] ?? $defaults['Mobile'] ),
                );
            }
            $val = floatval( $attr );
            return array(
                'Desktop' => $val,
                'Tablet'  => $val,
                'Mobile'  => $val,
            );
        }

        /**
         * Checks whether a responsive toggle array is truthy on at least one breakpoint.
         *
         * @since 1.2.4
         *
         * @param mixed $toggle Breakpoint toggle map or missing value.
         * @return bool True if enabled on Desktop, Tablet, or Mobile.
         */
        public static function is_any_breakpoint_enabled( $toggle ): bool {
            if ( ! is_array( $toggle ) ) {
                return false;
            }

            return ! empty( $toggle['Desktop'] ) || ! empty( $toggle['Tablet'] ) || ! empty( $toggle['Mobile'] );
        }

        /**
         * Keeps the pagination on a device where the arrows and the pagination are
         * both off while another device has one of them: a way to move that is not
         * a drag is never taken away by the screen width alone (WCAG 2.5.7). Turned
         * off on every device, they stay off.
         *
         * @since 1.2.6
         *
         * @param array $show_navigation Arrows per device.
         * @param array $show_pagination Pagination per device.
         * @return array<string, bool> Pagination per device.
         */
        public static function keep_a_way_to_move( array $show_navigation, array $show_pagination ): array {
            $has_any = self::is_any_breakpoint_enabled( $show_navigation ) || self::is_any_breakpoint_enabled( $show_pagination );
            $kept    = array();
            foreach ( array( 'Desktop', 'Tablet', 'Mobile' ) as $device ) {
                $kept[ $device ] = ! empty( $show_pagination[ $device ] ) || ( $has_any && empty( $show_navigation[ $device ] ) );
            }
            return $kept;
        }

        /**
         * Sanitizes a whitespace-delimited list of CSS class names.
         *
         * @since 1.2.4
         *
         * @param mixed $raw_classes Raw `globalClass` attribute value.
         * @return string Space-delimited sanitized class names.
         */
        public static function sanitize_global_classes( $raw_classes ): string {
            if ( ! is_string( $raw_classes ) ) {
                return '';
            }

            $parts = preg_split( '/\s+/', trim( $raw_classes ) );
            if ( ! is_array( $parts ) ) {
                return '';
            }

            return implode( ' ', array_filter( array_map( 'sanitize_html_class', $parts ) ) );
        }

        /**
         * Sanitizes a CSS color value ensuring valid hex/rgba or safe fallback.
         *
         * @since 1.2.4
         *
         * @param mixed  $color    Raw attribute color value.
         * @param string $fallback Fallback color when invalid.
         * @return string Valid color string or fallback.
         */
        public static function sanitize_color_value( $color, string $fallback ): string {
            if ( ! is_string( $color ) || '' === trim( $color ) ) {
                return $fallback;
            }
            $trimmed = trim( $color );
            if ( preg_match( '/^#([A-Fa-f0-9]{3}){1,2}$/', $trimmed ) ) {
                return $trimmed;
            }
            if ( preg_match( '/^rgba?\(\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+\s*(?:,\s*[\d.]+\s*)?\)$/i', $trimmed ) ) {
                return $trimmed;
            }
            if ( preg_match( '/^hsla?\(\s*[\d.]+\s*(?:deg|rad|turn)?\s*,\s*[\d.]+%\s*,\s*[\d.]+%\s*(?:,\s*[\d.]+%?\s*)?\)$/i', $trimmed ) ) {
                return $trimmed;
            }
            if ( preg_match( '/^var\(--[a-zA-Z0-9_-]+\)$/', $trimmed ) ) {
                return $trimmed;
            }
            return $fallback;
        }

        /**
         * Validates dynamic HTML wrapper tags against the safe structural allowlist.
         *
         * @since 1.2.4
         *
         * @param mixed  $raw_tag  Raw attribute tag string.
         * @param string $fallback Fallback tag when invalid.
         * @return string Safe lowercase HTML tag name.
         */
        public static function validate_html_tag( $raw_tag, string $fallback ): string {
            if ( ! is_string( $raw_tag ) ) {
                return $fallback;
            }

            $sanitized = strtolower( sanitize_key( $raw_tag ) );
            return in_array( $sanitized, self::ALLOWED_HTML_TAGS, true ) ? $sanitized : $fallback;
        }
    }
}
