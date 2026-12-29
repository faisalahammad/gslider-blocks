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
		'beforeFocus' => array( 'x' => 50, 'y' => 50 ),
		'beforeCredit' => '',
		'beforeVideoUrl' => '',
		'middleId' => 0,
		'middleUrl' => '',
		'middleAlt' => '',
		'middleFocus' => array( 'x' => 50, 'y' => 50 ),
		'middleCredit' => '',
		'afterId'   => 0,
		'afterUrl'  => '',
		'afterAlt'  => '',
		'afterFocus' => array( 'x' => 50, 'y' => 50 ),
		'afterCredit' => '',
		'afterVideoUrl' => '',
		'captionHtml' => '',
		'eyebrow'   => '',
		'title'     => '',
		'textHtml'  => '',
		'details'   => array(),
		'buttonText' => '',
		'buttonUrl' => '',
		'buttonNewTab' => false,
		'buttonNofollow' => false,
		'buttonSponsored' => false,
		'categories' => array(),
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
		preg_match_all( "/^\t+(\w+): \{ type: '(string|number|object|boolean|array)' \},$/m", $source, $declared );
		$types = array();
		foreach ( ItemDefaults::complete( array() ) as $key => $value ) {
			$types[ $key ] = array() === $value ? 'array' : array( 'array' => 'object', 'integer' => 'number' )[ gettype( $value ) ] ?? gettype( $value );
		}
		$this->assert_same( array_combine( $declared[1], $declared[2] ), $types, 'The keys and types are the ones the block declares' );

		$item = array(
			'id'        => 'k3v9x2pq',
			'beforeId'  => 12,
			'beforeUrl' => 'https://example.com/a.jpg',
			'beforeAlt' => 'Old "kitchen"',
			'beforeFocus' => array( 'x' => 30, 'y' => 70 ),
			'beforeCredit' => 'City archive',
			'beforeVideoUrl' => 'https://example.com/a.mp4',
			'middleId' => 14,
			'middleUrl' => 'https://example.com/m.jpg',
			'middleAlt' => 'Half',
			'middleFocus' => array( 'x' => 10, 'y' => 20 ),
			'middleCredit' => 'Bo',
			'afterId'   => 13,
			'afterUrl'  => 'https://example.com/b.jpg',
			'afterAlt'  => 'New',
			'afterFocus' => array( 'x' => 0, 'y' => 100 ),
			'afterCredit' => 'Ann',
			'afterVideoUrl' => 'https://example.com/b.mp4',
			'captionHtml' => 'A <b>street</b>',
			'eyebrow'   => 'Dental care',
			'title'     => 'Whitening',
			'textHtml'  => 'Two <b>visits</b>',
			'details'   => array( array( 'label' => 'Duration', 'value' => '2 weeks' ), array( 'label' => '', 'value' => '' ) ),
			'buttonText' => 'Book',
			'buttonUrl' => '/book',
			'buttonNewTab' => true,
			'buttonNofollow' => true,
			'buttonSponsored' => true,
			'categories' => array( 'Coast', ' City' ),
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

		$focus_points = array(
			array( array( 'x' => '30', 'y' => 33.6 ), array( 'x' => 30, 'y' => 34 ) ),
			array( array( 'x' => -5, 'y' => 1e30 ), array( 'x' => 0, 'y' => 100 ) ),
			array( array( 'x' => 30 ), ItemDefaults::CENTER ),
			array( array( 'x' => 'left', 'y' => 10 ), ItemDefaults::CENTER ),
			array( array( 'x' => array( 1 ), 'y' => 10 ), ItemDefaults::CENTER ),
			array( array( 30, 70 ), ItemDefaults::CENTER ),
			array( '30% 70%', ItemDefaults::CENTER ),
		);
		foreach ( $focus_points as list( $stored, $expected ) ) {
			$this->assert_same( $expected, ItemDefaults::complete( array( 'afterFocus' => $stored ) )['afterFocus'], 'A focus point is two whole numbers from 0 to 100, or the middle: ' . json_encode( $stored ) );
		}

		$this->assert_same(
			array( array( 'label' => '7', 'value' => '' ), array( 'label' => '', 'value' => 'x' ) ),
			ItemDefaults::complete( array( 'details' => array( 'text', array( 'label' => 7, 'value' => array( 'x' ), 'more' => 1 ), null, array( 'value' => 'x' ) ) ) )['details'],
			'A detail is a label and a value, and anything else in the list goes'
		);
		$this->assert_same( array( 'Coast', '7' ), ItemDefaults::complete( array( 'categories' => array( 'Coast', '', ' ', 7, null, array( 'x' ) ) ) )['categories'], 'A category is a text that is not empty' );
		foreach ( array( 'Coast', 7, true, array( 'a' => 'Coast' ) ) as $stored ) {
			$this->assert_same( array(), ItemDefaults::complete( array( 'categories' => $stored ) )['categories'], 'Only a list holds categories: ' . json_encode( $stored ) );
		}
		foreach ( array( 'text', 7, true, array( 'label' => 'a', 'value' => 'b' ), array( 'a' => array( 'label' => 'a', 'value' => 'b' ) ) ) as $stored ) {
			$this->assert_same( array(), ItemDefaults::complete( array( 'details' => $stored ) )['details'], 'Only a list holds details: ' . json_encode( $stored ) );
		}
		foreach ( array( 'true', 1, array( true ), null ) as $stored ) {
			$this->assert_same( false, ItemDefaults::complete( array( 'buttonNewTab' => $stored ) )['buttonNewTab'], 'Only true turns a switch on: ' . json_encode( $stored ) );
		}

		echo "\nAll ItemDefaults unit tests passed successfully!\n";
	}
}

( new ItemDefaultsTest() )->run_all_tests();
