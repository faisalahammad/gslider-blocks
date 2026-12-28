<?php
/**
 * Unit tests for GSlider\Blocks\NewsTicker\NewsTickerRenderer.
 *
 * Verifies that:
 * 1. No matching post renders nothing; each post renders one headline linking to it, with its date unless the date is off.
 * 2. The label shows "Breaking News" by default, a custom text escaped, or no label when it is off, and it names the ticker region.
 * 3. The Swiper settings default to sliding with autoplay, pause on hover and loop; fade adds cross-fade; delays and speeds are clamped; an unknown effect slides.
 * 4. One headline does not move: no autoplay, no loop and no buttons.
 * 5. The previous / next and play/pause buttons follow their settings; play/pause needs autoplay.
 * 6. The wrapper carries the block ID, effect class, sanitized custom classes and ID.
 * 7. The marquee runs at a clamped speed with play/pause and no previous / next; the vertical style slides up; an unknown style steps.
 * 8. The typewriter types into a span hidden from assistive technology while the full title names the link, at a clamped speed and delay.
 * 9. With related posts on, the query asks for posts that share a category, a tag or either with the current post, and leaves that post out; the default settings change no query.
 *
 * @package GSlider\Tests\Blocks
 */

if ( ! function_exists( 'get_the_title' ) ) {
	/**
	 * Stub for WordPress get_the_title() that also finds seeded posts by ID.
	 *
	 * @param int|WP_Post $post Post ID or object.
	 * @return string Title.
	 */
	function get_the_title( $post = 0 ) {
		if ( is_object( $post ) ) {
			return (string) $post->post_title;
		}
		foreach ( $GLOBALS['gslider_test_ticker_posts'] ?? array() as $candidate ) {
			if ( (int) $candidate->ID === (int) $post ) {
				return (string) $candidate->post_title;
			}
		}
		return '';
	}
}

if ( ! function_exists( 'esc_html' ) ) {
	/**
	 * Escaping stub for WordPress esc_html().
	 *
	 * @param string $text Text.
	 * @return string Escaped text.
	 */
	function esc_html( $text ) {
		return htmlspecialchars( (string) $text, ENT_QUOTES, 'UTF-8' );
	}
}

if ( ! function_exists( 'esc_attr' ) ) {
	/**
	 * Escaping stub for WordPress esc_attr().
	 *
	 * @param string $text Text.
	 * @return string Escaped text.
	 */
	function esc_attr( $text ) {
		return htmlspecialchars( (string) $text, ENT_QUOTES, 'UTF-8' );
	}
}

require_once dirname( __DIR__, 2 ) . '/bootstrap.php';

$GLOBALS['gslider_test_ticker_posts']      = array();
$GLOBALS['gslider_test_last_query_args']   = null;
$GLOBALS['gslider_test_current_page_id']   = 0;
$GLOBALS['gslider_test_related_cats']      = array();
$GLOBALS['gslider_test_related_tags']      = array();

if ( ! function_exists( 'post_type_exists' ) ) {
	/**
	 * Stub for WordPress post_type_exists().
	 *
	 * @param string $post_type Post type slug.
	 * @return bool
	 */
	function post_type_exists( $post_type ) {
		return in_array( $post_type, array( 'post', 'page' ), true );
	}
}

if ( ! function_exists( 'is_post_type_viewable' ) ) {
	/**
	 * Stub for WordPress is_post_type_viewable().
	 *
	 * @param string $post_type Post type slug.
	 * @return bool
	 */
	function is_post_type_viewable( $post_type ) {
		return in_array( $post_type, array( 'post', 'page' ), true );
	}
}

if ( ! function_exists( 'get_the_ID' ) ) {
	/**
	 * Stub for WordPress get_the_ID().
	 *
	 * @return int Current post ID.
	 */
	function get_the_ID() {
		return (int) $GLOBALS['gslider_test_current_page_id'];
	}
}

if ( ! function_exists( 'get_post_type' ) ) {
	/**
	 * Stub for WordPress get_post_type().
	 *
	 * @param mixed $post Post ID or object.
	 * @return string Post type slug.
	 */
	function get_post_type( $post = null ) {
		unset( $post );
		return 'post';
	}
}

