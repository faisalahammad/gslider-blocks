<?php
/**
 * Unit tests for GSlider\Blocks\BeforeAfter\BeforeAfterRenderer.
 *
 * Verifies that:
 * 1. A comparison prints the wrapper, the frame with the class that keeps a slider still, both images, the labels, the range input and the divider, in this order.
 * 2. The wrapper has the start position of each device, with a percent sign, and the sanitized ID and classes.
 * 3. The control is a native range input before the divider, and nothing has role="slider".
 * 4. A library image is printed by WordPress; its own alt text wins over the one of the library.
 * 5. An ID of 0 or a deleted attachment falls back to the stored address, without srcset and sizes.
 * 6. An item with a missing image prints nothing, and a block without a complete item is empty.
 * 7. An alt text, a class and a translated label with markup in them come out escaped, and a script address prints nothing.
 * 8. Labels: none when they are off, a typed text in place of the translated word and in the value text, and a class for each setting that is not the default.
 * 9. The markup is the same on a right-to-left page.
 * 10. render.php prints what the renderer returns.
 * 10. The markup is the one of the editor preview, for each case in src/blocks/before-after/test/fixtures/markup/.
 * 11. The type Fade has two words and the range input under the frame, a text on the picture, and nothing of a setting it does not use.
 * 12. Each shape of the handle has its class, and the range input is the same in every one; a picked icon is sanitized.
 * 13. The watermark: a text or an image over both pictures, hidden from screen readers; without either, the markup is the one of a block without it.
 * 14. The type Side by Side has two groups of a label and an image, and nothing to move.
 * 15. The type Spotlight has a lens with two named range inputs and a button, and no divider, handle or label.
 * 16. The type Filter shows the after image twice, the second time without a text.
 * 17. The button and the dialog of the large view print only with the setting on, with escaped names; without them the markup is the old one.
 * 18. Several complete items print a list with a name for each range input, and one prints the markup without a list.
 * 19. The buttons of the categories print over a grid with at least two, with escaped names; without them the markup is the old one.
 * 20. The dots of a grid that is a row on a phone print for up to eight cases, with their names; without the setting the markup is the old one.
 *
 * The files of these cases are checked here and by src/blocks/before-after/test/previewMarkup.js.
 * An issue that adds or changes markup adds a case to cases.json, with its setting on. A .html
 * file is never edited by hand: to change one, delete it and run the JavaScript test, which
 * writes it again. This test writes no file. The files leave out the classes of the default
 * preset, which nearly every case has.
 *
 * @package GSlider\Tests\Blocks
 */

$GLOBALS['gslider_test_is_rtl']       = false;
$GLOBALS['gslider_test_translations'] = array();
$GLOBALS['gslider_test_attachments']  = array();

if ( ! function_exists( 'sanitize_title' ) ) {
	/**
	 * Stub for WordPress sanitize_title(): no tags and entities, lower case, dashes for spaces, and other letters encoded, up to 200 bytes.
	 *
	 * @param string $title Title.
	 * @return string
	 */
	function sanitize_title( $title ) {
		$title = preg_replace( '/&.+?;/', '', strip_tags( (string) $title ) );
		$slug  = '';
		foreach ( preg_split( '//u', $title, -1, PREG_SPLIT_NO_EMPTY ) as $letter ) {
			$letter = strlen( $letter ) > 1 ? rawurlencode( $letter ) : $letter;
			if ( strlen( $slug . $letter ) > 200 ) {
				break;
			}
			$slug .= $letter;
		}
		return trim( preg_replace( '/[^a-z0-9%_-]+/', '-', strtolower( $slug ) ), '-' );
	}
}

if ( ! function_exists( 'remove_accents' ) ) {
	/**
	 * Stub for WordPress remove_accents(): one letter is enough here.
	 *
	 * @param string $text Text.
	 * @return string
	 */
	function remove_accents( $text ) {
		return str_replace( "\u{e9}", 'e', $text );
	}
}

/**
 * Stub for WordPress is_rtl().
 *
 * @return bool Whether the page is right-to-left.
 */
function is_rtl() {
	return $GLOBALS['gslider_test_is_rtl'];
}

/**
 * Stub for WordPress __() with translations.
 *
 * @param string $text   Text.
 * @param string $domain Text domain.
 * @return string Translated text.
 */
function __( $text, $domain = 'default' ) {
	unset( $domain );
	return $GLOBALS['gslider_test_translations'][ $text ] ?? $text;
}

/**
 * Escaping stub for WordPress esc_html(). An entity stays as it is.
 *
 * @param string $text Text.
 * @return string Escaped text.
 */
function esc_html( $text ) {
	return htmlspecialchars( (string) $text, ENT_QUOTES, 'UTF-8', false );
}

/**
 * Escaping stub for WordPress esc_attr(). An entity stays as it is.
 *
 * @param string $text Text.
 * @return string Escaped text.
 */
function esc_attr( $text ) {
	return htmlspecialchars( (string) $text, ENT_QUOTES, 'UTF-8', false );
}

/**
 * Stub for WordPress esc_url(): drops the signs an address cannot have, puts http:// before a name
 * without a scheme, and refuses every scheme that is not in the list.
 *
 * @param string   $url       Address.
 * @param string[] $protocols Allowed schemes.
 * @return string Escaped address.
 */
function esc_url( $url, $protocols = array( 'http', 'https', 'mailto' ) ) {
	$url = str_replace( ' ', '%20', ltrim( (string) $url ) );
	$url = (string) preg_replace( '|[^a-z0-9-~+_.?#=!&;,/:%@$\|*\'()\[\]\\x80-\\xff]|i', '', $url );
	$url = str_replace( ';//', '://', $url );
	if ( '' === $url ) {
		return '';
	}
	if ( false === strpos( $url, ':' ) && ! preg_match( '/^(?:[\/#?]|[a-z0-9-]+\.php)/i', $url ) ) {
		$url = 'http://' . $url;
	}
	if ( '/' !== $url[0] && false !== strpos( $url, ':' ) && ! in_array( strtolower( (string) strstr( $url, ':', true ) ), $protocols, true ) ) {
		return '';
	}
	return str_replace( array( '&amp;', '&', "'" ), array( '&', '&#038;', '&#039;' ), $url );
}

/**
 * Stub for WordPress sanitize_html_class(): percent-encoded signs go first, then signs a class cannot have.
 *
 * @param string $classname Class name.
 * @return string Sanitized class name.
 */
function sanitize_html_class( $classname ) {
	return (string) preg_replace( array( '/%[a-fA-F0-9]{2}/', '/[^A-Za-z0-9_-]/' ), '', (string) $classname );
}

/**
 * Stub for WordPress get_block_wrapper_attributes(): the class of the block comes last.
 *
 * @param array $extra_attributes Wrapper attributes.
 * @return string Attribute string.
 */
function get_block_wrapper_attributes( $extra_attributes = array() ) {
	$extra_attributes['class'] .= ' wp-block-gslider-blocks-before-after';
	$attrs                      = array();
	foreach ( $extra_attributes as $key => $value ) {
		$attrs[] = $key . '="' . esc_attr( (string) $value ) . '"';
	}
	return implode( ' ', $attrs );
}

/**
 * Stub for WordPress get_post_meta(): the alt text of the library.
 *
 * @param int    $post_id Attachment ID.
 * @param string $key     Meta key.
 * @param bool   $single  Whether to return one value.
 * @return string Meta value.
 */
function get_post_meta( $post_id, $key = '', $single = false ) {
	unset( $single );
	return '_wp_attachment_image_alt' === $key ? ( $GLOBALS['gslider_test_attachments'][ $post_id ]['alt'] ?? '' ) : '';
}

/**
 * Stub for WordPress wp_get_attachment_image_src().
 *
 * @param int    $attachment_id Attachment ID.
 * @param string $size          Image size.
 * @return array|false Address and size, or false without the attachment.
 */
function wp_get_attachment_image_src( $attachment_id, $size = 'thumbnail' ) {
	$image = $GLOBALS['gslider_test_attachments'][ $attachment_id ] ?? null;
	$file  = $image['sizes'][ $size ] ?? null;
	if ( $file ) {
		return array( $file['url'], $file['width'], $file['height'], true );
	}
	return $image ? array( $image['url'], $image['width'] ?? 1200, $image['height'] ?? 800, false ) : false;
}

/**
 * Stub for WordPress wp_get_attachment_image(): the size, the sources and, when none was given, the alt text of the library.
 *
 * @param int    $attachment_id Attachment ID.
 * @param string $size          Image size.
 * @param bool   $icon          Whether to show an icon.
 * @param array  $attr          Attributes.
 * @return string Image, or an empty string without the attachment.
 */
function wp_get_attachment_image( $attachment_id, $size = 'thumbnail', $icon = false, $attr = array() ) {
	unset( $icon );
	$image = wp_get_attachment_image_src( $attachment_id, $size );
	if ( ! $image ) {
		return '';
	}
	$attr += array( 'alt' => get_post_meta( $attachment_id, '_wp_attachment_image_alt', true ) );
	// As WordPress 6.7 and later do for a lazy image.
	if ( isset( $attr['sizes'] ) ) {
		$attr['sizes'] = 'auto, ' . $attr['sizes'];
	}
	$html  = '<img' . ( $image[1] ? " width=\"{$image[1]}\"" : '' ) . ( $image[2] ? " height=\"{$image[2]}\"" : '' ) . ' src="' . $image[0] . '" srcset="' . ( $attr['srcset'] ?? $image[0] . ' 1200w' ) . '" data-size="' . $size . '"';
	unset( $attr['srcset'] );
	foreach ( $attr as $name => $value ) {
		$html .= ' ' . $name . '="' . esc_attr( $value ) . '"';
	}
	return $html . ' />';
}

/**
 * Stub for WordPress wp_kses(): keeps the tags, attributes and protocols of the lists, and the contents of every other tag.
 *
 * @param string   $text      Text.
 * @param array[]  $allowed   Attributes by tag.
 * @param string[] $protocols Protocols of an address.
 * @return string Allowed markup.
 */
function wp_kses( $text, $allowed, $protocols = array() ) {
	return (string) preg_replace_callback(
		'~<(/?)(\w+)([^>]*)>~',
		static function ( $tag ) use ( $allowed, $protocols ) {
			$name = strtolower( $tag[2] );
			if ( ! isset( $allowed[ $name ] ) ) {
				return '';
			}
			$kept = '';
			preg_match_all( '~([\w-]+)="([^"]*)"~', $tag[3], $attributes, PREG_SET_ORDER );
			foreach ( $attributes as $attribute ) {
				$value = 'href' === $attribute[1] && preg_match( '~^(\w+):(.*)$~', $attribute[2], $address ) && ! in_array( $address[1], $protocols, true ) ? $address[2] : $attribute[2];
				$kept .= isset( $allowed[ $name ][ strtolower( $attribute[1] ) ] ) ? ' ' . $attribute[1] . '="' . $value . '"' : '';
			}
			return '<' . $tag[1] . $name . $kept . '>';
		},
		(string) $text
	);
}

/**
 * Stub for the WP_Block of WordPress: what the filters after a block get to see.
 */
class WP_Block {

	/** @var array Parsed block. */
	public $parsed_block = array();
}

// Its wp_kses() filters. The functions above win over the ones it has.
require_once dirname( __DIR__, 2 ) . '/stubs/wp-kses-escaping.php';

/**
 * Stub for WordPress wp_get_attachment_metadata(): the size of the full file.
 *
 * @param int $attachment_id Attachment ID.
 * @return array|false Metadata.
 */
function wp_get_attachment_metadata( $attachment_id ) {
	$image = $GLOBALS['gslider_test_attachments'][ $attachment_id ] ?? null;
	return $image ? array(
		'file'   => basename( $image['url'] ),
		'width'  => $image['width'] ?? 1200,
		'height' => $image['height'] ?? 800,
	) : false;
}

/**
 * Stub for WordPress wp_calculate_image_srcset(): the smaller files that a test names, up to the largest allowed width.
 *
 * @param int[]  $size_array    Width and height.
 * @param string $image_src     Address.
 * @param array  $image_meta    Metadata.
 * @param int    $attachment_id Attachment ID.
 * @return string|false Sources.
 */
function wp_calculate_image_srcset( $size_array, $image_src, $image_meta, $attachment_id = 0 ) {
	unset( $image_src, $image_meta );
	$limit   = apply_filters( 'max_srcset_image_width', 2048, $size_array );
	$sources = array();
	foreach ( $GLOBALS['gslider_test_attachments'][ $attachment_id ]['srcset'] ?? array() as $width => $url ) {
		if ( $width <= $limit ) {
			$sources[] = "{$url} {$width}w";
		}
	}
	return count( $sources ) > 1 ? implode( ', ', $sources ) : false;
}

/**
 * Stub for WordPress wp_json_encode().
 *
 * @param mixed $data Data.
 * @return string|false
 */
function wp_json_encode( $data ) {
	return json_encode( $data );
}

require_once dirname( __DIR__, 2 ) . '/bootstrap.php';

set_error_handler(
	static function ( $severity, $message, $file, $line ) {
		if ( ! ( error_reporting() & $severity ) ) {
			return false;
		}
		fwrite( STDERR, "FAIL: PHP warning {$message} in {$file}:{$line}\n" );
		exit( 1 );
	}
);

require_once ABSPATH . 'includes/Carousel/AttributeSanitizer.php';
require_once ABSPATH . 'includes/Carousel/RequestContext.php';
require_once ABSPATH . 'includes/Carousel/ResponsiveImages.php';
require_once ABSPATH . 'includes/Carousel/SwiperSettingsBuilder.php';
require_once ABSPATH . 'includes/Carousel/WrapperBuilder.php';
require_once ABSPATH . 'includes/Interfaces/Registrable.php';
require_once ABSPATH . 'includes/Traits/SingletonTrait.php';
require_once ABSPATH . 'includes/Classes/SupportSVG.php';
require_once ABSPATH . 'includes/Carousel/IconMarkup.php';
require_once ABSPATH . 'includes/Carousel/NavigationBuilder.php';
require_once ABSPATH . 'includes/Blocks/BeforeAfter/ItemDefaults.php';
require_once ABSPATH . 'includes/Blocks/BeforeAfter/BeforeAfterRenderer.php';

use GSlider\Blocks\BeforeAfter\BeforeAfterRenderer;
use GSlider\Blocks\BeforeAfter\CompareType;
use GSlider\Carousel\ResponsiveImages;

/**
 * Test class for GSlider\Blocks\BeforeAfter\BeforeAfterRenderer.
 *
 * @package GSlider\Tests\Blocks
 */
class BeforeAfterRendererTest {

	/** A comparison of two images by address. */
	const BY_URL = array(
		'id'        => 'k3v9x2pq',
		'beforeUrl' => 'https://example.com/before.jpg',
		'afterUrl'  => 'https://example.com/after.jpg',
	);

	/**
	 * Stops the run when a condition is not met.
	 *
	 * @param bool   $condition Evaluated condition.
	 * @param string $message   Assertion message.
	 * @return void
	 */
	public function assert_true( bool $condition, string $message ): void {
		$this->assert_same( true, $condition, $message );
	}

	/**
	 * Stops the run when two values are not identical.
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
	 * Renders a block with one item.
	 *
	 * @param array $item       Item, over a comparison of two addresses.
	 * @param array $attributes Other block attributes.
	 * @return string Markup.
	 */
	private function render( array $item = array(), array $attributes = array() ): string {
		return BeforeAfterRenderer::render( $attributes + array( 'items' => array( $item + self::BY_URL ) ) );
	}

	/**
	 * Reads the image of one side.
	 *
	 * @param string $html Markup.
	 * @param string $side `before` or `after`.
	 * @return string The img element.
	 */
	private function image( string $html, string $side ): string {
		preg_match( '/<img[^>]*class="gslider-before-after-image is-' . $side . '"[^>]*>/', $html, $match );
		return $match[0] ?? '';
	}

	/**
	 * Runs every test.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		$this->test_markup();
		$this->test_wrapper();
		$this->test_preset();
		$this->test_direction();
		$this->test_start_position();
		$this->test_move_on();
		$this->test_hint();
		$this->test_sweep();
		$this->test_scroll_move();
		$this->test_library_images();
		$this->test_frame_max_width();
		$this->test_fallback();
		$this->test_missing_images();
		$this->test_cases();
		$this->test_carousel();
		$this->test_case_count();
		$this->test_thumb_strip();
		$this->test_image_of_a_side();
		$this->test_image_size();
		$this->test_sizes();
		$this->test_frame();
		$this->test_focus();
		$this->test_caption();
		$this->test_case_content();
		$this->test_case_button();
		$this->test_text_switches();
		$this->test_content_layout();
		$this->test_split_layout();
		$this->test_split_sizes();
		$this->test_grid();
		$this->test_category_filter();
		$this->test_grid_row();
		$this->test_hero_layout();
		$this->test_hero_sizes();
		$this->test_escaping();
		$this->test_labels();
		$this->test_handle();
		$this->test_watermark();
		$this->test_right_to_left();
		$this->test_render_file();
		$this->test_markup_form();
		$this->test_compare_type();
		$this->test_three_images();
		$this->test_side_by_side();
		$this->test_spotlight();
		$this->test_filter();
		$this->test_expand();
		$this->test_expand_cases();
		$this->test_videos();
		$this->test_editor_preview_markup();

		echo "\nAll BeforeAfterRenderer unit tests passed successfully!\n";
	}

	/**
	 * The whole markup of one comparison.
	 *
	 * @return void
	 */
	public function test_markup(): void {
		$html = $this->render( array(), array( 'blockId' => 'gslider-before-after-1a2b3c4d' ) );
		$this->assert_same(
			'<div class="gslider-before-after-wrapper gslider-before-after-1a2b3c4d is-preset-slider has-layout-classic is-type-wipe wp-block-gslider-blocks-before-after" style="--gslider-ba-start-desktop:50%;--gslider-ba-start-tablet:50%;--gslider-ba-start-mobile:50%">'
			. '<figure class="gslider-before-after">'
			. '<div class="gslider-before-after-frame swiper-no-swiping">'
			. '<img src="https://example.com/before.jpg" class="gslider-before-after-image is-before" alt="" loading="lazy" decoding="async" draggable="false">'
			. '<img src="https://example.com/after.jpg" class="gslider-before-after-image is-after" alt="" loading="lazy" decoding="async" draggable="false">'
			. '<span class="gslider-before-after-label is-before">Before</span>'
			. '<span class="gslider-before-after-label is-after">After</span>'
			. '<input type="range" class="gslider-before-after-range" min="0" max="100" step="1" autocomplete="off" value="50" aria-label="Compare before and after" aria-valuetext="50% before" data-value-text="{value}% before">'
			. '<div class="gslider-before-after-divider" aria-hidden="true"><span class="gslider-before-after-handle"></span></div>'
			. '</div></figure></div>',
			$html,
			'A comparison prints both images, the labels, the range input and the divider'
		);
		$this->assert_true( false === strpos( $html, 'role=' ), 'No element has a role: the range input is the control' );
	}

	/**
	 * The attributes of the wrapper.
	 *
	 * @return void
	 */
	public function test_wrapper(): void {
		$html = $this->render(
			array(),
			array(
				'blockId'     => 'gslider-before-after-1a2b3c4d" onclick="x',
				'globalClass' => 'mine "><script> other',
				'globalID'    => 'top"pair',
			)
		);
		$this->assert_true( false !== strpos( $html, 'class="gslider-before-after-wrapper gslider-before-after-1a2b3c4donclickx is-preset-slider has-layout-classic is-type-wipe mine script other wp-block-' ), 'The block ID and the custom classes are sanitized' );
		$this->assert_true( false !== strpos( $html, ' id="toppair"' ), 'The custom ID is sanitized' );

		$wrong = $this->render(
			array(),
			array(
				'blockId'     => array( 'x' ),
				'globalID'    => array( 'x' ),
				'globalClass' => 5,
				'swapSides'   => 'false',
			)
		);
		$this->assert_true( 0 === strpos( $wrong, '<div class="gslider-before-after-wrapper is-preset-slider has-layout-classic is-type-wipe wp-block-' ) && false === strpos( $wrong, ' id=' ), 'Attributes of another shape are left out' );

		$swapped = $this->render( array(), array( 'swapSides' => true ) );
		$this->assert_true( 0 === strpos( $swapped, '<div class="gslider-before-after-wrapper is-preset-slider has-layout-classic is-type-wipe is-swapped wp-block-' ), 'Swap Sides adds a class' );
		$this->assert_same( $this->render(), str_replace( ' is-swapped', '', $swapped ), 'Swap Sides changes nothing else in the markup' );
		$this->assert_same( $this->render(), $this->render( array(), array( 'swapSides' => false ) ), 'Without Swap Sides nothing is added' );
	}

