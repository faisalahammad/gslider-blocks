<?php
/**
 * Two video files as the sides of the Before/After block.
 *
 * @package GSlider\Blocks\BeforeAfter
 * @since   1.2.6
 */

namespace GSlider\Blocks\BeforeAfter;

use GSlider\Carousel\EmbedVideoBuilder;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( VideoPair::class, false ) ) {

    /**
     * The videos take the place of the images, with the same classes. One button plays and pauses both.
     *
     * @since 1.2.6
     */
    class VideoPair {

        /**
         * The address of a file, as FILE of src/blocks/before-after/videosOf.ts has it. The two readers of video links
         * take a space or a missing slash each in its own way.
         *
         * @since 1.2.6
         *
         * @var string
         */
        private const FILE = '~^[ \t\r\n]*https?://[\w.\x80-\xff-]+(?::\d+)?/[^\x00- "\'<>\\\\?#]+\.(?:mp4|m4v|webm|ogv|ogg|mov)(?:[?#][^\x00- "\'<>\\\\]*)?[ \t\r\n]*$~i';

        /**
         * The video files of a comparison. The editor decides the same in src/blocks/before-after/videosOf.ts.
         *
         * @since 1.2.6
         *
         * @param array  $item Stored item.
         * @param string $type Type of the comparison, as CompareType::resolve() gives it.
         * @return array{before?: string, after?: string} Both addresses, or an empty array: then the images show.
         */
        public static function files( array $item, string $type ): array {
            if ( ! CompareType::uses( $type, 'video' ) ) {
                return array();
            }

            $item  = ItemDefaults::complete( $item );
            $files = array();
            foreach ( array( 'before', 'after' ) as $side ) {
                // Players of video sites cannot be kept in step from outside.
                $video = 1 === preg_match( self::FILE, $item[ $side . 'VideoUrl' ] ) ? EmbedVideoBuilder::parse( $item[ $side . 'VideoUrl' ] ) : null;
                if ( null === $video || 'file' !== $video['type'] || '' === $video['id'] ) {
                    return array();
                }
                $files[ $side ] = $video['id'];
            }
            return $files;
        }

        /**
         * Renders the video of one side.
         *
         * @since 1.2.6
         *
         * @param string                                  $side  `before` or `after`.
         * @param string                                  $file  Address of the file.
         * @param array{id: int, url: string, alt: string} $image The image of the side: its poster and its alt text.
         * @param array{width: int, height: int}          $size  Size of the poster, 0 when it is not known.
         * @param string                                  $style Declaration of its focus point, or an empty string.
         * @return string The video.
         */
        public static function render( string $side, string $file, array $image, array $size, string $style ): string {
            $output  = '<video src="' . esc_url( $file ) . '" class="gslider-before-after-image is-' . esc_attr( $side ) . '" poster="' . esc_url( $image['url'] ) . '"';
            $output .= $size['width'] > 0 && $size['height'] > 0 ? ' width="' . esc_attr( (string) $size['width'] ) . '" height="' . esc_attr( (string) $size['height'] ) . '"' : '';
            // Without a text it is decoration, as an image with an empty alt text.
            $output .= '' !== $image['alt'] ? ' aria-label="' . esc_attr( $image['alt'] ) . '"' : ' aria-hidden="true"';
            $output .= '' !== $style ? ' style="' . esc_attr( $style ) . '"' : '';
            return $output . ' muted playsinline preload="metadata"></video>';
        }

        /**
         * What the script reads from the frame of two videos.
         *
         * @since 1.2.6
         *
         * @param array $attributes Block attributes.
         * @return string Attributes for the frame, or an empty string with both options off.
         */
        public static function frame_attributes( array $attributes ): string {
            return ( true === ( $attributes['videoAutoplay'] ?? false ) ? ' data-video-autoplay=""' : '' )
                . ( true === ( $attributes['videoLoop'] ?? false ) ? ' data-video-loop=""' : '' );
        }

        /**
         * Renders the button that plays and pauses both videos. The script shows it: without one it would do nothing.
         *
         * @since 1.2.6
         *
         * @param string $play  Its name while the videos stand still.
         * @param string $pause Its name while they play.
         * @return string The button.
         */
        public static function render_button( string $play, string $pause ): string {
            $play = esc_attr( $play );
            return '<button type="button" class="gslider-before-after-play" aria-label="' . $play . '" data-label-play="' . $play . '" data-label-pause="' . esc_attr( $pause ) . '" hidden>'
                . '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="is-play" d="M8 5v14l11-7z"/><path class="is-pause" d="M8 5v14M16 5v14"/></svg></button>';
        }
    }
}
