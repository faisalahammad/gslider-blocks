<?php
/**
 * Translated labels of the lightbox.
 *
 * The lightbox library brings English texts only. Its translated ones are
 * printed on the wrapper of a slider when the page renders, never saved in
 * post content, so they follow the language of the site.
 *
 * @package GSlider\Carousel
 * @since   1.2.5
 */

namespace GSlider\Carousel;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( LightboxLabels::class, false ) ) {

	/**
	 * Prints the labels of the lightbox on the wrapper of a slider.
	 *
	 * @since 1.2.5
	 */
	class LightboxLabels {

		/**
		 * Attribute that src/carousel/lightbox.js reads.
		 *
		 * @since 1.2.5
		 * @var string
		 */
		const ATTRIBUTE = 'data-gslider-lightbox-labels';

		/**
		 * Returns the labels, by the names the library has for them.
		 *
		 * Each source text is the library's own English text, word for word.
		 *
		 * @since 1.2.5
		 *
		 * @return array<string, string>
		 */
		public static function labels(): array {
			return array(
				'dialog'           => __( 'Media viewer', 'gslider-blocks' ),
				'close'            => __( 'Close', 'gslider-blocks' ),
				'previous'         => __( 'Previous', 'gslider-blocks' ),
				'next'             => __( 'Next', 'gslider-blocks' ),
				'loading'          => __( 'Loading', 'gslider-blocks' ),
				'error'            => __( 'This item could not be loaded.', 'gslider-blocks' ),
				'retry'            => __( 'Try again', 'gslider-blocks' ),
				'toolbar'          => __( 'Viewer controls', 'gslider-blocks' ),
				'playVideo'        => __( 'Play video', 'gslider-blocks' ),
				/* translators: {text}: title of the video. Keep {text} unchanged. */
				'playVideoNamed'   => __( 'Play video: {text}', 'gslider-blocks' ),
				/* translators: {provider}: name of the video site, such as YouTube. Keep {provider} unchanged. */
				'embedPlayer'      => __( '{provider} video player', 'gslider-blocks' ),
				/* translators: {provider}: name of the video site, such as YouTube. Keep {provider} unchanged. */
				'embedNotice'      => __( 'Playing this video loads content from {provider}.', 'gslider-blocks' ),
				/* translators: {current}: number of the item shown. {total}: number of items. Keep {current} and {total} unchanged. */
				'counter'          => __( '{current} of {total}', 'gslider-blocks' ),
				/* translators: {current}: number of the image shown. {total}: number of items. Keep {current} and {total} unchanged. */
				'imagePosition'    => __( 'Image {current} of {total}', 'gslider-blocks' ),
				/* translators: {current}: number of the video shown. {total}: number of items. Keep {current} and {total} unchanged. */
				'videoPosition'    => __( 'Video {current} of {total}', 'gslider-blocks' ),
				/* translators: {current}: number of the item shown. {total}: number of items. Keep {current} and {total} unchanged. */
				'itemPosition'     => __( 'Item {current} of {total}', 'gslider-blocks' ),
				/* translators: {position}: a text such as "Image 2 of 5". {text}: description of the image. Keep {position} and {text} unchanged. */
				'positionWithText' => __( '{position}: {text}', 'gslider-blocks' ),
				'caption'          => __( 'Caption', 'gslider-blocks' ),
				'thumbnails'       => __( 'Thumbnails', 'gslider-blocks' ),
				'zoomIn'           => __( 'Zoom in', 'gslider-blocks' ),
				'zoomOut'          => __( 'Zoom out', 'gslider-blocks' ),
				'zoomReset'        => __( 'Reset zoom', 'gslider-blocks' ),
				/* translators: {percent}: size of the image as a number, such as 150. Keep {percent} unchanged. */
				'zoomLevel'        => __( 'Zoom {percent}%', 'gslider-blocks' ),
				'panUp'            => __( 'Move image up', 'gslider-blocks' ),
				'panDown'          => __( 'Move image down', 'gslider-blocks' ),
				'panLeft'          => __( 'Move image left', 'gslider-blocks' ),
				'panRight'         => __( 'Move image right', 'gslider-blocks' ),
				'playSlideshow'    => __( 'Play slideshow', 'gslider-blocks' ),
				'pauseSlideshow'   => __( 'Pause slideshow', 'gslider-blocks' ),
				'slideshowStarted' => __( 'Slideshow started', 'gslider-blocks' ),
				'slideshowPaused'  => __( 'Slideshow paused', 'gslider-blocks' ),
				'showThumbnails'   => __( 'Show thumbnails', 'gslider-blocks' ),
				'hideThumbnails'   => __( 'Hide thumbnails', 'gslider-blocks' ),
				'enterFullscreen'  => __( 'Enter fullscreen', 'gslider-blocks' ),
				'exitFullscreen'   => __( 'Exit fullscreen', 'gslider-blocks' ),
			);
		}

		/**
		 * Writes the labels on the first element with a class.
		 *
		 * @since 1.2.5
		 *
		 * @param string $html          Rendered markup.
		 * @param string $wrapper_class Class of the slider's wrapper.
		 * @return string The markup, unchanged when no element has the class.
		 */
		public static function attach( string $html, string $wrapper_class ): string {
			$labels = wp_json_encode( self::labels() );
			if ( ! is_string( $labels ) ) {
				return $html;
			}

			$processor = new \WP_HTML_Tag_Processor( $html );
			while ( $processor->next_tag() ) {
				// has_class() needs WordPress 6.4; the plugin supports 6.3.
				$class = $processor->get_attribute( 'class' );
				if (
					is_string( $class ) &&
					in_array( $wrapper_class, preg_split( '/\s+/', $class ), true )
				) {
					$processor->set_attribute( self::ATTRIBUTE, $labels );
					return $processor->get_updated_html();
				}
			}

			return $html;
		}
	}
}
