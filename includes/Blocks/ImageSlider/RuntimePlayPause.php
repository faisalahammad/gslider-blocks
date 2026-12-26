<?php
/**
 * Asks for a play/pause button on sliders that were saved without the choice.
 *
 * @package GSlider\Blocks\ImageSlider
 * @since   1.2.5
 */

namespace GSlider\Blocks\ImageSlider;

use GSlider\Carousel\RequestContext;
use GSlider\Carousel\WrapperAttribute;
use GSlider\Interfaces\Registrable;
use GSlider\Traits\SingletonTrait;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( RuntimePlayPause::class, false ) ) {

	/**
	 * Marks a slider with autoplay that was saved before the button existed.
	 * The view script adds the button to it.
	 *
	 * The markup is the same as that of a slider whose author turned the button
	 * off. Only the attributes of the block tell them apart.
	 *
	 * @since 1.2.5
	 */
	class RuntimePlayPause implements Registrable {

		use SingletonTrait;

		/**
		 * Registers the render filter.
		 *
		 * @since 1.2.5
		 *
		 * @return void
		 */
		public function register(): void {
			add_filter( 'render_block_gslider-blocks/image-slider', array( $this, 'mark' ), 20, 2 );
		}

		/**
		 * Marks the wrapper of a slider that gets the button.
		 *
		 * @since 1.2.5
		 *
		 * @param string|null $block_content Rendered block markup.
		 * @param array       $block         Parsed block.
		 * @return string|null
		 */
		public function mark( $block_content, $block = array() ) {
			if ( ! is_string( $block_content ) || ! RequestContext::is_frontend_request() || ! self::applies( $block_content, $block ) ) {
				return $block_content;
			}

			return WrapperAttribute::add( $block_content, 'gslider-image-slider-wrapper', 'data-play-pause', 'auto' );
		}

		/**
		 * Whether a slider gets the button when it renders: it has autoplay or is
		 * a marquee, it has slides, and its author never used the switch.
		 *
		 * @since 1.2.5
		 *
		 * @param string $block_content Rendered block markup.
		 * @param array  $block         Parsed block.
		 * @return bool
		 */
		public static function applies( string $block_content, array $block ): bool {
			$attributes = $block['attrs'] ?? array();
			$moves      = true === ( $attributes['autoplay'] ?? false ) || 'marquee' === ( $attributes['carouselMode'] ?? '' );
			if ( ! $moves || array_key_exists( 'showPlayPause', $attributes ) ) {
				return false;
			}
			// All slides can be hidden.
			if ( false === strpos( $block_content, '<div class="swiper-slide"' ) ) {
				return false;
			}

			/**
			 * Filters whether a slider with autoplay that was saved before 1.2.5 gets a play/pause button.
			 *
			 * @since 1.2.5
			 *
			 * @param bool  $add   Whether to add it. Default true.
			 * @param array $block Parsed block.
			 */
			return (bool) apply_filters( 'gslider_runtime_play_pause', true, $block );
		}
	}
}
