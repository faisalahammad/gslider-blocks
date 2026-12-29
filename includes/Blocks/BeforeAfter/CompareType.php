<?php
/**
 * The types of comparison of the Before/After block.
 *
 * @package GSlider\Blocks\BeforeAfter
 * @since   1.2.6
 */

namespace GSlider\Blocks\BeforeAfter;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( CompareType::class, false ) ) {

    /**
     * Knows each type, its class and which settings it uses.
     *
     * @since 1.2.6
     */
    class CompareType {

        /**
         * The type of a block that names none, or one that is not known.
         *
         * @since 1.2.6
         *
         * @var string
         */
        private const DEFAULT_TYPE = 'wipe';

        /**
         * What each type uses. For anything else the page has no class and the editor no control.
         *
         * The editor has the same list in src/blocks/before-after/compareTypes/features.ts. Both are
         * tested against src/blocks/before-after/test/fixtures/compareTypes.json.
         *
         * @since 1.2.6
         *
         * @var array<string, string[]>
         */
        public const USES = array(
            'wipe'       => array( 'startPosition', 'direction', 'swapSides', 'handle', 'moveOn', 'hover', 'movement', 'labelPlace', 'expand', 'hero', 'video' ),
            'fade'       => array( 'startPosition', 'moveOn', 'hover', 'movement', 'expand', 'video' ),
            'switch'     => array( 'labelPlace', 'expand' ),
            'diagonal'   => array( 'startPosition', 'direction', 'swapSides', 'handle', 'moveOn', 'hover', 'movement', 'labelPlace', 'expand', 'hero', 'video' ),
            'curve'      => array( 'startPosition', 'direction', 'swapSides', 'handle', 'moveOn', 'hover', 'movement', 'labelPlace', 'expand', 'hero', 'video' ),
            'three'      => array( 'direction', 'swapSides', 'handle', 'moveOn', 'labelPlace', 'expand' ),
            'sideBySide' => array( 'swapSides', 'expand' ),
            'spotlight'  => array( 'expand' ),
            'filter'     => array( 'startPosition', 'direction', 'swapSides', 'handle', 'moveOn', 'hover', 'movement', 'labelPlace', 'expand', 'hero' ),
        );

        /**
         * The type of a block.
         *
         * @since 1.2.6
         *
         * @param array $attributes Block attributes.
         * @return string A key of the list.
         */
        public static function resolve( array $attributes ): string {
            $type = $attributes['compareType'] ?? '';
            return is_string( $type ) && isset( self::USES[ $type ] ) ? $type : self::DEFAULT_TYPE;
        }

        /**
         * The class of the wrapper, by which the script and the stylesheet know the type.
         *
         * @since 1.2.6
         *
         * @param string $type Type, as resolve() gives it.
         * @return string Class name.
         */
        public static function class_name( string $type ): string {
            return 'is-type-' . strtolower( (string) preg_replace( '/[A-Z]/', '-$0', $type ) );
        }

        /**
         * Whether a type uses a setting.
         *
         * @since 1.2.6
         *
         * @param string $type    Type, as resolve() gives it.
         * @param string $feature Name of the list, such as `handle`.
         * @return bool False when the setting is left out.
         */
        public static function uses( string $type, string $feature ): bool {
            return in_array( $feature, self::USES[ $type ], true );
        }

        /**
         * Whether a type shows the labels. In a Spotlight, a label in a corner would name the wrong image.
         *
         * @since 1.2.6
         *
         * @param string $type Type, as resolve() gives it.
         * @return bool False for a type without labels.
         */
        public static function has_labels( string $type ): bool {
            return 'spotlight' !== $type;
        }
    }
}
