<?php
/**
 * Saved icon markup of the server-rendered carousel blocks.
 *
 * @package GSlider\Carousel
 * @since   1.2.4
 */

namespace GSlider\Carousel;

use GSlider\Classes\SupportSVG;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( IconMarkup::class, false ) ) {

    /**
     * Resolves the SVG markup of an icon attribute.
     *
     * The editor saves the markup in `<icon>Html`. It is empty in blocks saved
     * before the editor had loaded its icon library and in blocks written
     * without the editor, such as patterns, so the default icons are kept here.
     *
     * @since 1.2.4
     */
    class IconMarkup {

        /**
         * Path data of the default icons, as in assets/icon-library/font-awesome.json.
         *
         * @since 1.2.4
         *
         * @var array<string, string>
         */
        private const DEFAULT_ICON_PATHS = array(
            'arrow-left'  => 'M447.1 256C447.1 273.7 433.7 288 416 288H109.3l105.4 105.4c12.5 12.5 12.5 32.75 0 45.25C208.4 444.9 200.2 448 192 448s-16.38-3.125-22.62-9.375l-160-160c-12.5-12.5-12.5-32.75 0-45.25l160-160c12.5-12.5 32.75-12.5 45.25 0s12.5 32.75 0 45.25L109.3 224H416C433.7 224 447.1 238.3 447.1 256z',
            'arrow-right' => 'M438.6 278.6l-160 160C272.4 444.9 264.2 448 256 448s-16.38-3.125-22.62-9.375c-12.5-12.5-12.5-32.75 0-45.25L338.8 288H32C14.33 288 .0016 273.7 .0016 256S14.33 224 32 224h306.8l-105.4-105.4c-12.5-12.5-12.5-32.75 0-45.25s32.75-12.5 45.25 0l160 160C451.1 245.9 451.1 266.1 438.6 278.6z',
        );

        /**
         * Returns the saved markup of an icon, or the markup of a default icon
         * when none was saved.
         *
         * Saved markup goes through the inline SVG sanitizer here, so every
         * caller gets safe markup without repeating the call. Markup that
         * holds nothing safe left falls back to the default icon logic below.
         *
         * @since 1.2.4
         *
         * @param array  $attributes   Block attributes.
         * @param string $icon_key     Attribute that holds the icon slug. Its markup is in `{$icon_key}Html`.
         * @param string $default_icon Icon slug used when the attribute is not set.
         * @return string SVG markup, or an empty string for another icon without saved markup.
         */
        public static function resolve( array $attributes, string $icon_key, string $default_icon ): string {
            $markup = $attributes[ $icon_key . 'Html' ] ?? '';
            if ( is_string( $markup ) && '' !== trim( $markup ) ) {
                $sanitized = SupportSVG::sanitize_inline_svg( $markup );
                if ( '' !== $sanitized ) {
                    return $sanitized;
                }
            }

            $icon = $attributes[ $icon_key ] ?? $default_icon;
            if ( ! is_string( $icon ) || ! isset( self::DEFAULT_ICON_PATHS[ $icon ] ) ) {
                return '';
            }

            return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" aria-hidden="true" focusable="false"><path d="' . self::DEFAULT_ICON_PATHS[ $icon ] . '"></path></svg>';
        }
    }
}
