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
         * The middle of an image, in percent from its left and its top edge.
         *
         * @since 1.2.6
         *
         * @var array<string, int>
         */
        public const CENTER = array(
            'x' => 50,
            'y' => 50,
        );

        /**
         * Default of each key. The type of the default is the type of the key.
         *
         * @since 1.2.6
         *
         * @var array<string, string|int|bool|array>
         */
        private const DEFAULTS = array(
            'id'              => '',
            'beforeId'        => 0,
            'beforeUrl'       => '',
            'beforeAlt'       => '',
            'beforeFocus'     => self::CENTER,
            'beforeCredit'    => '',
            'beforeVideoUrl'  => '',
            'middleId'        => 0,
            'middleUrl'       => '',
            'middleAlt'       => '',
            'middleFocus'     => self::CENTER,
            'middleCredit'    => '',
            'afterId'         => 0,
            'afterUrl'        => '',
            'afterAlt'        => '',
            'afterFocus'      => self::CENTER,
            'afterCredit'     => '',
            'afterVideoUrl'   => '',
            'captionHtml'     => '',
            'eyebrow'         => '',
            'title'           => '',
            'textHtml'        => '',
            'details'         => array(),
            'buttonText'      => '',
            'buttonUrl'       => '',
            'buttonNewTab'    => false,
            'buttonNofollow'  => false,
            'buttonSponsored' => false,
            'categories'      => array(),
        );

        /**
         * Returns an item with every key, its default and its type.
         *
         * @since 1.2.6
         *
         * @param array $item Stored item.
         * @return array<string, string|int|bool|array> Complete item, without unknown keys.
         */
        public static function complete( array $item ): array {
            $complete = self::DEFAULTS;
            foreach ( self::DEFAULTS as $key => $default ) {
                $value = $item[ $key ] ?? $default;
                if ( self::CENTER === $default ) {
                    $complete[ $key ] = self::focus( $value );
                } elseif ( 'categories' === $key ) {
                    $complete[ $key ] = self::categories( $value );
                } elseif ( is_array( $default ) ) {
                    $complete[ $key ] = self::details( $value );
                } elseif ( is_bool( $default ) ) {
                    $complete[ $key ] = true === $value;
                } elseif ( is_int( $default ) ) {
                    $number = is_numeric( $value ) ? $value + 0 : $default;
                    // A number too large for an integer cannot be cast, and names no attachment.
                    $complete[ $key ] = $number > 0 && $number < PHP_INT_MAX ? (int) $number : 0;
                } else {
                    $complete[ $key ] = self::text( $value );
                }
            }
            return $complete;
        }

        /**
         * Reads a text.
         *
         * @since 1.2.6
         *
         * @param mixed $value Stored value.
         * @return string The text, empty for anything but a text or a number.
         */
        private static function text( $value ): string {
            return is_string( $value ) || is_numeric( $value ) ? (string) $value : '';
        }

        /**
         * Reads the details of a case.
         *
         * @since 1.2.6
         *
         * @param mixed $value Stored value.
         * @return array<int, array{label: string, value: string}> The rows, also one that is still empty.
         */
        private static function details( $value ): array {
            if ( ! is_array( $value ) || array_values( $value ) !== $value ) {
                return array();
            }

            return array_map(
                static function ( array $detail ): array {
                    return array(
                        'label' => self::text( $detail['label'] ?? '' ),
                        'value' => self::text( $detail['value'] ?? '' ),
                    );
                },
                array_values( array_filter( $value, 'is_array' ) )
            );
        }

        /**
         * Reads the categories of a case.
         *
         * @since 1.2.6
         *
         * @param mixed $value Stored value.
         * @return string[] The names, without empty ones.
         */
        private static function categories( $value ): array {
            if ( ! is_array( $value ) || array_values( $value ) !== $value ) {
                return array();
            }

            return array_values(
                array_filter(
                    array_map( array( self::class, 'text' ), $value ),
                    static function ( string $name ): bool {
                        return '' !== trim( $name );
                    }
                )
            );
        }

        /**
         * Reads a focus point.
         *
         * @since 1.2.6
         *
         * @param mixed $value Stored value.
         * @return array<string, int> Whole numbers from 0 to 100; the middle for anything but two numbers.
         */
        private static function focus( $value ): array {
            if ( ! is_array( $value ) || ! is_numeric( $value['x'] ?? null ) || ! is_numeric( $value['y'] ?? null ) ) {
                return self::CENTER;
            }

            return array(
                'x' => (int) round( min( 100, max( 0, $value['x'] + 0 ) ) ),
                'y' => (int) round( min( 100, max( 0, $value['y'] + 0 ) ) ),
            );
        }
    }
}
