<?php
/**
 * Loads the stylesheets that only some Image Sliders need.
 *
 * @package GSlider\Blocks\ImageSlider
 * @since   1.2.5
 */

namespace GSlider\Blocks\ImageSlider;

use GSlider\Carousel\RequestContext;
use GSlider\Interfaces\Registrable;
use GSlider\Traits\SingletonTrait;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( SliderStyles::class, false ) ) {

	/**
	 * The styles of the Image Slider are in three layers, always in this order:
	 * the base (style.scss, the block's own style handle), the features
	 * (styles/features.scss), and one file for each preset. The base loads as any
	 * block style does. The others load for a slider whose markup has a class of
	 * theirs, so a plain slider does not wait for them. The editor gets all.
	 *
	 * @since 1.2.5
	 */
	class SliderStyles implements Registrable {

		use SingletonTrait;

		const BLOCK = 'gslider-blocks/image-slider';

		const BASE = 'gslider-blocks-image-slider-style';

		const FEATURES_STYLE = 'gslider-blocks-image-slider-features-style';

		/**
		 * What the classes begin with that need the features. A test compares the
		 * list with the rules of features.scss.
		 */
		const FEATURES = array(
			'gslider-image-slider-button',
			'gslider-image-slider-caption-text',
			'has-caption-gradient',
			'has-few-centered',
			'has-names',
			'has-rows',
			'has-text-entrance',
			'has-thumb-strip',
			'is-auto-width',
			'is-caption-below',
			'is-caption-hover',
			'is-caption-split',
			'is-direction-vertical',
			'is-effect-curtain',
			'is-effect-lineup',
			'is-effect-mosaic',
			'is-effect-ring',
			'is-effect-rise',
			'is-effect-slices',
			'is-effect-taper',
			'is-mode-unfold',
			'is-vertical-',
		);

		/**
		 * Registers the hooks: after the blocks are registered, and after the other
		 * filters of the block, which look for the slider and not for a stylesheet.
		 *
		 * @since 1.2.5
		 *
		 * @return void
		 */
		public function register(): void {
			add_action( 'init', array( $this, 'find_right_to_left_file' ), 20 );
			add_action( 'init', array( $this, 'add_all_in_admin' ), 20 );
			add_filter( 'render_block_' . self::BLOCK, array( $this, 'load' ), 30 );
		}

		/**
		 * Lets WordPress find the right-to-left file of the base. It looks for a name
		 * with `.min.css` in it, which is right for its own blocks only, and so links
		 * the left-to-right file where the styles are too large to print in the page.
		 *
		 * @since 1.2.5
		 *
		 * @return void
		 */
		public function find_right_to_left_file(): void {
			if ( isset( wp_styles()->registered[ self::BASE ] ) ) {
				wp_style_add_data( self::BASE, 'suffix', '' );
			}
		}

		/**
		 * Gives the editor every file: an author can choose anything there.
		 *
		 * @since 1.2.5
		 *
		 * @return void
		 */
		public function add_all_in_admin(): void {
			if ( ! is_admin() ) {
				return;
			}

			$files = glob( self::folder() . 'preset-*.css' );
			$names = array( 'features' );
			foreach ( $files ? $files : array() as $file ) {
				if ( '-rtl.css' !== substr( $file, -8 ) ) {
					$names[] = basename( $file, '.css' );
				}
			}
			$this->add( $names );
		}

		/**
		 * Loads the files that a slider needs.
		 *
		 * @since 1.2.5
		 *
		 * @param string|null $block_content Rendered block markup.
		 * @return string|null The markup, after the stylesheets where the page has printed its own already.
		 */
		public function load( $block_content ) {
			if ( ! is_string( $block_content ) || ! RequestContext::is_frontend_request() ) {
				return $block_content;
			}

			$names = self::names_for( $block_content );
			if ( ! $names ) {
				return $block_content;
			}

			$styles = wp_styles();
			if ( ! in_array( self::BASE, $styles->done, true ) ) {
				array_map( 'wp_enqueue_style', $this->add( $names ) );
				return $block_content;
			}

			// The styles are printed. A link before the slider: the browser waits for it before it paints the slider.
			// The features always, as a later slider that needs them would get them after the preset.
			ob_start();
			$styles->do_items( $this->add( array_unique( array_merge( array( 'features' ), $names ) ) ) );
			return ob_get_clean() . $block_content;
		}

		/**
		 * The files a slider needs, by the classes in its markup.
		 *
		 * @since 1.2.5
		 *
		 * @param string $block_content Rendered block markup.
		 * @return string[] Names, the features first.
		 */
		public static function names_for( string $block_content ): array {
			// The generated styles stand before the wrapper, and name classes too.
			if ( ! preg_match( '/\sclass="[^"]*\bgslider-image-slider-wrapper\b/', $block_content, $wrapper, PREG_OFFSET_CAPTURE ) ) {
				return array();
			}
			$slider = substr( $block_content, $wrapper[0][1] );

			$names = array();
			if ( preg_match( '/\sclass="(?:[^"]*\s)?(?:' . implode( '|', self::FEATURES ) . ')/', $slider ) ) {
				$names[] = 'features';
			}
			if ( preg_match( '/\sclass="(?:[^"]*\s)?is-(preset-[a-z-]+)/', $slider, $preset ) ) {
				$names[] = $preset[1];
			}
			return $names;
		}

		/**
		 * Registers files and puts them in their place: the features after the base,
		 * the presets after the features.
		 *
		 * @since 1.2.5
		 *
		 * @param string[] $names File names without their ending, the features first.
		 * @return string[] Handles of the files that exist.
		 */
		private function add( array $names ): array {
			$styles = wp_styles();
			$base   = $styles->registered[ self::BASE ] ?? null;
			$type   = \WP_Block_Type_Registry::get_instance()->get_registered( self::BLOCK );
			if ( ! $base || ! $type ) {
				return array();
			}

			$handles = array();
			foreach ( $names as $name ) {
				$handle = "gslider-blocks-image-slider-{$name}-style";
				if ( ! isset( $styles->registered[ $handle ] ) ) {
					$file = self::folder() . $name . ( is_rtl() ? '-rtl' : '' ) . '.css';
					if ( ! file_exists( $file ) ) {
						continue;
					}
					wp_register_style( $handle, GSLIDER_PLUGIN_URL . "build/blocks/image-slider/{$name}.css", array( self::BASE ), $base->ver );
					// As WordPress does it for the base: the file of the other direction, and small files inline.
					wp_style_add_data( $handle, 'rtl', 'replace' );
					wp_style_add_data( $handle, 'path', $file );
				}
				$handles[] = $handle;
			}

			$known = array_unique( array_merge( $type->style_handles, $handles ) );
			$ours  = array_filter(
				$known,
				static function ( string $handle ): bool {
					return self::BASE !== $handle && 0 === strpos( $handle, 'gslider-blocks-image-slider-' );
				}
			);
			$first = array_intersect( array( self::FEATURES_STYLE ), $ours );
			$ours  = array_merge( $first, array_diff( $ours, $first ) );

			// WordPress moves the styles of a block to the head in this order.
			$type->style_handles = array_merge( array( self::BASE ), $ours, array_diff( $known, array( self::BASE ), $ours ) );

			// Elsewhere it prints them in the order of the sliders on the page, but dependencies first.
			foreach ( array_diff( $ours, $first ) as $preset ) {
				$styles->registered[ $preset ]->deps = array_merge( array( self::BASE ), $first );
			}

			return $handles;
		}

		/**
		 * The folder of the built files.
		 *
		 * @since 1.2.5
		 *
		 * @return string Path with a slash at its end.
		 */
		private static function folder(): string {
			return GSLIDER_DIR_PATH . 'build/blocks/image-slider/';
		}
	}
}
