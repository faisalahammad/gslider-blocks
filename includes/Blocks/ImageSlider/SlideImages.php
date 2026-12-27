<?php
/**
 * Gives the images of the Image Slider several file sizes to choose from.
 *
 * @package GSlider\Blocks\ImageSlider
 * @since   1.2.5
 */

namespace GSlider\Blocks\ImageSlider;

use GSlider\Carousel\RequestContext;
use GSlider\Carousel\ResponsiveImages;
use GSlider\Interfaces\Registrable;
use GSlider\RestApi\BlockParser;
use GSlider\Traits\SingletonTrait;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( SlideImages::class, false ) ) {

	/**
	 * Adds `srcset` and `sizes` to the slide images when the block is rendered,
	 * and shows the file of the chosen image size.
	 *
	 * The saved markup has the original upload only. Sliders saved before get the
	 * attributes too, with no re-save.
	 *
	 * @since 1.2.5
	 */
	class SlideImages implements Registrable {

		use SingletonTrait;

		/**
		 * Class of the picture of a video. It fills the slide and is cropped, so on a
		 * phone it is drawn wider than the slide.
		 *
		 * @since 1.2.5
		 *
		 * @var string
		 */
		private const POSTER_CLASS = 'gslider-embed-video-poster';

		/**
		 * Class of the strip of thumbnails.
		 *
		 * @since 1.2.5
		 *
		 * @var string
		 */
		private const STRIP_CLASS = 'gslider-post-thumbs';

		/**
		 * Narrowest window of each device, the largest device first.
		 *
		 * @since 1.2.5
		 *
		 * @var array<string, int>
		 */
		private const MIN_WIDTHS = [
			'Desktop' => 1025,
			'Tablet'  => 768,
			'Mobile'  => 0,
		];

		/**
		 * Height of a slide without a setting, from the stylesheet of the block.
		 *
		 * @since 1.2.5
		 *
		 * @var string
		 */
		private const DEFAULT_HEIGHT = 'clamp(250px, 50vh, 500px)';

		/**
		 * Width by height a slide of natural width counts with at least: that of a
		 * 16:9 photo.
		 *
		 * @since 1.2.5
		 *
		 * @var float
		 */
		private const NATURAL_RATIO = 1.78;

		/**
		 * Registers the render filter.
		 *
		 * @since 1.2.5
		 *
		 * @return void
		 */
		public function register(): void {
			add_filter( 'render_block_gslider-blocks/image-slider', [ $this, 'add_file_sizes' ], 10, 2 );
		}

		/**
		 * Adds the attributes to the rendered block.
		 *
		 * @since 1.2.5
		 *
		 * @param string|null $block_content Rendered block markup.
		 * @param array       $block         Parsed block.
		 * @return string|null
		 */
		public function add_file_sizes( $block_content, $block = [] ) {
			if ( ! is_string( $block_content ) || '' === $block_content || ! RequestContext::is_frontend_request() ) {
				return $block_content;
			}

			/**
			 * Filters whether slide images get `srcset`, `sizes` and the chosen image size.
			 *
			 * @since 1.2.5
			 *
			 * @param bool   $enabled       Default true.
			 * @param string $block_content Rendered block markup.
			 * @param array  $block         Parsed block.
			 */
			if ( ! apply_filters( 'gslider_responsive_images', true, $block_content, $block ) ) {
				return $block_content;
			}

			$attributes = is_array( $block['attrs'] ?? null ) ? $block['attrs'] : [];
			$images     = is_array( $attributes['images'] ?? null ) ? $attributes['images'] : [];
			$settings   = $this->settings( $block_content );

			if ( 'unfold' === ( $attributes['carouselMode'] ?? '' ) ) {
				$attributes = $this->unfold_attributes( $attributes );
			}

			// First, because a thumbnail is a `swiper-slide` too, and an image that has a `srcset` is left alone.
			if ( false !== strpos( $block_content, self::STRIP_CLASS ) ) {
				$strip_breakpoints = $this->strip_breakpoints( $attributes );
				$block_content     = ResponsiveImages::add(
					$block_content,
					[
						'items'       => $images,
						'scope_class' => self::STRIP_CLASS,
						'breakpoints' => $strip_breakpoints,
						'sizes'       => $this->side_strip_sizes( $strip_breakpoints, $attributes ),
					]
				);
			}

			$breakpoints = SlideEffect::settings_show_single_slide( $settings ) ? [] : ResponsiveImages::breakpoints_from_settings( $settings );
			$vertical    = $this->is_vertical( $settings ) ? $this->vertical_devices( $attributes ) : [];
			$covers      = $this->covered_boxes( $attributes, array_column( $breakpoints, 'per_view', 'min_width' ), $vertical );
			// Slides one above the other have the full width.
			if ( count( $vertical ) === count( self::MIN_WIDTHS ) ) {
				$breakpoints = [];
			}
			foreach ( $breakpoints as $index => $breakpoint ) {
				if ( in_array( $breakpoint['min_width'], $vertical, true ) ) {
					$breakpoints[ $index ]['per_view'] = 1;
				}
			}

			$args          = [
				'items'       => $images,
				'skip_class'  => self::POSTER_CLASS,
				'breakpoints' => $breakpoints,
				'covers'      => $covers,
				'sizes'       => $this->natural_sizes( $breakpoints, $covers, $attributes, $images ),
				'size'        => $this->image_size( $attributes['imageSize'] ?? 'full' ),
			];
			$block_content = ResponsiveImages::add( $block_content, $args );

			$device_images = $this->device_images( $images );
			if ( ! $device_images ) {
				return $block_content;
			}
			$args['items'] = $device_images;
			$args['sizes'] = $this->natural_sizes( $breakpoints, $covers, $attributes, $device_images );
			return ResponsiveImages::add_sources( $block_content, $args );
		}

		/**
		 * Returns the attributes the Unfold layout uses, as unfold.ts does.
		 *
		 * An open door is nearly as wide as the slider, so the one column in its settings
		 * is right. Its image has the height that is set, and covers the door.
		 *
		 * @since 1.2.5
		 *
		 * @param array $attributes Attributes that are not the default.
		 * @return array
		 */
		private function unfold_attributes( array $attributes ): array {
			$fit = is_array( $attributes['imageFit'] ?? null ) ? $attributes['imageFit'] : [];
			if ( empty( $fit['Desktop'] ) ) {
				$fit['Desktop'] = 'cover';
			}
			$attributes['imageFit'] = $fit;
			unset( $attributes['imageAspectRatio'] );
			return $attributes;
		}

		/**
		 * Returns the images the slides have for tablets and phones.
		 *
		 * @since 1.2.5
		 *
		 * @param array[] $images Slides.
		 * @return array[] Lists of `id` and `url`.
		 */
		private function device_images( array $images ): array {
			$found = [];
			foreach ( $images as $image ) {
				foreach ( [ 'tablet', 'mobile' ] as $device ) {
					if ( is_array( $image ) && ! empty( $image[ "{$device}ImageUrl" ] ) ) {
						$found[] = [
							'id'  => $image[ "{$device}ImageId" ] ?? 0,
							'url' => $image[ "{$device}ImageUrl" ],
						];
					}
				}
			}
			return $found;
		}

		/**
		 * Returns how many thumbnails the strip shows on each device, and their gap.
		 *
		 * An entry that is missing or no number gets the default of its device.
		 *
		 * @since 1.2.5
		 *
		 * @param array $attributes Attributes that are not the default.
		 * @return array[] For `ResponsiveImages::add()`.
		 */
		private function strip_breakpoints( array $attributes ): array {
			$block_name  = 'gslider-blocks/image-slider';
			$defaults    = BlockParser::with_attribute_defaults( $block_name, [] );
			$attributes  = BlockParser::with_attribute_defaults( $block_name, $attributes );
			$breakpoints = [];
			foreach ( self::MIN_WIDTHS as $device => $min_width ) {
				$per_view      = $attributes['thumbnailsPerView'][ $device ] ?? null;
				$gap           = $attributes['thumbnailGap'][ $device ] ?? null;
				$breakpoints[] = [
					'min_width' => $min_width,
					'per_view'  => is_numeric( $per_view ) && $per_view > 0 ? $per_view : ( $defaults['thumbnailsPerView'][ $device ] ?? 1 ),
					'gap'       => is_numeric( $gap ) && $gap >= 0 ? $gap : ( $defaults['thumbnailGap'][ $device ] ?? 0 ),
				];
			}
			return $breakpoints;
		}

		/**
		 * Returns `sizes` for a strip that stands beside the slider on some devices.
		 *
		 * A thumbnail is as wide as the strip there. The rule is the one of
		 * thumbnailSide.ts: a phone has no strip at a side.
		 *
		 * @since 1.2.5
		 *
		 * @param array[] $breakpoints From `strip_breakpoints()`.
		 * @param array   $attributes  Attributes that are not the default.
		 * @return string '' when the strip is below the slider on every device.
		 */
		private function side_strip_sizes( array $breakpoints, array $attributes ): string {
			$defaults = BlockParser::with_attribute_defaults( 'gslider-blocks/image-slider', [] );
			$widths   = [];
			foreach ( [ 'Desktop', 'Tablet' ] as $device ) {
				if (
					true === ( $attributes['showThumbnails'][ $device ] ?? null ) &&
					in_array( $attributes['thumbnailPosition'][ $device ] ?? '', [ 'left', 'right' ], true )
				) {
					$width = $attributes['thumbnailSideWidth'][ $device ] ?? null;

					$widths[ self::MIN_WIDTHS[ $device ] ] = is_numeric( $width ) && $width >= 24 ? $width : ( $defaults['thumbnailSideWidth'][ $device ] ?? 96 );
				}
			}
			if ( ! $widths ) {
				return '';
			}

			$sizes = [];
			foreach ( $breakpoints as $breakpoint ) {
				$min_width = $breakpoint['min_width'];
				$width     = isset( $widths[ $min_width ] ) ? $widths[ $min_width ] . 'px' : ResponsiveImages::sizes( [ [ 'min_width' => 0 ] + $breakpoint ] );

				$sizes[ $min_width ] = $min_width > 0 ? "(min-width: {$min_width}px) {$width}" : $width;
			}
			krsort( $sizes );
			return implode( ', ', $sizes );
		}

		/**
		 * Returns the box around the image on each device where the image covers it.
		 *
		 * The same rules as in the styles of the block: a ratio goes before the
		 * height, and an empty entry follows the next larger device.
		 *
		 * @since 1.2.5
		 *
		 * @param array $attributes Attributes that are not the default.
		 * @param array $per_view   Slides in view by screen width. A slide of natural
		 *                          width has the shape of its image: nothing is covered.
		 * @param int[] $vertical   Screen widths where the slides stand one above the other and
		 *                          share the height of the slider. There is no ratio then.
		 * @return array[] For `ResponsiveImages::sizes()`. Empty when no image covers its box.
		 */
		private function covered_boxes( array $attributes, array $per_view, array $vertical ): array {
			$fits = $this->per_device( $attributes['imageFit'] ?? [] );
			if ( ! in_array( 'cover', $fits, true ) ) {
				return [];
			}

			$ratios  = $this->per_device( $attributes['imageAspectRatio'] ?? [] );
			$heights = $this->per_device( $attributes['layoutHeight'] ?? [], $attributes['layoutHeightUnits'] ?? [] );
			if ( $vertical ) {
				$shared = $this->per_device( $attributes['carouselVerticalHeight'] ?? [], $attributes['carouselVerticalHeightUnits'] ?? [] );
				foreach ( self::MIN_WIDTHS as $device => $min_width ) {
					if ( ! in_array( $min_width, $vertical, true ) ) {
						continue;
					}
					$ratios[ $device ] = '';
					if ( preg_match( '/^(\d+(?:\.\d+)?)([a-z]+)$/', $shared[ $device ], $match ) ) {
						$count              = $per_view[ $min_width ] ?? 1;
						$heights[ $device ] = round( (float) $match[1] / ( is_numeric( $count ) && $count > 1 ? $count : 1 ), 2 ) . $match[2];
					}
				}
			}
			// A percentage has nothing to refer to in a row of doors: lengthOfHeight() in
			// styling/helpers.ts takes the default height for it.
			$is_unfold = 'unfold' === ( $attributes['carouselMode'] ?? '' );
			$boxes     = [];
			foreach ( self::MIN_WIDTHS as $device => $min_width ) {
				$box = [ 'min_width' => $min_width ];
				if ( 'cover' === $fits[ $device ] && 'auto' !== ( $per_view[ $min_width ] ?? '' ) ) {
					if ( preg_match( '#^([1-9]\d*)/([1-9]\d*)$#', $ratios[ $device ], $sides ) ) {
						$box['ratio'] = $sides[1] / $sides[2];
					} elseif ( '' === $heights[ $device ] || ( $is_unfold && '%' === substr( $heights[ $device ], -1 ) ) ) {
						$box['height'] = self::DEFAULT_HEIGHT;
					} elseif ( preg_match( '/^\d+(\.\d+)?(px|vh|vw|em|rem)$/', $heights[ $device ] ) ) {
						$box['height'] = $heights[ $device ];
					}
				}
				$boxes[] = $box;
			}
			return $boxes;
		}

		/**
		 * Returns `sizes` for a slider with slides of natural width.
		 *
		 * There is one value for all images: the width of the widest one at the
		 * height that is set. An image that covers its box on another device counts
		 * with that shape too.
		 *
		 * @since 1.2.5
		 *
		 * @param array[] $breakpoints Columns of each screen width, the narrowest first.
		 * @param array[] $covers      Boxes the images cover.
		 * @param array   $attributes  Attributes that are not the default.
		 * @param array[] $images      Slides.
		 * @return string Empty when no such slide has a height in pixels: the computed value is used then.
		 */
		private function natural_sizes( array $breakpoints, array $covers, array $attributes, array $images ): string {
			if ( ! in_array( 'auto', array_column( $breakpoints, 'per_view' ), true ) ) {
				return '';
			}

			$ratio = self::NATURAL_RATIO;
			$size  = $this->image_size( $attributes['imageSize'] ?? 'full' );
			foreach ( $images as $image ) {
				$id   = is_array( $image ) && is_numeric( $image['id'] ?? null ) ? (int) $image['id'] : 0;
				$meta = $id > 0 ? wp_get_attachment_metadata( $id ) : false;
				$file = $meta && 'full' !== $size ? wp_get_attachment_image_src( $id, $size ) : false;
				// The file of a chosen size can be a crop. The fourth value is false without such a file.
				if ( is_array( $file ) && ! empty( $file[3] ) ) {
					$meta = [
						'width'  => $file[1],
						'height' => $file[2],
					];
				}
				if ( is_array( $meta ) && ! empty( $meta['width'] ) && ! empty( $meta['height'] ) ) {
					$ratio = max( $ratio, (int) $meta['width'] / (int) $meta['height'] );
				}
			}

			$heights  = $this->per_device( $attributes['layoutHeight'] ?? [], $attributes['layoutHeightUnits'] ?? [] );
			$devices  = array_flip( self::MIN_WIDTHS );
			$boxes    = array_column( $covers, null, 'min_width' );
			$sizes    = [];
			$previous = '';
			$is_known = false;
			foreach ( $breakpoints as $breakpoint ) {
				$min_width = $breakpoint['min_width'];
				$is_auto   = 'auto' === $breakpoint['per_view'];
				$height    = $heights[ $devices[ $min_width ] ?? '' ] ?? '';
				if ( $is_auto && preg_match( '/^(\d+(?:\.\d+)?)px$/', $height, $match ) ) {
					$width    = round( (float) $match[1] * $ratio ) . 'px';
					$is_known = true;
				} else {
					// As for the narrowest screen, so without a condition.
					$from  = [ 'min_width' => 0 ];
					$box   = isset( $boxes[ $min_width ] ) ? [ $from + $boxes[ $min_width ] ] : [];
					$width = ResponsiveImages::sizes( [ $from + $breakpoint ], $box, $ratio );
				}
				// Nothing to say when the next narrower screen has the same width.
				if ( $width !== $previous ) {
					$sizes[] = $min_width > 0 ? "(min-width: {$min_width}px) {$width}" : $width;
				}
				$previous = $width;
			}
			// The browser takes the first condition that holds.
			return $is_known ? implode( ', ', array_reverse( $sizes ) ) : '';
		}

		/**
		 * Fills the empty entries of a setting with the value of the next larger device.
		 *
		 * @since 1.2.5
		 *
		 * @param mixed $values One value per device.
		 * @param mixed $units  Unit of each value, `px` when there is none. Default null: no units.
		 * @return array<string, string>
		 */
		private function per_device( $values, $units = null ): array {
			$filled = [];
			$larger = '';
			foreach ( array_keys( self::MIN_WIDTHS ) as $device ) {
				$value = is_array( $values ) ? ( $values[ $device ] ?? '' ) : '';
				if ( is_scalar( $value ) && '' !== (string) $value ) {
					$larger = (string) $value;
					if ( null !== $units ) {
						$unit    = is_array( $units ) ? ( $units[ $device ] ?? '' ) : '';
						$larger .= is_string( $unit ) && '' !== $unit ? $unit : 'px';
					}
				}
				$filled[ $device ] = $larger;
			}
			return $filled;
		}

		/**
		 * Returns a registered image size, or 'full'.
		 *
		 * @since 1.2.5
		 *
		 * @param mixed $size Chosen size.
		 * @return string
		 */
		private function image_size( $size ): string {
			return is_string( $size ) && in_array( $size, get_intermediate_image_sizes(), true ) ? $size : 'full';
		}

		/**
		 * Returns the screen widths at which the devices of a vertical slider start.
		 *
		 * @since 1.2.5
		 *
		 * @param array $attributes Attributes that are not the default.
		 * @return int[] Without the devices that the author made horizontal.
		 */
		private function vertical_devices( array $attributes ): array {
			$chosen = is_array( $attributes['carouselVerticalDevices'] ?? null ) ? $attributes['carouselVerticalDevices'] : [];
			return array_values( array_filter( self::MIN_WIDTHS, static fn( $device ) => false !== ( $chosen[ $device ] ?? true ), ARRAY_FILTER_USE_KEY ) );
		}

		/**
		 * Whether the slides move up and down.
		 *
		 * @since 1.2.5
		 *
		 * @param string $settings Slider settings the wrapper holds.
		 * @return bool
		 */
		private function is_vertical( string $settings ): bool {
			$settings = json_decode( $settings, true );
			return is_array( $settings ) && 'vertical' === ( $settings['direction'] ?? '' );
		}

		/**
		 * Returns the slider settings the wrapper holds.
		 *
		 * @since 1.2.5
		 *
		 * @param string $html Rendered block markup. A style element may come first.
		 * @return string JSON, or '' when there is none.
		 */
		private function settings( string $html ): string {
			$processor = new \WP_HTML_Tag_Processor( $html );
			while ( $processor->next_tag() ) {
				$settings = $processor->get_attribute( 'data-swiper-settings' );
				if ( is_string( $settings ) ) {
					return $settings;
				}
			}
			return '';
		}
	}
}
