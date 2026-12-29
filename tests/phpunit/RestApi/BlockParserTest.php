<?php
/**
 * Unit tests for GSlider\RestApi\BlockParser.
 *
 * Verifies that:
 * 1. normalize_block() accurately converts Gutenberg block comments and attributes into clean slide arrays.
 * 2. Default schema values are populated when omitted by the editor.
 * 3. Stored attribute overrides (e.g. false booleans, custom objects) are preserved without being overwritten.
 * 4. Image, Logo, Testimonial, and Flexi-Content slide structures are parsed with appropriate fields.
 * 5. blockStyle CSS is strictly sanitized to prevent arbitrary code injection for REST consumers.
 * 6. Flexi Content slides keep their CSS in REST output (slides[].css and <style> in innerHtml).
 * 7. Flexi Content vertical direction reaches swiperConfig and turns off autoHeight.
 * 8. Dynamic observers (observer, observeParents, resizeObserver) are passed in swiperConfig.
 * 9. Flexi Content grabCursor propagates only when enableGrabCursor and allowTouchMove are enabled.
 * 10. Post Carousel defaults, Swiper config, sticky overflow cap, and queried post slides normalize cleanly.
 * 11. Post Carousel preserves enclosing host post context across multiple carousels and restores prior post state.
 * 12. Reusable block (synced pattern) expansion only happens for published, unprotected, or readable wp_block posts.
 * 13. Testimonial vertical direction reaches swiperConfig and turns off autoHeight.
 * 14. Before/After returns one entry per complete comparison with the images the page shows, cleaned by the rule of its keys, and an empty swiperConfig.
 * 15. attrs, the Flexi Content innerBlocks tree and slide ids are sanitized like slides, and ordinary values are unchanged.
 *
 * @package GSlider\Tests\RestApi
 */

if ( ! function_exists( 'get_the_title' ) ) {
	/**
	 * Stub for WordPress get_the_title() supporting WP_Post instances and integer IDs.
	 *
	 * @param int|WP_Post $post Post ID or post object.
	 * @return string Post title.
	 */
	function get_the_title( $post = 0 ) {
		if ( is_object( $post ) && isset( $post->post_title ) ) {
			return (string) $post->post_title;
		}
		$post_id = is_int( $post ) ? $post : ( is_numeric( $post ) ? (int) $post : 0 );
		if ( $post_id > 0 && ! empty( $GLOBALS['gslider_test_bp_render_posts'] ) ) {
			foreach ( $GLOBALS['gslider_test_bp_render_posts'] as $candidate ) {
				if ( (int) $candidate->ID === $post_id ) {
					return (string) $candidate->post_title;
				}
			}
		}
		return ! empty( $GLOBALS['gslider_test_bp_current_post'] )
			? (string) $GLOBALS['gslider_test_bp_current_post']->post_title
			: '';
	}
}

if ( ! function_exists( 'parse_blocks' ) ) {
	/**
	 * Stub for WordPress parse_blocks() supporting overridden test block fixtures.
	 *
	 * @param string $content Raw post content containing serialized blocks.
	 * @return array Parsed block structure list.
	 */
	function parse_blocks( $content ) {
		if ( isset( $GLOBALS['gslider_test_bp_parsed_blocks'] ) && is_array( $GLOBALS['gslider_test_bp_parsed_blocks'] ) ) {
			return $GLOBALS['gslider_test_bp_parsed_blocks'];
		}
		if ( false !== strpos( (string) $content, 'wp:gslider-blocks/image-slider' ) ) {
			return [
				[
					'blockName'   => 'gslider-blocks/image-slider',
					'attrs'       => [
						'blockId'    => 'slider-abc123',
						'blockStyle' => '.slider-abc123 { border-radius: 8px; }',
					],
					'innerBlocks' => [],
				],
			];
		}
		if ( preg_match( '/<!--\s*wp:block\s+(\{.*?\})\s*\/-->/', (string) $content, $matches ) ) {
			$attrs   = [];
			$decoded = json_decode( $matches[1], true );
			if ( is_array( $decoded ) ) {
				$attrs = $decoded;
			}
			return [
				[
					'blockName'   => 'core/block',
					'attrs'       => $attrs,
					'innerBlocks' => [],
				],
			];
		}
		return [];
	}
}

if ( ! function_exists( 'esc_url_raw' ) ) {
	/**
	 * Stub for WordPress esc_url_raw() that drops URLs with an unsafe scheme.
	 *
	 * The bootstrap stub returns its input, which would hide a missing URL sanitizer.
	 *
	 * @param string $url Raw URL.
	 * @return string The URL, or an empty string for a scheme outside http, https, mailto and tel.
	 */
	function esc_url_raw( $url, $protocols = null ) {
		$url    = (string) $url;
		$scheme = [];
		if ( preg_match( '/^([a-z][a-z0-9+.\-]*):/i', preg_replace( '/[\x00-\x20]+/', '', $url ), $scheme )
			&& ! in_array( strtolower( $scheme[1] ), $protocols ?? [ 'http', 'https', 'mailto', 'tel', 'ftp', 'sms' ], true ) ) {
			return '';
		}
		return $url;
	}
}

if ( ! function_exists( 'wp_kses_post' ) ) {
	/**
	 * Stub for WordPress wp_kses_post() that removes scripting and keeps formatting tags.
	 *
	 * The bootstrap stub returns its input, which would hide a missing rich text filter.
	 *
	 * @param string $text Raw markup.
	 * @return string Markup without script, style and iframe elements, event handlers and script URLs.
	 */
	function wp_kses_post( $text ) {
		$text = preg_replace( '@<(script|style|iframe)\b[^>]*>.*?</\1\s*>@is', '', (string) $text );
		$text = preg_replace( '@</?(?:script|style|iframe)\b[^>]*>@i', '', $text );
		$text = preg_replace( '/\s+on[a-z]+\s*=\s*("[^"]*"|\'[^\']*\'|[^\s>]+)/i', '', $text );
		return preg_replace( '/\b(href|src)\s*=\s*(["\']?)\s*(?:javascript|vbscript|data)\s*:/i', '$1=$2', $text );
	}
}

require_once dirname( __DIR__ ) . '/stubs/wp-kses-escaping.php';
require_once dirname( __DIR__ ) . '/bootstrap.php';

if ( ! function_exists( 'sanitize_text_field' ) ) {
	function sanitize_text_field( $text ) {
		return is_string( $text ) ? trim( wp_strip_all_tags( $text ) ) : $text;
	}
}

if ( ! function_exists( 'sanitize_title' ) ) {
	function sanitize_title( $title ) {
		return trim( preg_replace( '/[^a-z0-9_-]+/', '-', strtolower( (string) $title ) ), '-' );
	}
}
if ( ! function_exists( 'absint' ) ) {
	function absint( $maybeint ) {
		return abs( (int) $maybeint );
	}
}
if ( ! function_exists( 'sanitize_key' ) ) {
	function sanitize_key( $key ) {
		$key = strtolower( (string) $key );
		return preg_replace( '/[^a-z0-9_\-]/', '', $key );
	}
}

if ( ! function_exists( 'render_block' ) ) {
	function render_block( $block ) {
		return '<p>flexi</p>';
	}
}

if ( ! function_exists( 'wp_strip_all_tags' ) ) {
	function wp_strip_all_tags( $text ) {
		return trim( strip_tags( preg_replace( '@<(script|style)[^>]*?>.*?</\\1>@si', '', (string) $text ) ) );
	}
}

set_error_handler(
	static function ( $severity, $message, $file, $line ) {
		fwrite( STDERR, "FAIL: PHP warning {$message} in {$file}:{$line}\n" );
		exit( 1 );
	}
);

require_once ABSPATH . 'includes/Interfaces/Registrable.php';
require_once ABSPATH . 'includes/Traits/SingletonTrait.php';
require_once ABSPATH . 'includes/Classes/SupportSVG.php';
require_once ABSPATH . 'includes/Utils/CssSanitizer.php';
require_once ABSPATH . 'includes/Utils/Helper.php';
require_once ABSPATH . 'includes/Classes/StyleGenerator.php';
require_once ABSPATH . 'includes/Carousel/AttributeSanitizer.php';
require_once ABSPATH . 'includes/Carousel/SwiperSettingsBuilder.php';
require_once ABSPATH . 'includes/Carousel/WrapperBuilder.php';
require_once ABSPATH . 'includes/Carousel/NavigationBuilder.php';
require_once ABSPATH . 'includes/Blocks/PostCarousel/CardMarkupBuilder.php';
require_once ABSPATH . 'includes/Query/PostQueryBuilder.php';
require_once ABSPATH . 'includes/Query/ProductQueryBuilder.php';
require_once ABSPATH . 'includes/Interfaces/Registrable.php';
require_once ABSPATH . 'includes/Traits/SingletonTrait.php';
require_once ABSPATH . 'includes/Query/ProductQueryCache.php';
// These tests change products between renders without WooCommerce's hooks: no query cache.
add_filter( 'gslider_product_carousel_query_cache', static function () { return false; } );
require_once ABSPATH . 'includes/Blocks/ProductCarousel/WooCommerceSupport.php';
require_once ABSPATH . 'includes/Blocks/NewsTicker/NewsTickerRenderer.php';
require_once ABSPATH . 'includes/Blocks/PostCarousel/PostCarouselRenderer.php';
require_once ABSPATH . 'includes/RestApi/BlockParser.php';

$GLOBALS['gslider_test_bp_render_posts']         = [];
$GLOBALS['gslider_test_bp_current_post']         = null;
$GLOBALS['gslider_test_bp_thumbnails']           = [];
$GLOBALS['gslider_test_bp_thumb_urls']           = [];
$GLOBALS['gslider_test_bp_thumb_alts']           = [];
$GLOBALS['gslider_test_bp_excerpts']             = [];
$GLOBALS['gslider_test_bp_categories']           = [];
$GLOBALS['gslider_test_bp_tags']                 = [];
$GLOBALS['gslider_test_bp_sticky_extra']         = 0;
$GLOBALS['gslider_test_bp_queries']              = [];
$GLOBALS['gslider_test_bp_post_types']           = [];
$GLOBALS['gslider_test_bp_related_cats']         = [];
$GLOBALS['gslider_test_bp_related_tags']         = [];
$GLOBALS['gslider_test_bp_parsed_blocks']        = null;
$GLOBALS['gslider_test_bp_setup_postdata_calls'] = [];

if ( ! function_exists( 'sanitize_html_class' ) ) {
	/**
	 * Stub for WordPress sanitize_html_class().
	 *
	 * @param string $classname Raw CSS class token.
	 * @param string $fallback  Fallback class token when sanitized output is empty.
	 * @return string Sanitized CSS class name.
	 */
	function sanitize_html_class( $classname, $fallback = '' ) {
		$sanitized = preg_replace( '|%[a-fA-F0-9][a-fA-F0-9]|', '', (string) $classname );
		$sanitized = preg_replace( '/[^A-Za-z0-9_-]/', '', (string) $sanitized );
		if ( '' === $sanitized && '' !== $fallback ) {
			return sanitize_html_class( $fallback );
		}
		return (string) $sanitized;
	}
}

if ( ! function_exists( 'post_type_exists' ) ) {
	/**
	 * Stub for WordPress post_type_exists().
	 *
	 * @param string $post_type Post type slug.
	 * @return bool True when post type is registered in the test harness.
	 */
	function post_type_exists( $post_type ) {
		return in_array( $post_type, [ 'post', 'page', 'portfolio' ], true );
	}
}

if ( ! function_exists( 'is_post_type_viewable' ) ) {
	/**
	 * Stub for WordPress is_post_type_viewable().
	 *
	 * @param string $post_type Post type slug.
	 * @return bool True when post type is publicly viewable in the test harness.
	 */
	function is_post_type_viewable( $post_type ) {
		return in_array( $post_type, [ 'post', 'page', 'portfolio' ], true );
	}
}

if ( ! function_exists( 'get_the_ID' ) ) {
	/**
	 * Stub for WordPress get_the_ID().
	 *
	 * @return int Active loop post ID, falling back to `$GLOBALS['post']`, or `0`.
	 */
	function get_the_ID() {
		if ( ! empty( $GLOBALS['gslider_test_bp_current_post'] ) && isset( $GLOBALS['gslider_test_bp_current_post']->ID ) ) {
			return (int) $GLOBALS['gslider_test_bp_current_post']->ID;
		}
		if ( isset( $GLOBALS['post'] ) && $GLOBALS['post'] instanceof WP_Post ) {
			return (int) $GLOBALS['post']->ID;
		}
		return 0;
	}
}

if ( ! function_exists( 'get_post_type' ) ) {
	/**
	 * Stub for WordPress get_post_type().
	 *
	 * @param int|WP_Post|null $post Post ID or object.
	 * @return string|false Resolved post type slug, or `'post'` fallback.
	 */
	function get_post_type( $post = null ) {
		$post_id = $post instanceof WP_Post ? (int) $post->ID : (int) $post;
		if ( $post_id > 0 && isset( $GLOBALS['gslider_test_bp_post_types'][ $post_id ] ) ) {
			return (string) $GLOBALS['gslider_test_bp_post_types'][ $post_id ];
		}
		return 'post';
	}
}

if ( ! function_exists( 'wp_get_post_categories' ) ) {
	/**
	 * Stub for WordPress wp_get_post_categories().
	 *
	 * @param int   $post_id Post ID.
	 * @param array $args    Optional term query arguments.
	 * @return int[] Assigned category term IDs.
	 */
	function wp_get_post_categories( $post_id = 0, $args = [] ) {
		unset( $args );
		return $GLOBALS['gslider_test_bp_related_cats'][ (int) $post_id ] ?? [];
	}
}

if ( ! function_exists( 'wp_get_post_terms' ) ) {
	/**
	 * Stub for WordPress wp_get_post_terms().
	 *
	 * @param int    $post_id  Post ID.
	 * @param string $taxonomy Taxonomy slug.
	 * @param array  $args     Optional term query arguments.
	 * @return int[] Assigned taxonomy term IDs.
	 */
	function wp_get_post_terms( $post_id = 0, $taxonomy = 'post_tag', $args = [] ) {
		unset( $taxonomy, $args );
		return $GLOBALS['gslider_test_bp_related_tags'][ (int) $post_id ] ?? [];
	}
}

if ( ! function_exists( 'is_wp_error' ) ) {
	/**
	 * Stub for WordPress is_wp_error().
	 *
	 * @param mixed $thing Candidate value.
	 * @return bool True when `$thing` is a `WP_Error` instance.
	 */
	function is_wp_error( $thing ) {
		return $thing instanceof WP_Error;
	}
}

if ( ! function_exists( 'has_excerpt' ) ) {
	/**
	 * Stub for WordPress has_excerpt().
	 *
	 * @param int|WP_Post $post Post ID or object.
	 * @return bool True when explicit excerpt exists in the test map.
	 */
	function has_excerpt( $post = 0 ) {
		return ! empty( $GLOBALS['gslider_test_bp_excerpts'][ (int) $post ] );
	}
}

if ( ! function_exists( 'get_the_excerpt' ) ) {
	/**
	 * Stub for WordPress get_the_excerpt().
	 *
	 * @param int|WP_Post|null $post Optional post ID or object.
	 * @return string Explicit or fallback post content string.
	 */
	function get_the_excerpt( $post = null ) {
		$id = is_int( $post ) ? $post : get_the_ID();
		if ( ! empty( $GLOBALS['gslider_test_bp_excerpts'][ $id ] ) ) {
			return (string) $GLOBALS['gslider_test_bp_excerpts'][ $id ];
		}
		return $GLOBALS['gslider_test_bp_current_post'] ? (string) $GLOBALS['gslider_test_bp_current_post']->post_content : '';
	}
}

if ( ! function_exists( 'get_the_content' ) ) {
	/**
	 * Stub for WordPress get_the_content().
	 *
	 * @param string|null      $more_link_text Optional read-more link text.
	 * @param bool             $strip_teaser   Whether to strip teaser text.
	 * @param int|WP_Post|null $post           Optional post ID or object.
	 * @return string Active post content string.
	 */
	function get_the_content( $more_link_text = null, $strip_teaser = false, $post = null ) {
		unset( $more_link_text, $strip_teaser, $post );
		return $GLOBALS['gslider_test_bp_current_post'] ? (string) $GLOBALS['gslider_test_bp_current_post']->post_content : '';
	}
}

if ( ! function_exists( 'strip_shortcodes' ) ) {
	/**
	 * Stub for WordPress strip_shortcodes().
	 *
	 * @param string $content Raw post content.
	 * @return string Content with bracketed shortcodes removed.
	 */
	function strip_shortcodes( $content ) {
		return (string) preg_replace( '/\[[^\]]+\]/', '', (string) $content );
	}
}

if ( ! function_exists( 'wp_trim_words' ) ) {
	/**
	 * Stub for WordPress wp_trim_words().
	 *
	 * @param string      $text      Input text.
	 * @param int         $num_words Maximum word count.
	 * @param string|null $more      Trailing truncation indicator.
	 * @return string Trimmed text string.
	 */
	function wp_trim_words( $text, $num_words = 55, $more = null ) {
		if ( null === $more ) {
			$more = '&hellip;';
		}
		$words = preg_split( '/[\n\r\t ]+/', trim( (string) $text ), $num_words + 1, PREG_SPLIT_NO_EMPTY );
		if ( count( $words ) > $num_words ) {
			array_pop( $words );
			return implode( ' ', $words ) . $more;
		}
		return implode( ' ', $words );
	}
}

if ( ! function_exists( 'get_permalink' ) ) {
	/**
	 * Stub for WordPress get_permalink().
	 *
	 * @param int|WP_Post $post Post ID or object.
	 * @return string Canonical mock permalink URL.
	 */
	function get_permalink( $post = 0 ) {
		$id = $post ? (int) $post : get_the_ID();
		return 'https://example.org/post-' . $id . '/';
	}
}

