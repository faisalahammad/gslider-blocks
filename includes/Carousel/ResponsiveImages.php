<?php
/**
 * Adds srcset and sizes to the slide images of a slider.
 *
 * @package GSlider\Carousel
 * @since   1.2.5
 */

namespace GSlider\Carousel;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( ResponsiveImages::class, false ) ) {

	/**
	 * Lets the browser pick an image file that fits the slide.
	 *
	 * WordPress adds `srcset` only to images with a `wp-image-{ID}` class, and its
	 * `sizes` does not know the columns of a slider. Here both are written when a
	 * block is rendered, so saved posts stay as they are.
	 *
	 * @since 1.2.5
	 */
	class ResponsiveImages {

		/**
		 * Sizes of an image that may be as wide as the window.
		 *
		 * @since 1.2.5
		 *
		 * @var string
		 */
		private const FULL_WIDTH = '100vw';

		/**
		 * Values of `sizes` on this page for images that are wider than their slide.
		 *
		 * @since 1.2.5
		 *
		 * @var array<string, true>
		 */
		private static $wide_sizes = [];

		/**
		 * Adds `srcset` and `sizes` to the media library images inside the slides.
		 *
		 * An image that gets no `srcset` stays as it is: an external one, one whose
		 * attachment does not own the file, one with a single file, a full-size GIF
		 * and one that has a `srcset` already. With a `size`, an image also gets the
		 * address, width and height of that file, and no wider file in its `srcset`.
		 *
		 * @since 1.2.5
		 *
		 * @param string $html Rendered markup.
		 * @param array  $args {
		 *     Optional. What the markup holds.
		 *
		 *     @type array[] $items       Images as `id` and `url`, for those without a `wp-image-{ID}` class.
		 *     @type string  $scope_class Only images inside elements with this class. Default 'swiper-slide'.
		 *     @type string  $skip_class  Images with this class stay as they are: their styles crop them, so
		 *                                they need a file wider than the slide. Default ''.
		 *     @type array[] $breakpoints Columns, see `breakpoints_from_settings()`.
		 *     @type array[] $covers      Boxes the images cover, see `sizes()`. Default none.
		 *     @type string  $sizes       A `sizes` value to use in place of the computed one.
		 *     @type string  $size        Registered image size to show. Default 'full': the file in `src`.
		 * }
		 * @return string The markup, unchanged when no image gets the attributes.
		 */
		public static function add( string $html, array $args = [] ): string {
			if ( false === stripos( $html, '<img' ) || ! function_exists( 'wp_calculate_image_srcset' ) ) {
				return $html;
			}

			$scope_class = (string) ( $args['scope_class'] ?? 'swiper-slide' );
			$skip_class  = (string) ( $args['skip_class'] ?? '' );
			$ids         = self::ids_by_url( (array) ( $args['items'] ?? [] ) );
			$size        = (string) ( $args['size'] ?? 'full' );
			$covers      = ! empty( $args['covers'] );
			$sizes       = [];

			if ( $ids && function_exists( '_prime_post_caches' ) ) {
				_prime_post_caches( array_values( array_unique( $ids ) ), false, true );
			}

			$processor = new \WP_HTML_Tag_Processor( $html );
			// The processor does not know nesting: tags of the scope element's own name are counted.
			$scope_tag = '';
			$depth     = 0;
			$changed   = false;

			while ( $processor->next_tag( [ 'tag_closers' => 'visit' ] ) ) {
				$tag = $processor->get_tag();

				if ( $processor->is_tag_closer() ) {
					if ( $depth > 0 && $tag === $scope_tag ) {
						--$depth;
					}
					continue;
				}

				if ( $depth > 0 && $tag === $scope_tag ) {
					++$depth;
				} elseif ( 0 === $depth && self::has_class( $processor, $scope_class ) ) {
					$scope_tag = $tag;
					$depth     = 1;
				}

				if (
					'IMG' !== $tag ||
					0 === $depth ||
					null !== $processor->get_attribute( 'srcset' ) ||
					( '' !== $skip_class && self::has_class( $processor, $skip_class ) )
				) {
					continue;
				}

				$src = $processor->get_attribute( 'src' );
				if ( ! is_string( $src ) || '' === $src ) {
					continue;
				}

				$id = self::id_from_class( $processor );
				if ( ! $id ) {
					$id = $ids[ self::url_key( $src ) ] ?? 0;
				}

				$attributes = $id ? self::image_attributes( $id, $src, $size ) : [];
				if ( ! $attributes ) {
					continue;
				}

				$changed = true;
				if ( isset( $attributes['src'] ) ) {
					$processor->set_attribute( 'src', $attributes['src'] );
					$processor->set_attribute( 'width', (string) $attributes['width'] );
					$processor->set_attribute( 'height', (string) $attributes['height'] );
				}
				if ( ! isset( $attributes['srcset'] ) ) {
					continue;
				}

				// Only an image that covers its box has a width of its own.
				$ratio = $covers ? $attributes['width'] / $attributes['height'] : 0.0;
				$key   = self::number( $ratio );
				if ( ! isset( $sizes[ $key ] ) ) {
					$sizes[ $key ] = self::image_sizes( $args, $ratio );
				}
				$processor->set_attribute( 'srcset', $attributes['srcset'] );
				$processor->set_attribute( 'sizes', $sizes[ $key ] );
			}

			return $changed ? $processor->get_updated_html() : $html;
		}

