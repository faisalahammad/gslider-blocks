<?php
/**
 * Unit tests for GSlider\Blocks\ImageSlider\FilteredStyle.
 *
 * Runs with StyleGenerator, which cleans the style afterwards.
 *
 * @package GSlider\Tests\Blocks\ImageSlider
 */

require_once dirname( __DIR__, 2 ) . '/bootstrap.php';
require_once ABSPATH . 'includes/Interfaces/Registrable.php';
require_once ABSPATH . 'includes/Traits/SingletonTrait.php';
require_once ABSPATH . 'includes/Utils/CssSanitizer.php';
require_once ABSPATH . 'includes/Classes/StyleGenerator.php';
require_once ABSPATH . 'includes/Blocks/ImageSlider/FilteredStyle.php';

use GSlider\Blocks\ImageSlider\FilteredStyle;
use GSlider\Classes\StyleGenerator;
use GSlider\Interfaces\Registrable;

/**
 * Test class for GSlider\Blocks\ImageSlider\FilteredStyle.
 */
class FilteredStyleTest {

	const ID = 'gslider-image-slider-55f053de';

	/**
	 * Assert two values are the same.
	 *
	 * @param mixed  $expected Expected.
	 * @param mixed  $actual   Actual.
	 * @param string $message  Message.
	 * @return void
	 */
	private function assert_same( $expected, $actual, string $message ): void {
		if ( $expected !== $actual ) {
			fwrite( STDERR, "FAIL: {$message}\nExpected: " . var_export( $expected, true ) . "\nActual: " . var_export( $actual, true ) . "\n" );
			exit( 1 );
		}
		fwrite( STDOUT, "OK: {$message}\n" );
	}

	/**
	 * A parsed block with a style.
	 *
	 * @param mixed  $style Value of blockStyle.
	 * @param string $name  Block name.
	 * @return array
	 */
	private function block( $style, string $name = 'gslider-blocks/image-slider' ): array {
		return array(
			'blockName'   => $name,
			'attrs'       => array(
				'blockId'    => self::ID,
				'blockStyle' => $style,
				'images'     => array( array( 'caption' => 'Tom &amp; Jerry &gt; all' ) ),
			),
			'innerBlocks' => array(),
			'innerHTML'   => '<p>a &amp; b &gt; c</p>',
		);
	}

	/**
	 * The style after the class.
	 *
	 * @param string $style Stored style.
	 * @return string
	 */
	private function decode( string $style ): string {
		return FilteredStyle::getInstance()->decode( $this->block( $style ) )['attrs']['blockStyle'];
	}

	/**
	 * The style as it is printed.
	 *
	 * @param string $style Style.
	 * @return string
	 */
	private function printed( string $style ): string {
		return StyleGenerator::getInstance()->sanitize_css( $style, self::ID );
	}

	/**
	 * Run all test methods in class.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		$this->test_registers();
		$this->test_decodes_what_wordpress_filtered();
		$this->test_decodes_in_one_pass();
		$this->test_leaves_the_rest_alone();
		$this->test_never_adds_a_tag();
		$this->test_can_be_switched_off();
		fwrite( STDOUT, "\nAll FilteredStyle tests passed.\n" );
	}

	/**
	 * The class is a service on render_block_data.
	 *
	 * @return void
	 */
	private function test_registers(): void {
		$service = FilteredStyle::getInstance();
		$this->assert_same( true, $service instanceof Registrable, 'It is a service' );
		$this->assert_same(
			true,
			false !== strpos( (string) file_get_contents( ABSPATH . 'includes/Plugin.php' ), 'FilteredStyle::class' ),
			'The plugin loads it'
		);

		$service->register();
		$this->assert_same(
			$this->block( '.a>.b{}' ),
			apply_filters( 'render_block_data', $this->block( '.a&gt;.b{}' ), array(), null ),
			'It runs on render_block_data and changes only the style'
		);
		remove_all_filters( 'render_block_data' );
	}

	/**
	 * A stored style of an Author is printed like that of an administrator.
	 *
	 * @return void
	 */
	private function test_decodes_what_wordpress_filtered(): void {
		$content = (string) file_get_contents( ABSPATH . 'src/blocks/image-slider/test/fixtures/content/1.2.3-icon-arrows.html' );
		preg_match( '/^<!-- wp:gslider-blocks\/image-slider (\{.*?\}) -->/s', $content, $parts );
		$style = json_decode( $parts[1], true )['blockStyle'];
		$this->assert_same( 3, substr_count( $style, '>' ), 'The saved style has three child selectors' );

		$filtered = str_replace( array( '&', '>' ), array( '&amp;', '&gt;' ), $style );
		$this->assert_same( false, $this->printed( $style ) === $this->printed( $filtered ), 'Filtered, it is printed differently' );
		$this->assert_same( $this->printed( $style ), $this->printed( $this->decode( $filtered ) ), 'Decoded, it is printed the same' );

		$url = '.' . self::ID . '{background:url(https://example.org/a.jpg?w=1&h=2)}';
		$this->assert_same( $url, $this->decode( str_replace( '&', '&amp;', $url ) ), 'An & in an address comes back' );
	}