if ( ! function_exists( 'wp_get_post_categories' ) ) {
	/**
	 * Stub for WordPress wp_get_post_categories().
	 *
	 * @param int   $post_id Post ID.
	 * @param array $args    Query arguments.
	 * @return int[] Category IDs.
	 */
	function wp_get_post_categories( $post_id = 0, $args = array() ) {
		unset( $args );
		return $GLOBALS['gslider_test_related_cats'][ $post_id ] ?? array();
	}
}

if ( ! function_exists( 'wp_get_post_terms' ) ) {
	/**
	 * Stub for WordPress wp_get_post_terms().
	 *
	 * @param int    $post_id  Post ID.
	 * @param string $taxonomy Taxonomy slug.
	 * @param array  $args     Query arguments.
	 * @return int[] Tag IDs.
	 */
	function wp_get_post_terms( $post_id = 0, $taxonomy = 'post_tag', $args = array() ) {
		unset( $taxonomy, $args );
		return $GLOBALS['gslider_test_related_tags'][ $post_id ] ?? array();
	}
}

if ( ! function_exists( 'get_permalink' ) ) {
	/**
	 * Stub for WordPress get_permalink().
	 *
	 * @param int $post Post ID.
	 * @return string Permalink.
	 */
	function get_permalink( $post = 0 ) {
		return 'https://example.org/post-' . (int) $post . '/';
	}
}

if ( ! function_exists( 'get_the_date' ) ) {
	/**
	 * Stub for WordPress get_the_date().
	 *
	 * @param string $format Date format.
	 * @param int    $post   Post ID.
	 * @return string Date.
	 */
	function get_the_date( $format = '', $post = null ) {
		unset( $post );
		return 'c' === $format ? '2026-12-10T08:00:00+00:00' : 'December 10, 2026';
	}
}

if ( ! function_exists( 'get_block_wrapper_attributes' ) ) {
	/**
	 * Stub for WordPress get_block_wrapper_attributes().
	 *
	 * @param array $extra_attributes Wrapper attributes.
	 * @return string Attribute string.
	 */
	function get_block_wrapper_attributes( $extra_attributes = array() ) {
		$attrs = array();
		foreach ( $extra_attributes as $key => $value ) {
			$attrs[] = $key . '="' . esc_attr( (string) $value ) . '"';
		}
		return implode( ' ', $attrs );
	}
}

if ( ! function_exists( 'wp_json_encode' ) ) {
	/**
	 * Stub for WordPress wp_json_encode().
	 *
	 * @param mixed $data Data to encode.
	 * @return string|false JSON.
	 */
	function wp_json_encode( $data ) {
		return json_encode( $data );
	}
}

if ( ! function_exists( 'sanitize_html_class' ) ) {
	/**
	 * Stub for WordPress sanitize_html_class().
	 *
	 * @param string $classname Class name.
	 * @return string Sanitized class name.
	 */
	function sanitize_html_class( $classname ) {
		return (string) preg_replace( '/[^A-Za-z0-9_-]/', '', preg_replace( '|%[a-fA-F0-9][a-fA-F0-9]|', '', (string) $classname ) );
	}
}

if ( ! class_exists( 'WP_Query' ) ) {
	/**
	 * Minimal WP_Query stub returning the seeded posts.
	 */
	class WP_Query {

		/**
		 * Queried posts.
		 *
		 * @var WP_Post[]
		 */
		public $posts = array();

		/**
		 * Records the arguments and returns the seeded posts.
		 *
		 * @param array $args Query arguments.
		 */
		public function __construct( $args = array() ) {
			$GLOBALS['gslider_test_last_query_args'] = $args;
			$limit                                   = isset( $args['posts_per_page'] ) ? (int) $args['posts_per_page'] : 6;
			$this->posts                             = array_slice( $GLOBALS['gslider_test_ticker_posts'], 0, $limit );
		}
	}
}

set_error_handler(
	static function ( $severity, $message, $file, $line ) {
		if ( ! ( error_reporting() & $severity ) ) {
			return false;
		}
		fwrite( STDERR, "FAIL: PHP warning {$message} in {$file}:{$line}\n" );
		exit( 1 );
	}
);

require_once ABSPATH . 'includes/Utils/Helper.php';
require_once ABSPATH . 'includes/Query/PostQueryBuilder.php';
require_once ABSPATH . 'includes/Carousel/AttributeSanitizer.php';
require_once ABSPATH . 'includes/Carousel/WrapperBuilder.php';
require_once ABSPATH . 'includes/Blocks/NewsTicker/NewsTickerRenderer.php';