if ( ! function_exists( 'get_the_date' ) ) {
	/**
	 * Stub for WordPress get_the_date().
	 *
	 * @param string           $format Optional date format.
	 * @param int|WP_Post|null $post   Optional post ID or object.
	 * @return string Formatted date label.
	 */
	function get_the_date( $format = '', $post = null ) {
		unset( $format, $post );
		return 'November 10, 2026';
	}
}

if ( ! function_exists( 'has_post_thumbnail' ) ) {
	/**
	 * Stub for WordPress has_post_thumbnail().
	 *
	 * @param int|WP_Post|null $post Optional post ID or object.
	 * @return bool True when a featured thumbnail ID exists for the post.
	 */
	function has_post_thumbnail( $post = null ) {
		$id = is_int( $post ) ? $post : get_the_ID();
		return ! empty( $GLOBALS['gslider_test_bp_thumbnails'][ $id ] );
	}
}

if ( ! function_exists( 'get_post_thumbnail_id' ) ) {
	/**
	 * Stub for WordPress get_post_thumbnail_id().
	 *
	 * @param int|WP_Post|null $post Optional post ID or object.
	 * @return int Attachment ID or `0`.
	 */
	function get_post_thumbnail_id( $post = null ) {
		$id = is_int( $post ) ? $post : get_the_ID();
		return (int) ( $GLOBALS['gslider_test_bp_thumbnails'][ $id ] ?? 0 );
	}
}

if ( ! function_exists( 'get_the_post_thumbnail_url' ) ) {
	/**
	 * Stub for WordPress get_the_post_thumbnail_url().
	 *
	 * @param int|WP_Post|null $post Optional post ID or object.
	 * @param string           $size Requested image size slug.
	 * @return string Thumbnail URL or empty string.
	 */
	function get_the_post_thumbnail_url( $post = null, $size = 'post-thumbnail' ) {
		unset( $size );
		$id = is_int( $post ) ? $post : get_the_ID();
		return $GLOBALS['gslider_test_bp_thumb_urls'][ $id ] ?? '';
	}
}

if ( ! function_exists( 'get_post_meta' ) ) {
	/**
	 * Stub for WordPress get_post_meta().
	 *
	 * @param int    $post_id Attachment or post ID.
	 * @param string $key     Meta key.
	 * @param bool   $single  Whether to return a single value.
	 * @return string Mock attachment alt text.
	 */
	function get_post_meta( $post_id, $key = '', $single = false ) {
		unset( $key, $single );
		return $GLOBALS['gslider_test_bp_thumb_alts'][ $post_id ] ?? '';
	}
}

if ( ! function_exists( 'get_the_author_meta' ) ) {
	/**
	 * Stub for WordPress get_the_author_meta().
	 *
	 * @param string $field Requested author field.
	 * @return int Mock author ID.
	 */
	function get_the_author_meta( $field = '' ) {
		unset( $field );
		return 14;
	}
}

if ( ! function_exists( 'get_the_author' ) ) {
	/**
	 * Stub for WordPress get_the_author().
	 *
	 * @return string Mock author display name.
	 */
	function get_the_author() {
		return 'Alex Writer';
	}
}

if ( ! function_exists( 'get_avatar_url' ) ) {
	/**
	 * Stub for WordPress get_avatar_url().
	 *
	 * @param mixed      $id_or_email Author ID, email, or user object.
	 * @param array|null $args        Optional avatar options.
	 * @return string Mock avatar URL.
	 */
	function get_avatar_url( $id_or_email, $args = null ) {
		unset( $args );
		return 'https://example.org/avatar-' . intval( $id_or_email ) . '.png';
	}
}

if ( ! function_exists( 'get_the_category' ) ) {
	/**
	 * Stub for WordPress get_the_category().
	 *
	 * @param int|false $id Post ID.
	 * @return array Category term objects.
	 */
	function get_the_category( $id = false ) {
		return $GLOBALS['gslider_test_bp_categories'][ $id ] ?? [];
	}
}

if ( ! function_exists( 'get_category_link' ) ) {
	/**
	 * Stub for WordPress get_category_link().
	 *
	 * @param int $term_id Category term ID.
	 * @return string Mock category archive URL.
	 */
	function get_category_link( $term_id ) {
		return 'https://example.org/category/' . intval( $term_id ) . '/';
	}
}

if ( ! function_exists( 'get_the_tags' ) ) {
	/**
	 * Stub for WordPress get_the_tags().
	 *
	 * @param int $post_id Post ID.
	 * @return array Tag term objects.
	 */
	function get_the_tags( $post_id = 0 ) {
		return $GLOBALS['gslider_test_bp_tags'][ $post_id ] ?? [];
	}
}

if ( ! function_exists( 'get_tag_link' ) ) {
	/**
	 * Stub for WordPress get_tag_link().
	 *
	 * @param int $term_id Tag term ID.
	 * @return string Mock tag archive URL.
	 */
	function get_tag_link( $term_id ) {
		return 'https://example.org/tag/' . intval( $term_id ) . '/';
	}
}

if ( ! function_exists( 'setup_postdata' ) ) {
	/**
	 * Stub for WordPress setup_postdata().
	 *
	 * @param WP_Post|object|int $post Post object or ID to register as active template data.
	 * @return bool True when postdata was populated.
	 */
	function setup_postdata( $post ) {
		if ( $post instanceof WP_Post ) {
			$GLOBALS['gslider_test_bp_current_post']         = $post;
			$GLOBALS['gslider_test_bp_setup_postdata_calls'][] = (int) $post->ID;
			return true;
		}
		return false;
	}
}

if ( ! function_exists( 'wp_reset_postdata' ) ) {
	/**
	 * Stub for WordPress wp_reset_postdata() simulating REST context without main query post.
	 *
	 * @return void
	 */
	function wp_reset_postdata() {
		$GLOBALS['gslider_test_bp_current_post'] = null;
		$GLOBALS['post']                         = null;
	}
}

if ( ! class_exists( 'WP_Query' ) ) {
	/**
	 * Lightweight WP_Query stub for testing BlockParser Post Carousel queries.
	 *
	 * @package GSlider\Tests\RestApi
	 */
	class WP_Query {

		/**
		 * Queried post objects.
		 *
		 * @var WP_Post[]
		 */
		public $posts = [];

		/**
		 * Total post count in the simulated result set.
		 *
		 * @var int
		 */
		public $post_count = 0;

		/**
		 * Zero-based index of the active loop item.
		 *
		 * @var int
		 */
		public $current_post = -1;

		/**
		 * Initializes the mock query and records received WP_Query arguments.
		 *
		 * @param array $args WP_Query arguments compiled by PostCarouselRenderer.
		 */
		public function __construct( $args = [] ) {
			$GLOBALS['gslider_test_bp_queries'][] = $args;
			$pool                                 = $GLOBALS['gslider_test_bp_render_posts'];
			$limit                                = isset( $args['posts_per_page'] ) ? intval( $args['posts_per_page'] ) : 6;
			$extra                                = intval( $GLOBALS['gslider_test_bp_sticky_extra'] );
			$this->posts                          = array_slice( $pool, 0, $limit + $extra );
			$this->post_count                     = count( $this->posts );
		}

		/**
		 * Checks whether additional queried posts remain in the loop.
		 *
		 * @return bool True when more posts remain.
		 */
		public function have_posts(): bool {
			return ( $this->current_post + 1 ) < $this->post_count;
		}

		/**
		 * Advances the loop pointer and populates the active loop and global post state.
		 *
		 * @return void
		 */
		public function the_post(): void {
			++$this->current_post;
			$post                                    = $this->posts[ $this->current_post ];
			$GLOBALS['gslider_test_bp_current_post'] = $post;
			$GLOBALS['post']                         = $post;
		}
	}
}

use GSlider\Blocks\BeforeAfter\BeforeAfterRenderer;
use GSlider\RestApi\BlockParser;
use GSlider\Utils\CssSanitizer;

/**
 * Test class for BlockParser.
 */
class BlockParserTest {

	/**
	 * Helper assertion.
	 *
	 * @param bool   $condition Evaluated condition.
	 * @param string $message   Assertion message.
	 * @return void
	 */
	public function assert_true( $condition, string $message ): void {
		if ( ! $condition ) {
			fwrite( STDERR, "FAIL: {$message}\n" );
			exit( 1 );
		}
		fwrite( STDOUT, "OK: {$message}\n" );
	}

	/**
	 * Normalizes a block definition via BlockParser.
	 *
	 * @param array  $attrs Attributes array.
	 * @param string $name  Block name.
	 * @return array
	 */
	private function normalize( array $attrs, string $name ): array {
		return BlockParser::normalize_block(
			[
				'blockName' => $name,
				'attrs'     => $attrs,
			]
		);
	}

	/**
	 * Runs all unit test assertions for BlockParser.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		echo "=== GSlider BlockParser Tests ===\n\n";

		$this->test_base_block_slide_parsing();
		$this->test_attribute_defaults_matching_schemas();
		$this->test_stored_overrides_and_preservation();
		$this->test_block_types_normalization();
		$this->test_css_sanitization();
		$this->test_flexi_slide_css_in_rest_output();
		$this->test_flexi_vertical_direction();
		$this->test_testimonial_vertical_direction();
		$this->test_swiper_dynamic_observers();
		$this->test_flexi_grab_cursor();
		$this->test_flexi_grab_cursor();
		$this->test_image_slider_missing_devices();
		$this->test_image_slider_hidden_slides();
		$this->test_image_slider_marquee();
		$this->test_image_slider_unfold();
		$this->test_post_carousel_normalization();
		$this->test_post_carousel_host_post_context_and_restoration();
		$this->test_product_carousel_without_woocommerce();
		$this->test_before_after_normalization();
		$this->test_reusable_block_expansion_gating();
		$this->test_attrs_sanitization();

		fwrite( STDOUT, "\nAll BlockParser tests passed successfully!\n" );
	}

	/**
	 * Test 1: Base Block Slide Parsing & Normalization.
	 *
	 * @return void
	 */
	public function test_base_block_slide_parsing(): void {
		$one = $this->normalize(
			[
				'blockId'     => 'gslider-base',
				'images'      => [
					[
						'id'  => 9,
						'url' => 'https://example.com/not-a-base-slide.jpg',
					],
				],
				'sliderItems' => [
					[
						'id'                      => 'item-1',
						'subTitle'                => 'Sub Title',
						'title'                   => 'Slider Item 1',
						'description'             => 'First slide copy',
						'primaryButtonText'       => 'Get Started',
						'primaryButtonLink'       => '#',
						'primaryButtonTargetLink' => false,
						'secondaryButtonSwitcher' => true,
						'secondaryButtonText'     => 'Learn more',
						'secondaryButtonLink'     => 'https://example.com/more',
					],
				],
			],
			'gslider-blocks/base'
		);

		$this->assert_true( 'gslider-blocks/base' === $one['blockName'], 'blockName stays gslider-blocks/base' );
		$this->assert_true( 1 === $one['totalSlides'], 'one default item counts as one slide' );
		$this->assert_true( 'Slider Item 1' === $one['slides'][0]['title'], 'slides[0].title is the item title' );
		$this->assert_true( 'item-1' === $one['slides'][0]['id'], 'slide id is copied' );
		$this->assert_true( 'Sub Title' === $one['slides'][0]['subTitle'], 'subTitle is copied' );
		$this->assert_true( 'First slide copy' === $one['slides'][0]['description'], 'description is copied' );
		$this->assert_true( 'Get Started' === $one['slides'][0]['primaryButtonText'], 'primary button text is copied' );
		$this->assert_true( false === $one['slides'][0]['primaryButtonTargetLink'] && is_bool( $one['slides'][0]['primaryButtonTargetLink'] ), 'primaryButtonTargetLink stays boolean false' );
		$this->assert_true( true === $one['slides'][0]['secondaryButtonSwitcher'] && is_bool( $one['slides'][0]['secondaryButtonSwitcher'] ), 'secondaryButtonSwitcher stays boolean true' );
		$this->assert_true( ! isset( $one['slides'][0]['url'], $one['slides'][0]['authorName'], $one['slides'][0]['ratingNumber'] ), 'base slides are not image or testimonial items' );
		$this->assert_true( 'Slider Item 1' === $one['attrs']['sliderItems'][0]['title'], 'raw attrs.sliderItems stays on the payload' );

		$two = $this->normalize(
			[
				'sliderItems' => [
					[ 'id' => 'item-1', 'title' => 'Slider Item 1' ],
					[ 'id' => 'item-2', 'title' => 'Slider Item 2' ],
					'not-an-item',
				],
			],
			'gslider-blocks/base'
		);
		$this->assert_true( 2 === $two['totalSlides'] && 2 === count( $two['slides'] ), 'two slider items return two slides' );
		$this->assert_true( 'Slider Item 2' === $two['slides'][1]['title'], 'the second slide title is copied' );
		$this->assert_true( true === $two['slides'][0]['primaryButtonTargetLink'] && false === $two['slides'][0]['secondaryButtonSwitcher'], 'omitted button flags use the editor defaults as booleans' );

		$untouched = $this->normalize( [ 'blockId' => 'gslider-empty' ], 'gslider-blocks/base' );
		$this->assert_true( 3 === $untouched['totalSlides'] && 3 === count( $untouched['slides'] ), 'missing sliderItems returns the three default slides' );
		$this->assert_true( 'Slider Item 1' === $untouched['slides'][0]['title'] && 'item-3' === $untouched['slides'][2]['id'], 'default base slides keep their default content' );
		$this->assert_true( 'gslider-empty' === $untouched['blockId'] && 'gslider-empty' === $untouched['attrs']['blockId'], 'stored blockId wins over its default' );

		$empty = $this->normalize( [ 'sliderItems' => [] ], 'gslider-blocks/base' );
		$this->assert_true( [] === $empty['slides'] && 0 === $empty['totalSlides'], 'a stored empty sliderItems stays empty' );
	}

	/**
	 * Test 2: Attribute Defaults Matching MCP Schemas.
	 *
	 * @return void
	 */
	public function test_attribute_defaults_matching_schemas(): void {
		$schemas_dir = GSLIDER_DIR_PATH . 'packages/mcp-server/src/core/schemas';
		$slugs       = [ 'base', 'testimonial', 'image-slider', 'logo-carousel', 'flexi-content', 'post-carousel', 'news-ticker', 'product-carousel', 'before-after' ];

		// Every generated defaults file is checked, so a new block cannot be left out of this test.
		$generated = array_map(
			static function ( string $file ): string {
				return basename( $file, '.php' );
			},
			(array) glob( GSLIDER_DIR_PATH . 'includes/RestApi/defaults/*.php' )
		);
		sort( $generated );
		$listed = $slugs;
		sort( $listed );
		$this->assert_true( $listed === $generated, 'the drift check covers every block with generated defaults (' . implode( ', ', $generated ) . ')' );

		$base_expected = [];
		foreach ( $slugs as $slug ) {
			$schema_file = "{$schemas_dir}/{$slug}.json";
			// A renamed or deleted schema must fail here, not skip the drift check for that block.
			$this->assert_true( file_exists( $schema_file ), "{$slug} MCP schema exists at packages/mcp-server/src/core/schemas/{$slug}.json" );
			$schema = json_decode( (string) file_get_contents( $schema_file ), true );
			$this->assert_true( is_array( $schema ) && isset( $schema['attributes'] ) && is_array( $schema['attributes'] ), "{$slug} MCP schema is valid JSON with attributes" );
			$expected = [];
			foreach ( $schema['attributes'] as $name => $definition ) {
				if ( array_key_exists( 'default', $definition ) ) {
					$expected[ $name ] = $definition['default'];
				}
			}
			$defaults = BlockParser::attribute_defaults( "gslider-blocks/{$slug}" );
			$this->assert_true( $expected === $defaults, "{$slug} defaults match the MCP schema (run npm run defaults:generate if not)" );

			$filled = $this->normalize( [], "gslider-blocks/{$slug}" );
			$this->assert_true( $expected === $filled['attrs'], "an untouched {$slug} block returns every default in attrs" );

			if ( 'base' === $slug ) {
				$base_expected = $expected;
			}
		}

		$base_defaults = BlockParser::attribute_defaults( 'gslider-blocks/base' );
		$this->assert_true(
			array_key_exists( 'showTitle', $base_expected ) && array_key_exists( 'showTitle', $base_defaults ) && $base_expected['showTitle'] === $base_defaults['showTitle'],
			'base showTitle default matches the schema default'
		);
	}

	/**
	 * Test 3: Stored Overrides Preservation.
	 *
	 * @return void
	 */
	public function test_stored_overrides_and_preservation(): void {
		$stored = $this->normalize(
			[
				'infiniteLoop'      => false,
				'carouselPerColumn' => [ 'Desktop' => 4 ],
				'showTitle'         => false,
				'blockStyle'        => '',
			],
			'gslider-blocks/base'
		);
		$this->assert_true( false === $stored['attrs']['infiniteLoop'] && false === $stored['attrs']['showTitle'], 'stored false values are not replaced by defaults' );
		$this->assert_true( [ 'Desktop' => 4 ] === $stored['attrs']['carouselPerColumn'], 'a stored object replaces the default object, as in Gutenberg' );
		$this->assert_true( false === $stored['swiperConfig']['loop'], 'swiperConfig still honors stored values' );
	}

