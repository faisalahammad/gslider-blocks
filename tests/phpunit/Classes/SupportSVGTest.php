<?php
/**
 * Unit tests for GSlider\Classes\SupportSVG.
 *
 * Verifies that:
 * 1. SupportSVG implements Registrable interface and SingletonTrait.
 * 2. register() hooks upload_mimes, the upload and sideload prefilters, wp_prepare_attachment_for_js and admin_init.
 * 2a. registerUploadValidation() hooks only the upload and sideload prefilters.
 * 3. allowSvgMimeType() adds svg (not svgz) without removing existing MIME types.
 * 3a. gslider_svg_upload_capability can restrict who may upload SVG; the default keeps every uploader.
 * 4. validateSvgUpload() rejects SVGs with <script> elements.
 * 5. validateSvgUpload() rejects SVGs with event handler attributes.
 * 6. validateSvgUpload() rejects external XML entities (XXE) and never expands them into the saved file.
 * 7. validateSvgUpload() accepts clean vector SVGs.
 * 7a. validateSvgUpload() rejects active content hidden behind namespace prefixes or the XHTML namespace, and non-SVG roots.
 * 7b. validateSvgUpload() rejects DOCTYPE internal subsets that can add markup, attributes or external content.
 * 7c. validateSvgUpload() still accepts and keeps real-world exports from design tools unchanged, and drops processing instructions.
 * 7d. validateSvgUpload() accepts a comment inside the DOCTYPE without a fatal error.
 * 7e. validateSvgUpload() returns an error instead of a fatal error when the filesystem cannot be loaded.
 * 3b. gslider_svg_upload_enabled turns the plugin's SVG handling off, so another plugin can own it.
 * 7f. validateSvgUpload() accepts only known SVG elements in the SVG namespace.
 * 7g. validateSvgUpload() drops external href on non-link elements, @import rules and elements inside <style>, keeping the rest of the drawing, and reads <style> text without the text of child elements.
 * 7h. validateSvgUpload() keeps only known attributes on SVG elements, and leaves editor namespaces alone.
 * 7i. Outside wp-admin, validateSvgUpload() only refuses prohibited content and leaves the file unchanged.
 * 7k. Outside wp-admin, validateSvgUpload() refuses content that loads or applies something else, including @import after a bad url, @import after <!--url(), any style text removeCssImports() would rewrite, a style element with a child element, and external CSS url() targets, also with an escaped url() name.
 * 7l. Outside wp-admin, validateSvgUpload() reads the temporary file directly when WP_Filesystem() cannot load.
 * 7m. validateSvgUpload() and isSafeSvgContent() read a style text with a long run of CSS escapes in linear time.
 * 7j. isSafeSvgContent() accepts clean files with comments between indented elements.
 * 8. fixSvgThumbnail() sets full size dimensions for SVG attachments only.
 *
 * Uploaded files live in an in-memory filesystem, so nothing is written to disk.
 *
 * @package GSlider\Tests\Classes
 */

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

/**
 * In-memory stand-in for WP_Filesystem_Base, keyed by file path.
 */
class SupportSVGTestFilesystem {

	/**
	 * File contents keyed by path.
	 *
	 * @var string[]
	 */
	public $files = [];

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
	 * Writes a file.
	 *
	 * @param string $path    File path.
	 * @param string $content File content.
	 * @return bool
	 */
	public function put_contents( string $path, string $content ): bool {
		$this->files[ $path ] = $content;
		return true;
	}
}

/**
 * In-memory stream served as the target of the XXE test entity.
 *
 * Counts how many times libxml opens it, so the test can prove the
 * external entity is never fetched.
 */
class SupportSVGTestEntityStream {

	/**
	 * Text returned when the stream is read.
	 */
	const CANARY = 'GSLIDER_XXE_CANARY';

	/**
	 * Number of times the stream was opened.
	 *
	 * @var int
	 */
	public static $opened = 0;

	/**
	 * Stream context set by PHP.
	 *
	 * @var resource|null
	 */
	public $context;

	/**
	 * Read position.
	 *
	 * @var int
	 */
	private $position = 0;

	/**
	 * Opens the stream.
	 *
	 * @param string      $path        Stream URL.
	 * @param string      $mode        Open mode.
	 * @param int         $options     Stream options.
	 * @param string|null $opened_path Opened path.
	 * @return bool
	 */
	public function stream_open( string $path, string $mode, int $options, ?string &$opened_path ): bool {
		self::$opened++;
		return true;
	}

	/**
	 * Reads from the stream.
	 *
	 * @param int $count Bytes to read.
	 * @return string
	 */
	public function stream_read( int $count ): string {
		$chunk           = (string) substr( self::CANARY, $this->position, $count );
		$this->position += strlen( $chunk );
		return $chunk;
	}

	/**
	 * Checks for end of stream.
	 *
	 * @return bool
	 */
	public function stream_eof(): bool {
		return $this->position >= strlen( self::CANARY );
	}

	/**
	 * Returns stream stats.
	 *
	 * @return array
	 */
	public function stream_stat(): array {
		return [];
	}

	/**
	 * Returns URL stats.
	 *
	 * @param string $path  Stream URL.
	 * @param int    $flags Stat flags.
	 * @return array
	 */
	public function url_stat( string $path, int $flags ): array {
		return [];
	}
}

stream_wrapper_register( 'gslidertest', SupportSVGTestEntityStream::class );

if ( ! function_exists( 'WP_Filesystem' ) ) {
	function WP_Filesystem(): bool {
		global $wp_filesystem, $wp_filesystem_fails;
		if ( ! empty( $wp_filesystem_fails ) ) {
			$wp_filesystem = null;
			return false;
		}
		$wp_filesystem = new SupportSVGTestFilesystem();
		return true;
	}
}

if ( ! function_exists( 'wp_kses' ) ) {
	/**
	 * Lightweight DOMDocument-backed wp_kses() stub modeling WordPress KSES allowlist filtering.
	 *
	 * @param string $string       Content to filter through KSES.
	 * @param array  $allowed_html Allowed tags and lowercase attribute flags.
	 * @return string Filtered HTML/SVG markup.
	 */
	function wp_kses( $string, $allowed_html ) {
		if ( ! is_string( $string ) || '' === $string ) {
			return '';
		}

		$normalized_allowed = [];
		if ( is_array( $allowed_html ) ) {
			foreach ( $allowed_html as $tag => $attrs ) {
				$tag_lower                        = strtolower( (string) $tag );
				$normalized_allowed[ $tag_lower ] = [];
				if ( is_array( $attrs ) ) {
					foreach ( $attrs as $attr => $enabled ) {
						$normalized_allowed[ $tag_lower ][ strtolower( (string) $attr ) ] = (bool) $enabled;
					}
				}
			}
		}

		$previous_errors = libxml_use_internal_errors( true );
		$doc             = new DOMDocument();
		$wrapped         = '<?xml encoding="utf-8" ?><div id="__gslider_kses_root__">' . $string . '</div>';
		$loaded          = $doc->loadHTML( $wrapped, LIBXML_NONET | LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD | LIBXML_NOERROR | LIBXML_NOWARNING );
		libxml_clear_errors();
		libxml_use_internal_errors( $previous_errors );

		if ( ! $loaded ) {
			return '';
		}

		$root = null;
		foreach ( $doc->childNodes as $child ) {
			if ( $child instanceof DOMElement && '__gslider_kses_root__' === $child->getAttribute( 'id' ) ) {
				$root = $child;
				break;
			}
		}

		if ( ! $root ) {
			return '';
		}

		$filter_node = static function ( DOMNode $node ) use ( &$filter_node, $doc, $normalized_allowed ): void {
			$children = [];
			foreach ( $node->childNodes as $child ) {
				$children[] = $child;
			}
			foreach ( $children as $child ) {
				$filter_node( $child );
			}

			if ( $node instanceof DOMComment ) {
				if ( $node->parentNode ) {
					$node->parentNode->removeChild( $node );
				}
				return;
			}

			if ( ! ( $node instanceof DOMElement ) ) {
				return;
			}

			if ( '__gslider_kses_root__' === $node->getAttribute( 'id' ) ) {
				return;
			}

			$tag = strtolower( $node->nodeName );
			if ( ! isset( $normalized_allowed[ $tag ] ) ) {
				if ( $node->parentNode ) {
					while ( $node->firstChild ) {
						$node->parentNode->insertBefore( $node->firstChild, $node );
					}
					$node->parentNode->removeChild( $node );
				}
				return;
			}

			// Rebuild element cleanly so disallowed attributes/namespace declarations
			// (including xmlns with unsafe protocols) cannot persist through libxml.
			$allowed_attrs = $normalized_allowed[ $tag ];
			$clean_element = $doc->createElement( $tag );

			foreach ( $node->attributes as $attribute ) {
				$attr_name  = $attribute->nodeName;
				$attr_lower = strtolower( $attr_name );
				if ( empty( $allowed_attrs[ $attr_lower ] ) ) {
					continue;
				}

				$attr_value = (string) $attribute->nodeValue;
				$clean_element->setAttribute( $attr_lower, $attr_value );
			}

			while ( $node->firstChild ) {
				$clean_element->appendChild( $node->firstChild );
			}

			if ( $node->parentNode ) {
				$node->parentNode->replaceChild( $clean_element, $node );
			}
		};

		$filter_node( $root );

		$output = '';
		foreach ( $root->childNodes as $child ) {
			$output .= $doc->saveHTML( $child );
		}

		return $output;
	}
}

// Require Core Classes Under Test
require_once ABSPATH . 'includes/Interfaces/Registrable.php';
require_once ABSPATH . 'includes/Traits/SingletonTrait.php';
require_once ABSPATH . 'includes/Classes/SupportSVG.php';

use GSlider\Classes\SupportSVG;
use GSlider\Interfaces\Registrable;

/**
 * Test class for GSlider\Classes\SupportSVG.
 */
class SupportSVGTest {

	/**
	 * Temporary upload path used for every fake upload.
	 */
	const TMP_NAME = '/tmp/gslider-support-svg-test.svg';

