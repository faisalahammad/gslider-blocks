<?php
/**
 * Names the controls of the Image Slider in the language of the site.
 *
 * @package GSlider\Blocks\ImageSlider
 * @since   1.2.5
 */

namespace GSlider\Blocks\ImageSlider;

use GSlider\Carousel\RequestContext;
use GSlider\Carousel\RuntimeLabels;
use GSlider\Interfaces\Registrable;
use GSlider\Traits\SingletonTrait;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( SliderLabels::class, false ) ) {

	/**
	 * Translates the English names that save() writes when the block renders,
	 * so sliders of every version have them without being saved again.
	 *
	 * @since 1.2.5
	 */
	class SliderLabels implements Registrable {

		use SingletonTrait;

		/**
		 * Registers the render filter.
		 *
		 * After the default priority: other filters of this block find its
		 * arrows by the exact markup that save() prints, with the English names.
		 *
		 * @since 1.2.5
		 *
		 * @return void
		 */
		public function register(): void {
			add_filter( 'render_block_gslider-blocks/image-slider', array( $this, 'translate' ), 20, 2 );
		}

		/**
		 * Translates the names in a rendered slider.
		 *
		 * @since 1.2.5
		 *
		 * @param string|null $block_content Rendered block markup.
		 * @param array       $block         Parsed block.
		 * @return string|null
		 */
		public function translate( $block_content, $block = array() ) {
			if ( ! is_string( $block_content ) || ! RequestContext::is_frontend_request() ) {
				return $block_content;
			}

			/**
			 * Filters whether the controls of a slider are named in the site language when it renders.
			 *
			 * @since 1.2.5
			 *
			 * @param bool  $translate Whether to name them. Default true.
			 * @param array $block     Parsed block.
			 */
			if ( ! apply_filters( 'gslider_runtime_labels', true, $block ) ) {
				return $block_content;
			}

			return RuntimeLabels::attach(
				RuntimeLabels::rename( $block_content, array_merge( $this->rules(), $this->thumbnail_rules( $block_content ) ) ),
				'gslider-image-slider-wrapper',
				$this->labels( $block_content, $block )
			);
		}

		/**
		 * The names save() writes, and their translations.
		 *
		 * @since 1.2.5
		 *
		 * @return array<int, array{class: string, from: string, to: string}>
		 */
		private function rules(): array {
			return array(
				array(
					'class' => 'swiper',
					'from'  => 'Image Slider',
					'to'    => __( 'Image Slider', 'gslider-blocks' ),
				),
				array(
					'class' => 'swiper-button-prev',
					'from'  => 'Previous slide',
					'to'    => __( 'Previous slide', 'gslider-blocks' ),
				),
				array(
					'class' => 'swiper-button-next',
					'from'  => 'Next slide',
					'to'    => __( 'Next slide', 'gslider-blocks' ),
				),
				array(
					'class' => 'swiper-pagination',
					'from'  => 'Carousel pagination',
					'to'    => __( 'Carousel pagination', 'gslider-blocks' ),
				),
				array(
					'class' => 'gslider-embed-video-play',
					'from'  => 'Play video',
					'to'    => __( 'Play video', 'gslider-blocks' ),
				),
			);
		}

		/**
		 * The names save() writes for the strip of thumbnails, and their translations.
		 *
		 * A thumbnail has the text of its slide, or a number where there is none.
		 *
		 * @since 1.2.5
		 *
		 * @param string $html Rendered block markup.
		 * @return array<int, array{class: string, from: string, to: string}>
		 */
		private function thumbnail_rules( string $html ): array {
			$count = substr_count( $html, 'gslider-newsroom-queue-item' );
			if ( ! $count ) {
				return array();
			}
			$rules = array(
				array(
					'class' => 'gslider-post-thumbs',
					'from'  => 'Slide thumbnails',
					'to'    => __( 'Slide thumbnails', 'gslider-blocks' ),
				),
			);
			/* translators: %d: number of the slide. */
			$name = __( 'Slide %d', 'gslider-blocks' );
			for ( $number = 1; $number <= $count; $number++ ) {
				$rules[] = array(
					'class' => 'gslider-newsroom-queue-item',
					'from'  => 'Slide ' . $number,
					'to'    => sprintf( $name, $number ),
				);
			}
			return $rules;
		}

		/**
		 * The names Swiper gives when it starts, and those of the play/pause
		 * button when the slider has one. A later feature adds its keys here.
		 *
		 * @since 1.2.5
		 *
		 * @param string $block_content Rendered block markup.
		 * @param array  $block         Parsed block.
		 * @return array<string, string>
		 */
		private function labels( string $block_content, array $block ): array {
			$labels = array(
				'prev'   => __( 'Previous slide', 'gslider-blocks' ),
				'next'   => __( 'Next slide', 'gslider-blocks' ),
				'first'  => __( 'This is the first slide', 'gslider-blocks' ),
				'last'   => __( 'This is the last slide', 'gslider-blocks' ),
				/* translators: %s: number of the slide. */
				'bullet' => sprintf( __( 'Go to slide %s', 'gslider-blocks' ), '{{index}}' ),
				/* translators: 1: current slide number, 2: number of slides. */
				'slide'  => sprintf( __( 'Slide %1$s of %2$s', 'gslider-blocks' ), '{{index}}', '{{slidesLength}}' ),
			);

			// save() prints the button without a name; the view script adds one to an older slider.
			if ( false !== strpos( $block_content, '<button type="button" class="gslider-play-pause' ) || RuntimePlayPause::applies( $block_content, $block ) ) {
				$labels['pause'] = __( 'Pause carousel', 'gslider-blocks' );
				$labels['play']  = __( 'Play carousel', 'gslider-blocks' );
			}

			return $labels;
		}
	}
}
