<?php
/**
 * The keys of one comparison of the Before/After block.
 *
 * @package GSlider\Blocks\BeforeAfter
 * @since   1.2.6
 */

namespace GSlider\Blocks\BeforeAfter;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( ItemDefaults::class, false ) ) {

    /**
     * Completes a stored item. A new item key gets its default here and nowhere else.
     *
     * @since 1.2.6
     */
    class ItemDefaults {

        /**
         * Default of each key. The type of the default is the type of the key.
         *
         * @since 1.2.6
         *
         * @var array<string, string|int>
         */
        private const DEFAULTS = array(
            'id'        => '',
            'beforeId'  => 0,
            'beforeUrl' => '',
            'beforeAlt' => '',
            'afterId'   => 0,
            'afterUrl'  => '',
            'afterAlt'  => '',
        );

        /**
         * Returns an item with every key, its default and its type.
         *
         * @since 1.2.6
         *
         * @param array $item Stored item.
         * @return array<string, string|int> Complete item, without unknown keys.
         */
        public static function complete( array $item ): array {
            $complete = self::DEFAULTS;
            foreach ( self::DEFAULTS as $key => $default ) {
                $value = $item[ $key ] ?? $default;
                if ( is_int( $default ) ) {
                    $number = is_numeric( $value ) ? $value + 0 : $default;
                    // A number too large for an integer cannot be cast, and names no attachment.
                    $complete[ $key ] = $number > 0 && $number < PHP_INT_MAX ? (int) $number : 0;
                } elseif ( is_string( $value ) || is_numeric( $value ) ) {
                    $complete[ $key ] = (string) $value;
                }
            }
            return $complete;
        }
    }
}