	/**
	 * The classes of the preset and its layout.
	 *
	 * @return void
	 */
	public function test_preset(): void {
		$classes = function ( array $attributes ): string {
			preg_match( '/^<div class="gslider-before-after-wrapper (.*?) is-type-wipe /', $this->render( array(), $attributes ), $match );
			return $match[1] ?? 'no wrapper';
		};
		$default = 'is-preset-slider has-layout-classic';
		$this->assert_same( $default, $classes( array() ), 'A block saved without a preset has the classes of the default' );
		$this->assert_same( 'is-preset-side-by-side has-layout-cards-2', $classes( array( 'presetStyle' => 'side-by-side', 'presetLayout' => 'cards-2' ) ), 'Valid names are printed, also of a preset that is not in the list' );
		foreach ( array( '', 'Case', 'a b', "fade\n", 'x" onclick="y', '%41', array( 'fade' ), 5, null ) as $name ) {
			$this->assert_same( $default, $classes( array( 'presetStyle' => $name, 'presetLayout' => $name ) ), 'Any other name counts as the default' );
		}
		$this->assert_same( 'is-preset-slider has-layout-track', $classes( array( 'presetStyle' => 'A', 'presetLayout' => 'track' ) ), 'Each name is checked by itself' );
	}

	/**
	 * The direction of the divider on each device.
	 *
	 * @return void
	 */
	public function test_direction(): void {
		$cases = array(
			array( array( 'Desktop' => 'vertical', 'Tablet' => '', 'Mobile' => '' ), ' is-vertical-desktop is-vertical-tablet is-vertical-mobile' ),
			array( array( 'Desktop' => 'vertical', 'Tablet' => 'horizontal', 'Mobile' => '' ), ' is-vertical-desktop' ),
			array( array( 'Desktop' => 'vertical', 'Tablet' => 'horizontal', 'Mobile' => 'vertical' ), ' is-vertical-desktop is-vertical-mobile' ),
			array( array( 'Desktop' => 'horizontal', 'Tablet' => 'vertical' ), ' is-vertical-tablet is-vertical-mobile' ),
			array( array( 'Mobile' => 'vertical' ), ' is-vertical-mobile' ),
			array( array( 'Desktop' => 'horizontal', 'Tablet' => '', 'Mobile' => '' ), '' ),
			array( array( 'Desktop' => 'Vertical', 'Tablet' => array( 'vertical' ), 'Mobile' => 5 ), '' ),
			array( array( 'Desktop' => 'vertical', 'Tablet' => 'diagonal' ), ' is-vertical-desktop' ),
			array( array( 'Desktop' => 'vertical', 'Tablet' => false, 'Mobile' => 0 ), ' is-vertical-desktop is-vertical-tablet is-vertical-mobile' ),
			array( array( 'Desktop' => true, 'Tablet' => 'vertical', 'Mobile' => array( 'horizontal' ) ), ' is-vertical-tablet is-vertical-mobile' ),
			array( 'vertical', '' ),
		);
		foreach ( $cases as list( $stored, $expected ) ) {
			$html = $this->render( array(), array( 'orientation' => $stored ) );
			$this->assert_true( false !== strpos( $html, "is-type-wipe{$expected} wp-block-" ), 'The direction of each device: ' . json_encode( $stored ) );
		}
	}

	/**
	 * The start position of each device, and of the range input.
	 *
	 * @return void
	 */
	public function test_start_position(): void {
		$cases = array(
			array( array( 'Desktop' => 0 ), array( 0, 0, 0 ) ),
			array( array( 'Desktop' => '30', 'Tablet' => '', 'Mobile' => '' ), array( 30, 30, 30 ) ),
			array( array( 'Desktop' => 100, 'Tablet' => '0', 'Mobile' => '' ), array( 100, 0, 0 ) ),
			array( array( 'Desktop' => 50, 'Tablet' => '70', 'Mobile' => '' ), array( 50, 70, 70 ) ),
			array( array( 'Desktop' => 50, 'Tablet' => '', 'Mobile' => 20 ), array( 50, 50, 20 ) ),
			array( array( 'Mobile' => 20 ), array( 50, 50, 20 ) ),
			array( array( 'Desktop' => 30, 'Tablet' => 'x' ), array( 30, 50, 50 ) ),
			array( array( 'Desktop' => -1, 'Tablet' => 100.5, 'Mobile' => 'x' ), array( 50, 50, 50 ) ),
			array( array( 'Desktop' => array( 1 ), 'Tablet' => null, 'Mobile' => true ), array( 50, 50, 50 ) ),
			array( array( 'Desktop' => '"><b>', 'Tablet' => "30\n" ), array( 50, 50, 50 ) ),
			array( array( 'Desktop' => 30.4, 'Tablet' => '30.5' ), array( 30, 31, 31 ) ),
			array( array( 'Desktop' => 0.00001, 'Tablet' => array( 70 ) ), array( 0, 50, 50 ) ),
			array( 'x', array( 50, 50, 50 ) ),
		);
		foreach ( $cases as list( $stored, $expected ) ) {
			list( $desktop, $tablet, $mobile ) = $expected;

			$html = $this->render( array(), array( 'startPosition' => $stored ) );
			$name = (string) json_encode( $stored );
			$this->assert_true( false !== strpos( $html, "style=\"--gslider-ba-start-desktop:{$desktop}%;--gslider-ba-start-tablet:{$tablet}%;--gslider-ba-start-mobile:{$mobile}%\"" ), "The start position of each device: {$name}" );
			$this->assert_true( false !== strpos( $html, " value=\"{$desktop}\"" ) && false !== strpos( $html, "aria-valuetext=\"{$desktop}% before\"" ), "The range input starts with the desktop value: {$name}" );

			$GLOBALS['gslider_test_is_rtl'] = true;
			$this->assert_same( $html, $this->render( array(), array( 'startPosition' => $stored ) ), 'A right-to-left page gets the same numbers' );
			$GLOBALS['gslider_test_is_rtl'] = false;
		}
	}

	/**
	 * How the divider moves. A drag, and any value that is not known, adds no class.
	 *
	 * @return void
	 */
	public function test_move_on(): void {
		$classes = array(
			'hover'  => 'is-move-hover is-hover-return',
			'click'  => 'is-move-click',
			'drag'   => '',
			'swipe'  => '',
			'Hover'  => '',
		);
		foreach ( $classes as $move_on => $expected ) {
			$html = $this->render( array(), array( 'moveOn' => $move_on, 'hoverReturn' => true ) );
			$this->assert_true( false !== strpos( $html, rtrim( 'is-type-wipe ' . $expected ) . ' wp-block-' ), "The classes of moveOn {$move_on}" );
		}
		$this->assert_true( false !== strpos( $this->render( array(), array( 'moveOn' => 'hover' ) ), 'is-type-wipe is-move-hover wp-block-' ), 'A hover goes back only when it is set' );
		$this->assert_same( $this->render(), $this->render( array(), array( 'moveOn' => array( 'hover' ) ) ), 'A value of another type counts as a drag' );
	}

	/**
	 * The hint has a class only when it is on. A block saved before it prints what it did.
	 *
	 * @return void
	 */
	public function test_hint(): void {
		$this->assert_true( false !== strpos( $this->render( array(), array( 'hintOnView' => true ) ), 'is-type-wipe has-hint wp-block-' ), 'The hint adds its class' );
		$this->assert_true( false === strpos( $this->render(), 'has-hint' ), 'No class without the setting' );
		foreach ( array( false, 'yes', 1, null ) as $value ) {
			$this->assert_same( $this->render(), $this->render( array(), array( 'hintOnView' => $value ) ), 'Only true turns the hint on, not a value of the type ' . gettype( $value ) );
		}
	}

	/**
	 * The page scroll moves the divider.
	 *
	 * @return void
	 */
	public function test_scroll_move(): void {
		$plain = $this->render();
		foreach ( array( false, 'yes', 1, null ) as $value ) {
			$this->assert_same( $plain, $this->render( array(), array( 'moveWithScroll' => $value ) ), 'Only true lets the scroll move the divider, not a value of the type ' . gettype( $value ) );
		}
		$html = $this->render( array(), array( 'moveWithScroll' => true ) );
		$this->assert_same( str_replace( 'is-type-wipe ', 'is-type-wipe has-scroll-move ', $plain ), $html, 'The scroll movement adds its class and nothing else' );
		$this->assert_same( $html, $this->render( array(), array( 'moveWithScroll' => true, 'autoSweep' => true, 'hintOnView' => true ) ), 'The scroll wins over the sweep, its button and the hint' );
		$fade = $this->render( array(), array( 'compareType' => 'fade' ) );
		$this->assert_same( str_replace( 'is-type-fade ', 'is-type-fade has-scroll-move ', $fade ), $this->render( array(), array( 'compareType' => 'fade', 'moveWithScroll' => true ) ), 'The scroll moves a fade too' );
		$switch = array( 'compareType' => 'switch' );
		$this->assert_same( $this->render( array(), $switch ), $this->render( array(), $switch + array( 'moveWithScroll' => true, 'autoSweep' => true, 'hintOnView' => true ) ), 'Nothing moves a switch by itself' );
	}

	/**
	 * The divider that travels by itself, and its pause button.
	 *
	 * @return void
	 */
	public function test_sweep(): void {
		$plain = $this->render();
		foreach ( array( false, 'yes', 1, null ) as $value ) {
			$this->assert_same( $plain, $this->render( array(), array( 'autoSweep' => $value ) ), 'Only true turns the sweep on, not a value of the type ' . gettype( $value ) );
		}
		$this->assert_same( $plain, $this->render( array(), array( 'showPauseButton' => true ) ), 'No button without a sweep' );

		$html = $this->render( array(), array( 'autoSweep' => true ) );
		$this->assert_true( false !== strpos( $html, 'is-type-wipe has-auto-sweep wp-block-' ), 'The sweep adds its class' );
		$this->assert_true( false !== strpos( $html, ' data-sweep-from="0" data-sweep-to="100"' ), 'Without ends the path is the whole width' );
		$this->assert_true( false !== strpos( $html, '</span></div><button type="button" class="gslider-play-pause" aria-label="Pause movement" data-label-pause="Pause movement" data-label-play="Play movement"><svg' ), 'The button comes after the divider' );
		$this->assert_same( '</svg></button></div></figure></div>', substr( $html, -36 ), 'The button is the last element of the frame' );
		$this->assert_same( $html, $this->render( array(), array( 'autoSweep' => true, 'hintOnView' => true ) ), 'A sweeping comparison gets no hint' );

		$bare = $this->render( array(), array( 'autoSweep' => true, 'showPauseButton' => false ) );
		$this->assert_true( false === strpos( $bare, '<button' ) && false !== strpos( $bare, 'has-auto-sweep' ), 'The button can be off' );

		foreach ( array(
			array( 20, 80, '20', '80' ),
			array( 80, 20, '20', '80' ),
			array( '12.6', '90', '13', '90' ),
			array( -5, 400, '0', '100' ),
			array( 'x', array(), '0', '100' ),
			array( 50, 55, '50', '55' ),
		) as list( $from, $to, $low, $high ) ) {
			$html = $this->render( array(), array( 'autoSweep' => true, 'autoSweepFrom' => $from, 'autoSweepTo' => $to ) );
			$this->assert_true( false !== strpos( $html, " data-sweep-from=\"$low\" data-sweep-to=\"$high\"" ), "The path from $low to $high" );
		}
		$this->assert_same( $plain, $this->render( array(), array( 'autoSweep' => true, 'autoSweepFrom' => 50, 'autoSweepTo' => 54 ) ), 'A path that is too short is none' );
	}

	/**
	 * Images of the media library.
	 *
	 * @return void
	 */
	public function test_library_images(): void {
		$GLOBALS['gslider_test_attachments'] = array(
			12 => array(
				'url' => 'https://example.com/library.jpg',
				'alt' => " From <b>the</b> library\n",
			),
			13 => array(
				'url'    => 'https://example.com/drawing.svg',
				'width'  => 0,
				'height' => 0,
			),
			14 => array(
				'url'    => 'https://example.com/old-import.jpg',
				'width'  => 800,
				'height' => 0,
			),
		);

		$html = $this->render( array( 'beforeId' => 12 ) );
		$this->assert_same(
			'<img width="1200" height="800" src="https://example.com/library.jpg" srcset="https://example.com/library.jpg 1200w" data-size="full" class="gslider-before-after-image is-before" loading="lazy" decoding="async" draggable="false" alt="From the library" sizes="auto, 100vw" />',
			$this->image( $html, 'before' ),
			'WordPress prints a library image in full size, with the alt text of the library, without its tags'
		);
		$this->assert_true( false === strpos( $this->image( $html, 'after' ), 'srcset' ), 'The other image is still the one by address' );

		foreach ( array( 13, 14 ) as $id ) {
			$image = $this->image( $this->render( array( 'afterId' => $id ) ), 'after' );
			$this->assert_true( '' !== $image && false === strpos( $image, 'sizes=' ), "The attachment {$id} has no size of its own, so it gets no sizes attribute" );
		}

		$own = $this->image( $this->render( array( 'beforeId' => 12, 'beforeAlt' => 'My own' ) ), 'before' );
		$this->assert_true( false !== strpos( $own, 'alt="My own"' ) && false === strpos( $own, 'From the library' ), 'The alt text of the item wins over the one of the library' );
	}

	/**
	 * The chosen image size.
	 *
	 * @return void
	 */
	public function test_image_size(): void {
		$file = static function ( $width ) {
			return array(
				'url'    => "https://example.com/library-{$width}.jpg",
				'width'  => $width,
				'height' => $width / 3 * 2,
			);
		};
		$GLOBALS['gslider_test_attachments'] = array(
			12 => array(
				'url'    => 'https://example.com/library.jpg',
				'sizes'  => array(
					'thumbnail' => $file( 150 ),
					'medium'    => $file( 300 ),
					'gone'      => $file( 600 ),
				),
				'srcset' => array(
					150  => 'https://example.com/library-150.jpg',
					300  => 'https://example.com/library-300.jpg',
					1200 => 'https://example.com/library.jpg',
				),
			),
		);
		$before = function ( $size, $item = array( 'beforeId' => 12 ) ) {
			return $this->image( $this->render( $item, array( 'imageSize' => $size ) ), 'before' );
		};

		$this->assert_true( 0 === strpos( $before( 'medium' ), '<img width="300" height="200" src="https://example.com/library-300.jpg" srcset="https://example.com/library-150.jpg 150w, https://example.com/library-300.jpg 300w" data-size="medium"' ), 'A smaller size loads its file, and offers no larger one' );
		$this->assert_true( false !== strpos( $before( 'thumbnail' ), ' srcset="https://example.com/library-150.jpg 150w" ' ), 'The smallest file is the only source' );
		$full = $before( 'full' );
		foreach ( array( 'large', 'gone', '', 'x"y', array( 'medium' ), null ) as $size ) {
			$this->assert_same( $full, $before( $size ), 'Full Size stands in for ' . json_encode( $size ) );
		}
		$this->assert_same( $before( 'full', array() ), $before( 'medium', array() ), 'An image by address does not change with the size' );
		$this->assert_same( 'https://example.com/library-300.jpg', BeforeAfterRenderer::image_of( array( 'beforeId' => 12 ), 'before', 'medium' )['url'], 'image_of() tells the address of the size' );
	}

	/**
	 * How wide an image is drawn, which is wider than a frame that cuts its sides.
	 *
	 * @return void
	 */
	public function test_sizes(): void {
		$GLOBALS['gslider_test_attachments'] = array(
			12 => array(
				'url'    => 'https://example.com/wide.jpg',
				'width'  => 1920,
				'height' => 1080,
				'sizes'  => array(
					'thumbnail' => array(
						'url'    => 'https://example.com/square.jpg',
						'width'  => 150,
						'height' => 150,
					),
				),
			),
			13 => array(
				'url'    => 'https://example.com/upright.jpg',
				'width'  => 1000,
				'height' => 1500,
			),
		);
		$sizes = function ( $ratios, $more = array(), $id = 12 ) {
			$html = $this->render( array( 'beforeId' => $id ), array( 'aspectRatio' => array_combine( array( 'Desktop', 'Tablet', 'Mobile' ), $ratios ) ) + $more );
			preg_match( '/ sizes="([^"]*)"/', $this->image( $html, 'before' ), $match );
			return $match[1] ?? null;
		};

		$this->assert_same( 'auto, 100vw', $sizes( array( '', '', '' ) ), 'Without a ratio an image is as wide as the frame' );
		$this->assert_same( '317vw', $sizes( array( '9/16', '', '' ) ), 'An image that is cut at its sides is wider than the frame' );
		$this->assert_same( '(max-width: 767px) 317vw, 100vw', $sizes( array( '', '', '9/16' ) ), 'Only on the phone' );
		$this->assert_same( '(max-width: 767px) 317vw, (max-width: 1024px) 134vw, 178vw', $sizes( array( '1/1', '4/3', '9/16' ) ), 'A ratio for each device' );
		$this->assert_same( '(max-width: 1024px) 100vw, 178vw', $sizes( array( '1/1', '16/9', '' ) ), 'A frame with the shape of the image' );
		$this->assert_same( 'auto, 100vw', $sizes( array( '4/3', '1/1', '2/3' ), array(), 13 ), 'An image that is cut at the top and the bottom' );
		$this->assert_same( 'auto, 100vw', $sizes( array( '9/16', '', '' ), array( 'imageFit' => 'contain' ) ), 'Contain draws no image wider than the frame' );
		$this->assert_same( '178vw', $sizes( array( '9/16', '', '' ), array( 'imageSize' => 'thumbnail' ) ), 'The shape of the chosen file counts' );

		$width = array( 'frameMaxWidth' => array( 'Desktop' => 600 ) );
		$this->assert_same( 'min(317vw, 1902px)', $sizes( array( '9/16', '', '' ), $width ), 'A cut image in a frame with a largest width' );
		$this->assert_same( '(max-width: 767px) min(317vw, 1902px), min(100vw, 600px)', $sizes( array( '', '', '9/16' ), $width ), 'Cut on the phone only' );
		$this->assert_same( 'auto, min(100vw, 600px)', $sizes( array( '9/16', '', '' ), array( 'imageFit' => 'contain' ) + $width ), 'A largest width alone keeps "auto"' );

		$image = '<img loading="lazy" sizes="auto, 317vw">';
		$this->assert_same( '<img loading="lazy" sizes="317vw">', ResponsiveImages::remove_auto_size( $image ), 'WordPress cannot put "auto" before such a width' );
		$image = '<img loading="lazy" sizes="auto, 100vw">';
		$this->assert_same( $image, ResponsiveImages::remove_auto_size( $image ), 'It can for an image as wide as the frame' );
	}

	/**
	 * The classes for the ratio of the frame and the fit of the images.
	 *
	 * @return void
	 */
	public function test_frame(): void {
		$classes = function ( $attributes ) {
			preg_match( '/ is-type-wipe(.*?) wp-block-/', $this->render( array(), $attributes ), $match );
			return $match[1] ?? null;
		};
		$ratio   = static function ( $desktop, $tablet, $mobile ) {
			return array(
				'aspectRatio' => array(
					'Desktop' => $desktop,
					'Tablet'  => $tablet,
					'Mobile'  => $mobile,
				),
			);
		};

		$this->assert_same( '', $classes( array() ), 'Without a setting there is no class' );
		$this->assert_same( '', $classes( $ratio( '', '', '' ) + array( 'imageFit' => 'cover' ) ), 'Original and Cover add no class' );
		$this->assert_same( ' has-ratio-desktop has-ratio-tablet has-ratio-mobile', $classes( $ratio( '16/9', '', '' ) ), 'A smaller device has the ratio of the larger one' );
		$this->assert_same( ' has-ratio-tablet has-ratio-mobile', $classes( $ratio( '', '4/3', '' ) ), 'A ratio for the tablet leaves the desktop' );
		$this->assert_same( ' has-ratio-mobile', $classes( $ratio( '', '', '1/1' ) ), 'A ratio for the phone leaves the others' );
		$this->assert_same( ' is-fit-contain', $classes( array( 'imageFit' => 'contain' ) ), 'Contain adds a class' );
		foreach ( array( '16:9', '0/1', "1/1\n", '1/1 x', 'auto' ) as $value ) {
			$this->assert_same( '', $classes( $ratio( $value, '', '' ) ), 'No ratio: ' . json_encode( $value ) );
		}
		foreach ( array( '16/9', array( '16/9' ), array( 'Desktop' => array( '16/9' ) ), null ) as $value ) {
			$this->assert_same( '', $classes( array( 'aspectRatio' => $value, 'imageFit' => array( 'contain' ) ) ), 'Another shape: ' . json_encode( $value ) );
		}
	}