use GSlider\Blocks\NewsTicker\NewsTickerRenderer;

/**
 * Test class for GSlider\Blocks\NewsTicker\NewsTickerRenderer.
 *
 * @package GSlider\Tests\Blocks
 */
class NewsTickerRendererTest {

	/**
	 * Helper assertion for strict boolean conditions.
	 *
	 * @param bool   $condition Evaluated condition.
	 * @param string $message   Assertion message.
	 * @return void
	 */
	public function assert_true( bool $condition, string $message ): void {
		if ( true !== $condition ) {
			fwrite( STDERR, "FAIL: {$message}\n" );
			exit( 1 );
		}
		fwrite( STDOUT, "OK: {$message}\n" );
	}

	/**
	 * Helper assertion for strict identical comparisons.
	 *
	 * @param mixed  $expected Expected value.
	 * @param mixed  $actual   Actual value.
	 * @param string $message  Assertion message.
	 * @return void
	 */
	public function assert_same( $expected, $actual, string $message ): void {
		if ( $expected !== $actual ) {
			fwrite( STDERR, "FAIL: {$message} (Expected: " . var_export( $expected, true ) . ', Got: ' . var_export( $actual, true ) . ")\n" );
			exit( 1 );
		}
		fwrite( STDOUT, "OK: {$message}\n" );
	}

	/**
	 * Seeds the posts the query returns.
	 *
	 * @param string[] $titles Post titles.
	 * @return void
	 */
	private function seed( array $titles ): void {
		$posts = array();
		foreach ( array_values( $titles ) as $index => $title ) {
			$post             = new WP_Post();
			$post->ID         = 900 + $index;
			$post->post_title = $title;
			$posts[]          = $post;
		}
		$GLOBALS['gslider_test_ticker_posts'] = $posts;
		$GLOBALS['gslider_test_render_posts'] = $posts;
	}

	/**
	 * Reads the Swiper settings printed on the wrapper.
	 *
	 * @param string $html Rendered HTML.
	 * @return array Settings.
	 */
	private function settings_of( string $html ): array {
		preg_match( '/data-ticker-settings="([^"]+)"/', $html, $match );
		return (array) json_decode( html_entity_decode( $match[1] ?? '', ENT_QUOTES, 'UTF-8' ), true );
	}

	/**
	 * Runs every test.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		$this->test_headlines_and_empty_query();
		$this->test_label();
		$this->test_settings();
		$this->test_single_headline();
		$this->test_controls();
		$this->test_wrapper();
		$this->test_styles();
		$this->test_typewriter();
		$this->test_related_posts();

		echo "\nAll NewsTickerRenderer unit tests passed successfully!\n";
	}

	/**
	 * Each post is one linked headline with its date; no post renders nothing.
	 *
	 * @return void
	 */
	public function test_headlines_and_empty_query(): void {
		$this->seed( array() );
		$this->assert_same( '', NewsTickerRenderer::render( array( 'blockId' => 'gslider-news-ticker-empty' ) ), 'No matching post renders nothing' );

		$this->seed( array( 'First <em>story</em>', 'Second & third', 'Third' ) );
		$html = NewsTickerRenderer::render( array( 'blockId' => 'gslider-news-ticker-aaaa1111' ) );
		$this->assert_same( 3, substr_count( $html, 'class="swiper-slide gslider-news-ticker-item"' ), 'Each post is one headline' );
		$this->assert_true( false !== strpos( $html, '<a class="gslider-news-ticker-link" href="https://example.org/post-900/" title="First story">First story</a>' ), 'A headline links to its post, drops markup from the title and repeats the title as a tooltip' );
		$this->assert_true( false !== strpos( $html, 'Second &amp; third' ), 'A headline is escaped' );
		$this->assert_same( 3, substr_count( $html, '<time class="gslider-news-ticker-date" datetime="2026-12-10T08:00:00+00:00">December 10, 2026</time>' ), 'Each headline shows its date with a machine-readable datetime' );
		$this->assert_same( 6, $GLOBALS['gslider_test_last_query_args']['posts_per_page'] ?? null, 'The shared query runs with the default count' );
		$this->assert_same( 'publish', $GLOBALS['gslider_test_last_query_args']['post_status'] ?? null, 'Only published posts are queried' );

		$html = NewsTickerRenderer::render( array( 'showDate' => false ) );
		$this->assert_true( false === strpos( $html, 'gslider-news-ticker-date' ), 'The date can be turned off' );

		NewsTickerRenderer::render( array( 'postsPerPage' => array( 'Desktop' => 999 ) ) );
		$this->assert_same( 30, $GLOBALS['gslider_test_last_query_args']['posts_per_page'] ?? null, 'The count is capped like the Post Carousel' );
	}

