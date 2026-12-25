<?php
/**
 * Unit tests for GSlider\Utils\Utils.
 *
 * Verifies that:
 * 1. register() hooks the legacy tracking cleanup to admin_init and loads no tracking client.
 * 2. remove_legacy_tracking() clears the weekly event and every stored tracking option.
 * 3. It leaves other options alone and does nothing when there is nothing to clear.
 *
 * @package GSlider\Tests\Utils
 */

require_once dirname( __DIR__ ) . '/bootstrap.php';

if ( ! function_exists( 'wp_next_scheduled' ) ) {
	/**
	 * Stub for WordPress wp_next_scheduled() backed by a test global.
	 *
	 * @param string $hook Event hook.
	 * @return int|false Timestamp of the next run, or false.
	 */
	function wp_next_scheduled( $hook ) {
		global $gslider_utils_test_events;
		return $gslider_utils_test_events[ $hook ] ?? false;
	}
}

if ( ! function_exists( 'wp_clear_scheduled_hook' ) ) {
	/**
	 * Stub for WordPress wp_clear_scheduled_hook() that records each call.
	 *
	 * @param string $hook Event hook.
	 * @return int Number of events cleared.
	 */
	function wp_clear_scheduled_hook( $hook ) {
		global $gslider_utils_test_events, $gslider_utils_test_cleared;
		$gslider_utils_test_cleared[] = $hook;
		$had                          = isset( $gslider_utils_test_events[ $hook ] );
		unset( $gslider_utils_test_events[ $hook ] );
		return $had ? 1 : 0;
	}
}

set_error_handler(
	static function ( $severity, $message, $file, $line ) {
		if ( ! ( error_reporting() & $severity ) ) {
			return false;
		}
		fwrite( STDERR, "FAIL: PHP warning {$message} in {$file}:{$line}\n" );
		exit( 1 );
	}
);

require_once ABSPATH . 'includes/Utils/Utils.php';

use GSlider\Utils\Utils;

/**
 * Test class for GSlider\Utils\Utils.
 *
 * @package GSlider\Tests\Utils
 */
class UtilsTest {

	/**
	 * Helper assertion for strict boolean conditions.
	 *
	 * @param bool   $condition Evaluated boolean condition.
	 * @param string $message   Assertion message.
	 * @return void
	 */
	public function assert_true( bool $condition, string $message ): void {
		$this->assert_same( true, $condition, $message );
	}

	/**
	 * Helper assertion for strict equality.
	 *
	 * @param mixed  $expected Expected value.
	 * @param mixed  $actual   Actual value.
	 * @param string $message  Assertion message.
	 * @return void
	 */
	public function assert_same( $expected, $actual, string $message ): void {
		if ( $expected !== $actual ) {
			fwrite( STDERR, "FAIL: {$message}\nExpected: " . var_export( $expected, true ) . "\nActual: " . var_export( $actual, true ) . "\n" );
			exit( 1 );
		}
		echo "PASS: {$message}\n";
	}

	/**
	 * Runs all tests.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		echo "=== GSlider Utils Unit Tests ===\n\n";

		$this->test_register_hooks_cleanup_only();
		$this->test_cleanup_removes_event_and_options();
		$this->test_cleanup_keeps_other_options_and_is_idle_when_clean();

		echo "\nAll Utils unit tests passed successfully!\n";
	}

	/**
	 * Resets the stubbed options, events and hooks.
	 *
	 * @return void
	 */
	private function reset(): void {
		$GLOBALS['wp_options']                 = [];
		$GLOBALS['wp_actions']                 = [];
		$GLOBALS['gslider_utils_test_events']  = [];
		$GLOBALS['gslider_utils_test_cleared'] = [];
	}

	/**
	 * register() hooks the cleanup and no longer starts a tracking client.
	 *
	 * @return void
	 */
	public function test_register_hooks_cleanup_only(): void {
		$this->reset();
		Utils::getInstance()->register();

		$admin_init = $GLOBALS['wp_actions']['admin_init'] ?? [];
		$this->assert_same( 1, count( $admin_init ), 'register() adds one admin_init callback' );
		$this->assert_same( 'remove_legacy_tracking', $admin_init[0]['callback'][1] ?? null, 'The admin_init callback is remove_legacy_tracking()' );
		$this->assert_true( ! class_exists( 'Appsero\\Client', false ), 'No tracking client class is loaded' );
	}

	/**
	 * The weekly event and all four options are removed.
	 *
	 * @return void
	 */
	public function test_cleanup_removes_event_and_options(): void {
		$this->reset();
		$GLOBALS['gslider_utils_test_events'][ Utils::LEGACY_TRACKING_EVENT ] = 1765584000;
		foreach ( Utils::LEGACY_TRACKING_OPTIONS as $option ) {
			$GLOBALS['wp_options'][ $option ] = 'yes';
		}

		Utils::getInstance()->remove_legacy_tracking();

		$this->assert_same( false, wp_next_scheduled( Utils::LEGACY_TRACKING_EVENT ), 'The weekly tracking event is cleared' );
		foreach ( Utils::LEGACY_TRACKING_OPTIONS as $option ) {
			$this->assert_true( ! array_key_exists( $option, $GLOBALS['wp_options'] ), "The {$option} option is deleted" );
		}

		// An event left without the opt-in option is cleared too.
		$this->reset();
		$GLOBALS['gslider_utils_test_events'][ Utils::LEGACY_TRACKING_EVENT ] = 1765584000;
		Utils::getInstance()->remove_legacy_tracking();
		$this->assert_same( false, wp_next_scheduled( Utils::LEGACY_TRACKING_EVENT ), 'An event without the opt-in option is cleared' );
	}

	/**
	 * Other options stay, and a clean site is not touched.
	 *
	 * @return void
	 */
	public function test_cleanup_keeps_other_options_and_is_idle_when_clean(): void {
		$this->reset();
		$GLOBALS['wp_options']['gslider-blocks_allow_tracking'] = 'no';
		$GLOBALS['wp_options']['gslider_disabled_blocks']       = [ 'testimonial' ];

		Utils::getInstance()->remove_legacy_tracking();
		$this->assert_same( [ 'testimonial' ], $GLOBALS['wp_options']['gslider_disabled_blocks'] ?? null, 'Other GSlider options are kept' );
		$this->assert_true( ! array_key_exists( 'gslider-blocks_allow_tracking', $GLOBALS['wp_options'] ), 'An opted-out choice is deleted as well' );

		$this->reset();
		Utils::getInstance()->remove_legacy_tracking();
		$this->assert_same( [], $GLOBALS['gslider_utils_test_cleared'], 'A site without tracking data is left alone' );
	}
}

try {
	( new UtilsTest() )->run_all_tests();
} finally {
	restore_error_handler();
}
