<?php
/**
 * Unit tests for GSlider\Blocks\BeforeAfter\BeforeAfterRenderer.
 *
 * Verifies that:
 * 1. A comparison prints the wrapper, the frame, both images, the labels, the range input and the divider, in this order.
 * 2. The wrapper has the start position of each device, with a percent sign, and the sanitized ID and classes.
 * 3. The control is a native range input before the divider, and nothing has role="slider".
 * 4. A library image is printed by WordPress; its own alt text wins over the one of the library.
 * 5. An ID of 0 or a deleted attachment falls back to the stored address, without srcset and sizes.
 * 6. An item with a missing image prints nothing, and a block without a complete item is empty.
 * 7. An alt text, a class and a translated label with markup in them come out escaped, and a script address prints nothing.
 * 8. The markup is the same on a right-to-left page.
 * 9. render.php prints what the renderer returns.
 *
 * @package GSlider\Tests\Blocks
 */

$GLOBALS['gslider_test_is_rtl']       = false;
$GLOBALS['gslider_test_translations'] = array();
$GLOBALS['gslider_test_attachments']  = array();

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
 * Escaping stub for WordPress esc_html().
 *
 * @param string $text Text.
 * @return string Escaped text.
 */
function esc_html( $text ) {
	return htmlspecialchars( (string) $text, ENT_QUOTES, 'UTF-8' );
}

/**
 * Escaping stub for WordPress esc_attr().
 *
 * @param string $text Text.
 * @return string Escaped text.
 */
function esc_attr( $text ) {
	return htmlspecialchars( (string) $text, ENT_QUOTES, 'UTF-8' );
}

/**
 * Stub for WordPress esc_url(): drops a script address and escapes the rest.
 *
 * @param string $url Address.
 * @return string Escaped address.
 */
function esc_url( $url ) {
	return preg_match( '/^\s*javascript:/i', (string) $url ) ? '' : str_replace( array( '&', "'", '"', '<', '>', ' ' ), array( '&#038;', '&#039;', '', '', '', '%20' ), (string) $url );
}

/**
 * Stub for WordPress sanitize_html_class().
 *
 * @param string $classname Class name.
 * @return string Sanitized class name.
 */
function sanitize_html_class( $classname ) {
	return (string) preg_replace( '/[^A-Za-z0-9_-]/', '', (string) $classname );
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
	unset( $size );
	$image = $GLOBALS['gslider_test_attachments'][ $attachment_id ] ?? null;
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
	$html  = '<img' . ( $image[1] ? " width=\"{$image[1]}\"" : '' ) . ( $image[2] ? " height=\"{$image[2]}\"" : '' ) . ' src="' . $image[0] . '" srcset="' . $image[0] . ' 1200w" data-size="' . $size . '"';
	foreach ( $attr as $name => $value ) {
		$html .= ' ' . $name . '="' . esc_attr( $value ) . '"';
	}
	return $html . ' />';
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
require_once ABSPATH . 'includes/Carousel/WrapperBuilder.php';
require_once ABSPATH . 'includes/Blocks/BeforeAfter/ItemDefaults.php';
require_once ABSPATH . 'includes/Blocks/BeforeAfter/BeforeAfterRenderer.php';

use GSlider\Blocks\BeforeAfter\BeforeAfterRenderer;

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
		$this->test_library_images();
		$this->test_fallback();
		$this->test_missing_images();
		$this->test_image_of_a_side();
		$this->test_escaping();
		$this->test_right_to_left();
		$this->test_render_file();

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
			'<div class="gslider-before-after-wrapper gslider-before-after-1a2b3c4d is-type-wipe wp-block-gslider-blocks-before-after" style="--gslider-ba-start-desktop:50%;--gslider-ba-start-tablet:50%;--gslider-ba-start-mobile:50%">'
			. '<figure class="gslider-before-after">'
			. '<div class="gslider-before-after-frame">'
			. '<img src="https://example.com/before.jpg" class="gslider-before-after-image is-before" alt="" loading="lazy" decoding="async" draggable="false">'
			. '<img src="https://example.com/after.jpg" class="gslider-before-after-image is-after" alt="" loading="lazy" decoding="async" draggable="false">'
			. '<span class="gslider-before-after-label is-before">Before</span>'
			. '<span class="gslider-before-after-label is-after">After</span>'
			. '<input type="range" class="gslider-before-after-range" min="0" max="100" step="1" value="50" aria-label="Compare before and after" aria-valuetext="50% before" data-value-text="{value}% before">'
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
		$this->assert_true( false !== strpos( $html, 'class="gslider-before-after-wrapper gslider-before-after-1a2b3c4donclickx is-type-wipe mine script other wp-block-' ), 'The block ID and the custom classes are sanitized' );
		$this->assert_true( false !== strpos( $html, ' id="toppair"' ), 'The custom ID is sanitized' );

		$wrong = $this->render(
			array(),
			array(
				'blockId'     => array( 'x' ),
				'globalID'    => array( 'x' ),
				'globalClass' => 5,
			)
		);
		$this->assert_true( 0 === strpos( $wrong, '<div class="gslider-before-after-wrapper is-type-wipe wp-block-' ) && false === strpos( $wrong, ' id=' ), 'Attributes of another shape are left out' );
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
			'<img width="1200" height="800" src="https://example.com/library.jpg" srcset="https://example.com/library.jpg 1200w" data-size="full" class="gslider-before-after-image is-before" loading="lazy" decoding="async" draggable="false" alt="From the library" sizes="100vw" />',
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
		foreach ( array( array(), array( 'items' => array() ), array( 'items' => 'x' ), array( 'items' => array( 'x', null ) ) ) as $attributes ) {
			$this->assert_same( '', BeforeAfterRenderer::render( $attributes ), 'Nothing is printed for ' . json_encode( $attributes ) );
		}

		$html = BeforeAfterRenderer::render( array( 'items' => array( array( 'id' => 'half' ), self::BY_URL, self::BY_URL ) ) );
		$this->assert_same( 1, substr_count( $html, '<figure' ), 'The first complete item is printed, and only that one' );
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
}

try {
	( new BeforeAfterRendererTest() )->run_all_tests();
} finally {
	restore_error_handler();
}