	/**
	 * How wide the browser is told a library image is, in a frame with a largest width.
	 *
	 * @return void
	 */
	public function test_frame_max_width(): void {
		$px    = array( 'Desktop' => 'px', 'Tablet' => 'px', 'Mobile' => 'px' );
		$cases = array(
			'no width'                      => array( array( 'Desktop' => '', 'Tablet' => '', 'Mobile' => '' ), $px, '100vw' ),
			'a width for every device'      => array( array( 'Desktop' => '600', 'Tablet' => '', 'Mobile' => '' ), $px, 'min(100vw, 600px)' ),
			'a width of its own for each'   => array( array( 'Desktop' => 900.0, 'Tablet' => 600.5, 'Mobile' => '300' ), $px, '(max-width: 767px) min(100vw, 300px), (max-width: 1024px) min(100vw, 601px), min(100vw, 900px)' ),
			'a width from the tablet on'    => array( array( 'Desktop' => '', 'Tablet' => '500', 'Mobile' => '' ), $px, '(max-width: 1024px) min(100vw, 500px), 100vw' ),
			'a width on the phone only'     => array( array( 'Desktop' => '', 'Tablet' => '', 'Mobile' => '300' ), $px, '(max-width: 767px) min(100vw, 300px), 100vw' ),
			'another unit'                  => array( array( 'Desktop' => '50', 'Tablet' => '', 'Mobile' => '' ), array( 'Desktop' => '%' ) + $px, '100vw' ),
			'another unit on the tablet'    => array( array( 'Desktop' => '600', 'Tablet' => '80', 'Mobile' => '300' ), array( 'Tablet' => 'vw' ) + $px, '(max-width: 767px) min(100vw, 300px), (max-width: 1024px) 100vw, min(100vw, 600px)' ),
			'a width without a unit'        => array( array( 'Desktop' => '600' ), array(), 'min(100vw, 600px)' ),
			'a width of 0, which is no limit' => array( array( 'Desktop' => '600', 'Tablet' => '0', 'Mobile' => '' ), $px, '(max-width: 1024px) 100vw, min(100vw, 600px)' ),
			'a number 0 on the phone'       => array( array( 'Desktop' => '600', 'Tablet' => '', 'Mobile' => 0 ), $px, '(max-width: 767px) 100vw, min(100vw, 600px)' ),
			'a value that is no number'     => array( array( 'Desktop' => '1px" onload="x', 'Tablet' => array( 5 ), 'Mobile' => "300\n" ), $px, '100vw' ),
			'values of another shape'       => array( 'x', 5, '100vw' ),
		);
		foreach ( $cases as $name => $case ) {
			$html = $this->render(
				array( 'beforeId' => 12, 'afterId' => 12 ),
				array( 'frameMaxWidth' => $case[0], 'frameMaxWidthUnits' => $case[1] )
			);
			foreach ( array( 'before', 'after' ) as $side ) {
				preg_match( '/ sizes="([^"]*)"/', $this->image( $html, $side ), $match );
				$this->assert_same( 'auto, ' . $case[2], $match[1] ?? null, "The sizes of the {$side} image with {$name}" );
			}
		}
	}

	/**
	 * The focus point of an image.
	 *
	 * @return void
	 */
	public function test_focus(): void {
		$GLOBALS['gslider_test_attachments'] = array( 12 => array( 'url' => 'https://example.com/library.jpg' ) );

		$item = array(
			'beforeId'    => 12,
			'beforeFocus' => array( 'x' => 30, 'y' => 70 ),
			'afterFocus'  => array( 'x' => 200, 'y' => 12.4 ),
		);
		$html = $this->render( $item );
		$this->assert_true( false !== strpos( $this->image( $html, 'before' ), ' style="--gslider-ba-focus:30% 70%"' ), 'A library image has its focus point' );
		$this->assert_true( false !== strpos( $this->image( $html, 'after' ), ' style="--gslider-ba-focus:100% 12%"' ), 'An image by address has it too, kept in the image' );

		foreach ( array( array( 'x' => 50, 'y' => 50 ), array( 'x' => '"><b>', 'y' => 1 ), array(), 'x' ) as $focus ) {
			$this->assert_same( $this->render(), $this->render( array( 'beforeFocus' => $focus ) ), 'Nothing is printed for the focus ' . json_encode( $focus ) );
		}

		$attributes                     = array( 'imageFit' => 'contain', 'aspectRatio' => array( 'Desktop' => '1/1' ) );
		$expected                       = $this->render( $item, $attributes );
		$GLOBALS['gslider_test_is_rtl'] = true;
		$this->assert_same( $expected, $this->render( $item, $attributes ), 'A right-to-left page gets the same images' );
		$GLOBALS['gslider_test_is_rtl'] = false;
	}

	/**
	 * The caption and the credits.
	 *
	 * @return void
	 */
	public function test_caption(): void {
		$caption = function ( array $item ): string {
			preg_match( '~</div>(<figcaption.*</figcaption>)?</figure></div>$~s', $this->render( $item ), $match );
			return $match[1] ?? 'none';
		};
		$text    = static function ( string $html ): string {
			return '<figcaption class="gslider-before-after-caption"><span class="gslider-before-after-caption-text">' . $html . '</span></figcaption>';
		};
		$credit  = static function ( string $side, string $html ): string {
			return '<span class="gslider-before-after-credit is-' . $side . '">' . $html . '</span>';
		};
		$credits = static function ( string $html ): string {
			return '<span class="gslider-before-after-credits">' . $html . '</span>';
		};

		foreach ( array( array(), array( 'captionHtml' => ' ', 'beforeCredit' => "\n", 'afterCredit' => '' ), array( 'captionHtml' => array( 'x' ), 'beforeCredit' => null ), array( 'captionHtml' => '<script>alert(1)</script>' ), array( 'captionHtml' => '<b> </b>&nbsp;<br>' ), array( 'captionHtml' => "\u{200b}" ), array( 'captionHtml' => '<style>* { display: none }' ), array( 'captionHtml' => '<!-- x -->' ) ) as $item ) {
			$this->assert_same( $this->render(), $this->render( $item ), 'Without a text there is no caption: ' . json_encode( $item ) );
		}
		$this->assert_same( $text( 'One street' ), $caption( array( 'captionHtml' => ' One street ' ) ), 'A caption alone' );
		$this->assert_same( $text( '<a href="https://example.com/">City</a> &amp; <b>Ann</b>' ), $caption( array( 'captionHtml' => '<a href="https://example.com/" onclick="x()">City</a> &amp; <b>Ann</b>' ) ), 'A link and bold text stay, an event attribute goes' );
		$this->assert_same( $text( 'Safe text' ), $caption( array( 'captionHtml' => "Safe<SCRIPT type=\"x\">alert(\n1 )</SCRIPT> text<style>b{}</style>" ) ), 'A script and a style go with what is in them' );
		foreach (
			array(
				'<h2 class="a">a <b class="b" id="c" style="position:fixed">b</b></h2>' => 'a <b class="b">b</b>',
				'a<img src="b.jpg"><button>b</button>' => 'ab',
				'a<svg><title>b</title></svg><IFRAME src="b">c</IFRAME >d<textarea>e' => 'ad',
				'<styled>a</styled>'               => 'a',
				'1 <= 2 and 3 >= 2'                => '1 &lt;= 2 and 3 >= 2',
				'I <3 <b>you</b>'                  => 'I &lt;3 <b>you</b>',
				'a<!-- <b>x</b> -->b<!-->c<!-- <style> --!>d<!-- <i>e' => 'abcd',
				'a<style><!--</style>b'            => 'ab',
				'<b href="/a">a</b>'               => '<b>a</b>',
				'<a href="javascript:x()">a</a>'   => '<a href="x()">a</a>',
				'<a class="a" dir="rtl" lang="ar" title="b" href="mailto:c" rel="d" target="_blank">e</a>' => '<a class="a" dir="rtl" lang="ar" title="b" href="mailto:c" rel="d" target="_blank">e</a>',
			) as $stored => $printed
		) {
			$this->assert_same( $text( $printed ), $caption( array( 'captionHtml' => $stored ) ), 'Only what the lists name is printed: ' . $stored );
		}
		$this->assert_same( $text( 'a<b>b</b>' ), $caption( array( 'captionHtml' => 'a</span></div><b>b' ) ), 'Tags without a partner cannot break the page' );
		$this->assert_same( '<figcaption class="gslider-before-after-caption">' . $credits( $credit( 'before', 'Before: City archive' ) ) . '</figcaption>', $caption( array( 'beforeCredit' => ' City archive ' ) ), 'One credit alone' );
		$this->assert_same(
			str_replace( '</figcaption>', $credits( $credit( 'before', 'Before: &lt;b&gt;City&lt;/b&gt;' ) . $credit( 'after', 'After: Tom &amp; Ann' ) ) . '</figcaption>', $text( 'One street' ) ),
			$caption( array( 'captionHtml' => 'One street', 'beforeCredit' => '<b>City</b>', 'afterCredit' => 'Tom &amp; Ann' ) ),
			'All three, and markup in a credit comes out as text'
		);

		$GLOBALS['gslider_test_translations'] = array( 'Before' => 'Avant', '%1$s: %2$s' => '%2$s (%1$s)' );
		$this->assert_true( false !== strpos( $caption( array( 'beforeCredit' => 'Ann' ) ), '>Ann (Avant)<' ), 'The label and the order are translated' );
		$GLOBALS['gslider_test_translations'] = array();
	}

	/**
	 * Cuts the content of a case out of the markup.
	 *
	 * @param array $item       Item, over a comparison of two addresses.
	 * @param array $attributes Other block attributes.
	 * @return string What stands in the content element, or `none` without one.
	 */
	private function content( array $item, array $attributes = array() ): string {
		preg_match( '~</figure><div class="gslider-before-after-content">(.*)</div></div></div>$~s', $this->render( $item, $attributes ), $match );
		return $match[1] ?? 'none';
	}

	/**
	 * The texts and the details of a case.
	 *
	 * @return void
	 */
	public function test_case_content(): void {
		$empty = array(
			array(),
			array( 'eyebrow' => '', 'title' => ' ', 'textHtml' => "\n", 'details' => array(), 'buttonText' => '', 'buttonUrl' => '' ),
			array( 'eyebrow' => '&nbsp;', 'title' => array( 'x' ), 'textHtml' => '<b> </b>', 'details' => 'x' ),
			array( 'textHtml' => '<script>alert(1)</script>', 'details' => array( 'x', array(), array( 'label' => 'Duration' ), array( 'value' => '2 weeks' ), array( 'label' => ' ', 'value' => '2 weeks' ) ) ),
			array( 'details' => array( 'first' => array( 'label' => 'Duration', 'value' => '2 weeks' ) ) ),
			array( 'buttonNewTab' => true, 'buttonNofollow' => true, 'buttonSponsored' => true ),
		);
		$old = $this->render();
		$this->assert_true( false === strpos( $old, 'gslider-before-after-c' ), 'A comparison without content has no case element' );
		foreach ( $empty as $item ) {
			$this->assert_same( $old, $this->render( $item ), 'Without content the markup is the old one: ' . json_encode( $item ) );
			$this->assert_same( $old, $this->render( $item, array( 'contentLayout' => 'plain', 'caseTitleTag' => 'h2' ) ), 'Also with the settings of a case: ' . json_encode( $item ) );
		}

		$parts = array(
			'<p class="gslider-before-after-eyebrow">Dental care</p>' => array( 'eyebrow' => ' Dental care ' ),
			'<h3 class="gslider-before-after-title">Whitening</h3>' => array( 'title' => 'Whitening' ),
			'<p class="gslider-before-after-text">Two <b>visits</b></p>' => array( 'textHtml' => 'Two <b onclick="x()">visits</b>' ),
			'<dl class="gslider-before-after-details"><div><dt>Duration</dt><dd>2 weeks</dd></div><div><dt>Visits</dt><dd>0</dd></div></dl>' => array(
				'details' => array(
					array( 'label' => 'Duration', 'value' => '2 weeks' ),
					array( 'label' => 'Price', 'value' => '' ),
					array( 'label' => 'Visits', 'value' => 0 ),
				),
			),
			'<a class="gslider-before-after-button" href="https://example.com/book">Book a visit</a>' => array( 'buttonText' => 'Book a visit', 'buttonUrl' => 'https://example.com/book' ),
		);
		$all   = array();
		foreach ( $parts as $html => $item ) {
			$this->assert_same( $html, $this->content( $item ), 'A part alone: ' . key( $item ) );
			$all += $item;
		}
		$this->assert_same( implode( '', array_keys( $parts ) ), $this->content( array_reverse( $all, true ) ), 'All parts, in the order of the page' );
		preg_match( '~<figure.*</figure>~s', $old, $figure );
		$this->assert_same(
			str_replace( $figure[0], '<div class="gslider-before-after-case">' . $figure[0] . '<div class="gslider-before-after-content"><h3 class="gslider-before-after-title">Whitening</h3></div></div>', $old ),
			$this->render( array( 'title' => 'Whitening' ) ),
			'The content follows the figure, which stays as it is, outside the frame'
		);

		foreach ( array( 'h1' => 'h1', 'H2' => 'h2', 'span' => 'span', 'script' => 'h3', 'h2 onclick=x' => 'h3', '' => 'h3' ) as $stored => $tag ) {
			$this->assert_same( "<{$tag} class=\"gslider-before-after-title\">A</{$tag}>", $this->content( array( 'title' => 'A' ), array( 'caseTitleTag' => $stored ) ), 'The tag of the title: ' . $stored );
		}
		$this->assert_same( '<h3 class="gslider-before-after-title">A</h3>', $this->content( array( 'title' => 'A' ), array( 'caseTitleTag' => array( 'h2' ) ) ), 'A tag that is no text' );

		$markup  = '<b onclick="x()">A</b> & "B" &amp; C';
		$escaped = '&lt;b onclick=&quot;x()&quot;&gt;A&lt;/b&gt; &amp; &quot;B&quot; &amp; C';
		$this->assert_same(
			'<p class="gslider-before-after-eyebrow">' . $escaped . '</p><h3 class="gslider-before-after-title">' . $escaped . '</h3><dl class="gslider-before-after-details"><div><dt>' . $escaped . '</dt><dd>' . $escaped . '</dd></div></dl><a class="gslider-before-after-button" href="/a">' . $escaped . '</a>',
			$this->content( array( 'eyebrow' => $markup, 'title' => $markup, 'details' => array( array( 'label' => $markup, 'value' => $markup ) ), 'buttonText' => $markup, 'buttonUrl' => '/a' ) ),
			'Markup in a plain field comes out as text'
		);

		// previewMarkup.js checks the same strings for the editor.
		$signs   = '1 &lt;= 2 and 3 >= 2, "salt" & pepper';
		$printed = '1 &lt;= 2 and 3 &gt;= 2, &quot;salt&quot; &amp; pepper';
		$this->assert_same(
			'<p class="gslider-before-after-eyebrow">' . $printed . '</p><h3 class="gslider-before-after-title">' . $printed . '</h3><dl class="gslider-before-after-details"><div><dt>' . $printed . '</dt><dd>' . $printed . '</dd></div></dl>',
			$this->content( array( 'eyebrow' => $signs, 'title' => $signs, 'details' => array( array( 'label' => $signs, 'value' => $signs ) ) ) ),
			'Signs that an author typed stay'
		);
		$this->assert_same( '<p class="gslider-before-after-eyebrow">7</p>', $this->content( array( 'eyebrow' => 7, 'title' => array( 'x' ) ) ), 'A number is a text' );

		foreach ( array( 'a<script>x()</script>b', '<h2>a</h2><img src="x" onerror="x()">', 'a</p></div><b>b', '<a href="tel:1">a</a>', 'a<!-- b --> 1 < 2' ) as $html ) {
			$this->assert_same( '<p class="gslider-before-after-text">' . BeforeAfterRenderer::clean_caption( $html ) . '</p>', $this->content( array( 'textHtml' => $html ) ), 'The text is cleaned as a caption: ' . $html );
		}
		$this->assert_same( '<p class="gslider-before-after-text">ab</p>', $this->content( array( 'textHtml' => 'a<script>x()</script>b' ) ), 'A script goes with what is in it' );
	}

	/**
	 * Each switch takes its own text off the page, and only `false` does.
	 *
	 * @return void
	 */
	public function test_text_switches(): void {
		$item  = array(
			'captionHtml'  => 'One street',
			'beforeCredit' => 'City Archive',
			'afterCredit'  => 'Studio',
			'eyebrow'      => 'Dental care',
			'title'        => 'Whitening',
			'textHtml'     => 'Two visits',
			'details'      => array( array( 'label' => 'Duration', 'value' => '2 weeks' ) ),
			'buttonText'   => 'Book',
			'buttonUrl'    => '/book',
		);
		$parts = array(
			'showCaption' => array( '<span class="gslider-before-after-caption-text">One street</span>' ),
			'showCredits' => array( '<span class="gslider-before-after-credits"><span class="gslider-before-after-credit is-before">Before: City Archive</span><span class="gslider-before-after-credit is-after">After: Studio</span></span>' ),
			'showEyebrow' => array( '<p class="gslider-before-after-eyebrow">Dental care</p>' ),
			'showTitle'   => array( '<h3 class="gslider-before-after-title">Whitening</h3>', 'caseTitleFontFamily' ),
			'showText'    => array( '<p class="gslider-before-after-text">Two visits</p>', 'caseTextFontFamily' ),
			'showDetails' => array( '<dl class="gslider-before-after-details"><div><dt>Duration</dt><dd>2 weeks</dd></div></dl>', 'caseDetailsFontFamily' ),
			'showButton'  => array( '<a class="gslider-before-after-button" href="/book">Book</a>', 'caseButtonFontFamily' ),
		);
		$fonts = static function ( array $attributes ): array {
			$names               = array( 'captionFontFamily', 'caseTitleFontFamily', 'caseTextFontFamily', 'caseDetailsFontFamily', 'caseButtonFontFamily' );
			$block               = new WP_Block();
			$block->parsed_block = array( 'attrs' => $attributes + array_fill_keys( $names, 'Lobster' ) );
			BeforeAfterRenderer::render( $block->parsed_block['attrs'] + array( 'items' => array( self::BY_URL ) ), '', $block );
			return array_values( array_diff( $names, array_keys( $block->parsed_block['attrs'] ) ) );
		};

		$all = $this->render( $item );
		foreach ( $parts as $switch => $part ) {
			$this->assert_same( 1, substr_count( $all, $part[0] ), "$switch: the part shows by default" );
			$this->assert_same( str_replace( $part[0], '', $all ), $this->render( $item, array( $switch => false ) ), "$switch: nothing else changes" );
			foreach ( array( true, null, 0, '', 'false' ) as $stored ) {
				$this->assert_same( $all, $this->render( $item, array( $switch => $stored ) ), "$switch: only false hides it" );
			}
			$this->assert_same( array_slice( $part, 1 ), $fonts( array( $switch => false ) ), "$switch: the font of a hidden part is not loaded" );
		}
		$this->assert_same( array( 'captionFontFamily' ), $fonts( array( 'showCaption' => false, 'showCredits' => false ) ), 'The caption and the credits share a font' );

		$off = array_fill_keys( array_keys( $parts ), false );
		foreach ( array( 'plain', 'card', 'split', 'hero' ) as $layout ) {
			$this->assert_same( $this->render( array(), array( 'contentLayout' => $layout ) ), $this->render( $item, $off + array( 'contentLayout' => $layout ) ), "$layout: with every text off it is a comparison without texts" );
		}
	}

