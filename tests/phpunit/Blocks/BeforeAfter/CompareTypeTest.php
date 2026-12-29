<?php
/**
 * Unit tests for GSlider\Blocks\BeforeAfter\CompareType.
 *
 * The list of types is the one of the editor and the script: both are checked against
 * src/blocks/before-after/test/fixtures/compareTypes.json.
 *
 * @package GSlider\Tests\Blocks\BeforeAfter
 */

require_once dirname( __DIR__, 2 ) . '/bootstrap.php';
require_once ABSPATH . 'includes/Blocks/BeforeAfter/CompareType.php';

use GSlider\Blocks\BeforeAfter\CompareType;

/**
 * Test class for GSlider\Blocks\BeforeAfter\CompareType.
 */
class CompareTypeTest {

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
		$this->test_list();
		$this->test_other_values();
		echo "\nAll CompareType unit tests passed.\n";
	}

	/**
	 * Each type of the shared file, with its class and what it uses.
	 *
	 * @return void
	 */
	private function test_list(): void {
		$types = json_decode( (string) file_get_contents( ABSPATH . 'src/blocks/before-after/test/fixtures/compareTypes.json' ), true );
		$this->assert_same( array_keys( $types ), array_keys( CompareType::USES ), 'The types are those of the shared file' );
		foreach ( $types as $type => $expected ) {
			$this->assert_same( $type, CompareType::resolve( array( 'compareType' => $type ) ), "{$type} is a type" );
			$this->assert_same( $expected['class'], CompareType::class_name( $type ), "The class of {$type}" );
			$uses = CompareType::USES[ $type ];
			sort( $uses );
			sort( $expected['uses'] );
			$this->assert_same( $expected['uses'], $uses, "What {$type} uses" );
		}
		$this->assert_same( true, CompareType::uses( 'wipe', 'handle' ), 'A wipe has a handle' );
		$this->assert_same( false, CompareType::uses( 'fade', 'handle' ), 'A fade has none' );
		$this->assert_same( 'is-type-side-by-side', CompareType::class_name( 'sideBySide' ), 'A name of several words has hyphens' );
	}

	/**
	 * A missing, an unknown and a non-string value are a wipe.
	 *
	 * @return void
	 */
	private function test_other_values(): void {
		$this->assert_same( 'wipe', CompareType::resolve( array() ), 'Without the attribute it is a wipe' );
		foreach ( array( '', 'Fade', 'slide', '0', 0, 1, true, null, array( 'fade' ), new stdClass() ) as $value ) {
			$this->assert_same( 'wipe', CompareType::resolve( array( 'compareType' => $value ) ), 'A wipe: ' . json_encode( $value ) );
		}
	}
}

( new CompareTypeTest() )->run_all_tests();
