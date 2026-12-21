<?php
/**
 * Unit tests for GSlider\Admin\SvgUploadScanner.
 *
 * Verifies that:
 * 1. SvgUploadScanner implements Registrable and SingletonTrait, and is a plugin service.
 * 2. register() hooks the Media Library notice and the admin-post check handler.
 * 3. check_attachments() sorts files into passing, unsafe and unreadable, and never writes.
 * 4. run_check() pages through every SVG attachment and stores a non-autoloaded result.
 * 5. render_notice() shows nothing to non-administrators or outside the Media Library.
 * 6. render_notice() offers the check, with a nonce, when SVG files exist and none was run.
 * 7. render_notice() lists unsafe files that still exist, and reports a clean check.
 * 8. render_notice() reports files that could not be read and never calls them passing.
 * 9. dismiss() hides the offer or the result notice until the check is run again.
 * 10. The check is offered only for SVG files added before record_start() ran.
 * 11. The Plugins screen link brings the offer back after a dismissal or a clean result.
 *
 * Files live in an in-memory filesystem, so nothing is read from or written to disk.
 *
 * @package GSlider\Tests\Admin
 */

require_once dirname( __DIR__ ) . '/bootstrap.php';

use GSlider\Admin\SvgUploadScanner;
use GSlider\Interfaces\Registrable;
use GSlider\Plugin;

/**
 * In-memory stand-in for WP_Filesystem_Base that records writes.
 */
class SvgUploadScannerTestFilesystem {

	/**
	 * File contents keyed by path.
	 *
	 * @var string[]
	 */
	public $files = [];

	/**
	 * Number of write calls.
	 *
	 * @var int
	 */
	public $writes = 0;

	/**
	 * Checks if a file exists.
	 *
	 * @param string $path File path.
	 * @return bool
	 */
	public function exists( string $path ): bool {
		return isset( $this->files[ $path ] );
	}

	/**
	 * Reads a file.
	 *
	 * @param string $path File path.
	 * @return string|false
	 */
	public function get_contents( string $path ) {
		return $this->files[ $path ] ?? false;
	}

	/**
	 * Records a write.
	 *
	 * @param string $path    File path.
	 * @param string $content File content.
	 * @return bool
	 */
	public function put_contents( string $path, string $content ): bool {
		++$this->writes;
		$this->files[ $path ] = $content;
		return true;
	}
}

if ( ! function_exists( 'WP_Filesystem' ) ) {
	/**
	 * Loads the in-memory filesystem.
	 *
	 * @return bool
	 */
	function WP_Filesystem(): bool {
		global $wp_filesystem;
		if ( ! $wp_filesystem instanceof SvgUploadScannerTestFilesystem ) {
			$wp_filesystem = new SvgUploadScannerTestFilesystem();
		}
		return true;
	}
}

if ( ! function_exists( 'get_attached_file' ) ) {
	/**
	 * Returns the mock file path of an attachment.
	 *
	 * @param int $attachment_id Attachment ID.
	 * @return string|false
	 */
	function get_attached_file( $attachment_id ) {
		global $svg_scanner_attachments;
		return $svg_scanner_attachments[ (int) $attachment_id ]['path'] ?? false;
	}
}

if ( ! function_exists( 'get_post_mime_type' ) ) {
	/**
	 * Returns the mock MIME type of an attachment.
	 *
	 * @param int $attachment_id Attachment ID.
	 * @return string|false
	 */
	function get_post_mime_type( $attachment_id ) {
		global $svg_scanner_attachments;
		return $svg_scanner_attachments[ (int) $attachment_id ]['mime'] ?? false;
	}
}

if ( ! function_exists( 'get_posts' ) ) {
	/**
	 * Returns mock attachment IDs for the requested MIME type, one page at a time.
	 *
	 * @param array $args Query arguments.
	 * @return int[]
	 */
	function get_posts( $args = [] ) {
		global $svg_scanner_attachments, $svg_scanner_queries;
		$svg_scanner_queries[] = $args;

		$ids = [];
		$before = isset( $args['date_query'][0]['before'] ) ? strtotime( $args['date_query'][0]['before'] . ' UTC' ) : null;
		foreach ( (array) $svg_scanner_attachments as $id => $attachment ) {
			if ( ( $args['post_mime_type'] ?? '' ) !== $attachment['mime'] ) {
				continue;
			}
			if ( null !== $before && ( $attachment['date'] ?? 0 ) >= $before ) {
				continue;
			}
			$ids[] = (int) $id;
		}
		sort( $ids );

		$per_page = (int) ( $args['posts_per_page'] ?? 10 );
		$page     = max( 1, (int) ( $args['paged'] ?? 1 ) );
		return array_slice( $ids, ( $page - 1 ) * $per_page, $per_page );
	}
}