	/**
	 * The button of a case: when it shows, and what its link says.
	 *
	 * @return void
	 */
	public function test_case_button(): void {
		$button = function ( array $item ): string {
			return $this->content( $item + array( 'buttonText' => 'Book', 'buttonUrl' => 'https://example.com/' ) );
		};
		foreach ( array( array( 'buttonText' => ' ' ), array( 'buttonUrl' => '' ), array( 'buttonUrl' => 'javascript:alert(1)' ), array( 'buttonUrl' => 'data:text/html,x' ), array( 'buttonUrl' => 'ftp://example.com/' ), array( 'buttonUrl' => 'sms:123' ), array( 'buttonUrl' => 'java&#115;cript:x()' ), array( 'buttonUrl' => array( '/a' ) ) ) as $item ) {
			$this->assert_same( 'none', $button( $item ), 'No button: ' . json_encode( $item ) );
		}
		foreach ( array( '/a?b=1&c=2' => '/a?b=1&#038;c=2', '/a?b=1&amp;c=2' => '/a?b=1&#038;c=2', '#book' => '#book', 'tel:+88-017' => 'tel:+88-017', 'mailto:a@example.com?subject=A b' => 'mailto:a@example.com?subject=A%20b', 'example.com' => 'http://example.com' ) as $stored => $printed ) {
			$this->assert_same( '<a class="gslider-before-after-button" href="' . $printed . '">Book</a>', $button( array( 'buttonUrl' => $stored ) ), 'The address of the button: ' . $stored );
		}
		foreach (
			array(
				' target="_blank" rel="noopener noreferrer"' => array( 'buttonNewTab' => true ),
				' rel="nofollow"'                => array( 'buttonNofollow' => true ),
				' rel="sponsored"'               => array( 'buttonSponsored' => true ),
				' target="_blank" rel="nofollow sponsored noopener noreferrer"' => array( 'buttonNewTab' => true, 'buttonNofollow' => true, 'buttonSponsored' => true ),
				''                               => array( 'buttonNewTab' => 'false', 'buttonNofollow' => 1, 'buttonSponsored' => null ),
			) as $printed => $item
		) {
			$this->assert_same( '<a class="gslider-before-after-button" href="https://example.com/"' . $printed . '>Book</a>', $button( $item ), 'The link of the button: ' . json_encode( $item ) );
		}
		foreach ( array( '#book', 'tel:123', 'mailto:a@example.com' ) as $url ) {
			$this->assert_same( '<a class="gslider-before-after-button" href="' . $url . '">Book</a>', $button( array( 'buttonUrl' => $url, 'buttonNewTab' => true, 'buttonNofollow' => true, 'buttonSponsored' => true ) ), 'No tab and no rel: ' . $url );
		}
		$this->assert_same( '', $this->render( array( 'beforeUrl' => 'tel:123' ) ), 'An image has no such address' );
	}

	/**
	 * The card around a comparison and its content.
	 *
	 * @return void
	 */
	public function test_content_layout(): void {
		$has_class = function ( array $attributes ): bool {
			return 1 === preg_match( '/^<div class="[^"]* is-content-card[ "]/', $this->render( array( 'title' => 'A' ), $attributes ) );
		};
		$this->assert_true( $has_class( array( 'contentLayout' => 'card' ) ), 'A card has a class' );
		foreach ( array( 'plain', '', 'cards', null, array( 'card' ) ) as $layout ) {
			$this->assert_true( ! $has_class( array( 'contentLayout' => $layout ) ), 'No class: ' . json_encode( $layout ) );
		}
		$this->assert_true( 1 === preg_match( '~<div class="gslider-before-after-case"><figure.*</figure></div></div>$~s', $this->render( array(), array( 'contentLayout' => 'card' ) ) ), 'A card without content holds the comparison alone' );
		$this->assert_same( '', BeforeAfterRenderer::render( array( 'contentLayout' => 'card', 'items' => array( array( 'title' => 'A' ) ) ) ), 'Without images there is no case' );
	}

	/**
	 * The comparison beside its content: the classes, and the order of the two.
	 *
	 * @return void
	 */
	public function test_split_layout(): void {
		$classes = function ( array $attributes ): string {
			preg_match( '/^<div class="([^"]*)"/', $this->render( array( 'title' => 'A' ), $attributes ), $match );
			preg_match_all( '/is-(?:content|split)-[a-z]+/', $match[1], $found );
			return implode( ' ', $found[0] );
		};
		$split = array( 'contentLayout' => 'split' );
		$this->assert_same( 'is-content-split', $classes( $split ), 'Beside each other, in the middle' );
		$this->assert_same( 'is-content-split is-split-reverse', $classes( $split + array( 'splitReverse' => true ) ), 'The content first' );
		foreach ( array( 'top' => ' is-split-top', 'bottom' => ' is-split-bottom', 'center' => '', 'middle' => '', '' => '' ) as $align => $class ) {
			$this->assert_same( 'is-content-split' . $class, $classes( $split + array( 'splitVerticalAlign' => $align ) ), 'How the two line up: ' . $align );
		}
		$this->assert_same( 'is-content-split', $classes( $split + array( 'splitReverse' => 'true', 'splitVerticalAlign' => array( 'top' ) ) ), 'Values of another type' );
		$set = array( 'splitReverse' => true, 'splitVerticalAlign' => 'top', 'splitMediaWidth' => array( 'Desktop' => 40 ), 'splitGap' => array( 'Desktop' => 10 ) );
		$this->assert_same( '', $classes( array( 'contentLayout' => 'plain' ) + $set ), 'Not under each other' );
		$this->assert_same( 'is-content-card', $classes( array( 'contentLayout' => 'card' ) + $set ), 'Not in a card' );

		$item  = array( 'title' => 'A' );
		$plain = $this->render( $item );
		$this->assert_same( $plain, $this->render( $item, $set ), 'The settings change nothing in another layout' );
		$this->assert_same( str_replace( ' is-type-wipe', ' is-type-wipe is-content-split', $plain ), $this->render( $item, $split ), 'The markup is the one of the plain layout' );
		$this->assert_true( 1 === preg_match( '~<div class="gslider-before-after-case"><div class="gslider-before-after-content"><h3[^>]*>A</h3></div><figure.*</figure></div></div>$~s', $this->render( $item, $split + $set ) ), 'Reversed, the content comes before the figure' );
		$this->assert_true( 1 === preg_match( '~^<div[^>]*><figure.*</figure></div>$~s', $this->render( array(), $split + $set ) ), 'Without content the comparison is alone' );
	}

	/**
	 * The content over the picture: the classes, and the stage around the two.
	 *
	 * @return void
	 */
	public function test_hero_layout(): void {
		$classes = function ( array $attributes ): string {
			preg_match( '/^<div class="([^"]*)"/', $this->render( array( 'title' => 'A' ), $attributes ), $match );
			preg_match_all( '/(?:is-content|is-split|is-hero|has-hero)-[a-z-]+/', $match[1], $found );
			return implode( ' ', $found[0] );
		};
		$hero = array( 'contentLayout' => 'hero' );
		$this->assert_same( 'is-content-hero is-hero-bottom-start has-hero-gradient', $classes( $hero ), 'In the lower corner, on a soft dark layer' );
		foreach ( array( 'top-start', 'top-end', 'bottom-start', 'bottom-end' ) as $position ) {
			$this->assert_same( "is-content-hero is-hero-{$position} has-hero-gradient", $classes( $hero + array( 'heroContentPosition' => $position ) ), 'The corner ' . $position );
		}
		foreach ( array( 'center', '', null, array( 'top-end' ) ) as $wrong ) {
			$this->assert_same( $classes( $hero ), $classes( $hero + array( 'heroContentPosition' => $wrong, 'heroOverlay' => $wrong ) ), 'Not known: ' . json_encode( $wrong ) );
		}
		$this->assert_same( 'is-content-hero is-hero-bottom-start has-hero-panel', $classes( $hero + array( 'heroOverlay' => 'panel' ) ), 'A solid box' );
		$this->assert_same( 'is-content-hero is-hero-bottom-start', $classes( $hero + array( 'heroOverlay' => 'none' ) ), 'No dark layer' );
		$this->assert_same( 'is-content-hero is-hero-bottom-start has-hero-gradient', $classes( $hero + array( 'splitReverse' => true, 'splitVerticalAlign' => 'top' ) ), 'Nothing of the layout beside each other' );

		$set = array( 'heroContentPosition' => 'top-end', 'heroOverlay' => 'panel', 'heroContentWidth' => array( 'Desktop' => 30 ) );
		foreach ( array( 'plain', 'card', 'split' ) as $layout ) {
			$item = array( 'title' => 'A' );
			$this->assert_same( $this->render( $item, array( 'contentLayout' => $layout ) ), $this->render( $item, $set + array( 'contentLayout' => $layout ) ), 'The settings change nothing in the layout ' . $layout );
			$this->assert_true( false === strpos( $this->render( $item, array( 'contentLayout' => $layout ) ), 'stage' ), 'No stage in the layout ' . $layout );
		}

		$html = $this->render( array( 'title' => 'A', 'captionHtml' => 'C' ), $hero );
		$this->assert_true( 1 === preg_match( '~<div class="gslider-before-after-case"><figure class="gslider-before-after"><div class="gslider-before-after-stage"><div class="gslider-before-after-frame swiper-no-swiping">.*</span></div></div><div class="gslider-before-after-content"><h3[^>]*>A</h3></div></div><figcaption.*</figcaption></figure></div></div>$~s', $html ), 'The stage holds the frame and then the content, and the caption is under it' );
		$this->assert_true( false === strpos( $this->render( array( 'captionHtml' => 'C' ), $hero ), 'stage' ), 'Without content there is no stage' );
		$details = array( 'details' => array( array( 'label' => 'Visits', 'value' => '2' ) ) );
		$this->assert_same( $this->render( array(), $hero ), $this->render( $details, $hero ), 'Details alone are no content over the picture, where they do not show' );
		$this->assert_true( false !== strpos( $this->render( $details, $hero + array( 'compareType' => 'switch' ) ), '-details' ), 'They are with a type that has no hero' );
		$large = $this->render( array( 'title' => 'A' ), $hero + array( 'showExpandButton' => true ) );
		$this->assert_true( 1 === preg_match( '~</h3></div></div><dialog ~', $large ), 'The dialog is not in the stage' );

		// Three images without the middle one are a wipe on the page, but the block has no style for a hero.
		foreach ( CompareType::USES as $type => $uses ) {
			$of_type = array( 'compareType' => $type );
			$same    = $this->render( array( 'title' => 'A' ), $of_type ) === $this->render( array( 'title' => 'A' ), $of_type + $hero + $set );
			$this->assert_same( ! in_array( 'hero', $uses, true ), $same, 'A stored hero is plain where the type has none: ' . $type );
		}
	}

	/**
	 * How wide a library image under its content is: the frame has a smallest height.
	 *
	 * @return void
	 */
	public function test_hero_sizes(): void {
		$GLOBALS['gslider_test_attachments'] = array(
			12 => array(
				'url'    => 'https://example.com/wide.jpg',
				'width'  => 1920,
				'height' => 1080,
			),
		);
		$sizes = function ( array $attributes, array $item = array( 'title' => 'A' ) ) {
			preg_match( '/ sizes="([^"]*)"/', $this->image( $this->render( array( 'beforeId' => 12 ) + $item, $attributes + array( 'contentLayout' => 'hero' ) ), 'before' ), $match );
			return $match[1] ?? null;
		};
		$this->assert_same( 'max(100vw, 854px)', $sizes( array() ), 'As wide as an image of 480 px in height' );
		$this->assert_same( 'max(min(100vw, 600px), 854px)', $sizes( array( 'frameMaxWidth' => array( 'Desktop' => 600 ) ) ), 'Also in a frame with a largest width' );
		$this->assert_same( 'max(178vw, 854px)', $sizes( array( 'aspectRatio' => array( 'Desktop' => '1/1' ) ) ), 'And in one that cuts the sides' );
		$this->assert_same( 'auto, 100vw', $sizes( array( 'imageFit' => 'contain' ) ), 'The whole image is never wider than the frame' );
		$this->assert_same( 'auto, 100vw', $sizes( array(), array() ), 'Without content the frame has no smallest height' );
	}

	/**
	 * How wide a library image beside its content is.
	 *
	 * @return void
	 */
	public function test_split_sizes(): void {
		$GLOBALS['gslider_test_attachments'] = array(
			12 => array(
				'url'    => 'https://example.com/wide.jpg',
				'width'  => 1920,
				'height' => 1080,
			),
		);
		$sizes = function ( array $attributes, array $item = array( 'title' => 'A' ) ) {
			preg_match( '/ sizes="([^"]*)"/', $this->image( $this->render( array( 'beforeId' => 12 ) + $item, $attributes + array( 'contentLayout' => 'split' ) ), 'before' ), $match );
			return $match[1] ?? null;
		};
		$share = static function ( $desktop, $tablet = '', $mobile = '' ) {
			return array( 'splitMediaWidth' => array( 'Desktop' => $desktop, 'Tablet' => $tablet, 'Mobile' => $mobile ) );
		};

		$this->assert_same( 'auto, (max-width: 767px) 100vw, max(50vw, min(100vw, 760px))', $sizes( array() ), 'Half of the window, or all of a case that is too narrow for two' );
		$this->assert_same( 'auto, (max-width: 767px) 100vw, max(40vw, min(100vw, 760px))', $sizes( $share( '40' ) ), 'A share of 40' );
		$this->assert_same( 'auto, (max-width: 767px) 100vw, (max-width: 1024px) max(60vw, min(100vw, 760px)), max(40vw, min(100vw, 760px))', $sizes( $share( 40, 60, 30 ) ), 'A share for each device, and none on a phone' );
		foreach ( array( 'x', 0, -40, 140, array( 40 ), null ) as $wrong ) {
			$this->assert_same( $sizes( array() ), $sizes( $share( $wrong ) ), 'No share: ' . json_encode( $wrong ) );
		}
		$this->assert_same( 'auto, 100vw', $sizes( $share( 40 ), array() ), 'Without content the comparison has the whole width' );
		$this->assert_same( 'auto, 100vw', $sizes( $share( 40 ) + array( 'contentLayout' => 'plain' ) ), 'And in another layout' );
		$this->assert_same( 'auto, min(100vw, 600px)', $sizes( array( 'frameMaxWidth' => array( 'Desktop' => 600 ) ) ), 'A largest width below that of a narrow case' );
		$this->assert_same( 'auto, (max-width: 767px) min(100vw, 900px), min(max(50vw, min(100vw, 760px)), 900px)', $sizes( array( 'frameMaxWidth' => array( 'Desktop' => 900 ) ) ), 'A largest width above it' );
		$this->assert_same( '(max-width: 767px) 178vw, max(89vw, min(178vw, 1353px))', $sizes( array( 'aspectRatio' => array( 'Desktop' => '1/1' ) ) ), 'An image that is cut at its sides' );
	}

	/**
	 * The stored address stands in for a missing attachment.
	 *
	 * @return void
	 */
	public function test_fallback(): void {
		foreach ( array( 0, 99 ) as $id ) {
			$image = $this->image( $this->render( array( 'afterId' => $id, 'afterAlt' => 'New' ) ), 'after' );
			$this->assert_same(
				'<img src="https://example.com/after.jpg" class="gslider-before-after-image is-after" alt="New" loading="lazy" decoding="async" draggable="false">',
				$image,
				"The ID {$id} falls back to the stored address, without srcset, sizes, width and height"
			);
		}
	}

	/**
	 * Comparisons that are not complete.
	 *
	 * @return void
	 */
	public function test_missing_images(): void {
		$this->assert_same( '', $this->render( array( 'beforeUrl' => '' ) ), 'Without the before image nothing is printed' );
		$this->assert_same( '', $this->render( array( 'afterUrl' => '' ) ), 'Without the after image nothing is printed' );
		$this->assert_same( '', $this->render( array( 'afterUrl' => 'javascript:alert(1)' ) ), 'A script address counts as a missing image' );
		$this->assert_same( '', $this->render( array( 'afterUrl' => 'mailto:me@example.com' ) ), 'An address of another scheme that WordPress knows is no image' );
		foreach ( array( array(), array( 'items' => array() ), array( 'items' => 'x' ), array( 'items' => array( 'x', null ) ) ) as $attributes ) {
			$this->assert_same( '', BeforeAfterRenderer::render( $attributes ), 'Nothing is printed for ' . json_encode( $attributes ) );
		}

		$html = BeforeAfterRenderer::render( array( 'items' => array( array( 'id' => 'half' ), self::BY_URL, null ) ) );
		$this->assert_same( $this->render(), $html, 'One complete item among others prints the markup of the only one' );
	}

	/**
	 * Several cases.
	 *
	 * @return void
	 */
	public function test_cases(): void {
		$items = array(
			self::BY_URL,
			array( 'title' => 'Not shown' ),
			array( 'title' => '<b>Hall</b> "2"' ) + self::BY_URL,
			array( 'title' => ' ' ) + self::BY_URL,
		);
		$html  = BeforeAfterRenderer::render( array( 'items' => $items, 'globalClass' => 'mine' ) );
		$names = static function ( string $html ): array {
			preg_match_all( '/<input[^>]* aria-label="([^"]*)"/', $html, $found );
			return $found[1];
		};
		$this->assert_true( false !== strpos( $html, ' is-cases-stack mine ' ), 'The class of the list is before the ones of the author' );
		$this->assert_true( false !== strpos( $html, '><div class="gslider-before-after-cases" role="list"><div class="gslider-before-after-case" role="listitem"><figure' ), 'A case without content has an element too' );
		$this->assert_same( 3, substr_count( $html, 'role="listitem"' ), 'An item with a missing image is left out' );
		$this->assert_same(
			array(
				'Compare before and after, case 1 of 3',
				'Compare before and after, &lt;b&gt;Hall&lt;/b&gt; &quot;2&quot;',
				'Compare before and after, case 3 of 3',
			),
			$names( $html ),
			'Each input has its own name, which counts the printed cases'
		);
		$this->assert_same( $html, BeforeAfterRenderer::render( array( 'items' => $items, 'globalClass' => 'mine', 'collectionLayout' => 'x' ) ), 'An unknown layout is a stack' );
		foreach ( array( 'fade' => 1, 'spotlight' => 2, 'three' => 2 ) as $type => $inputs ) {
			$middle = array( 'middleUrl' => 'https://example.com/middle.jpg' );
			$html   = BeforeAfterRenderer::render( array( 'compareType' => $type, 'items' => array( $middle + self::BY_URL, $middle + self::BY_URL ) ) );
			$this->assert_same( 2 * $inputs, count( array_unique( $names( $html ) ) ), "Every input of the type {$type} has its own name" );
		}

		// The buttons too. The word that shows stays the same, and begins the name.
		foreach ( array( array( 'wipe', 'Enlarge comparison', '" hidden>' ), array( 'switch', 'Image shown', '"><button' ), array( 'switch', 'Hold to see after', '">Hold to see after</button>', 'hold' ), array( 'spotlight', 'Show whole picture', '">Show whole picture</button>' ) ) as $control ) {
			list( $type, $name, $end ) = $control;
			$html                      = BeforeAfterRenderer::render( array( 'compareType' => $type, 'switchMode' => $control[3] ?? 'buttons', 'showExpandButton' => true, 'items' => $items ) );
			foreach ( array( 'case 1 of 3', '&lt;b&gt;Hall&lt;/b&gt; &quot;2&quot;', 'case 3 of 3' ) as $case ) {
				$this->assert_same( 1, substr_count( $html, " aria-label=\"{$name}, {$case}{$end}" ), "{$name} has the name of its case: {$case}" );
			}
		}

		// Three images: the type is the one of the whole block.
		$three = array( 'compareType' => 'three' );
		$whole = array( 'middleUrl' => 'https://example.com/middle.jpg' ) + self::BY_URL;
		$this->assert_same(
			BeforeAfterRenderer::render( array( 'items' => array( $whole ) ) + $three ),
			BeforeAfterRenderer::render( array( 'items' => array( self::BY_URL, $whole ) ) + $three ),
			'A case without its middle image is left out'
		);
		$this->assert_same(
			BeforeAfterRenderer::render( array( 'items' => array( self::BY_URL, self::BY_URL ) ) ),
			BeforeAfterRenderer::render( array( 'items' => array( self::BY_URL, self::BY_URL ) ) + $three ),
			'Without any middle image all are a wipe'
		);

		// Over the picture: each case decides by its own content.
		$titled = array( 'title' => 'Hall' ) + self::BY_URL;
		$hero   = array( 'contentLayout' => 'hero' );
		$html   = BeforeAfterRenderer::render( array( 'items' => array( $titled, self::BY_URL, $titled ) ) + $hero );
		$found  = explode( 'role="listitem"', $html );
		$this->assert_same( array( 0, 1, 0, 1 ), array_map( static fn( $part ) => substr_count( $part, 'gslider-before-after-stage' ), $found ), 'A case without content has no stage' );
		$this->assert_true( false !== strpos( $found[1], 'aria-label="Compare before and after, Hall"' ), 'The control in a stage has the name of its case' );
		$this->assert_same(
			BeforeAfterRenderer::render( array( 'items' => array( $titled, $titled ) ) + $three ),
			BeforeAfterRenderer::render( array( 'items' => array( $titled, $titled ) ) + $three + $hero ),
			'Three images have no hero, also when they are printed as a wipe'
		);

		// Two videos: each case decides by its own files.
		$filmed = array(
			'beforeVideoUrl' => 'https://example.com/a.mp4',
			'afterVideoUrl'  => 'https://example.com/b.mp4',
		) + $titled;
		$html   = BeforeAfterRenderer::render( array( 'items' => array( $filmed, $titled, array( 'title' => '' ) + $filmed ) ) );
		preg_match_all( '/<button[^>]* aria-label="([^"]*)" data-label-play="([^"]*)" data-label-pause="([^"]*)"/', $html, $found );
		$this->assert_same( array( 'Play videos, Hall', 'Play videos, case 3 of 3' ), $found[1], 'Each button has the name of its case' );
		$this->assert_same( $found[1], $found[2], 'Also after it was pressed twice' );
		$this->assert_same( array( 'Pause videos, Hall', 'Pause videos, case 3 of 3' ), $found[3], 'And while the videos play' );
	}

