<?php
/**
 * Unit tests for GSlider\Blocks\ProductCarousel\WooCommerceSupport.
 *
 * Verifies that:
 * 1. Without WooCommerce the block is neither active nor supported, and the editor status says so.
 * 2. A WooCommerce older than the minimum counts as unsupported, with its version reported.
 * 3. A current WooCommerce is supported.
 *
 * Each case runs in its own PHP process, because WooCommerce's class and
 * version constant cannot be removed once defined.
 *
 * @package GSlider\Tests\Blocks\ProductCarousel
 */

/**
 * Test class for GSlider\Blocks\ProductCarousel\WooCommerceSupport.
 */
class WooCommerceSupportTest {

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
	 * Runs the support check in a separate PHP process.
	 *
	 * @param string $setup PHP run before the bootstrap, such as loading the WooCommerce stubs.
	 * @return array Decoded `[ is_active, is_supported, editor_status ]`.
	 */
	private function run_case( string $setup ): array {
		$tests  = dirname( __DIR__, 2 );
		$script = '<?php ' . $setup
			. ' require ' . var_export( $tests . '/bootstrap.php', true ) . ';'
			. ' require ABSPATH . "includes/Blocks/ProductCarousel/WooCommerceSupport.php";'
			. ' use GSlider\\Blocks\\ProductCarousel\\WooCommerceSupport;'
			. ' echo json_encode( array( WooCommerceSupport::is_active(), WooCommerceSupport::is_supported(), WooCommerceSupport::editor_status() ) );';
		$file   = tempnam( sys_get_temp_dir(), 'gslider-wcs' );
		file_put_contents( $file, $script );
		$output = (string) shell_exec( escapeshellarg( PHP_BINARY ) . ' ' . escapeshellarg( $file ) );
		unlink( $file );

		$decoded = json_decode( trim( $output ), true );
		if ( ! is_array( $decoded ) ) {
			fwrite( STDERR, "FAIL: the support check did not run: {$output}\n" );
			exit( 1 );
		}
		return $decoded;
	}

	/**
	 * Runs every test.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		$this->test_without_woocommerce();
		$this->test_old_woocommerce_is_unsupported();
		$this->test_current_woocommerce_is_supported();
		fwrite( STDOUT, "\nAll WooCommerceSupport tests passed.\n" );
	}

	/**
	 * Test 1: without WooCommerce the block is neither active nor supported.
	 *
	 * @return void
	 */
	public function test_without_woocommerce(): void {
		list( $active, $supported, $status ) = $this->run_case( '' );

		$this->assert_same( false, $active, 'WooCommerce is not active without the plugin' );
		$this->assert_same( false, $supported, 'The block is not supported without WooCommerce' );
		$this->assert_same(
			array(
				'active'     => false,
				'supported'  => false,
				'version'    => '',
				'minVersion' => '9.8',
			),
			$status,
			'The editor learns that WooCommerce is missing and which version the block needs'
		);
	}

	/**
	 * Test 2: a WooCommerce older than the minimum counts as unsupported.
	 *
	 * @return void
	 */
	public function test_old_woocommerce_is_unsupported(): void {
		$stubs = var_export( dirname( __DIR__, 2 ) . '/stubs/woocommerce.php', true );
		list( $active, $supported, $status ) = $this->run_case( 'define( "WC_VERSION", "9.7.1" ); require ' . $stubs . ';' );

		$this->assert_same( true, $active, 'An old WooCommerce is active' );
		$this->assert_same( false, $supported, 'WooCommerce 9.7.1 is older than the minimum and not supported' );
		$this->assert_same( '9.7.1', $status['version'], 'The editor learns the installed version' );
	}

	/**
	 * Test 3: a current WooCommerce is supported.
	 *
	 * @return void
	 */
	public function test_current_woocommerce_is_supported(): void {
		$stubs = var_export( dirname( __DIR__, 2 ) . '/stubs/woocommerce.php', true );
		list( $active, $supported, $status ) = $this->run_case( 'require ' . $stubs . ';' );

		$this->assert_same( true, $active && $supported, 'WooCommerce 11.3.2 is active and supported' );
		$this->assert_same( true, $status['supported'] && '11.3.2' === $status['version'], 'The editor learns that the block can be used' );

		list( , $exact ) = $this->run_case( 'define( "WC_VERSION", "9.8.0" ); require ' . $stubs . ';' );
		$this->assert_same( true, $exact, 'WooCommerce 9.8.0, the minimum itself, is supported' );
	}
}

( new WooCommerceSupportTest() )->run_all_tests();
