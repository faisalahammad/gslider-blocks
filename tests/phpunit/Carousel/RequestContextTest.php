<?php
/**
 * Unit tests for GSlider\Carousel\RequestContext.
 *
 * Verifies that:
 * 1. A public page request counts as a front-end request.
 * 2. Admin screens, REST requests and feeds do not.
 *
 * The bootstrap's is_admin(), is_feed() and wp_is_serving_rest_request()
 * stubs read the globals $is_admin_mock, $is_feed_mock and $is_rest_mock.
 * The REST_REQUEST constant cannot be undefined, so that case runs in a
 * child process.
 *
 * @package GSlider\Tests\Carousel
 */

if ( getenv( 'GSLIDER_TEST_REST_CONSTANT' ) ) {
	define( 'REST_REQUEST', true );
}

require_once dirname( __DIR__ ) . '/bootstrap.php';
require_once ABSPATH . 'includes/Carousel/RequestContext.php';

use GSlider\Carousel\RequestContext;

if ( getenv( 'GSLIDER_TEST_REST_CONSTANT' ) ) {
	$GLOBALS['is_admin_mock'] = false;
	echo RequestContext::is_frontend_request() ? 'front' : 'not-front';
	exit( 0 );
}

/**
 * Test class for GSlider\Carousel\RequestContext.
 */
class RequestContextTest {

	/**
	 * Assert two values are identical.
	 *
	 * @param mixed  $expected Expected value.
	 * @param mixed  $actual   Actual value.
	 * @param string $message  Message.
	 * @return void
	 */
	private function assert_same( $expected, $actual, string $message ): void {
		if ( $expected !== $actual ) {
			fwrite( STDERR, "FAIL: {$message} (Expected: " . var_export( $expected, true ) . ', Got: ' . var_export( $actual, true ) . ")\n" );
			exit( 1 );
		}
		fwrite( STDOUT, "OK: {$message}\n" );
	}

	/**
	 * Sets the request the bootstrap stubs report.
	 *
	 * @param bool $admin Admin screen.
	 * @param bool $rest  REST request.
	 * @param bool $feed  Feed.
	 * @return void
	 */
	private function request( bool $admin, bool $rest, bool $feed ): void {
		$GLOBALS['is_admin_mock'] = $admin;
		$GLOBALS['is_rest_mock']  = $rest;
		$GLOBALS['is_feed_mock']  = $feed;
	}

	/**
	 * Runs every test.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		$this->test_page_request();
		$this->test_other_requests();
		fwrite( STDOUT, "\nAll RequestContext tests passed.\n" );
	}

	/**
	 * Test 1: a public page request counts as a front-end request.
	 *
	 * @return void
	 */
	public function test_page_request(): void {
		$this->request( false, false, false );
		$this->assert_same( true, RequestContext::is_frontend_request(), 'A page request is a front-end request' );
	}

	/**
	 * Test 2: admin screens, REST requests and feeds are not.
	 *
	 * @return void
	 */
	public function test_other_requests(): void {
		$this->request( true, false, false );
		$this->assert_same( false, RequestContext::is_frontend_request(), 'An admin screen is not a front-end request' );
		$this->request( false, true, false );
		$this->assert_same( false, RequestContext::is_frontend_request(), 'A REST request is not a front-end request' );
		$this->request( false, false, true );
		$this->assert_same( false, RequestContext::is_frontend_request(), 'A feed is not a front-end request' );

		$output = shell_exec( 'GSLIDER_TEST_REST_CONSTANT=1 ' . escapeshellarg( PHP_BINARY ) . ' ' . escapeshellarg( __FILE__ ) );
		$this->assert_same( 'not-front', trim( (string) $output ), 'A request with REST_REQUEST defined is not a front-end request' );
	}
}

( new RequestContextTest() )->run_all_tests();