	/**
	 * Several cases in a grid: the class, and images as wide as a cell.
	 *
	 * @return void
	 */
	public function test_grid(): void {
		$GLOBALS['gslider_test_attachments'] = array(
			12 => array(
				'url'    => 'https://example.com/wide.jpg',
				'width'  => 1920,
				'height' => 1080,
			),
		);
		$case   = array( 'beforeId' => 12, 'title' => 'Hall' ) + self::BY_URL;
		$render = static function ( int $count, array $attributes = array() ) use ( $case ): string {
			return BeforeAfterRenderer::render( $attributes + array( 'collectionLayout' => 'grid', 'items' => array_fill( 0, $count, $case ) ) );
		};
		$sizes  = function ( $columns, array $attributes = array(), int $count = 3 ) use ( $render ) {
			$stored = is_array( $columns ) ? array_combine( array( 'Desktop', 'Tablet', 'Mobile' ), $columns ) : $columns;
			preg_match( '/ sizes="(?:auto, )?([^"]*)"/', $this->image( $render( $count, $attributes + array( 'gridColumns' => $stored ) ), 'before' ), $match );
			return $match[1] ?? null;
		};

		$grid  = $render( 3 );
		$stack = $render( 3, array( 'collectionLayout' => 'stack' ) );
		$own   = static fn( $html ) => preg_replace( array( '/ is-cases-(grid|stack)/', '/ sizes="[^"]*"/' ), '', $html );
		$this->assert_same( 1, substr_count( $grid, ' is-cases-grid' ), 'The class of the grid' );
		$this->assert_same( $own( $stack ), $own( $grid ), 'The list and the cases are the ones of a stack' );
		$this->assert_same( $stack, $render( 3, array( 'collectionLayout' => 'Grid' ) ), 'An unknown layout is a stack' );
		$this->assert_same( $render( 1, array( 'collectionLayout' => 'stack' ) ), $render( 1 ), 'One case is no grid' );
		$this->assert_same( $stack, $render( 3, array( 'collectionLayout' => 'stack', 'gridColumns' => array( 'Desktop' => 4 ) ) ), 'A stack has no columns' );

		$none = '(max-width: 767px) 100vw, (max-width: 1024px) 50vw, 34vw';
		$this->assert_same( $none, $sizes( array( '', '', '' ) ), 'Three columns, two and one' );
		foreach ( array( 'x', null, array( 'x', null, array( 2 ) ) ) as $wrong ) {
			$this->assert_same( $none, $sizes( $wrong ), 'No number: ' . json_encode( $wrong ) );
		}
		$this->assert_same( '(max-width: 767px) 100vw, (max-width: 1024px) 50vw, 25vw', $sizes( array( '4', '', '' ) ), 'More columns only on the desktop' );
		$this->assert_same( '100vw', $sizes( array( 1, '', '' ) ), 'One column on the desktop is one on every device' );
		$this->assert_same( '(max-width: 767px) 50vw, (max-width: 1024px) 34vw, 50vw', $sizes( array( 2, 3, 2 ) ), 'A number for each device' );
		$this->assert_same( '(max-width: 767px) 100vw, 17vw', $sizes( array( 9, 60, 0 ) ), 'Never more than six and never less than one' );
		$this->assert_same( '100vw', $sizes( array( 4, 4, 4 ), array(), 1 ), 'The only case has the whole width' );
		$this->assert_same( '(max-width: 767px) 178vw, (max-width: 1024px) 89vw, 60vw', $sizes( array( '', '', '' ), array( 'aspectRatio' => array( 'Desktop' => '1/1' ) ) ), 'A cut image is as much wider in a cell' );
		$this->assert_same( '(max-width: 767px) 100vw, (max-width: 1024px) max(25vw, min(50vw, 760px)), max(17vw, min(34vw, 760px))', $sizes( array( '', '', '' ), array( 'contentLayout' => 'split' ) ), 'Half of a cell, or all of a narrow one' );
	}

	/**
	 * The buttons over a grid that show the cases of one category.
	 *
	 * @return void
	 */
	public function test_category_filter(): void {
		$on     = array(
			'collectionLayout'   => 'grid',
			'showCategoryFilter' => true,
		);
		$render = static function ( array $lists, array $attributes = array() ) use ( $on ): string {
			$items = array_map( static fn( $list ) => array( 'categories' => $list ) + self::BY_URL, $lists );
			return BeforeAfterRenderer::render( $attributes + $on + array( 'items' => $items ) );
		};
		$button = static function ( string $slug, string $name, int $count, ?string $label = null ): string {
			$label = $label ?? $name . ', ' . $count . ( 1 === $count ? ' case' : ' cases' );
			return '<button type="button" class="gslider-before-after-filter-button" aria-pressed="' . ( '' === $slug ? 'true' : 'false' ) . '" aria-label="' . $label . '" data-category="' . $slug . '">'
				. $name . '<span class="gslider-before-after-filter-count">' . $count . '</span></button>';
		};
		$row    = static function ( string $html ): string {
			preg_match( '#-wrapper [^>]*>(.*?)<div class="gslider-before-after-cases" role="list">#s', $html, $found );
			return $found[1];
		};

		$lists = array( array( 'Old Town', 'Coast' ), array( 'coast', ' ', 'COAST', '', 7 ), array(), array( 'old-town ' ) );
		$html  = $render( $lists );
		$this->assert_same(
			'<div class="gslider-before-after-filter" role="group" aria-label="Filter cases by category" hidden>'
			. $button( '', 'All', 4 ) . $button( 'old-town', 'Old Town', 2 ) . $button( 'coast', 'Coast', 2 ) . $button( '7', '7', 1 ) . '</div>'
			. '<p class="gslider-before-after-filter-status" role="status" data-text="{shown} of {total} cases shown"></p>',
			$row( $html ),
			'One button for each category in the order of first use, with its first spelling and its number of cases'
		);
		preg_match_all( '/<div class="gslider-before-after-case" role="listitem"([^>]*)>/', $html, $cases );
		$this->assert_same( array( ' data-categories="old-town coast"', ' data-categories="coast 7"', '', ' data-categories="old-town"' ), $cases[1], 'Each case has its slugs' );

		$plain = $render( array( null, null, null, null ), array( 'showCategoryFilter' => false ) );
		$this->assert_same( $plain, str_replace( array_merge( array( $row( $html ) ), array_filter( $cases[1] ) ), '', $html ), 'Nothing else changes' );
		foreach ( array( false, 'true', 1, null ) as $off ) {
			$this->assert_same( $plain, $render( $lists, array( 'showCategoryFilter' => $off ) ), 'Without the setting the markup is the old one: ' . json_encode( $off ) );
		}
		$this->assert_same( $plain, $render( array( array( 'Coast' ), array( 'coast' ), 'City', array( 'a' => 'Hill' ) ) ), 'One category needs no buttons, and a value that is no list has none' );
		foreach ( array( 'stack', 'carousel', 'x' ) as $layout ) {
			$this->assert_same( 0, preg_match( '/-filter|data-categories/', $render( $lists, array( 'collectionLayout' => $layout ) ) ), "No buttons in the layout {$layout}" );
		}
		$this->assert_same( 0, preg_match( '/-filter|data-categories/', $render( array( array( 'A', 'B' ) ) ) ), 'One case has no buttons' );

		$hostile = $row( $render( array( array( '<img src=x onerror="x()">Hall', 'R&D &lt;i&gt; "a"' ), array() ), array( 'categoryAllLabel' => ' <b>Every</b> ' ) ) );
		$this->assert_same( 0, preg_match( '/<(img|i|b)\b/', $hostile ), 'Markup in a name is no element' );
		$this->assert_true( false !== strpos( $hostile, $button( 'img-src-x-onerror-x-hall', '&lt;img src=x onerror=&quot;x()&quot;&gt;Hall', 1 ) ), 'It shows as text' );
		$this->assert_true( false !== strpos( $hostile, '>R&amp;D &lt;i&gt; &quot;a&quot;<span' ), 'A stored entity is the sign it stands for' );
		$this->assert_true( false !== strpos( $hostile, $button( '', '&lt;b&gt;Every&lt;/b&gt;', 2 ) ), 'The typed name of the first button' );

		// More than 200 bytes in the address, where WordPress cuts a slug. The names are the ones in categoryFilter.js.
		$start = "\u{9b0}\u{9be}\u{9a8}\u{9cd}\u{9a8}\u{9be}\u{998}\u{9b0} \u{993} \u{996}\u{9be}\u{9ac}\u{9be}\u{9b0} \u{998}\u{9b0}\u{9c7}\u{9b0} \u{9b8}\u{9ae}\u{9cd}\u{9aa}\u{9c2}\u{9b0}\u{9cd}\u{9a3} ";
		$long  = str_repeat( "Caf\u{e9} ", 50 );
		$names = $render( array( array( $start . "\u{9a8}\u{9a4}\u{9c1}\u{9a8}", $long . 'A' ), array( $start . "\u{9b8}\u{982}\u{9b8}\u{9cd}\u{995}\u{9be}\u{9b0}", $long . 'B', "Don't" ), array( str_replace( ' ', '  ', $start ) . "\u{9a8}\u{9a4}\u{9c1}\u{9a8}!", strtoupper( str_repeat( 'cafe-', 50 ) ) . 'a', "don\u{2019}t" ) ) );
		preg_match_all( '#filter-count">(\d+)</span>#', $names, $counts );
		$this->assert_same( array( '3', '2', '2', '1', '1', '2' ), $counts[1], 'Long names are one category only when the whole name is the same' );
		preg_match_all( '/data-categories="([^"]*)"/', $names, $slugs );
		$slugs = array_map( static fn( $list ) => explode( ' ', $list ), $slugs[1] );
		$this->assert_same( array( $slugs[0][0], $slugs[0][1], $slugs[1][2] ), $slugs[2], 'The slug of a case is the one of its button' );

		foreach ( array( true, false ) as $shows ) {
			$block               = new WP_Block();
			$block->parsed_block = array( 'attrs' => array( 'showCategoryFilter' => $shows, 'filterButtonFontFamily' => 'Lobster' ) );
			BeforeAfterRenderer::render( $block->parsed_block['attrs'] + $on + array( 'items' => array( array( 'categories' => array( 'A', 'B' ) ) + self::BY_URL, self::BY_URL ) ), '', $block );
			$this->assert_same( $shows, isset( $block->parsed_block['attrs']['filterButtonFontFamily'] ), 'The font of the buttons loads only with them' );
		}
	}

	/**
	 * A grid that is one row on a phone.
	 *
	 * @return void
	 */
	public function test_grid_row(): void {
		$render = static function ( int $count, array $attributes = array() ): string {
			return BeforeAfterRenderer::render( $attributes + array( 'collectionLayout' => 'grid', 'gridPhoneRow' => true, 'items' => array_fill( 0, $count, self::BY_URL ) ) );
		};
		$plain  = static function ( string $html ): string {
			return preg_replace( array( '/ is-grid-row/', '#<div class="gslider-before-after-row-dots".*</div>(?=</div>$)#s' ), '', $html );
		};
		$off    = array( 'gridPhoneRow' => false );

		$html = $render( 3 );
		$this->assert_same( 1, substr_count( $html, ' is-cases-grid is-grid-row ' ), 'The class of the row' );
		preg_match( '#</div>(<div class="gslider-before-after-row-dots".*)</div>$#s', $html, $dots );
		$this->assert_same(
			'<div class="gslider-before-after-row-dots" role="group" aria-label="Choose a case" hidden>'
			. '<button type="button" class="gslider-before-after-row-dot" aria-current="true" aria-label="Show case 1 of 3"></button>'
			. '<button type="button" class="gslider-before-after-row-dot" aria-label="Show case 2 of 3"></button>'
			. '<button type="button" class="gslider-before-after-row-dot" aria-label="Show case 3 of 3"></button></div>',
			$dots[1],
			'A dot for each case, after the list'
		);
		$this->assert_same( $render( 3, $off ), $plain( $html ), 'Nothing else changes' );
		$this->assert_same( 8, substr_count( $render( 8 ), 'row-dot"' ), 'Eight cases have dots' );
		$nine = $render( 9 );
		$this->assert_true( false === strpos( $nine, 'row-dot' ) && false !== strpos( $nine, ' is-grid-row' ), 'Nine cases have a row without dots' );

		foreach ( array( 'true', 1, null ) as $value ) {
			$this->assert_same( $render( 3, $off ), $render( 3, array( 'gridPhoneRow' => $value ) ), 'Only true turns it on: ' . json_encode( $value ) );
		}
		foreach ( array( 'stack', 'carousel', 'x' ) as $layout ) {
			$this->assert_same( $render( 3, $off + array( 'collectionLayout' => $layout ) ), $render( 3, array( 'collectionLayout' => $layout ) ), "No row in the layout {$layout}" );
		}
		$this->assert_same( $render( 1, $off ), $render( 1 ), 'One case is no row' );

		$GLOBALS['gslider_test_attachments'] = array(
			12 => array(
				'url'    => 'https://example.com/wide.jpg',
				'width'  => 1920,
				'height' => 1080,
			),
		);
		$columns = array( 'Desktop' => 4, 'Tablet' => 2, 'Mobile' => 2 );
		$library = $render( 2, array( 'gridColumns' => $columns, 'items' => array_fill( 0, 2, array( 'beforeId' => 12 ) + self::BY_URL ) ) );
		preg_match( '/ sizes="(?:auto, )?([^"]*)"/', $this->image( $library, 'before' ), $sizes );
		$this->assert_same( '(max-width: 767px) 100vw, (max-width: 1024px) 50vw, 25vw', $sizes[1], 'On a phone an image is as wide as the row, whatever the columns' );
		$GLOBALS['gslider_test_attachments'] = array();
	}

	/**
	 * Several cases in a carousel. The files it loads are in CarouselAssetsTest.
	 *
	 * @return void
	 */
	public function test_carousel(): void {
		// The preview of the editor and REST load nothing.
		$GLOBALS['is_admin_mock'] = true;

		$titled = array( 'title' => 'Hall' ) + self::BY_URL;
		$items  = array( self::BY_URL, array( 'title' => 'Not shown' ), $titled, self::BY_URL );
		$render = static function ( array $attributes = array() ) use ( $items ): string {
			return BeforeAfterRenderer::render(
				$attributes + array(
					'blockId'          => 'gslider-1a2b3c4d',
					'collectionLayout' => 'carousel',
					'items'            => $items,
				)
			);
		};
		$read   = static function ( string $html ): array {
			preg_match( '/ data-swiper-settings="([^"]*)"/', $html, $found );
			return json_decode( html_entity_decode( $found[1] ?? '', ENT_QUOTES ), true );
		};
		$html   = $render(
			array(
				'globalClass' => 'mine two',
				'globalID'    => 'cases',
			)
		);

		preg_match( '/^<div ([^>]*)>/', $html, $wrapper );
		$this->assert_true( false !== strpos( $wrapper[1], 'class="gslider-before-after-wrapper gslider-1a2b3c4d is-preset-slider has-layout-classic is-type-wipe is-cases-carousel is-mode-carousel outside center mine two has-pagination wp-block-gslider-blocks-before-after"' ), 'The classes of the wrapper, in the order of every carousel' );
		$this->assert_true( false !== strpos( $wrapper[1], ' id="cases"' ) && false !== strpos( $wrapper[1], '--gslider-ba-start-desktop:50%' ), 'The wrapper has the ID and the start position' );
		$this->assert_true( false !== strpos( $html, '><div class="swiper" role="region" aria-label="Before and after cases"><div class="swiper-wrapper"><div class="swiper-slide gslider-before-after-case"><figure' ), 'The slides are in a region with a name' );
		$this->assert_same( 0, preg_match( '/role="list/', $html ), 'It is no list' );
		$this->assert_same( array( 3, 3, 3 ), array( substr_count( $html, '"swiper-slide ' ), substr_count( $html, '"gslider-before-after-frame swiper-no-swiping"' ), preg_match_all( '/aria-label="Compare before and after, (?:case [13] of 3|Hall)"/', $html ) ), 'Each printed case is a slide, whose picture a swipe leaves alone and whose control has a name' );
		$this->assert_same( 1, preg_match( '#</div></div><div class="[^"]* outside center">\s*<div class="swiper-button-prev"[^>]* aria-label="Previous case"></div>\s*<div class="swiper-button-next"[^>]* aria-label="Next case"></div>\s*</div><div class="swiper-pagination gslider-before-after-pagination swiper-pagination-gslider-1a2b3c4d" [^>]*></div></div>$#', $html ), 'The arrows and the pagination stand under the slides' );

		$settings = $read( $html );
		$this->assert_same( BeforeAfterRenderer::build_settings( array( 'blockId' => 'gslider-1a2b3c4d' ), 3 ), $settings, 'The wrapper has the settings that REST gives' );
		$this->assert_same( array( 'slide', false, false, true ), array( $settings['effect'], $settings['loop'], $settings['autoplay'], $settings['allowTouchMove'] ), 'It slides, ends, and never moves by itself' );
		$this->assert_same(
			array(
				'prevSlideMessage'        => 'Previous case',
				'nextSlideMessage'        => 'Next case',
				'paginationBulletMessage' => 'Go to case {{index}}',
			),
			$settings['a11y'],
			'Swiper has the names of the arrows and the dots'
		);
		$devices = static function ( array $settings ): array {
			return array_map( static fn( $width ) => array( $width['slidesPerView'], $width['spaceBetween'], $width['navigation']['enabled'], $width['pagination']['enabled'] ), $settings['breakpoints'] );
		};
		$this->assert_same(
			array(
				0    => array( 1, 16, false, true ),
				768  => array( 1, 24, true, true ),
				1025 => array( 1, 24, true, true ),
			),
			$devices( $settings ),
			'One case in view, and no arrows on a phone'
		);
		$this->assert_same(
			array( 0 => array( 1, 0, false, true ), 768 => array( 1, 24, false, true ), 1025 => array( 2, 24, true, false ) ),
			$devices(
				BeforeAfterRenderer::build_settings(
					array(
						'carouselPerColumn'    => array( 'Desktop' => '2', 'Tablet' => '' ),
						'carouselPerColumnGap' => array( 'Desktop' => 'x', 'Mobile' => 0 ),
						'showNavigation'       => array( 'Desktop' => true, 'Tablet' => false, 'Mobile' => false ),
						'showPagination'       => array( 'Desktop' => false, 'Tablet' => false, 'Mobile' => false ),
					),
					3
				)
			),
			'A missing value has the default, and the pagination stays where both are off'
		);

		$moving = array(
			'autoplay'          => true,
			'freeMode'          => true,
			'carouselRows'      => array( 'Desktop' => 2, 'Tablet' => 2, 'Mobile' => 2 ),
			'carouselMode'      => 'marquee',
			'carouselEffect'    => 'fade',
			'carouselDirection' => 'vertical',
		);
		$this->assert_same( $render(), $render( $moving ), 'What this block has no setting for changes nothing' );

		$off  = array( 'Desktop' => false, 'Tablet' => false, 'Mobile' => false );
		$bare = $render( array( 'showNavigation' => $off, 'showPagination' => $off ) );
		$this->assert_same( 0, preg_match( '/class="[^"]*(?:swiper-button|pagination)/', $bare ), 'Off on every device, nothing is printed' );

		$inside = $render( array( 'navigationArrowPositionType' => 'inside', 'paginationPositionType' => 'inside', 'navigationArrowsIconSwitcher' => true ) );
		$this->assert_same( 1, preg_match( '#</figure></div></div><div class="gslider-navigation-custom-icon-wrapper inside center">.*<svg.*<svg.*</div><div class="swiper-pagination gslider-before-after-pagination" [^>]*></div></div></div>$#s', $inside ), 'Inside, both stand in the slider, with own icons' );

		// The editor builds the same: carouselSettings.js reads this file too.
		foreach ( json_decode( $this->read_file( ABSPATH . 'src/blocks/before-after/test/fixtures/carousel-settings.json' ), true ) as $case ) {
			$this->assert_same( $case['settings'], json_decode( (string) wp_json_encode( BeforeAfterRenderer::build_settings( $case['attributes'], $case['count'] ) ), true ), "The settings are the ones of the frozen file: {$case['name']}" );
		}

		$single = array( 'items' => array( $titled ) );
		$this->assert_same( BeforeAfterRenderer::render( $single ), BeforeAfterRenderer::render( $single + array( 'collectionLayout' => 'carousel' ) ), 'One case is no carousel' );
		$GLOBALS['is_admin_mock'] = null;
	}