	/**
	 * Test 4: Block Types Normalization (Image, Logo, Testimonial, Flexi).
	 *
	 * @return void
	 */
	public function test_block_types_normalization(): void {
		$untouched_testimonial = $this->normalize( [], 'gslider-blocks/testimonial' );
		$this->assert_true( 3 === $untouched_testimonial['totalSlides'], 'an untouched testimonial returns the three default slides' );
		$this->assert_true( 'Alex Hunter' === $untouched_testimonial['slides'][0]['authorName'], 'default testimonial slides keep their default content' );

		$title_units = [ 'Desktop' => 'px', 'Tablet' => 'px', 'Mobile' => 'px' ];
		$this->assert_true( $title_units === $untouched_testimonial['attrs']['testimonialTitleFontSizeUnits'], 'untouched testimonial title font-size units contain only the three devices' );

		$stored_units       = [ 'Desktop' => 'em', 'Tablet' => 'rem', 'Mobile' => 'px', 'em' => 'px', 'rem' => 'px' ];
		$stored_testimonial = $this->normalize(
			[ 'testimonialTitleFontSizeUnits' => $stored_units ],
			'gslider-blocks/testimonial'
		);
		$this->assert_true( $stored_units === $stored_testimonial['attrs']['testimonialTitleFontSizeUnits'], 'stored testimonial units and legacy stray keys remain unchanged' );

		$untouched_image = $this->normalize( [], 'gslider-blocks/image-slider' );
		$this->assert_true( 0 === $untouched_image['totalSlides'] && [] === $untouched_image['attrs']['images'], 'an untouched image slider has no default images' );
		$this->assert_true( [] === BlockParser::attribute_defaults( 'gslider-blocks/unknown' ), 'an unknown block has no defaults' );

		$image = $this->normalize(
			[
				'images' => [
					[
						'id'          => 4,
						'url'         => 'https://example.com/photo.jpg',
						'alt'         => 'Photo',
						'caption'     => 'Caption',
						'link'        => 'https://example.com',
						'tooltipText' => 'Tip',
						'slideHash'   => '#My Photo 4!',
					],
					[
						'id'               => 7,
						'url'              => 'https://example.com/photo-video-poster.jpg',
						'altDecorative'    => true,
						'videoSource'      => 'youtube',
						'videoExternalUrl' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
						'videoExternalId'  => 'dQw4w9WgXcQ',
						'buttonText'       => 'Press',
						'buttonLink'       => 'javascript:alert(1)',
					],
					[
						'id'            => 8,
						'url'           => 'https://example.com/photo-bad.mp4',
						'altDecorative' => '1',
						'videoSource'   => 'badsource',
						'videoPlayback' => 'loud',
					],
					[
						'id'                 => 9,
						'url'                => 'https://example.com/film.jpg',
						'videoSource'        => 'file',
						'videoFileUrl'       => 'https://example.com/film.mp4',
						'videoFileId'        => '12',
						'videoPlayback'      => 'background',
						'videoCaptionsUrl'   => 'https://example.com/film.vtt',
						'videoCaptionsId'    => '33',
						'videoCaptionsLang'  => 'en',
						'videoCaptionsLabel' => '<b>English</b>',
						'buttonText'         => '<b>Shop</b> now',
						'buttonLink'         => 'https://example.com/shop?a=1&b=2',
						'buttonTargetLink'   => true,
						'buttonNofollow'     => '1',
						'overlayColor'       => '<b>#00000080</b>',
						'tabletImageUrl'     => 'https://example.com/film-tablet.jpg?a=1&b=2',
						'tabletImageId'      => '21',
						'mobileImageUrl'     => 'javascript:alert(1)',
						'mobileImageId'      => 22,
					],
				],
			],
			'gslider-blocks/image-slider'
		);
		$this->assert_true( 4 === $image['totalSlides'] && 'https://example.com/photo.jpg' === $image['slides'][0]['url'], 'image slides stay url items' );
		$this->assert_true( 'html5' === $image['slides'][0]['videoSource'] && '' === $image['slides'][0]['videoExternalId'], 'old slides without video keys normalize to html5' );
		$this->assert_true( 'youtube' === $image['slides'][1]['videoSource'] && 'dQw4w9WgXcQ' === $image['slides'][1]['videoExternalId'], 'external video slide keys reach decoupled consumers' );
		$this->assert_true( 'html5' === $image['slides'][2]['videoSource'], 'an unknown video source normalizes to html5' );
		$this->assert_true( 'file' === $image['slides'][3]['videoSource'] && 'https://example.com/film.mp4' === $image['slides'][3]['videoFileUrl'] && 12 === $image['slides'][3]['videoFileId'], 'a video file reaches decoupled consumers' );
		$this->assert_true( '' === $image['slides'][1]['videoFileUrl'] && 0 === $image['slides'][1]['videoFileId'], 'a slide without a video file has empty keys' );
		$this->assert_true( [ '', '', '', 'background' ] === array_column( $image['slides'], 'videoPlayback' ), 'a looping video is marked, and no other value gets out' );
		$this->assert_true( [ 'my-photo-4', '', '', '' ] === array_column( $image['slides'], 'slideHash' ), 'the anchor of a slide is cleaned, and empty without the key' );
		$this->assert_true( [ false, true, true, false ] === array_column( $image['slides'], 'altDecorative' ), 'altDecorative is always a boolean, false without the key' );

		$captions = static function ( array $slide ): array {
			return [ $slide['videoCaptionsUrl'], $slide['videoCaptionsId'], $slide['videoCaptionsLang'], $slide['videoCaptionsLabel'] ];
		};
		$this->assert_true( [ 'https://example.com/film.vtt', 33, 'en', 'English' ] === $captions( $image['slides'][3] ), 'the captions of a video file reach decoupled consumers as a URL, a number and plain texts' );
		$this->assert_true( [ '', 0, '', '' ] === $captions( $image['slides'][0] ), 'a slide without captions has empty keys' );

		$button = static function ( array $slide ): array {
			return array_intersect_key( $slide, array_flip( [ 'buttonText', 'buttonLink', 'buttonTargetLink', 'buttonNofollow', 'buttonSponsored' ] ) );
		};
		$this->assert_true(
			[
				'buttonText'       => 'Shop now',
				'buttonLink'       => 'https://example.com/shop?a=1&b=2',
				'buttonTargetLink' => true,
				'buttonNofollow'   => true,
				'buttonSponsored'  => false,
			] === $button( $image['slides'][3] ),
			'the button of a slide reaches decoupled consumers as plain text, a URL and booleans'
		);
		$this->assert_true(
			[
				'buttonText'       => '',
				'buttonLink'       => '',
				'buttonTargetLink' => false,
				'buttonNofollow'   => false,
				'buttonSponsored'  => false,
			] === $button( $image['slides'][0] ),
			'a slide without a button has empty keys'
		);
		$this->assert_true( '' === $image['slides'][1]['buttonLink'], 'a script is no button link' );
		$this->assert_true( [ '', '', '', '#00000080' ] === array_column( $image['slides'], 'overlayColor' ), 'the overlay color of a slide is plain text, and empty without the key' );
		$this->assert_true( [ '', '', '', 'https://example.com/film-tablet.jpg?a=1&b=2' ] === array_column( $image['slides'], 'tabletImageUrl' ) && [ 0, 0, 0, 21 ] === array_column( $image['slides'], 'tabletImageId' ), 'the tablet image of a slide reaches decoupled consumers, and is empty without the keys' );
		$this->assert_true( '' === $image['slides'][3]['mobileImageUrl'] && 22 === $image['slides'][3]['mobileImageId'], 'a script is no device image' );

		$logo = $this->normalize(
			[
				'logos' => [
					[
						'id'  => 5,
						'url' => 'https://example.com/logo.png',
						'alt' => 'Logo',
					],
				],
			],
			'gslider-blocks/logo-carousel'
		);
		$this->assert_true( 'https://example.com/logo.png' === $logo['slides'][0]['url'] && ! isset( $logo['slides'][0]['title'] ), 'logo slides stay logo items' );

		$testimonial = $this->normalize(
			[
				'sliderItems' => [
					[
						'id'              => 't-1',
						'authorName'      => 'Ada',
						'testimonialText' => 'Great',
						'ratingNumber'    => 5,
						'reviewDate'      => 'March 2026',
					],
					[
						'id'         => 't-2',
						'authorName' => 'Bob',
					],
				],
			],
			'gslider-blocks/testimonial'
		);
		$this->assert_true( 'Ada' === $testimonial['slides'][0]['authorName'] && ! isset( $testimonial['slides'][0]['subTitle'] ), 'testimonial slides keep testimonial fields' );
		$this->assert_true( '' === $testimonial['slides'][1]['reviewDate'], 'testimonial slide without a date returns an empty date' );
		$this->assert_true( 'March 2026' === $testimonial['slides'][0]['reviewDate'], 'testimonial review date reaches headless slides' );

		$flexi = BlockParser::normalize_block(
			[
				'blockName'   => 'gslider-blocks/flexi-content',
				'attrs'       => [],
				'innerBlocks' => [
					[
						'blockName'   => 'gslider-blocks/flexi-content-item',
						'attrs'       => [ 'blockId' => 'slide-a' ],
						'innerBlocks' => [],
					],
				],
			]
		);
		$this->assert_true( 'gslider-blocks/flexi-content-item' === $flexi['slides'][0]['blockName'] && 1 === $flexi['totalSlides'], 'flexi slides stay child blocks' );
	}

	/**
	 * Test 5: CSS Sanitization for REST consumers.
	 *
	 * @return void
	 */
	public function test_css_sanitization(): void {
		$valid_css = ".gslider-base-1 .swiper{padding:10px 20px !important;background-image:url(https://example.com/a.jpg);background:linear-gradient(90deg, rgba(0,0,0,.5) 0%, #fff 100%);}\n@media (max-width: 767px){.gslider-base-1 .slide{background:url(\"https://example.com/b.png\") center/cover no-repeat;}}";
		$this->assert_true( $valid_css === CssSanitizer::sanitize( $valid_css ), 'valid generated CSS passes through unchanged' );

		$payloads = [
			'.a{color:red}@import url(https://evil.example/a.css);',
			'@IMPORT "https://evil.example/a.css";.a{color:red}',
			'@im@import x;port url(https://evil.example/a.css);.a{color:red}',
			'.a{background:url(javajavascript:script:alert(1));color:red}',
			'@\69mport url(https://evil.example/a.css);.a{color:red}',
			'.a{width:expression(alert(1));color:red}',
			'.a{background:url(JaVaScRiPt :alert(1));color:red}',
			'.a{-moz-binding:url(https://evil.example/x.xml#x);color:red}',
			'.a{behavior:url(x.htc);color:red}',
			'.a{background:url( "data:text/html;base64,PHNjcmlwdD4=");color:red}',
			'.a{color:red}</style><script>alert(1)</script>',
			'.a{color:red}</STYLE ',
		];
		foreach ( $payloads as $payload ) {
			$clean = strtolower( CssSanitizer::sanitize( $payload ) );
			$bad   = preg_match( '/<|@import|@\\\\|expression\s*\(|javascript\s*:|-moz-binding|behavior\s*:|url\s*\(\s*[\'"]?\s*data:/', $clean );
			$this->assert_true( ! $bad && false !== strpos( $clean, 'color:red' ), 'sanitizer neutralizes ' . $payload );
		}
		$this->assert_true( '' === CssSanitizer::sanitize( [ 'x' ] ) && '' === CssSanitizer::sanitize( null ), 'sanitizer rejects non-strings' );

		$styled = $this->normalize(
			[
				'blockId'    => 'gslider-base',
				'blockStyle' => '.gslider-base{color:red}@import url(https://evil.example/a.css);</style><script>alert(1)</script>',
			],
			'gslider-blocks/base'
		);
		$this->assert_true( false !== strpos( $styled['css'], 'color:red' ) && $styled['css'] === $styled['attrs']['blockStyle'], 'REST css and attrs.blockStyle are sanitized' );
		$this->assert_true( false === strpos( strtolower( $styled['css'] ), '@import' ), 'REST css still strips @import' );

		$unscoped = $this->normalize(
			[
				'blockId'    => 'gslider-base',
				'blockStyle' => '.x{color:red}',
			],
			'gslider-blocks/base'
		);
		$this->assert_true( '' === $unscoped['css'] && '' === $unscoped['attrs']['blockStyle'], 'REST css drops selectors that do not start at the block root' );

		$empty_id = $this->normalize(
			[
				'blockId'    => '',
				'blockStyle' => 'body { color: red; }',
			],
			'gslider-blocks/base'
		);
		$this->assert_true( '' === $empty_id['css'], 'REST css is empty when blockId is invalid' );
	}

	/**
	 * Test 6: Flexi Content slide CSS survives a REST request (headless /gslider API).
	 *
	 * @return void
	 */
	public function test_flexi_slide_css_in_rest_output(): void {
		global $is_rest_mock, $is_admin_mock;
		$is_rest_mock  = true;
		$is_admin_mock = false;

		$generator = \GSlider\Classes\StyleGenerator::getInstance();
		\GSlider\Classes\StyleGenerator::reset_styles();
		$GLOBALS['gslider_render_block_impl'] = static function ( $block ) use ( $generator ) {
			return $generator->collect_and_render_dynamic_styles( '<div class="flexi-content-item swiper-slide">Slide</div>', $block );
		};

		$flexi = BlockParser::normalize_block(
			[
				'blockName'   => 'gslider-blocks/flexi-content',
				'attrs'       => [],
				'innerBlocks' => [
					[
						'blockName'   => 'gslider-blocks/flexi-content-item',
						'attrs'       => [
							'blockId'    => 'gslider-flexi-item-a',
							'blockStyle' => '.gslider-flexi-item-a{color:#abcdef}',
						],
						'innerBlocks' => [
							[
								'blockName'   => 'gslider-blocks/flexi-content-item',
								'attrs'       => [
									'blockId'    => 'gslider-flexi-item-b',
									'blockStyle' => '.gslider-flexi-item-b{margin:1px}',
								],
								'innerBlocks' => [],
							],
						],
					],
				],
			]
		);
		unset( $GLOBALS['gslider_render_block_impl'] );
		$is_rest_mock = false;

		$slide = $flexi['slides'][0];
		$this->assert_true( false !== strpos( $slide['css'], '.gslider-flexi-item-a{color:#abcdef}' ) && false !== strpos( $slide['css'], '.gslider-flexi-item-b{margin:1px}' ), 'flexi slides[].css carries own and nested CSS' );
		$this->assert_true( false !== strpos( $slide['innerHtml'], '<style id="gslider-style-gslider-flexi-item-a">' ), 'flexi innerHtml keeps its <style> during REST requests' );
	}

	/**
	 * Test 7: Flexi Content Vertical Direction.
	 *
	 * @return void
	 */
	public function test_flexi_vertical_direction(): void {
		$horizontal = $this->normalize( [ 'layoutHeightSwitcher' => 'adapt' ], 'gslider-blocks/flexi-content' );
		$this->assert_true( ! isset( $horizontal['swiperConfig']['direction'] ), 'default flexi config has no direction key' );
		$this->assert_true( true === $horizontal['swiperConfig']['autoHeight'], 'horizontal adapt height keeps autoHeight' );

		$vertical = $this->normalize(
			[
				'direction'            => 'vertical',
				'layoutHeightSwitcher' => 'adapt',
			],
			'gslider-blocks/flexi-content'
		);
		$this->assert_true( 'vertical' === $vertical['swiperConfig']['direction'], 'vertical flexi config sets direction' );
		$this->assert_true( ! isset( $vertical['swiperConfig']['autoHeight'] ), 'vertical flexi config skips autoHeight' );
		$this->assert_true( 'right' === $vertical['attrs']['verticalPaginationAlignment'], 'vertical flexi defaults verticalPaginationAlignment to right' );
	}

	/**
	 * Test 13: Testimonial Vertical Direction.
	 *
	 * @return void
	 */
	public function test_testimonial_vertical_direction(): void {
		$horizontal = $this->normalize( [ 'layoutHeightSwitcher' => 'adapt' ], 'gslider-blocks/testimonial' );
		$this->assert_true( ! isset( $horizontal['swiperConfig']['direction'] ), 'default testimonial config has no direction key' );
		$this->assert_true( true === $horizontal['swiperConfig']['autoHeight'], 'horizontal adapt height keeps autoHeight' );

		$vertical = $this->normalize(
			[
				'direction'            => 'vertical',
				'layoutHeightSwitcher' => 'adapt',
			],
			'gslider-blocks/testimonial'
		);
		$this->assert_true( 'vertical' === $vertical['swiperConfig']['direction'], 'vertical testimonial config sets direction' );
		$this->assert_true( ! isset( $vertical['swiperConfig']['autoHeight'] ), 'vertical testimonial config skips autoHeight' );
		$this->assert_true( 'right' === $vertical['attrs']['verticalPaginationAlignment'], 'vertical testimonial defaults verticalPaginationAlignment to right' );
	}

	/**
	 * Test 8: Swiper Dynamic Observers for Tabs and Modals.
	 *
	 * Verifies that observer, observeParents, and resizeObserver are enabled
	 * in swiperConfig so sliders recalculate when unhidden in tabs/modals.
	 *
	 * @return void
	 */
	public function test_swiper_dynamic_observers(): void {
		$flexi = $this->normalize( [], 'gslider-blocks/flexi-content' );
		$this->assert_true( true === ( $flexi['swiperConfig']['observer'] ?? false ), 'flexi swiperConfig enables observer' );
		$this->assert_true( true === ( $flexi['swiperConfig']['observeParents'] ?? false ), 'flexi swiperConfig enables observeParents' );
		$this->assert_true( true === ( $flexi['swiperConfig']['resizeObserver'] ?? false ), 'flexi swiperConfig enables resizeObserver' );

		$base = $this->normalize( [], 'gslider-blocks/base' );
		$this->assert_true( ! isset( $base['swiperConfig']['observer'] ), 'base swiperConfig does not include observer' );
		$this->assert_true( ! isset( $base['swiperConfig']['observeParents'] ), 'base swiperConfig does not include observeParents' );
		$this->assert_true( ! isset( $base['swiperConfig']['resizeObserver'] ), 'base swiperConfig does not include resizeObserver' );
	}

