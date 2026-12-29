<?php
/**
 * Unit tests for GSlider\Blocks\BeforeAfter\ItemDefaults.
 *
 * Verifies that:
 * 1. An empty item gets every key with its default, in a fixed order.
 * 2. The keys are the ones the block declares in attributes/itemsAttributes.ts.
 * 3. Stored values are kept, with the type of their default.
 * 4. A value of another shape becomes the default, and an unknown key is left out.
 *
 * @package GSlider\Tests\Blocks
 */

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

require_once ABSPATH . 'includes/Blocks/BeforeAfter/ItemDefaults.php';

use GSlider\Blocks\BeforeAfter\ItemDefaults;

/**
 * Test class for GSlider\Blocks\BeforeAfter\ItemDefaults.
 *
 * @package GSlider\Tests\Blocks
 */
class ItemDefaultsTest {

	const EMPTY_ITEM = array(
		'id'        => '',
		'beforeId'  => 0,
		'beforeUrl' => '',
		'beforeAlt' => '',
		'afterId'   => 0,
		'afterUrl'  => '',
		'afterAlt'  => '',
	);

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
	 * Runs every test.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		$this->assert_same( self::EMPTY_ITEM, ItemDefaults::complete( array() ), 'An empty item gets every key with its default' );

		$source = (string) file_get_contents( ABSPATH . 'src/blocks/before-after/attributes/itemsAttributes.ts' );
		preg_match_all( "/^\t+(\w+): \{ type: '(string|number)' \},$/m", $source, $declared );
		$types = array();
		foreach ( ItemDefaults::complete( array() ) as $key => $value ) {
			$types[ $key ] = is_int( $value ) ? 'number' : 'string';
		}
		$this->assert_same( array_combine( $declared[1], $declared[2] ), $types, 'The keys and types are the ones the block declares' );

		$item = array(
			'id'        => 'k3v9x2pq',
			'beforeId'  => 12,
			'beforeUrl' => 'https://example.com/a.jpg',
			'beforeAlt' => 'Old "kitchen"',
			'afterId'   => 13,
			'afterUrl'  => 'https://example.com/b.jpg',
			'afterAlt'  => 'New',
		);
		$this->assert_same( $item, ItemDefaults::complete( array_reverse( $item, true ) ), 'Stored values are kept, in the fixed order' );

		$this->assert_same(
			array_merge(
				self::EMPTY_ITEM,
				array(
					'id'       => '7',
					'beforeId' => 12,
				)
			),
			ItemDefaults::complete(
				array(
					'id'        => 7,
					'beforeId'  => '12',
					'beforeUrl' => array( 'x' ),
					'beforeAlt' => null,
					'afterId'   => 'twelve',
					'afterUrl'  => true,
					'afterAlt'  => array(),
					'madeUp'    => 'x',
				)
			),
			'A number and a string change type, another shape becomes the default, an unknown key is left out'
		);
		$this->assert_same( 0, ItemDefaults::complete( array( 'beforeId' => -5 ) )['beforeId'], 'An ID is never negative' );

		foreach ( array( 1e30, '99999999999999999999', INF, NAN, PHP_INT_MAX ) as $large ) {
			$this->assert_same( 0, ItemDefaults::complete( array( 'beforeId' => $large ) )['beforeId'], 'A number too large for an ID becomes 0: ' . var_export( $large, true ) );
		}

		echo "\nAll ItemDefaults unit tests passed successfully!\n";
	}
}

( new ItemDefaultsTest() )->run_all_tests();