	/**
	 * Helper assertion for strict boolean conditions.
	 *
	 * @param bool   $condition Evaluated boolean condition.
	 * @param string $message   Assertion message.
	 * @return void
	 */
	public function assert_true( bool $condition, string $message ): void {
		if ( true !== $condition ) {
			fwrite( STDERR, "FAIL: {$message}\n" );
			exit( 1 );
		}
		fwrite( STDOUT, "OK: {$message}\n" );
	}

	/**
	 * Helper assertion for strict identical comparisons.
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
	 * Run all test methods in class.
	 *
	 * @return void
	 */
	public function run_all_tests(): void {
		echo "=== GSlider SupportSVG Unit Tests ===\n\n";

		// The current user can upload media, as every SVG upload in WordPress requires.
		global $current_caps;
		$current_caps = [ 'upload_files' => true ];

		$this->test_class_implements_registrable_and_singleton();
		$this->test_register_hooks();
		$this->test_register_upload_validation_hooks_only_prefilters();
		$this->test_allow_svg_mime_type();
		$this->test_svg_upload_capability_filter();
		$this->test_svg_upload_enabled_filter();
		$this->test_validate_svg_upload_rejects_malicious_script();
		$this->test_validate_svg_upload_rejects_event_handlers();
		$this->test_validate_svg_upload_does_not_expand_xxe_entities();
		$this->test_validate_svg_upload_accepts_clean_vector();
		$this->test_validate_svg_upload_rejects_namespace_prefixed_active_content();
		$this->test_validate_svg_upload_rejects_unsafe_doctype_subsets();
		$this->test_validate_svg_upload_accepts_design_tool_exports();
		$this->test_validate_svg_upload_accepts_doctype_comment();
		$this->test_validate_svg_upload_reports_missing_filesystem();
		$this->test_validate_svg_upload_allows_only_known_svg_elements();
		$this->test_validate_svg_upload_drops_external_references();
		$this->test_validate_svg_upload_keeps_only_known_attributes();
		$this->test_validate_svg_upload_outside_admin_only_refuses_prohibited_content();
		$this->test_validate_svg_upload_outside_admin_refuses_external_content();
		$this->test_validate_svg_upload_outside_admin_reads_file_without_filesystem();
		$this->test_validate_svg_upload_reads_long_escape_runs_quickly();
		$this->test_is_safe_svg_content_matches_upload_output();
		$this->test_fix_svg_thumbnail_dimensions();
		$this->test_sanitize_inline_svg_preserves_clean_icon_markup();
		$this->test_sanitize_inline_svg_rejects_non_string_and_empty_inputs();
		$this->test_sanitize_inline_svg_strips_dangerous_subtrees_and_declarations();
		$this->test_sanitize_inline_svg_strips_disallowed_svg_tags_and_event_handlers();
		$this->test_sanitize_inline_svg_returns_empty_when_no_svg_remains();
		$this->test_sanitize_inline_svg_strips_encoded_and_quoted_protocol_uris();
		$this->test_sanitize_inline_svg_fails_closed_after_max_nested_passes();

		echo "\nAll SupportSVG unit tests passed successfully!\n";
	}

	/**
	 * Uploads SVG content through validateSvgUpload() using the in-memory filesystem.
	 *
	 * @param string $content SVG file content.
	 * @return array The file data array returned by validateSvgUpload().
	 */
	private function upload_svg( string $content ): array {
		global $wp_filesystem;
		$wp_filesystem->files[ self::TMP_NAME ] = $content;
		// Outside wp-admin validateSvgUpload() reads the real temporary file,
		// so mirror the in-memory content to disk for that path.
		file_put_contents( self::TMP_NAME, $content );

		return SupportSVG::getInstance()->validateSvgUpload(
			[
				'name'     => 'upload.svg',
				'type'     => 'image/svg+xml',
				'tmp_name' => self::TMP_NAME,
				'error'    => 0,
			]
		);
	}

	/**
	 * Test 1: SupportSVG implements Registrable and follows the Singleton pattern.
	 *
	 * @return void
	 */
	public function test_class_implements_registrable_and_singleton(): void {
		$svg = SupportSVG::getInstance();
		$this->assert_true( $svg instanceof Registrable, 'SupportSVG implements Registrable interface' );
		$this->assert_true( $svg === SupportSVG::getInstance(), 'SupportSVG getInstance() returns the same instance' );
	}

	/**
	 * Test 2: register() hooks every SVG callback into WordPress.
	 *
	 * @return void
	 */
	public function test_register_hooks(): void {
		global $wp_actions, $wp_filters, $wp_filesystem;
		$svg = SupportSVG::getInstance();
		$svg->register();

		$expected_filters = [
			'upload_mimes'                 => 'allowSvgMimeType',
			'wp_handle_upload_prefilter'   => 'validateSvgUpload',
			'wp_handle_sideload_prefilter' => 'validateSvgUpload',
			'wp_prepare_attachment_for_js' => 'fixSvgThumbnail',
		];
		foreach ( $expected_filters as $hook => $method ) {
			$callbacks = array_column( $wp_filters[ $hook ] ?? [], 'callback' );
			$this->assert_true( in_array( [ $svg, $method ], $callbacks, true ), "register() hooks {$method} into '{$hook}'" );
		}

		$callbacks = array_column( $wp_actions['admin_init'] ?? [], 'callback' );
		$this->assert_true( in_array( [ $svg, 'enableSvgSupport' ], $callbacks, true ), "register() hooks enableSvgSupport into 'admin_init'" );

		$this->assert_true( $wp_filesystem instanceof SupportSVGTestFilesystem, 'register() initializes the WP filesystem' );
	}

	/**
	 * Test 3: allowSvgMimeType() adds SVG types and keeps core MIME types.
	 *
	 * @return void
	 */
	public function test_allow_svg_mime_type(): void {
		$core_mimes = [
			'jpg|jpeg|jpe' => 'image/jpeg',
			'png'          => 'image/png',
			'pdf'          => 'application/pdf',
		];

		$mimes = SupportSVG::getInstance()->allowSvgMimeType( $core_mimes );

		$this->assert_same( 'image/svg+xml', $mimes['svg'] ?? null, 'allowSvgMimeType() adds svg as image/svg+xml' );
		$this->assert_true( ! isset( $mimes['svgz'] ), 'allowSvgMimeType() does not add svgz, which can never pass validation' );
		foreach ( $core_mimes as $ext => $type ) {
			$this->assert_same( $type, $mimes[ $ext ] ?? null, "allowSvgMimeType() keeps core MIME type '{$ext}'" );
		}
	}

	/**
	 * Test 2a: registerUploadValidation() hooks the prefilters without allowing SVG uploads.
	 *
	 * Plugin.php calls it outside wp-admin, so REST and sideloaded SVGs that
	 * another plugin allows are validated too.
	 *
	 * @return void
	 */
	public function test_register_upload_validation_hooks_only_prefilters(): void {
		global $wp_filters;
		$saved_filters = $wp_filters;
		$wp_filters    = [];

		$svg = SupportSVG::getInstance();
		$svg->registerUploadValidation();

		foreach ( [ 'wp_handle_upload_prefilter', 'wp_handle_sideload_prefilter' ] as $hook ) {
			$callbacks = array_column( $wp_filters[ $hook ] ?? [], 'callback' );
			$this->assert_true( in_array( [ $svg, 'validateSvgUpload' ], $callbacks, true ), "registerUploadValidation() hooks validateSvgUpload into '{$hook}'" );
		}
		$this->assert_true( empty( $wp_filters['upload_mimes'] ), 'registerUploadValidation() does not allow SVG uploads by itself' );

		$wp_filters = $saved_filters;
	}

	/**
	 * Test 3a: gslider_svg_upload_capability restricts SVG uploads only when a site asks for it.
	 *
	 * @return void
	 */
	public function test_svg_upload_capability_filter(): void {
		global $current_caps, $wp_filters;
		$svg   = SupportSVG::getInstance();
		$clean = '<svg xmlns="http://www.w3.org/2000/svg"><rect width="1" height="1"/></svg>';

		$file = $this->upload_svg( $clean );
		$this->assert_same( 0, $file['error'], 'By default every user who can upload media can upload a clean SVG' );

		$saved_filters = $wp_filters;
		add_filter(
			'gslider_svg_upload_capability',
			static function () {
				return 'unfiltered_html';
			}
		);

		$mimes = $svg->allowSvgMimeType( [ 'png' => 'image/png' ] );
		$this->assert_true( ! isset( $mimes['svg'] ), 'allowSvgMimeType() does not add svg for a user without the filtered capability' );
		$file = $this->upload_svg( $clean );
		$this->assert_same( 'GSlider Blocks: Sorry, you are not allowed to upload SVG files.', $file['error'], 'validateSvgUpload() rejects an SVG from a user without the filtered capability' );

		$current_caps['unfiltered_html'] = true;
		$mimes                           = $svg->allowSvgMimeType( [ 'png' => 'image/png' ] );
		$this->assert_same( 'image/svg+xml', $mimes['svg'] ?? null, 'allowSvgMimeType() adds svg for a user with the filtered capability' );
		$file = $this->upload_svg( $clean );
		$this->assert_same( 0, $file['error'], 'validateSvgUpload() accepts an SVG from a user with the filtered capability' );

		unset( $current_caps['unfiltered_html'] );
		$wp_filters = $saved_filters;
	}

	/**
	 * Test 3b: gslider_svg_upload_enabled turns the plugin's SVG handling off.
	 *
	 * @return void
	 */
	public function test_svg_upload_enabled_filter(): void {
		global $wp_filters, $wp_filesystem;
		$svg    = SupportSVG::getInstance();
		$script = '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>';
		$sniff  = [
			'ext'             => false,
			'type'            => false,
			'proper_filename' => false,
		];

		$file = $this->upload_svg( $script );
		$this->assert_same( 'GSlider Blocks: SVG contains prohibited elements or attributes.', $file['error'], 'validateSvgUpload() names the plugin in the error it returns' );

		$saved_filters = $wp_filters;
		add_filter( 'gslider_svg_upload_enabled', '__return_false' );

		$mimes = $svg->allowSvgMimeType( [ 'png' => 'image/png' ] );
		$this->assert_true( ! isset( $mimes['svg'] ), 'allowSvgMimeType() does not add svg when SVG handling is turned off' );

		$mimes = $svg->allowSvgMimeType( [ 'svg' => 'image/svg+xml' ] );
		$this->assert_same( 'image/svg+xml', $mimes['svg'] ?? null, 'allowSvgMimeType() keeps an svg type that another plugin added' );

		$file = $this->upload_svg( $script );
		$this->assert_same( 0, $file['error'], 'validateSvgUpload() leaves an SVG alone when SVG handling is turned off' );
		$this->assert_same( $script, $wp_filesystem->get_contents( self::TMP_NAME ), 'validateSvgUpload() does not rewrite the file when SVG handling is turned off' );

		$this->assert_same( $sniff, $svg->filterFiletypeAndExt( $sniff, '/tmp/a.svg', 'a.svg', [ 'svg' => 'image/svg+xml' ] ), 'filterFiletypeAndExt() keeps the WordPress result when SVG handling is turned off' );

		$wp_filters = $saved_filters;
	}