if ( ! function_exists( 'get_current_screen' ) ) {
	/**
	 * Returns the mock admin screen.
	 *
	 * @return object|null
	 */
	function get_current_screen() {
		global $svg_scanner_screen;
		return $svg_scanner_screen ? (object) [ 'id' => $svg_scanner_screen ] : null;
	}
}

if ( ! function_exists( 'get_edit_post_link' ) ) {
	/**
	 * Returns a mock edit link.
	 *
	 * @param int    $post_id Post ID.
	 * @param string $context Link context.
	 * @return string
	 */
	function get_edit_post_link( $post_id, $context = 'display' ) {
		unset( $context );
		return 'http://example.org/wp-admin/post.php?post=' . (int) $post_id . '&action=edit';
	}
}

if ( ! function_exists( 'wp_nonce_field' ) ) {
	/**
	 * Prints a mock nonce field.
	 *
	 * @param string $action Nonce action.
	 * @return void
	 */
	function wp_nonce_field( $action = -1 ) {
		echo '<input type="hidden" name="_wpnonce" value="mock_nonce_' . esc_attr( $action ) . '" />';
	}
}

if ( ! function_exists( 'wp_basename' ) ) {
	/**
	 * Returns the file name of a path.
	 *
	 * @param string $path File path.
	 * @return string
	 */
	function wp_basename( $path ) {
		return basename( (string) $path );
	}
}

if ( ! defined( 'GSLIDER_FILE' ) ) {
	define( 'GSLIDER_FILE', GSLIDER_DIR_PATH . 'gslider-blocks.php' );
}

if ( ! function_exists( 'plugin_basename' ) ) {
	/**
	 * Returns the mock plugin basename.
	 *
	 * @param string $file Plugin file path.
	 * @return string
	 */
	function plugin_basename( $file ) {
		return basename( dirname( (string) $file ) ) . '/' . basename( (string) $file );
	}
}

if ( ! function_exists( '_n' ) ) {
	/**
	 * Returns the singular or plural string.
	 *
	 * @param string $single Singular form.
	 * @param string $plural Plural form.
	 * @param int    $number Count.
	 * @return string
	 */
	function _n( $single, $plural, $number ) {
		return 1 === (int) $number ? $single : $plural;
	}
}

/**
 * Test class for GSlider\Admin\SvgUploadScanner.
 */
class SvgUploadScannerTest {

	const CLEAN  = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><path d="M0 0h10v10H0z"/></svg>';
	const UNSAFE = '<s:svg xmlns:s="http://www.w3.org/2000/svg"><s:script>alert(1)</s:script></s:svg>';

	// A file the old validator saved: it applies itself as an XSLT stylesheet that writes a script element.
	const STYLESHEET = '<?xml version="1.0"?><?xml-stylesheet type="text/xsl" href=""?><svg xmlns="http://www.w3.org/2000/svg" xmlns:xsl="http://www.w3.org/1999/XSL/Transform" xsl:version="1.0"><xsl:element name="script" namespace="http://www.w3.org/2000/svg">alert(1)</xsl:element></svg>';

	// Adobe XMP metadata uses processing instructions that do nothing in a browser.
	const XPACKET = '<svg xmlns="http://www.w3.org/2000/svg"><metadata><?xpacket begin="" id="W5M0MpCehiHzreSzNTczkc9d"?><?xpacket end="w"?></metadata><path d="M0 0h10v10H0z"/></svg>';

	// Passes validation, but an upload would change it while saving.
	const IMPORT = '<svg xmlns="http://www.w3.org/2000/svg"><style>@import url(https://example.com/a.css); .a{fill:#0a0}</style><rect class="a"/></svg>';
	const EXTERNAL = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><filter id="f"><feImage href="https://example.com/x.png"/></filter><rect width="10" height="10"/></svg>';