	/**
	 * The label and the name of the ticker region.
	 *
	 * @return void
	 */
	public function test_label(): void {
		$this->seed( array( 'One', 'Two' ) );

		$html = NewsTickerRenderer::render( array() );
		$this->assert_true( false !== strpos( $html, '<div class="gslider-news-ticker-label"><span class="gslider-news-ticker-label-text">Breaking News</span></div>' ), 'The default label is Breaking News' );
		$this->assert_true( false !== strpos( $html, 'class="gslider-news-ticker-track swiper" role="region" aria-label="Breaking News"' ), 'The label names the ticker region' );

		$html = NewsTickerRenderer::render( array( 'labelText' => '<script>alert(1)</script>Live "now"' ) );
		$this->assert_true( false === strpos( $html, '<script' ), 'Markup in the label is removed' );
		$this->assert_true( false !== strpos( $html, '<span class="gslider-news-ticker-label-text">Live &quot;now&quot;</span>' ), 'A custom label is escaped' );
		$this->assert_true( false !== strpos( $html, 'aria-label="Live &quot;now&quot;"' ), 'A custom label names the region' );

		$this->assert_same( 'Breaking News', NewsTickerRenderer::label_text( array( 'labelText' => '   ' ) ), 'A blank label falls back to Breaking News' );

		$html = NewsTickerRenderer::render( array( 'showLabel' => false ) );
		$this->assert_true( false === strpos( $html, 'gslider-news-ticker-label' ), 'The label can be turned off' );
		$this->assert_true( false !== strpos( $html, 'aria-label="Breaking News"' ), 'Without a visible label the region keeps its name' );
	}

	/**
	 * The Swiper settings.
	 *
	 * @return void
	 */
	public function test_settings(): void {
		$this->seed( array( 'One', 'Two', 'Three' ) );

		$settings = $this->settings_of( NewsTickerRenderer::render( array() ) );
		$this->assert_same( 'slide', $settings['effect'] ?? null, 'The ticker slides by default' );
		$this->assert_same( 1, $settings['slidesPerView'] ?? null, 'One headline shows at a time' );
		$this->assert_same( true, $settings['loop'] ?? null, 'Several headlines loop' );
		$this->assert_same( 4000, $settings['autoplay']['delay'] ?? null, 'Autoplay is on with a four-second delay' );
		$this->assert_same( true, $settings['autoplay']['pauseOnMouseEnter'] ?? null, 'Autoplay pauses on hover by default' );
		$this->assert_same( false, $settings['autoplay']['disableOnInteraction'] ?? null, 'Using the buttons does not stop autoplay' );
		$this->assert_same( 600, $settings['speed'] ?? null, 'The default speed is 600ms' );
		$this->assert_true( ! isset( $settings['fadeEffect'] ), 'Sliding needs no fade settings' );
		$this->assert_same( array( 0, 768, 1025 ), array_keys( $settings['breakpoints'] ?? array() ), 'Mobile, tablet and desktop breakpoints' );

		$settings = $this->settings_of(
			NewsTickerRenderer::render(
				array(
					'tickerEffect'   => 'fade',
					'autoplayDelay'  => array( 'Desktop' => 50, 'Tablet' => 99999, 'Mobile' => 'abc' ),
					'speed'          => array( 'Desktop' => -5, 'Tablet' => 300, 'Mobile' => 9000 ),
					'pauseOnHover'   => false,
					'allowTouchMove' => false,
				)
			)
		);
		$this->assert_same( 'fade', $settings['effect'] ?? null, 'The ticker can fade' );
		$this->assert_same( array( 'crossFade' => true ), $settings['fadeEffect'] ?? null, 'Fading cross-fades' );
		$this->assert_same( 1000, $settings['breakpoints'][1025]['autoplay']['delay'] ?? null, 'A delay under one second is raised to one second' );
		$this->assert_same( 30000, $settings['breakpoints'][768]['autoplay']['delay'] ?? null, 'A delay over thirty seconds is lowered' );
		$this->assert_same( 4000, $settings['breakpoints'][0]['autoplay']['delay'] ?? null, 'An invalid delay falls back to four seconds' );
		$this->assert_same( 0, $settings['breakpoints'][1025]['speed'] ?? null, 'A negative speed becomes 0' );
		$this->assert_same( 5000, $settings['breakpoints'][0]['speed'] ?? null, 'A speed over five seconds is lowered' );
		$this->assert_same( false, $settings['autoplay']['pauseOnMouseEnter'] ?? null, 'Pause on hover can be turned off' );
		$this->assert_same( false, $settings['allowTouchMove'] ?? null, 'Touch swiping can be turned off' );

		$this->assert_same( 'slide', NewsTickerRenderer::resolve_effect( array( 'tickerEffect' => 'cube' ) ), 'An unknown effect slides' );

		$settings = $this->settings_of( NewsTickerRenderer::render( array( 'autoplay' => false ) ) );
		$this->assert_same( false, $settings['autoplay'] ?? null, 'Autoplay can be turned off' );
		$this->assert_same( false, $settings['breakpoints'][1025]['autoplay'] ?? null, 'No breakpoint autoplays when autoplay is off' );
	}