	/**
	 * Test 4: validateSvgUpload() rejects SVGs with <script> elements.
	 *
	 * @return void
	 */
	public function test_validate_svg_upload_rejects_malicious_script(): void {
		$file = $this->upload_svg( '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script><rect width="10" height="10"/></svg>' );
		$this->assert_same( 'GSlider Blocks: SVG contains prohibited elements or attributes.', $file['error'], 'validateSvgUpload() rejects SVG with <script> element' );
	}

	/**
	 * Test 5: validateSvgUpload() rejects SVGs with event handler attributes.
	 *
	 * @return void
	 */
	public function test_validate_svg_upload_rejects_event_handlers(): void {
		$payloads = [
			'onload'  => '<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><rect width="10" height="10"/></svg>',
			'onerror' => '<svg xmlns="http://www.w3.org/2000/svg"><rect width="10" height="10" onerror="alert(1)"/></svg>',
			'onclick' => '<svg xmlns="http://www.w3.org/2000/svg"><rect width="10" height="10" ONCLICK="alert(1)"/></svg>',
		];

		foreach ( $payloads as $handler => $payload ) {
			$file = $this->upload_svg( $payload );
			$this->assert_same( 'GSlider Blocks: SVG contains prohibited elements or attributes.', $file['error'], "validateSvgUpload() rejects SVG with {$handler} handler" );
		}
	}

	/**
	 * Test 6: validateSvgUpload() never expands an external entity into the saved file.
	 *
	 * The entity points at an in-memory stream. If libxml loaded it, the
	 * stream would be opened and its canary text would end up in the saved SVG.
	 *
	 * @return void
	 */
	public function test_validate_svg_upload_does_not_expand_xxe_entities(): void {
		global $wp_filesystem;
		$payload = '<?xml version="1.0"?>'
			. '<!DOCTYPE svg [<!ENTITY xxe SYSTEM "gslidertest://canary">]>'
			. '<svg xmlns="http://www.w3.org/2000/svg"><text>&xxe;</text></svg>';

		SupportSVGTestEntityStream::$opened = 0;
		$result = $this->upload_svg( $payload );

		$saved = (string) $wp_filesystem->get_contents( self::TMP_NAME );
		$this->assert_same( 'GSlider Blocks: SVG contains prohibited elements or attributes.', $result['error'], 'validateSvgUpload() rejects an SVG that declares an external entity' );
		$this->assert_same( 0, SupportSVGTestEntityStream::$opened, 'validateSvgUpload() never fetches the external entity URL' );
		$this->assert_true( false === strpos( $saved, SupportSVGTestEntityStream::CANARY ), 'validateSvgUpload() does not expand external entities into the saved SVG' );
	}

	/**
	 * Test 7: validateSvgUpload() accepts clean vector SVGs.
	 *
	 * @return void
	 */
	public function test_validate_svg_upload_accepts_clean_vector(): void {
		global $wp_filesystem;
		$file = $this->upload_svg( '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M2 12h20" stroke="#000"/><circle cx="12" cy="12" r="4" fill="#ff0000"/></svg>' );

		$this->assert_same( 0, $file['error'], 'validateSvgUpload() leaves no error on a clean SVG' );

		$saved = (string) $wp_filesystem->get_contents( self::TMP_NAME );
		$this->assert_true( false !== strpos( $saved, '<circle cx="12" cy="12" r="4" fill="#ff0000"/>' ), 'validateSvgUpload() keeps clean SVG shapes in the saved file' );
	}

	/**
	 * Test 7a: validateSvgUpload() rejects active content hidden behind a namespace prefix.
	 *
	 * Browsers match elements and event attributes by namespace and local name,
	 * so <s:script> in the SVG namespace runs like <script>.
	 *
	 * @return void
	 */
	public function test_validate_svg_upload_rejects_namespace_prefixed_active_content(): void {
		$payloads = [
			'prefixed script'               => '<s:svg xmlns:s="http://www.w3.org/2000/svg"><s:script>alert(1)</s:script></s:svg>',
			'uppercase prefixed script'     => '<S:svg xmlns:S="http://www.w3.org/2000/svg"><S:SCRIPT>alert(1)</S:SCRIPT></S:svg>',
			'XHTML namespace script'        => '<svg xmlns="http://www.w3.org/2000/svg"><h:script xmlns:h="http://www.w3.org/1999/xhtml">alert(1)</h:script></svg>',
			'XHTML default namespace'       => '<svg xmlns="http://www.w3.org/2000/svg"><div xmlns="http://www.w3.org/1999/xhtml">x</div></svg>',
			'prefixed foreignObject'        => '<svg xmlns="http://www.w3.org/2000/svg" xmlns:s="http://www.w3.org/2000/svg"><s:foreignObject><s:g/></s:foreignObject></svg>',
			'prefixed use'                  => '<svg xmlns="http://www.w3.org/2000/svg" xmlns:s="http://www.w3.org/2000/svg"><s:use href="https://example.com/x.svg#a"/></svg>',
			'prefixed event attribute'      => '<svg xmlns="http://www.w3.org/2000/svg" xmlns:x="http://www.w3.org/2000/svg"><rect width="1" height="1" x:onclick="alert(1)"/></svg>',
			'prefixed xlink javascript URL' => '<svg xmlns="http://www.w3.org/2000/svg" xmlns:L="http://www.w3.org/1999/xlink"><a L:href="java&#x09;script:alert(1)"><rect width="1" height="1"/></a></svg>',
			'XSLT stylesheet root'          => '<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform"><xsl:template match="/"><xsl:element name="script" namespace="http://www.w3.org/1999/xhtml">alert(1)</xsl:element></xsl:template></xsl:stylesheet>',
			'non-SVG root element'          => '<foo xmlns="urn:example"><bar/></foo>',
		];

		foreach ( $payloads as $label => $payload ) {
			$file = $this->upload_svg( $payload );
			$this->assert_same( 'GSlider Blocks: SVG contains prohibited elements or attributes.', $file['error'], "validateSvgUpload() rejects SVG with {$label}" );
		}
	}

	/**
	 * Test 7b: validateSvgUpload() rejects DOCTYPE subsets that can add content the DOM check does not see.
	 *
	 * @return void
	 */
	public function test_validate_svg_upload_rejects_unsafe_doctype_subsets(): void {
		$payloads = [
			'entity with markup'          => '<!DOCTYPE svg [<!ENTITY m "<script>alert(1)</script>">]><svg xmlns="http://www.w3.org/2000/svg">&m;</svg>',
			'entity with character refs'  => '<!DOCTYPE svg [<!ENTITY m "&#x3C;script>alert(1)&#x3C;/script>">]><svg xmlns="http://www.w3.org/2000/svg">&m;</svg>',
			'entity hiding a javascript URL' => '<!DOCTYPE svg [<!ENTITY j "javascript:alert(1)">]><svg xmlns="http://www.w3.org/2000/svg"><a href="&j;"><rect width="1" height="1"/></a></svg>',
			'ATTLIST default handler'     => '<!DOCTYPE svg [<!ATTLIST svg onload CDATA "alert(1)">]><svg xmlns="http://www.w3.org/2000/svg"/>',
			'parameter entity'            => '<!DOCTYPE svg [<!ENTITY % p "<!ENTITY q \'x\'>"> %p;]><svg xmlns="http://www.w3.org/2000/svg"/>',
			'comment split across entities' => '<!DOCTYPE svg [<!ENTITY a "<!--"><!ENTITY m "<script xmlns=\'http://www.w3.org/2000/svg\'>alert(1)</script>"><!ENTITY z "-->">]><svg xmlns="http://www.w3.org/2000/svg">&m;</svg>',
			'comment before markup entity'  => '<!DOCTYPE svg [<!--x--><!ENTITY m "<script>alert(1)</script>">]><svg xmlns="http://www.w3.org/2000/svg">&m;</svg>',
			'comment split, single quotes'  => "<!DOCTYPE svg [<!ENTITY a '<!--'><!ENTITY m '<script>alert(1)</script>'><!ENTITY z '-->'>]><svg xmlns=\"http://www.w3.org/2000/svg\">&m;</svg>",
		];

		foreach ( $payloads as $label => $payload ) {
			$file = $this->upload_svg( $payload );
			$this->assert_same( 'GSlider Blocks: SVG contains prohibited elements or attributes.', $file['error'], "validateSvgUpload() rejects SVG with a DOCTYPE {$label}" );
		}
	}