	/**
	 * The count beside the controls of a carousel, and the dots it takes the place of.
	 *
	 * @return void
	 */
	public function test_case_count(): void {
		$GLOBALS['is_admin_mock'] = true;

		$render = static function ( int $count, array $attributes = array() ): string {
			return BeforeAfterRenderer::render(
				$attributes + array(
					'blockId'          => 'gslider-1a2b3c4d',
					'collectionLayout' => 'carousel',
					'showCaseCount'    => true,
					'items'            => array_merge( array( array( 'title' => 'Not shown' ) ), array_fill( 0, $count, self::BY_URL ) ),
				)
			);
		};
		$dots   = static function ( string $html ): array {
			preg_match( '/ data-swiper-settings="([^"]*)"/', $html, $found );
			$settings = json_decode( html_entity_decode( $found[1] ?? '', ENT_QUOTES ), true );
			return array_map( static fn( $width ) => $width['pagination']['enabled'], array_values( $settings['breakpoints'] ) );
		};

		$four = $render( 4 );
		$this->assert_same( 1, preg_match( '#</div></div><span class="gslider-before-after-count" aria-hidden="true" dir="ltr">01 / 04</span><div class="gslider-navigation-#', $four ), 'The count of the printed cases stands under the slides' );
		$this->assert_same( array( true, true, true ), $dots( $four ), 'Up to five cases have their dots too' );
		$this->assert_same( array( true, true, true ), $dots( $render( 5 ) ), 'Five cases as well' );
		$this->assert_same( 1, substr_count( $render( 12 ), '>01 / 12</span>' ), 'Two digits stay two' );

		$six = $render( 6 );
		$this->assert_same( array( true, false, false ), $dots( $six ), 'From six cases on the dots are only where no arrows are' );
		$this->assert_true( false !== strpos( $six, ' has-pagination' ) && false !== strpos( $six, 'class="swiper-pagination ' ), 'The dots of the phone are printed' );
		$all_on = array( 'showNavigation' => array( 'Desktop' => true, 'Tablet' => true, 'Mobile' => true ) );
		$this->assert_same( 0, preg_match( '/swiper-pagination|has-pagination/', $render( 6, $all_on ) ), 'With arrows on every device no dots are printed' );
		$off = array( 'Desktop' => false, 'Tablet' => false, 'Mobile' => false );
		$this->assert_same( array( true, true, true ), $dots( $render( 6, array( 'showNavigation' => $off ) ) ), 'Without arrows the dots stay on every device' );
		$this->assert_same( array( true, false, false ), $dots( $render( 6, array( 'showPagination' => $off ) ) ), 'No device is left without a way to move' );

		foreach ( array( 'one case' => $render( 1 ), 'a stack' => $render( 3, array( 'collectionLayout' => 'stack' ) ), 'an unknown layout' => $render( 3, array( 'collectionLayout' => 'x' ) ) ) as $name => $html ) {
			$this->assert_true( '' !== $html && false === strpos( $html, 'gslider-before-after-count' ), "No count: {$name}" );
		}
		$without = $render( 6, array( 'showCaseCount' => false ) );
		$this->assert_same( $without, $render( 6, array( 'showCaseCount' => 'yes' ) ), 'Only true switches it on' );
		$this->assert_same( array( true, true, true ), $dots( $without ), 'Without the count the dots stay' );
		$this->assert_same( $four, str_replace( '</div><div class="gslider-navigation-', '</div><span class="gslider-before-after-count" aria-hidden="true" dir="ltr">01 / 04</span><div class="gslider-navigation-', $render( 4, array( 'showCaseCount' => false ) ) ), 'The count is all that the setting adds' );
		$GLOBALS['is_admin_mock'] = null;
	}

	/**
	 * The thumbnails under a carousel. The markup of the strip is in ThumbStripBuilderTest.
	 *
	 * @return void
	 */
	public function test_thumb_strip(): void {
		$library                             = $GLOBALS['gslider_test_attachments'];
		$GLOBALS['is_admin_mock']            = true;
		$GLOBALS['gslider_test_attachments'] = array(
			13 => array(
				'url'   => 'https://example.com/library.jpg',
				'alt'   => 'From the library',
				'sizes' => array(
					'thumbnail' => array(
						'url'    => 'https://example.com/library-150x150.jpg',
						'width'  => 150,
						'height' => 150,
					),
				),
			),
		);

		$items  = array(
			array( 'title' => 'Hall & <b>stairs</b>' ) + self::BY_URL,
			array( 'title' => 'Not shown' ),
			array( 'afterId' => 13 ) + self::BY_URL,
			array( 'title' => 'Garden' ) + self::BY_URL,
		);
		$render = static function ( array $attributes = array() ) use ( $items ): string {
			return BeforeAfterRenderer::render(
				$attributes + array(
					'blockId'          => 'gslider-1a2b3c4d',
					'collectionLayout' => 'carousel',
					'showThumbsNav'    => true,
					'items'            => $items,
				)
			);
		};
		$html   = $render();

		$this->assert_same( 1, preg_match( '#</div></div>\s*<aside class="gslider-post-thumbs gslider-before-after-thumbs swiper" aria-label="Case thumbnails">(.*)</aside>\s*<div class="gslider-navigation-#s', $html, $strip ), 'The strip stands between the slides and the controls' );
		preg_match_all( '/ data-slide-index="(\d+)"/', $strip[1], $places );
		preg_match_all( '#<div class="gslider-queue-thumb"><img [^>]*src="([^"]*)"#', $strip[1], $images );
		preg_match_all( '#<h4 class="gslider-queue-title">(.*?)</h4>#', $strip[1], $labels );
		$this->assert_same( array( '0', '1', '2' ), $places[1], 'A case that is left out has no thumbnail, and takes no number' );
		$this->assert_same( 3, substr_count( $html, '"swiper-slide gslider-before-after-case"' ), 'There are as many slides' );
		$this->assert_same( array( self::BY_URL['afterUrl'], 'https://example.com/library-150x150.jpg', self::BY_URL['afterUrl'] ), $images[1], 'They show the after images, small ones of the library' );
		$this->assert_same( array( 'Hall &amp; &lt;b&gt;stairs&lt;/b&gt;', 'Case 2', 'Garden' ), $labels[1], 'Each has the title of its case, as text, or its place' );
		$this->assert_same( array( 3, 3 ), array( substr_count( $strip[1], ' alt=""' ), substr_count( $strip[1], ' loading="lazy"' ) ), 'The images are decoration and load late' );
		$this->assert_true( false !== strpos( $html, ' is-mode-carousel outside center has-thumb-strip has-pagination ' ), 'The wrapper has the class of the strip' );
		$this->assert_true( false !== strpos( $render( array( 'thumbStripSize' => 'fill' ) ), ' has-thumb-strip is-thumbs-fill ' ), 'And the one of its size' );
		$this->assert_same( $html, $render( array( 'thumbStripSize' => 'x', 'carouselMode' => 'marquee' ) ), 'An unknown size is small, and a stored mode does not count' );

		$without = $render( array( 'showThumbsNav' => false ) );
		$this->assert_same( $without, str_replace( ' has-thumb-strip', '', (string) preg_replace( '#\s*<aside .*</aside>\n#s', '', $html ) ), 'The strip and its class are all that the setting adds' );
		$this->assert_same( $without, $render( array( 'showThumbsNav' => 'yes' ) ), 'Only true switches it on' );

		foreach ( array( 'a stack' => array( 'collectionLayout' => 'stack' ), 'a grid' => array( 'collectionLayout' => 'grid' ), 'one case' => array( 'items' => array( $items[0], $items[1] ) ) ) as $name => $attributes ) {
			$other = $render( $attributes );
			$this->assert_true( '' !== $other && 0 === preg_match( '/<aside|thumb-strip/', $other ), "No strip: {$name}" );
		}
		$GLOBALS['gslider_test_attachments'] = $library;
		$GLOBALS['is_admin_mock']            = null;
	}

	/**
	 * The method that decides which image a side shows.
	 *
	 * @return void
	 */
	public function test_image_of_a_side(): void {
		$item = array( 'beforeId' => 12 ) + self::BY_URL;
		$this->assert_same(
			array(
				'id'  => 12,
				'url' => 'https://example.com/library.jpg',
				'alt' => 'From the library',
			),
			BeforeAfterRenderer::image_of( $item, 'before' ),
			'The attachment and the alt text of the library'
		);
		$this->assert_same(
			array(
				'id'  => 0,
				'url' => 'https://example.com/before.jpg',
				'alt' => 'My own',
			),
			BeforeAfterRenderer::image_of( array( 'beforeId' => 99, 'beforeAlt' => 'My own' ) + $item, 'before' ),
			'The stored address and the alt text of the item'
		);
		$this->assert_same(
			array(
				'id'  => 0,
				'url' => '',
				'alt' => '',
			),
			BeforeAfterRenderer::image_of( array(), 'after' ),
			'No image'
		);
	}

	/**
	 * Text with markup in it.
	 *
	 * @return void
	 */
	public function test_escaping(): void {
		$GLOBALS['gslider_test_translations'] = array(
			'Before'                   => '<b>Avant</b>',
			'After'                    => '<i>Après</i>',
			'Compare before and after' => 'Comparer "avant" <i>',
			'{value}% before'          => '{value} % "avant"',
		);

		$html = $this->render( array( 'beforeAlt' => '"><script>alert(1)</script>', 'beforeUrl' => 'https://example.com/a.jpg?x="><script>&y' ) );
		$this->assert_true( false === strpos( $html, '<script' ), 'An alt text and an address cannot add markup' );
		$this->assert_true( false !== strpos( $html, 'alt="&quot;&gt;&lt;script&gt;alert(1)&lt;/script&gt;"' ), 'The alt text is escaped' );
		$this->assert_true( false !== strpos( $html, '<span class="gslider-before-after-label is-before">&lt;b&gt;Avant&lt;/b&gt;</span><span class="gslider-before-after-label is-after">&lt;i&gt;Après&lt;/i&gt;</span>' ), 'Both labels are translated and escaped' );
		$this->assert_true( false !== strpos( $html, 'aria-label="Comparer &quot;avant&quot; &lt;i&gt;" aria-valuetext="50 % &quot;avant&quot;" data-value-text="{value} % &quot;avant&quot;"' ), 'The texts of the control are translated and escaped' );

		$GLOBALS['gslider_test_translations'] = array();
	}

	/**
	 * The settings of the labels.
	 *
	 * @return void
	 */
	public function test_labels(): void {
		$default = $this->render();

		$off = $this->render( array(), array( 'showLabels' => false, 'beforeLabel' => '2019' ) );
		$this->assert_true( false === strpos( $off, 'gslider-before-after-label' ), 'Labels that are off are not printed' );
		$this->assert_true( false !== strpos( $off, 'aria-valuetext="50% 2019" data-value-text="{value}% 2019"' ), 'The value text still tells the side when the labels are off' );

		$typed = $this->render( array(), array( 'beforeLabel' => ' 2019 ', 'afterLabel' => '2024' ) );
		$this->assert_true( false !== strpos( $typed, 'is-before">2019</span><span class="gslider-before-after-label is-after">2024</span>' ), 'A typed label shows in place of the translated word' );
		$this->assert_true( false !== strpos( $typed, 'aria-valuetext="50% 2019" data-value-text="{value}% 2019"' ), 'The value text has the typed before label' );

		$after = $this->render( array(), array( 'beforeLabel' => '  ', 'afterLabel' => '2024' ) );
		$this->assert_true( false !== strpos( $after, 'is-before">Before</span>' ) && false !== strpos( $after, 'data-value-text="{value}% before"' ), 'A before label of spaces alone counts as empty' );

		$markup = $this->render( array(), array( 'beforeLabel' => '"><b onclick="x">A</b>', 'afterLabel' => '<script>alert(1)</script>' ) );
		$this->assert_true( false === strpos( $markup, '<b' ) && false === strpos( $markup, '<script' ), 'A label with markup in it comes out as text' );
		$this->assert_true( false !== strpos( $markup, 'data-value-text="{value}% &quot;&gt;&lt;b onclick=&quot;x&quot;&gt;A&lt;/b&gt;"' ), 'The value text is escaped' );

		$GLOBALS['gslider_test_translations'] = array( '{value}% {label}' => '{label}: {value} %' );
		$this->assert_true( false !== strpos( $this->render( array(), array( 'beforeLabel' => 'Day' ) ), 'aria-valuetext="Day: 50 %" data-value-text="Day: {value} %"' ), 'A translation may change the order' );
		$GLOBALS['gslider_test_translations'] = array();

		foreach ( array( "\u{A0}\u{3000}", '&nbsp;', "\u{FEFF} \u{2003}", '&#160;&#x3000;' ) as $spaces ) {
			$this->assert_same( $default, $this->render( array(), array( 'beforeLabel' => $spaces, 'afterLabel' => $spaces ) ), 'A label of special spaces alone counts as empty: ' . json_encode( $spaces ) );
		}
		$this->assert_true( false !== strpos( $this->render( array(), array( 'beforeLabel' => "&nbsp;Q&A\u{A0}1\u{3000}" ) ), "is-before\">Q&amp;A\u{A0}1</span>" ), 'Spaces go at both ends and stay in the middle' );

		foreach ( array( false, true ) as $shows ) {
			$block               = new WP_Block();
			$block->parsed_block = array( 'attrs' => array( 'showLabels' => $shows, 'labelFontFamily' => 'Lobster' ) );
			BeforeAfterRenderer::render( $block->parsed_block['attrs'] + array( 'items' => array( self::BY_URL ) ), '', $block );
			$this->assert_same( $shows, isset( $block->parsed_block['attrs']['labelFontFamily'] ), $shows ? 'The font loader finds the font of the labels' : 'Without labels their font is not loaded' );
		}

		foreach (
			array(
				' has-labels-on-hover'                  => array( 'labelVisibility' => 'hover' ),
				' is-labels-start'                      => array( 'labelPosition' => 'start' ),
				' is-labels-center'                     => array( 'labelPosition' => 'center' ),
				' has-labels-on-hover is-labels-center' => array( 'labelVisibility' => 'hover', 'labelPosition' => 'center' ),
			) as $classes => $attributes
		) {
			$this->assert_same( str_replace( ' is-type-wipe', ' is-type-wipe' . $classes, $default ), $this->render( array(), $attributes ), "The wrapper gets the class{$classes}, and nothing else changes" );
		}
		foreach (
			array(
				array( 'showLabels' => true, 'beforeLabel' => '', 'afterLabel' => '', 'labelVisibility' => 'always', 'labelPosition' => 'end' ),
				array( 'showLabels' => 'x', 'beforeLabel' => array( 'x' ), 'afterLabel' => null, 'labelVisibility' => 'never', 'labelPosition' => array( 'start' ) ),
			) as $attributes
		) {
			$this->assert_same( $default, $this->render( array(), $attributes ), 'Defaults and unknown values print the markup of a block without them' );
		}
	}

	/**
	 * The shapes and the icon of the handle, and the line.
	 *
	 * @return void
	 */
	public function test_handle(): void {
		$classes = static function ( string $html ): string {
			preg_match( '/^<div class="gslider-before-after-wrapper is-preset-slider has-layout-classic is-type-wipe ?(.*?) ?wp-block-/', $html, $match );
			return $match[1] ?? 'no wrapper';
		};
		$input = static function ( string $html ): string {
			preg_match( '/<input[^>]*>/', $html, $match );
			return $match[0] ?? '';
		};

		$default = $this->render();
		$this->assert_same( '', $classes( $default ), 'The defaults add no class' );
		$this->assert_true( '' !== $input( $default ), 'There is a range input' );
		foreach ( array( 'circle', 'pill', 'bar', 'arrows', 'none' ) as $shape ) {
			$html = $this->render( array(), array( 'handleShape' => $shape ) );
			$this->assert_same( 'circle' === $shape ? '' : 'is-handle-' . $shape, $classes( $html ), "The class of the shape {$shape}" );
			$this->assert_same( $input( $default ), $input( $html ), "The range input is the same with the shape {$shape}" );
			$this->assert_true( false !== strpos( $html, '<span class="gslider-before-after-handle"></span>' ), "The handle stays in the page with the shape {$shape}" );
		}
		foreach ( array( 'star', '', 0, true, null, array( 'pill' ) ) as $unknown ) {
			$this->assert_same( $default, $this->render( array(), array( 'handleShape' => $unknown ) ), 'An unknown shape is a circle: ' . json_encode( $unknown ) );
		}

		$this->assert_same( 'has-no-divider', $classes( $this->render( array(), array( 'showDivider' => false ) ) ), 'The line can be off' );
		$this->assert_same( 'is-handle-none has-no-divider mine', $classes( $this->render( array(), array( 'handleShape' => 'none', 'showDivider' => false, 'globalClass' => 'mine' ) ) ), 'The classes stand before the custom ones' );

		$with_icon = function ( $markup, string $shape = 'circle' ): string {
			return $this->render(
				array(),
				array(
					'handleShape'    => $shape,
					'handleIcon'     => 'bookmark',
					'handleIconHtml' => $markup,
				)
			);
		};
		$html = $with_icon( '<svg viewBox="0 0 9 9" onload="alert(1)"><script>alert(2)</script><path d="M0 0h9v9z" onclick="alert(3)"></path></svg>' );
		$this->assert_true( 1 === preg_match( '/<span class="gslider-before-after-handle"><span class="gslider-before-after-handle-icon"><svg[^>]*><path d="M0 0h9v9z"[^>]*>/', $html ), 'A saved icon stands in the handle' );
		$this->assert_true( 0 === preg_match( '/onload|onclick|alert|<script/', $html ), 'A saved icon is sanitized' );
		foreach ( array( '', '<img src="x" onerror="alert(1)">', '<b>star</b>', array( '<svg></svg>' ), null ) as $wrong ) {
			$this->assert_true( false !== strpos( $with_icon( $wrong ), '<span class="gslider-before-after-handle"></span>' ), 'Markup that is no SVG leaves the built-in arrows: ' . json_encode( $wrong ) );
		}
		foreach ( array( '<svg></svg>', '<svg><g></g></svg>', '<svg><script>alert(1)</script></svg>', '<svg><image href="https://example.com/x.png"></image></svg>' ) as $nothing ) {
			$this->assert_true( false !== strpos( $with_icon( $nothing ), '<span class="gslider-before-after-handle"></span>' ), 'An SVG with nothing to draw leaves the built-in arrows: ' . $nothing );
		}
		$this->assert_true( false !== strpos( $with_icon( '<svg viewBox="0 0 9 9"><circle cx="4" cy="4" r="3"></circle></svg>' ), '<circle' ), 'An icon can be a circle' );
		foreach ( array( 'bar', 'none' ) as $shape ) {
			$this->assert_true( false === strpos( $with_icon( '<svg><path d="M0 0"></path></svg>', $shape ), '<svg' ), "The shape {$shape} has no room for an icon" );
		}
	}