	/**
	 * Test 9: Flexi Content grabCursor gating and breakpoint propagation.
	 *
	 * Verifies that grabCursor is emitted only when both enableGrabCursor
	 * and allowTouchMove are enabled, and stays set across all breakpoints.
	 *
	 * @return void
	 */
	public function test_flexi_grab_cursor(): void {
		$default = $this->normalize( [], 'gslider-blocks/flexi-content' );
		$this->assert_true( ! array_key_exists( 'grabCursor', $default['swiperConfig'] ), 'default flexi config omits grabCursor' );
		foreach ( [ 0, 768, 1025 ] as $breakpoint ) {
			$this->assert_true(
				! array_key_exists( 'grabCursor', $default['swiperConfig']['breakpoints'][ $breakpoint ] ),
				"default flexi breakpoint {$breakpoint} omits grabCursor"
			);
		}

		$enabled = $this->normalize(
			[
				'enableGrabCursor' => true,
				'allowTouchMove'   => true,
			],
			'gslider-blocks/flexi-content'
		);
		$this->assert_true( true === ( $enabled['swiperConfig']['grabCursor'] ?? null ), 'flexi config enables top-level grabCursor when allowTouchMove is true' );
		foreach ( [ 0, 768, 1025 ] as $breakpoint ) {
			$this->assert_true(
				true === ( $enabled['swiperConfig']['breakpoints'][ $breakpoint ]['grabCursor'] ?? null ),
				"flexi breakpoint {$breakpoint} keeps grabCursor enabled"
			);
		}

		$touch_disabled = $this->normalize(
			[
				'enableGrabCursor' => true,
				'allowTouchMove'   => false,
			],
			'gslider-blocks/flexi-content'
		);
		$this->assert_true( false === $touch_disabled['swiperConfig']['allowTouchMove'], 'allowTouchMove stays false in swiperConfig' );
		$this->assert_true( ! array_key_exists( 'grabCursor', $touch_disabled['swiperConfig'] ), 'flexi config omits grabCursor when allowTouchMove is false' );
		foreach ( [ 0, 768, 1025 ] as $breakpoint ) {
			$this->assert_true(
				! array_key_exists( 'grabCursor', $touch_disabled['swiperConfig']['breakpoints'][ $breakpoint ] ),
				"flexi breakpoint {$breakpoint} omits grabCursor when allowTouchMove is false"
			);
		}
	}
	/**
	 * Product Carousel without WooCommerce: no slides, and stored attributes merged with the defaults.
	 *
	 * @return void
	 */
	public function test_product_carousel_without_woocommerce(): void {
		$output = $this->normalize( [ 'productSource' => 'on_sale' ], 'gslider-blocks/product-carousel' );
		$this->assert_true( 'product-carousel' === $output['sliderType'], 'product-carousel sliderType matches block slug' );
		$this->assert_true( [] === $output['slides'] && 0 === $output['totalSlides'], 'product-carousel has no slides without WooCommerce' );
		$this->assert_true( 'on_sale' === $output['attrs']['productSource'] && false === $output['attrs']['hideOutOfStock'], 'product-carousel keeps its stored attributes and fills missing ones with defaults' );
		$this->assert_true( [] === BlockParser::normalize_product_carousel( [] ), 'normalize_product_carousel() returns nothing without WooCommerce' );
	}


	/**
	 * A slide that is hidden in the editor is not in the output.
	 *
	 * @return void
	 */
	public function test_image_slider_hidden_slides(): void {
		$images = [
			[ 'id' => 1, 'url' => 'https://example.com/1.jpg' ],
			[ 'id' => 2, 'url' => 'https://example.com/2.jpg', 'hidden' => true ],
			[ 'id' => 3, 'url' => 'https://example.com/3.jpg', 'hidden' => false ],
		];
		$slider = $this->normalize( [ 'images' => $images ], 'gslider-blocks/image-slider' );
		$this->assert_true( 2 === $slider['totalSlides'] && [ 1, 3 ] === array_column( $slider['slides'], 'id' ), 'image-slider: a hidden slide is not in the slides' );
		$this->assert_true( [ 0, 1 ] === array_keys( $slider['attrs']['images'] ) && [ 1, 3 ] === array_column( $slider['attrs']['images'], 'id' ), 'image-slider: a hidden slide is not in the attributes either' );
		$this->assert_true( false === strpos( (string) json_encode( $slider ), '2.jpg' ), 'image-slider: nothing of a hidden slide is left' );

		$none = $this->normalize( [ 'images' => [ $images[1] ] ], 'gslider-blocks/image-slider' );
		$this->assert_true( 0 === $none['totalSlides'] && [] === $none['slides'] && [] === $none['attrs']['images'], 'image-slider: all slides can be hidden' );
	}

	/**
	 * A marquee is saved as a standard slider, and a consumer can read from the attributes that it is one.
	 *
	 * @return void
	 */
	public function test_image_slider_marquee(): void {
		$standard = $this->normalize( [], 'gslider-blocks/image-slider' );
		$this->assert_true( 'carousel' === $standard['attrs']['carouselMode'], 'image-slider: a slider without the mode is a standard one' );

		$marquee = [
			'carouselMode'        => 'marquee',
			'marqueeSpeed'        => [ 'Desktop' => 9000, 'Tablet' => 6000, 'Mobile' => 3000 ],
			'marqueePauseOnHover' => false,
		];
		$slider  = $this->normalize( $marquee, 'gslider-blocks/image-slider' );
		$this->assert_true( $standard['swiperConfig'] === $slider['swiperConfig'], 'image-slider: a marquee has the standard settings' );
		foreach ( $marquee as $name => $value ) {
			$this->assert_true( $value === $slider['attrs'][ $name ], "image-slider: {$name} is in the attributes" );
		}
	}

	/**
	 * The Unfold layout has the settings save.tsx prints: one column that rewinds.
	 *
	 * @return void
	 */
	public function test_image_slider_unfold(): void {
		$all    = static fn( $value ) => [ 'Desktop' => $value, 'Tablet' => $value, 'Mobile' => $value ];
		$gap    = [ 'carouselPerColumnGap' => $all( 10 ) ];
		$stored = $gap + [
			'carouselMode'      => 'unfold',
			'carouselPerColumn' => $all( 3 ),
			'carouselAutoWidth' => $all( true ),
			'carouselRows'      => $all( 2 ),
			'slidesPerStep'     => $all( 2 ),
			'centeredSlides'    => true,
			'centerFewSlides'   => true,
			'carouselEffect'    => 'cube',
			'freeMode'          => true,
			'carouselDirection' => 'vertical',
			'infiniteLoop'      => true,
		];
		$slider = $this->normalize( $stored, 'gslider-blocks/image-slider' );
		$plain  = $this->normalize( $gap + [ 'carouselPerColumn' => $all( 1 ), 'infiniteLoop' => false, 'rewind' => true ], 'gslider-blocks/image-slider' );
		$this->assert_true( $plain['swiperConfig'] === $slider['swiperConfig'], 'image-slider: the Unfold layout has one column that rewinds' );
		$this->assert_true( 'cube' === $slider['attrs']['carouselEffect'] && $all( 3 ) === $slider['attrs']['carouselPerColumn'], 'image-slider: the stored settings stay in the attributes' );
		$this->assert_true( [ 'Desktop' => 6, 'Tablet' => 5, 'Mobile' => 6 ] === $slider['attrs']['unfoldDoors'] && [ 'Desktop' => 86, 'Tablet' => 66, 'Mobile' => 58 ] === $slider['attrs']['unfoldClosedSize'], 'image-slider: the numbers of the doors are in the attributes' );
		$ends = $this->normalize( [ 'infiniteLoop' => false, 'rewind' => false ] + $stored, 'gslider-blocks/image-slider' )['swiperConfig'];
		$this->assert_true( false === $ends['loop'] && empty( $ends['rewind'] ), 'image-slider: the doors end without a loop and Rewind' );
	}

	/**
	 * A device the Image Slider's columns or gaps leave out: what save.tsx prints for it.
	 *
	 * @return void
	 */
	public function test_image_slider_missing_devices(): void {
		$read = function ( array $attrs ): array {
			$config = $this->normalize( $attrs, 'gslider-blocks/image-slider' )['swiperConfig'];
			$values = [ $config['effect'] ];
			foreach ( $config['breakpoints'] as $breakpoint ) {
				$values[] = [ $breakpoint['slidesPerView'], $breakpoint['spaceBetween'] ];
			}
			return $values;
		};

		// The effect, then columns and gap of Mobile, Tablet and Desktop.
		$cases = [
			'no Tablet'                       => [ [ 'Desktop' => 1, 'Mobile' => 1 ], [ 'Desktop' => 5, 'Mobile' => 6 ], [ 'slide', [ 1.0, 6 ], [ 2.0, 20 ], [ 1.0, 5 ] ] ],
			'no Desktop'                      => [ [ 'Tablet' => 1, 'Mobile' => 1 ], [ 'Tablet' => 5, 'Mobile' => 6 ], [ 'slide', [ 1.0, 6 ], [ 1.0, 5 ], [ 2.0, 20 ] ] ],
			'no device at all'                => [ [], [], [ 'slide', [ 1.0, 0 ], [ 2.0, 20 ], [ 2.0, 20 ] ] ],
			'a gap of 0 is not a missing one' => [ [ 'Desktop' => 3, 'Tablet' => 3, 'Mobile' => 3 ], [ 'Tablet' => 0 ], [ 'slide', [ 3.0, 0 ], [ 3.0, 0 ], [ 3.0, 20 ] ] ],
		];
		foreach ( $cases as $name => [ $columns, $gaps, $expected ] ) {
			foreach ( [ 'slide', 'fade' ] as $effect ) {
				$attrs = [
					'carouselEffect'       => $effect,
					'carouselPerColumn'    => $columns,
					'carouselPerColumnGap' => $gaps,
				];
				$this->assert_true( $expected === $read( $attrs ), "image-slider {$effect}, {$name}: the columns, gaps and effect of the page" );
			}
		}

		$one_slide = [ [ 1.0, 0 ], [ 1.0, 0 ], [ 1.0, 0 ] ];
		$this->assert_true(
			array_merge( [ 'fade' ], $one_slide ) === $read(
				[
					'carouselEffect'    => 'fade',
					'carouselPerColumn' => [ 'Desktop' => 1, 'Tablet' => 1 ],
				]
			),
			'image-slider fades without the columns of phones, which are one'
		);
		$this->assert_true( array_merge( [ 'slide' ], $one_slide ) === $read( [] ), 'image-slider without the two settings keeps its defaults' );
		$this->assert_true( array_merge( [ 'fade' ], $one_slide ) === $read( [ 'carouselEffect' => 'fade' ] ), 'image-slider fades without the two settings' );

		$logos = $this->normalize( [ 'carouselPerColumn' => [ 'Desktop' => 7 ] ], 'gslider-blocks/logo-carousel' )['swiperConfig']['breakpoints'];
		$full  = $this->normalize( [], 'gslider-blocks/logo-carousel' )['swiperConfig']['breakpoints'];
		$this->assert_true( 7.0 === $logos[1025]['slidesPerView'] && $full[768] === $logos[768] && $full[0] === $logos[0], 'other blocks fill a missing device with the default of the attribute' );
	}