	/**
	 * Test 7c: validateSvgUpload() keeps accepting exports from common design tools unchanged.
	 *
	 * Covers a plain DOCTYPE, older Illustrator namespace entities and
	 * Inkscape editor metadata in other namespaces.
	 *
	 * @return void
	 */
	public function test_validate_svg_upload_accepts_design_tool_exports(): void {
		global $wp_filesystem;
		$exports = [
			'Illustrator DOCTYPE'           => [
				'<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><style type="text/css">.st0{fill:#E30613;}</style><path class="st0" d="M1,1h8v8H1z"/></svg>',
				'<path class="st0" d="M1,1h8v8H1z"/>',
			],
			'Illustrator namespace entities' => [
				'<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd" [<!ENTITY ns_ai "http://ns.adobe.com/AdobeIllustrator/10.0/"><!ENTITY ns_svg "http://www.w3.org/2000/svg">]><svg xmlns:i="&ns_ai;" xmlns="&ns_svg;" viewBox="0 0 10 10"><rect x="1" y="1" width="8" height="8" fill="#333"/></svg>',
				'<rect x="1" y="1" width="8" height="8" fill="#333"/>',
			],
			'Inkscape metadata'             => [
				'<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" xmlns:sodipodi="http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd" viewBox="0 0 10 10"><sodipodi:namedview id="nv" inkscape:zoom="0.7"/><g inkscape:label="Layer 1" inkscape:groupmode="layer"><circle cx="5" cy="5" r="4"/></g></svg>',
				'<circle cx="5" cy="5" r="4"/>',
			],
		];

		foreach ( $exports as $label => list( $content, $kept_markup ) ) {
			$file  = $this->upload_svg( $content );
			$saved = (string) $wp_filesystem->get_contents( self::TMP_NAME );
			$this->assert_same( 0, $file['error'], "validateSvgUpload() accepts an {$label} export" );
			$this->assert_true( false !== strpos( $saved, $kept_markup ), "validateSvgUpload() keeps the shapes of an {$label} export" );
		}

		// A processing instruction such as xml-stylesheet can apply an XSLT stylesheet, so it is dropped from the saved file.
		$file  = $this->upload_svg( '<?xml version="1.0"?><?xml-stylesheet type="text/xsl" href="/wp-content/uploads/x.svg"?><svg xmlns="http://www.w3.org/2000/svg"><rect width="1" height="1"/></svg>' );
		$saved = (string) $wp_filesystem->get_contents( self::TMP_NAME );
		$this->assert_same( 0, $file['error'], 'validateSvgUpload() accepts an SVG with an xml-stylesheet processing instruction' );
		$this->assert_true( false === strpos( $saved, 'xml-stylesheet' ), 'validateSvgUpload() removes processing instructions from the saved SVG' );
		$this->assert_true( false !== strpos( $saved, '<rect width="1" height="1"/>' ), 'validateSvgUpload() keeps the shapes when it removes a processing instruction' );
	}

	/**
	 * Test 7d: validateSvgUpload() accepts a comment inside the DOCTYPE.
	 *
	 * The sanitizer removes comments, but nodes inside the DOCTYPE are
	 * read-only and removing one threw a DOMException.
	 *
	 * @return void
	 */
	public function test_validate_svg_upload_accepts_doctype_comment(): void {
		global $wp_filesystem;
		$file  = $this->upload_svg( '<!DOCTYPE svg [<!-- exported --><!ENTITY ns_svg "http://www.w3.org/2000/svg">]><svg xmlns="&ns_svg;"><rect width="1" height="1"/></svg>' );
		$saved = (string) $wp_filesystem->get_contents( self::TMP_NAME );
		$this->assert_same( 0, $file['error'], 'validateSvgUpload() accepts an SVG with a comment inside the DOCTYPE' );
		$this->assert_true( false !== strpos( $saved, '<rect width="1" height="1"/>' ), 'validateSvgUpload() keeps the shapes of an SVG with a DOCTYPE comment' );
	}

	/**
	 * Test 7e: validateSvgUpload() reports an error when WP_Filesystem() cannot be loaded.
	 *
	 * Outside wp-admin the filesystem is loaded on the first SVG upload, and
	 * WP_Filesystem() can fail, for example without FTP or SSH credentials.
	 *
	 * @return void
	 */
	public function test_validate_svg_upload_reports_missing_filesystem(): void {
		global $wp_filesystem, $wp_filesystem_fails;
		$svg       = SupportSVG::getInstance();
		$property  = new ReflectionProperty( SupportSVG::class, 'wpFilesystem' );
		if ( PHP_VERSION_ID < 80100 ) {
			$property->setAccessible( true );
		}
		$saved_fs  = $wp_filesystem;
		$saved_val = $property->getValue( $svg );

		$wp_filesystem_fails = true;
		$property->setValue( $svg, null );
		$file = $svg->validateSvgUpload(
			[
				'name'     => 'upload.svg',
				'type'     => 'image/svg+xml',
				'tmp_name' => self::TMP_NAME,
				'error'    => 0,
			]
		);
		$this->assert_same( 'GSlider Blocks: Unable to read SVG file.', $file['error'], 'validateSvgUpload() returns an error when the filesystem cannot be loaded' );

		$wp_filesystem_fails = false;
		$wp_filesystem       = $saved_fs;
		$property->setValue( $svg, $saved_val );
	}

	/**
	 * Test 7f: validateSvgUpload() accepts only known SVG elements in the SVG namespace.
	 *
	 * @return void
	 */
	public function test_validate_svg_upload_allows_only_known_svg_elements(): void {
		$rejected = [
			'unknown SVG element'          => '<svg xmlns="http://www.w3.org/2000/svg"><foo/></svg>',
			'SVG Tiny handler element'     => '<svg xmlns="http://www.w3.org/2000/svg"><handler type="application/ecmascript">alert(1)</handler></svg>',
			'unknown element, no namespace' => '<svg viewBox="0 0 1 1"><listener/></svg>',
		];
		foreach ( $rejected as $label => $payload ) {
			$file = $this->upload_svg( $payload );
			$this->assert_same( 'GSlider Blocks: SVG contains prohibited elements or attributes.', $file['error'], "validateSvgUpload() rejects SVG with an {$label}" );
		}

		$file = $this->upload_svg( '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><defs><linearGradient id="g"><stop offset="0"/></linearGradient><filter id="f"><feGaussianBlur stdDeviation="1"/><feOffset dx="1"/></filter><clipPath id="c"><rect width="10" height="10"/></clipPath></defs><switch><g clip-path="url(#c)" filter="url(#f)"><text><tspan>x</tspan></text></g></switch></svg>' );
		$this->assert_same( 0, $file['error'], 'validateSvgUpload() accepts known SVG elements such as gradients, filters, clipPath, switch and text' );

		// Inert SVG 1.2 and SVG 2 draft elements that Inkscape writes.
		$accepted = [
			'Inkscape flowed text'   => '<svg xmlns="http://www.w3.org/2000/svg"><flowRoot xml:space="preserve"><flowRegion><rect width="10" height="10"/></flowRegion><flowPara>Hello <flowSpan>there</flowSpan></flowPara></flowRoot></svg>',
			'Inkscape mesh gradient' => '<svg xmlns="http://www.w3.org/2000/svg"><defs><meshgradient id="m"><meshrow><meshpatch><stop path="c 1,0 2,0 3,0"/></meshpatch></meshrow></meshgradient></defs><rect fill="url(#m)" width="3" height="3"/></svg>',
			'SVG 2 hatch'            => '<svg xmlns="http://www.w3.org/2000/svg"><defs><hatch id="h" pitch="5"><hatchpath stroke="#000"/></hatch></defs><rect fill="url(#h)" width="3" height="3"/></svg>',
		];
		foreach ( $accepted as $label => $payload ) {
			$file = $this->upload_svg( $payload );
			$this->assert_same( 0, $file['error'], "validateSvgUpload() accepts an SVG with {$label}" );
		}
	}