	/**
	 * One headline does not move.
	 *
	 * @return void
	 */
	public function test_single_headline(): void {
		$this->seed( array( 'Only one' ) );
		$html     = NewsTickerRenderer::render( array() );
		$settings = $this->settings_of( $html );
		$this->assert_same( false, $settings['autoplay'] ?? null, 'One headline does not autoplay' );
		$this->assert_same( false, $settings['loop'] ?? null, 'One headline does not loop' );
		$this->assert_true( false === strpos( $html, 'gslider-news-ticker-controls' ), 'One headline has no buttons' );
	}

	/**
	 * The buttons follow their settings.
	 *
	 * @return void
	 */
	public function test_controls(): void {
		$this->seed( array( 'One', 'Two' ) );

		$html = NewsTickerRenderer::render( array() );
		$this->assert_true( false !== strpos( $html, 'class="gslider-news-ticker-button gslider-news-ticker-prev" aria-label="Previous headline"' ), 'A previous button by default' );
		$this->assert_true( false !== strpos( $html, 'class="gslider-news-ticker-button gslider-news-ticker-next" aria-label="Next headline"' ), 'A next button by default' );
		$this->assert_true( false !== strpos( $html, 'class="gslider-news-ticker-button gslider-news-ticker-toggle" aria-label="Pause ticker" data-label-pause="Pause ticker" data-label-play="Play ticker"' ), 'A play/pause button by default, labelled Pause ticker' );
		$this->assert_true( strpos( $html, 'gslider-news-ticker-prev' ) < strpos( $html, 'gslider-news-ticker-toggle' ) && strpos( $html, 'gslider-news-ticker-toggle' ) < strpos( $html, 'gslider-news-ticker-next' ), 'The buttons read previous, play/pause, next' );

		$html = NewsTickerRenderer::render( array( 'showNavigation' => false ) );
		$this->assert_true( false === strpos( $html, 'gslider-news-ticker-prev' ) && false !== strpos( $html, 'gslider-news-ticker-toggle' ), 'Without previous and next the play/pause button stays' );

		$html = NewsTickerRenderer::render( array( 'autoplay' => false ) );
		$this->assert_true( false === strpos( $html, 'gslider-news-ticker-toggle' ) && false !== strpos( $html, 'gslider-news-ticker-next' ), 'Without autoplay there is nothing to pause' );

		$html = NewsTickerRenderer::render( array( 'showNavigation' => false, 'showPlayPause' => false ) );
		$this->assert_true( false === strpos( $html, 'gslider-news-ticker-controls' ), 'With every button off there is no button row' );
	}