	/**
	 * Test 10: Post Carousel defaults, Swiper configuration, sticky slice cap, and post slides.
	 *
	 * @return void
	 */
	public function test_post_carousel_normalization(): void {
		$untouched = $this->normalize( [], 'gslider-blocks/post-carousel' );
		$this->assert_true( 'gslider-blocks/post-carousel' === $untouched['blockName'], 'post-carousel blockName stays gslider-blocks/post-carousel' );
		$this->assert_true( 'post-carousel' === $untouched['sliderType'], 'post-carousel sliderType matches block slug' );
		$this->assert_true( [] === $untouched['slides'] && 0 === $untouched['totalSlides'], 'empty post query returns empty slides array' );
		$this->assert_true(
			[
				'Desktop' => 6,
				'Tablet'  => 6,
				'Mobile'  => 6,
			] === $untouched['attrs']['postsPerPage'],
			'post-carousel postsPerPage defaults to responsive 6'
		);
		$this->assert_true( 'slide' === $untouched['swiperConfig']['effect'], 'post-carousel default carouselEffect resolves to slide' );

		$one_column = [ 'Desktop' => 1, 'Tablet' => 1, 'Mobile' => 1 ];
		$fade       = $this->normalize(
			[
				'carouselEffect'    => 'fade',
				'carouselPerColumn' => $one_column,
			],
			'gslider-blocks/post-carousel'
		);
		$this->assert_true( 'fade' === $fade['swiperConfig']['effect'] && [ 'crossFade' => true ] === ( $fade['swiperConfig']['fadeEffect'] ?? null ), 'post-carousel fade with one column reaches swiperConfig with cross-fade' );
		$this->assert_true( 1.0 === $fade['swiperConfig']['breakpoints'][1025]['slidesPerView'], 'post-carousel fade shows one slide per view' );

		$fade_multi = $this->normalize( [ 'carouselEffect' => 'fade' ], 'gslider-blocks/post-carousel' );
		$this->assert_true( 'slide' === $fade_multi['swiperConfig']['effect'] && ! array_key_exists( 'fadeEffect', $fade_multi['swiperConfig'] ), 'post-carousel fade with three columns falls back to slide in swiperConfig' );
		$this->assert_true( 'fade' === $fade_multi['attrs']['carouselEffect'], 'post-carousel attrs keep the stored effect' );

		// Image Slider: the same rule, with one slide and no gap.
		$own_options = [
			'fade' => [ 'fadeEffect' => [ 'crossFade' => true ] ],
			'flip' => [ 'flipEffect' => [ 'slideShadows' => false ] ],
			'cube' => [
				'cubeEffect' => [
					'shadow'       => false,
					'slideShadows' => false,
				],
			],
			'cards' => [ 'cardsEffect' => [ 'slideShadows' => true ] ],
			// The numbers are in the front-end script, the name is in the attributes.
			'creative' => [],
			'curtain'  => [],
			'rise'     => [],
			'slices'   => [],
		];
		foreach ( array_keys( $own_options ) as $effect ) {
			$image = $this->normalize(
				[
					'carouselEffect'       => $effect,
					'carouselPerColumnGap' => [ 'Desktop' => 30, 'Tablet' => 20, 'Mobile' => 10 ],
				],
				'gslider-blocks/image-slider'
			)['swiperConfig'];
			$this->assert_true( $effect === $image['effect'], "image-slider {$effect} runs with one column" );
			$options = array_intersect_key( $image, array_flip( [ 'fadeEffect', 'flipEffect', 'cubeEffect', 'cardsEffect', 'creativeEffect' ] ) );
			$this->assert_true( $own_options[ $effect ] === $options, "image-slider {$effect} has its own options and no others" );
			foreach ( $image['breakpoints'] as $breakpoint ) {
				$this->assert_true( 1.0 === $breakpoint['slidesPerView'] && 0 === $breakpoint['spaceBetween'], "image-slider {$effect} shows one slide with no gap" );
			}

			$image = $this->normalize(
				[
					'carouselEffect'       => $effect,
					'carouselPerColumn'    => [ 'Desktop' => 1, 'Tablet' => 2, 'Mobile' => 1 ],
					'carouselPerColumnGap' => [ 'Desktop' => 30, 'Tablet' => 20, 'Mobile' => 10 ],
				],
				'gslider-blocks/image-slider'
			)['swiperConfig'];
			$this->assert_true( 'slide' === $image['effect'] && [] === array_intersect_key( $image, array_flip( [ 'fadeEffect', 'flipEffect', 'cubeEffect', 'cardsEffect', 'creativeEffect' ] ) ), "image-slider {$effect} slides with two columns on tablets" );
			$this->assert_true( 2.0 === $image['breakpoints'][768]['slidesPerView'] && 20 === $image['breakpoints'][768]['spaceBetween'], "image-slider {$effect}: the columns and gaps stay when it slides" );
		}
		$image = $this->normalize(
			[
				'carouselEffect'    => 'fade',
				'carouselPerColumn' => [ 'Desktop' => 1, 'Tablet' => 1, 'Mobile' => 1.2 ],
			],
			'gslider-blocks/image-slider'
		)['swiperConfig'];
		$this->assert_true( 'slide' === $image['effect'] && 1.2 === $image['breakpoints'][0]['slidesPerView'], 'image-slider slides with a part of the next slide on phones' );
		$image = $this->normalize( [ 'carouselEffect' => 'cards', 'cardsSlideShadows' => false ], 'gslider-blocks/image-slider' )['swiperConfig'];
		$this->assert_true( [ 'slideShadows' => false ] === $image['cardsEffect'], 'image-slider cards without its shadows' );
		$post = $this->normalize( [ 'carouselEffect' => 'cards', 'carouselPerColumn' => $one_column ], 'gslider-blocks/post-carousel' )['swiperConfig'];
		$this->assert_true( 'cards' === $post['effect'] && ! array_key_exists( 'cardsEffect', $post ), 'post-carousel cards stays as it was' );
		$post = $this->normalize( [ 'carouselEffect' => 'creative', 'carouselPerColumn' => $one_column ], 'gslider-blocks/post-carousel' )['swiperConfig'];
		$this->assert_true( 'slide' === $post['effect'], 'post-carousel has no creative effect' );
		foreach ( [ 'coverflow', 'lineup', 'mosaic', 'ring', 'taper', 'other' ] as $effect ) {
			$image = $this->normalize( [ 'carouselEffect' => $effect, 'carouselPerColumn' => [ 'Desktop' => 3, 'Tablet' => 2, 'Mobile' => 1 ] ], 'gslider-blocks/image-slider' )['swiperConfig'];
			$this->assert_true( $effect === $image['effect'] && 3.0 === $image['breakpoints'][1025]['slidesPerView'], "image-slider {$effect} stays as it is stored" );
		}
		$mosaic = [ 'carouselEffect' => 'mosaic', 'infiniteLoop' => true, 'centeredSlides' => false, 'centerFewSlides' => true ];
		$image  = $this->normalize( $mosaic, 'gslider-blocks/image-slider' )['swiperConfig'];
		$this->assert_true( 'mosaic' === $image['effect'] && false === $image['loop'] && true === $image['rewind'] && true === $image['centeredSlides'] && ! isset( $image['centerInsufficientSlides'] ), 'image-slider mosaic rewinds in place of a loop, and centers the active slide' );
		$image = $this->normalize( [ 'carouselAutoWidth' => [ 'Desktop' => true, 'Tablet' => false, 'Mobile' => false ] ] + $mosaic, 'gslider-blocks/image-slider' )['swiperConfig'];
		$this->assert_true( 'slide' === $image['effect'] && true === $image['loop'] && empty( $image['centeredSlides'] ), 'image-slider mosaic slides with images of natural width' );
		$taper = [ 'carouselEffect' => 'taper', 'infiniteLoop' => true, 'centeredSlides' => true, 'freeMode' => true, 'slidesPerStep' => [ 'Desktop' => 3, 'Tablet' => 2, 'Mobile' => 1 ], 'carouselPerColumn' => [ 'Desktop' => 5, 'Tablet' => 4, 'Mobile' => 3 ] ];
		$image = $this->normalize( $taper, 'gslider-blocks/image-slider' )['swiperConfig'];
		$this->assert_true( 'taper' === $image['effect'] && true === $image['loop'] && empty( $image['centeredSlides'] ) && ! isset( $image['freeMode'] ) && [] === array_filter( array_column( $image['breakpoints'], 'slidesPerGroup' ), static fn( $group ) => 1 !== $group ), 'image-slider taper moves one slide, and its front one is at the start' );
		$image = $this->normalize( [ 'carouselAutoWidth' => [ 'Desktop' => true, 'Tablet' => false, 'Mobile' => false ] ] + $taper, 'gslider-blocks/image-slider' )['swiperConfig'];
		$this->assert_true( 'slide' === $image['effect'], 'image-slider taper slides with images of natural width' );

		$grid = $this->normalize(
			[
				'postLayoutMode'    => 'grid',
				'enableSpotlight'   => true,
				'carouselPerColumn' => [ 'Desktop' => 3, 'Tablet' => 2, 'Mobile' => 1 ],
			],
			'gslider-blocks/post-carousel'
		);
		$this->assert_true(
			1.0 === $grid['swiperConfig']['breakpoints'][1025]['slidesPerView'] && 1.0 === $grid['swiperConfig']['breakpoints'][768]['slidesPerView'] && ! isset( $grid['swiperConfig']['centeredSlides'] ),
			'post-carousel Overlay Grid reports one page per view and no spotlight in swiperConfig'
		);

		$unknown_effect = $this->normalize(
			[
				'carouselEffect'    => 'creative',
				'carouselPerColumn' => $one_column,
			],
			'gslider-blocks/post-carousel'
		);
		$this->assert_true( 'slide' === $unknown_effect['swiperConfig']['effect'], 'post-carousel unknown effect falls back to slide in swiperConfig' );

		$vertical = $this->normalize( [ 'carouselDirection' => 'vertical' ], 'gslider-blocks/post-carousel' );
		$this->assert_true( 'vertical' === ( $vertical['swiperConfig']['direction'] ?? null ), 'post-carousel vertical direction reaches swiperConfig' );
		$vertical_spotlight = $this->normalize(
			[
				'carouselDirection' => 'vertical',
				'enableSpotlight'   => true,
			],
			'gslider-blocks/post-carousel'
		);
		$this->assert_true( ! array_key_exists( 'direction', $vertical_spotlight['swiperConfig'] ), 'post-carousel vertical with the spotlight stays horizontal in swiperConfig' );
		$this->assert_true( ! array_key_exists( 'direction', $untouched['swiperConfig'] ), 'post-carousel default swiperConfig has no direction' );
		$this->assert_true( true === $untouched['swiperConfig']['loop'], 'post-carousel default infiniteLoop is true' );
		$this->assert_true( 1.0 === $untouched['swiperConfig']['breakpoints'][0]['slidesPerView'], 'post-carousel mobile slidesPerView defaults to 1.0' );
		$this->assert_true( 2.0 === $untouched['swiperConfig']['breakpoints'][768]['slidesPerView'], 'post-carousel tablet slidesPerView defaults to 2.0' );
		$this->assert_true( 3.0 === $untouched['swiperConfig']['breakpoints'][1025]['slidesPerView'], 'post-carousel desktop slidesPerView defaults to 3.0' );
		$this->assert_true( 10 === $untouched['swiperConfig']['breakpoints'][1025]['spaceBetween'], 'post-carousel desktop spaceBetween defaults to 10' );
		$this->assert_true( true === ( $untouched['attrs']['enableSchemaMarkup'] ?? null ), 'post-carousel enableSchemaMarkup defaults to true' );

		$override_config = $this->normalize(
			[
				'blockId'           => 'gslider-post-carousel-abc',
				'carouselEffect'    => 'coverflow',
				'carouselPerColumn' => [ 'Desktop' => 4 ],
				'autoplay'          => true,
				'enableCardTilt'    => true,
				'infiniteLoop'      => false,
			],
			'gslider-blocks/post-carousel'
		);
		$this->assert_true( 'coverflow' === $override_config['swiperConfig']['effect'], 'stored carouselEffect override reaches swiperConfig' );
		$this->assert_true( false === $override_config['swiperConfig']['loop'], 'stored infiniteLoop false reaches swiperConfig' );
		$this->assert_true( 4.0 === $override_config['swiperConfig']['breakpoints'][1025]['slidesPerView'], 'stored desktop columns override reaches swiperConfig' );
		$this->assert_true( 1.0 === $override_config['swiperConfig']['breakpoints'][0]['slidesPerView'], 'missing mobile breakpoint still backfills default' );
		$this->assert_true( true === $override_config['swiperConfig']['autoplay']['pauseOnMouseEnter'], 'enableCardTilt enables pauseOnMouseEnter for post-carousel autoplay' );
		$this->assert_true( ! array_key_exists( 'centeredSlides', $override_config['swiperConfig'] ), 'post-carousel omits centeredSlides unless enableSpotlight is true' );

		$spotlight_config = $this->normalize(
			[
				'blockId'           => 'gslider-post-carousel-spotlight',
				'enableSpotlight'   => true,
				'carouselPerColumn' => [
					'Desktop' => 1.6,
					'Tablet'  => 1.3,
					'Mobile'  => 1.1,
				],
			],
			'gslider-blocks/post-carousel'
		);
		$this->assert_true( true === ( $spotlight_config['swiperConfig']['centeredSlides'] ?? null ), 'enableSpotlight adds centeredSlides=true to post-carousel REST swiperConfig' );
		$this->assert_true( 1.6 === $spotlight_config['swiperConfig']['breakpoints'][1025]['slidesPerView'], 'spotlight desktop fractional slidesPerView reaches REST swiperConfig' );
		$this->assert_true( 1.3 === $spotlight_config['swiperConfig']['breakpoints'][768]['slidesPerView'], 'spotlight tablet fractional slidesPerView reaches REST swiperConfig' );
		$this->assert_true( 1.1 === $spotlight_config['swiperConfig']['breakpoints'][0]['slidesPerView'], 'spotlight mobile fractional slidesPerView reaches REST swiperConfig' );

		$post_one               = new WP_Post();
		$post_one->ID           = 301;
		$post_one->post_title   = 'Editorial Launch <script>alert(1)</script>';
		$post_one->post_content = 'Full body content that should be ignored when an explicit excerpt exists.';

		$post_two               = new WP_Post();
		$post_two->ID           = 302;
		$post_two->post_title   = 'Secondary Feature';
		$post_two->post_content = '[gallery] Clean content for automatic excerpt generation across twenty words or fewer.';

		$post_extra               = new WP_Post();
		$post_extra->ID           = 303;
		$post_extra->post_title   = 'Sticky Overflow Post';
		$post_extra->post_content = 'Should be truncated by postsPerPage slice cap.';

		$GLOBALS['gslider_test_bp_render_posts'] = [ $post_one, $post_two, $post_extra ];
		$GLOBALS['gslider_test_bp_excerpts']     = [ 301 => 'Explicit summary line' ];
		$GLOBALS['gslider_test_bp_thumbnails']   = [ 301 => 901 ];
		$GLOBALS['gslider_test_bp_thumb_urls']   = [ 301 => 'https://example.org/uploads/hero-301.jpg' ];
		$GLOBALS['gslider_test_bp_thumb_alts']   = [ 901 => 'Hero Cover Image' ];
		$GLOBALS['gslider_test_bp_categories']   = [
			301 => [ (object) [ 'term_id' => 12, 'name' => 'Releases', 'slug' => 'releases' ] ],
		];
		$GLOBALS['gslider_test_bp_tags']         = [
			301 => [ (object) [ 'term_id' => 24, 'name' => 'Gutenberg', 'slug' => 'gutenberg' ] ],
		];
		$GLOBALS['gslider_test_bp_sticky_extra'] = 1;

		update_option( 'show_avatars', '1' );
		$queried = $this->normalize(
			[
				'blockId'      => 'gslider-post-carousel-live',
				'postsPerPage' => 2,
				'blockStyle'   => '.gslider-post-carousel-live{color:#111}@import url(https://evil.example/a.css);',
			],
			'gslider-blocks/post-carousel'
		);

		$this->assert_true( 2 === $queried['totalSlides'] && 2 === count( $queried['slides'] ), 'post-carousel enforces postsPerPage cap over sticky overflow' );
		$this->assert_true( 301 === $queried['slides'][0]['id'], 'first slide carries queried post ID' );
		$this->assert_true( 'Editorial Launch' === $queried['slides'][0]['title'], 'first slide title is sanitized' );
		$this->assert_true( 'Explicit summary line' === $queried['slides'][0]['excerpt'], 'first slide preserves explicit excerpt' );
		$this->assert_true( 'https://example.org/post-301/' === $queried['slides'][0]['link'], 'first slide includes permalink' );
		$this->assert_true( 'November 10, 2026' === $queried['slides'][0]['date'], 'first slide includes formatted date' );
		$this->assert_true(
			[
				'id'  => 901,
				'url' => 'https://example.org/uploads/hero-301.jpg',
				'alt' => 'Hero Cover Image',
			] === $queried['slides'][0]['featuredImage'],
			'first slide includes structured featuredImage metadata'
		);
		$this->assert_true(
			[
				'id'     => 14,
				'name'   => 'Alex Writer',
				'avatar' => 'https://example.org/avatar-14.png',
			] === $queried['slides'][0]['author'],
			'first slide includes author details'
		);

		update_option( 'show_avatars', '0' );
		$no_avatars = $this->normalize( [ 'postsPerPage' => 2 ], 'gslider-blocks/post-carousel' );
		delete_option( 'show_avatars' );
		$this->assert_true(
			[
				'id'     => 14,
				'name'   => 'Alex Writer',
				'avatar' => '',
			] === $no_avatars['slides'][0]['author'],
			'site setting "Show Avatars" off leaves the avatar address empty'
		);
		$this->assert_true(
			[
				[
					'id'   => 12,
					'name' => 'Releases',
					'slug' => 'releases',
					'link' => 'https://example.org/category/12/',
				],
			] === $queried['slides'][0]['categories'],
			'first slide includes normalized categories'
		);
		$this->assert_true(
			[
				[
					'id'   => 24,
					'name' => 'Gutenberg',
					'slug' => 'gutenberg',
					'link' => 'https://example.org/tag/24/',
				],
			] === $queried['slides'][0]['tags'],
			'first slide includes normalized tags'
		);
		$this->assert_true( null === $queried['slides'][1]['featuredImage'], 'slide without featured thumbnail sets featuredImage to null' );
		$this->assert_true( 'Clean content for automatic excerpt generation across twenty words or fewer.' === $queried['slides'][1]['excerpt'], 'auto excerpt strips shortcodes cleanly' );
		$this->assert_true( false !== strpos( $queried['css'], '.gslider-post-carousel-live{color:#111}' ) && false === strpos( strtolower( $queried['css'] ), '@import' ), 'post-carousel REST css is scoped and sanitized' );
		$this->assert_true( null === $GLOBALS['gslider_test_bp_current_post'], 'wp_reset_postdata() resets post global after query' );

		// News Ticker: the same shared query, headlines only, and the ticker's own Swiper settings.
		$ticker = $this->normalize(
			[
				'blockId'      => 'gslider-news-ticker-live',
				'postsPerPage' => [ 'Desktop' => 2 ],
				'tickerEffect' => 'fade',
			],
			'gslider-blocks/news-ticker'
		);
		$this->assert_true( 'news-ticker' === $ticker['sliderType'] && 2 === $ticker['totalSlides'], 'news-ticker reports its type and enforces the posts count over sticky overflow' );
		$this->assert_true(
			[
				'id'    => 301,
				'title' => 'Editorial Launch',
				'link'  => 'https://example.org/post-301/',
				'date'  => 'November 10, 2026',
			] === $ticker['slides'][0],
			'news-ticker slides carry the sanitized title, link and date'
		);
		$this->assert_true( 'fade' === $ticker['swiperConfig']['effect'] && [ 'crossFade' => true ] === ( $ticker['swiperConfig']['fadeEffect'] ?? null ), 'news-ticker swiperConfig comes from the ticker settings' );
		$this->assert_true( 4000 === ( $ticker['swiperConfig']['autoplay']['delay'] ?? null ) && true === $ticker['swiperConfig']['loop'], 'news-ticker swiperConfig autoplays and loops by default' );

		$GLOBALS['gslider_test_bp_render_posts'] = [];
		$GLOBALS['gslider_test_bp_sticky_extra'] = 0;

		$empty_ticker = $this->normalize( [], 'gslider-blocks/news-ticker' );
		$this->assert_true( 0 === $empty_ticker['totalSlides'] && false === $empty_ticker['swiperConfig']['autoplay'], 'news-ticker without posts has no slides and does not autoplay' );
	}

