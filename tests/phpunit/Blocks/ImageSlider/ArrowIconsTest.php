<?php
/**
 * Unit tests for GSlider\Blocks\ImageSlider\ArrowIcons.
 *
 * Runs on the old content of the Image Slider: what WordPress stored for an
 * Author, and sliders saved without and with their icons.
 *
 * @package GSlider\Tests\Blocks\ImageSlider
 */

if ( ! function_exists( 'wp_json_file_decode' ) ) {
	/**
	 * Stub for WordPress wp_json_file_decode() that counts its calls.
	 *
	 * @param string $file    File.
	 * @param array  $options Options.
	 * @return mixed
	 */
	function wp_json_file_decode( $file, $options = array() ) {
		$GLOBALS['gslider_test_files_read'][] = $file;
		return json_decode( (string) file_get_contents( $file ), ! empty( $options['associative'] ) );
	}
}

require_once dirname( __DIR__, 2 ) . '/bootstrap.php';
require_once ABSPATH . 'includes/Interfaces/Registrable.php';
require_once ABSPATH . 'includes/Traits/SingletonTrait.php';
require_once ABSPATH . 'includes/Carousel/IconMarkup.php';
require_once ABSPATH . 'includes/Blocks/ImageSlider/ArrowIcons.php';

use GSlider\Blocks\ImageSlider\ArrowIcons;
use GSlider\Interfaces\Registrable;

/**
 * Test class for GSlider\Blocks\ImageSlider\ArrowIcons.
 */
class ArrowIconsTest {

	const FIXTURES = ABSPATH . 'src/blocks/image-slider/test/fixtures/';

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
	 * Reads a saved block.
	 *
	 * @param string $file File below the fixtures.
	 * @param array  $set  Attributes to set in place of the saved ones.
	 * @return array{0: string, 1: array} Its HTML and the parsed block.
	 */
	private function saved( string $file, array $set = array() ): array {
		$content = (string) file_get_contents( self::FIXTURES . $file );
		if ( ! preg_match( '/^<!-- wp:gslider-blocks\/image-slider (\{.*?\}) -->\n(.*)\n<!-- \/wp:/s', $content, $parts ) ) {
			fwrite( STDERR, "FAIL: {$file} cannot be read\n" );
			exit( 1 );
		}
		return array(
			$parts[2],
			array(
				'blockName' => 'gslider-blocks/image-slider',
				'attrs'     => array_merge( json_decode( $parts[1], true ), $set ),
			),
		);
	}

	/**
	 * Reads what each arrow of the custom wrapper holds.
	 *
	 * @param string $html Block markup.
	 * @return string[] Previous and next.
	 */
	private function arrows( string $html ): array {
		preg_match_all( '/<div class="swiper-button-(?:prev|next)"[^>]*>(.*?)<\/div>/s', $html, $found );
		return $found[1];
	}

	/**
	 * Returns the path of an icon in the library.
	 *
	 * @param string $name Icon.
	 * @return string
	 */
	private function path( string $name ): string {
		static $library = null;
		$library        = $library ?? json_decode( (string) file_get_contents( ABSPATH . 'assets/icon-library/font-awesome.json' ), true );
		return $library[ $name ]['svg']['solid']['path'];
	}

	/**
	 * Forgets stored icons and read files.
	 *
	 * @return void
	 */
	private function reset(): void {
		delete_option( ArrowIcons::OPTION );
		$GLOBALS['gslider_test_files_read'] = array();
	}

	/**
	 * Run all test methods in class.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		$this->test_service();
		$this->test_fills_empty_arrows();
		$this->test_leaves_the_rest_alone();
		$this->test_names_of_icons();
		$this->test_reads_the_library_once();
		$this->test_keeps_few_unknown_names();
		$this->test_can_be_switched_off();
		echo "\nAll Image Slider ArrowIcons unit tests passed.\n";
	}

	/**
	 * It is a service on the render of the Image Slider.
	 *
	 * @return void
	 */
	private function test_service(): void {
		global $wp_filters;
		$icons = ArrowIcons::getInstance();
		$this->assert_same( true, $icons instanceof Registrable, 'ArrowIcons implements Registrable' );
		$icons->register();
		$this->assert_same( array( $icons, 'fill' ), $wp_filters['render_block_gslider-blocks/image-slider'][0]['callback'], 'It filters the rendered Image Slider' );
		$this->assert_same( 1, substr_count( (string) file_get_contents( ABSPATH . 'includes/Plugin.php' ), 'ArrowIcons::class' ), 'It is a service of the plugin' );
	}