	/**
	 * The step, marquee and vertical styles.
	 *
	 * @return void
	 */
	public function test_styles(): void {
		$this->seed( array( 'One', 'Two', 'Three' ) );

		$html = NewsTickerRenderer::render( array() );
		$this->assert_true( false !== strpos( $html, 'is-style-step' ), 'The ticker steps by default' );
		$this->assert_same( 'step', NewsTickerRenderer::resolve_style( array( 'tickerStyle' => 'typewriter-x' ) ), 'An unknown style steps' );

		$html     = NewsTickerRenderer::render(
			array(
				'tickerStyle'  => 'marquee',
				'autoplay'     => false,
				'marqueeSpeed' => array( 'Desktop' => 5, 'Tablet' => 120, 'Mobile' => 999 ),
				'pauseOnHover' => false,
			)
		);
		$settings = $this->settings_of( $html );
		$this->assert_true( false !== strpos( $html, 'is-style-marquee' ), 'The marquee has its style class' );
		$this->assert_same(
			array(
				'marqueeSpeed' => array(
					'Desktop' => 10,
					'Tablet'  => 120,
					'Mobile'  => 400,
				),
				'pauseOnHover' => false,
			),
			$settings,
			'The marquee settings are its clamped speed and the hover pause'
		);
		$this->assert_true( false !== strpos( $html, 'gslider-news-ticker-toggle' ), 'The marquee always moves, so it has a play/pause button even with autoplay off' );
		$this->assert_true( false === strpos( $html, 'gslider-news-ticker-prev' ) && false === strpos( $html, 'gslider-news-ticker-next' ), 'The marquee has no previous or next button' );
		$this->assert_same( array( 'Desktop' => 60, 'Tablet' => 60, 'Mobile' => 60 ), $this->settings_of( NewsTickerRenderer::render( array( 'tickerStyle' => 'marquee' ) ) )['marqueeSpeed'] ?? null, 'The marquee runs at 60 pixels per second by default' );

		$settings = $this->settings_of(
			NewsTickerRenderer::render(
				array(
					'tickerStyle'  => 'vertical',
					'tickerEffect' => 'fade',
				)
			)
		);
		$this->assert_same( 'vertical', $settings['direction'] ?? null, 'The vertical style slides up' );
		$this->assert_same( 'slide', $settings['effect'] ?? null, 'The vertical style slides even when fade is chosen' );
		$this->assert_true( ! isset( $settings['fadeEffect'] ), 'The vertical style has no fade settings' );
		$this->assert_true( ! isset( $this->settings_of( NewsTickerRenderer::render( array() ) )['direction'] ), 'The step style sets no direction' );
	}

	/**
	 * The typewriter style.
	 *
	 * @return void
	 */
	public function test_typewriter(): void {
		$this->seed( array( 'Fast & "live"', 'Two' ) );

		$html     = NewsTickerRenderer::render(
			array(
				'tickerStyle'   => 'typewriter',
				'autoplay'      => false,
				'typeSpeed'     => array( 'Desktop' => 1, 'Tablet' => 80, 'Mobile' => 999 ),
				'autoplayDelay' => array( 'Desktop' => 6000 ),
			)
		);
		$settings = $this->settings_of( $html );
		$this->assert_true( false !== strpos( $html, 'is-style-typewriter' ), 'The typewriter has its style class' );
		$this->assert_true( false !== strpos( $html, '<a class="gslider-news-ticker-link" href="https://example.org/post-900/" title="Fast &amp; &quot;live&quot;"><span class="gslider-news-ticker-typed" aria-hidden="true"></span><span class="gslider-news-ticker-full">Fast &amp; &quot;live&quot;</span></a>' ), 'The letters are typed into a hidden span while the escaped full title names the link' );
		$this->assert_same( array( 'Desktop' => 10, 'Tablet' => 80, 'Mobile' => 300 ), $settings['typeSpeed'] ?? null, 'The typing speed is clamped to 10-300 ms a letter' );
		$this->assert_same( array( 'Desktop' => 6000, 'Tablet' => 4000, 'Mobile' => 4000 ), $settings['delay'] ?? null, 'A typed headline is held for the delay' );
		$this->assert_same( true, $settings['pauseOnHover'] ?? null, 'Hovering pauses the typewriter by default' );
		$this->assert_true( false !== strpos( $html, 'gslider-news-ticker-toggle' ), 'The typewriter always types, so it has a play/pause button even with autoplay off' );
		$this->assert_true( false !== strpos( $html, 'gslider-news-ticker-prev' ) && false !== strpos( $html, 'gslider-news-ticker-next' ), 'The typewriter keeps previous and next' );

		$html = NewsTickerRenderer::render( array() );
		$this->assert_true( false === strpos( $html, 'gslider-news-ticker-typed' ), 'Other styles print the title directly' );
	}