	/**
	 * The watermark over the images.
	 *
	 * @return void
	 */
	public function test_watermark(): void {
		$size = static function ( $name, $width ) {
			return array(
				'url'    => "https://example.com/{$name}.png",
				'width'  => $width,
				'height' => $width / 2,
			);
		};
		$GLOBALS['gslider_test_attachments'] = array(
			21 => $size( 'logo', 3000 ) + array(
				'alt'   => 'Not read',
				'sizes' => array( 'large' => $size( 'logo-1024', 1024 ) ),
			),
			22 => $size( 'small', 200 ),
			23 => array(
				'url'    => 'https://example.com/logo.svg',
				'width'  => 0,
				'height' => 0,
			),
		);
		$render = function ( array $attributes ): string {
			return $this->render( array(), $attributes );
		};
		$mark   = static function ( array $attributes ) use ( $render ): string {
			preg_match( '~</span>(<span class="gslider-before-after-watermark .*?</span>)<input ~', $render( $attributes ), $match );
			return $match[1] ?? 'none';
		};
		$text   = array(
			'watermarkType' => 'text',
			'watermarkText' => 'Clinic',
		);
		$image  = static function ( $id, array $more = array() ): array {
			return $more + array(
				'watermarkType'     => 'image',
				'watermarkImageId'  => $id,
				'watermarkImageUrl' => 'https://example.com/stored.png',
			);
		};

		$old = $render( array() );
		foreach (
			array(
				array( 'watermarkType' => 'none' ) + $text + $image( 21 ),
				array( 'watermarkType' => 'Text' ) + $text,
				array( 'watermarkType' => array( 'text' ) ) + $text,
				array( 'watermarkType' => 'text' ),
				array( 'watermarkText' => " \u{a0}&nbsp;\n" ) + $text,
				array( 'watermarkText' => array( 'Clinic' ) ) + $text,
				array( 'watermarkType' => 'image' ),
				$image( 99, array( 'watermarkImageUrl' => '' ) ),
				$image( 0, array( 'watermarkImageUrl' => 'javascript:alert(1)' ) ),
				$image( array( 21 ), array( 'watermarkImageUrl' => array( 'x' ) ) ),
			) as $attributes
		) {
			$this->assert_same( $old, $render( $attributes ), 'Without a watermark the markup is the old one: ' . json_encode( $attributes ) );
		}

		$span = '<span class="gslider-before-after-watermark is-bottom-end" aria-hidden="true">';
		$this->assert_same( $span . 'Clinic</span>', $mark( $text ), 'A text, after the labels and before the control' );
		$this->assert_same( $old, str_replace( $mark( $text ), '', $render( $text ) ), 'Nothing else changes' );
		$this->assert_same( $span . '&lt;b onclick=&quot;x&quot;&gt;A&lt;/b&gt; &amp; B</span>', $mark( array( 'watermarkText' => ' <b onclick="x">A</b> &amp; B ' ) + $text ), 'Markup in the text comes out as text' );

		foreach ( array( 'top', 'center', 'bottom' ) as $row ) {
			foreach ( array( 'start', 'center', 'end' ) as $column ) {
				$this->assert_true( false !== strpos( $mark( array( 'watermarkPosition' => "{$row}-{$column}" ) + $text ), " is-{$row}-{$column}\"" ), "The place {$row}-{$column} has its class" );
			}
		}
		foreach ( array( '', 'center', 'top-end"x', array( 'top-end' ), 0, null ) as $place ) {
			$this->assert_same( $span . 'Clinic</span>', $mark( array( 'watermarkPosition' => $place ) + $text ), 'Another place counts as bottom-end: ' . json_encode( $place ) );
		}

		$by_url = '<img src="https://example.com/stored.png" class="gslider-before-after-watermark-image" alt="" loading="lazy" decoding="async" draggable="false">';
		$this->assert_same( $span . $by_url . '</span>', $mark( $image( 0 ) ), 'An image by address' );
		$this->assert_same( $span . $by_url . '</span>', $mark( $image( 99 ) ), 'A deleted attachment falls back to the stored address' );
		$this->assert_same(
			$span . '<img width="1024" height="512" src="https://example.com/logo-1024.png" srcset="https://example.com/logo-1024.png 1200w" data-size="large" class="gslider-before-after-watermark-image" loading="lazy" decoding="async" draggable="false" alt="" sizes="auto, (max-width: 767px) 25vw, 20vw" /></span>',
			$mark( $image( 21 ) ),
			'WordPress prints a library image, without the full file and without its alt text'
		);
		$this->assert_true( false !== strpos( $mark( $image( 22 ) ), ' src="https://example.com/small.png"' ), 'An image without a large file shows the one it has' );
		$svg = $mark( $image( 23 ) );
		$this->assert_true( false !== strpos( $svg, 'logo.svg' ) && false === strpos( $svg, 'sizes=' ), 'An image without a size of its own gets no sizes attribute' );

		$sizes = static function ( $widths, array $more = array() ) use ( $mark, $image ) {
			preg_match( '/ sizes="auto, ([^"]*)"/', $mark( $image( 21, array( 'watermarkImageWidth' => $widths ) + $more ) ), $match );
			return $match[1] ?? null;
		};
		$this->assert_same( '40vw', $sizes( array( 'Desktop' => '40', 'Tablet' => '', 'Mobile' => '' ) ), 'A smaller screen has the width of the larger one' );
		$this->assert_same( '(max-width: 767px) 50vw, (max-width: 1024px) 30vw, 20vw', $sizes( array( 'Desktop' => '', 'Tablet' => 30, 'Mobile' => '50' ) ), 'A width for each device' );
		foreach ( array( 'x', array( 'Desktop' => 'x', 'Tablet' => -5, 'Mobile' => array( 5 ) ), array( 'Desktop' => '500' ) ) as $widths ) {
			$this->assert_same( '(max-width: 767px) 25vw, 20vw', $sizes( $widths ), 'A wrong width counts as none: ' . json_encode( $widths ) );
		}
		$this->assert_same( 'min(10vw, 60px)', $sizes( array( 'Desktop' => 10 ), array( 'frameMaxWidth' => array( 'Desktop' => 600 ) ) ), 'A share of the largest width of the frame' );
		$GLOBALS['gslider_test_attachments'] = array();
	}

	/**
	 * A right-to-left page.
	 *
	 * @return void
	 */
	public function test_right_to_left(): void {
		$html                            = $this->render();
		$GLOBALS['gslider_test_is_rtl'] = true;
		$this->assert_same( $html, $this->render(), 'A right-to-left page gets the same markup' );
		$GLOBALS['gslider_test_is_rtl'] = false;
	}

	/**
	 * The file block.json names.
	 *
	 * @return void
	 */
	public function test_render_file(): void {
		$print = static function ( $attributes ) {
			$content = '';
			$block   = null;
			ob_start();
			include ABSPATH . 'src/blocks/before-after/render.php';
			return ob_get_clean();
		};
		$this->assert_same( $this->render(), $print( array( 'items' => array( self::BY_URL ) ) ), 'render.php prints what the renderer returns' );
		$this->assert_same( '', $print( null ), 'render.php prints nothing without attributes' );
	}

	/**
	 * The normal form keeps a space that shows on the page, and no other. The same pairs as in src/test/markupForm.js.
	 *
	 * @return void
	 */
	public function test_markup_form(): void {
		foreach (
			array(
				'<p>Photo by <a>Ann</a></p>'  => '<p>Photo by<a>Ann</a></p>',
				'<p><a>Ann</a> took it</p>'   => '<p><a>Ann</a>took it</p>',
				'<p>by<a> Ann</a></p>'        => '<p>by<a>Ann</a></p>',
				'<p><a>Ann </a>took it</p>'   => '<p><a>Ann</a>took it</p>',
				'<p><b>a</b> <i>b</i></p>'    => '<p><b>a</b><i>b</i></p>',
				'<p><a><b>x</b> </a>y</p>'    => '<p><a><b>x</b></a>y</p>',
				'<p>x<a> <b>y</b></a></p>'    => '<p>x<a><b>y</b></a></p>',
			) as $spaced => $joined
		) {
			$form = $this->markup_form( $spaced, array() );
			$this->assert_true( $form !== $this->markup_form( $joined, array() ), "A space at an inline element counts: {$spaced}" );
			$this->assert_same( $form, $this->markup_form( str_replace( ' ', " \n\t", $spaced ), array() ), 'More white space is the same as one space' );
		}
		$this->assert_same( "<p>\nOne \n<b>\ntwo\n</b>\n<br>\nthree\n</p>\n<hr>\n", $this->markup_form( '<p>One <b>two</b><br/>three</p><!-- note --><hr>', array() ), 'One tag or text per line' );
		$this->assert_same( "<p>\na b\n</p>\n<div>\n<p>\n\u{a0}\n</p>\n</div>\n", $this->markup_form( "<p> \n a \t b </p> <div> <p>\u{a0}</p>\n</div>", array() ), 'Other text is trimmed, a no-break space stays' );
	}

	/**
	 * Two images side by side: no control, one shape for both, and the width each one has.
	 *
	 * @return void
	 */
	public function test_side_by_side(): void {
		$side = array( 'compareType' => 'sideBySide' );
		$html = $this->render( array(), array( 'afterLabel' => '<b>New</b>' ) + $side );
		$this->assert_same(
			'<div class="gslider-before-after-wrapper is-preset-slider has-layout-classic is-type-side-by-side wp-block-gslider-blocks-before-after">'
			. '<figure class="gslider-before-after"><div class="gslider-before-after-frame">'
			. '<div class="gslider-before-after-side is-before"><span class="gslider-before-after-label is-before">Before</span>' . $this->image( $html, 'before' ) . '</div>'
			. '<div class="gslider-before-after-side is-after"><span class="gslider-before-after-label is-after">&lt;b&gt;New&lt;/b&gt;</span>' . $this->image( $html, 'after' ) . '</div>'
			. '</div></figure></div>',
			$html,
			'Each image is below its label, the before image first, and nothing else is printed'
		);
		$this->assert_true( false === strpos( $this->render( array(), array( 'showLabels' => false ) + $side ), 'gslider-before-after-label' ), 'Without labels there is none' );
		$this->assert_same( 2, preg_match_all( '~<img [^>]*><span class="gslider-before-after-watermark is-bottom-end" aria-hidden="true">Studio</span></div>~', $this->render( array(), array( 'watermarkType' => 'text', 'watermarkText' => 'Studio' ) + $side ) ), 'Each image has the watermark' );
		$this->assert_true( false !== strpos( $this->render( array(), array( 'sideStack' => false ) + $side ), ' is-type-side-by-side is-side-row ' ), 'A class keeps the images in a row on a phone' );
		$this->assert_true( false === strpos( $this->render( array(), array( 'sideStack' => false ) ), 'is-side-row' ), 'A wipe has no such class' );

		$GLOBALS['gslider_test_attachments'] = array(
			12 => array(
				'url'    => 'https://example.com/wide.jpg',
				'width'  => 1600,
				'height' => 800,
			),
			13 => array(
				'url'    => 'https://example.com/after.jpg',
				'width'  => 1200,
				'height' => 1200,
				'sizes'  => array(
					'medium' => array(
						'url'    => 'https://example.com/after-medium.jpg',
						'width'  => 300,
						'height' => 200,
					),
				),
			),
			14 => array(
				'url'    => 'https://example.com/drawing.svg',
				'width'  => 0,
				'height' => 0,
			),
		);

		$ratio = function ( $id, $more = array() ) use ( $side ) {
			preg_match( '/gslider-before-after-frame" style="([^"]*)"/', $this->render( array( 'afterId' => $id ), $more + $side ), $match );
			return $match[1] ?? '';
		};
		$this->assert_same( '--gslider-ba-ratio:1200 / 1200', $ratio( 13 ), 'Both images take the shape of the after image' );
		$this->assert_same( '--gslider-ba-ratio:300 / 200', $ratio( 13, array( 'imageSize' => 'medium' ) ), 'The shape of the chosen file' );
		$this->assert_same( '', $ratio( 14 ), 'An image without a size leaves the shape to the stylesheet' );
		$this->assert_same( '', $ratio( 0 ), 'And so does an image by address' );

		$sizes = function ( $which, $more = array(), $item = array( 'beforeId' => 12, 'afterId' => 13 ) ) use ( $side ) {
			preg_match( '/ sizes="([^"]*)"/', $this->image( $this->render( $item, $more + $side ), $which ), $match );
			return $match[1] ?? null;
		};
		$this->assert_same( 'auto, (max-width: 767px) 100vw, 50vw', $sizes( 'after' ), 'An image has half of the frame, and all of it on a phone' );
		$this->assert_same( 'auto, 50vw', $sizes( 'after', array( 'sideStack' => false ) ), 'In a row it has half of it everywhere' );
		$this->assert_same( '(max-width: 767px) 200vw, 100vw', $sizes( 'before' ), 'An image that is cut to the shape of the other is wider' );
		$this->assert_same( 'auto, (max-width: 767px) 100vw, 50vw', $sizes( 'before', array( 'imageFit' => 'contain' ) ), 'Contain cuts none' );
		$this->assert_same( 'auto, (max-width: 767px) min(100vw, 600px), min(50vw, 300px)', $sizes( 'after', array( 'frameMaxWidth' => array( 'Desktop' => 600 ) ) ), 'A largest width counts for the frame' );
		$this->assert_same( '(max-width: 767px) 134vw, 67vw', $sizes( 'before', array(), array( 'beforeId' => 12 ) ), 'Without a size of the after image the shape is 3 to 2' );
		$GLOBALS['gslider_test_attachments'] = array();
	}

	/**
	 * One image and the same image with a filter: a wipe of the after image.
	 *
	 * @return void
	 */
	public function test_filter(): void {
		$GLOBALS['gslider_test_attachments'] = array(
			12 => array(
				'url'    => 'https://example.com/library-before.jpg',
				'alt'    => 'Old',
				'width'  => 900,
				'height' => 900,
			),
			13 => array(
				'url'    => 'https://example.com/library-after.jpg',
				'alt'    => 'New',
				'width'  => 1600,
				'height' => 900,
				'sizes'  => array(
					'medium' => array(
						'url'    => 'https://example.com/library-after-800.jpg',
						'width'  => 800,
						'height' => 450,
					),
				),
			),
		);
		$filter = array( 'compareType' => 'filter' );
		$same   = array(
			'afterId'    => 13,
			'afterFocus' => array(
				'x' => 20,
				'y' => 70,
			),
		);
		$stored = array(
			'beforeId'     => 12,
			'beforeAlt'    => 'Typed',
			'beforeCredit' => 'Somebody',
		);
		$html   = $this->render( $stored + $same, array( 'imageSize' => 'medium' ) + $filter );
		$before = $this->image( $html, 'before' );
		$after  = $this->image( $html, 'after' );
		$this->assert_true( false !== strpos( $after, 'alt="New"' ) && false !== strpos( $after, 'srcset="https://example.com/library-after-800.jpg' ), 'The after image is as in a wipe' );
		$this->assert_same( str_replace( array( 'is-after', 'alt="New"' ), array( 'is-before', 'alt=""' ), $after ), $before, 'The before image is the same one without a text, also when the item has another' );
		$this->assert_true( false === strpos( $html, 'Somebody' ), 'The credit of the image that does not show is left out' );

		$wipe = $this->render( array( 'beforeUrl' => 'https://example.com/after.jpg' ) );
		foreach ( array( '', null, 7 ) as $url ) {
			$this->assert_same( str_replace( 'is-type-wipe', 'is-type-filter', $wipe ), $this->render( array( 'beforeUrl' => $url ), $filter ), 'One image is enough, and the rest is a wipe: ' . json_encode( $url ) );
		}
		$this->assert_same( '', $this->render( array( 'afterUrl' => '' ), $filter ), 'The before image alone is none' );
		$GLOBALS['gslider_test_attachments'] = array();
	}

	/**
	 * The type of comparison. A wipe prints what it printed before there were types.
	 *
	 * @return void
	 */
	public function test_compare_type(): void {
		$wipe = $this->render();
		foreach ( array( 'wipe', '', 'Fade', 'slide', 'Switch', 7, true, null, array( 'fade' ) ) as $type ) {
			$this->assert_same( $wipe, $this->render( array(), array( 'compareType' => $type ) ), 'A wipe is unchanged: ' . json_encode( $type ) );
		}

		$settings = array(
			'swapSides'   => true,
			'handleShape' => 'pill',
			'moveOn'      => 'hover',
		);
		$this->assert_same( str_replace( 'is-type-wipe', 'is-type-diagonal', $this->render( array(), $settings ) ), $this->render( array(), $settings + array( 'compareType' => 'diagonal' ) ), 'A diagonal has the markup of a wipe, with its own class' );
		foreach ( array( 'arc' => 'arc', 'wave' => 'wave', '' => 'wave', 'zigzag' => 'wave' ) as $shape => $class ) {
			$this->assert_same( str_replace( 'is-type-wipe', 'is-type-curve is-curve-' . $class, $this->render( array(), $settings ) ), $this->render( array(), $settings + array( 'compareType' => 'curve', 'curveShape' => $shape ) ), 'A curve has the markup of a wipe, with its own class and that of its shape: ' . $shape );
		}
		$this->assert_true( false === strpos( $this->render( array(), array( 'curveShape' => 'arc' ) ), 'is-curve' ), 'A wipe has no class for a shape' );

		$fade = $this->render( array(), array( 'compareType' => 'fade' ) );
		$frame = strstr( $fade, '</div>', true );
		$under = (string) strstr( $fade, '</div>' );
		$this->assert_true( false !== strpos( $frame, 'aria-hidden="true">50% before</span>' ) && false === strpos( $frame, '<input' ), 'The text is on the picture, and the range input is not' );
		$this->assert_true( 1 === preg_match( '~^</div><div class="gslider-before-after-ends[^"]*"><button type="button" class="gslider-before-after-end is-before">Before</button><button type="button" class="gslider-before-after-end is-after">After</button></div><input type="range" ~', $under ), 'Under the frame are two buttons, then the range input' );
		$this->assert_same( 0, preg_match( '/gslider-before-after-(divider|handle|label)/', $fade ), 'Nothing is printed for the divider, the handle and the labels of a wipe' );
		$buttons = $this->render( array(), array( 'compareType' => 'switch' ) );
		$hold    = $this->render( array(), array( 'compareType' => 'switch', 'switchMode' => 'hold' ) );
		foreach ( array( 'buttons', '', 'Hold', 7, true, array( 'hold' ) ) as $mode ) {
			$this->assert_same( $buttons, $this->render( array(), array( 'compareType' => 'switch', 'switchMode' => $mode ) ), 'A switch has buttons: ' . json_encode( $mode ) );
		}
		$this->assert_same( 2, substr_count( $buttons, '<button type="button" aria-pressed=' ), 'A switch has two buttons' );
		$this->assert_true( strpos( $buttons, '</button></div><div class="gslider-before-after-frame">' ) > 0, 'They stand above the frame' );
		$this->assert_true( 1 === substr_count( $hold, '<button' ) && strpos( $hold, '</div><button type="button" class="gslider-before-after-hold' ) > 0, 'Press and hold has one button, below the frame' );
		$this->assert_same( 0, preg_match( '/<input|gslider-before-after-(range|divider|handle)|--gslider-ba-start/', $buttons . $hold ), 'A switch is no slider and has no start position' );
		$typed = $this->render( array(), array( 'compareType' => 'switch', 'showLabels' => false, 'beforeLabel' => '<i>2019' ) );
		$this->assert_true( strpos( $typed, 'aria-pressed="true">&lt;i&gt;2019</button>' ) > 0 && false === strpos( $typed, 'gslider-before-after-label' ), 'Its buttons have the typed words, escaped, also without labels' );
		$this->assert_same( strstr( (string) strstr( $wipe, 'min="0"' ), '>', true ), strstr( (string) strstr( $fade, 'min="0"' ), '>', true ), 'The range input has the same value, name and value text' );
	}

	/**
	 * Three images: two dividers with a control each, and a wipe without the middle image.
	 *
	 * @return void
	 */
	public function test_three_images(): void {
		$item = array(
			'beforeAlt'    => 'Old',
			'middleUrl'    => 'https://example.com/middle.jpg',
			'middleAlt'    => 'Half "done"',
			'middleFocus'  => array( 'x' => 20, 'y' => 80 ),
			'middleCredit' => 'Bo <b>',
			'afterAlt'     => 'New',
		);
		$html = $this->render(
			$item,
			array(
				'compareType'   => 'three',
				'startPosition' => array( 'Desktop' => 10, 'Tablet' => 20, 'Mobile' => 90 ),
				'middleLabel'   => '<i>2021</i>',
				'afterLabel'    => '2024',
				'moveOn'        => 'hover',
			)
		);
		$this->assert_true( 0 === strpos( $html, '<div class="gslider-before-after-wrapper is-preset-slider has-layout-classic is-type-three wp-block-' ), 'It has the class of its type, and none for a hover' );
		$this->assert_true( false !== strpos( $html, 'style="--gslider-ba-start-desktop:33%;--gslider-ba-start-tablet:33%;--gslider-ba-start-mobile:33%;--gslider-ba-position-2:67%"' ), 'The dividers start at 33 and 67, whatever start is stored' );
		preg_match_all( '/<img[^>]* class="([^"]*)" alt="([^"]*)"/', $html, $images );
		$this->assert_same( array( 'Old', 'Half &quot;done&quot;', 'New' ), $images[2], 'Three images in their order, with their alt texts' );
		$this->assert_true( false !== strpos( $this->image( $html, 'middle' ), 'style="--gslider-ba-focus:20% 80%"' ), 'The middle image has its focus point' );
		$this->assert_true( false !== strpos( $html, '<span class="gslider-before-after-label is-middle">&lt;i&gt;2021&lt;/i&gt;</span>' ), 'The third label is escaped' );
		$this->assert_true( false !== strpos( $html, 'is-middle">&lt;i&gt;2021&lt;/i&gt;: Bo &lt;b&gt;</span>' ), 'The credit of the middle image has its label, and is escaped' );

		preg_match_all( '/<input type="range"[^>]*>(?=<div class="([^"]*)")/', $html, $inputs );
		$this->assert_same( array( 'gslider-before-after-divider', 'gslider-before-after-divider is-second' ), $inputs[1], 'Each control stands before its divider' );
		$this->assert_same(
			array(
				'<input type="range" class="gslider-before-after-range" min="0" max="62" step="1" autocomplete="off" value="33" aria-label="Divider between before and middle" aria-valuetext="Before ends at 33%" data-value-text="Before ends at {value}%">',
				'<input type="range" class="gslider-before-after-range" min="38" max="100" step="1" autocomplete="off" value="67" aria-label="Divider between middle and after" aria-valuetext="2024 starts at 67%" data-value-text="2024 starts at {value}%">',
			),
			$inputs[0],
			'Both controls have a name, their limits and a value text'
		);

		$plain = $this->render( $item, array( 'compareType' => 'three' ) );
		$this->assert_true( false !== strpos( $plain, 'is-middle">During</span>' ), 'Without a typed label the word is During' );
		$this->assert_same( 0, substr_count( $this->render( $item, array( 'compareType' => 'three', 'showLabels' => false ) ), 'gslider-before-after-label' ), 'The labels can be off' );

		// A stored attachment that is gone falls back to the address, and without one there is no middle image.
		$wipe = $this->render( array( 'middleCredit' => 'Bo' ), array( 'middleLabel' => '2021', 'moveOn' => 'hover' ) );
		foreach ( array( array(), array( 'middleId' => 999 ), array( 'middleUrl' => 'javascript:alert(1)' ) ) as $missing ) {
			$this->assert_same( $wipe, $this->render( $missing + array( 'middleCredit' => 'Bo' ), array( 'compareType' => 'three', 'middleLabel' => '2021', 'moveOn' => 'hover' ) ), 'Without a middle image it is a wipe: ' . json_encode( $missing ) );
		}
		$this->assert_same( $this->render(), $this->render( array_intersect_key( $item, array_flip( array( 'middleUrl', 'middleAlt', 'middleCredit' ) ) ) ), 'A wipe does not show a stored middle image' );
	}