	/**
	 * Assert a condition is true.
	 *
	 * @param bool   $condition Condition.
	 * @param string $message   Message.
	 * @return void
	 */
	private function assert_true( bool $condition, string $message ): void {
		if ( ! $condition ) {
			fwrite( STDERR, "FAIL: {$message}\n" );
			exit( 1 );
		}
		fwrite( STDOUT, "OK: {$message}\n" );
	}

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
	 * Resets the mock media library, filesystem, options and user.
	 *
	 * @param array $files Map of attachment ID to SVG content (null for a missing file).
	 * @return void
	 */
	private function set_library( array $files ): void {
		global $svg_scanner_attachments, $svg_scanner_queries, $wp_filesystem, $wp_options, $current_caps, $svg_scanner_screen;
		$svg_scanner_attachments = [];
		$svg_scanner_queries     = [];
		$wp_filesystem           = new SvgUploadScannerTestFilesystem();
		$wp_options              = [];
		$current_caps            = [ 'manage_options' => true ];
		$svg_scanner_screen      = 'upload';
		unset( $_GET['gslider-svg-checked'], $_GET[ SvgUploadScanner::QUERY_ARG ] );

		foreach ( $files as $id => $content ) {
			$path                           = "/uploads/file-{$id}.svg";
			$svg_scanner_attachments[ $id ] = [
				'path' => $path,
				'mime' => 'image/svg+xml',
			];
			if ( null !== $content ) {
				$wp_filesystem->files[ $path ] = $content;
			}
		}
		// A PNG must never be checked.
		$svg_scanner_attachments[999] = [
			'path' => '/uploads/photo.png',
			'mime' => 'image/png',
		];
	}

	/**
	 * Captures the output of render_notice().
	 *
	 * @return string
	 */
	private function render(): string {
		ob_start();
		SvgUploadScanner::getInstance()->render_notice();
		return (string) ob_get_clean();
	}

	/**
	 * Run all test methods in class.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		echo "=== GSlider SvgUploadScanner Unit Tests ===\n\n";

		$this->test_class_contract_and_service();
		$this->test_register_hooks();
		$this->test_check_attachments_classifies_files();
		$this->test_run_check_pages_and_stores_result();
		$this->test_render_notice_is_admin_and_media_library_only();
		$this->test_render_notice_offers_check();
		$this->test_render_notice_lists_unsafe_and_reports_clean();
		$this->test_render_notice_reports_unreadable_files();
		$this->test_dismiss_hides_notice_until_next_check();
		$this->test_check_is_offered_only_for_older_files();
		$this->test_plugin_link_brings_the_offer_back();

		echo "\nAll SvgUploadScanner unit tests passed successfully!\n";
	}

	/**
	 * Test 1: Registrable, singleton and plugin service.
	 *
	 * @return void
	 */
	public function test_class_contract_and_service(): void {
		$scanner = SvgUploadScanner::getInstance();
		$this->assert_true( $scanner instanceof Registrable, 'SvgUploadScanner implements Registrable' );
		$this->assert_true( $scanner === SvgUploadScanner::getInstance(), 'SvgUploadScanner getInstance() returns the same instance' );

		$property = new ReflectionProperty( Plugin::class, 'services' );
		if ( PHP_VERSION_ID < 80100 ) {
			$property->setAccessible( true );
		}
		$this->assert_true( in_array( SvgUploadScanner::class, $property->getValue( Plugin::getInstance() ), true ), 'Plugin services include SvgUploadScanner' );
	}