	/**
	 * Test 7g: validateSvgUpload() drops external references but keeps the drawing.
	 *
	 * @return void
	 */
	public function test_validate_svg_upload_drops_external_references(): void {
		global $wp_filesystem;
		$file  = $this->upload_svg(
			'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 10 10">'
			. '<style><![CDATA[@import url(https://example.com/a.css); .a{fill:#0a0}]]></style>'
			. '<defs><linearGradient id="g1"><stop offset="0"/></linearGradient><linearGradient id="g2" xlink:href="#g1"/>'
			. '<filter id="f"><feImage href="https://example.com/x.png"/></filter></defs>'
			. '<a href="https://example.com/"><rect class="a" width="10" height="10" fill="url(#g2)"/></a></svg>'
		);
		$saved = (string) $wp_filesystem->get_contents( self::TMP_NAME );

		$this->assert_same( 0, $file['error'], 'validateSvgUpload() accepts an SVG with external references' );
		$this->assert_true( false === strpos( $saved, '@import' ), 'validateSvgUpload() drops @import rules from <style>' );
		$this->assert_true( false !== strpos( $saved, '.a{fill:#0a0}' ), 'validateSvgUpload() keeps the other CSS rules' );
		$this->assert_true( false === strpos( $saved, 'example.com/x.png' ), 'validateSvgUpload() drops an external href on feImage' );
		$this->assert_true( false !== strpos( $saved, 'xlink:href="#g1"' ), 'validateSvgUpload() keeps a same-file #id reference' );
		$this->assert_true( false !== strpos( $saved, '<a href="https://example.com/">' ), 'validateSvgUpload() keeps an external link on <a>' );
		$this->assert_true( false !== strpos( $saved, '<rect class="a" width="10" height="10" fill="url(#g2)"/>' ), 'validateSvgUpload() keeps the shapes' );

		// Every way CSS allows an @import rule to be written is removed.
		$spellings = [
			'no space before a string'      => '@import"https://example.com/a.css";',
			'a comment instead of a space'  => '@import/**/url(https://example.com/a.css);',
			'an escaped keyword'            => '@\69mport url(https://example.com/a.css);',
			'an escaped keyword with space' => '@i\00006d port url(https://example.com/a.css);',
			'upper case'                    => '@IMPORT url(https://example.com/a.css);',
			'a rule that re-forms'          => '@im@import x;port url(https://example.com/a.css);',
			'a keyword hidden in a string'  => 'url(a\'b){} @import url(https://example.com/a.css); \'',
		];
		foreach ( $spellings as $label => $rule ) {
			$file  = $this->upload_svg( '<svg xmlns="http://www.w3.org/2000/svg"><style>' . $rule . "\n" . '.a{fill:#0a0}</style><rect class="a"/></svg>' );
			$saved = (string) $wp_filesystem->get_contents( self::TMP_NAME );
			$this->assert_same( 0, $file['error'], "validateSvgUpload() accepts an SVG with @import written with {$label}" );
			$this->assert_same( 0, preg_match( '/@(?:import|\\\\69|i\\\\0)/i', $saved ), "validateSvgUpload() drops @import written with {$label}" );
			$this->assert_true( false !== strpos( $saved, '.a{fill:#0a0}' ), "validateSvgUpload() keeps the other CSS rules after @import written with {$label}" );
		}

		// A quote inside an unquoted url() is data, not a string start, so
		// an @import after it is still removed and the url() stays whole.
		$file  = $this->upload_svg( '<svg xmlns="http://www.w3.org/2000/svg"><style>@unknown url(a\'b); @import url(https://example.com/a.css); .a{fill:#0a0}</style><rect class="a"/></svg>' );
		$saved = (string) $wp_filesystem->get_contents( self::TMP_NAME );
		$this->assert_same( 0, $file['error'], 'validateSvgUpload() accepts an SVG with an @import after a bad url' );
		$this->assert_same( 0, preg_match( '/@import/i', $saved ), 'validateSvgUpload() drops an @import after an unquoted url with a quote' );
		$this->assert_true( false !== strpos( $saved, "url(a'b)" ), 'validateSvgUpload() keeps the unquoted url with a quote whole' );
		$this->assert_true( false !== strpos( $saved, '.a{fill:#0a0}' ), 'validateSvgUpload() keeps the rules after that @import' );

		// Removing a rule takes all of it and nothing else.
		$this->upload_svg( '<svg xmlns="http://www.w3.org/2000/svg"><style>@import url("https://fonts.example.com/css2?family=Roboto:wght@400;700&amp;display=swap"); .a{fill:#0a0}</style><rect class="a"/></svg>' );
		$saved = (string) $wp_filesystem->get_contents( self::TMP_NAME );
		$this->assert_true( false !== strpos( $saved, '<style>  .a{fill:#0a0}</style>' ), 'validateSvgUpload() removes a whole @import rule whose URL contains a semicolon' );

		$this->upload_svg( '<svg xmlns="http://www.w3.org/2000/svg"><style>/* do not use @import here */ .a{fill:#0a0; stroke:#000} .b{fill:#00a}</style><rect class="a"/></svg>' );
		$saved = (string) $wp_filesystem->get_contents( self::TMP_NAME );
		$this->assert_true( false !== strpos( $saved, '*/ .a{fill:#0a0; stroke:#000} .b{fill:#00a}</style>' ), 'validateSvgUpload() keeps every rule when a CSS comment mentions @import' );

		$this->upload_svg( '<svg xmlns="http://www.w3.org/2000/svg"><style>.a{fill:#0a0} @import url(https://example.com/a.css) screen { } .b{fill:#00a}</style><rect class="a"/></svg>' );
		$saved = (string) $wp_filesystem->get_contents( self::TMP_NAME );
		$this->assert_true( false !== strpos( $saved, '<style>.a{fill:#0a0}   .b{fill:#00a}</style>' ), 'validateSvgUpload() removes an @import rule that ends with a block' );

		// A quoted value that mentions @import keeps its meaning: "\40 " is the CSS escape for "@".
		$this->upload_svg( '<svg xmlns="http://www.w3.org/2000/svg"><style>[aria-label="@import"]{fill:#0a0} text::after{content:\'see @import\'}</style><rect aria-label="@import"/></svg>' );
		$saved = (string) $wp_filesystem->get_contents( self::TMP_NAME );
		$this->assert_true( false !== strpos( $saved, '<style>[aria-label="\40 import"]{fill:#0a0} text::after{content:\'see \40 import\'}</style>' ), 'validateSvgUpload() keeps a quoted CSS value that mentions @import, with the @ escaped' );
		$this->assert_true( false !== strpos( $saved, '<rect aria-label="@import"/>' ), 'validateSvgUpload() leaves an attribute value that mentions @import alone' );

		// xml:base is removed, so a same-file reference cannot be pointed at another document.
		$this->upload_svg( '<svg xmlns="http://www.w3.org/2000/svg" xml:base="https://example.com/a.svg"><filter id="f"><feImage xml:base="https://example.com/b.svg" href="#pixel"/></filter><a xml:base="https://example.com/" href="page"><rect id="pixel" width="1" height="1"/></a></svg>' );
		$saved = (string) $wp_filesystem->get_contents( self::TMP_NAME );
		$this->assert_true( false === strpos( $saved, 'xml:base' ) && false === strpos( $saved, 'example.com/a.svg' ) && false === strpos( $saved, 'example.com/b.svg' ), 'validateSvgUpload() drops xml:base from every element' );
		$this->assert_true( false !== strpos( $saved, '<feImage href="#pixel"/>' ) && false !== strpos( $saved, '<a href="page">' ), 'validateSvgUpload() keeps the references that xml:base was set on' );

		// A browser builds the stylesheet from the style element's own text and
		// skips child elements, so a keyword split around one is still a rule.
		$this->upload_svg( '<svg xmlns="http://www.w3.org/2000/svg"><style>@imp<g>zz</g>ort "https://example.com/a.css"; .a{fill:#0a0}</style><rect class="a"/></svg>' );
		$saved = (string) $wp_filesystem->get_contents( self::TMP_NAME );
		$this->assert_true( false !== strpos( $saved, '<style>  .a{fill:#0a0}</style>' ), 'validateSvgUpload() removes an @import rule whose keyword is split by a child element' );

		$this->upload_svg( '<svg xmlns="http://www.w3.org/2000/svg"><style>.a{fill:#0a0}<g><title>x</title></g> .b{fill:#00a}</style><rect class="a"/></svg>' );
		$saved = (string) $wp_filesystem->get_contents( self::TMP_NAME );
		$this->assert_true( false !== strpos( $saved, '<style>.a{fill:#0a0} .b{fill:#00a}</style>' ), 'validateSvgUpload() removes elements inside <style> and keeps its own text' );

		// The same goes for a prohibited word: the check reads the text a
		// browser reads, so the word is found before the element is removed.
		$split = [
			'data: in a url()'    => '.a{background:url(da<g>zz</g>ta:image/png;base64,iVBORw0KGgo=)}',
			'data: in a string'   => '.a{font-family:"da<g>zz</g>ta:"}',
			'javascript:'         => '.a{font-family:"java<g>zz</g>script:"}',
			'data: in two levels' => '.a{font-family:"da<g>z<g>z</g></g>ta:"}',
		];
		foreach ( $split as $label => $css ) {
			$content = '<svg xmlns="http://www.w3.org/2000/svg"><style>' . $css . '</style><rect class="a"/></svg>';
			$file    = $this->upload_svg( $content );
			$this->assert_same( 'GSlider Blocks: SVG contains prohibited elements or attributes.', $file['error'], "validateSvgUpload() refuses {$label} split by a child element in <style>" );
			$this->assert_true( ! SupportSVG::getInstance()->isSafeSvgContent( $content ), "isSafeSvgContent() flags {$label} split by a child element in <style>" );
		}

		// A comment or an instruction inside <style> is not part of its text.
		$file = $this->upload_svg( '<svg xmlns="http://www.w3.org/2000/svg"><style>.a{fill:#0a0}<!-- data: --><?x data: ?></style><rect class="a"/></svg>' );
		$this->assert_same( 0, $file['error'], 'validateSvgUpload() does not read a comment inside <style> as style text' );

		$styled = '<svg xmlns="http://www.w3.org/2000/svg"><style><![CDATA[@media (min-width:10px){.a{fill:#0a0}} @font-face{font-family:x}]]></style><rect class="a"/></svg>';
		$this->upload_svg( $styled );
		$saved = (string) $wp_filesystem->get_contents( self::TMP_NAME );
		$this->assert_true( false !== strpos( $saved, $styled ), 'validateSvgUpload() saves a <style> with other at-rules unchanged' );
	}

	/**
	 * Test 7h: validateSvgUpload() keeps only known attributes on SVG elements.
	 *
	 * @return void
	 */
	public function test_validate_svg_upload_keeps_only_known_attributes(): void {
		global $wp_filesystem;
		$file  = $this->upload_svg(
			'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" xmlns:x="urn:example"'
			. ' viewBox="0 0 10 10" role="img" aria-hidden="true" focusable="false" data-icon="star" t="1569683" p-id="42" madeup="1">'
			. '<defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="10" y2="0" future-attr="x"><stop offset="0" stop-color="#f00"/></linearGradient></defs>'
			. '<g inkscape:label="Layer 1" inkscape:groupmode="layer" xml:space="preserve">'
			. '<path d="M0 0h10v10H0z" fill="url(#g)" fill-rule="evenodd" fillRule="evenodd" vector-effect="non-scaling-stroke" paint-order="stroke" transform="scale(1)" sketchy="1"/>'
			. '</g>'
			. '<a href="https://example.com/" target="_blank" rel="noopener" ping="https://example.com/track"><text x="1" y="9" font-family="serif" text-anchor="start" lengthAdjust="spacing">a</text></a>'
			. '<x:note madeup="1" other="2"/>'
			. '</svg>'
		);
		$saved = (string) $wp_filesystem->get_contents( self::TMP_NAME );

		$this->assert_same( 0, $file['error'], 'validateSvgUpload() accepts an SVG that has unknown attributes' );
		foreach ( [ ' t="1569683"', ' p-id="42"', ' madeup="1">', ' future-attr="x"', ' fillRule="evenodd"', ' sketchy="1"', ' ping=' ] as $removed ) {
			$this->assert_true( false === strpos( $saved, $removed ), "validateSvgUpload() removes the unknown attribute{$removed}" );
		}
		$this->assert_true( false !== strpos( $saved, ' viewBox="0 0 10 10" role="img" aria-hidden="true" focusable="false" data-icon="star">' ), 'validateSvgUpload() keeps viewBox, role, focusable, aria-* and data-* on the root' );
		$this->assert_true( false !== strpos( $saved, '<linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="10" y2="0">' ), 'validateSvgUpload() keeps gradient attributes' );
		$this->assert_true( false !== strpos( $saved, '<path d="M0 0h10v10H0z" fill="url(#g)" fill-rule="evenodd" vector-effect="non-scaling-stroke" paint-order="stroke" transform="scale(1)"/>' ), 'validateSvgUpload() keeps geometry and presentation attributes' );
		$this->assert_true( false !== strpos( $saved, '<g inkscape:label="Layer 1" inkscape:groupmode="layer" xml:space="preserve">' ), 'validateSvgUpload() leaves attributes in other namespaces alone' );
		$this->assert_true( false !== strpos( $saved, '<a href="https://example.com/" target="_blank" rel="noopener">' ), 'validateSvgUpload() keeps link attributes except ping' );
		$this->assert_true( false !== strpos( $saved, '<text x="1" y="9" font-family="serif" text-anchor="start" lengthAdjust="spacing">' ), 'validateSvgUpload() keeps text attributes whatever their letter case' );
		$this->assert_true( false !== strpos( $saved, '<x:note madeup="1" other="2"/>' ), 'validateSvgUpload() does not touch attributes of elements in another namespace' );
	}