		/**
		 * Adds the files, `sizes`, width and height to the sources of the pictures in the slides.
		 *
		 * For a `<source>` that has the address of one file. It stays as it is when
		 * that is an external one or its attachment does not own the file, when it
		 * has a list of files already, and in the picture of an image to skip.
		 *
		 * @since 1.2.5
		 *
		 * @param string $html Rendered markup.
		 * @param array  $args The arguments of `add()`. `items` holds the images of the sources.
		 * @return string The markup, unchanged when no source gets the attributes.
		 */
		public static function add_sources( string $html, array $args = [] ): string {
			$ids = self::ids_by_url( (array) ( $args['items'] ?? [] ) );
			if ( ! $ids || false === stripos( $html, '<source' ) || ! function_exists( 'wp_calculate_image_srcset' ) ) {
				return $html;
			}

			$sources = self::sources_in_scope( $html, (string) ( $args['scope_class'] ?? 'swiper-slide' ), (string) ( $args['skip_class'] ?? '' ) );
			$size    = (string) ( $args['size'] ?? 'full' );
			$covers  = ! empty( $args['covers'] );
			$sizes   = [];
			$changed = false;

			if ( $sources && function_exists( '_prime_post_caches' ) ) {
				_prime_post_caches( array_values( array_unique( $ids ) ), false, true );
			}

			$processor = new \WP_HTML_Tag_Processor( $html );
			for ( $index = 0; $processor->next_tag( 'source' ); $index++ ) {
				$src = isset( $sources[ $index ] ) ? $processor->get_attribute( 'srcset' ) : null;
				// A space stands before a width, a density or the next file.
				if ( ! is_string( $src ) || '' === trim( $src ) || preg_match( '/\s/', trim( $src ) ) ) {
					continue;
				}

				$src        = trim( $src );
				$id         = $ids[ self::url_key( $src ) ] ?? 0;
				$attributes = $id ? self::image_attributes( $id, $src, $size ) : [];
				if ( ! $attributes ) {
					// An image with a single file has a shape too.
					$attributes = $id ? self::file_dimensions( $id, $src ) : [];
				}
				if ( ! $attributes ) {
					continue;
				}

				$changed = true;
				$processor->set_attribute( 'width', (string) $attributes['width'] );
				$processor->set_attribute( 'height', (string) $attributes['height'] );
				if ( isset( $attributes['srcset'] ) ) {
					$ratio = $covers ? $attributes['width'] / $attributes['height'] : 0.0;
					$key   = self::number( $ratio );
					if ( ! isset( $sizes[ $key ] ) ) {
						$sizes[ $key ] = self::image_sizes( $args, $ratio );
					}
					$processor->set_attribute( 'srcset', $attributes['srcset'] );
					$processor->set_attribute( 'sizes', $sizes[ $key ] );
				} elseif ( isset( $attributes['src'] ) ) {
					$processor->set_attribute( 'srcset', $attributes['src'] );
				}
			}

			return $changed ? $processor->get_updated_html() : $html;
		}