	/**
	 * Only two entities, and each once.
	 *
	 * @return void
	 */
	private function test_decodes_in_one_pass(): void {
		$cases = array(
			'&amp;gt;'                     => '&gt;',
			'&amp;amp;'                    => '&amp;',
			'&amp;lt;'                     => '&lt;',
			'&amp;lt;/style&amp;gt;'       => '&lt;/style&gt;',
			'&lt;/style&gt;'               => '&lt;/style>',
			'&lt;style&gt;'                => '&lt;style>',
			'&#62; &#x3e; &#60; &quot; &GT;' => '&#62; &#x3e; &#60; &quot; &GT;',
		);
		foreach ( $cases as $stored => $expected ) {
			$this->assert_same( $expected, $this->decode( $stored ), "{$stored} gives {$expected}" );
		}
	}

	/**
	 * Everything that is not the filtered style of this block.
	 *
	 * @return void
	 */
	private function test_leaves_the_rest_alone(): void {
		$service = FilteredStyle::getInstance();
		$blocks  = array(
			'A style without entities'   => $this->block( '.a>.b{color:red}/* & é */' ),
			'An empty style'             => $this->block( '' ),
			'Another block of the plugin' => $this->block( '.a&gt;.b{}', 'gslider-blocks/logo-carousel' ),
			'A block of WordPress'       => $this->block( '.a&gt;.b{}', 'core/paragraph' ),
			'A style that is an array'   => $this->block( array( '.a&gt;.b{}' ) ),
			'A style that is a number'   => $this->block( 7 ),
			'A style that is null'       => $this->block( null ),
			'A block without a style'    => array(
				'blockName' => 'gslider-blocks/image-slider',
				'attrs'     => array(),
			),
			'A block without attributes' => array( 'blockName' => 'gslider-blocks/image-slider' ),
			'Text between blocks'        => array(
				'blockName' => null,
				'attrs'     => array(),
			),
			'Attributes of a wrong type' => array(
				'blockName' => 'gslider-blocks/image-slider',
				'attrs'     => 'x &gt; y',
			),
			'A value that is no block'   => null,
		);
		foreach ( $blocks as $name => $block ) {
			$this->assert_same( $block, $service->decode( $block ), "{$name} stays the same" );
		}
	}

	/**
	 * No text makes the printed style hold a "<" that it does not hold today.
	 *
	 * @return void
	 */
	private function test_never_adds_a_tag(): void {
		foreach ( array( '</style&gt;.x{}', '<b &gt; < c', '<!-- &gt;' ) as $style ) {
			$this->assert_same( $style, $this->decode( $style ), "{$style} has a tag of its own and stays the same" );
		}

		$parts = array( '<', '&lt;', '&amp;lt;', '&gt;', '&amp;gt;', '&amp;', '>', '/', '/*', '*/', '\\', 'style', 'script', '!--', '--', ' ', ';', '"', "'", '{', '}', '.' . self::ID . '{color:red}', '.' . self::ID . '{content:"', 'url(', ')', '@media (min-width:1px){' );
		mt_srand( 1425 );
		$changed = 0;
		for ( $i = 0; $i < 20000; $i++ ) {
			$style = '';
			for ( $n = mt_rand( 2, 14 ); $n > 0; $n-- ) {
				$style .= $parts[ mt_rand( 0, count( $parts ) - 1 ) ];
			}
			$decoded  = $this->decode( $style );
			$changed += $decoded === $style ? 0 : 1;
			$before   = $this->printed( $style );
			$after    = $this->printed( $decoded );
			if (
				substr_count( $decoded, '<' ) !== substr_count( $style, '<' ) ||
				substr_count( $after, '<' ) > substr_count( $before, '<' )
			) {
				$this->assert_same( $before, $after, "A new < in the printed style of: {$style}" );
			}
		}
		$this->assert_same( true, $changed > 1000, '20000 random styles, none printed with a new <' );
	}

	/**
	 * The filter gives the style of before.
	 *
	 * @return void
	 */
	private function test_can_be_switched_off(): void {
		$seen = array();
		add_filter(
			'gslider_decode_filtered_block_style',
			static function ( $decode, $block ) use ( &$seen ) {
				$seen[] = array( $decode, $block['blockName'] );
				return false;
			},
			10,
			2
		);
		$this->assert_same( '.a&gt;.b{}', $this->decode( '.a&gt;.b{}' ), 'With the filter set to false the style is the stored one' );
		$this->assert_same( array( array( true, 'gslider-blocks/image-slider' ) ), $seen, 'The filter gets true and the block' );
		$this->decode( '.a>.b{}' );
		$this->assert_same( 1, count( $seen ), 'and is not asked for a style without entities' );
		remove_all_filters( 'gslider_decode_filtered_block_style' );
	}
}

( new FilteredStyleTest() )->run_all_tests();