	/**
	 * The type Spotlight has a lens with two inputs and a button, and nothing of the other types.
	 *
	 * @return void
	 */
	public function test_spotlight(): void {
		$html = $this->render( array(), array( 'compareType' => 'spotlight' ) );
		$this->assert_same( 1, preg_match( '~<div class="gslider-before-after-lens">(<input [^>]+>)(<input [^>]+>)</div></div><button type="button" class="gslider-before-after-reveal[^"]*" aria-pressed="false">Show whole picture</button></figure>~', $html, $parts ), 'The lens is in the frame with two inputs, and the button is under it' );
		foreach ( array( 'Lens, left to right', 'Lens, bottom to top' ) as $index => $name ) {
			$input = $parts[ $index + 1 ] ?? '';
			$this->assert_true( false !== strpos( $input, 'type="range"' ) && false !== strpos( $input, 'dir="ltr"' ) && false !== strpos( $input, 'aria-label="' . $name . '"' ), "There is a range input that no page mirrors: {$name}" );
		}
		$this->assert_same( 0, preg_match( '/gslider-before-after-(divider|handle|label|range|readout|end)|gslider-ba-start/', $html ), 'Nothing is printed for a divider, a handle, a label and a start position' );

		$block               = new WP_Block();
		$block->parsed_block = array( 'attrs' => array( 'labelFontFamily' => 'Lobster' ) );
		BeforeAfterRenderer::render( array( 'compareType' => 'spotlight' ), '', $block );
		$this->assert_same( array(), $block->parsed_block['attrs'], 'The font of labels that do not show is not loaded' );

		$GLOBALS['gslider_test_translations'] = array(
			'Lens, left to right' => 'A "<b>',
			'Show whole picture'  => '<i>All</i>',
		);
		$html                                 = $this->render( array(), array( 'compareType' => 'spotlight' ) );
		$GLOBALS['gslider_test_translations'] = array();
		$this->assert_true( false !== strpos( $html, 'aria-label="A &quot;&lt;b&gt;"' ) && false !== strpos( $html, '&lt;i&gt;All&lt;/i&gt;' ), 'Translations are escaped' );
	}

	/**
	 * The large view: a hidden button in the frame, and an empty dialog before the caption.
	 *
	 * @return void
	 */
	public function test_expand(): void {
		foreach ( array( array(), array( 'compareType' => 'fade' ), array( 'compareType' => 'switch' ), array( 'autoSweep' => true ), array( 'compareType' => 'diagonal' ), array( 'compareType' => 'three' ), array( 'compareType' => 'spotlight' ), array( 'compareType' => 'filter' ), array( 'compareType' => 'sideBySide' ) ) as $type ) {
			$item = array( 'captionHtml' => 'The kitchen', 'middleUrl' => 'https://example.com/middle.jpg' );
			$old  = $this->render( $item, $type );
			foreach ( array( false, 'true', 1, null, array( true ) ) as $value ) {
				$this->assert_same( $old, $this->render( $item, $type + array( 'showExpandButton' => $value ) ), 'Without the setting nothing is printed: ' . json_encode( $value ) );
			}

			$GLOBALS['gslider_test_translations'] = array(
				'Enlarge comparison'  => 'Large "<b>',
				'Enlarged comparison' => 'Big "<b>',
				'Close'               => 'Shut "<b>',
			);
			$html = $this->render( $item, $type + array( 'showExpandButton' => true ) );
			$GLOBALS['gslider_test_translations'] = array();

			$found = array();
			$this->assert_same( 1, preg_match( '~<button type="button" class="gslider-before-after-expand" aria-haspopup="dialog" aria-label="Large &quot;&lt;b&gt;" hidden>.*?</button>~', $html, $found ), 'The button is hidden until the script shows it, and its name is escaped' );
			$button = $found[0] ?? '';
			$this->assert_same( 1, preg_match( '~<dialog class="gslider-before-after-dialog swiper-no-swiping" aria-label="Big &quot;&lt;b&gt;"><button type="button" class="gslider-before-after-close" aria-label="Shut &quot;&lt;b&gt;">.*?</button></dialog>(?=<figcaption)~', $html, $found ), 'The dialog has only a button and stands before the caption' );
			$this->assert_same( $old, str_replace( array( $button, $found[0] ?? '' ), '', $html ), 'All the rest is as before' );
			$this->assert_same( 1, preg_match( '~is-after"[^>]*>' . preg_quote( $button, '~' ) . '~', $html ), 'The button follows the images in the frame' );
		}

		$html = $this->render( array(), array( 'compareType' => 'sideBySide', 'swapSides' => true, 'showExpandButton' => true ) );
		$this->assert_same( 1, preg_match( '~is-before"[^>]*><button[^>]*expand~', $html ), 'Swapped images have the button in their end corner too' );
	}

	/**
	 * The large view of one of several cases has a head, that of the only one is as before.
	 *
	 * @return void
	 */
	public function test_expand_cases(): void {
		$item = array(
			'beforeUrl' => 'https://example.com/before.jpg',
			'afterUrl'  => 'https://example.com/after.jpg',
		);
		$dialogs = static function ( array $attributes, array ...$items ) use ( $item ): array {
			$items = array_map(
				static function ( array $more ) use ( $item ): array {
					return $more + $item;
				},
				$items
			);
			preg_match_all( '~<dialog.*?</dialog>~', BeforeAfterRenderer::render( $attributes + array( 'blockId' => 'gslider-x"1', 'showExpandButton' => true, 'items' => $items ) ), $found );
			return $found[0];
		};
		$alone = $dialogs( array(), array() );
		$this->assert_same( $alone, $dialogs( array( 'collectionLayout' => 'grid' ), array( 'title' => 'Hall' ) ), 'The only case has the dialog without a head' );
		$this->assert_same( $alone, $dialogs( array(), array( 'title' => 'Hall' ), array( 'afterUrl' => '' ) ), 'So has the only one with both images' );

		$GLOBALS['gslider_test_translations'] = array(
			'Previous case'      => 'Back "<b>',
			'Next case'          => 'On "<b>',
			'Case %1$d of %2$d' => 'Nr. %1$d/%2$d <b>',
		);
		$cases = array( array( 'title' => 'A &lt;i>hall&lt;/i> <u>x</u>', 'eyebrow' => 'Town & sea' ), array() );
		foreach ( array( 'stack', 'grid', 'carousel', 'unknown' ) as $layout ) {
			$found = $dialogs( array( 'collectionLayout' => $layout ), ...$cases );
			$this->assert_same( 2, count( $found ), "$layout: each case has its own dialog" );
			$this->assert_same( 1, preg_match( '~^<dialog class="gslider-before-after-dialog has-head swiper-no-swiping" aria-labelledby="gslider-x1-large-1"><div class="gslider-before-after-dialog-head"><div class="gslider-before-after-dialog-name"><p class="gslider-before-after-dialog-eyebrow">Town &amp; sea</p><h2 class="gslider-before-after-dialog-title" id="gslider-x1-large-1">A &lt;i&gt;hall&lt;/i&gt; [^<]*</h2></div><button~', $found[0] ), "$layout: the title names the dialog and is text" );
			$this->assert_true( false !== strpos( $found[1], 'aria-labelledby="gslider-x1-large-2"><div class="gslider-before-after-dialog-head"><div class="gslider-before-after-dialog-name"><h2 class="gslider-before-after-dialog-title" id="gslider-x1-large-2">Nr. 2/2 &lt;b&gt;</h2></div>' ), "$layout: without a title it is the place" );
			$steps = 'carousel' === $layout ? 0 : 1;
			$this->assert_same( $steps, preg_match( '~</div><button type="button" class="gslider-before-after-previous" aria-label="Back &quot;&lt;b&gt;">.*?</button><button type="button" class="gslider-before-after-next" aria-label="On &quot;&lt;b&gt;">.*?</button><button type="button" class="gslider-before-after-close"~', $found[0] ), "$layout: the buttons to the other cases" );
			$this->assert_same( 1 + 2 * $steps, substr_count( $found[0], '<button' ), "$layout: no other button" );
		}
		$GLOBALS['gslider_test_translations'] = array();
	}

	/**
	 * Two video files take the place of the images, and nothing else does.
	 *
	 * @return void
	 */
	public function test_videos(): void {
		$files = array(
			'beforeVideoUrl' => 'https://example.com/a.mp4?x=1&y=2',
			'afterVideoUrl'  => 'https://example.com/b.webm',
		);
		$old   = $this->render( array( 'beforeAlt' => 'Flat "<b>' ) );

		$GLOBALS['gslider_test_translations'] = array(
			'Play videos'  => 'Start "<b>',
			'Pause videos' => 'Stop "<b>',
		);
		$html = $this->render( $files + array( 'beforeAlt' => 'Flat "<b>' ) );
		$GLOBALS['gslider_test_translations'] = array();
		$this->assert_true( false === strpos( $html, '<img' ), 'No image is left' );
		$this->assert_true( false !== strpos( $html, '<video src="https://example.com/a.mp4?x=1&#038;y=2" class="gslider-before-after-image is-before" poster="https://example.com/before.jpg" aria-label="Flat &quot;&lt;b&gt;" muted playsinline preload="metadata"></video>' ), 'The before video has its image as the poster and the alt text as its name' );
		$this->assert_true( false !== strpos( $html, '<video src="https://example.com/b.webm" class="gslider-before-after-image is-after" poster="https://example.com/after.jpg" aria-hidden="true" muted playsinline preload="metadata"></video>' ), 'A video without a text is decoration' );
		$this->assert_true( false !== strpos( $html, '<button type="button" class="gslider-before-after-play" aria-label="Start &quot;&lt;b&gt;" data-label-play="Start &quot;&lt;b&gt;" data-label-pause="Stop &quot;&lt;b&gt;" hidden>' ), 'The button is hidden until the script shows it, and its names are escaped' );
		$rest = static function ( string $markup ): string {
			return (string) preg_replace( '~<video.*?</video>|<button.*?</button>|<img[^>]*>~', '', $markup );
		};
		$this->assert_same( $rest( $old ), $rest( $html ), 'All the rest is as before' );

		$cases = json_decode( $this->read_file( ABSPATH . 'src/blocks/before-after/test/fixtures/markup/cases.json' ), true );
		$lists = array_values( array_filter( array_column( $cases, 'isVideoFile' ) ) );
		$this->assert_same( 1, count( $lists ), 'The list of addresses that the JavaScript test reads too' );
		foreach ( array( 'beforeVideoUrl', 'afterVideoUrl' ) as $key ) {
			foreach ( $lists[0] as $address => $is_file ) {
				$html = $this->render( array( $key => $address ) + $files );
				$this->assert_same( $is_file ? 2 : 0, substr_count( $html, '<video ' ), 'Videos with this address in ' . $key . ': ' . $address );
			}
			foreach ( array( '', 'https://example.com/a.jpg', array( 'x' ), null ) as $wrong ) {
				$this->assert_same( $this->render(), $this->render( array( $key => $wrong ) + $files ), 'The images show with a wrong address in ' . $key . ': ' . json_encode( $wrong ) );
			}
		}

		foreach ( array_keys( CompareType::USES ) as $type ) {
			$item = array( 'middleUrl' => 'https://example.com/middle.jpg' );
			$type = array( 'compareType' => $type );
			$html = $this->render( $item + $files, $type );
			$moves = $this->render( $item + $files, $type + array( 'videoAutoplay' => true, 'videoLoop' => true ) );
			if ( CompareType::uses( $type['compareType'], 'video' ) ) {
				$this->assert_same( 2, substr_count( $html, '<video ' ), 'The type shows both videos: ' . $type['compareType'] );
				$frame = '<div class="gslider-before-after-frame swiper-no-swiping"';
				$this->assert_same( str_replace( $frame, $frame . ' data-video-autoplay="" data-video-loop=""', $html ), $moves, 'The two options are on the frame, and change nothing else: ' . $type['compareType'] );
				$this->assert_same( $html, $this->render( $item + $files, $type + array( 'videoAutoplay' => 1, 'videoLoop' => 'true' ) ), 'Without them nothing is added: ' . $type['compareType'] );
			} else {
				$this->assert_same( $this->render( $item, $type ), $html, 'The type shows its images: ' . $type['compareType'] );
				$this->assert_same( $html, $moves, 'Images have no option of videos: ' . $type['compareType'] );
			}
		}
		$loop = $this->render( $files, array( 'videoLoop' => true ) );
		$this->assert_true( false !== strpos( $loop, ' data-video-loop=""' ) && false === strpos( $loop, 'data-video-autoplay' ), 'Each option is there alone' );
		$this->assert_same( 2, substr_count( $this->render( $files, array( 'compareType' => 'three' ) ), '<video ' ), 'Three images without the middle one are a wipe, also with videos' );
	}

	/**
	 * The markup cases that the JavaScript test of the editor preview checks too.
	 *
	 * @return void
	 */
	public function test_editor_preview_markup(): void {
		$folder = ABSPATH . 'src/blocks/before-after/test/fixtures/markup/';
		$cases  = json_decode( $this->read_file( $folder . 'cases.json' ), true );
		$this->assert_true( is_array( $cases ) && array() !== $cases, 'cases.json has markup cases' );

		// Without one, a type that PHP does not print would pass as a wipe.
		$with_case = array_map(
			static function ( array $case ): string {
				return CompareType::resolve( $case['attributes'] );
			},
			$cases
		);
		foreach ( array_keys( json_decode( $this->read_file( dirname( $folder ) . '/compareTypes.json' ), true ) ) as $type ) {
			$this->assert_true( in_array( $type, $with_case, true ), "There is a markup case of the type {$type}" );
		}

		// The media library adds the first four on the page only; the fifth is of the stub above. The editor starts Swiper itself.
		$left_out = array(
			'img' => array( 'srcset', 'sizes', 'width', 'height', 'data-size' ),
			'div'    => array( 'data-swiper-settings', 'hidden', 'data-categories', 'data-slide-index' ),
			'button' => array( 'data-category' ),
		);
		foreach ( $cases as $case ) {
			$GLOBALS['gslider_test_attachments'] = $case['media'] ?? array();
			$html = BeforeAfterRenderer::render( $case['attributes'] );
			if ( ! isset( $case['attributes']['presetStyle'] ) && ! isset( $case['attributes']['presetLayout'] ) ) {
				$this->assert_true(
					1 === preg_match( '/^<div class="gslider-before-after-wrapper( gslider-before-after-[a-z0-9]+)? is-preset-slider has-layout-classic is-type-/', $html )
						&& 2 === preg_match_all( '/is-preset-|has-layout-/', $html ),
					"The classes of the default preset are there once, after the block ID: {$case['name']}"
				);
			}
			// A sample would say the two classes again and again. The check above has them.
			$html = str_replace( ' is-preset-slider has-layout-classic', '', $html );
			$this->assert_same(
				$this->read_file( $folder . ( $case['sameAs'] ?? $case['name'] ) . '.html' ),
				$this->markup_form( $html, $left_out ),
				"The page has the markup of the editor preview: {$case['name']}"
			);
		}
		$GLOBALS['gslider_test_attachments'] = array();
	}

	/**
	 * Reads a file, or stops the run without it.
	 *
	 * @param string $path Path of the file.
	 * @return string Content.
	 */
	private function read_file( string $path ): string {
		$this->assert_true( is_file( $path ), basename( $path ) . ' is there' );
		return (string) file_get_contents( $path );
	}

	/**
	 * Brings markup into the normal form of src/test/helpers/markupForm.js, which lists its rules.
	 *
	 * @param string                  $html     Markup.
	 * @param array<string, string[]> $left_out Per tag name, the attributes that only one side knows.
	 * @return string The normal form, with a line break at the end.
	 */
	private function markup_form( string $html, array $left_out ): string {
		$previous_errors = libxml_use_internal_errors( true );
		$doc             = new DOMDocument();
		$doc->loadHTML( '<?xml encoding="utf-8" ?><div>' . $html . '</div>', LIBXML_NONET | LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD | LIBXML_NOERROR | LIBXML_NOWARNING );
		libxml_clear_errors();
		libxml_use_internal_errors( $previous_errors );

		$form = '';
		foreach ( $doc->getElementsByTagName( 'div' )->item( 0 )->childNodes as $node ) {
			$form .= $this->node_form( $node, $left_out );
		}
		return $form;
	}

	/**
	 * The normal form of a text: a space at its edge stays where it touches an inline element.
	 *
	 * @param DOMText $node Text.
	 * @return string Text, empty when it shows nothing.
	 */
	private function text_form( DOMText $node ): string {
		$is_inline = static function ( ?DOMNode $element ): bool {
			$tags = array( 'a', 'abbr', 'b', 'bdi', 'bdo', 'button', 'cite', 'code', 'del', 'em', 'i', 'img', 'input', 'ins', 'kbd', 'mark', 'q', 's', 'small', 'span', 'strong', 'sub', 'sup', 'svg', 'time', 'u' );
			return $element && in_array( strtolower( $element->nodeName ), $tags, true );
		};

		$text  = (string) preg_replace( '/[ \t\n\f\r]+/', ' ', $node->data );
		$start = $is_inline( $node->previousSibling ?? $node->parentNode );
		$end   = $is_inline( $node->nextSibling ?? $node->parentNode );
		if ( ' ' === $text ) {
			return $start && $end ? $text : '';
		}
		$text = $start ? $text : ltrim( $text, ' ' );
		return $end ? $text : rtrim( $text, ' ' );
	}

	/**
	 * The normal form of one node with all inside it.
	 *
	 * @param DOMNode                 $node     Node.
	 * @param array<string, string[]> $left_out Per tag name, the attributes that only one side knows.
	 * @return string Lines.
	 */
	private function node_form( DOMNode $node, array $left_out ): string {
		$single_spaced = static function ( string $text ): string {
			return trim( (string) preg_replace( '/[ \t\n\f\r]+/', ' ', $text ), ' ' );
		};
		$escaped       = static function ( string $text ): string {
			return htmlspecialchars( $text, ENT_COMPAT, 'UTF-8' );
		};

		if ( $node instanceof DOMText ) {
			$text = $this->text_form( $node );
			return '' === $text ? '' : $escaped( $text ) . "\n";
		}
		if ( ! $node instanceof DOMElement ) {
			return '';
		}

		$tag        = strtolower( $node->nodeName );
		$attributes = array();
		foreach ( $node->attributes as $attribute ) {
			$name  = strtolower( $attribute->nodeName );
			$value = (string) $attribute->nodeValue;
			if ( in_array( $name, $left_out[ $tag ] ?? array(), true ) ) {
				continue;
			}
			if ( 'class' === $name ) {
				$value = $single_spaced( $value );
			} elseif ( 'style' === $name ) {
				$value = implode( ';', array_filter( array_map( $single_spaced, explode( ';', $value ) ), 'strlen' ) );
			}
			$attributes[ $name ] = " {$name}=\"" . $escaped( $value ) . '"';
		}
		ksort( $attributes, SORT_STRING );

		$form = "<{$tag}" . implode( '', $attributes ) . ">\n";
		foreach ( $node->childNodes as $child ) {
			$form .= $this->node_form( $child, $left_out );
		}
		$void_tags = array( 'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr' );
		return in_array( $tag, $void_tags, true ) ? $form : $form . "</{$tag}>\n";
	}
}

try {
	( new BeforeAfterRendererTest() )->run_all_tests();
} finally {
	restore_error_handler();
}