		/**
		 * Finds the sources of the pictures inside the slides.
		 *
		 * A source comes before its image, so the class of the image is only known
		 * after a look at the whole picture.
		 *
		 * @since 1.2.5
		 *
		 * @param string $html        Rendered markup.
		 * @param string $scope_class Only sources inside elements with this class.
		 * @param string $skip_class  Not those of an image with this class. '' for none.
		 * @return array<int, true> Their numbers among all sources, as keys.
		 */
		private static function sources_in_scope( string $html, string $scope_class, string $skip_class ): array {
			$processor = new \WP_HTML_Tag_Processor( $html );
			$found     = [];
			$picture   = null;
			$scope_tag = '';
			$depth     = 0;
			$index     = -1;

			while ( $processor->next_tag( [ 'tag_closers' => 'visit' ] ) ) {
				$tag = $processor->get_tag();

				if ( $processor->is_tag_closer() ) {
					if ( $depth > 0 && $tag === $scope_tag ) {
						--$depth;
					}
					if ( 'PICTURE' === $tag ) {
						$found  += (array) $picture;
						$picture = null;
					}
					continue;
				}

				if ( $depth > 0 && $tag === $scope_tag ) {
					++$depth;
				} elseif ( 0 === $depth && self::has_class( $processor, $scope_class ) ) {
					$scope_tag = $tag;
					$depth     = 1;
				}

				if ( 'PICTURE' === $tag ) {
					$picture = $depth > 0 ? [] : null;
				} elseif ( 'SOURCE' === $tag ) {
					++$index;
					if ( null !== $picture ) {
						$picture[ $index ] = true;
					}
				} elseif ( 'IMG' === $tag && '' !== $skip_class && self::has_class( $processor, $skip_class ) ) {
					$picture = null;
				}
			}

			return $found;
		}

		/**
		 * Reads the columns of each screen width from saved Swiper settings.
		 *
		 * @since 1.2.5
		 *
		 * @param string $json Settings as the wrapper holds them.
		 * @return array[] Lists of `min_width`, `per_view` and `gap`, the narrowest screen first.
		 */
		public static function breakpoints_from_settings( string $json ): array {
			$settings = json_decode( $json, true );
			$saved    = is_array( $settings ) ? ( $settings['breakpoints'] ?? [] ) : [];
			if ( ! is_array( $saved ) ) {
				return [];
			}

			$breakpoints = [];
			foreach ( $saved as $min_width => $values ) {
				if ( is_numeric( $min_width ) && is_array( $values ) ) {
					$breakpoints[ (int) $min_width ] = [
						'min_width' => (int) $min_width,
						'per_view'  => $values['slidesPerView'] ?? 1,
						'gap'       => $values['spaceBetween'] ?? 0,
					];
				}
			}
			ksort( $breakpoints );

			return array_values( $breakpoints );
		}

		/**
		 * Computes `sizes` from the columns of each screen width.
		 *
		 * Based on the width of the window, which no slider is wider than: the file
		 * the browser picks is never too small for a slide.
		 *
		 * An image that covers a box taller than its own shape is drawn wider than
		 * the slide. `$covers` tells the box per screen width: its `ratio` (width by
		 * height) or its `height` as a CSS length. An entry with neither stands for
		 * an image that is not wider than the slide.
		 *
		 * @since 1.2.5
		 *
		 * @param array[] $breakpoints Lists of `min_width`, `per_view` and `gap`.
		 * @param array[] $covers      Lists of `min_width` and `ratio` or `height`. Default none.
		 * @param float   $image_ratio Width of the image by its height. Default 0: not known.
		 * @return string Value for the attribute.
		 */
		public static function sizes( array $breakpoints, array $covers = [], float $image_ratio = 0.0 ): string {
			$columns = self::by_min_width( $breakpoints );
			$boxes   = $image_ratio > 0 ? self::by_min_width( $covers ) : [];
			$widths  = [];
			$column  = [];
			$box     = [];
			$starts  = array_unique( array_merge( [ 0 ], array_keys( $columns ), array_keys( $boxes ) ) );
			sort( $starts );
			foreach ( $starts as $min_width ) {
				$column               = $columns[ $min_width ] ?? $column;
				$box                  = $boxes[ $min_width ] ?? $box;
				$widths[ $min_width ] = self::image_width(
					self::slide_width( $column['per_view'] ?? 1, $column['gap'] ?? 0 ),
					$box,
					$image_ratio
				);
			}

			$sizes    = [];
			$previous = '';
			foreach ( $widths as $min_width => $width ) {
				// Nothing to say when the next narrower screen has the same width.
				if ( $width !== $previous ) {
					$sizes[] = $min_width > 0 ? "(min-width: {$min_width}px) {$width}" : $width;
				}
				$previous = $width;
			}

			// The browser takes the first condition that holds.
			return implode( ', ', array_reverse( $sizes ) );
		}

