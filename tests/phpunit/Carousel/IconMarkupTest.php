<?php
/**
 * Unit tests for GSlider\Carousel\IconMarkup.
 *
 * Verifies that saved markup is sanitized, that a default icon without
 * saved markup gets its own, and that the bundled paths match the icon library
 * across PHP 7.4 through 8.5.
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

require_once ABSPATH . 'includes/Carousel/IconMarkup.php';

use GSlider\Carousel\IconMarkup;

/**
 * Test class for GSlider\Carousel\IconMarkup.
 *
 * @package GSlider\Tests\Carousel
 */
class IconMarkupTest {

	/**
	 * Assert strict equality.
	 *
	 * @param mixed  $expected Expected value.
	 * @param mixed  $actual   Actual value.
	 * @param string $message  Description.
	 * @return void
	 */
	private function assert_same( $expected, $actual, string $message ): void {
		if ( $expected !== $actual ) {
			fwrite( STDERR, "FAIL: {$message}\n  Expected: " . var_export( $expected, true ) . "\n  Actual: " . var_export( $actual, true ) . "\n" );
			exit( 1 );
		}
		echo "PASS: {$message}\n";
	}

	/**
	 * Run all tests.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		$this->test_saved_markup();
		$this->test_default_icons();
		$this->test_other_icons();
		echo "ALL IconMarkup TESTS PASSED\n";
	}

	/**
	 * Saved markup is sanitized before it is returned.
	 *
	 * @return void
	 */
	public function test_saved_markup(): void {
		$attributes = array(
			'anyIcon'     => 'star',
			'anyIconHtml' => '<svg><path d="M0 0"></path></svg>',
		);
		$this->assert_same( $attributes['anyIconHtml'], IconMarkup::resolve( $attributes, 'anyIcon', 'arrow-right' ), 'Clean saved markup is returned unchanged' );

		$dirty = array(
			'anyIcon'     => 'star',
			'anyIconHtml' => '<svg onclick="alert(1)"><script>alert(2)</script><path d="M0 0"/></svg>',
		);
		$clean = IconMarkup::resolve( $dirty, 'anyIcon', 'arrow-right' );
		$this->assert_same( false, strpos( $clean, 'script' ), 'Script subtree is stripped from saved markup' );
		$this->assert_same( false, strpos( $clean, 'onclick' ), 'Event handlers are stripped with the script case too' );
		$this->assert_same( true, false !== strpos( $clean, '<path' ), 'The drawing is kept after stripping the script' );

		$only_script = array(
			'anyIcon'     => 'star',
			'anyIconHtml' => '<svg><script>alert(1)</script></svg>',
		);
		$only_clean = IconMarkup::resolve( $only_script, 'anyIcon', 'arrow-right' );
		$this->assert_same( false, strpos( $only_clean, 'script' ), 'Saved markup with only a script keeps no script content' );
		$this->assert_same( false, strpos( $only_clean, 'alert' ), 'Saved markup with only a script keeps no script text' );

		$kept = array(
			'anyIcon'     => 'star',
			'anyIconHtml' => '<svg><path d="M0 0" onclick="alert(1)"/></svg>',
		);
		$clean_kept = IconMarkup::resolve( $kept, 'anyIcon', 'arrow-right' );
		$this->assert_same( false, strpos( $clean_kept, 'onclick' ), 'Event handlers are stripped from saved markup' );
		$this->assert_same( true, false !== strpos( $clean_kept, '<path' ), 'The drawing is kept after stripping' );
	}

	/**
	 * Default icons get the library's markup when none was saved.
	 *
	 * @return void
	 */
	public function test_default_icons(): void {
		$library = json_decode( (string) file_get_contents( ABSPATH . 'assets/icon-library/font-awesome.json' ), true );
		foreach ( array( 'arrow-left', 'arrow-right' ) as $icon ) {
			$solid    = $library[ $icon ]['svg']['solid'];
			$expected = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' . $solid['width'] . ' ' . $solid['height'] . '" aria-hidden="true" focusable="false"><path d="' . $solid['path'] . '"></path></svg>';
			$this->assert_same( $expected, IconMarkup::resolve( array(), 'anyIcon', $icon ), "{$icon} is the default when nothing was saved" );
			$this->assert_same( $expected, IconMarkup::resolve( array( 'anyIcon' => $icon, 'anyIconHtml' => ' ' ), 'anyIcon', 'star' ), "{$icon} is used when it was picked and the saved markup is blank" );
		}
	}

	/**
	 * Any other icon without saved markup shows nothing, as before.
	 *
	 * @return void
	 */
	public function test_other_icons(): void {
		$this->assert_same( '', IconMarkup::resolve( array( 'anyIcon' => 'star' ), 'anyIcon', 'arrow-right' ), 'A picked icon is not replaced by the default' );
		$this->assert_same( '', IconMarkup::resolve( array( 'anyIcon' => '' ), 'anyIcon', 'arrow-right' ), 'A cleared icon stays empty' );
		$this->assert_same( '', IconMarkup::resolve( array( 'anyIcon' => array( 'arrow-left' ), 'anyIconHtml' => 5 ), 'anyIcon', 'arrow-right' ), 'Malformed attributes give no markup' );
	}
}

try {
	( new IconMarkupTest() )->run_all_tests();
	exit( 0 );
} catch ( \Throwable $e ) {
	fwrite( STDERR, 'FAIL: Uncaught exception: ' . $e->getMessage() . "\n" );
	exit( 1 );
}
