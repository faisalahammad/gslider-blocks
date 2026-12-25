<?php
/**
 * Shared click-to-load video facade.
 *
 * Prints the facade markup that src/carousel/embedVideo.js turns into a
 * player on click: a box with the provider and the video ID, and a play
 * button. Nothing loads from a video host until the visitor presses play.
 * It also reads a video link (YouTube, Vimeo or a video file), the same way
 * parseVideo() does in embedVideo.js.
 *
 * @package GSlider\Carousel
 * @since   1.2.4
 */

namespace GSlider\Carousel;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( EmbedVideoBuilder::class, false ) ) {

    /**
     * Builds the click-to-load video facade of a carousel block.
     *
     * @since 1.2.4
     */
    class EmbedVideoBuilder {

        /**
         * Extensions of the video files the facade plays.
         *
         * @since 1.2.4
         *
         * @var string[]
         */
        private const FILE_EXTENSIONS = array( 'mp4', 'm4v', 'webm', 'ogv', 'ogg', 'mov' );

        /**
         * The provider and ID of a video link: YouTube (watch, short, embed or
         * youtu.be links), Vimeo (with the hash of an unlisted video, as
         * `id/hash`) or a video file (its URL is the ID). Mirrors parseVideo().
         *
         * @since 1.2.4
         *
         * @param string $value Video link.
         * @return array{type: string, id: string}|null Provider and ID, or null.
         */
        public static function parse( string $value ): ?array {
            $url   = trim( $value );
            $parts = wp_parse_url( $url );
            if ( ! is_array( $parts ) || empty( $parts['host'] ) || ! in_array( strtolower( $parts['scheme'] ?? '' ), array( 'http', 'https' ), true ) ) {
                return null;
            }
            $host = (string) preg_replace( '/^(www|m)\./', '', strtolower( $parts['host'] ) );
            $path = array_values( array_filter( explode( '/', (string) ( $parts['path'] ?? '' ) ), 'strlen' ) );
            $args = array();
            parse_str( (string) ( $parts['query'] ?? '' ), $args );

            $id = '';
            if ( 'youtu.be' === $host ) {
                $id = (string) ( $path[0] ?? '' );
            } elseif ( in_array( $host, array( 'youtube.com', 'youtube-nocookie.com', 'music.youtube.com' ), true ) ) {
                if ( 'watch' === ( $path[0] ?? '' ) ) {
                    $id = is_string( $args['v'] ?? null ) ? $args['v'] : '';
                } elseif ( in_array( $path[0] ?? '', array( 'embed', 'shorts', 'live', 'v' ), true ) ) {
                    $id = (string) ( $path[1] ?? '' );
                }
            }
            if ( '' !== $id ) {
                return 1 === preg_match( '/^[\w-]{11}$/', $id ) ? array( 'type' => 'youtube', 'id' => $id ) : null;
            }

            if ( 'vimeo.com' === $host || 'player.vimeo.com' === $host ) {
                $numbers  = array_values( array_filter( $path, 'ctype_digit' ) );
                $video_id = (string) ( $numbers[0] ?? '' );
                if ( '' === $video_id ) {
                    return null;
                }
                $after = (string) ( $path[ (int) array_search( $video_id, $path, true ) + 1 ] ?? '' );
                $hash  = is_string( $args['h'] ?? null ) ? $args['h'] : ( 1 === preg_match( '/^[\da-f]+$/', $after ) ? $after : '' );
                $id    = '' !== $hash ? $video_id . '/' . $hash : $video_id;
                return 1 === preg_match( '/^\d+(\/[\da-f]+)?$/', $id ) ? array( 'type' => 'vimeo', 'id' => $id ) : null;
            }

            $extension = strtolower( pathinfo( (string) ( $parts['path'] ?? '' ), PATHINFO_EXTENSION ) );
            if ( in_array( $extension, self::FILE_EXTENSIONS, true ) && 1 !== preg_match( '/[\s"\'<>]/', $url ) ) {
                return array(
                    'type' => 'file',
                    'id'   => esc_url_raw( $url ),
                );
            }
            return null;
        }

        /**
         * The facade: a box carrying the provider and the video ID, and a play
         * button with the given accessible name. The caller places it over its
         * own poster image, or passes one in `$poster`.
         *
         * @since 1.2.4
         *
         * @param array{type: string, id: string} $video  Parsed video, from parse().
         * @param string                          $label  Accessible name of the play button.
         * @param string                          $class  Extra class of the box.
         * @param string                          $poster Poster image HTML, already escaped.
         * @return string Escaped HTML, or an empty string for a malformed video.
         */
        public static function render( array $video, string $label, string $class = '', string $poster = '' ): string {
            $type = (string) ( $video['type'] ?? '' );
            $id   = (string) ( $video['id'] ?? '' );
            if ( ! in_array( $type, array( 'youtube', 'vimeo', 'file' ), true ) || '' === $id ) {
                return '';
            }
            $classes = trim( 'gslider-embed-video ' . sanitize_html_class( $class ) );
            return '<div class="' . esc_attr( $classes ) . '" data-embed-type="' . esc_attr( $type ) . '" data-embed-id="' . esc_attr( $id ) . '">'
                . $poster
                . '<button type="button" class="gslider-embed-video-play" aria-label="' . esc_attr( $label ) . '"></button>'
                . '</div>';
        }
    }
}