	/**
	 * Test 2: register() hooks the notice and the check handler.
	 *
	 * @return void
	 */
	public function test_register_hooks(): void {
		global $wp_actions;
		$scanner = SvgUploadScanner::getInstance();
		$scanner->register();

		$starts = array_column( $wp_actions['admin_init'] ?? [], 'callback' );
		$this->assert_true( in_array( [ $scanner, 'record_start' ], $starts, true ), "register() hooks record_start into 'admin_init'" );

		$notices = array_column( $wp_actions['admin_notices'] ?? [], 'callback' );
		$this->assert_true( in_array( [ $scanner, 'render_notice' ], $notices, true ), "register() hooks render_notice into 'admin_notices'" );

		$handlers = array_column( $wp_actions[ 'admin_post_' . SvgUploadScanner::ACTION ] ?? [], 'callback' );
		$this->assert_true( in_array( [ $scanner, 'handle_check' ], $handlers, true ), 'register() hooks handle_check into the admin-post action' );

		global $wp_filters;
		$links = array_column( $wp_filters[ 'plugin_action_links_' . plugin_basename( GSLIDER_FILE ) ] ?? [], 'callback' );
		$this->assert_true( in_array( [ $scanner, 'add_plugin_link' ], $links, true ), 'register() adds the Check SVG files link to the plugin row' );

		$handlers = array_column( $wp_actions[ 'admin_post_' . SvgUploadScanner::DISMISS_ACTION ] ?? [], 'callback' );
		$this->assert_true( in_array( [ $scanner, 'handle_dismiss' ], $handlers, true ), 'register() hooks handle_dismiss into its admin-post action' );
	}

	/**
	 * Test 3: check_attachments() sorts files and never writes.
	 *
	 * @return void
	 */
	public function test_check_attachments_classifies_files(): void {
		global $wp_filesystem;
		$this->set_library(
			[
				1 => self::CLEAN,
				2 => self::UNSAFE,
				3 => null,
				4 => 'not xml',
				5 => self::STYLESHEET,
				6 => self::XPACKET,
				7 => self::IMPORT,
				8 => self::EXTERNAL,
			]
		);

		$result = SvgUploadScanner::getInstance()->check_attachments( [ 1, 2, 3, 4, 5, 6, 7, 8 ] );
		$this->assert_same( 7, $result['checked'], 'check_attachments() counts the files it could read' );
		$this->assert_same( [ 2, 4, 5, 7, 8 ], $result['unsafe'], 'check_attachments() lists files that fail the upload check, including malformed XML, an xml-stylesheet instruction, CSS @import and external references an upload would strip, but not other processing instructions' );
		$this->assert_same( [ 3 ], $result['unreadable'], 'check_attachments() lists files it could not read' );
		$this->assert_same( 0, $wp_filesystem->writes, 'check_attachments() never writes to a file' );
		$this->assert_same( self::UNSAFE, $wp_filesystem->files['/uploads/file-2.svg'], 'check_attachments() leaves unsafe files unchanged' );
	}

	/**
	 * Test 4: run_check() covers every SVG attachment across pages and stores the result.
	 *
	 * @return void
	 */
	public function test_run_check_pages_and_stores_result(): void {
		global $wp_options, $svg_scanner_queries;
		$files = [];
		for ( $id = 1; $id <= 450; $id++ ) {
			$files[ $id ] = 0 === $id % 150 ? self::UNSAFE : self::CLEAN;
		}
		$this->set_library( $files );

		$result = SvgUploadScanner::getInstance()->run_check();
		$this->assert_same( 450, $result['checked'], 'run_check() checks every SVG attachment across pages' );
		$this->assert_same( [ 150, 300, 450 ], $result['unsafe'], 'run_check() collects unsafe files from every page' );
		$this->assert_same( 3, count( $svg_scanner_queries ), 'run_check() reads attachments in pages of 200' );
		$this->assert_same( 'image/svg+xml', $svg_scanner_queries[0]['post_mime_type'], 'run_check() only queries SVG attachments' );
		$this->assert_same( $result, $wp_options[ SvgUploadScanner::OPTION ] ?? null, 'run_check() stores the result in its option' );
	}

	/**
	 * Test 5: render_notice() is for administrators on the Media Library only.
	 *
	 * @return void
	 */
	public function test_render_notice_is_admin_and_media_library_only(): void {
		global $current_caps, $svg_scanner_screen;
		$this->set_library( [ 1 => self::UNSAFE ] );

		$current_caps = [ 'upload_files' => true ];
		$this->assert_same( '', $this->render(), 'render_notice() shows nothing to users without manage_options' );

		$current_caps       = [ 'manage_options' => true ];
		$svg_scanner_screen = 'dashboard';
		$this->assert_same( '', $this->render(), 'render_notice() shows nothing outside the Media Library' );
	}