	/**
	 * Related posts share a category or a tag with the post that holds the ticker.
	 *
	 * @return void
	 */
	public function test_related_posts(): void {
		$this->seed( array( 'One', 'Two' ) );
		$GLOBALS['gslider_test_current_page_id'] = 500;
		$GLOBALS['gslider_test_related_cats']    = array( 500 => array( 10, 20 ) );
		$GLOBALS['gslider_test_related_tags']    = array( 500 => array( 30 ) );

		$query_for  = static function ( array $attributes ): array {
			$GLOBALS['gslider_test_last_query_args'] = null;
			NewsTickerRenderer::render( $attributes );
			return (array) $GLOBALS['gslider_test_last_query_args'];
		};
		$categories = array(
			'taxonomy' => 'category',
			'field'    => 'term_id',
			'terms'    => array( 10, 20 ),
			'operator' => 'IN',
		);
		$tags       = array(
			'taxonomy' => 'post_tag',
			'field'    => 'term_id',
			'terms'    => array( 30 ),
			'operator' => 'IN',
		);

		$query = $query_for( array( 'useRelatedPostsQuery' => true ) );
		$this->assert_same( array( $categories ), $query['tax_query'] ?? null, 'Related posts share a category by default, the value that is not saved' );
		$this->assert_same( array( 500 ), $query['post__not_in'] ?? null, 'The current post is not its own related post' );

		$query = $query_for(
			array(
				'useRelatedPostsQuery' => true,
				'relatedPostsTaxonomy' => 'post_tag',
			)
		);
		$this->assert_same( array( $tags ), $query['tax_query'] ?? null, 'Related posts can share a tag' );

		$query = $query_for(
			array(
				'useRelatedPostsQuery' => true,
				'relatedPostsTaxonomy' => 'both',
			)
		);
		$this->assert_same( array( $categories, $tags, 'relation' => 'OR' ), $query['tax_query'] ?? null, 'Related posts can share a category or a tag' );

		$defaults = require ABSPATH . 'includes/RestApi/defaults/news-ticker.php';
		$this->assert_same( false, $defaults['useRelatedPostsQuery'] ?? null, 'Related posts are off by default' );
		$this->assert_same( 'category', $defaults['relatedPostsTaxonomy'] ?? null, 'The default taxonomy is the category' );
		$this->assert_same(
			$query_for( array() ),
			$query_for(
				array(
					'useRelatedPostsQuery' => $defaults['useRelatedPostsQuery'],
					'relatedPostsTaxonomy' => $defaults['relatedPostsTaxonomy'],
				)
			),
			'A ticker saved without the settings runs the same query'
		);

		$GLOBALS['gslider_test_current_page_id'] = 0;
		$GLOBALS['gslider_test_related_cats']    = array();
		$GLOBALS['gslider_test_related_tags']    = array();
	}

	/**
	 * The wrapper attributes.
	 *
	 * @return void
	 */
	public function test_wrapper(): void {
		$this->seed( array( 'One', 'Two' ) );

		$html = NewsTickerRenderer::render(
			array(
				'blockId'      => 'gslider-news-ticker-1a2b3c4d',
				'tickerEffect' => 'fade',
				'globalClass'  => 'my-ticker "><script> other',
				'globalID'     => 'top"news',
			)
		);
		$this->assert_true( 0 === strpos( $html, '<div class="gslider-news-ticker-wrapper gslider-news-ticker-1a2b3c4d is-effect-fade is-style-step my-ticker script other"' ), 'The wrapper carries the block ID, effect, style and sanitized custom classes' );
		$this->assert_true( false !== strpos( $html, 'id="topnews"' ), 'The custom ID is sanitized' );
		$this->assert_true( false !== strpos( $html, 'data-ticker-settings="{&quot;effect&quot;:&quot;fade&quot;' ), 'The settings are printed escaped on the wrapper' );
	}
}

try {
	( new NewsTickerRendererTest() )->run_all_tests();
} finally {
	restore_error_handler();
}
