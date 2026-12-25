<?php
/**
 * Post Carousel Newsroom Stage Builder.
 *
 * Generates the synchronized vertical headline queue and playlist track
 * for the Newsroom Stage layout archetype (postLayoutMode: 'newsroom').
 *
 * @package GSlider\Blocks\PostCarousel
 * @since   1.2.3
 */

namespace GSlider\Blocks\PostCarousel;

use GSlider\Carousel\ThumbStripBuilder;
use GSlider\Utils\Helper;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( NewsroomBuilder::class, false ) ) {

    /**
     * Renders Newsroom Stage headline queue tracks and items.
     *
     * @since 1.2.3
     */
    class NewsroomBuilder {

        /**
         * Calculates estimated reading time for a post in minutes.
         *
         * @since 1.2.3
         *
         * @param int $post_id Post ID.
         * @return string Formatted localized reading time string.
         */
        public static function get_reading_time( int $post_id ): string {
            $content = get_post_field( 'post_content', $post_id );
            if ( ! is_string( $content ) || '' === trim( $content ) ) {
                return get_the_date( '', $post_id );
            }

            $minutes = Helper::calculate_reading_time( $content );

            return sprintf(
                /* translators: %d: Estimated reading time in minutes. */
                _n( '%d min read', '%d min read', $minutes, 'gslider-blocks' ),
                $minutes
            );
        }

        /**
         * Builds the thumbnail strip item of a post: its image, title and meta line.
         *
         * @since 1.2.4
         *
         * @param int   $post_id Post ID.
         * @param array $context Compiled block render context.
         * @return array{image: string, label: string, meta: string} Strip item for ThumbStripBuilder.
         */
        public static function build_queue_item( int $post_id, array $context ): array {
            $title = get_the_title( $post_id );
            if ( '' === trim( $title ) ) {
                $title = __( '(Untitled)', 'gslider-blocks' );
            }

            // Thumbnail markup. The image is decorative: the title below already names the item,
            // so an alt text would make screen readers read the title twice.
            $thumb_html = '';
            if ( has_post_thumbnail( $post_id ) ) {
                $thumb_id   = (int) get_post_thumbnail_id( $post_id );
                $thumb_html = wp_get_attachment_image(
                    $thumb_id,
                    'thumbnail',
                    false,
                    array(
                        'alt'     => '',
                        'loading' => 'lazy',
                    )
                );
            } elseif ( ! empty( $context['fallback_thumbnail_url'] ) ) {
                $thumb_html = sprintf(
                    '<img class="gslider-queue-fallback-img" src="%s" alt="" loading="lazy" />',
                    esc_url( $context['fallback_thumbnail_url'] )
                );
            }

            return array(
                'image' => (string) $thumb_html,
                'label' => $title,
                'meta'  => ! empty( $context['show_reading_time'] ) ? self::get_reading_time( $post_id ) : (string) get_the_date( '', $post_id ),
            );
        }

        /**
         * Renders a single headline queue item slide for the Newsroom Stage.
         *
         * @since 1.2.3
         *
         * @param int   $post_id Post ID.
         * @param array $context Compiled block render context.
         * @param int   $index   0-based slide index.
         * @return string Rendered queue item HTML.
         */
        public static function render_queue_item( int $post_id, array $context, int $index = 0 ): string {
            return ThumbStripBuilder::render_item( self::build_queue_item( $post_id, $context ), $index );
        }

        /**
         * Renders the complete headline queue track for the Newsroom Stage layout.
         *
         * @since 1.2.3
         *
         * @param array  $post_ids Array of rendered post IDs in query order.
         * @param array  $context  Compiled block render context.
         * @param string $variant  `newsroom` for the headline list, `thumbs` for the thumbnail strip under a one-post carousel.
         * @return string Rendered aside queue HTML string.
         */
        public static function render_queue( array $post_ids, array $context, string $variant = 'newsroom' ): string {
            if ( empty( $post_ids ) ) {
                return '';
            }

            $items = array();
            foreach ( $post_ids as $index => $post_id ) {
                $items[ (int) $index ] = self::build_queue_item( (int) $post_id, $context );
            }

            $is_thumbs = 'thumbs' === $variant;
            $class     = $is_thumbs ? 'gslider-post-thumbs swiper' : 'gslider-newsroom-queue swiper';
            $label     = $is_thumbs ? __( 'Post thumbnails', 'gslider-blocks' ) : __( 'Story Playlist', 'gslider-blocks' );

            return ThumbStripBuilder::render( $items, $class, $label );
        }
    }
}
