<?php
/**
 * The type Filter of the Before/After block.
 *
 * @package GSlider\Blocks\BeforeAfter
 * @since   1.2.6
 */

namespace GSlider\Blocks\BeforeAfter;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( FilterType::class, false ) ) {

    /**
     * A wipe of one image: the before side is the after image with a CSS filter.
     *
     * @since 1.2.6
     */
    class FilterType {

        /**
         * Tells whether the image of a side is the filtered copy. It has no alt text: it is the same picture.
         *
         * @since 1.2.6
         *
         * @param array  $attributes Block attributes.
         * @param string $side       `before` or `after`.
         * @return bool
         */
        public static function is_copy( array $attributes, string $side ): bool {
            return 'before' === $side && 'filter' === CompareType::resolve( $attributes );
        }

        /**
         * The item as this type shows it. The stored before image stays in the block, for a change back to another type.
         *
         * @since 1.2.6
         *
         * @param array $item       Stored item.
         * @param array $attributes Block attributes.
         * @return array The item, for any other type as it is.
         */
        public static function item( array $item, array $attributes ): array {
            if ( ! self::is_copy( $attributes, 'before' ) ) {
                return $item;
            }

            $item = ItemDefaults::complete( $item );
            return array_merge(
                $item,
                array(
                    'beforeId'     => $item['afterId'],
                    'beforeUrl'    => $item['afterUrl'],
                    'beforeAlt'    => '',
                    'beforeFocus'  => $item['afterFocus'],
                    // It names who made the image that does not show.
                    'beforeCredit' => '',
                )
            );
        }
    }
}
