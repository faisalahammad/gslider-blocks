<?php
/**
 * Names of the slider controls, given when the page renders.
 *
 * A static block saves English names in post content. A translated one there
 * would make the block invalid for an editor who uses another language, so
 * the names are translated when the block renders.
 *
 * @package GSlider\Carousel
 * @since   1.2.5
 */

namespace GSlider\Carousel;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( RuntimeLabels::class, false ) ) {

	/**
	 * Replaces saved names and hands the view script the ones it needs.
	 *
	 * @since 1.2.5
	 */
	class RuntimeLabels {

		/**
		 * Attribute that src/carousel/labels.ts reads.
		 *
		 * @since 1.2.5
		 * @var string
		 */
		const ATTRIBUTE = 'data-gslider-labels';

		/**
		 * Replaces the `aria-label` of elements that still have the saved text.
		 *
		 * A name that was set some other way is never overwritten.
		 *
		 * @since 1.2.5
		 *
		 * @param string                                                $html  Rendered markup.
		 * @param array<int, array{class: string, from: string, to: string}> $rules Class of the element, its saved name and the new one.
		 * @return string The markup, unchanged when no rule matches.
		 */
		public static function rename( string $html, array $rules ): string {
			$rules = array_filter(
				$rules,
				static function ( $rule ) {
					return $rule['from'] !== $rule['to'];
				}
			);
			if ( ! $rules ) {
				return $html;
			}

			$processor = new \WP_HTML_Tag_Processor( $html );
			$renamed   = false;
			while ( $processor->next_tag() ) {
				$label = $processor->get_attribute( 'aria-label' );
				$class = $processor->get_attribute( 'class' );
				if ( ! is_string( $label ) || ! is_string( $class ) ) {
					continue;
				}
				$classes = preg_split( '/\s+/', $class );
				foreach ( $rules as $rule ) {
					if ( $label === $rule['from'] && in_array( $rule['class'], $classes, true ) ) {
						$processor->set_attribute( 'aria-label', $rule['to'] );
						$renamed = true;
						break;
					}
				}
			}

			return $renamed ? $processor->get_updated_html() : $html;
		}

		/**
		 * Writes the names the view script needs on the first element with a class.
		 *
		 * @since 1.2.5
		 *
		 * @param string                $html          Rendered markup.
		 * @param string                $wrapper_class Class of the slider's wrapper.
		 * @param array<string, string> $labels        Names by key.
		 * @return string The markup, unchanged without names or when no element has the class.
		 */
		public static function attach( string $html, string $wrapper_class, array $labels ): string {
			if ( ! $labels ) {
				return $html;
			}
			// No quote and no entity in the JSON itself, as in LightboxLabels.
			$json = wp_json_encode( $labels, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_QUOT | JSON_HEX_APOS );

			return is_string( $json ) ? WrapperAttribute::add( $html, $wrapper_class, self::ATTRIBUTE, $json ) : $html;
		}
	}
}
