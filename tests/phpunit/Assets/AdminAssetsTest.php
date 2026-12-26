<?php
/**
 * Unit tests for GSlider\Assets\AdminAssets.
 *
 * @package GSlider\Tests\Assets
 */

if ( ! function_exists( 'add_query_arg' ) ) {
	/**
	 * Single key form of add_query_arg(), which the bootstrap stub does not cover.
	 *
	 * @param string $key   Query key.
	 * @param string $value Query value.
	 * @param string $url   URL without a query string.
	 * @return string
	 */
	function add_query_arg( $key, $value, $url ) {
		return $url . '?' . $key . '=' . $value;
	}
}

require_once dirname( __DIR__ ) . '/bootstrap.php';

// Require Core Classes Under Test.
require_once ABSPATH . 'includes/Interfaces/Registrable.php';
require_once ABSPATH . 'includes/Traits/SingletonTrait.php';
require_once ABSPATH . 'includes/Blocks/ProductCarousel/WooCommerceSupport.php';
require_once ABSPATH . 'includes/Assets/AdminAssets.php';
require_once ABSPATH . 'includes/Plugin.php';

use GSlider\Assets\AdminAssets;
use GSlider\Blocks\ProductCarousel\WooCommerceSupport;
use GSlider\Interfaces\Registrable;
use GSlider\Plugin;

/**
 * Test class for GSlider\Assets\AdminAssets.
 *
 * @package GSlider\Tests\Assets
 */
class AdminAssetsTest {

	/**
	 * Run all test methods in class.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		echo "=== GSlider AdminAssets Unit Tests ===\n\n";

		$this->test_implements_registrable_interface();
		$this->test_singleton_identity();
		$this->test_register_hooks_into_admin_and_editor_assets();
		$this->test_enqueue_assets_registers_and_enqueues_block_controls_css();
		$this->test_enqueue_editor_assets_localizes_site_data();
		$this->test_enqueue_editor_assets_enqueues_no_files();
		$this->test_plugin_services_contains_admin_assets();

		echo "\nAll AdminAssets unit tests passed successfully!\n";
	}

	/**
	 * Fails the test run with a message.
	 *
	 * @param string $message Failure message.
	 * @return void
	 */
	private function fail( string $message ): void {
		fwrite( STDERR, "FAIL: {$message}\n" );
		exit( 1 );
	}

	/**
	 * Empties the mocked asset registries.
	 *
	 * @return void
	 */
	private function reset_assets(): void {
		global $wp_styles, $enqueued_styles, $enqueued_scripts, $localized_scripts;
		$wp_styles         = [];
		$enqueued_styles   = [];
		$enqueued_scripts  = [];
		$localized_scripts = [];
	}

	/**
	 * Verify AdminAssets implements Registrable.
	 *
	 * @return void
	 */
	public function test_implements_registrable_interface(): void {
		if ( ! ( AdminAssets::getInstance() instanceof Registrable ) ) {
			$this->fail( 'AdminAssets does not implement Registrable interface' );
		}
		echo "OK: AdminAssets implements Registrable interface\n";
	}

	/**
	 * Verify getInstance() always returns the same object.
	 *
	 * @return void
	 */
	public function test_singleton_identity(): void {
		if ( AdminAssets::getInstance() !== AdminAssets::getInstance() ) {
			$this->fail( 'AdminAssets does not maintain singleton identity' );
		}
		echo "OK: AdminAssets maintains singleton identity\n";
	}

	/**
	 * Verify register() adds both asset actions.
	 *
	 * @return void
	 */
	public function test_register_hooks_into_admin_and_editor_assets(): void {
		global $wp_actions;
		$wp_actions = [];

		$assets = AdminAssets::getInstance();
		$assets->register();

		$hooks = [
			'admin_enqueue_scripts'       => 'enqueue_assets',
			'enqueue_block_editor_assets' => 'enqueue_editor_assets',
		];

		foreach ( $hooks as $hook => $method ) {
			if ( array_column( $wp_actions[ $hook ] ?? [], 'callback' ) !== [ [ $assets, $method ] ] ) {
				$this->fail( "register() must add {$method} to {$hook}" );
			}
		}
		echo "OK: register() hooks the admin and editor asset methods\n";
	}

	/**
	 * Verify the block controls stylesheet is registered and enqueued.
	 *
	 * @return void
	 */
	public function test_enqueue_assets_registers_and_enqueues_block_controls_css(): void {
		global $wp_styles, $enqueued_styles;
		$this->reset_assets();

		AdminAssets::getInstance()->enqueue_assets();

		$expected = [
			'src'  => GSLIDER_PLUGIN_URL . 'assets/admin/css/block-controls.css',
			'deps' => [],
			'ver'  => GSLIDER_VERSION,
		];

		if ( ( $wp_styles['gslider-block-controls'] ?? null ) !== $expected ) {
			$this->fail( 'gslider-block-controls must be registered with the plugin version' );
		}
		if ( ! isset( $enqueued_styles['gslider-block-controls'] ) ) {
			$this->fail( 'gslider-block-controls must be enqueued' );
		}
		echo "OK: enqueue_assets() registers and enqueues gslider-block-controls\n";
	}

	/**
	 * Verify the editor receives the site data.
	 *
	 * @return void
	 */
	public function test_enqueue_editor_assets_localizes_site_data(): void {
		global $localized_scripts;
		$this->reset_assets();

		AdminAssets::getInstance()->enqueue_editor_assets();

		$expected = [
			'site_url'     => 'http://example.org',
			'ajax_url'     => 'http://example.org/wp-admin/admin-ajax.php',
			'pluginUrl'    => GSLIDER_PLUGIN_URL,
			'iconsUrl'     => GSLIDER_PLUGIN_URL . 'assets/icon-library/font-awesome.json?ver=' . GSLIDER_VERSION,
			'iconsVersion' => GSLIDER_VERSION,
			'wooCommerce'  => WooCommerceSupport::editor_status(),
		];

		if ( ( $localized_scripts['wp-block-editor']['GSliderBlocksData'] ?? null ) !== $expected ) {
			$this->fail( 'GSliderBlocksData must be localized on wp-block-editor with the site data' );
		}
		echo "OK: enqueue_editor_assets() localizes GSliderBlocksData on wp-block-editor\n";
	}

	/**
	 * Verify the editor method only localizes data and enqueues no file.
	 *
	 * @return void
	 */
	public function test_enqueue_editor_assets_enqueues_no_files(): void {
		global $enqueued_styles, $enqueued_scripts;
		$this->reset_assets();

		AdminAssets::getInstance()->enqueue_editor_assets();

		if ( [] !== $enqueued_styles || [] !== $enqueued_scripts ) {
			$this->fail( 'enqueue_editor_assets() must not enqueue styles or scripts' );
		}
		echo "OK: enqueue_editor_assets() enqueues no styles or scripts\n";
	}

	/**
	 * Verify Plugin::$services contains AdminAssets::class.
	 *
	 * @return void
	 */
	public function test_plugin_services_contains_admin_assets(): void {
		$ref = new ReflectionProperty( Plugin::class, 'services' );
		if ( PHP_VERSION_ID < 80100 ) {
			$ref->setAccessible( true );
		}

		if ( ! in_array( AdminAssets::class, $ref->getValue( Plugin::getInstance() ), true ) ) {
			$this->fail( 'Plugin::$services does not contain AdminAssets::class' );
		}
		echo "OK: Plugin::\$services contains AdminAssets::class\n";
	}
}

// Standalone execution entry point.
( new AdminAssetsTest() )->run_all_tests();