	/**
	 * Test 6: render_notice() offers the check when SVG files exist and none was run.
	 *
	 * @return void
	 */
	public function test_render_notice_offers_check(): void {
		$this->set_library( [] );
		$this->assert_same( '', $this->render(), 'render_notice() shows nothing when there are no SVG files' );

		$this->set_library( [ 1 => self::CLEAN ] );
		$html = $this->render();
		$this->assert_true( false !== strpos( $html, 'Check SVG files' ), 'render_notice() offers the check when SVG files exist' );
		$this->assert_true( false !== strpos( $html, 'admin-post.php' ) && false !== strpos( $html, 'value="' . SvgUploadScanner::ACTION . '"' ), 'render_notice() posts the check to admin-post with its action' );
		$this->assert_true( false !== strpos( $html, 'mock_nonce_' . SvgUploadScanner::ACTION ), 'render_notice() includes a nonce for the check' );
		$this->assert_true( false !== strpos( $html, 'Nothing is changed or deleted.' ), 'render_notice() says the check does not change files' );
		$this->assert_true( false !== strpos( $html, 'value="' . SvgUploadScanner::DISMISS_ACTION . '"' ) && false !== strpos( $html, 'mock_nonce_' . SvgUploadScanner::DISMISS_ACTION ), 'render_notice() lets the offer be dismissed without running the check' );
	}

	/**
	 * Test 7: render_notice() lists unsafe files that still exist, and reports a clean check.
	 *
	 * @return void
	 */
	public function test_render_notice_lists_unsafe_and_reports_clean(): void {
		global $svg_scanner_attachments;
		$this->set_library(
			[
				1 => self::CLEAN,
				2 => self::UNSAFE,
				3 => self::UNSAFE,
			]
		);
		SvgUploadScanner::getInstance()->run_check();

		// Attachment 3 is deleted after the check.
		unset( $svg_scanner_attachments[3] );

		$html = $this->render();
		$this->assert_true( false !== strpos( $html, '1 SVG file in your Media Library does not match what the current upload check would save' ), 'render_notice() counts only unsafe files that still exist' );
		$this->assert_true( false !== strpos( $html, 'post.php?post=2' ) && false !== strpos( $html, 'file-2.svg' ), 'render_notice() links to the unsafe file' );
		$this->assert_true( false === strpos( $html, 'file-3.svg' ), 'render_notice() drops files deleted after the check' );
		$this->assert_true( false !== strpos( $html, 'does not change or delete them' ), 'render_notice() says files are not changed' );
		$this->assert_true( false !== strpos( $html, 'Check again' ), 'render_notice() offers to check again' );
		$this->assert_true( false !== strpos( $html, 'value="' . SvgUploadScanner::DISMISS_ACTION . '"' ) && false !== strpos( $html, 'mock_nonce_' . SvgUploadScanner::DISMISS_ACTION ), 'render_notice() offers to dismiss the list, with its own nonce' );
		$this->assert_true( false === strpos( $html, 'could not read' ), 'render_notice() does not mention unreadable files when every file was read' );

		$this->set_library( [ 1 => self::CLEAN ] );
		SvgUploadScanner::getInstance()->run_check();
		$this->assert_same( '', $this->render(), 'render_notice() stays quiet after a clean check' );

		$_GET['gslider-svg-checked'] = '1';
		$html                        = $this->render();
		unset( $_GET['gslider-svg-checked'] );
		$this->assert_true( false !== strpos( $html, 'checked 1 SVG file. It passes' ), 'render_notice() confirms a clean check right after it ran' );
	}