	/**
	 * Test: isSafeSvgContent() matches what an upload would save.
	 *
	 * Files whose drawing an upload would change (stripped attributes,
	 * external references, CSS @import) are unsafe for the scanner, while
	 * a clean vector and harmless processing instructions stay safe.
	 *
	 * @return void
	 */
	/**
	 * Test 7i: Outside wp-admin, only prohibited content is refused.
	 *
	 * Another plugin owns such uploads, so a visitor without upload_files
	 * can still upload a clean file there, and the file is left exactly
	 * as sent instead of being rewritten by this plugin's sanitizer.
	 *
	 * @return void
	 */
	public function test_validate_svg_upload_outside_admin_only_refuses_prohibited_content(): void {
		global $current_caps, $is_admin_mock, $wp_filesystem;
		$clean  = '<svg xmlns="http://www.w3.org/2000/svg"><!-- note --><rect width="1" height="1" madeup="1"/></svg>';
		$script = '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>';

		$saved_caps  = $current_caps;
		$saved_admin = $is_admin_mock ?? null;
		$current_caps    = [];
		$is_admin_mock   = false;

		$file = $this->upload_svg( $clean );
		$this->assert_same( 0, $file['error'], 'validateSvgUpload() accepts a clean SVG outside wp-admin from a user without upload_files' );
		$this->assert_same( $clean, $wp_filesystem->get_contents( self::TMP_NAME ), 'validateSvgUpload() leaves the file unchanged outside wp-admin' );

		$file = $this->upload_svg( $script );
		$this->assert_same( 'GSlider Blocks: SVG contains prohibited elements or attributes.', $file['error'], 'validateSvgUpload() still refuses prohibited content outside wp-admin' );

		$is_admin_mock = true;
		$file          = $this->upload_svg( $clean );
		$this->assert_same( 'GSlider Blocks: Sorry, you are not allowed to upload SVG files.', $file['error'], 'validateSvgUpload() still requires the upload capability in wp-admin' );

		$current_caps  = $saved_caps;
		$is_admin_mock = $saved_admin;
	}

	/**
	 * Test 7k: Outside wp-admin, content that loads or applies something
	 * else is refused, because the file is left unchanged there.
	 *
	 * @return void
	 */
	public function test_validate_svg_upload_outside_admin_refuses_external_content(): void {
		global $current_caps, $is_admin_mock, $wp_filesystem;
		$refused = [
			'an xml-stylesheet instruction' => '<?xml version="1.0"?><?xml-stylesheet type="text/xsl" href="https://example.com/x.xsl"?><svg xmlns="http://www.w3.org/2000/svg"><rect width="1" height="1"/></svg>',
			'a CSS @import rule'           => '<svg xmlns="http://www.w3.org/2000/svg"><style>@import url(https://example.com/a.css); .a{fill:#0a0}</style><rect class="a"/></svg>',
			'an @import after a bad url'   => '<svg xmlns="http://www.w3.org/2000/svg"><style>@unknown url(a\'b); @import url(https://example.com/a.css); \'</style><rect class="a"/></svg>',
			'an @import after a CDO url'   => '<svg xmlns="http://www.w3.org/2000/svg"><style><![CDATA[<!--url(a\'b)x{color:red}@import url(https://example.com/a.css);]]></style><rect class="a"/></svg>',
			'a style comment that mentions @import' => '<svg xmlns="http://www.w3.org/2000/svg"><style>/* do not use @import here */ .a{fill:#0a0}</style><rect class="a"/></svg>',
			'a quoted @import mention'              => '<svg xmlns="http://www.w3.org/2000/svg"><style>[aria-label="@import"]{fill:#0a0}</style><rect aria-label="@import"/></svg>',
			'an external url in style'     => '<svg xmlns="http://www.w3.org/2000/svg"><path style="fill:url(https://evil.example/x.svg#a)" d="M0 0h10v10H0z"/></svg>',
			'an external url in fill'      => '<svg xmlns="http://www.w3.org/2000/svg"><rect width="10" height="10" fill="url(https://evil.example/x.svg#a)"/></svg>',
			'an external url in mask'      => '<svg xmlns="http://www.w3.org/2000/svg"><rect width="10" height="10" mask="url(https://evil.example/m.svg)"/></svg>',
			'an external url in style text' => '<svg xmlns="http://www.w3.org/2000/svg"><style>.a{cursor:url(https://evil.example/c.cur)}</style><rect class="a" width="10" height="10"/></svg>',
			'an escaped CSS @import rule'  => '<svg xmlns="http://www.w3.org/2000/svg"><style>@\69mport url(https://example.com/a.css); .a{fill:#0a0}</style><rect class="a"/></svg>',
			'an @import split by a child element' => '<svg xmlns="http://www.w3.org/2000/svg"><style>@imp<g>zz</g>ort "https://example.com/a.css";</style><rect class="a"/></svg>',
			'a child element inside style' => '<svg xmlns="http://www.w3.org/2000/svg"><style>.a{fill:#0a0}<g/></style><rect class="a"/></svg>',
			'an escaped url() name in style text' => '<svg xmlns="http://www.w3.org/2000/svg"><style>.a{cursor:u\72l(https://evil.example/c.cur)}</style><rect class="a" width="10" height="10"/></svg>',
			'an upper case escaped url() name in style text' => '<svg xmlns="http://www.w3.org/2000/svg"><style>.a{cursor:U\52L(https://evil.example/c.cur)}</style><rect class="a" width="10" height="10"/></svg>',
			'an escaped url() name in fill' => '<svg xmlns="http://www.w3.org/2000/svg"><rect width="10" height="10" fill="\75rl(https://evil.example/x.svg#a)"/></svg>',
			'an escaped url() name in style' => '<svg xmlns="http://www.w3.org/2000/svg"><path style="fill:ur\6c(https://evil.example/x.svg#a)" d="M0 0h10v10H0z"/></svg>',
			'an external href'             => '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><filter id="f"><feImage href="https://example.com/x.png"/></filter><rect width="10" height="10"/></svg>',
			'xml:base'                     => '<svg xmlns="http://www.w3.org/2000/svg" xml:base="https://example.com/a.svg"><rect width="1" height="1"/></svg>',
		];
		$accepted = [
			'a same-file reference'                 => '<svg xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g"/></defs><rect width="10" height="10" fill="url(#g)"/></svg>',
			'an external link'                      => '<svg xmlns="http://www.w3.org/2000/svg"><a href="https://example.com/"><rect width="10" height="10"/></a></svg>',
			'a same-file reference with an escaped name' => '<svg xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g"/></defs><rect width="10" height="10" fill="u\72l(#g)"/></svg>',
			'other CSS functions'                   => '<svg xmlns="http://www.w3.org/2000/svg"><style>.a{fill:rgb(0,170,0);transform:translate(1px,2px)}</style><rect class="a" width="10" height="10" transform="rotate(45)"/></svg>',
		];

		$saved_caps  = $current_caps;
		$saved_admin = $is_admin_mock ?? null;
		$current_caps    = [];
		$is_admin_mock   = false;

		foreach ( $refused as $label => $content ) {
			$file = $this->upload_svg( $content );
			$this->assert_same( 'GSlider Blocks: SVG contains prohibited elements or attributes.', $file['error'], "validateSvgUpload() refuses {$label} outside wp-admin" );
		}
		foreach ( $accepted as $label => $content ) {
			$file = $this->upload_svg( $content );
			$this->assert_same( 0, $file['error'], "validateSvgUpload() accepts {$label} outside wp-admin" );
			$this->assert_same( $content, $wp_filesystem->get_contents( self::TMP_NAME ), "validateSvgUpload() leaves {$label} unchanged outside wp-admin" );
		}

		$current_caps  = $saved_caps;
		$is_admin_mock = $saved_admin;
	}


	/**
	 * Test 7l: Outside wp-admin, a clean file is accepted even when
	 * WP_Filesystem() cannot load, because the file is read directly.
	 *
	 * @return void
	 */
	public function test_validate_svg_upload_outside_admin_reads_file_without_filesystem(): void {
		global $current_caps, $is_admin_mock, $wp_filesystem, $wp_filesystem_fails;
		$svg      = SupportSVG::getInstance();
		$property = new ReflectionProperty( SupportSVG::class, 'wpFilesystem' );
		if ( PHP_VERSION_ID < 80100 ) {
			$property->setAccessible( true );
		}
		$saved_caps  = $current_caps;
		$saved_admin = $is_admin_mock ?? null;
		$saved_fs    = $wp_filesystem;
		$saved_val   = $property->getValue( $svg );

		$current_caps            = [];
		$is_admin_mock           = false;
		$wp_filesystem_fails     = true;
		$wp_filesystem           = null;
		$property->setValue( $svg, null );

		$clean = '<svg xmlns="http://www.w3.org/2000/svg"><rect width="1" height="1"/></svg>';
		file_put_contents( self::TMP_NAME, $clean );
		$file = $svg->validateSvgUpload(
			[
				'name'     => 'upload.svg',
				'type'     => 'image/svg+xml',
				'tmp_name' => self::TMP_NAME,
				'error'    => 0,
			]
		);
		$this->assert_same( 0, $file['error'], 'validateSvgUpload() accepts a clean SVG outside wp-admin when WP_Filesystem() cannot load' );
		$this->assert_same( $clean, file_get_contents( self::TMP_NAME ), 'validateSvgUpload() leaves the file unchanged outside wp-admin when WP_Filesystem() cannot load' );

		$wp_filesystem_fails = false;
		$wp_filesystem       = $saved_fs;
		$property->setValue( $svg, $saved_val );
		$current_caps        = $saved_caps;
		$is_admin_mock       = $saved_admin;
	}

