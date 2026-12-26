<?php
/**
 * Puts the icon back into custom arrows that were saved without it.
 *
 * @package GSlider\Blocks\ImageSlider
 * @since   1.2.5
 */

namespace GSlider\Blocks\ImageSlider;

use GSlider\Carousel\IconMarkup;
use GSlider\Interfaces\Registrable;
use GSlider\Traits\SingletonTrait;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( ArrowIcons::class, false ) ) {

	/**
	 * Fills empty custom arrows of the Image Slider when the block is rendered.
	 *
	 * The save() of the block prints an inline SVG in each custom arrow. For a
	 * user without the unfiltered_html capability WordPress removes it, and a
	 * slider that was saved before the editor had its icon library has none
	 * either. The visitor then sees an empty box. The attributes still name the
	 * icon, so it is drawn from them.
	 *
	 * @since 1.2.5
	 */
	class ArrowIcons implements Registrable {

		use SingletonTrait;

		/**
		 * Option with the drawings of the icons in use, so the icon library, a
		 * file of 2 MB, is read once per icon and version of the plugin.
		 *
		 * @since 1.2.5
		 *
		 * @var string
		 */
		const OPTION = 'gslider_arrow_icons';

		/**
		 * How many unknown names the option keeps. The names come from post
		 * content, so without a limit a user could make the option grow.
		 *
		 * @since 1.2.5
		 *
		 * @var int
		 */
		const MAX_UNKNOWN = 20;

		/**
		 * The arrows: the start of each element as save() prints it, the
		 * attribute with its icon and the default of that attribute.
		 *
		 * @since 1.2.5
		 *
		 * @var array<int, array<string, string>>
		 */
		private const ARROWS = array(
			array(
				'class'     => 'swiper-button-prev',
				'label'     => 'Previous slide',
				'attribute' => 'navigationArrowsIconLeft',
				'default'   => 'arrow-left',
			),
			array(
				'class'     => 'swiper-button-next',
				'label'     => 'Next slide',
				'attribute' => 'navigationArrowsIconRight',
				'default'   => 'arrow-right',
			),
		);

		/**
		 * Icons that save() draws itself and not from the library: ALIGN_SHAPES
		 * of src/utils/savedIcon.tsx. Each is 18 wide and 12 high.
		 *
		 * @since 1.2.5
		 *
		 * @var array<string, string>
		 */
		private const ALIGN_PATHS = array(
			'align-center'  => 'M4 2H14V0H4V2ZM0 7H18V5H0V7ZM4 12H14V10H4V12Z',
			'align-left'    => 'M10 2H0V0H10V2ZM18 7H0V5H18V7ZM10 12H0V10H10V12Z',
			'align-right'   => 'M8 2H18V0H8V2ZM0 7H18V5H0V7ZM8 12H18V10H8V12Z',
			'align-justify' => 'M0 0H18V2H0V0ZM0 5.00001H18V7.00001H0V5.00001ZM0 10H18V12H0V10Z',
		);

		/**
		 * Registers the render filter.
		 *
		 * @since 1.2.5
		 *
		 * @return void
		 */
		public function register(): void {
			add_filter( 'render_block_gslider-blocks/image-slider', array( $this, 'fill' ), 10, 2 );
		}

		/**
		 * Fills the empty custom arrows of a rendered slider.
		 *
		 * @since 1.2.5
		 *
		 * @param string|null $block_content Rendered block markup.
		 * @param array       $block         Parsed block.
		 * @return string|null The markup, unchanged when no arrow is empty.
		 */
		public function fill( $block_content, $block = array() ) {
			$attributes = $block['attrs'] ?? array();

			if (
				! is_string( $block_content )
				|| ! is_array( $attributes )
				|| empty( $attributes['navigationArrowsIconSwitcher'] )
				|| false === strpos( $block_content, 'gslider-navigation-custom-icon-wrapper' )
			) {
				return $block_content;
			}

			/**
			 * Filters whether empty custom arrows of the Image Slider get their icon.
			 *
			 * @since 1.2.5
			 *
			 * @param bool  $fill  Whether to fill them. Default true.
			 * @param array $block Parsed block.
			 */
			if ( ! apply_filters( 'gslider_image_slider_fill_arrow_icons', true, $block ) ) {
				return $block_content;
			}

			foreach ( self::ARROWS as $arrow ) {
				$block_content = $this->fill_arrow( $block_content, $attributes, $arrow );
			}
			return $block_content;
		}

		/**
		 * Fills one of the two arrows, where it is empty.
		 *
		 * @since 1.2.5
		 *
		 * @param string                $html       Block markup.
		 * @param array                 $attributes Attributes of the block that are set.
		 * @param array<string, string> $arrow      Entry of self::ARROWS.
		 * @return string
		 */
		private function fill_arrow( string $html, array $attributes, array $arrow ): string {
			$name = $arrow['attribute'];

			// save() prints the image only when it has an address, else the icon.
			if ( 'image' === ( $attributes[ $name . 'Align' ] ?? 'icon' ) && ! empty( $attributes[ $name . 'ImageUrl' ] ) ) {
				return $html;
			}

			// The two forms save() has printed since 1.1.6, the second one after
			// WordPress before 7.1 took tabindex out.
			$forms = array();
			foreach ( array( ' tabindex="0"', '' ) as $tabindex ) {
				$start           = '<div class="' . $arrow['class'] . '" role="button"' . $tabindex . ' aria-label="' . $arrow['label'] . '">';
				$forms[ $start ] = $start . '</div>';
			}

			foreach ( $forms as $start => $empty ) {
				if ( false === strpos( $html, $empty ) ) {
					continue;
				}
				$icon = $this->icon( $attributes[ $name ] ?? $arrow['default'] );
				if ( '' === $icon ) {
					return $html;
				}
				$html = str_replace( $empty, $start . $icon . '</div>', $html );
			}
			return $html;
		}

		/**
		 * Returns the markup of an icon.
		 *
		 * @since 1.2.5
		 *
		 * @param mixed $icon Value of the icon attribute, such as "angle-left" or "fas fa-angle-left".
		 * @return string SVG markup, or an empty string for an unknown icon.
		 */
		private function icon( $icon ): string {
			if ( ! is_string( $icon ) ) {
				return '';
			}
			$name = str_replace( array( 'far ', 'fas ', 'fab ', 'fa-', 'fa ' ), '', $icon );
			if ( ! preg_match( '/^[a-z0-9-]{1,64}$/', $name ) ) {
				return '';
			}

			$default = IconMarkup::resolve( array( 'icon' => $name ), 'icon', '' );
			if ( '' !== $default ) {
				return $default;
			}

			if ( isset( self::ALIGN_PATHS[ $name ] ) ) {
				return '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="12" viewBox="0 0 18 12" aria-hidden="true" focusable="false"><path d="' . self::ALIGN_PATHS[ $name ] . '"></path></svg>';
			}

			$drawing = $this->drawing( $name );
			if ( ! $drawing ) {
				return '';
			}
			return sprintf(
				'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %1$s %2$s" aria-hidden="true" focusable="false"><path d="%3$s"></path></svg>',
				esc_attr( (string) $drawing['width'] ),
				esc_attr( (string) $drawing['height'] ),
				esc_attr( $drawing['path'] )
			);
		}

		/**
		 * Returns the drawing of an icon of the library.
		 *
		 * @since 1.2.5
		 *
		 * @param string $name Name of the icon.
		 * @return array{width: int, height: int, path: string}|array{} Empty for an unknown icon.
		 */
		private function drawing( string $name ): array {
			$stored = get_option( self::OPTION );
			if ( ! is_array( $stored ) || GSLIDER_VERSION !== ( $stored['version'] ?? '' ) || ! is_array( $stored['icons'] ?? null ) ) {
				$stored = array(
					'version' => GSLIDER_VERSION,
					'icons'   => array(),
				);
			}

			if ( isset( $stored['icons'][ $name ] ) ) {
				return $stored['icons'][ $name ];
			}

			// An unknown name is kept too, as an empty entry, so that it does
			// not read the file on every view. The library limits the known ones.
			$drawing = $this->read_drawing( $name );
			$unknown = count( $stored['icons'] ) - count( array_filter( $stored['icons'] ) );
			if ( $drawing || $unknown < self::MAX_UNKNOWN ) {
				$stored['icons'][ $name ] = $drawing;
				update_option( self::OPTION, $stored, false );
			}
			return $drawing;
		}

		/**
		 * Reads the drawing of an icon from the file of the icon library.
		 *
		 * @since 1.2.5
		 *
		 * @param string $name Name of the icon.
		 * @return array{width: int, height: int, path: string}|array{} Empty for an unknown icon.
		 */
		private function read_drawing( string $name ): array {
			$library = wp_json_file_decode( GSLIDER_DIR_PATH . 'assets/icon-library/font-awesome.json', array( 'associative' => true ) );
			$shapes  = $library[ $name ]['svg'] ?? array();
			// The same choice as in src/utils/savedIcon.tsx.
			$shape = $shapes['brands'] ?? $shapes['solid'] ?? array();
			if ( empty( $shape['path'] ) || ! is_string( $shape['path'] ) ) {
				return array();
			}
			return array(
				'width'  => (int) $shape['width'],
				'height' => (int) $shape['height'],
				'path'   => $shape['path'],
			);
		}
	}
}