	/**
	 * Test 8: render_notice() reports files that could not be read and never calls them passing.
	 *
	 * @return void
	 */
	public function test_render_notice_reports_unreadable_files(): void {
		// No file can be read, as with offloaded media or a filesystem that cannot be loaded.
		$this->set_library(
			[
				1 => null,
				2 => null,
			]
		);
		$result = SvgUploadScanner::getInstance()->run_check();
		$this->assert_same( [ 1, 2 ], $result['unreadable'], 'run_check() stores the files it could not read' );

		$_GET['gslider-svg-checked'] = '1';
		$html                        = $this->render();
		unset( $_GET['gslider-svg-checked'] );
		$this->assert_true( false !== strpos( $html, 'could not read 2 SVG files' ), 'render_notice() says how many files could not be read right after the check' );
		$this->assert_true( false === strpos( $html, 'pass the current upload check' ), 'render_notice() never reports unread files as passing' );

		$html = $this->render();
		$this->assert_true( false !== strpos( $html, 'could not read 2 SVG files' ) && false !== strpos( $html, 'Check again' ), 'render_notice() keeps the unreadable warning, with a way to check again, on later visits' );

		// One unsafe and one unreadable file: both are reported in the same notice.
		$this->set_library(
			[
				1 => self::UNSAFE,
				2 => null,
				3 => self::CLEAN,
			]
		);
		SvgUploadScanner::getInstance()->run_check();
		$html = $this->render();
		$this->assert_true( false !== strpos( $html, '1 SVG file in your Media Library does not match what the current upload check would save' ) && false !== strpos( $html, 'could not read 1 SVG file ' ), 'render_notice() reports unsafe and unreadable files together' );

		// Nothing was read and nothing is left to report: no success message for zero files.
		$this->set_library( [] );
		SvgUploadScanner::getInstance()->run_check();
		$_GET['gslider-svg-checked'] = '1';
		$html                        = $this->render();
		unset( $_GET['gslider-svg-checked'] );
		$this->assert_same( '', $html, 'render_notice() does not report a pass when no file was checked' );
	}

	/**
	 * Test 9: dismiss() hides the result notice until the check is run again.
	 *
	 * @return void
	 */
	public function test_dismiss_hides_notice_until_next_check(): void {
		global $wp_options, $wp_filesystem;
		$scanner = SvgUploadScanner::getInstance();

		$this->set_library( [ 1 => self::CLEAN ] );
		$this->assert_true( false !== strpos( $this->render(), 'Check SVG files' ), 'render_notice() offers the check before it is dismissed' );
		$scanner->dismiss();
		$this->assert_same( '', $this->render(), 'render_notice() shows nothing after the offer is dismissed without a check' );
		$this->assert_same( [ 'dismissed' => true ], $wp_options[ SvgUploadScanner::OPTION ] ?? null, 'dismiss() stores only the dismissal when no check has run' );

		$this->set_library(
			[
				1 => self::UNSAFE,
				2 => self::CLEAN,
			]
		);
		$scanner->run_check();
		$this->assert_true( false !== strpos( $this->render(), 'does not match what the current upload check would save' ), 'render_notice() lists the unsafe file before it is dismissed' );

		$scanner->dismiss();
		$this->assert_same( '', $this->render(), 'render_notice() shows nothing after the result is dismissed' );
		$this->assert_same( [ 1 ], $wp_options[ SvgUploadScanner::OPTION ]['unsafe'] ?? null, 'dismiss() keeps the stored result' );
		$this->assert_same( 0, $wp_filesystem->writes, 'dismiss() never writes to a file' );

		$scanner->run_check();
		$this->assert_true( false !== strpos( $this->render(), 'does not match what the current upload check would save' ), 'render_notice() lists the file again after a new check' );
	}

	/**
	 * Test 10: the check is offered only for SVG files added before record_start() ran.
	 *
	 * @return void
	 */
	public function test_check_is_offered_only_for_older_files(): void {
		global $wp_options, $svg_scanner_attachments, $svg_scanner_queries;
		$scanner = SvgUploadScanner::getInstance();

		$this->set_library( [ 1 => self::CLEAN ] );
		$scanner->record_start();
		$since = $wp_options[ SvgUploadScanner::SINCE_OPTION ] ?? null;
		$this->assert_true( is_int( $since ) && abs( time() - $since ) < 5, 'record_start() stores the current time' );

		$wp_options[ SvgUploadScanner::SINCE_OPTION ] = 1000;
		$scanner->record_start();
		$this->assert_same( 1000, $wp_options[ SvgUploadScanner::SINCE_OPTION ], 'record_start() keeps a time that is already stored' );

		// Uploaded after the start time: it went through the current upload check.
		$svg_scanner_attachments[1]['date'] = 2000;
		$this->assert_same( '', $this->render(), 'render_notice() does not offer the check for an SVG added after the start time' );
		$query = end( $svg_scanner_queries );
		$this->assert_same( 'post_date_gmt', $query['date_query'][0]['column'] ?? null, 'render_notice() compares the upload time in GMT' );
		$this->assert_same( '1970-01-01 00:16:40', $query['date_query'][0]['before'] ?? null, 'render_notice() looks for SVG files from before the start time' );

		// Uploaded in the same second as the start time: also checked on upload.
		$svg_scanner_attachments[1]['date'] = 1000;
		$this->assert_same( '', $this->render(), 'render_notice() does not offer the check for an SVG added at the start time' );

		// Uploaded before the start time: saved by the older rules.
		$svg_scanner_attachments[1]['date'] = 999;
		$this->assert_true( false !== strpos( $this->render(), 'Check SVG files' ), 'render_notice() offers the check for an SVG added before the start time' );

		// Without a stored start time every SVG counts.
		unset( $wp_options[ SvgUploadScanner::SINCE_OPTION ] );
		$svg_scanner_attachments[1]['date'] = 2000;
		$this->assert_true( false !== strpos( $this->render(), 'Check SVG files' ), 'render_notice() offers the check when no start time is stored' );
	}