		/**
		 * Returns the `srcset`, `width` and `height` of one attachment, and with a
		 * `$size` the `src` too.
		 *
		 * An image without a file of that size, such as a smaller one, is treated as
		 * with 'full'.
		 *
		 * @since 1.2.5
		 *
		 * @param int    $attachment_id Attachment ID.
		 * @param string $src           Address of one of its files.
		 * @param string $size          Registered image size. Default 'full': the file in `$src`.
		 * @return array{src?: string, srcset?: string, width?: int, height?: int} Empty when nothing is
		 *               to be changed. Without `srcset` when the chosen size has a single file.
		 */
		public static function image_attributes( int $attachment_id, string $src, string $size = 'full' ): array {
			$dimensions = self::file_dimensions( $attachment_id, $src );
			if ( ! $dimensions ) {
				return [];
			}

			$meta = wp_get_attachment_metadata( $attachment_id );
			$file = 'full' === $size ? [] : self::file_of_size( $attachment_id, $size );
			if ( $file ) {
				$srcset = self::srcset_up_to( $file, $meta, $attachment_id );
				return '' === $srcset ? $file : $file + [ 'srcset' => $srcset ];
			}

			$srcset = wp_calculate_image_srcset( [ $dimensions['width'], $dimensions['height'] ], $src, $meta, $attachment_id );
			return is_string( $srcset ) && '' !== $srcset ? [ 'srcset' => $srcset ] + $dimensions : [];
		}

		/**
		 * Returns the width and height of a file of an attachment.
		 *
		 * @since 1.2.5
		 *
		 * @param int    $attachment_id Attachment ID.
		 * @param string $src           Address of the file.
		 * @return array{width?: int, height?: int} Empty when the attachment does not own the file.
		 */
		private static function file_dimensions( int $attachment_id, string $src ): array {
			$meta = $attachment_id > 0 ? wp_get_attachment_metadata( $attachment_id ) : false;
			$path = wp_parse_url( $src, PHP_URL_PATH );
			// WordPress reads the width and height of the upload without a check.
			if ( ! is_array( $meta ) || empty( $meta['width'] ) || empty( $meta['height'] ) || ! is_string( $path ) || '' === $path ) {
				return [];
			}

			$dimensions = wp_image_src_get_dimensions( $path, $meta, $attachment_id );
			if ( ! is_array( $dimensions ) || empty( $dimensions[0] ) || empty( $dimensions[1] ) ) {
				return [];
			}

			return [
				'width'  => (int) $dimensions[0],
				'height' => (int) $dimensions[1],
			];
		}

		/**
		 * Returns the file an attachment has for an image size.
		 *
		 * @since 1.2.5
		 *
		 * @param int    $attachment_id Attachment ID.
		 * @param string $size          Registered image size.
		 * @return array{src?: string, width?: int, height?: int} Empty when it has none.
		 */
		private static function file_of_size( int $attachment_id, string $size ): array {
			$image = wp_get_attachment_image_src( $attachment_id, $size );
			// The fourth value is false for the original, which stands in for a missing size.
			if ( ! is_array( $image ) || empty( $image[0] ) || empty( $image[1] ) || empty( $image[2] ) || empty( $image[3] ) ) {
				return [];
			}

			return [
				'src'    => (string) $image[0],
				'width'  => (int) $image[1],
				'height' => (int) $image[2],
			];
		}

		/**
		 * Returns the `srcset` of a file, without the files that are wider.
		 *
		 * WordPress lists every file of the same shape, so the browser would load a
		 * larger one than the chosen size.
		 *
		 * @since 1.2.5
		 *
		 * @param array $file          `src`, `width` and `height` of the file.
		 * @param array $meta          Metadata of the attachment.
		 * @param int   $attachment_id Attachment ID.
		 * @return string '' when there is no other file to choose from.
		 */
		private static function srcset_up_to( array $file, array $meta, int $attachment_id ): string {
			$limit = static function ( $max_width ) use ( $file ) {
				return is_numeric( $max_width ) && $max_width > 0 ? min( (int) $max_width, $file['width'] ) : $file['width'];
			};

			add_filter( 'max_srcset_image_width', $limit, PHP_INT_MAX );
			try {
				$srcset = wp_calculate_image_srcset( [ $file['width'], $file['height'] ], $file['src'], $meta, $attachment_id );
			} finally {
				remove_filter( 'max_srcset_image_width', $limit, PHP_INT_MAX );
			}

			return is_string( $srcset ) ? $srcset : '';
		}

