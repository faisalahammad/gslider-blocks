<?php
/**
 * Names the background video button of the Base slider in the site language.
 *
 * @package GSlider\Blocks\Base
 * @since   1.2.5
 */

namespace GSlider\Blocks\Base;

use GSlider\Carousel\RuntimeLabels;
use GSlider\Interfaces\Registrable;
use GSlider\Traits\SingletonTrait;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( VideoLabels::class, false ) ) {

	/**
	 * Hands the view script the names of the video button when the block renders.
	 *
	 * @since 1.2.5
	 */
	class VideoLabels implements Registrable {

		use SingletonTrait;

		/**
		 * Registers the render filter.
		 *
		 * @since 1.2.5
		 *
		 * @return void
		 */
		public function register(): void {
			add_filter( 'render_block_gslider-blocks/base', array( $this, 'translate' ) );
		}

		/**
		 * Writes the names on the wrapper of a slider that has a video.
		 *
		 * @since 1.2.5
		 *
		 * @param string|null $block_content Rendered block markup.
		 * @return string|null
		 */
		public function translate( $block_content ) {
			if ( ! is_string( $block_content ) || false === strpos( $block_content, 'gslider-video-toggle' ) ) {
				return $block_content;
			}

			return RuntimeLabels::attach(
				$block_content,
				'gslider-base-wrapper',
				array(
					'playVideo'  => __( 'Play video', 'gslider-blocks' ),
					'pauseVideo' => __( 'Pause video', 'gslider-blocks' ),
				)
			);
		}
	}
}