	/**
	 * Test 11: the Plugins screen link brings the offer back after a dismissal or a clean result.
	 *
	 * @return void
	 */
	public function test_plugin_link_brings_the_offer_back(): void {
		global $current_caps, $wp_options, $svg_scanner_attachments;
		$scanner = SvgUploadScanner::getInstance();

		$this->set_library( [ 1 => self::UNSAFE ] );
		$links = $scanner->add_plugin_link( [ '<a href="#">Deactivate</a>' ] );
		$this->assert_same( 2, count( $links ), 'add_plugin_link() adds one link for an administrator' );
		$this->assert_true( false !== strpos( $links[1], 'upload.php?' . SvgUploadScanner::QUERY_ARG . '=1' ) && false !== strpos( $links[1], 'Check SVG files' ), 'add_plugin_link() links to the Media Library with the query argument' );

		$current_caps = [ 'upload_files' => true ];
		$this->assert_same( [ 'x' ], $scanner->add_plugin_link( [ 'x' ] ), 'add_plugin_link() adds nothing for a user without manage_options' );
		$_GET[ SvgUploadScanner::QUERY_ARG ] = '1';
		$this->assert_same( '', $this->render(), 'render_notice() shows nothing to a user without manage_options, even with the query argument' );
		$current_caps = [ 'manage_options' => true ];
		unset( $_GET[ SvgUploadScanner::QUERY_ARG ] );

		// Dismissed offer: quiet without the argument, offered again with it.
		$scanner->dismiss();
		$this->assert_same( '', $this->render(), 'render_notice() stays quiet after a dismissal without the query argument' );
		$_GET[ SvgUploadScanner::QUERY_ARG ] = '1';
		$html = $this->render();
		$this->assert_true( false !== strpos( $html, 'Check SVG files' ) && false !== strpos( $html, 'value="' . SvgUploadScanner::DISMISS_ACTION . '"' ), 'render_notice() offers the check again, with Dismiss, when the query argument is set' );
		unset( $_GET[ SvgUploadScanner::QUERY_ARG ] );

		// Clean result: quiet without the argument, offered again with it.
		$this->set_library( [ 1 => self::CLEAN ] );
		$scanner->run_check();
		$this->assert_same( '', $this->render(), 'render_notice() stays quiet after a clean check without the query argument' );
		$_GET[ SvgUploadScanner::QUERY_ARG ] = '1';
		$this->assert_true( false !== strpos( $this->render(), 'Check SVG files' ), 'render_notice() offers the check again after a clean check when the query argument is set' );

		// An SVG added after the start time still counts when the check is asked for.
		$wp_options[ SvgUploadScanner::SINCE_OPTION ] = 1000;
		$svg_scanner_attachments[1]['date']           = 2000;
		$this->assert_true( false !== strpos( $this->render(), 'Check SVG files' ), 'render_notice() offers the check for newer SVG files when it is asked for' );

		// No SVG at all: a short message instead of the offer.
		$this->set_library( [] );
		$_GET[ SvgUploadScanner::QUERY_ARG ] = '1';
		$html = $this->render();
		$this->assert_true( false !== strpos( $html, 'no SVG files to check' ) && false === strpos( $html, 'Check SVG files' ), 'render_notice() says there is nothing to check when the library has no SVG files' );
		unset( $_GET[ SvgUploadScanner::QUERY_ARG ] );
	}
}

( new SvgUploadScannerTest() )->run_all_tests();
