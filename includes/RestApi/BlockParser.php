<?php
/**
 * Block data normalization and parsing service for GSlider Blocks.
 *
 * Extracts and formats machine-readable slider slide data from
 * Gutenberg block comments and attributes for Headless frontends.
 *
 * @package GSlider\RestApi
 * @since   1.1.9
 */

namespace GSlider\RestApi;

use GSlider\Blocks\BeforeAfter\BeforeAfterRenderer;
use GSlider\Blocks\BeforeAfter\FilterType;
use GSlider\Blocks\BeforeAfter\ItemDefaults;
use GSlider\Blocks\ImageSlider\SlideEffect;
use GSlider\Blocks\NewsTicker\NewsTickerRenderer;
use GSlider\Blocks\PostCarousel\CardMarkupBuilder;
use GSlider\Blocks\PostCarousel\PostCarouselRenderer;
use GSlider\Blocks\ProductCarousel\WooCommerceSupport;
use GSlider\Carousel\CarouselEffect;
use GSlider\Carousel\SwiperSettingsBuilder;
use GSlider\Classes\StyleGenerator;
use GSlider\Classes\SupportSVG;
use GSlider\Query\PostQueryBuilder;
use GSlider\Query\ProductQueryBuilder;
use GSlider\Utils\CssSanitizer;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( BlockParser::class, false ) ) {

	/**
	 * Parses and normalizes GSlider Gutenberg blocks.
	 *
	 * Converts raw block attributes into unified, clean JSON data
	 * structures tailored for Next.js, Astro, and headless consumers.
	 *
	 * @since 1.1.9
	 */
	class BlockParser {

		/**
		 * Attributes extract_swiper_config() reads, filled from attribute_defaults().
		 *
		 * @since 1.1.9
		 *
		 * @var string[]
		 */
		private const SWIPER_ATTRIBUTES = [
			'sliderType',
			'slideEffect',
			'carouselEffect',
			'carouselDirection',
			'carouselVerticalDevices',
			'carouselPerColumn',
			'carouselRows',
			'carouselAutoWidth',
			'carouselPerColumnGap',
			'speed',
			'autoplay',
			'autoplayDelay',
			'showNavigation',
			'showPagination',
			'paginationType',
			'dynamicBullets',
			'infiniteLoop',
			'allowTouchMove',
			'enableGrabCursor',
			'mousewheelControl',
			'keyboardNavigation',
			'pauseOnHover',
			'stopOnLastSlide',
			'reverseDirection',
			'direction',
			'layoutHeightSwitcher',
			'enableCardTilt',
			'cardHoverAnimation',
			'enableSpotlight',
			'centeredSlides',
			'centerFewSlides',
			'rewind',
			'freeMode',
		];

		/**
		 * What the markup of the Image Slider holds for a device its stored setting leaves out.
		 *
		 * The same numbers as in save.tsx. They are not the defaults of the attributes.
		 *
		 * @since 1.2.5
		 *
		 * @var array<string, array<string, int>>
		 */
		private const IMAGE_SLIDER_DEVICE_FALLBACKS = [
			'carouselPerColumn'    => [
				'Desktop' => 2,
				'Tablet'  => 2,
				'Mobile'  => 1,
			],
			'carouselPerColumnGap' => [
				'Desktop' => 20,
				'Tablet'  => 20,
				'Mobile'  => 0,
			],
		];

		/**
		 * Slide item attributes that hold RichText markup.
		 *
		 * sanitize_attrs() filters these with wp_kses_post(), the same rule
		 * normalize_base() and normalize_testimonial() apply to `slides`.
		 *
		 * @since 1.2.3
		 *
		 * @var string[]
		 */
		private const RICH_TEXT_ATTRIBUTES = [
			'subTitle',
			'title',
			'description',
			'primaryButtonText',
			'secondaryButtonText',
			'authorName',
			'authorDesignation',
			'reviewDate',
			'testimonialTitle',
			'testimonialText',
		];

		/**
		 * Reusable block IDs currently being expanded, to avoid a ref cycle.
		 *
		 * @since 1.1.9
		 *
		 * @var array<int, bool>
		 */
		private static $reusable_refs = [];

		/**
		 * Attribute defaults keyed by block name, filled as each block's file is loaded.
		 *
		 * @since 1.1.9
		 *
		 * @var array<string, array>
		 */
		private static $attribute_defaults = [];

		/**
		 * Parses all GSlider blocks from a post's content.
		 *
		 * @since 1.1.9
		 *
		 * @param int|string|\WP_Post $post_or_id Post ID, WP_Post instance, or raw post content string.
		 * @return array Array of normalized GSlider block structures.
		 */
		public static function parse_post_blocks( $post_or_id ): array {
			$content   = '';
			$host_post = null;

			if ( $post_or_id instanceof \WP_Post ) {
				$host_post = $post_or_id;
				$content   = $post_or_id->post_content;
			} elseif ( is_numeric( $post_or_id ) ) {
				$post = get_post( (int) $post_or_id );
				if ( ! $post ) {
					return [];
				}
				$host_post = $post;
				$content   = $post->post_content;
			} elseif ( is_string( $post_or_id ) ) {
				$content = $post_or_id;
			}

			if ( empty( $content ) ) {
				return [];
			}

			$host_post_id  = $host_post instanceof \WP_Post ? (int) $host_post->ID : 0;
			$previous_post = $GLOBALS['post'] ?? null;
			$switched_post = false;

			if ( $host_post instanceof \WP_Post ) {
				$GLOBALS['post'] = $host_post;
				if ( function_exists( 'setup_postdata' ) ) {
					setup_postdata( $host_post );
				}
				$switched_post = true;
			}

			try {
				self::$reusable_refs = [];
				$raw_blocks          = parse_blocks( $content );
				return self::extract_and_normalize_blocks( $raw_blocks, $host_post_id );
			} finally {
				if ( $switched_post ) {
					self::restore_post_context( $previous_post );
				}
			}
		}

		/**
		 * Recursively traverses parsed block tree to extract and normalize GSlider blocks.
		 *
		 * Handles top-level blocks and nested blocks (inside groups, columns, etc.).
		 *
		 * @since 1.1.9
		 *
		 * @param array $blocks       Array of parsed block structures from parse_blocks().
		 * @param int   $host_post_id Optional enclosing host post ID for dynamic block queries.
		 * @return array Array of normalized GSlider blocks.
		 */
		public static function extract_and_normalize_blocks( array $blocks, int $host_post_id = 0 ): array {
			$sliders = [];

			foreach ( $blocks as $block ) {
				if ( empty( $block['blockName'] ) ) {
					continue;
				}

				if ( 'core/block' === $block['blockName'] ) {
					$reusable_sliders = self::sliders_from_reusable_block( $block, $host_post_id );
					if ( ! empty( $reusable_sliders ) ) {
						$sliders = array_merge( $sliders, $reusable_sliders );
					}
					continue;
				}

				// Only process top-level GSlider parent blocks (flexi-content-item is handled as a child slide).
				if ( 0 === strpos( $block['blockName'], 'gslider-blocks/' ) && 'gslider-blocks/flexi-content-item' !== $block['blockName'] ) {
					$sliders[] = self::normalize_block( $block, $host_post_id );
				}

				// Recursively inspect inner blocks for nested sliders (e.g. inside core/columns).
				if ( ! empty( $block['innerBlocks'] ) && is_array( $block['innerBlocks'] ) ) {
					// If this is flexi-content, its innerBlocks are slides and already handled in normalize_block.
					if ( 'gslider-blocks/flexi-content' !== $block['blockName'] ) {
						$nested_sliders = self::extract_and_normalize_blocks( $block['innerBlocks'], $host_post_id );
						if ( ! empty( $nested_sliders ) ) {
							$sliders = array_merge( $sliders, $nested_sliders );
						}
					}
				}
			}

			return $sliders;
		}

		/**
		 * Loads sliders stored inside a core/block reusable reference.
		 *
		 * The ref's own inner blocks are empty. The slider markup lives on
		 * the wp_block post. Only published and readable patterns are
		 * expanded, matching what core renders on the front end.
		 *
		 * @since 1.1.9
		 *
		 * @param array $block        Parsed core/block.
		 * @param int   $host_post_id Optional enclosing host post ID for dynamic block queries.
		 * @return array Normalized sliders from the referenced content.
		 */
		private static function sliders_from_reusable_block( array $block, int $host_post_id = 0 ): array {
			$ref = isset( $block['attrs']['ref'] ) ? (int) $block['attrs']['ref'] : 0;
			if ( $ref < 1 || ! empty( self::$reusable_refs[ $ref ] ) || ! function_exists( 'get_post' ) ) {
				return [];
			}

			self::$reusable_refs[ $ref ] = true;
			$reusable                    = get_post( $ref );
			$sliders                     = [];

			if ( $reusable instanceof \WP_Post && self::can_expand_reusable( $reusable ) && is_string( $reusable->post_content ) && '' !== $reusable->post_content ) {
				$sliders = self::extract_and_normalize_blocks( parse_blocks( $reusable->post_content ), $host_post_id );
			}

			unset( self::$reusable_refs[ $ref ] );
			return $sliders;
		}

		/**
		 * Checks if a reusable block post may be expanded in REST output.
		 *
		 * Mirrors core's render_block_core_block() gate: the pattern must be
		 * published and unprotected, unless the current user can read it.
		 *
		 * @since 1.2.3
		 *
		 * @param \WP_Post $post Referenced wp_block post.
		 * @return bool
		 */
		private static function can_expand_reusable( \WP_Post $post ): bool {
			if ( 'wp_block' !== $post->post_type ) {
				return false;
			}

			if ( post_password_required( $post ) ) {
				return false;
			}

			if ( 'publish' === $post->post_status ) {
				return true;
			}

			return current_user_can( 'read_post', $post->ID );
		}

		/**
		 * Normalizes a single GSlider block into a clean, uniform object.
		 *
		 * @since 1.1.9
		 *
		 * @param array $block        Raw block data from parse_blocks().
		 * @param int   $host_post_id Optional enclosing host post ID for dynamic block queries.
		 * @return array Normalized block payload.
		 */
		public static function normalize_block( array $block, int $host_post_id = 0 ): array {
			$block_name   = sanitize_text_field( $block['blockName'] ?? '' );
			$attrs        = isset( $block['attrs'] ) && is_array( $block['attrs'] ) ? $block['attrs'] : [];
			$attrs        = self::with_attribute_defaults( $block_name, $attrs );
			$inner_blocks = isset( $block['innerBlocks'] ) && is_array( $block['innerBlocks'] ) ? $block['innerBlocks'] : [];
			$block_slug   = str_replace( 'gslider-blocks/', '', $block_name );

			$block_id = isset( $attrs['blockId'] ) ? sanitize_key( $attrs['blockId'] ) : '';
			$slides   = [];
			$items    = null;

			switch ( $block_name ) {
				case 'gslider-blocks/image-slider':
					$attrs  = self::without_hidden_slides( $attrs );
					$slides = self::normalize_image_slider( $attrs );
					break;

				case 'gslider-blocks/logo-carousel':
					$slides = self::normalize_logo_carousel( $attrs );
					break;

				case 'gslider-blocks/testimonial':
					$slides = self::normalize_testimonial( $attrs );
					break;

				case 'gslider-blocks/base':
					$slides = self::normalize_base( $attrs );
					break;

				case 'gslider-blocks/flexi-content':
					$slides = self::normalize_flexi_content( $inner_blocks );
					break;

				case 'gslider-blocks/post-carousel':
					$slides = self::normalize_post_carousel( $attrs, $host_post_id );
					break;

				case 'gslider-blocks/news-ticker':
					$slides = self::normalize_news_ticker( $attrs, $host_post_id );
					break;

				case 'gslider-blocks/product-carousel':
					$slides = self::normalize_product_carousel( $attrs, $host_post_id );
					break;

				case 'gslider-blocks/before-after':
					$slides = self::normalize_before_after( $attrs );
					$items  = array_map( [ self::class, 'clean_before_after_item' ], self::before_after_items( $attrs ) );
					break;

				default:
					$slides = [];
					break;
			}

			$attrs = self::sanitize_attrs( $attrs );
			if ( null !== $items ) {
				// Before/After: its items have a cleaning rule of their own. Only a carousel of cases has a
				// slider to configure. An object, because an empty array would be `[]` in the JSON.
				$attrs['items'] = $items;
				$swiper_config  = count( $slides ) > 1 && BeforeAfterRenderer::is_carousel( $attrs )
					? BeforeAfterRenderer::build_settings( $attrs, count( $slides ) )
					: new \stdClass();
			} elseif ( 'gslider-blocks/news-ticker' === $block_name && class_exists( NewsTickerRenderer::class ) ) {
				$swiper_config = NewsTickerRenderer::build_settings( $attrs, count( $slides ) );
			} else {
				$swiper_config = self::extract_swiper_config( $attrs, $block_name );
			}
			$css = $attrs['blockStyle'] ?? '';

			$data = [
				'blockId'      => $block_id,
				'blockName'    => $block_name,
				'sliderType'   => $block_slug,
				'totalSlides'  => count( $slides ),
				'swiperConfig' => $swiper_config,
				'css'          => $css,
				'slides'       => $slides,
				'attrs'        => $attrs,
			];

			/**
			 * Filters the normalized block payload for a GSlider block.
			 *
			 * @since 1.1.9
			 *
			 * @param array $data  Normalized block payload.
			 * @param array $block Raw Gutenberg block structure.
			 */
			return apply_filters( 'gslider_normalized_block_data', $data, $block );
		}

		/**
		 * Sanitizes a block's attributes for REST output.
		 *
		 * Block comment attributes are author input that core does not
		 * URL-sanitize, so every string is filtered by the rule its key calls
		 * for. Numbers, booleans and null keep their value and type. An entry
		 * whose key contains `<` is dropped, as no attribute name does.
		 * `blockStyle` is replaced with the scoped CSS from extract_block_styles().
		 *
		 * @since 1.2.3
		 *
		 * @param array $attrs Block attributes, with or without defaults filled in.
		 * @return array Sanitized attributes.
		 */
		public static function sanitize_attrs( array $attrs ): array {
			$clean = [];

			foreach ( $attrs as $key => $value ) {
				if ( 'blockStyle' === $key ) {
					$clean[ $key ] = self::extract_block_styles( $attrs );
					continue;
				}

				if ( false === strpos( (string) $key, '<' ) ) {
					$clean[ $key ] = self::sanitize_attr_value( (string) $key, $value );
				}
			}

			return $clean;
		}

		/**
		 * Sanitizes one attribute value, walking into nested arrays.
		 *
		 * The rule is picked from the attribute key. List items and per-device
		 * values (Desktop, Tablet, Mobile) use the key of the array that holds
		 * them. Nested entries whose key contains `<` are dropped.
		 *
		 * @since 1.2.3
		 *
		 * @param string $key   Attribute key that decides the rule.
		 * @param mixed  $value Attribute value.
		 * @return mixed Sanitized value.
		 */
		private static function sanitize_attr_value( string $key, $value ) {
			if ( is_array( $value ) ) {
				$clean = [];

				foreach ( $value as $child_key => $child ) {
					if ( false !== strpos( (string) $child_key, '<' ) ) {
						continue;
					}

					$inherits            = is_int( $child_key ) || in_array( $child_key, [ 'Desktop', 'Tablet', 'Mobile' ], true );
					$clean[ $child_key ] = self::sanitize_attr_value( $inherits ? $key : (string) $child_key, $child );
				}

				return $clean;
			}

			if ( ! is_string( $value ) || '' === $value ) {
				return $value;
			}

			if ( preg_match( '/(?:url|link|href|src)s?$/i', $key ) ) {
				return esc_url_raw( $value );
			}

			// Inline SVG icon markup, filtered the way PostCarouselRenderer prints it.
			if ( preg_match( '/Icon(?:Left|Right)?Html$/', $key ) ) {
				return SupportSVG::sanitize_inline_svg( $value );
			}

			if ( in_array( $key, self::RICH_TEXT_ATTRIBUTES, true ) ) {
				return wp_kses_post( $value );
			}

			// sanitize_text_field() would collapse the line breaks and drop percent-encoded octets.
			if ( 'globalCustomCSS' === $key ) {
				return CssSanitizer::sanitize( $value );
			}

			// A bare comparison operator (Post Carousel metaCompare) cannot open a tag.
			if ( '<' === $value || '<=' === $value ) {
				return $value;
			}

			return sanitize_text_field( $value );
		}

		/**
		 * Sanitizes the attributes of every block in a parsed block tree.
		 *
		 * The saved markup (innerHTML, innerContent) is left as stored. It is
		 * post content with the trust of core's `content.rendered`, and the
		 * same markup is returned rendered in `innerHtml`.
		 *
		 * @since 1.2.3
		 *
		 * @param array $blocks Parsed blocks from parse_blocks().
		 * @return array Blocks with sanitized attributes.
		 */
		private static function sanitize_inner_blocks( array $blocks ): array {
			foreach ( $blocks as $index => $block ) {
				if ( ! is_array( $block ) ) {
					continue;
				}

				if ( isset( $block['attrs'] ) && is_array( $block['attrs'] ) ) {
					$attrs = 'gslider-blocks/image-slider' === ( $block['blockName'] ?? '' ) ? self::without_hidden_slides( $block['attrs'] ) : $block['attrs'];

					$blocks[ $index ]['attrs'] = self::sanitize_attrs( $attrs );
				}

				if ( isset( $block['innerBlocks'] ) && is_array( $block['innerBlocks'] ) ) {
					$blocks[ $index ]['innerBlocks'] = self::sanitize_inner_blocks( $block['innerBlocks'] );
				}
			}

			return $blocks;
		}

		/**
		 * Fills attributes Gutenberg omitted from the block comment with their defaults.
		 *
		 * Stored values win, including 0, false, '' and []. The merge is top-level
		 * only, like Gutenberg: a stored object replaces the whole default object.
		 *
		 * @since 1.1.9
		 *
		 * @param string $block_name Block name, such as gslider-blocks/base.
		 * @param array  $attrs      Attributes from the block comment.
		 * @return array Attributes with every omitted default filled in.
		 */
		public static function with_attribute_defaults( string $block_name, array $attrs ): array {
			return $attrs + self::attribute_defaults( $block_name );
		}

		/**
		 * Default attribute values for a GSlider block.
		 *
		 * Read from includes/RestApi/defaults/<slug>.php, which
		 * `npm run defaults:generate` writes from that block's attributes file.
		 * Each file is loaded at most once per request.
		 *
		 * @since 1.1.9
		 *
		 * @param string $block_name Block name, such as gslider-blocks/base.
		 * @return array Default attribute values. Empty for an unknown block.
		 */
		public static function attribute_defaults( string $block_name ): array {
			if ( ! array_key_exists( $block_name, self::$attribute_defaults ) ) {
				self::$attribute_defaults[ $block_name ] = self::load_attribute_defaults( $block_name );
			}

			$defaults = self::$attribute_defaults[ $block_name ];

			/**
			 * Filters the default attributes used to fill a GSlider block's REST attrs.
			 *
			 * @since 1.1.9
			 *
			 * @param array  $defaults   Default attribute values.
			 * @param string $block_name Block name.
			 */
			$filtered = apply_filters( 'gslider_block_attribute_defaults', $defaults, $block_name );

			return is_array( $filtered ) ? $filtered : $defaults;
		}

		/**
		 * Loads one block's generated defaults file.
		 *
		 * A block outside the gslider-blocks namespace, or a missing or invalid
		 * file, yields no defaults, so the raw attributes are used unchanged.
		 *
		 * @since 1.1.9
		 *
		 * @param string $block_name Block name.
		 * @return array Default attribute values.
		 */
		private static function load_attribute_defaults( string $block_name ): array {
			$prefix = 'gslider-blocks/';
			if ( 0 !== strpos( $block_name, $prefix ) ) {
				return [];
			}

			$slug = substr( $block_name, strlen( $prefix ) );
			if ( ! preg_match( '/^[a-z0-9-]+$/', $slug ) ) {
				return [];
			}

			$file = __DIR__ . '/defaults/' . $slug . '.php';
			if ( ! is_readable( $file ) ) {
				return [];
			}

			$defaults = include $file;

			return is_array( $defaults ) ? $defaults : [];
		}

		/**
		 * Extracts and normalizes Swiper.js configuration from block attributes.
		 *
		 * Gutenberg omits attributes that are still at their default, so the raw
		 * block comment is merged with that block's attribute defaults first.
		 * Stored values win. Image Slider and Logo Carousel have no sliderType
		 * and always use carouselEffect.
		 *
		 * @since 1.1.9
		 *
		 * @param array  $attrs      Block attributes from the block comment.
		 * @param string $block_name Block name, such as gslider-blocks/base.
		 * @return array Swiper.js configuration object.
		 */
		public static function extract_swiper_config( array $attrs, string $block_name = '' ): array {
			$attrs = self::merge_swiper_defaults( $block_name, $attrs );

			// A Post Carousel Overlay Grid slide is a page of up to five posts, as on the front end.
			if ( 'gslider-blocks/post-carousel' === $block_name && 'grid' === ( $attrs['postLayoutMode'] ?? '' ) ) {
				$attrs['carouselPerColumn'] = [
					'Desktop' => 1,
					'Tablet'  => 1,
					'Mobile'  => 1,
				];
				$attrs['enableSpotlight']   = false;
			}

			if ( 'gslider-blocks/image-slider' === $block_name && 'unfold' === ( $attrs['carouselMode'] ?? '' ) ) {
				$attrs = self::unfold_settings( $attrs );
			}

			$uses_slider_type = in_array(
				$block_name,
				[ 'gslider-blocks/base', 'gslider-blocks/testimonial', 'gslider-blocks/flexi-content' ],
				true
			);
			$carousel_effect  = $attrs['carouselEffect'] ?? 'slide';
			$slide_effect     = $attrs['slideEffect'] ?? 'slide';

			if ( $uses_slider_type ) {
				$slider_type = $attrs['sliderType'] ?? 'slider';
				$effect      = 'carousel' === $slider_type ? $carousel_effect : $slide_effect;
			} else {
				$slider_type = 'carousel';
				$effect      = $carousel_effect;
			}

			// Post and Product Carousel keep fade, cube, flip and cards only where they show one item per view, as on the front end.
			$is_post_carousel  = 'gslider-blocks/post-carousel' === $block_name && class_exists( PostCarouselRenderer::class );
			$is_query_carousel = $is_post_carousel || ( 'gslider-blocks/product-carousel' === $block_name && class_exists( CarouselEffect::class ) );
			if ( $is_query_carousel ) {
				$effect = $is_post_carousel ? PostCarouselRenderer::resolve_carousel_effect( $attrs ) : CarouselEffect::resolve_effect( $attrs );
			}

			// The Image Slider moves up and down as in vertical.ts. Slides of natural width stand side by side, so not there.
			$is_vertical_image_slider = 'gslider-blocks/image-slider' === $block_name && class_exists( CarouselEffect::class ) && ! in_array( $carousel_effect, [ 'creative', 'curtain', 'lineup', 'mosaic', 'ring', 'rise', 'slices', 'taper' ], true ) && 'vertical' === CarouselEffect::resolve_direction( $attrs );
			$vertical_devices         = [];
			if ( $is_vertical_image_slider ) {
				$chosen = is_array( $attrs['carouselVerticalDevices'] ?? null ) ? $attrs['carouselVerticalDevices'] : [];
				foreach ( [ 'Desktop', 'Tablet', 'Mobile' ] as $device ) {
					if ( false !== ( $chosen[ $device ] ?? true ) ) {
						$vertical_devices[] = $device;
					}
				}
				$is_vertical_image_slider = [] !== $vertical_devices;
			}
			if ( is_array( $attrs['carouselAutoWidth'] ?? null ) ) {
				$attrs['carouselAutoWidth'] = array_diff_key( $attrs['carouselAutoWidth'], array_flip( $vertical_devices ) );
			}

			$rows = 'gslider-blocks/image-slider' === $block_name ? self::image_slider_rows( $attrs, $vertical_devices ) : null;
			if ( $rows ) {
				// Swiper's grid slides and never loops. Rewind takes the place of the loop.
				$effect                = 'slide';
				$attrs['rewind']       = ! empty( $attrs['rewind'] ) || ! empty( $attrs['infiniteLoop'] );
				$attrs['infiniteLoop'] = false;
			}

			// The Image Slider runs Fade, Flip, Cube, Cards and Creative only with one column on every device, and then shows one slide with no gap.
			$is_single_slide = false;
			$auto_width      = [];
			if ( 'gslider-blocks/image-slider' === $block_name && class_exists( SlideEffect::class ) ) {
				$columns         = $attrs['carouselPerColumn'] ?? [];
				// On a device with slides of natural width Swiper gets no number of columns.
				$stored = is_array( $attrs['carouselAutoWidth'] ?? null ) ? $attrs['carouselAutoWidth'] : [];
				foreach ( [ 'Desktop', 'Tablet', 'Mobile' ] as $device ) {
					$auto_width[ $device ] = true === ( $stored[ $device ] ?? false );
				}
				if ( in_array( true, $auto_width, true ) ) {
					// Any number above one: the effects of one slide run as `slide`.
					$columns = [ 'Desktop' => 2 ];
				}
				$is_single_slide = SlideEffect::shows_single_slide( $effect, $columns );
				$effect          = SlideEffect::resolve( $effect, $columns );

				// A wall has a first and a last picture, as in mosaic.ts. Images of natural width slide.
				if ( 'mosaic' === $effect && 'marquee' !== ( $attrs['carouselMode'] ?? '' ) ) {
					if ( in_array( true, $auto_width, true ) ) {
						$effect = 'slide';
					} else {
						$attrs['rewind']         = ! empty( $attrs['rewind'] ) || ! empty( $attrs['infiniteLoop'] );
						$attrs['infiniteLoop']   = false;
						$attrs['centeredSlides'] = true;
					}
				}

				// Such a row moves one slide, and its front one is at the start, as in taper.ts.
				if ( 'taper' === $effect && 'marquee' !== ( $attrs['carouselMode'] ?? '' ) ) {
					if ( in_array( true, $auto_width, true ) ) {
						$effect = 'slide';
					} else {
						$attrs['centeredSlides']  = false;
						$attrs['centerFewSlides'] = false;
						$attrs['freeMode']        = false;
						$attrs['slidesPerStep']   = [];
					}
				}
			}

			$per_column     = is_array( $attrs['carouselPerColumn'] ?? null ) ? $attrs['carouselPerColumn'] : [];
			$gap            = is_array( $attrs['carouselPerColumnGap'] ?? null ) ? $attrs['carouselPerColumnGap'] : [];
			$speed          = is_array( $attrs['speed'] ?? null ) ? $attrs['speed'] : [];
			$autoplay       = ! empty( $attrs['autoplay'] );
			$autoplay_delay = is_array( $attrs['autoplayDelay'] ?? null ) ? $attrs['autoplayDelay'] : [];

			$show_nav  = is_array( $attrs['showNavigation'] ?? null ) ? $attrs['showNavigation'] : [];
			$show_pagi = is_array( $attrs['showPagination'] ?? null ) ? $attrs['showPagination'] : [];

			$nav_mobile  = ! empty( $show_nav['Mobile'] );
			$nav_tablet  = ! empty( $show_nav['Tablet'] );
			$nav_desktop = ! empty( $show_nav['Desktop'] );
			$any_nav     = $nav_mobile || $nav_tablet || $nav_desktop;

			$pagi_mobile  = ! empty( $show_pagi['Mobile'] );
			$pagi_tablet  = ! empty( $show_pagi['Tablet'] );
			$pagi_desktop = ! empty( $show_pagi['Desktop'] );
			$any_pagi     = $pagi_mobile || $pagi_tablet || $pagi_desktop;

			$pagination_type = $attrs['paginationType'] ?? 'bullets';
			$dynamic_bullets = 'bullets' === $pagination_type && ! empty( $attrs['dynamicBullets'] );
			if ( 'names' === $pagination_type ) {
				// The list of names of the Image Slider is made of Swiper's bullets.
				$pagination_type = 'bullets';
			}
			$is_carousel     = 'carousel' === $slider_type;

			$devices     = [
				0    => 'Mobile',
				768  => 'Tablet',
				1025 => 'Desktop',
			];
			$nav_by_device  = [
				'Mobile'  => $nav_mobile,
				'Tablet'  => $nav_tablet,
				'Desktop' => $nav_desktop,
			];
			$pagi_by_device = [
				'Mobile'  => $pagi_mobile,
				'Tablet'  => $pagi_tablet,
				'Desktop' => $pagi_desktop,
			];
			$allow_touch_move = ! isset( $attrs['allowTouchMove'] ) || ! empty( $attrs['allowTouchMove'] );
			$grab_cursor      = ! empty( $attrs['enableGrabCursor'] ) && $allow_touch_move;
			$breakpoints      = [];
			// As in the markup: a centred slider moves one slide.
			$steps = 'gslider-blocks/image-slider' === $block_name && ! $is_single_slide && empty( $attrs['centeredSlides'] ) ? SwiperSettingsBuilder::steps( $attrs['slidesPerStep'] ?? null ) : null;

			foreach ( $devices as $width => $device ) {
				$breakpoint = [
					'speed'      => (int) ( $speed[ $device ] ?? 800 ),
					'autoplay'   => $autoplay ? [ 'delay' => (int) ( $autoplay_delay[ $device ] ?? 1000 ) ] : false,
					'navigation' => [ 'enabled' => $nav_by_device[ $device ] ],
					'pagination' => [ 'enabled' => $pagi_by_device[ $device ] ],
				];

				if ( $grab_cursor ) {
					$breakpoint['grabCursor'] = true;
				}

				if ( $is_carousel ) {
					$breakpoint = [
						'slidesPerView' => $is_single_slide ? 1.0 : (float) ( $per_column[ $device ] ?? 1 ),
						'spaceBetween'  => $is_single_slide ? 0 : (int) ( $gap[ $device ] ?? 0 ),
					] + $breakpoint;
				}

				if ( ! empty( $auto_width[ $device ] ) ) {
					$breakpoint['slidesPerView'] = 'auto';
				}

				if ( $steps ) {
					$breakpoint['slidesPerGroup'] = SwiperSettingsBuilder::slides_per_group( $steps[ $device ], $breakpoint['slidesPerView'] ?? 1 );
				}

				if ( $rows ) {
					$breakpoint['grid'] = [
						'rows' => $rows[ $device ],
						'fill' => 'column',
					];
				}

				if ( $is_vertical_image_slider && count( $vertical_devices ) < 3 ) {
					$breakpoint['direction'] = in_array( $device, $vertical_devices, true ) ? 'vertical' : 'horizontal';
				}

				$breakpoints[ $width ] = $breakpoint;
			}

			$config = [
				'effect'         => $effect,
				'loop'           => ! empty( $attrs['infiniteLoop'] ),
				'allowTouchMove' => $allow_touch_move,
				'mousewheel'     => ! empty( $attrs['mousewheelControl'] ),
				'keyboard'       => ! empty( $attrs['keyboardNavigation'] ) ? [
					'enabled'        => true,
					'onlyInViewport' => true,
					'pageUpDown'     => false,
				] : false,
				'breakpoints'    => $breakpoints,
				'navigation'     => [
					'enabled' => $any_nav,
				],
				'pagination'     => [
					'enabled'        => $any_pagi,
					'type'           => $pagination_type,
					'dynamicBullets' => $dynamic_bullets,
					'clickable'      => true,
				],
			];

			if ( $autoplay ) {
				$pause_on_hover = ! empty( $attrs['pauseOnHover'] );
				if ( 'gslider-blocks/post-carousel' === $block_name ) {
					$card_hover     = isset( $attrs['cardHoverAnimation'] ) && is_string( $attrs['cardHoverAnimation'] ) ? $attrs['cardHoverAnimation'] : 'none';
					$pause_on_hover = $pause_on_hover || ! empty( $attrs['enableCardTilt'] ) || 'none' !== $card_hover;
				}

				$config['autoplay'] = [
					'pauseOnMouseEnter'    => $pause_on_hover,
					'disableOnInteraction' => false,
					'stopOnLastSlide'      => ! empty( $attrs['stopOnLastSlide'] ),
					'reverseDirection'     => ! empty( $attrs['reverseDirection'] ),
				];
			} else {
				$config['autoplay'] = false;
			}

			// Post Carousel slides vertically only where the front end does, and keeps its bullets in a row there.
			if ( $is_query_carousel ) {
				$is_vertical = 'vertical' === ( $is_post_carousel ? PostCarouselRenderer::resolve_carousel_direction( $attrs ) : CarouselEffect::resolve_direction( $attrs ) );
			} else {
				$is_vertical = $is_vertical_image_slider || 'vertical' === ( $attrs['direction'] ?? 'horizontal' );
			}
			if ( ( $is_query_carousel && $is_vertical ) || $is_vertical_image_slider ) {
				$config['pagination']['dynamicBullets']      = false;
				$config['pagination']['progressbarOpposite'] = true;
			}
			if ( $is_vertical_image_slider ) {
				// The page scrolls on at the first and the last slide.
				$config['touchReleaseOnEdges'] = true;
				if ( $config['mousewheel'] ) {
					$config['mousewheel'] = [ 'releaseOnEdges' => true ];
				}
			}

			if ( ( $is_query_carousel || $is_single_slide ) && 'fade' === $effect ) {
				$config['fadeEffect'] = [ 'crossFade' => true ];
			}

			if ( $is_single_slide && 'flip' === $effect ) {
				$config['flipEffect'] = [ 'slideShadows' => false ];
			}

			if ( $is_single_slide && 'cube' === $effect ) {
				$config['cubeEffect'] = [
					'shadow'       => false,
					'slideShadows' => false,
				];
			}

			if ( $uses_slider_type && 'creative' === $slide_effect ) {
				$config['creativeEffect'] = [
					'prev' => [
						'shadow'    => true,
						'translate' => [ 0, 0, -400 ],
					],
					'next' => [
						'translate' => $is_vertical ? [ 0, '100%', 0 ] : [ '100%', 0, 0 ],
					],
				];
			}

			if ( $is_vertical ) {
				$config['direction'] = 'vertical';
			}

			// Vertical slides use the fixed height, autoHeight does not work with it.
			if ( ! $is_vertical && isset( $attrs['layoutHeightSwitcher'] ) && 'adapt' === $attrs['layoutHeightSwitcher'] ) {
				$config['autoHeight'] = true;
			}

			if ( 'gslider-blocks/flexi-content' === $block_name ) {
				$config['observer']       = true;
				$config['observeParents'] = true;
				$config['resizeObserver'] = true;
			}

			if ( $grab_cursor ) {
				$config['grabCursor'] = true;
			}

			if ( 'gslider-blocks/post-carousel' === $block_name && ! empty( $attrs['enableSpotlight'] ) ) {
				$config['centeredSlides'] = true;
			}

			if ( in_array( $block_name, [ 'gslider-blocks/flexi-content', 'gslider-blocks/image-slider', 'gslider-blocks/post-carousel', 'gslider-blocks/product-carousel' ], true ) && ! $is_single_slide && ! empty( $attrs['centeredSlides'] ) ) {
				$config['centeredSlides'] = true;
			}

			// As in the markup: only without the loop.
			if ( 'gslider-blocks/image-slider' === $block_name && ! empty( $attrs['rewind'] ) && ! $config['loop'] ) {
				$config['rewind'] = true;
			}

			// As in the markup: only for one row that has an end, and no active slide in the middle.
			if ( 'gslider-blocks/image-slider' === $block_name && true === ( $attrs['centerFewSlides'] ?? false ) && ! $config['loop'] && ! $rows && ! $is_single_slide && empty( $attrs['centeredSlides'] ) && 'marquee' !== ( $attrs['carouselMode'] ?? '' ) ) {
				$config['centerInsufficientSlides'] = true;
			}

			if ( $is_single_slide && 'cards' === $effect ) {
				$config['cardsEffect'] = [ 'slideShadows' => (bool) ( $attrs['cardsSlideShadows'] ?? true ) ];
			}

			// As in the markup: the Image Slider needs the swipe, an effect that slides, and no marquee.
			$can_drag_freely = $is_query_carousel || ( 'gslider-blocks/image-slider' === $block_name && $allow_touch_move && ! $is_single_slide && 'marquee' !== ( $attrs['carouselMode'] ?? '' ) );
			if ( $can_drag_freely && ! empty( $attrs['freeMode'] ) ) {
				$config['freeMode'] = [
					'enabled'  => true,
					'momentum' => true,
				];
			}

			return $config;
		}

		/**
		 * Returns the rows of an Image Slider on each device, as rows.ts does.
		 *
		 * @since 1.2.5
		 *
		 * @param array    $attrs            Block attributes.
		 * @param string[] $vertical_devices Devices on which the slides move up and down.
		 * @return array<string, int>|null Null for one row everywhere.
		 */
		private static function image_slider_rows( array $attrs, array $vertical_devices ): ?array {
			if ( 'marquee' === ( $attrs['carouselMode'] ?? '' ) ) {
				return null;
			}
			$rows = SwiperSettingsBuilder::carousel_rows(
				$attrs,
				[ 'carousel_direction' => 'horizontal' ],
				! empty( $attrs['centeredSlides'] )
			);
			if ( ! $rows ) {
				return null;
			}
			$auto_width = is_array( $attrs['carouselAutoWidth'] ?? null ) ? $attrs['carouselAutoWidth'] : [];
			foreach ( $rows as $device => $count ) {
				if ( in_array( $device, $vertical_devices, true ) || true === ( $auto_width[ $device ] ?? false ) ) {
					$rows[ $device ] = 1;
				}
			}
			return 1 === max( $rows ) ? null : $rows;
		}

		/**
		 * Returns the settings an Image Slider with the Unfold layout runs with.
		 *
		 * The rule is the one of unfold.ts: one column that rewinds, without the
		 * settings that have no place in a row of doors.
		 *
		 * @since 1.2.5
		 *
		 * @param array $attrs Block attributes.
		 * @return array
		 */
		private static function unfold_settings( array $attrs ): array {
			$one = [
				'Desktop' => 1,
				'Tablet'  => 1,
				'Mobile'  => 1,
			];
			return array_merge(
				$attrs,
				[
					'carouselPerColumn' => $one,
					'carouselAutoWidth' => [],
					'carouselRows'      => $one,
					'slidesPerStep'     => $one,
					'centeredSlides'    => false,
					'centerFewSlides'   => false,
					'carouselEffect'    => 'slide',
					'freeMode'          => false,
					'carouselDirection' => 'horizontal',
					'infiniteLoop'      => false,
					'rewind'            => ! empty( $attrs['infiniteLoop'] ) || ! empty( $attrs['rewind'] ),
				]
			);
		}

		/**
		 * Fills omitted Swiper attributes with that block's attribute defaults.
		 *
		 * Only the attributes in SWIPER_ATTRIBUTES are filled. A stored value,
		 * including numeric 0 and boolean false, is left as stored. A stored
		 * per-device map that lacks a device gets that device's default, or for the
		 * columns and gaps of the Image Slider what its markup holds.
		 *
		 * @since 1.1.9
		 *
		 * @param string $block_name Block name.
		 * @param array  $attrs      Raw block attributes.
		 * @return array Attributes with missing Swiper defaults filled in.
		 */
		private static function merge_swiper_defaults( string $block_name, array $attrs ): array {
			$defaults = array_intersect_key(
				self::attribute_defaults( $block_name ),
				array_flip( self::SWIPER_ATTRIBUTES )
			);

			foreach ( $defaults as $key => $default ) {
				if ( ! array_key_exists( $key, $attrs ) ) {
					$attrs[ $key ] = $default;
					continue;
				}

				if ( is_array( $default ) && is_array( $attrs[ $key ] ) ) {
					if ( 'gslider-blocks/image-slider' === $block_name ) {
						$default = self::IMAGE_SLIDER_DEVICE_FALLBACKS[ $key ] ?? $default;
					}
					foreach ( $default as $device => $value ) {
						if ( ! array_key_exists( $device, $attrs[ $key ] ) ) {
							$attrs[ $key ][ $device ] = $value;
						}
					}
				}
			}

			return $attrs;
		}

		/**
		 * Extracts the pre-generated blockStyle CSS string from attributes.
		 *
		 * Applies the same block-ID validation and selector scoping as
		 * StyleGenerator so the REST `css` field cannot carry unscoped rules.
		 *
		 * @since 1.1.9
		 *
		 * @param array $attrs Block attributes.
		 * @return string Sanitized, scoped CSS stylesheet string.
		 */
		public static function extract_block_styles( array $attrs ): string {
			if ( empty( $attrs['blockStyle'] ) || ! is_string( $attrs['blockStyle'] ) ) {
				return '';
			}

			$raw_id   = isset( $attrs['blockId'] ) && is_string( $attrs['blockId'] ) ? $attrs['blockId'] : '';
			$block_id = sanitize_key( $raw_id );

			if ( ! StyleGenerator::is_valid_block_id( $block_id ) ) {
				return '';
			}

			return StyleGenerator::getInstance()->sanitize_css( $attrs['blockStyle'], $block_id );
		}

		/**
		 * Leaves out the slides an Image Slider hides, as its saved markup does.
		 *
		 * @since 1.2.5
		 *
		 * @param array $attrs Block attributes.
		 * @return array The attributes, without the hidden slides.
		 */
		private static function without_hidden_slides( array $attrs ): array {
			if ( isset( $attrs['images'] ) && is_array( $attrs['images'] ) ) {
				$attrs['images'] = array_values(
					array_filter(
						$attrs['images'],
						static function ( $item ) {
							return ! is_array( $item ) || true !== ( $item['hidden'] ?? false );
						}
					)
				);
			}
			return $attrs;
		}

		/**
		 * Normalizes Image Slider slides.
		 *
		 * @since 1.1.9
		 *
		 * @param array $attrs Block attributes.
		 * @return array Normalized array of slides.
		 */
		public static function normalize_image_slider( array $attrs ): array {
			$attrs  = self::without_hidden_slides( $attrs );
			$images = isset( $attrs['images'] ) && is_array( $attrs['images'] ) ? $attrs['images'] : [];
			$slides = [];

			foreach ( $images as $index => $item ) {
				if ( ! is_array( $item ) ) {
					continue;
				}

				// Old slides have no video keys, which means the same as 'html5'
				$video_source = isset( $item['videoSource'] ) && in_array( $item['videoSource'], array( 'html5', 'youtube', 'vimeo', 'file' ), true )
					? $item['videoSource']
					: 'html5';

				$slides[] = [
					'id'                 => self::sanitize_attr_value( 'id', $item['id'] ?? ( $index + 1 ) ),
					'url'                => esc_url_raw( $item['url'] ?? '' ),
					'alt'                => sanitize_text_field( $item['alt'] ?? '' ),
					'altDecorative'      => ! empty( $item['altDecorative'] ),
					'caption'            => sanitize_text_field( $item['caption'] ?? '' ),
					'link'               => esc_url_raw( $item['link'] ?? '' ),
					'tooltipText'        => sanitize_text_field( $item['tooltipText'] ?? '' ),
					'videoSource'        => $video_source,
					'videoExternalUrl'   => esc_url_raw( $item['videoExternalUrl'] ?? '' ),
					'videoExternalId'    => sanitize_text_field( $item['videoExternalId'] ?? '' ),
					'videoFileUrl'       => esc_url_raw( $item['videoFileUrl'] ?? '' ),
					'videoFileId'        => absint( $item['videoFileId'] ?? 0 ),
					'videoPlayback'      => 'background' === ( $item['videoPlayback'] ?? '' ) ? 'background' : '',
					'videoCaptionsUrl'   => esc_url_raw( $item['videoCaptionsUrl'] ?? '' ),
					'videoCaptionsId'    => absint( $item['videoCaptionsId'] ?? 0 ),
					'videoCaptionsLang'  => sanitize_text_field( $item['videoCaptionsLang'] ?? '' ),
					'videoCaptionsLabel' => sanitize_text_field( $item['videoCaptionsLabel'] ?? '' ),
					'slideHash'          => sanitize_title( sanitize_text_field( $item['slideHash'] ?? '' ) ),
					'buttonText'         => sanitize_text_field( $item['buttonText'] ?? '' ),
					'buttonLink'         => esc_url_raw( $item['buttonLink'] ?? '' ),
					'buttonTargetLink'   => ! empty( $item['buttonTargetLink'] ),
					'buttonNofollow'     => ! empty( $item['buttonNofollow'] ),
					'buttonSponsored'    => ! empty( $item['buttonSponsored'] ),
					'overlayColor'       => sanitize_text_field( $item['overlayColor'] ?? '' ),
					'tabletImageUrl'     => esc_url_raw( $item['tabletImageUrl'] ?? '' ),
					'tabletImageId'      => absint( $item['tabletImageId'] ?? 0 ),
					'mobileImageUrl'     => esc_url_raw( $item['mobileImageUrl'] ?? '' ),
					'mobileImageId'      => absint( $item['mobileImageId'] ?? 0 ),
				];
			}

			return $slides;
		}

		/**
		 * Normalizes Logo Carousel slides.
		 *
		 * @since 1.1.9
		 *
		 * @param array $attrs Block attributes.
		 * @return array Normalized array of slides.
		 */
		public static function normalize_logo_carousel( array $attrs ): array {
			$logos  = isset( $attrs['logos'] ) && is_array( $attrs['logos'] ) ? $attrs['logos'] : [];
			$slides = [];

			foreach ( $logos as $index => $item ) {
				if ( ! is_array( $item ) ) {
					continue;
				}

				$slides[] = [
					'id'          => self::sanitize_attr_value( 'id', $item['id'] ?? ( $index + 1 ) ),
					'url'         => esc_url_raw( $item['url'] ?? '' ),
					'alt'         => sanitize_text_field( $item['alt'] ?? '' ),
					'caption'     => sanitize_text_field( $item['caption'] ?? '' ),
					'link'        => esc_url_raw( $item['link'] ?? '' ),
					'tooltipText' => sanitize_text_field( $item['tooltipText'] ?? '' ),
				];
			}

			return $slides;
		}

		/**
		 * Normalizes Testimonial slides.
		 *
		 * @since 1.1.9
		 *
		 * @param array $attrs Block attributes.
		 * @return array Normalized array of slides.
		 */
		public static function normalize_testimonial( array $attrs ): array {
			$items  = isset( $attrs['sliderItems'] ) && is_array( $attrs['sliderItems'] ) ? $attrs['sliderItems'] : [];
			$slides = [];

			foreach ( $items as $index => $item ) {
				if ( ! is_array( $item ) ) {
					continue;
				}

				$author_image_url = '';
				$author_image_alt = '';
				if ( ! empty( $item['authorImage'] ) && is_array( $item['authorImage'] ) ) {
					$author_image_url = esc_url_raw( $item['authorImage']['url'] ?? '' );
					$author_image_alt = sanitize_text_field( $item['authorImage']['alt'] ?? '' );
				}

				$rating = isset( $item['ratingNumber'] ) ? (float) $item['ratingNumber'] : 5.0;

				$slides[] = [
					'id'                => self::sanitize_attr_value( 'id', $item['id'] ?? ( $index + 1 ) ),
					'authorName'        => wp_kses_post( $item['authorName'] ?? '' ),
					'authorDesignation' => wp_kses_post( $item['authorDesignation'] ?? '' ),
					'reviewDate'        => wp_kses_post( $item['reviewDate'] ?? '' ),
					'authorImageUrl'    => $author_image_url,
					'authorImageAlt'    => $author_image_alt,
					'testimonialTitle'  => wp_kses_post( $item['testimonialTitle'] ?? '' ),
					'testimonialText'   => wp_kses_post( $item['testimonialText'] ?? '' ),
					'ratingNumber'      => max( 0.0, min( 5.0, $rating ) ),
				];
			}

			return $slides;
		}

		/**
		 * Normalizes Base block slides from sliderItems.
		 *
		 * @since 1.1.9
		 *
		 * @param array $attrs Block attributes.
		 * @return array Normalized array of slides.
		 */
		public static function normalize_base( array $attrs ): array {
			$items  = isset( $attrs['sliderItems'] ) && is_array( $attrs['sliderItems'] ) ? $attrs['sliderItems'] : [];
			$slides = [];

			foreach ( $items as $index => $item ) {
				if ( ! is_array( $item ) ) {
					continue;
				}

				$slides[] = [
					'id'                        => self::sanitize_attr_value( 'id', $item['id'] ?? ( $index + 1 ) ),
					'subTitle'                  => wp_kses_post( (string) ( $item['subTitle'] ?? '' ) ),
					'title'                     => wp_kses_post( (string) ( $item['title'] ?? '' ) ),
					'description'               => wp_kses_post( (string) ( $item['description'] ?? '' ) ),
					'primaryButtonText'         => wp_kses_post( (string) ( $item['primaryButtonText'] ?? '' ) ),
					'primaryButtonLink'         => esc_url_raw( (string) ( $item['primaryButtonLink'] ?? '' ) ),
					'primaryButtonTargetLink'   => self::base_flag( $item, 'primaryButtonTargetLink', true ),
					'primaryButtonNofollow'     => self::base_flag( $item, 'primaryButtonNofollow', false ),
					'primaryButtonSponsored'    => self::base_flag( $item, 'primaryButtonSponsored', false ),
					'secondaryButtonSwitcher'   => self::base_flag( $item, 'secondaryButtonSwitcher', false ),
					'secondaryButtonText'       => wp_kses_post( (string) ( $item['secondaryButtonText'] ?? '' ) ),
					'secondaryButtonLink'       => esc_url_raw( (string) ( $item['secondaryButtonLink'] ?? '' ) ),
					'secondaryButtonTargetLink' => self::base_flag( $item, 'secondaryButtonTargetLink', true ),
					'secondaryButtonNofollow'   => self::base_flag( $item, 'secondaryButtonNofollow', false ),
					'secondaryButtonSponsored'  => self::base_flag( $item, 'secondaryButtonSponsored', false ),
				];
			}

			return $slides;
		}

		/**
		 * Reads a base-slide button flag without turning it into a string.
		 *
		 * @since 1.1.9
		 *
		 * @param array  $item    Slide item.
		 * @param string $key     Attribute key.
		 * @param bool   $default Value used when the editor omitted the key.
		 * @return bool Boolean flag.
		 */
		private static function base_flag( array $item, string $key, bool $default ): bool {
			if ( ! array_key_exists( $key, $item ) ) {
				return $default;
			}

			return (bool) $item[ $key ];
		}

		/**
		 * Normalizes Flexi Content slides from inner blocks.
		 *
		 * @since 1.1.9
		 *
		 * @param array $inner_blocks Array of child blocks from parse_blocks().
		 * @return array Normalized array of slides.
		 */
		public static function normalize_flexi_content( array $inner_blocks ): array {
			$slides = [];

			foreach ( $inner_blocks as $index => $inner_block ) {
				if ( ! is_array( $inner_block ) ) {
					continue;
				}

				$inner_name  = $inner_block['blockName'] ?? '';
				$inner_attrs = isset( $inner_block['attrs'] ) && is_array( $inner_block['attrs'] ) ? $inner_block['attrs'] : [];
				$slide_id    = isset( $inner_attrs['blockId'] ) ? sanitize_key( $inner_attrs['blockId'] ) : ( 'slide-' . ( $index + 1 ) );

				// Render through StyleGenerator so the slide keeps its scoped <style> tags in REST output.
				$inner_html = class_exists( StyleGenerator::class )
					? StyleGenerator::render_block_with_styles( $inner_block )
					: render_block( $inner_block );

				$slides[] = [
					'id'          => $slide_id,
					'blockName'   => $inner_name,
					'innerHtml'   => $inner_html,
					'css'         => self::collect_inner_block_styles( $inner_block ),
					'innerBlocks' => self::sanitize_inner_blocks( isset( $inner_block['innerBlocks'] ) && is_array( $inner_block['innerBlocks'] ) ? $inner_block['innerBlocks'] : [] ),
				];
			}

			return $slides;
		}

		/**
		 * Normalizes Post Carousel slides by executing the configured WP_Query.
		 *
		 * Delegates query sanitization and excerpt resolution to PostCarouselRenderer
		 * and CardMarkupBuilder while returning structured JSON-safe post objects
		 * for headless frontends. Preserves and restores any prior global post and
		 * postdata context around each carousel query.
		 *
		 * @since 1.2.3
		 *
		 * @param array $attrs        Block attributes merged with defaults.
		 * @param int   $host_post_id Optional enclosing host post ID for related/exclude queries.
		 * @return array Normalized array of post slide objects.
		 */
		public static function normalize_post_carousel( array $attrs, int $host_post_id = 0 ): array {
			if (
				! class_exists( '\WP_Query' ) ||
				! class_exists( PostCarouselRenderer::class ) ||
				! function_exists( 'post_type_exists' ) ||
				! function_exists( 'is_post_type_viewable' )
			) {
				return [];
			}

			$previous_post = $GLOBALS['post'] ?? null;

			try {
				if ( $host_post_id > 0 && ( ! ( $previous_post instanceof \WP_Post ) || (int) $previous_post->ID !== $host_post_id ) && function_exists( 'get_post' ) ) {
					$host_post = get_post( $host_post_id );
					if ( $host_post instanceof \WP_Post ) {
						$GLOBALS['post'] = $host_post;
						if ( function_exists( 'setup_postdata' ) ) {
							setup_postdata( $host_post );
						}
					}
				}

				$query_options = PostQueryBuilder::parse_query_options( $attrs, $host_post_id );
				$query_args    = PostQueryBuilder::build_query_args( $query_options, $host_post_id );
				$context       = PostCarouselRenderer::build_render_context( $attrs );
				$posts_query   = new \WP_Query( $query_args );

				// Enforce the 1-30 cap even when WP_Query prepends sticky posts beyond posts_per_page.
				$posts_per_page = (int) $query_options['posts_per_page'];
				if ( is_array( $posts_query->posts ) && count( $posts_query->posts ) > $posts_per_page ) {
					$posts_query->posts      = array_slice( $posts_query->posts, 0, $posts_per_page );
					$posts_query->post_count = count( $posts_query->posts );
				}

				if ( ! $posts_query->have_posts() ) {
					return [];
				}

				$can_build_excerpt = class_exists( CardMarkupBuilder::class )
					&& function_exists( 'has_excerpt' )
					&& function_exists( 'get_the_excerpt' )
					&& function_exists( 'get_the_content' )
					&& function_exists( 'strip_shortcodes' )
					&& function_exists( 'wp_trim_words' );

				$slides = [];

				while ( $posts_query->have_posts() ) {
					$posts_query->the_post();
					$post_id = function_exists( 'get_the_ID' ) ? (int) get_the_ID() : 0;
					if ( $post_id <= 0 ) {
						continue;
					}

					$title = function_exists( 'get_the_title' )
						? sanitize_text_field( (string) get_the_title( $post_id ) )
						: '';

					if ( $can_build_excerpt ) {
						$excerpt = sanitize_text_field( CardMarkupBuilder::build_excerpt( $post_id, $context ) );
					} elseif ( function_exists( 'get_the_excerpt' ) ) {
						$excerpt = sanitize_text_field( (string) get_the_excerpt( $post_id ) );
					} else {
						$excerpt = '';
					}

					$link = function_exists( 'get_permalink' )
						? esc_url_raw( (string) get_permalink( $post_id ) )
						: '';

					$date = function_exists( 'get_the_date' )
						? sanitize_text_field( (string) get_the_date( '', $post_id ) )
						: '';

					$featured_image = null;
					if ( function_exists( 'has_post_thumbnail' ) && has_post_thumbnail( $post_id ) ) {
						$thumb_id  = function_exists( 'get_post_thumbnail_id' ) ? (int) get_post_thumbnail_id( $post_id ) : 0;
						$thumb_url = '';
						if ( function_exists( 'get_the_post_thumbnail_url' ) ) {
							$thumb_url = (string) get_the_post_thumbnail_url( $post_id, 'medium_large' );
						} elseif ( $thumb_id > 0 && function_exists( 'wp_get_attachment_image_src' ) ) {
							$thumb_src = wp_get_attachment_image_src( $thumb_id, 'medium_large' );
							$thumb_url = is_array( $thumb_src ) && ! empty( $thumb_src[0] ) ? (string) $thumb_src[0] : '';
						}

						$thumb_alt = '';
						if ( $thumb_id > 0 && function_exists( 'get_post_meta' ) ) {
							$thumb_alt = (string) get_post_meta( $thumb_id, '_wp_attachment_image_alt', true );
						}

						if ( '' !== $thumb_url ) {
							$featured_image = [
								'id'  => $thumb_id,
								'url' => esc_url_raw( $thumb_url ),
								'alt' => sanitize_text_field( '' !== $thumb_alt ? $thumb_alt : $title ),
							];
						}
					}

					$author_id   = function_exists( 'get_the_author_meta' ) ? (int) get_the_author_meta( 'ID' ) : 0;
					$author_name = function_exists( 'get_the_author' ) ? sanitize_text_field( (string) get_the_author() ) : '';
					// get_avatar_url() ignores the site's "Show Avatars" setting.
					$avatar_raw  = ( $author_id > 0 && function_exists( 'get_avatar_url' ) && get_option( 'show_avatars' ) ) ? get_avatar_url( $author_id, [ 'size' => 96 ] ) : '';
					$author      = [
						'id'     => $author_id,
						'name'   => $author_name,
						'avatar' => is_string( $avatar_raw ) && '' !== $avatar_raw ? esc_url_raw( $avatar_raw ) : '',
					];

					$categories = function_exists( 'get_the_category' )
						? self::normalize_post_terms( get_the_category( $post_id ), 'category' )
						: [];
					$tags       = function_exists( 'get_the_tags' )
						? self::normalize_post_terms( get_the_tags( $post_id ), 'post_tag' )
						: [];

					$slides[] = [
						'id'            => $post_id,
						'title'         => $title,
						'excerpt'       => $excerpt,
						'link'          => $link,
						'date'          => $date,
						'featuredImage' => $featured_image,
						'author'        => $author,
						'categories'    => $categories,
						'tags'          => $tags,
					];
				}

				return $slides;
			} finally {
				self::restore_post_context( $previous_post );
			}
		}

		/**
		 * Normalizes the headlines of a News Ticker block.
		 *
		 * Runs the same shared query as the front end and returns each post's
		 * ID, title, link and date.
		 *
		 * @since 1.2.3
		 *
		 * @param array $attrs        Block attributes merged with defaults.
		 * @param int   $host_post_id ID of the post holding the block, for related posts and "exclude current".
		 * @return array List of headline objects.
		 */
		public static function normalize_news_ticker( array $attrs, int $host_post_id = 0 ): array {
			if ( ! class_exists( '\WP_Query' ) || ! class_exists( PostQueryBuilder::class ) ) {
				return [];
			}

			$query_options = PostQueryBuilder::parse_query_options( $attrs, $host_post_id );
			$posts_query   = new \WP_Query( PostQueryBuilder::build_query_args( $query_options, $host_post_id ) );
			$posts         = is_array( $posts_query->posts ) ? array_slice( $posts_query->posts, 0, (int) $query_options['posts_per_page'] ) : [];

			$slides = [];
			foreach ( $posts as $post ) {
				$post_id = (int) ( is_object( $post ) ? $post->ID : $post );
				if ( $post_id <= 0 ) {
					continue;
				}
				$slides[] = [
					'id'    => $post_id,
					'title' => function_exists( 'get_the_title' ) ? sanitize_text_field( (string) get_the_title( $post_id ) ) : '',
					'link'  => function_exists( 'get_permalink' ) ? esc_url_raw( (string) get_permalink( $post_id ) ) : '',
					'date'  => function_exists( 'get_the_date' ) ? sanitize_text_field( (string) get_the_date( '', $post_id ) ) : '',
				];
			}

			return $slides;
		}

		/**
		 * Normalizes the comparisons of a Before/After block.
		 *
		 * One entry per comparison with both images. The images and their alt
		 * texts are the ones the page shows.
		 *
		 * @since 1.2.6
		 *
		 * @param array $attrs Block attributes merged with defaults.
		 * @return array List of comparisons, each with every key of an item.
		 */
		public static function normalize_before_after( array $attrs ): array {
			$slides = [];
			$size   = BeforeAfterRenderer::image_size( $attrs['imageSize'] ?? '' );
			foreach ( self::before_after_items( $attrs ) as $item ) {
				$item   = FilterType::item( $item, $attrs );
				$before = BeforeAfterRenderer::image_of( $item, 'before', $size );
				$middle = BeforeAfterRenderer::image_of( $item, 'middle', $size );
				$after  = BeforeAfterRenderer::image_of( $item, 'after', $size );
				if ( '' === $before['url'] || '' === $after['url'] ) {
					continue;
				}

				$item['beforeUrl'] = $before['url'];
				$item['beforeAlt'] = FilterType::is_copy( $attrs, 'before' ) ? '' : $before['alt'];
				$item['middleUrl'] = $middle['url'];
				$item['middleAlt'] = $middle['alt'];
				$item['afterUrl']  = $after['url'];
				$item['afterAlt']  = $after['alt'];

				$slides[] = self::clean_before_after_item( $item );
			}

			return $slides;
		}

		/**
		 * The stored items of a Before/After block, each with every key.
		 *
		 * @since 1.2.6
		 *
		 * @param array $attrs Block attributes.
		 * @return array List of complete items, not cleaned.
		 */
		private static function before_after_items( array $attrs ): array {
			$items = isset( $attrs['items'] ) && is_array( $attrs['items'] ) ? $attrs['items'] : [];

			return array_map( [ ItemDefaults::class, 'complete' ], array_values( array_filter( $items, 'is_array' ) ) );
		}

		/**
		 * Cleans one item of a Before/After block by the ending of its keys.
		 *
		 * `buttonUrl` is the link of the page, any other `...Url` is an address, `captionHtml` and `textHtml` are cleaned as on the
		 * page, any other `...Html` is formatted text, and every other string is plain
		 * text. Numbers, booleans and null keep their value and type. List items and per-device values use the key of the array that
		 * holds them. An entry whose key contains `<` is dropped.
		 *
		 * @since 1.2.6
		 *
		 * @param array $item Item, or a list or object inside one.
		 * @return array Cleaned item.
		 */
		public static function clean_before_after_item( array $item ): array {
			return self::clean_before_after_value( '', $item );
		}

		/**
		 * Cleans one value of a Before/After item, walking into nested arrays.
		 *
		 * @since 1.2.6
		 *
		 * @param string $key   Key that decides the rule.
		 * @param mixed  $value Value.
		 * @return mixed Cleaned value.
		 */
		private static function clean_before_after_value( string $key, $value ) {
			if ( is_array( $value ) ) {
				$clean = [];
				foreach ( $value as $child_key => $child ) {
					if ( false !== strpos( (string) $child_key, '<' ) ) {
						continue;
					}

					$inherits            = is_int( $child_key ) || in_array( $child_key, [ 'Desktop', 'Tablet', 'Mobile' ], true );
					$clean[ $child_key ] = self::clean_before_after_value( $inherits ? $key : $child_key, $child );
				}

				return $clean;
			}

			if ( ! is_string( $value ) ) {
				return $value;
			}

			if ( 'buttonUrl' === $key ) {
				return BeforeAfterRenderer::clean_link( $value );
			}

			if ( 'Url' === substr( $key, -3 ) ) {
				return esc_url_raw( $value );
			}

			if ( in_array( $key, [ 'captionHtml', 'textHtml' ], true ) ) {
				return BeforeAfterRenderer::clean_caption( $value );
			}

			return 'Html' === substr( $key, -4 ) ? wp_kses_post( $value ) : sanitize_text_field( $value );
		}

		/**
		 * Normalizes the products of a Product Carousel block.
		 *
		 * Runs the same product query as the front end. Without a supported
		 * WooCommerce there are no products, as on the page. Each product
		 * gives its ID, name, link, WooCommerce's price HTML, sale state and
		 * image URL.
		 *
		 * @since 1.2.4
		 *
		 * @param array $attrs        Block attributes merged with defaults.
		 * @param int   $host_post_id ID of the post holding the block; a product is the one the related source relates to.
		 * @return array List of product objects.
		 */
		public static function normalize_product_carousel( array $attrs, int $host_post_id = 0 ): array {
			if ( ! WooCommerceSupport::is_supported() || ! class_exists( '\WP_Query' ) ) {
				return [];
			}

			$query_options = ProductQueryBuilder::resolve_product_source( ProductQueryBuilder::parse_query_options( $attrs ), $host_post_id );
			$posts         = ProductQueryBuilder::product_ids( $query_options );

			$slides = [];
			foreach ( $posts as $post ) {
				$product = wc_get_product( is_object( $post ) ? $post->ID : $post );
				if ( ! $product ) {
					continue;
				}
				$image_id = (int) $product->get_image_id();
				$slides[] = [
					'id'        => (int) $product->get_id(),
					'title'     => sanitize_text_field( wp_strip_all_tags( (string) $product->get_name() ) ),
					'link'      => esc_url_raw( (string) $product->get_permalink() ),
					'priceHtml' => wp_kses_post( (string) $product->get_price_html() ),
					'onSale'    => (bool) $product->is_on_sale(),
					'image'     => $image_id && function_exists( 'wp_get_attachment_image_url' ) ? esc_url_raw( (string) wp_get_attachment_image_url( $image_id, 'woocommerce_thumbnail' ) ) : '',
				];
			}

			return $slides;
		}

		/**
		 * Restores the prior global post object and postdata state after nested queries.
		 *
		 * Calls `wp_reset_postdata()` first and then reinstates `$GLOBALS['post']`
		 * (and its `setup_postdata()` globals when `$previous_post` is a `WP_Post`)
		 * so REST and secondary-loop callers keep their original post context.
		 *
		 * @since 1.2.3
		 *
		 * @param mixed $previous_post Prior `$GLOBALS['post']` value saved before query execution.
		 * @return void
		 */
		private static function restore_post_context( $previous_post ): void {
			if ( function_exists( 'wp_reset_postdata' ) ) {
				wp_reset_postdata();
			}

			if ( $previous_post instanceof \WP_Post ) {
				$GLOBALS['post'] = $previous_post;
				if ( function_exists( 'setup_postdata' ) ) {
					setup_postdata( $previous_post );
				}
				return;
			}

			$GLOBALS['post'] = $previous_post;
		}

		/**
		 * Normalizes taxonomy term objects for a queried Post Carousel slide.
		 *
		 * @since 1.2.3
		 *
		 * @param mixed  $terms    Raw term list returned by WordPress taxonomy APIs.
		 * @param string $taxonomy Taxonomy slug ('category' or 'post_tag').
		 * @return array Normalized taxonomy term arrays.
		 */
		private static function normalize_post_terms( $terms, string $taxonomy ): array {
			if ( ! is_array( $terms ) || empty( $terms ) ) {
				return [];
			}

			$normalized = [];
			foreach ( $terms as $term ) {
				if ( ! is_object( $term ) || ! isset( $term->term_id, $term->name ) ) {
					continue;
				}

				$term_id  = (int) $term->term_id;
				$raw_slug = isset( $term->slug ) ? (string) $term->slug : (string) $term->name;
				$slug     = function_exists( 'sanitize_title' ) ? sanitize_title( $raw_slug ) : sanitize_key( $raw_slug );
				$link     = '';

				if ( 'category' === $taxonomy && function_exists( 'get_category_link' ) ) {
					$link = (string) get_category_link( $term_id );
				} elseif ( 'post_tag' === $taxonomy && function_exists( 'get_tag_link' ) ) {
					$link = (string) get_tag_link( $term_id );
				}

				$normalized[] = [
					'id'   => $term_id,
					'name' => sanitize_text_field( (string) $term->name ),
					'slug' => $slug,
					'link' => esc_url_raw( $link ),
				];
			}

			return $normalized;
		}

		/**
		 * Collects the sanitized blockStyle CSS of a block and all of its nested inner blocks.
		 *
		 * Exposed as slides[].css so headless consumers can apply Flexi Content slide styles
		 * without parsing <style> tags out of innerHtml.
		 *
		 * @since 1.2.0
		 *
		 * @param array $block Parsed block array.
		 * @return string Concatenated sanitized CSS (empty string when none).
		 */
		public static function collect_inner_block_styles( array $block ): string {
			$css   = [];
			$attrs = isset( $block['attrs'] ) && is_array( $block['attrs'] ) ? $block['attrs'] : [];
			$own   = self::extract_block_styles( $attrs );

			if ( '' !== $own ) {
				$css[] = $own;
			}

			if ( ! empty( $block['innerBlocks'] ) && is_array( $block['innerBlocks'] ) ) {
				foreach ( $block['innerBlocks'] as $child ) {
					if ( is_array( $child ) ) {
						$child_css = self::collect_inner_block_styles( $child );
						if ( '' !== $child_css ) {
							$css[] = $child_css;
						}
					}
				}
			}

			return implode( "\n", $css );
		}

	}

}