	/**
	 * Empty custom arrows get the icon of their side.
	 *
	 * @return void
	 */
	private function test_fills_empty_arrows(): void {
		foreach (
			array(
				'content/filtered-wp66-arrows-inside-icons.html' => 'Stored for an Author, no tabindex',
				'content/synthetic-no-icons.html'    => 'Saved without the icon library, with tabindex',
				'save/arrows-outside-no-library.html' => 'Outside arrows, saved without the icon library',
			) as $file => $label
		) {
			$this->reset();
			list( $html, $block ) = $this->saved(
				$file,
				array(
					'navigationArrowsIconLeft'  => 'angle-left',
					'navigationArrowsIconRight' => 'angle-right',
				)
			);
			$this->assert_same( array( '', '' ), $this->arrows( $html ), "{$label}: both arrows are empty" );

			$filled = ArrowIcons::getInstance()->fill( $html, $block );
			$arrows = $this->arrows( $filled );
			$this->assert_same( 1, substr_count( $arrows[0], ' d="' . $this->path( 'angle-left' ) . '"' ), "{$label}: the left icon is there" );
			$this->assert_same( 1, substr_count( $arrows[1], ' d="' . $this->path( 'angle-right' ) . '"' ), "{$label}: the right icon is there" );
			$this->assert_same( $html, str_replace( $arrows, '', $filled ), "{$label}: nothing else changes" );
		}

		// save() prints the icon when the image has no address.
		$this->reset();
		list( $html, $block ) = $this->saved(
			'content/synthetic-no-icons.html',
			array( 'navigationArrowsIconLeftAlign' => 'image' )
		);
		$this->assert_same( 2, substr_count( ArrowIcons::getInstance()->fill( $html, $block ), '<svg' ), 'An image without an address counts as an icon' );
	}

	/**
	 * Whatever holds something, or was never meant to hold an icon, is unchanged.
	 *
	 * @return void
	 */
	private function test_leaves_the_rest_alone(): void {
		$this->reset();
		$files = array_merge( glob( self::FIXTURES . 'save/*.html' ), glob( self::FIXTURES . 'content/*.html' ) );
		$same  = 0;
		foreach ( $files as $path ) {
			$file                 = substr( $path, strlen( self::FIXTURES ) );
			list( $html, $block ) = $this->saved( $file );
			$is_empty             = preg_match( '/no-library|no-icons|filtered-wp66-arrows-inside-icons|images-without-url/', $file );
			if ( $is_empty ) {
				continue;
			}
			if ( ArrowIcons::getInstance()->fill( $html, $block ) !== $html ) {
				fwrite( STDERR, "FAIL: {$file} is changed\n" );
				exit( 1 );
			}
			++$same;
		}
		$this->assert_same( true, $same > 100, "{$same} sliders with an icon, an image or default arrows are byte for byte the same" );
		$this->assert_same( array(), $GLOBALS['gslider_test_files_read'], 'The icon library is not read for them' );

		list( $html, $block ) = $this->saved(
			'content/synthetic-no-icons.html',
			array(
				'navigationArrowsIconLeftAlign'    => 'image',
				'navigationArrowsIconLeftImageUrl' => 'https://example.com/left.png',
			)
		);
		$arrows = $this->arrows( ArrowIcons::getInstance()->fill( $html, $block ) );
		$this->assert_same( '', $arrows[0], 'A side set to an image is unchanged' );
		$this->assert_same( true, '' !== $arrows[1], 'The other side gets its icon' );

		list( $html, $block ) = $this->saved( 'content/synthetic-no-icons.html', array( 'navigationArrowsIconSwitcher' => false ) );
		$this->assert_same( $html, ArrowIcons::getInstance()->fill( $html, $block ), 'With custom arrows off nothing changes' );

		$this->assert_same( null, ArrowIcons::getInstance()->fill( null, $block ), 'A block without markup stays without' );
		$this->assert_same( 'text', ArrowIcons::getInstance()->fill( 'text' ), 'A block without attributes is unchanged' );
	}