		/**
		 * Takes the keyword `auto` out of the `sizes` of an image that is wider than its slide.
		 *
		 * WordPress puts it in front of the value of a lazy image. The browser then
		 * goes by the box of the image, which is only as wide as the slide.
		 *
		 * @since 1.2.5
		 *
		 * @param mixed $image Image tag.
		 * @return mixed
		 */
		public static function remove_auto_size( $image ) {
			if ( ! is_string( $image ) || false === strpos( $image, 'auto, ' ) ) {
				return $image;
			}

			$processor = new \WP_HTML_Tag_Processor( $image );
			$sizes     = $processor->next_tag( 'img' ) ? $processor->get_attribute( 'sizes' ) : null;
			if ( ! is_string( $sizes ) || 0 !== strpos( $sizes, 'auto, ' ) || ! isset( self::$wide_sizes[ substr( $sizes, 6 ) ] ) ) {
				return $image;
			}

			$processor->set_attribute( 'sizes', substr( $sizes, 6 ) );
			return $processor->get_updated_html();
		}

		/**
		 * Returns the `sizes` value of an image, as a site may change it.
		 *
		 * @since 1.2.5
		 *
		 * @param array $args        Arguments of `add()`.
		 * @param float $image_ratio Width of the image by its height, for an image that covers its box.
		 * @return string
		 */
		private static function image_sizes( array $args, float $image_ratio ): string {
			$given       = (string) ( $args['sizes'] ?? '' );
			$breakpoints = (array) ( $args['breakpoints'] ?? [] );
			$slide_sizes = '' !== $given ? $given : self::sizes( $breakpoints );
			$sizes       = '' !== $given ? $given : self::sizes( $breakpoints, (array) ( $args['covers'] ?? [] ), $image_ratio );

			/**
			 * Filters the `sizes` attribute of the slide images of one slider.
			 *
			 * It runs once per slider, or once per image shape when the images cover their boxes.
			 *
			 * The default counts with a slider as wide as the window. A theme with a
			 * narrower content column can give smaller values.
			 *
			 * @since 1.2.5
			 *
			 * @param string $sizes Value for the attribute.
			 * @param array  $args  What the slider holds: `items`, `scope_class`, `skip_class`, `breakpoints`, `covers`, `sizes` and `size`.
			 */
			$filtered = apply_filters( 'gslider_responsive_images_sizes', $sizes, $args );

			$value = is_string( $filtered ) && '' !== trim( $filtered ) ? $filtered : $sizes;
			if ( $sizes !== $slide_sizes ) {
				self::keep_from_auto( $value );
			}
			return $value;
		}

		/**
		 * Keeps WordPress from adding `auto` to a `sizes` value of an image that is wider than its box.
		 *
		 * It covers the images in the content. The markup of wp_get_attachment_image()
		 * goes through remove_auto_size() as well.
		 *
		 * @since 1.2.6
		 *
		 * @param string $sizes Value of `sizes`.
		 * @return void
		 */
		public static function keep_from_auto( string $sizes ): void {
			self::$wide_sizes[ $sizes ] = true;
			add_filter( 'wp_content_img_tag', [ self::class, 'remove_auto_size' ] );
		}

		/**
		 * Orders lists by their `min_width`.
		 *
		 * @since 1.2.5
		 *
		 * @param array[] $entries Lists with a `min_width`.
		 * @return array<int, array>
		 */
		private static function by_min_width( array $entries ): array {
			$ordered = [];
			foreach ( $entries as $entry ) {
				$ordered[ max( 0, (int) ( $entry['min_width'] ?? 0 ) ) ] = $entry;
			}
			return $ordered;
		}

		/**
		 * Returns the width an image is drawn with as a CSS length.
		 *
		 * @since 1.2.5
		 *
		 * @param string $slide_width Width of the slide.
		 * @param array  $box         `ratio` or `height` of the box the image covers. Empty for none.
		 * @param float  $image_ratio Width of the image by its height.
		 * @return string
		 */
		private static function image_width( string $slide_width, array $box, float $image_ratio ): string {
			if ( ! empty( $box['ratio'] ) ) {
				$factor = $image_ratio / $box['ratio'];
				// Files are cut to whole pixels: 1366 by 768 counts as 16:9.
				return round( $factor, 2 ) > 1 ? sprintf( 'calc(%s * %s)', $slide_width, self::number( $factor ) ) : $slide_width;
			}
			if ( ! empty( $box['height'] ) ) {
				return sprintf( 'max(%s, calc(%s * %s))', $slide_width, $box['height'], self::number( $image_ratio ) );
			}
			return $slide_width;
		}