	/**
	 * Before/After: comparisons, their images, the cleaning rule and the empty slider config.
	 *
	 * @return void
	 */
	public function test_before_after_normalization(): void {
		$name  = 'gslider-blocks/before-after';
		$first = [
			'id'           => 'aaaa1111',
			'beforeId'     => 41,
			'beforeUrl'    => 'https://old.example.org/before.jpg',
			'beforeFocus'  => [ 'x' => 30, 'y' => '70' ],
			'beforeCredit' => '<i>City</i>',
			'captionHtml'  => '1 <= 2 <!-- <i>x</i> --><b onclick="x">street</b>',
			'afterUrl'     => 'https://example.org/after.jpg',
			'afterAlt'     => '<b>New</b> kitchen',
			'eyebrow'      => '<i>Dental</i> care',
			'title'        => '<b>Whitening</b>',
			'textHtml'     => '<h2>Two <b onclick="x">visits</b></h2>',
			'details'      => [ [ 'label' => '<b>Duration</b>', 'value' => '2 weeks', 'x' => 1 ] ],
			'buttonText'   => '<b>Book</b>',
			'buttonUrl'    => 'javascript:alert(1)',
			'buttonNewTab' => true,
			'categories'   => [ '<b>Coast</b>', [ 'x' ], 'City' ],
			'unknown'      => 'x',
		];
		$bad   = [
			'id'        => 'cccc3333',
			'beforeUrl' => 'javascript:alert(1)',
			'afterUrl'  => 'https://example.org/after.jpg',
		];

		$GLOBALS['attachment_image_src_mock']  = [ 41 => [ 'https://example.org/library.jpg', 1200, 800, false ] ];
		$GLOBALS['gslider_test_bp_thumb_alts'] = [ 41 => 'Library text' ];

		$block = $this->normalize(
			[
				'blockId' => 'gslider-before-after-11111111',
				'items'   => [
					$first,
					[
						'id'       => 'bbbb2222',
						'afterUrl' => 'https://example.org/after.jpg',
					],
					'not an item',
					[
						'id'        => 'dddd4444',
						'beforeId'  => 99,
						'beforeUrl' => 'https://example.org/stored.jpg',
						'beforeAlt' => 'Own text',
						'middleId'     => 41,
						'middleUrl'    => 'https://example.org/half.jpg',
						'middleCredit' => '<b>Bo</b>',
						'afterId'   => 41,
						'afterUrl'  => '',
						'afterAlt'  => 'Own words',
					],
				],
			],
			$name
		);

		$GLOBALS['attachment_image_src_mock']  = [];
		$GLOBALS['gslider_test_bp_thumb_alts'] = [];

		$this->assert_true( [ 'blockId', 'blockName', 'sliderType', 'totalSlides', 'swiperConfig', 'css', 'slides', 'attrs' ] === array_keys( $block ), 'before-after has the eight keys of every block' );
		$this->assert_true( 'before-after' === $block['sliderType'] && 2 === $block['totalSlides'], 'before-after leaves out a comparison with a missing image' );
		$this->assert_true(
			[
				'id'           => 'aaaa1111',
				'beforeId'     => 41,
				'beforeUrl'    => 'https://example.org/library.jpg',
				'beforeAlt'    => 'Library text',
				'beforeFocus'  => [ 'x' => 30, 'y' => 70 ],
				'beforeCredit' => 'City',
				'beforeVideoUrl' => '',
				'middleId'     => 0,
				'middleUrl'    => '',
				'middleAlt'    => '',
				'middleFocus'  => [ 'x' => 50, 'y' => 50 ],
				'middleCredit' => '',
				'afterId'      => 0,
				'afterUrl'     => 'https://example.org/after.jpg',
				'afterAlt'     => 'New kitchen',
				'afterFocus'   => [ 'x' => 50, 'y' => 50 ],
				'afterCredit'  => '',
				'afterVideoUrl' => '',
				'captionHtml'  => '1 &lt;= 2 <b>street</b>',
				'eyebrow'      => 'Dental care',
				'title'        => 'Whitening',
				'textHtml'     => 'Two <b>visits</b>',
				'details'      => [ [ 'label' => 'Duration', 'value' => '2 weeks' ] ],
				'buttonText'   => 'Book',
				'buttonUrl'    => '',
				'buttonNewTab' => true,
				'buttonNofollow' => false,
				'buttonSponsored' => false,
				'categories'   => [ 'Coast', 'City' ],
			] === $block['slides'][0],
			'a comparison has every key, the image and text of the library, and plain text'
		);
		$this->assert_true(
			'https://example.org/stored.jpg' === $block['slides'][1]['beforeUrl'] && 'Own text' === $block['slides'][1]['beforeAlt']
				&& 'https://example.org/library.jpg' === $block['slides'][1]['afterUrl'] && 'Own words' === $block['slides'][1]['afterAlt'],
			'a deleted attachment falls back to the stored address, and the own text wins'
		);
		$this->assert_true(
			'https://example.org/library.jpg' === $block['slides'][1]['middleUrl'] && 'Library text' === $block['slides'][1]['middleAlt'] && 'Bo' === $block['slides'][1]['middleCredit'],
			'the middle image is read and cleaned as the other two'
		);
		$this->assert_true( false !== strpos( (string) json_encode( $block ), '"swiperConfig":{}' ), 'before-after swiperConfig is an empty JSON object' );

		$pair = [
			'beforeUrl' => 'https://example.org/before.jpg',
			'afterUrl'  => 'https://example.org/after.jpg',
		];
		foreach ( [ 'stack' => 2, 'grid' => 2, 'x' => 2, 'carousel' => 1 ] as $layout => $count ) {
			$config = $this->normalize( [ 'collectionLayout' => $layout, 'items' => array_fill( 0, $count, $pair ) ], $name )['swiperConfig'];
			$this->assert_true( [] === (array) $config, "before-after has no slider to configure: {$layout} with {$count}" );
		}
		$config = $this->normalize( [ 'collectionLayout' => 'carousel', 'items' => [ $pair, $pair ] ], $name )['swiperConfig'];
		$this->assert_true( BeforeAfterRenderer::build_settings( [], 2 ) === $config, 'before-after has the settings of the page for a carousel' );

		$items = $block['attrs']['items'];
		$this->assert_true( [ 'aaaa1111', 'bbbb2222', 'dddd4444' ] === array_column( $items, 'id' ), 'attrs.items holds every stored item, in order' );
		$this->assert_true(
			[
				'id'           => 'aaaa1111',
				'beforeId'     => 41,
				'beforeUrl'    => 'https://old.example.org/before.jpg',
				'beforeAlt'    => '',
				'beforeFocus'  => [ 'x' => 30, 'y' => 70 ],
				'beforeCredit' => 'City',
				'beforeVideoUrl' => '',
				'middleId'     => 0,
				'middleUrl'    => '',
				'middleAlt'    => '',
				'middleFocus'  => [ 'x' => 50, 'y' => 50 ],
				'middleCredit' => '',
				'afterId'      => 0,
				'afterUrl'     => 'https://example.org/after.jpg',
				'afterAlt'     => 'New kitchen',
				'afterFocus'   => [ 'x' => 50, 'y' => 50 ],
				'afterCredit'  => '',
				'afterVideoUrl' => '',
				'captionHtml'  => '1 &lt;= 2 <b>street</b>',
				'eyebrow'      => 'Dental care',
				'title'        => 'Whitening',
				'textHtml'     => 'Two <b>visits</b>',
				'details'      => [ [ 'label' => 'Duration', 'value' => '2 weeks' ] ],
				'buttonText'   => 'Book',
				'buttonUrl'    => '',
				'buttonNewTab' => true,
				'buttonNofollow' => false,
				'buttonSponsored' => false,
				'categories'   => [ 'Coast', 'City' ],
			] === $items[0],
			'attrs.items is completed and cleaned, with the stored images'
		);

		$GLOBALS['attachment_metadata_mock'] = [
			41 => [
				'file'   => '2026/12/photo.jpg',
				'width'  => 1200,
				'height' => 800,
				'sizes'  => [
					'medium'  => [ 'file' => 'photo-300x200.jpg', 'width' => 300, 'height' => 200 ],
					'removed' => [ 'file' => 'photo-600x400.jpg', 'width' => 600, 'height' => 400 ],
				],
			],
		];
		// The page takes the full file for a size that the site has no more.
		foreach ( [ 'medium' => 'photo-300x200.jpg', 'removed' => 'photo.jpg', 'full' => 'photo.jpg' ] as $size => $file ) {
			$sized = $this->normalize( [ 'imageSize' => $size, 'items' => [ $first ] ], $name );
			$this->assert_true( 'http://example.org/wp-content/uploads/2026/12/' . $file === $sized['slides'][0]['beforeUrl'], "the image size {$size} gives the file of the page" );
		}
		$GLOBALS['attachment_metadata_mock'] = [];

		$GLOBALS['attachment_image_src_mock']  = [ 41 => [ 'https://example.org/library.jpg', 1200, 800, false ] ];
		$GLOBALS['gslider_test_bp_thumb_alts'] = [ 41 => 'Library text' ];
		$filter = $this->normalize(
			[
				'compareType' => 'filter',
				'items'       => [
					[
						'id'           => 'eeee5555',
						'beforeUrl'    => 'https://example.org/other.jpg',
						'beforeCredit' => 'City',
						'afterId'      => 41,
					],
				],
			],
			$name
		);
		$slide  = $filter['slides'][0];
		$GLOBALS['attachment_image_src_mock']  = [];
		$GLOBALS['gslider_test_bp_thumb_alts'] = [];
		$this->assert_true( array_keys( $block['slides'][0] ) === array_keys( $slide ) && $slide['afterUrl'] === $slide['beforeUrl'] && 'https://example.org/library.jpg' === $slide['beforeUrl'], 'a filter gives the after image for both sides' );
		$this->assert_true( '' === $slide['beforeAlt'] && 'Library text' === $slide['afterAlt'] && '' === $slide['beforeCredit'], 'the filtered copy has no text' );
		$this->assert_true( 'https://example.org/other.jpg' === $filter['attrs']['items'][0]['beforeUrl'], 'attrs.items keeps the stored before image' );

		$unsafe = $this->normalize( [ 'items' => [ $bad ] ], $name );
		$this->assert_true( '' === $unsafe['attrs']['items'][0]['beforeUrl'], 'a script address comes out empty' );
		$this->assert_true( [] === $unsafe['slides'] && 0 === $unsafe['totalSlides'], 'a comparison with a script address is left out' );

		$broken = $this->normalize( [ 'items' => 'text' ], $name );
		$this->assert_true( [] === $broken['slides'] && [] === $broken['attrs']['items'], 'items that are not a list give none' );

		foreach ( [ 'tel:123' => 'tel:123', 'mailto:a@example.org' => 'mailto:a@example.org', '#book' => '#book', '/book' => '/book', 'sms:123' => '', 'ftp://example.org/' => '', 'javascript:x()' => '' ] as $stored => $given ) {
			$this->assert_true( $given === BlockParser::clean_before_after_item( [ 'buttonUrl' => $stored ] )['buttonUrl'], "the button has the address of the page: {$stored}" );
		}

		$cleaned = BlockParser::clean_before_after_item(
			[
				'title'       => 'A <em>plain</em> title',
				'captionHtml' => '<a href="https://example.org/">Link</a><script>alert(1)</script>',
				'linkUrl'     => 'javascript:alert(1)',
				'start'       => 37.5,
				'isOpen'      => false,
				'nothing'     => null,
				'badges'      => [
					[
						'text'     => '<b>New</b>',
						'iconUrl'  => 'javascript:alert(1)',
						'bodyHtml' => '<b>Bold</b><script>alert(1)</script>',
						'size'     => 2,
					],
				],
				'photoUrl'    => [ 'Desktop' => 'javascript:alert(1)' ],
				'moreUrl'     => [ 'javascript:alert(1)', 'https://example.org/a.jpg' ],
				'<b>'         => 'x',
			]
		);
		$this->assert_true(
			[
				'title'       => 'A plain title',
				'captionHtml' => '<a href="https://example.org/">Link</a>',
				'linkUrl'     => '',
				'start'       => 37.5,
				'isOpen'      => false,
				'nothing'     => null,
				'badges'      => [
					[
						'text'     => 'New',
						'iconUrl'  => '',
						'bodyHtml' => '<b>Bold</b>',
						'size'     => 2,
					],
				],
				'photoUrl'    => [ 'Desktop' => '' ],
				'moreUrl'     => [ '', 'https://example.org/a.jpg' ],
			] === $cleaned,
			'an item is cleaned by the ending of each key, at any depth'
		);
	}

	/**
	 * Test 11: Host post propagation and global post/postdata restoration across REST Post Carousel queries.
	 *
	 * @return void
	 */
	public function test_post_carousel_host_post_context_and_restoration(): void {
		$host_post               = new WP_Post();
		$host_post->ID           = 501;
		$host_post->post_type    = 'portfolio';
		$host_post->post_title   = 'Host Portfolio Article';
		$host_post->post_content = '<!-- wp:gslider-blocks/post-carousel /-->';

		$slide_post               = new WP_Post();
		$slide_post->ID           = 601;
		$slide_post->post_title   = 'Related Slide Post';
		$slide_post->post_content = 'Related excerpt copy.';

		$outer_post               = new WP_Post();
		$outer_post->ID           = 777;
		$outer_post->post_type    = 'post';
		$outer_post->post_title   = 'Outer Post State';
		$outer_post->post_content = '';

		$GLOBALS['gslider_test_bp_render_posts']         = [ $slide_post ];
		$GLOBALS['gslider_test_bp_post_types']           = [ 501 => 'portfolio' ];
		$GLOBALS['gslider_test_bp_related_cats']         = [ 501 => [ 12 ] ];
		$GLOBALS['gslider_test_bp_related_tags']         = [ 501 => [ 24 ] ];
		$GLOBALS['gslider_test_bp_queries']              = [];
		$GLOBALS['gslider_test_bp_setup_postdata_calls'] = [];
		$GLOBALS['gslider_test_bp_parsed_blocks']        = [
			[
				'blockName'   => 'gslider-blocks/post-carousel',
				'attrs'       => [
					'blockId'              => 'gslider-related-rest',
					'useRelatedPostsQuery' => true,
					'relatedPostsTaxonomy' => 'both',
				],
				'innerBlocks' => [],
			],
			[
				'blockName'   => 'gslider-blocks/post-carousel',
				'attrs'       => [
					'blockId'            => 'gslider-exclude-rest',
					'excludeCurrentPost' => true,
					'excludePosts'       => '401',
				],
				'innerBlocks' => [],
			],
		];

		$GLOBALS['post']                         = null;
		$GLOBALS['gslider_test_bp_current_post'] = null;

		$parsed = BlockParser::parse_post_blocks( $host_post );

		$this->assert_true( 2 === count( $parsed ), 'parse_post_blocks() normalizes both consecutive Post Carousel blocks' );
		$this->assert_true( 2 === count( $GLOBALS['gslider_test_bp_queries'] ), 'two WP_Query instances executed for two carousels' );
		$this->assert_true(
			'portfolio' === ( $GLOBALS['gslider_test_bp_queries'][0]['post_type'] ?? '' ),
			'related posts REST query resolves host post type even when global $post starts null'
		);
		$this->assert_true(
			'OR' === ( $GLOBALS['gslider_test_bp_queries'][0]['tax_query']['relation'] ?? '' ),
			'related posts REST query includes host post categories and tags'
		);
		$this->assert_true(
			in_array( 501, $GLOBALS['gslider_test_bp_queries'][0]['post__not_in'] ?? [], true ),
			'related posts REST query excludes host post ID'
		);
		$this->assert_true(
			in_array( 501, $GLOBALS['gslider_test_bp_queries'][1]['post__not_in'] ?? [], true )
				&& in_array( 401, $GLOBALS['gslider_test_bp_queries'][1]['post__not_in'] ?? [], true ),
			'second carousel preserves host post context after first carousel loop and excludes host ID'
		);
		$this->assert_true(
			null === $GLOBALS['post'] && null === $GLOBALS['gslider_test_bp_current_post'],
			'parse_post_blocks() restores absent global post state after returning'
		);

		// Numeric host post ID inside an existing outer global post context.
		$GLOBALS['wp_mock_posts'][501]                   = $host_post;
		$GLOBALS['gslider_test_bp_queries']              = [];
		$GLOBALS['gslider_test_bp_setup_postdata_calls'] = [];
		$GLOBALS['post']                                 = $outer_post;
		$GLOBALS['gslider_test_bp_current_post']         = $outer_post;

		BlockParser::parse_post_blocks( 501 );

		$this->assert_true(
			in_array( 501, $GLOBALS['gslider_test_bp_queries'][1]['post__not_in'] ?? [], true )
				&& ! in_array( 777, $GLOBALS['gslider_test_bp_queries'][1]['post__not_in'] ?? [], true ),
			'numeric post ID overrides outer global $post for host-scoped queries'
		);
		$this->assert_true(
			$outer_post === $GLOBALS['post'] && $outer_post === $GLOBALS['gslider_test_bp_current_post'],
			'prior outer global $post and postdata are restored rather than wiped by wp_reset_postdata()'
		);
		$this->assert_true(
			777 === (int) end( $GLOBALS['gslider_test_bp_setup_postdata_calls'] ),
			'setup_postdata() restores template globals for the prior outer post'
		);

		// Direct normalize_block() call with empty query results still preserves prior global post.
		$GLOBALS['gslider_test_bp_render_posts'] = [];
		$GLOBALS['gslider_test_bp_queries']      = [];
		$empty_carousel                          = BlockParser::normalize_block(
			[
				'blockName' => 'gslider-blocks/post-carousel',
				'attrs'     => [
					'excludeCurrentPost' => true,
				],
			],
			501
		);

		$this->assert_true( [] === $empty_carousel['slides'], 'direct normalize_block() returns empty slides when query matches no posts' );
		$this->assert_true(
			in_array( 501, $GLOBALS['gslider_test_bp_queries'][0]['post__not_in'] ?? [], true ),
			'direct normalize_block() carries explicit host post ID into excludeCurrentPost query'
		);
		$this->assert_true(
			$outer_post === $GLOBALS['post'] && $outer_post === $GLOBALS['gslider_test_bp_current_post'],
			'empty query early-return still restores prior outer global $post and postdata'
		);

		$GLOBALS['gslider_test_bp_parsed_blocks']        = null;
		$GLOBALS['gslider_test_bp_render_posts']         = [];
		$GLOBALS['gslider_test_bp_queries']              = [];
		$GLOBALS['gslider_test_bp_post_types']           = [];
		$GLOBALS['gslider_test_bp_related_cats']         = [];
		$GLOBALS['gslider_test_bp_related_tags']         = [];
		$GLOBALS['gslider_test_bp_setup_postdata_calls'] = [];
		unset( $GLOBALS['wp_mock_posts'][501] );
		$GLOBALS['post']                         = null;
		$GLOBALS['gslider_test_bp_current_post'] = null;
	}

	/**
	 * Test 12: Reusable block (synced pattern) expansion is gated by status, password, and capability.
	 *
	 * @return void
	 */
	public function test_reusable_block_expansion_gating(): void {
		global $wp_mock_posts, $can_read, $password_clear;

		$slider_content = '<!-- wp:gslider-blocks/image-slider {"blockId":"slider-ref"} /-->';

		// Published pattern: expanded for everyone (keeps the previous behavior).
		$wp_mock_posts[30] = $this->create_mock_post( 30, 'publish', 'wp_block', '', $slider_content );
		$can_read          = [];
		$password_clear    = [];
		$published         = BlockParser::parse_post_blocks( '<!-- wp:block {"ref":30} /-->' );
		$this->assert_true( 1 === count( $published ), 'Published pattern is expanded anonymously' );

		// Draft pattern: hidden from anonymous users.
		$wp_mock_posts[31] = $this->create_mock_post( 31, 'draft', 'wp_block', '', $slider_content );
		$can_read          = [];
		$draft_anonymous   = BlockParser::parse_post_blocks( '<!-- wp:block {"ref":31} /-->' );
		$this->assert_true( [] === $draft_anonymous, 'Draft pattern is skipped when logged out' );

		// Private pattern: hidden from anonymous users.
		$wp_mock_posts[32] = $this->create_mock_post( 32, 'private', 'wp_block', '', $slider_content );
		$can_read          = [];
		$private_anonymous = BlockParser::parse_post_blocks( '<!-- wp:block {"ref":32} /-->' );
		$this->assert_true( [] === $private_anonymous, 'Private pattern is skipped when logged out' );

		// Password-protected pattern: hidden even when published.
		$wp_mock_posts[33] = $this->create_mock_post( 33, 'publish', 'wp_block', 'secret', $slider_content );
		$can_read          = [];
		$password_clear    = [];
		$password_protected = BlockParser::parse_post_blocks( '<!-- wp:block {"ref":33} /-->' );
		$this->assert_true( [] === $password_protected, 'Password-protected pattern is skipped when locked' );

		// Draft pattern with read_post cap: expanded for users who can read it.
		$can_read         = [ 31 => true ];
		$draft_editor     = BlockParser::parse_post_blocks( '<!-- wp:block {"ref":31} /-->' );
		$this->assert_true( 1 === count( $draft_editor ), 'Draft pattern is expanded for a user who can read it' );

		// Private pattern with read_post cap: expanded for users who can read it.
		$can_read           = [ 32 => true ];
		$private_editor     = BlockParser::parse_post_blocks( '<!-- wp:block {"ref":32} /-->' );
		$this->assert_true( 1 === count( $private_editor ), 'Private pattern is expanded for a user who can read it' );

		// Non-wp_block posts referenced by core/block are never expanded.
		$wp_mock_posts[34] = $this->create_mock_post( 34, 'publish', 'post', '', $slider_content );
		$can_read          = [];
		$wrong_type        = BlockParser::parse_post_blocks( '<!-- wp:block {"ref":34} /-->' );
		$this->assert_true( [] === $wrong_type, 'Non-wp_block post is skipped' );

		// Self-referencing pattern terminates via the ref-cycle guard.
		$wp_mock_posts[35] = $this->create_mock_post( 35, 'publish', 'wp_block', '', '<!-- wp:block {"ref":35} /-->' );
		$can_read          = [];
		$cycle             = BlockParser::parse_post_blocks( '<!-- wp:block {"ref":35} /-->' );
		$this->assert_true( [] === $cycle, 'Self-referencing pattern terminates without infinite loop' );

		$can_read       = [];
		$password_clear = [];
	}

