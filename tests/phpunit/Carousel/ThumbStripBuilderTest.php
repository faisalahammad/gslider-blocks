<?php
/**
 * Unit tests for GSlider\Carousel\ThumbStripBuilder.
 *
 * Verifies the item markup (active state, slide index, image or placeholder,
 * escaped label and meta), the strip wrapper with the caller's class and
 * label, and the empty strip across PHP 7.4 through 8.5.
 *
 * @package GSlider\Tests\Carousel
 */

require_once dirname( __DIR__ ) . '/stubs/wp-kses-escaping.php';
require_once dirname( __DIR__ ) . '/bootstrap.php';

set_error_handler(
	static function ( $severity, $message, $file, $line ) {
		if ( ! ( error_reporting() & $severity ) ) {
			return false;
		}
		fwrite( STDERR, "FAIL: PHP warning {$message} in {$file}:{$line}\n" );
		exit( 1 );
	}
);

require_once ABSPATH . 'includes/Carousel/ThumbStripBuilder.php';

use GSlider\Carousel\ThumbStripBuilder;

/**
 * Test class for GSlider\Carousel\ThumbStripBuilder.
 *
 * @package GSlider\Tests\Carousel
 */
class ThumbStripBuilderTest {

	/**
	 * Asserts strict identity (`===`) between expected and actual values.
	 *
	 * @param mixed  $expected Expected value.
	 * @param mixed  $actual   Actual value.
	 * @param string $message  Assertion description.
	 * @return void
	 */
	public function assert_same( $expected, $actual, string $message ): void {
		if ( $expected !== $actual ) {
			fwrite( STDERR, "FAIL: {$message}\nExpected: " . var_export( $expected, true ) . "\nActual: " . var_export( $actual, true ) . "\n" );
			exit( 1 );
		}
		fwrite( STDOUT, "OK: {$message}\n" );
	}

	/**
	 * Runs all unit test cases for ThumbStripBuilder.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		fwrite( STDOUT, "=== GSlider Carousel ThumbStripBuilder Unit Tests ===\n\n" );
		$this->test_render_item_full_markup();
		$this->test_render_item_placeholder_escaping_and_missing_meta();
		$this->test_render_wraps_items_with_class_and_label();
		$this->test_render_without_items_is_empty();
		fwrite( STDOUT, "\nAll ThumbStripBuilder unit tests passed successfully!\n" );
	}

	/**
	 * The first item is active and carries its image, label and meta line.
	 *
	 * @return void
	 */
	public function test_render_item_full_markup(): void {
		$this->assert_same(
			'            <div class="swiper-slide gslider-newsroom-queue-item swiper-slide-thumb-active" role="button" tabindex="0" data-slide-index="0">' . "\n"
			. '                <div class="gslider-queue-active-indicator" aria-hidden="true"></div>' . "\n"
			. '                <div class="gslider-queue-thumb"><img src="https://example.org/a.jpg" alt="" /></div>' . "\n"
			. '                <div class="gslider-queue-content">' . "\n"
			. '                    <h4 class="gslider-queue-title">Blue Hoodie</h4>' . "\n"
			. '                    <span class="gslider-queue-meta">$45.00</span>' . "\n"
			. '                </div>' . "\n"
			. '            </div>' . "\n",
			ThumbStripBuilder::render_item(
				array(
					'image' => '<img src="https://example.org/a.jpg" alt="" />',
					'label' => 'Blue Hoodie',
					'meta'  => '$45.00',
				),
				0
			),
			'The first item is an active button with its image, label and meta'
		);
	}

	/**
	 * Without an image a placeholder shows; text is escaped; a missing meta prints no line.
	 *
	 * @return void
	 */
	public function test_render_item_placeholder_escaping_and_missing_meta(): void {
		$html = ThumbStripBuilder::render_item(
			array(
				'image' => '',
				'label' => 'Sale <script>alert(1)</script> "now"',
			),
			3
		);

		$this->assert_same( false, strpos( $html, 'swiper-slide-thumb-active' ), 'Only the first item starts active' );
		$this->assert_same( true, false !== strpos( $html, 'data-slide-index="3"' ), 'The item names its slide index' );
		$this->assert_same( true, false !== strpos( $html, '<svg class="gslider-queue-placeholder-svg"' ), 'An empty image prints the placeholder' );
		$this->assert_same( false, strpos( $html, '<script>' ), 'The label cannot inject markup' );
		$this->assert_same( true, false !== strpos( $html, '<h4 class="gslider-queue-title">Sale &lt;script&gt;alert(1)&lt;/script&gt; &quot;now&quot;</h4>' ), 'The label is escaped' );
		$this->assert_same( false, strpos( $html, 'gslider-queue-meta' ), 'A missing meta prints no meta line' );

		$this->assert_same(
			true,
			false !== strpos( ThumbStripBuilder::render_item( array( 'label' => 'x', 'meta' => '<b>2</b>' ), 1 ), '<span class="gslider-queue-meta">&lt;b&gt;2&lt;/b&gt;</span>' ),
			'The meta line is escaped'
		);
		$this->assert_same(
			true,
			false !== strpos( ThumbStripBuilder::render_item( array( 'label' => 'x', 'meta' => '' ), 1 ), '<span class="gslider-queue-meta"></span>' ),
			'An empty meta string still prints its line, as the post strip always has one'
		);
		$this->assert_same(
			true,
			false !== strpos( ThumbStripBuilder::render_item( array(), 2 ), '<h4 class="gslider-queue-title"></h4>' ),
			'An item without fields still renders'
		);
	}

	/**
	 * The strip uses the caller's class and label, and keeps the slide indexes of its items.
	 *
	 * @return void
	 */
	public function test_render_wraps_items_with_class_and_label(): void {
		$html = ThumbStripBuilder::render(
			array(
				0 => array( 'label' => 'One' ),
				1 => array( 'label' => 'Two' ),
			),
			'gslider-product-thumbs swiper',
			'Product "thumbnails"'
		);

		$this->assert_same( 0, strpos( $html, '    <aside class="gslider-product-thumbs swiper" aria-label="Product &quot;thumbnails&quot;">' . "\n" . '        <div class="swiper-wrapper">' . "\n" ), 'The strip opens with the class and escaped label passed in' );
		$this->assert_same( 2, substr_count( $html, 'gslider-newsroom-queue-item' ), 'Every item is printed' );
		$this->assert_same( true, false !== strpos( $html, 'data-slide-index="1"' ), 'The second item moves to slide 1' );
		$this->assert_same( true, '        </div>' . "\n" . '    </aside>' . "\n" === substr( $html, -strlen( '        </div>' . "\n" . '    </aside>' . "\n" ) ), 'The strip closes its wrapper and aside' );
	}

	/**
	 * No items, no strip.
	 *
	 * @return void
	 */
	public function test_render_without_items_is_empty(): void {
		$this->assert_same( '', ThumbStripBuilder::render( array(), 'gslider-post-thumbs swiper', 'Post thumbnails' ), 'An empty list prints nothing' );
	}
}

try {
	( new ThumbStripBuilderTest() )->run_all_tests();
	exit( 0 );
} catch ( \Throwable $e ) {
	fwrite( STDERR, 'FAIL: Uncaught exception: ' . $e->getMessage() . "\n" );
	exit( 1 );
}
