<?php
/**
 * An attribute that a slider's wrapper gets when the page renders.
 *
 * @package GSlider\Carousel
 * @since   1.2.5
 */

namespace GSlider\Carousel;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( WrapperAttribute::class, false ) ) {

	/**
	 * Writes an attribute on the wrapper of a rendered slider.
	 *
	 * @since 1.2.5
	 */
	class WrapperAttribute {

		/**
		 * Writes an attribute on the first element with a class.
		 *
		 * @since 1.2.5
		 *
		 * @param string      $html          Rendered markup.
		 * @param string      $wrapper_class Class of the slider's wrapper.
		 * @param string      $name          Name of the attribute.
		 * @param string|bool $value         Its value, or true for one without a value.
		 * @return string The markup, unchanged when no element has the class.
		 */
		public static function add( string $html, string $wrapper_class, string $name, $value ): string {
			$processor = new \WP_HTML_Tag_Processor( $html );
			while ( $processor->next_tag() ) {
				// has_class() came with WordPress 6.4. The copy in the unit tests is older.
				$class = $processor->get_attribute( 'class' );
				if (
					is_string( $class ) &&
					in_array( $wrapper_class, preg_split( '/\s+/', $class ), true )
				) {
					$processor->set_attribute( $name, $value );
					return $processor->get_updated_html();
				}
			}

			return $html;
		}
	}
}