	/**
	 * Test 14: attrs, the Flexi Content innerBlocks tree and slide ids are sanitized like slides.
	 *
	 * Covers issue #316: a `javascript:` link was stripped from `slides` but returned raw in `attrs`.
	 *
	 * @return void
	 */
	public function test_attrs_sanitization(): void {
		$js  = 'javascript:alert(1)';
		$xss = '<script>alert(1)</script>';

		// Image Slider: hostile first image, ordinary second image and ordinary styling values.
		$gradient = 'linear-gradient(135deg,rgb(6,147,227) 0%,rgb(155,81,224) 100%)';
		$image    = $this->normalize(
			[
				'images'                              => [
					[
						'id'               => 7,
						'url'              => $js,
						'alt'              => 'Alt' . $xss,
						'caption'          => '<b onclick="alert(1)">Cap</b>',
						'link'             => $js,
						'tooltipText'      => 'Tip' . $xss,
						'videoSource'      => 'youtube',
						'videoExternalUrl' => 'data:text/html,' . $xss,
						'videoExternalId'  => 'abc' . $xss,
					],
					[
						'id'          => 8,
						'url'         => 'https://example.com/photo.jpg?x=1&y=2',
						'alt'         => 'Tom & Jerry',
						'caption'     => 'Caption',
						'link'        => '/services#top',
						'tooltipText' => 'Tip',
					],
				],
				'imageCaptionColor'                   => '#ff0000',
				'imageCaptionFontFamily'              => '"Helvetica Neue", sans-serif',
				'imageBoxShadowCssValue'              => '0px 4px 10px 0px rgba(0,0,0,.5)',
				'imageNormalCustomGradientInputValue' => $gradient,
				'imageOverlayColor'                   => 'var(--wp--preset--color--primary)',
				'carouselEffect'                      => 'fade' . $xss,
				'speed'                               => [
					'Desktop' => 650,
					'Tablet'  => 0,
					'Mobile'  => 300,
				],
				'carouselPerColumn'                   => [
					'Desktop' => 2.5,
					'Tablet'  => 2,
					'Mobile'  => 1,
				],
				'infiniteLoop'                        => false,
				'customNull'                          => null,
				'customSrc'                           => 42,
				'customLinks'                         => [ $js, [ 'href' => $js ] ],
				'customURL'                           => $js,
				$xss                                  => 'hostile key',
			],
			'gslider-blocks/image-slider'
		);
		$images   = $image['attrs']['images'];
		$this->assert_true( '' === $images[0]['link'] && '' === $image['slides'][0]['link'], 'image-slider: a javascript: link is removed from attrs and slides' );
		$this->assert_true( '' === $images[0]['url'] && '' === $images[0]['videoExternalUrl'], 'image-slider: javascript: and data: URLs are removed from attrs' );
		$this->assert_true( 'Alt' === $images[0]['alt'] && 'Cap' === $images[0]['caption'] && 'Tip' === $images[0]['tooltipText'] && 'abc' === $images[0]['videoExternalId'], 'image-slider: plain text in attrs has its tags stripped' );
		$this->assert_true( ! $this->has_scripting( $image['attrs'] ) && ! $this->has_scripting( $image['slides'] ), 'image-slider: no scripting is left in attrs or slides' );
		$this->assert_true(
			[
				'id'          => 8,
				'url'         => 'https://example.com/photo.jpg?x=1&y=2',
				'alt'         => 'Tom & Jerry',
				'caption'     => 'Caption',
				'link'        => '/services#top',
				'tooltipText' => 'Tip',
			] === $images[1],
			'image-slider: an ordinary image comes back unchanged in attrs'
		);
		$this->assert_true(
			'#ff0000' === $image['attrs']['imageCaptionColor']
			&& '"Helvetica Neue", sans-serif' === $image['attrs']['imageCaptionFontFamily']
			&& '0px 4px 10px 0px rgba(0,0,0,.5)' === $image['attrs']['imageBoxShadowCssValue']
			&& $gradient === $image['attrs']['imageNormalCustomGradientInputValue']
			&& 'var(--wp--preset--color--primary)' === $image['attrs']['imageOverlayColor'],
			'image-slider: colors, font names, shadows and gradients come back unchanged'
		);
		$this->assert_true(
			650 === $image['attrs']['speed']['Desktop'] && 0 === $image['attrs']['speed']['Tablet']
			&& 2.5 === $image['attrs']['carouselPerColumn']['Desktop']
			&& false === $image['attrs']['infiniteLoop']
			&& array_key_exists( 'customNull', $image['attrs'] ) && null === $image['attrs']['customNull']
			&& 42 === $image['attrs']['customSrc'],
			'image-slider: numbers, booleans and null keep their value and type'
		);
		$this->assert_true( [ '', [ 'href' => '' ] ] === $image['attrs']['customLinks'] && '' === $image['attrs']['customURL'], 'image-slider: list items use the URL rule of the key that holds them, in any letter case' );
		$this->assert_true( ! array_key_exists( $xss, $image['attrs'] ), 'image-slider: an attribute whose key carries markup is dropped' );
		// Several columns, so the cleaned `fade` slides. An uncleaned value would stay as it is.
		$this->assert_true( 'slide' === $image['swiperConfig']['effect'] && 650 === $image['swiperConfig']['breakpoints'][1025]['speed'], 'image-slider: swiperConfig is built from the sanitized attributes' );

		$peek   = $this->normalize(
			[
				'carouselPerColumn' => [
					'Desktop' => '2.5',
					'Tablet'  => '2',
					'Mobile'  => '1.2',
				],
			],
			'gslider-blocks/image-slider'
		);
		$points = $peek['swiperConfig']['breakpoints'];
		$this->assert_true( 1.2 === $points[0]['slidesPerView'] && 2.0 === $points[768]['slidesPerView'] && 2.5 === $points[1025]['slidesPerView'], 'image-slider: decimal columns stored as text reach swiperConfig as numbers' );

		$this->assert_true( ! array_key_exists( 'centeredSlides', $peek['swiperConfig'] ), 'image-slider: centeredSlides is left out by default' );
		$centered = $this->normalize( [ 'centeredSlides' => true ], 'gslider-blocks/image-slider' );
		$this->assert_true( true === $centered['swiperConfig']['centeredSlides'], 'image-slider: centeredSlides reaches swiperConfig' );
		$single = $this->normalize( [ 'centeredSlides' => true, 'carouselEffect' => 'fade' ], 'gslider-blocks/image-slider' );
		$this->assert_true( ! array_key_exists( 'centeredSlides', $single['swiperConfig'] ) && true === $single['attrs']['centeredSlides'], 'image-slider: one slide at a time is not centred' );

		$this->assert_true( ! array_key_exists( 'rewind', $peek['swiperConfig'] ), 'image-slider: rewind is left out by default' );
		$rewind = $this->normalize( [ 'rewind' => true, 'infiniteLoop' => false ], 'gslider-blocks/image-slider' );
		$this->assert_true( true === $rewind['swiperConfig']['rewind'] && false === $rewind['swiperConfig']['loop'], 'image-slider: rewind reaches swiperConfig without the loop' );
		$rewind = $this->normalize( [ 'rewind' => true, 'infiniteLoop' => true ], 'gslider-blocks/image-slider' );
		$this->assert_true( ! array_key_exists( 'rewind', $rewind['swiperConfig'] ) && true === $rewind['swiperConfig']['loop'], 'image-slider: the loop wins over rewind' );

		$this->assert_true( ! array_key_exists( 'slidesPerGroup', $peek['swiperConfig']['breakpoints'][0] ), 'image-slider: slidesPerGroup is left out by default' );
		$step   = [
			'carouselPerColumn' => [ 'Desktop' => 4, 'Tablet' => '2.5', 'Mobile' => 1 ],
			'slidesPerStep'     => [ 'Desktop' => '2', 'Tablet' => 0, 'Mobile' => 3 ],
		];
		$points = $this->normalize( $step, 'gslider-blocks/image-slider' )['swiperConfig']['breakpoints'];
		$this->assert_true( [ 1, 2, 2 ] === array_column( $points, 'slidesPerGroup' ), 'image-slider: slidesPerGroup per device, a full page for 0 and never more than the slides in view' );
		$points = $this->normalize( $step + [ 'centeredSlides' => true ], 'gslider-blocks/image-slider' )['swiperConfig']['breakpoints'];
		$this->assert_true( [] === array_column( $points, 'slidesPerGroup' ), 'image-slider: a centred slider moves one slide' );
		$points = $this->normalize( [ 'carouselEffect' => 'fade', 'slidesPerStep' => $step['slidesPerStep'] ], 'gslider-blocks/image-slider' )['swiperConfig']['breakpoints'];
		$this->assert_true( [] === array_column( $points, 'slidesPerGroup' ), 'image-slider: one slide at a time has no step' );

		$auto   = $this->normalize( $step + [ 'carouselAutoWidth' => [ 'Desktop' => true ], 'carouselEffect' => 'coverflow' ], 'gslider-blocks/image-slider' )['swiperConfig'];
		$points = $auto['breakpoints'];
		$this->assert_true( [ 1.0, 2.5, 'auto' ] === array_column( $points, 'slidesPerView' ) && [ 1, 2, 1 ] === array_column( $points, 'slidesPerGroup' ), 'image-slider: natural width on one device, where a step is one slide' );
		$this->assert_true( 'coverflow' === $auto['effect'], 'image-slider: natural width leaves Coverflow' );
		$auto = $this->normalize( [ 'carouselAutoWidth' => [ 'Mobile' => true ], 'carouselEffect' => 'fade', 'centeredSlides' => true ], 'gslider-blocks/image-slider' )['swiperConfig'];
		$this->assert_true( 'slide' === $auto['effect'] && true === $auto['centeredSlides'] && [ 'auto', 1.0, 1.0 ] === array_column( $auto['breakpoints'], 'slidesPerView' ), 'image-slider: an effect of one slide runs as slide with natural width' );
		foreach ( [ 'auto', null, [], [ 'Desktop' => 'yes', 'Tablet' => 1 ], [ 'Other' => true ] ] as $value ) {
			$auto = $this->normalize( [ 'carouselAutoWidth' => $value, 'carouselEffect' => 'fade' ], 'gslider-blocks/image-slider' )['swiperConfig'];
			$this->assert_true( 'fade' === $auto['effect'] && [ 1.0, 1.0, 1.0 ] === array_column( $auto['breakpoints'], 'slidesPerView' ), 'image-slider: no natural width without true' );
		}

		$free  = [ 'freeMode' => true ];
		$drags = fn( array $attrs ) => $this->normalize( $attrs, 'gslider-blocks/image-slider' )['swiperConfig']['freeMode'] ?? null;
		$this->assert_true( [ 'enabled' => true, 'momentum' => true ] === $drags( $free ), 'image-slider: free drag' );
		$this->assert_true( null !== $drags( $free + [ 'carouselEffect' => 'fade', 'carouselAutoWidth' => [ 'Mobile' => true ] ] ), 'image-slider: free drag with an effect that runs as slide' );
		$this->assert_true( null === $drags( $free + [ 'carouselEffect' => 'fade' ] ), 'image-slider: no free drag with one slide at a time' );
		$this->assert_true( null === $drags( $free + [ 'allowTouchMove' => false ] ), 'image-slider: no free drag without the swipe' );
		$this->assert_true( null === $drags( $free + [ 'carouselMode' => 'marquee' ] ), 'image-slider: no free drag in a marquee' );
		$this->assert_true( null === $drags( [] ), 'image-slider: no free drag by default' );

		$few     = [ 'centerFewSlides' => true, 'infiniteLoop' => false, 'carouselPerColumn' => [ 'Desktop' => 3, 'Tablet' => 2, 'Mobile' => 1 ] ];
		$centers = fn( array $attrs ) => $this->normalize( $attrs, 'gslider-blocks/image-slider' )['swiperConfig']['centerInsufficientSlides'] ?? null;
		$this->assert_true( true === $centers( $few ), 'image-slider: few slides stand in the middle' );
		$this->assert_true( true === $centers( [ 'carouselDirection' => 'vertical' ] + $few ), 'image-slider: few slides of a vertical slider too' );
		$this->assert_true( true === $centers( [ 'carouselEffect' => 'fade' ] + $few ), 'image-slider: few slides with an effect that runs as slide' );
		foreach ( [ [ 'centerFewSlides' => false ], [ 'centerFewSlides' => 'true' ], [ 'infiniteLoop' => true ], [ 'centeredSlides' => true ], [ 'carouselMode' => 'marquee' ], [ 'carouselRows' => [ 'Desktop' => 1, 'Tablet' => 2, 'Mobile' => 1 ] ], [ 'carouselPerColumn' => [ 'Desktop' => 1, 'Tablet' => 1, 'Mobile' => 1 ], 'carouselEffect' => 'fade' ] ] as $change ) {
			$this->assert_true( null === $centers( $change + $few ), 'image-slider: few slides stay where they are with ' . json_encode( $change ) );
		}

		$names = $this->normalize( [ 'paginationType' => 'names', 'dynamicBullets' => true ], 'gslider-blocks/image-slider' )['swiperConfig']['pagination'];
		$this->assert_true( 'bullets' === $names['type'] && false === $names['dynamicBullets'], 'image-slider: a list of names is made of plain bullets' );
		foreach ( [ 'bullets', 'fraction', 'progressbar' ] as $type ) {
			$this->assert_true( $type === $this->normalize( [ 'paginationType' => $type ], 'gslider-blocks/image-slider' )['swiperConfig']['pagination']['type'], 'image-slider: the pagination type ' . $type );
		}

		$vertical = [
			'carouselDirection' => 'vertical',
			'carouselPerColumn' => [ 'Desktop' => 2, 'Tablet' => 1, 'Mobile' => 1 ],
			'carouselAutoWidth' => [ 'Desktop' => true ],
			'dynamicBullets'    => true,
			'mousewheelControl' => true,
		];
		$config   = $this->normalize( $vertical, 'gslider-blocks/image-slider' )['swiperConfig'];
		$this->assert_true( 'vertical' === $config['direction'] && true === $config['touchReleaseOnEdges'] && [ 'releaseOnEdges' => true ] === $config['mousewheel'], 'image-slider: a vertical slider lets the page go on at its ends' );
		$this->assert_true( false === $config['pagination']['dynamicBullets'] && true === $config['pagination']['progressbarOpposite'], 'image-slider: the pagination of a vertical slider stays a row' );
		$this->assert_true( [ 1.0, 1.0, 2.0 ] === array_column( $config['breakpoints'], 'slidesPerView' ), 'image-slider: no natural width in a vertical slider' );
		$config = $this->normalize( [ 'mousewheelControl' => false ] + $vertical, 'gslider-blocks/image-slider' )['swiperConfig'];
		$this->assert_true( false === $config['mousewheel'], 'image-slider: vertical without the mouse wheel' );
		$this->assert_true( [] === array_column( $config['breakpoints'], 'direction' ), 'image-slider: no direction per device when all are vertical' );
		$by_device = [
			'carouselVerticalDevices' => [ 'Mobile' => false ],
			'carouselAutoWidth'       => [ 'Desktop' => true, 'Mobile' => true ],
			'carouselRows'            => [ 'Desktop' => 2, 'Tablet' => 2, 'Mobile' => 1 ],
		] + $vertical;
		$config    = $this->normalize( $by_device, 'gslider-blocks/image-slider' )['swiperConfig'];
		$this->assert_true( 'vertical' === $config['direction'] && [ 'horizontal', 'vertical', 'vertical' ] === array_column( $config['breakpoints'], 'direction' ), 'image-slider: the direction of each device' );
		$this->assert_true( [ 'auto', 1.0, 2.0 ] === array_column( $config['breakpoints'], 'slidesPerView' ) && [] === array_column( $config['breakpoints'], 'grid' ), 'image-slider: natural width on the horizontal device, no rows on the others' );
		$config = $this->normalize( [ 'carouselRows' => [ 'Desktop' => 2, 'Tablet' => 2, 'Mobile' => 2 ], 'carouselAutoWidth' => [] ] + $by_device, 'gslider-blocks/image-slider' )['swiperConfig'];
		$this->assert_true( 'vertical' === $config['direction'] && [ 2, 1, 1 ] === array_column( array_column( $config['breakpoints'], 'grid' ), 'rows' ), 'image-slider: rows on the horizontal device' );
		foreach ( [ [ 'carouselVerticalDevices' => [ 'Desktop' => false, 'Tablet' => false, 'Mobile' => false ] ], [ 'carouselEffect' => 'coverflow' ], [ 'carouselEffect' => 'creative' ], [ 'carouselEffect' => 'lineup' ], [ 'carouselEffect' => 'mosaic' ], [ 'carouselEffect' => 'ring' ], [ 'carouselEffect' => 'slices' ], [ 'carouselEffect' => 'taper' ], [ 'carouselMode' => 'marquee' ], [ 'carouselDirection' => 'up' ] ] as $change ) {
			$config = $this->normalize( $change + $vertical, 'gslider-blocks/image-slider' )['swiperConfig'];
			$this->assert_true( ! isset( $config['direction'] ) && ! isset( $config['touchReleaseOnEdges'] ) && true === $config['mousewheel'] && true === $config['pagination']['dynamicBullets'] && ! isset( $config['pagination']['progressbarOpposite'] ), 'image-slider: horizontal with ' . json_encode( $change ) );
		}

		$rows   = [
			'carouselRows'      => [ 'Desktop' => 2, 'Tablet' => '9', 'Mobile' => 1 ],
			'carouselPerColumn' => [ 'Desktop' => 3, 'Tablet' => 1, 'Mobile' => 1 ],
			'slidesPerStep'     => [ 'Desktop' => 0, 'Tablet' => 1, 'Mobile' => 1 ],
			'infiniteLoop'      => true,
		];
		$grid   = fn( array $attrs ) => array_column( array_column( $this->normalize( $attrs, 'gslider-blocks/image-slider' )['swiperConfig']['breakpoints'], 'grid' ), 'rows' );
		$config = $this->normalize( $rows, 'gslider-blocks/image-slider' )['swiperConfig'];
		$this->assert_true( [ 'rows' => 2, 'fill' => 'column' ] === $config['breakpoints'][1025]['grid'] && [ 1, 3, 2 ] === $grid( $rows ), 'image-slider: rows per device, three at most' );
		$this->assert_true( false === $config['loop'] && true === $config['rewind'], 'image-slider: rows rewind in place of the loop' );
		$this->assert_true( 3 === $config['breakpoints'][1025]['slidesPerGroup'], 'image-slider: a step counts columns' );
		$config = $this->normalize( [ 'infiniteLoop' => false ] + $rows, 'gslider-blocks/image-slider' )['swiperConfig'];
		$this->assert_true( ! isset( $config['rewind'] ), 'image-slider: rows do not go around without the loop' );
		$config = $this->normalize( [ 'carouselEffect' => 'creative', 'carouselDirection' => 'vertical', 'carouselPerColumn' => [ 'Desktop' => 1, 'Tablet' => 1, 'Mobile' => 1 ], 'carouselPerColumnGap' => [ 'Desktop' => 12, 'Tablet' => 0, 'Mobile' => 0 ] ] + $rows, 'gslider-blocks/image-slider' )['swiperConfig'];
		$this->assert_true( 'slide' === $config['effect'] && 12 === $config['breakpoints'][1025]['spaceBetween'] && ! isset( $config['direction'] ), 'image-slider: rows slide' );
		$this->assert_true( [ 1, 3, 1 ] === $grid( [ 'carouselAutoWidth' => [ 'Desktop' => true ] ] + $rows ), 'image-slider: one row on a device with natural width' );
		foreach ( [ [ 'carouselAutoWidth' => [ 'Desktop' => true, 'Tablet' => true ] ], [ 'carouselDirection' => 'vertical' ], [ 'carouselMode' => 'marquee' ], [ 'centeredSlides' => true ], [ 'carouselRows' => 'two' ], [ 'carouselRows' => null ] ] as $change ) {
			$config = $this->normalize( $change + $rows, 'gslider-blocks/image-slider' )['swiperConfig'];
			$this->assert_true( [] === $grid( $change + $rows ) && true === $config['loop'], 'image-slider: no rows with ' . implode( ' ', array_keys( $change ) ) );
		}

		$all_on   = [ 'Desktop' => true, 'Tablet' => true, 'Mobile' => true ];
		$zoom     = [ 'Desktop' => false, 'Tablet' => true, 'Mobile' => true ];
		$lightbox = $this->normalize( [ 'lightboxZoom' => $zoom ], 'gslider-blocks/image-slider' )['attrs'];
		$this->assert_true( [ 'Desktop' => '', 'Tablet' => '', 'Mobile' => '' ] === $lightbox['lightboxCaption'] && $all_on === $lightbox['lightboxCounter'] && $all_on === $lightbox['lightboxThumbnails'] && $zoom === $lightbox['lightboxZoom'], 'image-slider: the settings of the lightbox, saved or default' );
		$fullscreen = [ 'Desktop' => true, 'Tablet' => true, 'Mobile' => false ];
		$lightbox   = $this->normalize( [ 'lightboxFullscreen' => $fullscreen ], 'gslider-blocks/image-slider' )['attrs'];
		$this->assert_true( $fullscreen === $lightbox['lightboxFullscreen'] && [ 'Desktop' => false, 'Tablet' => false, 'Mobile' => false ] === $lightbox['lightboxSlideshow'], 'image-slider: the buttons of the lightbox, saved or default' );

		// Logo Carousel: item URLs and a per-device URL map.
		$logo = $this->normalize(
			[
				'logos'                        => [
					[
						'id'          => 1,
						'url'         => " JaVaScRiPt:alert(1)",
						'alt'         => 'Logo',
						'caption'     => 'Caption',
						'link'        => "java\tscript:alert(1)",
						'tooltipText' => $xss,
					],
				],
				'logoNormalBackgroundImageUrl' => [
					'Desktop' => $js,
					'Tablet'  => 'https://example.com/bg.png',
					'Mobile'  => '',
				],
				'logoLinkRel'                  => 'noopener noreferrer',
			],
			'gslider-blocks/logo-carousel'
		);
		$this->assert_true( '' === $logo['attrs']['logos'][0]['link'] && '' === $logo['attrs']['logos'][0]['url'] && '' === $logo['slides'][0]['link'], 'logo-carousel: a javascript: link is removed from attrs and slides' );
		$this->assert_true(
			[
				'Desktop' => '',
				'Tablet'  => 'https://example.com/bg.png',
				'Mobile'  => '',
			] === $logo['attrs']['logoNormalBackgroundImageUrl'],
			'logo-carousel: per-device URLs are sanitized one by one'
		);
		$this->assert_true( 'Logo' === $logo['attrs']['logos'][0]['alt'] && 'noopener noreferrer' === $logo['attrs']['logoLinkRel'], 'logo-carousel: ordinary values come back unchanged' );
		$this->assert_true( ! $this->has_scripting( $logo['attrs'] ) && ! $this->has_scripting( $logo['slides'] ), 'logo-carousel: no scripting is left in attrs or slides' );

		// Testimonial: rich text keeps its formatting, loses its scripting, and matches slides.
		$testimonial = $this->normalize(
			[
				'sliderItems' => [
					[
						'id'                => 'item-1' . $xss,
						'testimonialTitle'  => 'Great <em>work</em>' . $xss,
						'testimonialText'   => '<strong>Solid</strong>' . $xss . '<a href="' . $js . '" onclick="alert(1)">link</a>',
						'authorName'        => 'Jane <img src="x" onerror="alert(1)">',
						'authorDesignation' => 'CEO &amp; Founder',
						'reviewDate'        => 'March 2026',
						'authorImage'       => [
							'url' => $js,
							'id'  => 5,
							'alt' => 'Jane' . $xss,
						],
						'ratingNumber'      => 4.5,
					],
				],
			],
			'gslider-blocks/testimonial'
		);
		$item        = $testimonial['attrs']['sliderItems'][0];
		$slide       = $testimonial['slides'][0];
		$this->assert_true( '' === $item['authorImage']['url'] && '' === $slide['authorImageUrl'], 'testimonial: a javascript: author image URL is removed from attrs and slides' );
		$this->assert_true( false !== strpos( $item['testimonialText'], '<strong>Solid</strong>' ) && 'Great <em>work</em>' === $item['testimonialTitle'], 'testimonial: rich text in attrs keeps its formatting' );
		$this->assert_true(
			$slide['testimonialText'] === $item['testimonialText'] && $slide['testimonialTitle'] === $item['testimonialTitle']
			&& $slide['authorName'] === $item['authorName'] && $slide['authorImageAlt'] === $item['authorImage']['alt'],
			'testimonial: attrs and slides hold the same sanitized values'
		);
		$this->assert_true( 'item-1' === $item['id'] && 'item-1' === $slide['id'], 'testimonial: a slide id carrying markup is sanitized in attrs and slides' );
		$this->assert_true( 'CEO &amp; Founder' === $item['authorDesignation'] && 'March 2026' === $item['reviewDate'] && 4.5 === $item['ratingNumber'] && 5 === $item['authorImage']['id'], 'testimonial: ordinary values come back unchanged' );
		$this->assert_true( ! $this->has_scripting( $testimonial['attrs'] ) && ! $this->has_scripting( $testimonial['slides'] ), 'testimonial: no scripting is left in attrs or slides' );

		// Base: button links and rich text.
		$base      = $this->normalize(
			[
				'sliderItems' => [
					[
						'id'                       => 'item-1',
						'subTitle'                 => 'Sub',
						'title'                    => 'Title' . $xss,
						'description'              => 'Desc <mark class="has-inline-color">mark</mark>',
						'primaryButtonText'        => 'Go',
						'primaryButtonLink'        => $js,
						'primaryButtonTargetLink'  => false,
						'secondaryButtonSwitcher'  => true,
						'secondaryButtonText'      => 'More',
						'secondaryButtonLink'      => 'vbscript:msgbox(1)',
						'normalItemClassicColor'   => '#EDEDED',
						'normalBackgroundImageUrl' => [
							'Desktop' => $js,
							'Tablet'  => '',
							'Mobile'  => '',
						],
					],
					[
						'id'                => 'item-2',
						'title'             => 'Second',
						'primaryButtonLink' => 'https://example.com/pricing',
					],
				],
			],
			'gslider-blocks/base'
		);
		$base_item = $base['attrs']['sliderItems'][0];
		$this->assert_true( '' === $base_item['primaryButtonLink'] && '' === $base_item['secondaryButtonLink'] && '' === $base['slides'][0]['primaryButtonLink'], 'base: javascript: and vbscript: button links are removed from attrs and slides' );
		$this->assert_true( '' === $base_item['normalBackgroundImageUrl']['Desktop'], 'base: a javascript: slide background URL is removed from attrs' );
		$this->assert_true( 'Title' === $base_item['title'] && $base['slides'][0]['title'] === $base_item['title'] && $base['slides'][0]['description'] === $base_item['description'], 'base: attrs and slides hold the same sanitized rich text' );
		$this->assert_true(
			'Desc <mark class="has-inline-color">mark</mark>' === $base_item['description'] && '#EDEDED' === $base_item['normalItemClassicColor']
			&& false === $base_item['primaryButtonTargetLink'] && true === $base_item['secondaryButtonSwitcher']
			&& 'https://example.com/pricing' === $base['attrs']['sliderItems'][1]['primaryButtonLink'],
			'base: ordinary values come back unchanged'
		);
		$this->assert_true( ! $this->has_scripting( $base['attrs'] ) && ! $this->has_scripting( $base['slides'] ), 'base: no scripting is left in attrs or slides' );

		// Post Carousel: links, inline SVG icons, custom CSS and the meta_query operator.
		$custom_css = ".a > .b {\n  width: 50%;\n  background: url(\"https://example.com/a%20b.png\");\n}";
		$carousel   = $this->normalize(
			[
				'readMoreButtonLink'           => $js,
				'fallbackThumbnailUrl'         => $js,
				'readMoreButtonIconHtml'       => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" onload="alert(1)">' . $xss . '<path d="M0 0h10v10z"></path></svg>',
				'navigationArrowsIconLeftHtml' => '<img src="x" onerror="alert(1)">',
				'readMoreButtonText'           => 'Read more' . $xss,
				'metaCompare'                  => '<=',
				'globalCustomCSS'              => $custom_css . "\n@import url(https://evil.example/a.css);</style>" . $xss,
				'postTitleLimitSuffix'         => '...',
			],
			'gslider-blocks/post-carousel'
		);
		$this->assert_true( '' === $carousel['attrs']['readMoreButtonLink'] && '' === $carousel['attrs']['fallbackThumbnailUrl'], 'post-carousel: javascript: URLs are removed from attrs' );
		$this->assert_true(
			false !== strpos( $carousel['attrs']['readMoreButtonIconHtml'], 'M0 0h10v10z' ) && 0 === strpos( $carousel['attrs']['readMoreButtonIconHtml'], '<svg' )
			&& '' === $carousel['attrs']['navigationArrowsIconLeftHtml'],
			'post-carousel: an inline SVG icon keeps its shapes and markup that is not SVG is dropped'
		);
		$this->assert_true( $custom_css === $carousel['attrs']['globalCustomCSS'], 'post-carousel: custom CSS keeps its line breaks and percent-encoding and loses @import and tags' );
		$this->assert_true( '<=' === $carousel['attrs']['metaCompare'] && '...' === $carousel['attrs']['postTitleLimitSuffix'] && 'Read more' === $carousel['attrs']['readMoreButtonText'], 'post-carousel: a comparison operator and ordinary text come back unchanged' );
		$this->assert_true( ! $this->has_scripting( $carousel['attrs'] ), 'post-carousel: no scripting is left in attrs' );

		// Flexi Content: its own attrs and the attrs of every block in slides[].innerBlocks.
		$saved_html = '<p class="lead">Saved <strong>markup</strong></p>';
		$flexi      = BlockParser::normalize_block(
			[
				'blockName'   => 'gslider-blocks/flexi-content',
				'attrs'       => [
					'blockId' => 'gslider-flexi-content-99998888',
					'href'    => $js,
				],
				'innerBlocks' => [
					[
						'blockName'   => 'gslider-blocks/flexi-content-item',
						'attrs'       => [ 'blockId' => 'gslider-flexi-content-item-11112222' ],
						'innerBlocks' => [
							[
								'blockName'    => 'core/paragraph',
								'attrs'        => [
									'className' => 'lead',
									'style'     => [ 'color' => [ 'gradient' => $gradient ] ],
									'note'      => $xss,
								],
								'innerBlocks'  => [],
								'innerHTML'    => $saved_html,
								'innerContent' => [ $saved_html ],
							],
							[
								'blockName'   => 'gslider-blocks/image-slider',
								'attrs'       => [
									'blockId'    => 'gslider-image-slider-ffff6666',
									'blockStyle' => 'body{display:none}' . $xss,
									'images'     => [
										[
											'id'   => 1,
											'url'  => 'https://example.com/nested.jpg',
											'link' => $js,
										],
									],
								],
								'innerBlocks' => [
									[
										'blockName'   => 'core/embed',
										'attrs'       => [
											'url'        => $js,
											'responsive' => true,
										],
										'innerBlocks' => [],
									],
								],
							],
						],
					],
				],
			]
		);
		$tree       = $flexi['slides'][0]['innerBlocks'];
		$this->assert_true( '' === $flexi['attrs']['href'], 'flexi-content: a javascript: URL is removed from attrs' );
		$this->assert_true( '' === $tree[1]['attrs']['images'][0]['link'] && 'https://example.com/nested.jpg' === $tree[1]['attrs']['images'][0]['url'], 'flexi-content: a javascript: link is removed from a nested block in slides[].innerBlocks' );
		$this->assert_true( '' === $tree[1]['attrs']['blockStyle'], 'flexi-content: unscoped blockStyle of a nested block is dropped' );
		$this->assert_true( '' === $tree[1]['innerBlocks'][0]['attrs']['url'] && true === $tree[1]['innerBlocks'][0]['attrs']['responsive'], 'flexi-content: attrs are sanitized at every depth of the tree' );
		$this->assert_true( '' === $tree[0]['attrs']['note'] && 'lead' === $tree[0]['attrs']['className'] && $gradient === $tree[0]['attrs']['style']['color']['gradient'], 'flexi-content: core block attrs keep ordinary values and lose markup' );
		$this->assert_true( $saved_html === $tree[0]['innerHTML'] && [ $saved_html ] === $tree[0]['innerContent'] && 'core/paragraph' === $tree[0]['blockName'], 'flexi-content: saved block markup in the tree is left as stored' );
		$this->assert_true( ! $this->has_scripting( $flexi['attrs'] ) && ! $this->has_scripting( $tree ), 'flexi-content: no scripting is left in attrs or slides[].innerBlocks' );

		// Defaults: sanitizing must not change a single default value or the Swiper config built from them.
		$block_names = [ 'base', 'testimonial', 'image-slider', 'logo-carousel', 'flexi-content', 'post-carousel' ];
		foreach ( $block_names as $slug ) {
			$name     = 'gslider-blocks/' . $slug;
			$defaults = BlockParser::attribute_defaults( $name );
			$this->assert_true( ! empty( $defaults ) && $defaults === BlockParser::sanitize_attrs( $defaults ), $slug . ': every default attribute comes back unchanged' );
			$this->assert_true( BlockParser::extract_swiper_config( $defaults, $name ) === $this->normalize( [], $name )['swiperConfig'], $slug . ': default swiperConfig is unchanged' );
		}

		// parse_post_blocks(), the path both REST endpoints use.
		$GLOBALS['gslider_test_bp_parsed_blocks'] = [
			[
				'blockName'   => 'core/group',
				'attrs'       => [],
				'innerBlocks' => [
					[
						'blockName'   => 'gslider-blocks/image-slider',
						'attrs'       => [
							'images' => [
								[
									'id'   => 1,
									'url'  => 'https://example.com/a.jpg',
									'link' => $js,
								],
							],
						],
						'innerBlocks' => [],
					],
				],
			],
		];
		$parsed                                   = BlockParser::parse_post_blocks( '<!-- wp:group -->' );
		unset( $GLOBALS['gslider_test_bp_parsed_blocks'] );
		$this->assert_true( 1 === count( $parsed ) && '' === $parsed[0]['attrs']['images'][0]['link'] && 'https://example.com/a.jpg' === $parsed[0]['attrs']['images'][0]['url'], 'parse_post_blocks() returns sanitized attrs for a nested slider' );
	}

	/**
	 * Checks whether a REST value still carries scripting.
	 *
	 * @param mixed $value Value from a normalized block.
	 * @return bool True when a script URL, a script element or an event handler is present.
	 */
	private function has_scripting( $value ): bool {
		return 1 === preg_match( '/javascript:|vbscript:|data:text|<script|onclick|onerror|onload|@import/i', (string) json_encode( $value ) );
	}

	/**
	 * Creates a mock WP_Post for parsing tests.
	 *
	 * @param int    $id       Post ID.
	 * @param string $status   Post status.
	 * @param string $type     Post type.
	 * @param string $password Post password.
	 * @param string $content  Post content.
	 * @return WP_Post
	 */
	private function create_mock_post( int $id, string $status, string $type, string $password = '', string $content = '' ): WP_Post {
		$post                = new WP_Post();
		$post->ID            = $id;
		$post->post_status   = $status;
		$post->post_type     = $type;
		$post->post_password = $password;
		$post->post_title    = 'Slider post ' . $id;
		$post->post_content  = $content;
		return $post;
	}
}

// Standalone execution entrypoint
( new BlockParserTest() )->run_all_tests();
