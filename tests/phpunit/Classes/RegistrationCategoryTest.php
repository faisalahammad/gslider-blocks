<?php
/**
 * Unit tests for GSlider\Classes\RegistrationCategory.
 *
 * @package GSlider\Tests\Classes
 */

require_once dirname( __DIR__ ) . '/bootstrap.php';

// Require Core Classes Under Test.
require_once ABSPATH . 'includes/Interfaces/Registrable.php';
require_once ABSPATH . 'includes/Traits/SingletonTrait.php';
require_once ABSPATH . 'includes/Classes/RegistrationCategory.php';
require_once ABSPATH . 'includes/Plugin.php';

use GSlider\Classes\RegistrationCategory;
use GSlider\Interfaces\Registrable;
use GSlider\Plugin;

/**
 * Test class for GSlider\Classes\RegistrationCategory.
 *
 * @package GSlider\Tests\Classes
 */
class RegistrationCategoryTest {

	/**
	 * Run all test methods in class.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		echo "=== GSlider RegistrationCategory Unit Tests ===\n\n";

		$this->test_implements_registrable_interface();
		$this->test_singleton_identity();
		$this->test_register_hooks_into_block_categories_all();
		$this->test_register_category_prepends_gslider_category();
		$this->test_register_category_handles_non_array_gracefully();
		$this->test_plugin_services_contains_registration_category();

		echo "\nAll RegistrationCategory unit tests passed successfully!\n";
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
	 * Verify RegistrationCategory implements Registrable.
	 *
	 * @return void
	 */
	public function test_implements_registrable_interface(): void {
		if ( ! ( RegistrationCategory::getInstance() instanceof Registrable ) ) {
			$this->fail( 'RegistrationCategory does not implement Registrable interface' );
		}
		echo "OK: RegistrationCategory implements Registrable interface\n";
	}

	/**
	 * Verify getInstance() always returns the same object.
	 *
	 * @return void
	 */
	public function test_singleton_identity(): void {
		if ( RegistrationCategory::getInstance() !== RegistrationCategory::getInstance() ) {
			$this->fail( 'RegistrationCategory does not maintain singleton identity' );
		}
		echo "OK: RegistrationCategory maintains singleton identity\n";
	}

	/**
	 * Verify register() adds the category filter.
	 *
	 * @return void
	 */
	public function test_register_hooks_into_block_categories_all(): void {
		global $wp_filters;
		$wp_filters = [];

		$instance = RegistrationCategory::getInstance();
		$instance->register();

		$expected = [
			[
				'callback'      => [ $instance, 'register_category' ],
				'priority'      => 99999999,
				'accepted_args' => 2,
			],
		];

		if ( ( $wp_filters['block_categories_all'] ?? [] ) !== $expected ) {
			$this->fail( 'register() must add register_category to block_categories_all at priority 99999999 with 2 args' );
		}
		echo "OK: register() hooks register_category into block_categories_all\n";
	}

	/**
	 * Verify the GSlider category is added before the existing ones.
	 *
	 * @return void
	 */
	public function test_register_category_prepends_gslider_category(): void {
		$text = [
			'slug'  => 'text',
			'title' => 'Text',
			'icon'  => null,
		];

		$result = RegistrationCategory::getInstance()->register_category( [ $text ] );

		$expected = [
			[
				'slug'  => 'gslider-blocks',
				'title' => 'GSlider Blocks',
				'icon'  => null,
			],
			$text,
		];

		if ( $result !== $expected ) {
			$this->fail( 'register_category() must prepend the GSlider Blocks category' );
		}
		echo "OK: register_category() prepends the GSlider Blocks category\n";
	}

	/**
	 * Verify a value that is not an array is returned unchanged.
	 *
	 * @return void
	 */
	public function test_register_category_handles_non_array_gracefully(): void {
		foreach ( [ null, false, 'text', 5 ] as $value ) {
			if ( RegistrationCategory::getInstance()->register_category( $value ) !== $value ) {
				$this->fail( 'register_category() must return a non-array value unchanged' );
			}
		}
		echo "OK: register_category() returns non-array values unchanged\n";
	}

	/**
	 * Verify Plugin::$services contains RegistrationCategory::class.
	 *
	 * @return void
	 */
	public function test_plugin_services_contains_registration_category(): void {
		$ref = new ReflectionProperty( Plugin::class, 'services' );
		if ( PHP_VERSION_ID < 80100 ) {
			$ref->setAccessible( true );
		}

		if ( ! in_array( RegistrationCategory::class, $ref->getValue( Plugin::getInstance() ), true ) ) {
			$this->fail( 'Plugin::$services does not contain RegistrationCategory::class' );
		}
		echo "OK: Plugin::\$services contains RegistrationCategory::class\n";
	}
}

// Standalone execution entry point.
( new RegistrationCategoryTest() )->run_all_tests();
