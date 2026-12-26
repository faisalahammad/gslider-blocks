<?php
/**
 * Unit tests for GSlider\Carousel\RuntimeLabels.
 *
 * @package GSlider\Tests\Carousel
 */

require_once dirname( __DIR__ ) . '/bootstrap.php';

if ( ! function_exists( 'wp_json_encode' ) ) {
	/**
	 * Stub for WordPress wp_json_encode().
	 *
	 * @param mixed $data    Data to encode.
	 * @param int   $options Flags of json_encode().
	 * @return string|false JSON.
	 */
	function wp_json_encode( $data, $options = 0 ) {
		return json_encode( $data, $options );
	}
}

require_once ABSPATH . 'includes/Carousel/WrapperAttribute.php';
require_once ABSPATH . 'includes/Carousel/RuntimeLabels.php';

use GSlider\Carousel\RuntimeLabels;

/**
 * Test class for GSlider\Carousel\RuntimeLabels.
 */
class RuntimeLabelsTest {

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
	 * A rule for the next arrow.
	 *
	 * @param string $to New name.
	 * @return array<int, array<string, string>>
	 */
	private function rule( string $to ): array {
		return array(
			array(
				'class' => 'arrow',
				'from'  => 'Next slide',
				'to'    => $to,
			),
		);
	}

	/**
	 * Run all test methods in class.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		$this->test_rename();
		$this->test_attach();
		echo "\nAll RuntimeLabels unit tests passed.\n";
	}

	/**
	 * Names of elements.
	 *
	 * @return void
	 */
	private function test_rename(): void {
		$html = '<div class="big arrow" aria-label="Next slide"></div>';
		$this->assert_same( '<div class="big arrow" aria-label="Weiter"></div>', RuntimeLabels::rename( $html, $this->rule( 'Weiter' ) ), 'A saved name is replaced, also with other classes' );
		$this->assert_same( str_repeat( '<div class="big arrow" aria-label="Weiter"></div>', 2 ), RuntimeLabels::rename( $html . $html, $this->rule( 'Weiter' ) ), 'So is a second one' );

		foreach (
			array(
				'another name'     => '<div class="arrow" aria-label="My next"></div>',
				'another class'    => '<div class="arrow-big" aria-label="Next slide"></div>',
				'no name'          => '<div class="arrow"></div>',
				'the text only'    => '<p class="arrow">Next slide</p>',
				'a style element'  => '<style>.arrow[aria-label="Next slide"] { color: red; }</style>',
				'an empty content' => '',
			) as $label => $same
		) {
			$this->assert_same( $same, RuntimeLabels::rename( $same, $this->rule( 'Weiter' ) ), "Unchanged with {$label}" );
		}
		$this->assert_same( $html, RuntimeLabels::rename( $html, array() ), 'Unchanged without rules' );
		$this->assert_same( $html, RuntimeLabels::rename( $html, $this->rule( 'Next slide' ) ), 'Unchanged in English' );

		$renamed = RuntimeLabels::rename( $html, $this->rule( 'A "b" <c>' ) );
		$this->assert_same( 1, preg_match( '/aria-label="([^"]*)"/', $renamed, $name ), 'Quotes do not end the attribute' );
		$this->assert_same( 'A "b" <c>', html_entity_decode( $name[1], ENT_QUOTES ), 'and the name is whole' );
	}

	/**
	 * Names for the view script.
	 *
	 * @return void
	 */
	private function test_attach(): void {
		$labels = array(
			'prev' => 'আগের স্লাইড',
			'next' => 'A "b" <c> & \'d\' &amp;',
		);
		$html   = '<style>.wrap{}</style><div class="x wrap"><div class="wrap"></div></div>';
		$result = RuntimeLabels::attach( $html, 'wrap', $labels );
		$this->assert_same( 1, preg_match_all( '/ data-gslider-labels="([^"]*)"/', $result, $found ), 'One element gets the attribute' );
		$this->assert_same( $labels, json_decode( html_entity_decode( $found[1][0], ENT_QUOTES ), true ), 'The names come back whole' );
		$this->assert_same( $html, str_replace( $found[0][0], '', $result ), 'Nothing else changes' );
		$this->assert_same( true, strpos( $result, 'data-gslider-labels' ) < strpos( $result, '<div class="wrap">' ), 'It is the first one with the class' );

		$again = RuntimeLabels::attach( $result, 'wrap', array( 'prev' => 'Zurück' ) );
		$this->assert_same( 1, substr_count( $again, 'data-gslider-labels' ), 'An attribute that is there is replaced' );
		$this->assert_same( false, strpos( $again, 'next' ), 'with all its names' );

		$this->assert_same( $html, RuntimeLabels::attach( $html, 'wrap', array() ), 'Unchanged without names' );
		$this->assert_same( $html, RuntimeLabels::attach( $html, 'other', $labels ), 'Unchanged without the wrapper' );
	}
}

( new RuntimeLabelsTest() )->run_all_tests();
