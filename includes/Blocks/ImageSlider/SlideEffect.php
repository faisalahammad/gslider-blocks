<?php
/**
 * Effects of the Image Slider that show one slide at a time.
 *
 * @package GSlider\Blocks\ImageSlider
 * @since   1.2.5
 */

namespace GSlider\Blocks\ImageSlider;

use GSlider\Carousel\CarouselEffect;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( SlideEffect::class, false ) ) {

	/**
	 * Tells how the slider runs for a stored effect and number of columns.
	 *
	 * The saved markup holds the values as they were chosen. The view script and
	 * the editor have the same rule in slideEffect.ts.
	 *
	 * @since 1.2.5
	 */
	class SlideEffect {

		/**
		 * Effects that show one slide at a time. Any other is left as it is.
		 *
		 * @since 1.2.5
		 *
		 * @var string[]
		 */
		private const SINGLE_SLIDE_EFFECTS = [ 'fade', 'flip', 'cube', 'cards', 'creative', 'curtain', 'rise', 'slices' ];

		/**
		 * Resolves the effect the slider runs with.
		 *
		 * @since 1.2.5
		 *
		 * @param mixed $effect  Chosen effect.
		 * @param mixed $columns Number of columns per device.
		 * @return mixed `slide` for an effect that needs one column on every device and
		 *               has more. Any other effect as it came.
		 */
		public static function resolve( $effect, $columns ) {
			if ( ! in_array( $effect, self::SINGLE_SLIDE_EFFECTS, true ) ) {
				return $effect;
			}
			// The shared rule reads whole numbers, so 1.2 columns, which show a part of the next slide, count as one.
			foreach ( is_array( $columns ) ? $columns : [] as $count ) {
				if ( is_numeric( $count ) && $count > 1 ) {
					return 'slide';
				}
			}
			return CarouselEffect::shows_one_per_view( [ 'carouselPerColumn' => $columns ] ) ? $effect : 'slide';
		}

		/**
		 * Whether the slider shows one slide at a time because of its effect.
		 *
		 * @since 1.2.5
		 *
		 * @param mixed $effect  Chosen effect.
		 * @param mixed $columns Number of columns per device.
		 * @return bool
		 */
		public static function shows_single_slide( $effect, $columns ): bool {
			return in_array( self::resolve( $effect, $columns ), self::SINGLE_SLIDE_EFFECTS, true );
		}

		/**
		 * Whether saved Swiper settings show one slide at a time because of the effect.
		 *
		 * @since 1.2.5
		 *
		 * @param string $json Settings as the wrapper holds them.
		 * @return bool
		 */
		public static function settings_show_single_slide( string $json ): bool {
			$settings = json_decode( $json, true );
			if ( ! is_array( $settings ) ) {
				return false;
			}

			$columns = [];
			foreach ( [
				'Mobile'  => 0,
				'Tablet'  => 768,
				'Desktop' => 1025,
			] as $device => $width ) {
				$columns[ $device ] = $settings['breakpoints'][ $width ]['slidesPerView'] ?? null;
			}
			return self::shows_single_slide( $settings['effect'] ?? 'slide', $columns );
		}
	}
}