		/**
		 * Returns the width of one slide as a CSS length.
		 *
		 * @since 1.2.5
		 *
		 * @param mixed $per_view Slides side by side. Anything but a number above 0 counts as one.
		 * @param mixed $gap      Pixels between two slides. Anything but a number counts as none.
		 * @return string
		 */
		private static function slide_width( $per_view, $gap ): string {
			$per_view = is_numeric( $per_view ) && $per_view > 0 ? (float) $per_view : 1.0;
			$gaps     = is_numeric( $gap ) ? (float) $gap * ( $per_view - 1 ) : 0.0;
			if ( 1.0 === $per_view ) {
				return self::FULL_WIDTH;
			}

			$room = self::FULL_WIDTH;
			if ( 0.0 !== $gaps ) {
				$room = sprintf( '(%s %s %spx)', self::FULL_WIDTH, $gaps > 0 ? '-' : '+', self::number( abs( $gaps ) ) );
			}

			return sprintf( 'calc(%s / %s)', $room, self::number( $per_view ) );
		}

		/**
		 * Writes a number with a point in every locale.
		 *
		 * @since 1.2.5
		 *
		 * @param float $number Number.
		 * @return string
		 */
		private static function number( float $number ): string {
			return rtrim( rtrim( number_format( $number, 4, '.', '' ), '0' ), '.' );
		}

		/**
		 * Maps the address of each item to its attachment ID.
		 *
		 * @since 1.2.5
		 *
		 * @param array $items Images as `id` and `url`.
		 * @return array<string, int>
		 */
		private static function ids_by_url( array $items ): array {
			$ids = [];
			foreach ( $items as $item ) {
				if ( ! is_array( $item ) || ! is_numeric( $item['id'] ?? null ) || (int) $item['id'] <= 0 || ! is_string( $item['url'] ?? null ) ) {
					continue;
				}
				// Saved by a user without `unfiltered_html`, the block holds "&amp;" for "&".
				$key = self::url_key( wp_specialchars_decode( $item['url'], ENT_QUOTES ) );
				if ( '' !== $key && ! isset( $ids[ $key ] ) ) {
					$ids[ $key ] = (int) $item['id'];
				}
			}
			return $ids;
		}

		/**
		 * Reduces an address to host and path, so that scheme and query do not matter.
		 *
		 * @since 1.2.5
		 *
		 * @param string $url Address of an image.
		 * @return string '' when it has no path.
		 */
		private static function url_key( string $url ): string {
			$parts = wp_parse_url( trim( $url ) );
			if ( ! is_array( $parts ) || empty( $parts['path'] ) ) {
				return '';
			}
			return strtolower( $parts['host'] ?? '' ) . '/' . ltrim( $parts['path'], '/' );
		}

		/**
		 * Reads the attachment ID from a `wp-image-{ID}` class.
		 *
		 * @since 1.2.5
		 *
		 * @param \WP_HTML_Tag_Processor $processor Processor on an image.
		 * @return int 0 when there is none.
		 */
		private static function id_from_class( \WP_HTML_Tag_Processor $processor ): int {
			$class = $processor->get_attribute( 'class' );
			return is_string( $class ) && preg_match( '/(?:^|\s)wp-image-(\d+)(?:\s|$)/', $class, $match ) ? (int) $match[1] : 0;
		}

		/**
		 * Whether the current tag has a class.
		 *
		 * WP_HTML_Tag_Processor::has_class() came with WordPress 6.4. The copy in the unit tests is older.
		 *
		 * @since 1.2.5
		 *
		 * @param \WP_HTML_Tag_Processor $processor Processor on an opening tag.
		 * @param string                 $name      Class name.
		 * @return bool
		 */
		private static function has_class( \WP_HTML_Tag_Processor $processor, string $name ): bool {
			$class = $processor->get_attribute( 'class' );
			return is_string( $class ) && in_array( $name, preg_split( '/\s+/', $class ), true );
		}
	}
}