	/**
	 * Test 7m: A style text with a long run of CSS escapes is read in
	 * linear time, in wp-admin, outside it and by isSafeSvgContent().
	 *
	 * Each escape in the run used to be read as the start of a possible
	 * url() name up to the end of the run, which took about 25 seconds for
	 * this file. The limit below is far above the time a linear read needs.
	 *
	 * @return void
	 */
	public function test_validate_svg_upload_reads_long_escape_runs_quickly(): void {
		global $current_caps, $is_admin_mock, $wp_filesystem;
		$content = '<svg xmlns="http://www.w3.org/2000/svg"><style>@x ' . str_repeat( '\\61 ', 20000 ) . '(</style><rect width="1" height="1"/></svg>';

		$saved_caps  = $current_caps;
		$saved_admin = $is_admin_mock ?? null;

		$started = microtime( true );
		$file    = $this->upload_svg( $content );
		$this->assert_same( 0, $file['error'], 'validateSvgUpload() accepts a style text with a long run of escapes in wp-admin' );

		$current_caps  = [];
		$is_admin_mock = false;
		$file          = $this->upload_svg( $content );
		$this->assert_same( 0, $file['error'], 'validateSvgUpload() accepts a style text with a long run of escapes outside wp-admin' );
		$this->assert_same( $content, $wp_filesystem->get_contents( self::TMP_NAME ), 'validateSvgUpload() leaves a style text with a long run of escapes unchanged outside wp-admin' );
		$current_caps  = $saved_caps;
		$is_admin_mock = $saved_admin;

		$this->assert_true( SupportSVG::getInstance()->isSafeSvgContent( $content ), 'isSafeSvgContent() accepts a style text with a long run of escapes' );
		$this->assert_true( microtime( true ) - $started < 5, 'validateSvgUpload() and isSafeSvgContent() read a long run of CSS escapes in linear time' );
	}

	public function test_is_safe_svg_content_matches_upload_output(): void {
		$svg = SupportSVG::getInstance();

		$this->assert_true( $svg->isSafeSvgContent( '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><path d="M0 0h10v10H0z"/></svg>' ), 'isSafeSvgContent() accepts a clean vector unchanged' );
		$this->assert_true( $svg->isSafeSvgContent( '<svg xmlns="http://www.w3.org/2000/svg"><metadata><?xpacket begin="" id="W5M0MpCehiHzreSzNTczkc9d"?><?xpacket end="w"?></metadata><path d="M0 0h10v10H0z"/></svg>' ), 'isSafeSvgContent() accepts harmless processing instructions' );
		$this->assert_true( ! $svg->isSafeSvgContent( '<svg xmlns="http://www.w3.org/2000/svg"><style>@import url(https://example.com/a.css); .a{fill:#0a0}</style><rect class="a"/></svg>' ), 'isSafeSvgContent() flags a CSS @import an upload would strip' );
		$this->assert_true( ! $svg->isSafeSvgContent( '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><filter id="f"><feImage href="https://example.com/x.png"/></filter><rect width="10" height="10"/></svg>' ), 'isSafeSvgContent() flags an external reference an upload would drop' );
		$this->assert_true( ! $svg->isSafeSvgContent( '<svg xmlns="http://www.w3.org/2000/svg" madeup="1"><rect width="10" height="10"/></svg>' ), 'isSafeSvgContent() flags an unknown attribute an upload would strip' );
		$this->assert_true( ! $svg->isSafeSvgContent( '<svg xmlns="http://www.w3.org/2000/svg"><style>@imp<g>zz</g>ort "https://example.com/a.css";</style><rect class="a"/></svg>' ), 'isSafeSvgContent() flags an @import rule whose keyword is split by a child element' );

		// An indented comment splits one whitespace text node into two in the
		// stored file, while the sanitized copy holds one merged node.
		$indented = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 200 80\">\n  <g fill=\"#1e293b\">\n    <!-- Hexagon Mark -->\n    <polygon points=\"32,24 48,24 56,38 48,52 32,52 24,38\" fill=\"none\" stroke=\"#1e293b\" stroke-width=\"4\"/>\n  </g>\n</svg>";
		$this->assert_true( $svg->isSafeSvgContent( $indented ), 'isSafeSvgContent() accepts a clean file with a comment between indented elements' );

		$pattern = dirname( __DIR__, 3 ) . '/assets/images/patterns/logo-1.svg';
		if ( is_readable( $pattern ) ) {
			$this->assert_true( $svg->isSafeSvgContent( (string) file_get_contents( $pattern ) ), 'isSafeSvgContent() accepts the bundled logo-1.svg pattern' );
		}

		// Adjacent CDATA sections join into one when the saved file parses
		// back, so a comment between them must not flag a clean file.
		$this->assert_true( $svg->isSafeSvgContent( '<svg xmlns="http://www.w3.org/2000/svg"><text><![CDATA[a]]><!-- note --><![CDATA[b]]></text></svg>' ), 'isSafeSvgContent() accepts CDATA sections split by a comment' );
		$this->assert_true( $svg->isSafeSvgContent( '<svg xmlns="http://www.w3.org/2000/svg"><text><![CDATA[a]]><?xpacket begin=""?><![CDATA[b]]></text></svg>' ), 'isSafeSvgContent() accepts CDATA sections split by an instruction' );
		$this->assert_true( $svg->isSafeSvgContent( '<svg xmlns="http://www.w3.org/2000/svg"><text>a<![CDATA[b]]><!--x--><![CDATA[c]]></text></svg>' ), 'isSafeSvgContent() accepts text and CDATA after a removed comment' );
		$this->assert_true( ! $svg->isSafeSvgContent( '<svg xmlns="http://www.w3.org/2000/svg"><style><![CDATA[@import url(https://example.com/a.css); .a{fill:#0a0}]]></style><rect class="a"/></svg>' ), 'isSafeSvgContent() flags an @import rule inside CDATA' );

		// The caller's libxml error mode is restored after the check.
		$mode_before = libxml_use_internal_errors( false );
		$svg->isSafeSvgContent( '<svg xmlns="http://www.w3.org/2000/svg"><rect width="10" height="10"/></svg>' );
		$mode_after = libxml_use_internal_errors( true );
		libxml_use_internal_errors( $mode_before );
		$this->assert_true( false === $mode_after, 'isSafeSvgContent() restores the caller libxml error mode' );
	}

	/**
	 * Test 8: fixSvgThumbnail() sets full size dimensions for SVG attachments only.
	 *
	 * @return void
	 */
	public function test_fix_svg_thumbnail_dimensions(): void {
		$svg = SupportSVG::getInstance();

		$response = $svg->fixSvgThumbnail(
			[
				'mime'        => 'image/svg+xml',
				'url'         => 'http://example.org/wp-content/uploads/logo.svg',
				'width'       => 120,
				'height'      => 60,
				'orientation' => 'landscape',
			]
		);
		$this->assert_same(
			[
				'full' => [
					'url'         => 'http://example.org/wp-content/uploads/logo.svg',
					'width'       => 120,
					'height'      => 60,
					'orientation' => 'landscape',
				],
			],
			$response['sizes'] ?? null,
			'fixSvgThumbnail() adds full size dimensions to SVG attachments'
		);

		$png = [
			'mime'  => 'image/png',
			'url'   => 'http://example.org/wp-content/uploads/photo.png',
			'sizes' => [ 'thumbnail' => [ 'width' => 150 ] ],
		];
		$this->assert_same( $png, $svg->fixSvgThumbnail( $png ), 'fixSvgThumbnail() leaves non-SVG attachments unchanged' );
	}

	/**
	 * Test 9: sanitize_inline_svg() preserves clean IconPicker and geometric SVG markup.
	 *
	 * @return void
	 */
	public function test_sanitize_inline_svg_preserves_clean_icon_markup(): void {
		$icon_svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet">'
			. '<g id="layer-1" fill="none" stroke="currentColor" stroke-width="2" transform="translate(0,0)">'
			. '<path d="M4 2H14V0H4V2Z" fill-rule="evenodd" clip-rule="evenodd" stroke-linecap="round" stroke-linejoin="round"/>'
			. '<circle cx="12" cy="12" r="4" fill="#ff0000"/>'
			. '<ellipse cx="10" cy="10" rx="3" ry="2"/>'
			. '<rect x="1" y="2" width="10" height="8" rx="2" ry="2"/>'
			. '<polygon points="0,0 10,0 5,10" fill-rule="nonzero"/>'
			. '<polyline points="0,0 5,5 10,0"/>'
			. '<line x1="0" y1="0" x2="24" y2="24" stroke-linecap="square"/>'
			. '</g>'
			. '</svg>';

		$clean = SupportSVG::sanitize_inline_svg( $icon_svg );

		$this->assert_true( 0 === stripos( $clean, '<svg' ), 'sanitize_inline_svg() output begins with <svg' );
		$this->assert_true( false !== stripos( $clean, 'xmlns="http://www.w3.org/2000/svg"' ), 'sanitize_inline_svg() preserves xmlns' );
		$this->assert_true( false !== stripos( $clean, 'viewbox="0 0 24 24"' ), 'sanitize_inline_svg() preserves viewBox' );
		$this->assert_true( false !== stripos( $clean, 'width="24"' ), 'sanitize_inline_svg() preserves width' );
		$this->assert_true( false !== stripos( $clean, 'height="24"' ), 'sanitize_inline_svg() preserves height' );
		$this->assert_true( false !== stripos( $clean, 'aria-hidden="true"' ), 'sanitize_inline_svg() preserves aria-hidden' );
		$this->assert_true( false !== stripos( $clean, 'focusable="false"' ), 'sanitize_inline_svg() preserves focusable' );
		$this->assert_true( false !== stripos( $clean, 'preserveaspectratio="xMidYMid meet"' ), 'sanitize_inline_svg() preserves preserveAspectRatio' );
		$this->assert_true( false !== stripos( $clean, 'fill-rule="evenodd"' ), 'sanitize_inline_svg() preserves fill-rule' );
		$this->assert_true( false !== stripos( $clean, 'clip-rule="evenodd"' ), 'sanitize_inline_svg() preserves clip-rule' );
		$this->assert_true( false !== stripos( $clean, '<g ' ), 'sanitize_inline_svg() preserves <g>' );
		$this->assert_true( false !== stripos( $clean, '<path ' ), 'sanitize_inline_svg() preserves <path>' );
		$this->assert_true( false !== stripos( $clean, '<circle ' ), 'sanitize_inline_svg() preserves <circle>' );
		$this->assert_true( false !== stripos( $clean, '<ellipse ' ), 'sanitize_inline_svg() preserves <ellipse>' );
		$this->assert_true( false !== stripos( $clean, '<rect ' ), 'sanitize_inline_svg() preserves <rect>' );
		$this->assert_true( false !== stripos( $clean, '<polygon ' ), 'sanitize_inline_svg() preserves <polygon>' );
		$this->assert_true( false !== stripos( $clean, '<polyline ' ), 'sanitize_inline_svg() preserves <polyline>' );
		$this->assert_true( false !== stripos( $clean, '<line ' ), 'sanitize_inline_svg() preserves <line>' );
	}

