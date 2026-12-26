<?php
/**
 * Reads the styles of sliders that WordPress filtered on save.
 *
 * @package GSlider\Blocks\ImageSlider
 * @since   1.2.5
 */

namespace GSlider\Blocks\ImageSlider;

use GSlider\Interfaces\Registrable;
use GSlider\Traits\SingletonTrait;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( FilteredStyle::class, false ) ) {

	/**
	 * Turns two entities in the stored style of the Image Slider back.
	 *
	 * For a user without the unfiltered_html capability WordPress filters each
	 * text in the comment of a block, also the generated CSS: ">" is stored as
	 * "&gt;" and "&" as "&amp;". The browser then drops the rules with a child
	 * selector, such as the one that places the pagination.
	 *
	 * @since 1.2.5
	 */
	class FilteredStyle implements Registrable {

		use SingletonTrait;

		/**
		 * The entities and their characters. "&lt;" is not one of them, so the
		 * style never gets a "<", which could close its <style> element.
		 *
		 * @since 1.2.5
		 *
		 * @var array<string, string>
		 */
		private const ENTITIES = array(
			'&gt;'  => '>',
			'&amp;' => '&',
		);

		/**
		 * Registers the filter. It runs for nested blocks too, and before
		 * StyleGenerator cleans the style on render_block.
		 *
		 * @since 1.2.5
		 *
		 * @return void
		 */
		public function register(): void {
			add_filter( 'render_block_data', array( $this, 'decode' ) );
		}

		/**
		 * Decodes the style of a parsed Image Slider.
		 *
		 * @since 1.2.5
		 *
		 * @param array $parsed_block Parsed block that is about to be rendered.
		 * @return array The block, with its style decoded.
		 */
		public function decode( $parsed_block ) {
			if (
				! is_array( $parsed_block ) ||
				'gslider-blocks/image-slider' !== ( $parsed_block['blockName'] ?? null ) ||
				! is_array( $parsed_block['attrs'] ?? null ) ||
				! is_string( $parsed_block['attrs']['blockStyle'] ?? null )
			) {
				return $parsed_block;
			}

			$style = $parsed_block['attrs']['blockStyle'];

			// One pass, so "&amp;gt;" becomes "&gt;" and not ">".
			$decoded = strtr( $style, self::ENTITIES );

			// The generated CSS has no "<". A style with one is left as it is,
			// because a decoded ">" would change what is taken for a tag.
			if ( $decoded === $style || false !== strpos( $style, '<' ) ) {
				return $parsed_block;
			}

			/**
			 * Filters whether the entities in the stored style of an Image Slider are decoded.
			 *
			 * @since 1.2.5
			 *
			 * @param bool  $decode       Whether to decode "&gt;" and "&amp;". Default true.
			 * @param array $parsed_block Parsed block.
			 */
			if ( apply_filters( 'gslider_decode_filtered_block_style', true, $parsed_block ) ) {
				$parsed_block['attrs']['blockStyle'] = $decoded;
			}
			return $parsed_block;
		}
	}
}
