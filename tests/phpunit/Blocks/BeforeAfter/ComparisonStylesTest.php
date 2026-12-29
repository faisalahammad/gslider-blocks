<?php
/**
 * Unit tests for GSlider\Blocks\BeforeAfter\ComparisonStyles.
 *
 * A right-to-left site gets the right-to-left stylesheet of the block.
 *
 * @package GSlider\Tests\Blocks\BeforeAfter
 */

/**
 * Stub for WordPress wp_styles().
 *
 * @return object
 */
function wp_styles() {
	return $GLOBALS['styles_stub'];
}

/**
 * Stub for WordPress wp_style_add_data().
 *
 * @param string $handle Handle.
 * @param string $key    Key.
 * @param mixed  $value  Value.
 * @return void
 */
function wp_style_add_data( $handle, $key, $value ) {
	wp_styles()->registered[ $handle ]->extra[ $key ] = $value;
}

require_once dirname( __DIR__, 2 ) . '/bootstrap.php';
require_once ABSPATH . 'includes/Interfaces/Registrable.php';
require_once ABSPATH . 'includes/Traits/SingletonTrait.php';
require_once ABSPATH . 'includes/Blocks/BeforeAfter/ComparisonStyles.php';

use GSlider\Blocks\BeforeAfter\ComparisonStyles;
use GSlider\Interfaces\Registrable;

/**
 * Test class for GSlider\Blocks\BeforeAfter\ComparisonStyles.
 */
class ComparisonStylesTest {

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
	 * Run all test methods in class.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		$this->test_service();
		$this->test_suffix();
		echo "\nAll ComparisonStyles unit tests passed.\n";
	}

	/**
	 * It is a service that runs after the blocks are registered.
	 *
	 * @return void
	 */
	private function test_service(): void {
		global $wp_actions;
		$service = ComparisonStyles::getInstance();
		$this->assert_same( true, $service instanceof Registrable, 'ComparisonStyles implements Registrable' );
		$service->register();
		$this->assert_same( array( $service, 'find_right_to_left_file' ), $wp_actions['init'][0]['callback'], 'It waits for the init hook' );
		$this->assert_same( true, $wp_actions['init'][0]['priority'] > 10, 'and runs after the blocks are registered' );
		$this->assert_same( 1, substr_count( (string) file_get_contents( ABSPATH . 'includes/Plugin.php' ), 'ComparisonStyles::class' ), 'It is a service of the plugin' );
	}

	/**
	 * WordPress gives every block style the suffix `.min`, and then finds no file.
	 *
	 * @return void
	 */
	private function test_suffix(): void {
		$style = static function (): object {
			return (object) array(
				'extra' => array(
					'rtl'    => 'replace',
					'suffix' => '.min',
				),
			);
		};

		$GLOBALS['styles_stub'] = (object) array(
			'registered' => array(
				'gslider-blocks-before-after-style' => $style(),
				'gslider-blocks-other-style'        => $style(),
			),
		);
		ComparisonStyles::getInstance()->find_right_to_left_file();
		$this->assert_same(
			array(
				'rtl'    => 'replace',
				'suffix' => '',
			),
			wp_styles()->registered['gslider-blocks-before-after-style']->extra,
			'WordPress finds the right-to-left file of the block'
		);
		$this->assert_same( '.min', wp_styles()->registered['gslider-blocks-other-style']->extra['suffix'], 'The styles of others stay as they are' );

		wp_styles()->registered = array();
		ComparisonStyles::getInstance()->find_right_to_left_file();
		$this->assert_same( array(), wp_styles()->registered, 'Without the style of the block nothing happens' );
	}
}

( new ComparisonStylesTest() )->run_all_tests();