	/**
	 * Test 10: sanitize_inline_svg() returns empty string for non-string or blank inputs.
	 *
	 * @return void
	 */
	public function test_sanitize_inline_svg_rejects_non_string_and_empty_inputs(): void {
		$invalid_inputs = [
			null,
			[],
			[ '<svg></svg>' ],
			123,
			true,
			false,
			'',
			"   \n\t  ",
		];

		foreach ( $invalid_inputs as $input ) {
			$this->assert_same( '', SupportSVG::sanitize_inline_svg( $input ), 'sanitize_inline_svg() returns empty string for invalid/empty input' );
		}
	}

	/**
	 * Test 11: sanitize_inline_svg() strips dangerous subtrees, XML declarations, and DOCTYPEs without stray inner text.
	 *
	 * @return void
	 */
	public function test_sanitize_inline_svg_strips_dangerous_subtrees_and_declarations(): void {
		$payload = '<?xml version="1.0" encoding="UTF-8"?>'
			. '<!DOCTYPE svg [<!ENTITY xxe SYSTEM "gslidertest://canary">]>'
			. '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">'
			. '<script>alert(1)</script>'
			. '<SCR<script>alert(1)</script>IPT>alert(2)</script>'
			. '<scri<!--x-->pt>alert(3)</script>'
			. '<style>body { background: url(javascript:alert(4)); }</style>'
			. '<iframe src="https://evil.example">iframe_fallback</iframe>'
			. '<object data="https://evil.example">object_fallback</object>'
			. '<embed src="https://evil.example">embed_fallback</embed>'
			. '<foreignObject width="100" height="100"><div>html_payload</div></foreignObject>'
			. '<path d="M2 12h20"/>'
			. '</svg>';

		$clean = SupportSVG::sanitize_inline_svg( $payload );

		$this->assert_true( false !== stripos( $clean, '<path d="M2 12h20"' ), 'sanitize_inline_svg() retains valid <path> after subtree stripping' );
		$this->assert_true( false === stripos( $clean, '<script' ), 'sanitize_inline_svg() strips <script>' );
		$this->assert_true( false === stripos( $clean, 'alert(' ), 'sanitize_inline_svg() leaves zero stray script inner text' );
		$this->assert_true( false === stripos( $clean, '<style' ), 'sanitize_inline_svg() strips <style>' );
		$this->assert_true( false === stripos( $clean, 'background:' ), 'sanitize_inline_svg() strips <style> CSS body' );
		$this->assert_true( false === stripos( $clean, '<iframe' ), 'sanitize_inline_svg() strips <iframe>' );
		$this->assert_true( false === stripos( $clean, 'iframe_fallback' ), 'sanitize_inline_svg() strips <iframe> inner text' );
		$this->assert_true( false === stripos( $clean, '<object' ), 'sanitize_inline_svg() strips <object>' );
		$this->assert_true( false === stripos( $clean, 'object_fallback' ), 'sanitize_inline_svg() strips <object> inner text' );
		$this->assert_true( false === stripos( $clean, '<embed' ), 'sanitize_inline_svg() strips <embed>' );
		$this->assert_true( false === stripos( $clean, 'embed_fallback' ), 'sanitize_inline_svg() strips <embed> inner text' );
		$this->assert_true( false === stripos( $clean, '<foreignobject' ), 'sanitize_inline_svg() strips <foreignObject>' );
		$this->assert_true( false === stripos( $clean, 'html_payload' ), 'sanitize_inline_svg() strips <foreignObject> inner markup/text' );
		$this->assert_true( false === stripos( $clean, '<?xml' ), 'sanitize_inline_svg() strips XML declaration' );
		$this->assert_true( false === stripos( $clean, 'DOCTYPE' ), 'sanitize_inline_svg() strips DOCTYPE declaration' );
	}

	/**
	 * Test 12: sanitize_inline_svg() removes disallowed SVG tags, event handlers, and dangerous URI protocols.
	 *
	 * @return void
	 */
	public function test_sanitize_inline_svg_strips_disallowed_svg_tags_and_event_handlers(): void {
		$payload = '<svg xmlns="javascript:alert(1)" onload="alert(1)" viewBox="0 0 24 24">'
			. '<use xlink:href="#external-sprite"/>'
			. '<image href="https://evil.example/track.png" onerror="alert(2)"/>'
			. '<animate attributeName="href" values="javascript:alert(3)"/>'
			. '<set attributeName="onmouseover" to="alert(4)"/>'
			. '<path d="M0 0h24v24H0z" onclick="alert(5)" ONCLICK="alert(6)" onerror="alert(7)" href="javascript:alert(8)" xlink:href="vbscript:msgbox(1)" fill="javascript:alert(9)" clip-path="data:text/html,xss"/>'
			. '</svg>';

		$clean = SupportSVG::sanitize_inline_svg( $payload );

		$this->assert_true( 0 === stripos( $clean, '<svg' ), 'sanitize_inline_svg() returns sanitized <svg> wrapper' );
		$this->assert_true( false !== stripos( $clean, 'd="M0 0h24v24H0z"' ), 'sanitize_inline_svg() preserves valid path d attribute' );
		$this->assert_true( false === stripos( $clean, '<use' ), 'sanitize_inline_svg() strips <use>' );
		$this->assert_true( false === stripos( $clean, '<image' ), 'sanitize_inline_svg() strips <image>' );
		$this->assert_true( false === stripos( $clean, '<animate' ), 'sanitize_inline_svg() strips <animate>' );
		$this->assert_true( false === stripos( $clean, '<set' ), 'sanitize_inline_svg() strips <set>' );
		$this->assert_true( false === stripos( $clean, 'onload' ), 'sanitize_inline_svg() strips onload handler' );
		$this->assert_true( false === stripos( $clean, 'onclick' ), 'sanitize_inline_svg() strips onclick and ONCLICK handlers' );
		$this->assert_true( false === stripos( $clean, 'onerror' ), 'sanitize_inline_svg() strips onerror handler' );
		$this->assert_true( false === stripos( $clean, 'xlink:href' ), 'sanitize_inline_svg() strips xlink:href attribute' );
		$this->assert_true( false === stripos( $clean, 'href=' ), 'sanitize_inline_svg() strips href attribute' );
		$this->assert_true( false === stripos( $clean, 'javascript:' ), 'sanitize_inline_svg() rejects javascript: URIs' );
		$this->assert_true( false === stripos( $clean, 'vbscript:' ), 'sanitize_inline_svg() rejects vbscript: URIs' );
		$this->assert_true( false === stripos( $clean, 'data:' ), 'sanitize_inline_svg() rejects data: URIs' );
	}

	/**
	 * Test 13: sanitize_inline_svg() returns empty string when only non-SVG or malicious tags are provided.
	 *
	 * @return void
	 */
	public function test_sanitize_inline_svg_returns_empty_when_no_svg_remains(): void {
		$payloads = [
			'<script>alert(1)</script>',
			'<iframe src="https://evil.example">evil</iframe>',
			'<p>Not an SVG</p>',
			'plain text payload',
			'<svgfake>text</svgfake>',
		];

		foreach ( $payloads as $payload ) {
			$this->assert_same( '', SupportSVG::sanitize_inline_svg( $payload ), 'sanitize_inline_svg() returns empty string when no valid <svg> remains' );
		}
	}

	/**
	 * Test 14: sanitize_inline_svg() strips entity-encoded and quoted url() protocol URIs via production regex callback while preserving safe url(#id).
	 *
	 * @return void
	 */
	public function test_sanitize_inline_svg_strips_encoded_and_quoted_protocol_uris(): void {
		$payload = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">'
			. '<g clip-path=\'url("data:text/html,xss")\'>'
			. '<path d="M0 0h24" fill="&#106;avascript:alert(1)" stroke="url(\'javascript:alert(2)\')"/>'
			. '<rect x="0" y="0" width="10" height="10" fill="url(#gslider-safe-grad)"/>'
			. '</g>'
			. '</svg>';

		$clean = SupportSVG::sanitize_inline_svg( $payload );

		$this->assert_true( 0 === stripos( $clean, '<svg' ), 'sanitize_inline_svg() keeps <svg> wrapper when stripping unsafe attribute values' );
		$this->assert_true( false !== stripos( $clean, 'fill="url(#gslider-safe-grad)"' ), 'sanitize_inline_svg() preserves safe internal fragment url(#...)' );
		$this->assert_true( false === stripos( $clean, 'javascript:' ), 'sanitize_inline_svg() removes entity-encoded and quoted url() javascript: URIs' );
		$this->assert_true( false === stripos( $clean, 'data:' ), 'sanitize_inline_svg() removes double-quoted url() data: URIs' );
	}

	/**
	 * Test 15: sanitize_inline_svg() fails closed returning empty string when 11 nested dangerous tags do not stabilize within 10 passes.
	 *
	 * @return void
	 */
	public function test_sanitize_inline_svg_fails_closed_after_max_nested_passes(): void {
		$nested_script = '<script>alert(1)</script>';
		for ( $i = 0; $i < 11; $i++ ) {
			$nested_script = '<scr' . $nested_script . 'ipt>alert(1)</script>';
		}

		$payload = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">' . $nested_script . '<path d="M2 12h20"/></svg>';

		$this->assert_same( '', SupportSVG::sanitize_inline_svg( $payload ), 'sanitize_inline_svg() fails closed when nested dangerous tags exceed 10 passes' );
	}
}

// Standalone execution entry point. Restore the handler so it does not leak into other files.
try {
	( new SupportSVGTest() )->run_all_tests();
} finally {
	restore_error_handler();
}