	/**
	 * Names that the attribute can hold.
	 *
	 * @return void
	 */
	private function test_names_of_icons(): void {
		$this->reset();
		$left = function ( $icon ): string {
			list( $html, $block ) = $this->saved( 'content/synthetic-no-icons.html', array( 'navigationArrowsIconLeft' => $icon ) );
			return $this->arrows( ArrowIcons::getInstance()->fill( $html, $block ) )[0];
		};
		$this->assert_same( $left( 'angle-left' ), $left( 'fas fa-angle-left' ), 'A name with the classes of the icon font is the same icon' );
		$this->assert_same( true, false !== strpos( $left( 'arrow-left' ), 'viewBox="0 0 448 512"' ), 'The default icon comes from IconMarkup' );
		$this->assert_same( true, false !== strpos( $left( 'align-right' ), 'viewBox="0 0 18 12"' ), 'An alignment icon has the drawing save() has for it' );

		foreach ( array( 'no-such-icon', '../angle-left', '"><script>', '', 5, null, array( 'angle-left' ) ) as $icon ) {
			$result = $left( $icon );
			$this->assert_same( null === $icon, '' !== $result, 'No icon for ' . var_export( $icon, true ) . ( null === $icon ? ' but the default' : '' ) );
		}

		// The drawings of savedIcon.tsx, so the two cannot drift apart.
		$source = (string) file_get_contents( ABSPATH . 'src/utils/savedIcon.tsx' );
		foreach ( array( 'align-center', 'align-left', 'align-right', 'align-justify' ) as $icon ) {
			preg_match( '/ d="([^"]+)"/', $left( $icon ), $path );
			$this->assert_same( 1, preg_match( "/'" . $icon . "': \{[^}]*d: '" . preg_quote( $path[1], '/' ) . "'/", $source ), "{$icon} is drawn as in savedIcon.tsx" );
		}
	}

	/**
	 * The file of 2 MB is read once per icon and version.
	 *
	 * @return void
	 */
	private function test_reads_the_library_once(): void {
		$this->reset();
		list( $html, $block ) = $this->saved(
			'content/synthetic-no-icons.html',
			array(
				'navigationArrowsIconLeft'  => 'angle-left',
				'navigationArrowsIconRight' => 'no-such-icon',
			)
		);
		$first = ArrowIcons::getInstance()->fill( $html, $block );
		$this->assert_same( 2, count( $GLOBALS['gslider_test_files_read'] ), 'The library is read once for each of two icons' );
		$this->assert_same( $first, ArrowIcons::getInstance()->fill( $html, $block ), 'The second view is the same' );
		$this->assert_same( 2, count( $GLOBALS['gslider_test_files_read'] ), 'and reads nothing, not for an unknown icon either' );

		$stored            = get_option( ArrowIcons::OPTION );
		$stored['version'] = '0.0.1';
		update_option( ArrowIcons::OPTION, $stored );
		ArrowIcons::getInstance()->fill( $html, $block );
		$this->assert_same( 4, count( $GLOBALS['gslider_test_files_read'] ), 'Another version of the plugin reads them again' );

		update_option( ArrowIcons::OPTION, 'broken' );
		$this->assert_same( $first, ArrowIcons::getInstance()->fill( $html, $block ), 'A broken option is replaced' );
	}

	/**
	 * Names that do not exist cannot make the option grow without end.
	 *
	 * @return void
	 */
	private function test_keeps_few_unknown_names(): void {
		$this->reset();
		$render = function ( string $icon ): string {
			list( $html, $block ) = $this->saved(
				'content/synthetic-no-icons.html',
				array(
					'navigationArrowsIconLeft'  => $icon,
					'navigationArrowsIconRight' => 'arrow-right',
				)
			);
			return $this->arrows( ArrowIcons::getInstance()->fill( $html, $block ) )[0];
		};
		for ( $i = 0; $i < ArrowIcons::MAX_UNKNOWN + 5; $i++ ) {
			$render( 'no-such-icon-' . $i );
		}
		$this->assert_same( ArrowIcons::MAX_UNKNOWN, count( get_option( ArrowIcons::OPTION )['icons'] ), 'The option keeps a fixed number of unknown names' );

		$GLOBALS['gslider_test_files_read'] = array();
		$render( 'no-such-icon-0' );
		$this->assert_same( 0, count( $GLOBALS['gslider_test_files_read'] ), 'A kept unknown name reads nothing' );

		$first = $render( 'angle-left' );
		$this->assert_same( 1, substr_count( $first, ' d="' . $this->path( 'angle-left' ) . '"' ), 'A known icon is drawn when the limit is reached' );
		$this->assert_same( $first, $render( 'angle-left' ), 'and drawn the same again' );
		$this->assert_same( 1, count( $GLOBALS['gslider_test_files_read'] ), 'from the option, so it is still stored' );
	}

	/**
	 * The filter gives the HTML of before.
	 *
	 * @return void
	 */
	private function test_can_be_switched_off(): void {
		list( $html, $block ) = $this->saved( 'content/synthetic-no-icons.html' );
		add_filter(
			'gslider_image_slider_fill_arrow_icons',
			static function () {
				return false;
			}
		);
		$this->assert_same( $html, ArrowIcons::getInstance()->fill( $html, $block ), 'With the filter set to false the HTML is the input' );
		remove_all_filters( 'gslider_image_slider_fill_arrow_icons' );
	}
}

( new ArrowIconsTest() )->run_all_tests();
