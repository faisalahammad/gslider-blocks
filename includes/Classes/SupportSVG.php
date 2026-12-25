<?php
/**
 * SVG upload support for GSlider Blocks.
 *
 * Enables SVG file uploads in WordPress with security
 * validation and sanitization to prevent XSS attacks.
 *
 * @package GSlider\Classes
 * @since   1.0.0
 */

namespace GSlider\Classes;

use GSlider\Interfaces\Registrable;
use GSlider\Traits\SingletonTrait;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( SupportSVG::class, false ) ) {

    /**
     * Handles SVG file upload support and security.
     *
     * Adds SVG MIME type support, validates uploaded SVGs for
     * prohibited elements, sanitizes content, and fixes media
     * library thumbnail display.
     *
     * @since 1.0.0
     */
    class SupportSVG implements Registrable {

        use SingletonTrait;

        /**
         * Strict geometric SVG allowlist (lowercase keys for wp_kses).
         *
         * @since 1.2.3
         *
         * @var array<string, array<string, bool>>
         */
        private const INLINE_SVG_ALLOWED_TAGS = [
            'svg'      => [
                'class'               => true,
                'id'                  => true,
                'aria-hidden'         => true,
                'aria-labelledby'     => true,
                'role'                => true,
                'focusable'           => true,
                'xmlns'               => true,
                'width'               => true,
                'height'              => true,
                'viewbox'             => true,
                'preserveaspectratio' => true,
                'fill'                => true,
                'stroke'              => true,
                'stroke-width'        => true,
                'stroke-linecap'      => true,
                'stroke-linejoin'     => true,
            ],
            'g'        => [
                'id'           => true,
                'class'        => true,
                'fill'         => true,
                'stroke'       => true,
                'stroke-width' => true,
                'transform'    => true,
                'opacity'      => true,
                'clip-path'    => true,
            ],
            'path'     => [
                'd'                 => true,
                'id'                => true,
                'class'             => true,
                'fill'              => true,
                'fill-rule'         => true,
                'clip-rule'         => true,
                'fill-opacity'      => true,
                'stroke'            => true,
                'stroke-width'      => true,
                'stroke-linecap'    => true,
                'stroke-linejoin'   => true,
                'stroke-miterlimit' => true,
                'stroke-opacity'    => true,
                'opacity'           => true,
                'transform'         => true,
            ],
            'circle'   => [
                'cx'           => true,
                'cy'           => true,
                'r'            => true,
                'id'           => true,
                'class'        => true,
                'fill'         => true,
                'fill-opacity' => true,
                'stroke'       => true,
                'stroke-width' => true,
                'opacity'      => true,
                'transform'    => true,
            ],
            'ellipse'  => [
                'cx'           => true,
                'cy'           => true,
                'rx'           => true,
                'ry'           => true,
                'id'           => true,
                'class'        => true,
                'fill'         => true,
                'stroke'       => true,
                'stroke-width' => true,
                'opacity'      => true,
                'transform'    => true,
            ],
            'rect'     => [
                'x'            => true,
                'y'            => true,
                'width'        => true,
                'height'       => true,
                'rx'           => true,
                'ry'           => true,
                'id'           => true,
                'class'        => true,
                'fill'         => true,
                'stroke'       => true,
                'stroke-width' => true,
                'opacity'      => true,
                'transform'    => true,
            ],
            'polygon'  => [
                'points'       => true,
                'id'           => true,
                'class'        => true,
                'fill'         => true,
                'fill-rule'    => true,
                'stroke'       => true,
                'stroke-width' => true,
                'opacity'      => true,
                'transform'    => true,
            ],
            'polyline' => [
                'points'       => true,
                'id'           => true,
                'class'        => true,
                'fill'         => true,
                'stroke'       => true,
                'stroke-width' => true,
                'opacity'      => true,
                'transform'    => true,
            ],
            'line'     => [
                'x1'             => true,
                'y1'             => true,
                'x2'             => true,
                'y2'             => true,
                'id'             => true,
                'class'          => true,
                'stroke'         => true,
                'stroke-width'   => true,
                'stroke-linecap' => true,
                'opacity'        => true,
                'transform'      => true,
            ],
        ];

        /**
         * SVG elements an upload may contain, by lowercase local name.
         *
         * Elements in the SVG namespace (or in no namespace) must be on this
         * list. It holds the SVG 1.1 and SVG 2 elements without the ones that
         * run script, load other documents or animate attributes (script,
         * foreignObject, use, image, set, animate*), which are also rejected
         * by name. Elements in other namespaces, such as editor metadata from
         * Inkscape or Illustrator, are inert and checked by name only.
         *
         * The flow*, mesh* and hatch* names are SVG 1.2 and SVG 2 draft
         * elements that Inkscape writes for flowed text, mesh gradients and
         * hatches. Browsers do not render them and they cannot run script or
         * load anything, so files that use them keep uploading.
         *
         * @since 1.2.3
         *
         * @var string[]
         */
        private const SVG_ALLOWED_ELEMENTS = [
            'flowdiv', 'flowline', 'flowpara', 'flowregion', 'flowregionexclude', 'flowroot', 'flowspan', 'hatch', 'hatchpath',
            'meshgradient', 'meshpatch', 'meshrow',
            'a', 'altglyph', 'altglyphdef', 'altglyphitem', 'circle', 'clippath', 'color-profile', 'cursor', 'defs', 'desc', 'ellipse',
            'feblend', 'fecolormatrix', 'fecomponenttransfer', 'fecomposite', 'feconvolvematrix', 'fediffuselighting', 'fedisplacementmap',
            'fedistantlight', 'fedropshadow', 'feflood', 'fefunca', 'fefuncb', 'fefuncg', 'fefuncr', 'fegaussianblur', 'feimage', 'femerge',
            'femergenode', 'femorphology', 'feoffset', 'fepointlight', 'fespecularlighting', 'fespotlight', 'fetile', 'feturbulence', 'filter',
            'font', 'font-face', 'font-face-format', 'font-face-name', 'font-face-src', 'font-face-uri', 'g', 'glyph', 'glyphref', 'hkern',
            'line', 'lineargradient', 'marker', 'mask', 'metadata', 'missing-glyph', 'mpath', 'path', 'pattern', 'polygon', 'polyline',
            'radialgradient', 'rect', 'solidcolor', 'stop', 'style', 'svg', 'switch', 'symbol', 'text', 'textpath', 'title', 'tref', 'tspan',
            'view', 'vkern',
        ];

        /**
         * Attributes an SVG element may keep, by lowercase name.
         *
         * Applies to attributes without a namespace on elements in the SVG
         * namespace or in no namespace. Any data-* and aria-* attribute is
         * kept as well. An attribute that is not listed is removed when the
         * file is saved, so a new or browser-specific attribute cannot
         * become active content without this check knowing it. Attributes in
         * other namespaces hold editor data (Inkscape, Illustrator, Sketch)
         * that does nothing in a browser, and are left as they are.
         *
         * @since 1.2.3
         *
         * @var string[]
         */
        private const SVG_ALLOWED_ATTRIBUTES = [
            // Core, conditional processing and document attributes.
            'id', 'class', 'style', 'lang', 'tabindex', 'role', 'focusable', 'version', 'baseprofile', 'contentscripttype', 'contentstyletype',
            'zoomandpan', 'requiredfeatures', 'requiredextensions', 'systemlanguage', 'media', 'title', 'type',
            // Geometry, viewport and transforms.
            'x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'width', 'height', 'd', 'points', 'pathlength', 'dx', 'dy', 'rotate',
            'textlength', 'lengthadjust', 'transform', 'viewbox', 'preserveaspectratio',
            // Presentation attributes.
            'alignment-baseline', 'baseline-shift', 'clip', 'clip-path', 'clip-rule', 'color', 'color-interpolation', 'color-interpolation-filters',
            'color-profile', 'color-rendering', 'cursor', 'direction', 'display', 'dominant-baseline', 'enable-background', 'fill', 'fill-opacity',
            'fill-rule', 'filter', 'flood-color', 'flood-opacity', 'font', 'font-family', 'font-feature-settings', 'font-kerning', 'font-size',
            'font-size-adjust', 'font-stretch', 'font-style', 'font-variant', 'font-variant-caps', 'font-variant-east-asian',
            'font-variant-ligatures', 'font-variant-numeric', 'font-variant-position', 'font-variation-settings', 'font-weight',
            'glyph-orientation-horizontal', 'glyph-orientation-vertical', 'image-rendering', 'inline-size', 'isolation', 'kerning', 'letter-spacing',
            'lighting-color', 'line-height', 'marker', 'marker-end', 'marker-mid', 'marker-start', 'mask', 'mask-type', 'mix-blend-mode', 'opacity',
            'overflow', 'paint-order', 'pointer-events', 'shape-inside', 'shape-margin', 'shape-padding', 'shape-rendering', 'shape-subtract',
            'solid-color', 'solid-opacity', 'stop-color', 'stop-opacity', 'stroke', 'stroke-dasharray', 'stroke-dashoffset', 'stroke-linecap',
            'stroke-linejoin', 'stroke-miterlimit', 'stroke-opacity', 'stroke-width', 'text-align', 'text-anchor', 'text-decoration',
            'text-decoration-color', 'text-decoration-line', 'text-decoration-style', 'text-indent', 'text-orientation', 'text-overflow',
            'text-rendering', 'transform-box', 'transform-origin', 'unicode-bidi', 'vector-effect', 'visibility', 'white-space', 'word-spacing',
            'writing-mode',
            // Paint servers, clipping, masking and markers.
            'gradientunits', 'gradienttransform', 'spreadmethod', 'offset', 'fx', 'fy', 'fr', 'patternunits', 'patterncontentunits',
            'patterntransform', 'clippathunits', 'maskunits', 'maskcontentunits', 'markerunits', 'markerwidth', 'markerheight', 'refx', 'refy',
            'orient', 'hatchunits', 'hatchcontentunits', 'pitch', 'path',
            // Filter primitives.
            'filterunits', 'primitiveunits', 'filterres', 'in', 'in2', 'result', 'stddeviation', 'edgemode', 'mode', 'values', 'operator', 'k1', 'k2',
            'k3', 'k4', 'order', 'kernelmatrix', 'divisor', 'bias', 'targetx', 'targety', 'kernelunitlength', 'preservealpha', 'surfacescale',
            'diffuseconstant', 'specularconstant', 'specularexponent', 'azimuth', 'elevation', 'z', 'pointsatx', 'pointsaty', 'pointsatz',
            'limitingconeangle', 'scale', 'xchannelselector', 'ychannelselector', 'tablevalues', 'slope', 'intercept', 'amplitude', 'exponent',
            'radius', 'basefrequency', 'numoctaves', 'seed', 'stitchtiles',
            // Text, links and views. href is limited to same-file references on other elements below.
            'href', 'startoffset', 'method', 'spacing', 'side', 'glyphref', 'format', 'target', 'rel', 'hreflang', 'download', 'referrerpolicy',
            'viewtarget',
            // SVG fonts and colour profiles.
            'horiz-adv-x', 'horiz-origin-x', 'horiz-origin-y', 'vert-adv-y', 'vert-origin-x', 'vert-origin-y', 'unicode', 'glyph-name', 'arabic-form',
            'units-per-em', 'ascent', 'descent', 'cap-height', 'x-height', 'bbox', 'panose-1', 'stemv', 'stemh', 'alphabetic', 'hanging',
            'ideographic', 'mathematical', 'underline-position', 'underline-thickness', 'strikethrough-position', 'strikethrough-thickness',
            'overline-position', 'overline-thickness', 'unicode-range', 'widths', 'accent-height', 'v-alphabetic', 'v-hanging', 'v-ideographic',
            'v-mathematical', 'u1', 'u2', 'g1', 'g2', 'k', 'name', 'string', 'local', 'rendering-intent',
        ];

        /**
         * Matches a CSS at-keyword such as "@import" at the current offset.
         *
         * The name may hold CSS escapes ("@\69mport"), which browsers decode
         * before they compare it, so the first group is decoded before use.
         *
         * @since 1.2.3
         *
         * @var string
         */
        private const CSS_AT_KEYWORD = '/@((?:[a-zA-Z0-9_-]|[^\x00-\x7F]|\\\\[0-9a-fA-F]{1,6}(?:\r\n|[ \t\n\r\f])?|\\\\[^\n\r\f0-9a-fA-F])++)/';

        /**
         * WordPress filesystem instance.
         *
         * @since 1.0.0
         *
         * @var WP_Filesystem_Base|null
         */
        private $wpFilesystem;

        /**
         * Registers hooks and initializes the filesystem.
         *
         * @since 1.0.0
         *
         * @global WP_Filesystem_Base $wp_filesystem WordPress filesystem abstraction.
         *
         * @return void
         */
        public function register(): void {
            add_filter( 'upload_mimes', [ $this, 'allowSvgMimeType' ] );
            $this->registerUploadValidation();
            add_filter( 'wp_prepare_attachment_for_js', [ $this, 'fixSvgThumbnail' ] );
            add_action( 'admin_init', [ $this, 'enableSvgSupport' ] );

            $this->initFilesystem();
        }

        /**
         * Validates SVG uploads and sideloaded SVG files.
         *
         * Registered in every context. It does not allow SVG uploads by
         * itself: the MIME allowance stays in wp-admin, so outside it this
         * only refuses files with prohibited content that another plugin or
         * the theme already allowed, and leaves their content unchanged.
         * Sites can turn checking off with the gslider_svg_upload_enabled
         * filter, which leaves SVG handling to another plugin.
         *
         * @since 1.2.3
         *
         * @return void
         */
        public function registerUploadValidation(): void {
            add_filter( 'wp_handle_upload_prefilter', [ $this, 'validateSvgUpload' ] );
            add_filter( 'wp_handle_sideload_prefilter', [ $this, 'validateSvgUpload' ] );
        }

        /**
         * Loads the WordPress filesystem used to read and rewrite uploads.
         *
         * @since 1.2.3
         *
         * @global WP_Filesystem_Base $wp_filesystem WordPress filesystem abstraction.
         *
         * @return void
         */
        private function initFilesystem(): void {
            if ( ! function_exists( 'WP_Filesystem' ) ) {
                require_once ABSPATH . 'wp-admin/includes/file.php';
            }
            WP_Filesystem();
            global $wp_filesystem;
            $this->wpFilesystem = $wp_filesystem;
        }

        /**
         * Whether this plugin handles SVG uploads on the site.
         *
         * On by default. A site that leaves SVG to another plugin can turn it
         * off, and this plugin then neither allows nor checks SVG uploads:
         * add_filter( 'gslider_svg_upload_enabled', '__return_false' );
         *
         * @since 1.2.3
         *
         * @return bool
         */
        private function isSvgUploadEnabled(): bool {
            return (bool) apply_filters( 'gslider_svg_upload_enabled', true );
        }

        /**
         * Returns an upload error that says which plugin refused the file.
         *
         * WordPress shows upload errors without their source, and a site can
         * have more than one plugin that checks SVG files.
         *
         * @since 1.2.3
         *
         * @param string $message Translated reason.
         * @return string
         */
        private function uploadError( string $message ): string {
            /* translators: %s: Reason an SVG upload was refused. */
            return sprintf( __( 'GSlider Blocks: %s', 'gslider-blocks' ), $message );
        }

        /**
         * Whether the current user may upload SVG files.
         *
         * Defaults to everyone who can upload media, as before. Sites can
         * require a stricter capability, for example:
         * add_filter( 'gslider_svg_upload_capability', fn() => 'unfiltered_html' );
         *
         * @since 1.2.3
         *
         * @return bool
         */
        private function canUploadSvg(): bool {
            $capability = apply_filters( 'gslider_svg_upload_capability', 'upload_files' );
            return is_string( $capability ) && '' !== $capability && current_user_can( $capability );
        }

        /**
         * Adds the SVG MIME type to allowed upload types.
         *
         * Only for users who pass canUploadSvg(). SVGZ is not added: its
         * compressed content can never pass the XML check in validateSvgUpload().
         *
         * @since 1.0.0
         *
         * @param string[] $mimes Array of allowed MIME types keyed by extension.
         * @return string[] Modified array with the SVG MIME type added.
         */
        public function allowSvgMimeType( array $mimes ): array {
            if ( ! $this->isSvgUploadEnabled() || ! $this->canUploadSvg() ) {
                return $mimes;
            }
            $mimes['svg'] = 'image/svg+xml';
            return $mimes;
        }

        /**
         * Validates an uploaded SVG file and, in wp-admin, sanitizes it.
         *
         * Runs for every .svg/.svgz file name regardless of the
         * client-sent MIME type, and rejects image/svg+xml sent with
         * any other extension. Reads content, validates XML
         * structure, and checks for prohibited elements/attributes.
         * In wp-admin the user must also be allowed to upload SVG and
         * the file is saved sanitized. Outside wp-admin another plugin
         * or the theme owns the upload, so this only refuses files with
         * prohibited content and leaves the file content unchanged.
         *
         * @since 1.0.0
         *
         * @param array $file The uploaded file data array with keys
         *                    'name', 'type', 'tmp_name', and 'error'.
         * @return array The file data array, possibly with 'error' set.
         */
        public function validateSvgUpload( array $file ): array {
            $name            = isset( $file['name'] ) ? (string) $file['name'] : '';
            $clientType      = isset( $file['type'] ) ? (string) $file['type'] : '';
            $extension       = strtolower( pathinfo( $name, PATHINFO_EXTENSION ) );
            $hasSvgExtension = in_array( $extension, [ 'svg', 'svgz' ], true );

            // The client type is untrusted; filterFiletypeAndExt() saves any .svg/.svgz as SVG.
            if ( ! $hasSvgExtension && 'image/svg+xml' !== $clientType ) {
                return $file;
            }

            // Another plugin handles SVG on this site.
            if ( ! $this->isSvgUploadEnabled() ) {
                return $file;
            }

            if ( ! $hasSvgExtension ) {
                $file['error'] = $this->uploadError( __( 'Invalid SVG file extension.', 'gslider-blocks' ) );
                return $file;
            }

            // Outside wp-admin another plugin owns the upload and its own
            // capability rules, so only prohibited content is refused below.
            $in_admin = is_admin();
            if ( $in_admin && ! $this->canUploadSvg() ) {
                $file['error'] = $this->uploadError( __( 'Sorry, you are not allowed to upload SVG files.', 'gslider-blocks' ) );
                return $file;
            }

            $tmp_name = isset( $file['tmp_name'] ) ? (string) $file['tmp_name'] : '';

            // Read file content. Outside wp-admin nothing is written, so the
            // temporary file is read directly: WP_Filesystem() can fail there
            // without FTP/SSH details, and that must not refuse a clean file
            // another plugin allows. In wp-admin the filesystem is loaded for
            // the read and the sanitized write below.
            if ( $in_admin ) {
                if ( null === $this->wpFilesystem ) {
                    $this->initFilesystem();
                }

                if ( ! is_object( $this->wpFilesystem ) ) {
                    $file['error'] = $this->uploadError( __( 'Unable to read SVG file.', 'gslider-blocks' ) );
                    return $file;
                }

                if ( ! $this->wpFilesystem->exists( $tmp_name ) ) {
                    $file['error'] = $this->uploadError( __( 'Unable to locate uploaded file.', 'gslider-blocks' ) );
                    return $file;
                }

                $content = $this->wpFilesystem->get_contents( $tmp_name );
            } else {
                // phpcs:ignore WordPress.WP.AlternativeFunctions -- Outside wp-admin only reads the PHP upload temporary file; there is no write path to route through WP_Filesystem.
                $content = '' !== $tmp_name && is_readable( $tmp_name ) ? file_get_contents( $tmp_name ) : false;
            }
            if ( ! $content ) {
                $file['error'] = $this->uploadError( __( 'Unable to read SVG file.', 'gslider-blocks' ) );
                return $file;
            }

            // Validate SVG structure.
            libxml_use_internal_errors( true );
            $doc = new \DOMDocument();

            // Prevent XXE by disabling external entities via LIBXML_NONET.
            $loadResult = $doc->loadXML( $content, LIBXML_NONET | LIBXML_NOERROR | LIBXML_NOWARNING );

            if ( ! $loadResult ) {
                $file['error'] = $this->uploadError( __( 'Invalid SVG XML structure.', 'gslider-blocks' ) );
                libxml_clear_errors();
                return $file;
            }

            // Check for prohibited elements and attributes.
            $isValid = $this->isSafeDoctype( $doc ) && $this->validateSvgContent( $doc );
            if ( ! $isValid ) {
                $file['error'] = $this->uploadError( __( 'SVG contains prohibited elements or attributes.', 'gslider-blocks' ) );
                return $file;
            }

            // Outside wp-admin the file belongs to another plugin, so it is
            // left exactly as sent. Refuse only the content that loads or
            // applies something else when the file is opened: an
            // xml-stylesheet instruction, a CSS @import rule, an external
            // reference, or xml:base. The sanitizer drops these in wp-admin
            // instead of refusing the file.
            if ( ! $in_admin && $this->hasExternalContent( $doc ) ) {
                $file['error'] = $this->uploadError( __( 'SVG contains prohibited elements or attributes.', 'gslider-blocks' ) );
                return $file;
            }

            if ( ! $in_admin ) {
                return $file;
            }

            // Sanitize SVG content.
            $sanitizedContent = $this->sanitizeSvgContent( $content );
            if ( ! $this->wpFilesystem->put_contents( $file['tmp_name'], $sanitizedContent ) ) {
                $file['error'] = $this->uploadError( __( 'Unable to save sanitized SVG file.', 'gslider-blocks' ) );
                return $file;
            }

            return $file;
        }

        /**
         * Whether a parsed SVG loads or applies something outside the file.
         *
         * Used for uploads owned by another plugin outside wp-admin, where
         * the file is left unchanged. An xml-stylesheet instruction applies
         * a stylesheet when the file is opened. An external href on a
         * non-link element and xml:base make a reference point at another
         * document. A CSS @import rule in a style element loads a
         * stylesheet, including an escaped spelling of the keyword. An
         * external CSS url() target in a presentation attribute or style
         * text loads another file as well; same-file url(#id) stays. A
         * style element with a child element is refused too: a browser
         * skips the child, so the text read here would not be its text.
         *
         * @since 1.2.4
         *
         * @param \DOMDocument $doc Parsed SVG document.
         * @return bool True if the file loads or applies external content.
         */
        private function hasExternalContent( \DOMDocument $doc ): bool {
            $instructions = ( new \DOMXPath( $doc ) )->query( '//processing-instruction()' );
            if ( false === $instructions ) {
                return true;
            }
            foreach ( $instructions as $instruction ) {
                if ( 'xml-stylesheet' === strtolower( (string) $instruction->nodeName ) ) {
                    return true;
                }
            }

            foreach ( $doc->getElementsByTagName( '*' ) as $element ) {
                $tag_name = strtolower( (string) ( $element->localName ?? $element->nodeName ) );
                foreach ( $element->attributes as $attribute ) {
                    $name = strtolower( (string) ( $attribute->localName ?? $attribute->nodeName ) );
                    if ( 'base' === $name && 'http://www.w3.org/XML/1998/namespace' === $attribute->namespaceURI ) {
                        return true;
                    }
                    if ( 'href' === $name && 'a' !== $tag_name && 0 !== strpos( trim( (string) $attribute->value ), '#' ) ) {
                        return true;
                    }
                    // Presentation attributes can hold a CSS url() that loads
                    // another file when the SVG is opened. Same-file
                    // references such as fill="url(#id)" stay accepted. The
                    // name may be written with CSS escapes ("u\72l("), so
                    // the quick test looks for "(" and not for "url(".
                    if ( in_array( $name, [ 'style', 'fill', 'stroke', 'mask', 'filter', 'clip-path', 'marker', 'marker-start', 'marker-mid', 'marker-end', 'cursor' ], true )
                        && false !== strpos( (string) $attribute->value, '(' )
                        && $this->hasExternalCssUrl( (string) $attribute->value ) ) {
                        return true;
                    }
                }

                if ( 'style' === $tag_name ) {
                    // A browser builds the stylesheet from the style element's
                    // own text and skips child elements, while textContent
                    // joins the text inside them. With a child element the
                    // two texts differ, so the text below would not be the
                    // text a browser reads.
                    if ( $this->styleHasChildElement( $element ) ) {
                        return true;
                    }
                    $css = (string) $element->textContent;
                    // Refuse when the sanitizer would rewrite the style text.
                    // removeCssImports() escapes any remaining "@import"
                    // keyword, so a change means the text holds a keyword a
                    // browser may read as a rule. One CSS reader only.
                    if ( false !== strpos( $css, '@' ) && $this->removeCssImports( $css ) !== $css ) {
                        return true;
                    }
                    if ( false !== strpos( $css, '(' ) && $this->hasExternalCssUrl( $css ) ) {
                        return true;
                    }
                }
            }

            return false;
        }

        /**
         * The CSS text a browser reads from a style element.
         *
         * A browser builds the stylesheet from the style element's own text
         * and skips child elements, while textContent joins the text inside
         * them. Comments and processing instructions are not part of it.
         *
         * @since 1.2.4
         *
         * @param \DOMElement $style A style element.
         * @return string The element's own text.
         */
        private function styleOwnText( \DOMElement $style ): string {
            $css = '';
            foreach ( $style->childNodes as $child ) {
                if ( $child instanceof \DOMText || $child instanceof \DOMEntityReference ) {
                    $css .= (string) $child->textContent;
                }
            }

            return $css;
        }

        /**
         * Whether a style element has a child element.
         *
         * @since 1.2.4
         *
         * @param \DOMElement $style A style element.
         * @return bool True if one of its children is an element.
         */
        private function styleHasChildElement( \DOMElement $style ): bool {
            foreach ( $style->childNodes as $child ) {
                if ( $child instanceof \DOMElement ) {
                    return true;
                }
            }

            return false;
        }

        /**
         * Whether SVG markup passes the same checks as a new upload.
         *
         * Used to check files that are already in the media library. Markup
         * that is not well-formed XML counts as unsafe. So does markup with an
         * xml-stylesheet processing instruction: an upload is saved without
         * it, but a stored file still has it, and it applies a stylesheet
         * (XSLT included) when the file is opened. Markup whose drawing an
         * upload would change while saving (disallowed attributes, external
         * references, CSS @import rules) also counts as unsafe, so a passing
         * file draws the same as an upload would save. Comments and other
         * processing instructions do not count: uploads strip them, and
         * real exports carry ones (such as Adobe XMP xpacket) that do
         * nothing in a browser.
         *
         * @since 1.2.3
         *
         * @param string $content SVG markup.
         * @return bool True if the markup would be accepted as an upload and saved as it is.
         */
        public function isSafeSvgContent( string $content ): bool {
            if ( '' === trim( $content ) ) {
                return false;
            }

            $previous = libxml_use_internal_errors( true );
            $doc      = new \DOMDocument();
            $loaded   = $doc->loadXML( $content, LIBXML_NONET | LIBXML_NOERROR | LIBXML_NOWARNING );
            libxml_clear_errors();
            libxml_use_internal_errors( $previous );

            if ( ! $loaded || ! $this->isSafeDoctype( $doc ) || ! $this->validateSvgContent( $doc ) ) {
                return false;
            }

            $instructions = ( new \DOMXPath( $doc ) )->query( '//processing-instruction()' );
            if ( false === $instructions ) {
                return false;
            }
            foreach ( $instructions as $instruction ) {
                if ( 'xml-stylesheet' === strtolower( (string) $instruction->nodeName ) ) {
                    return false;
                }
            }

            // An upload saves the sanitized form. If sanitizing changes the
            // drawing, the stored file is not what an upload would save.
            // Comments and processing instructions other than the rejected
            // xml-stylesheet above do not count: uploads strip them, and real
            // exports carry ones (such as Adobe XMP xpacket) that do nothing
            // in a browser.
            $sanitized = $this->sanitizeSvgContent( $content );
            if ( '' === $sanitized ) {
                return false;
            }

            $sanitized_doc      = new \DOMDocument();
            $sanitized_previous = libxml_use_internal_errors( true );
            $sanitized_loaded   = $sanitized_doc->loadXML( $sanitized, LIBXML_NONET | LIBXML_NOERROR | LIBXML_NOWARNING );
            libxml_clear_errors();
            libxml_use_internal_errors( $sanitized_previous );

            if ( ! $sanitized_loaded ) {
                return false;
            }

            return $this->isSameSvgDocument( $doc, $sanitized_doc );
        }

        /**
         * Whether two parsed SVG documents draw the same.
         *
         * Compares elements, attributes, and text in document order. The
         * DOCTYPE is compared by name and content, since an upload keeps
         * the DOCTYPE it accepted. Comments and processing instructions are
         * skipped on both sides: uploads strip them, and harmless ones such
         * as Adobe XMP xpacket must not fail the check. Adjacent text nodes
         * are merged before comparing, since removing a comment that sat
         * between indented elements joins its two whitespace text nodes
         * into one in the saved file.
         *
         * @param \DOMDocument $first First parsed document.
         * @param \DOMDocument $second Second parsed document.
         * @return bool True if both documents draw the same.
         *
         * @since 1.2.4
         */
        private function isSameSvgDocument( \DOMDocument $first, \DOMDocument $second ): bool {
            if ( $this->svgDoctypeKey( $first ) !== $this->svgDoctypeKey( $second ) ) {
                return false;
            }

            return $this->isSameSvgChildren( $first, $second );
        }

        /**
         * A comparison key for a document DOCTYPE.
         *
         * @param \DOMDocument $doc Parsed document.
         * @return string DOCTYPE name and internal subset, or an empty string.
         *
         * @since 1.2.4
         */
        private function svgDoctypeKey( \DOMDocument $doc ): string {
            $doctype = $doc->doctype;
            if ( null === $doctype ) {
                return '';
            }

            return $doctype->name . "\0" . (string) $doctype->internalSubset;
        }

        /**
         * Whether the drawing children of two nodes match, in order.
         *
         * @param \DOMNode $firstNode First parent node.
         * @param \DOMNode $secondNode Second parent node.
         * @return bool True if both child lists match.
         *
         * @since 1.2.4
         */
        private function isSameSvgChildren( \DOMNode $firstNode, \DOMNode $secondNode ): bool {
            $first_children  = $this->svgDrawingChildren( $firstNode );
            $second_children = $this->svgDrawingChildren( $secondNode );
            if ( count( $first_children ) !== count( $second_children ) ) {
                return false;
            }

            foreach ( $first_children as $index => $first_child ) {
                if ( ! $this->isSameSvgNode( $first_child, $second_children[ $index ] ) ) {
                    return false;
                }
            }

            return true;
        }

        /**
         * Whether two drawing children hold the same markup, recursively.
         *
         * A text child holds its merged value from svgDrawingChildren(), so
         * text split by a removed comment compares as one node.
         *
         * @param array $firstNode Child descriptor from svgDrawingChildren().
         * @param array $secondNode Child descriptor from svgDrawingChildren().
         * @return bool True if both children match.
         *
         * @since 1.2.4
         */
        private function isSameSvgNode( array $firstNode, array $secondNode ): bool {
            $first_dom  = $firstNode['node'];
            $second_dom = $secondNode['node'];

            if ( $first_dom->nodeType !== $second_dom->nodeType ) {
                return false;
            }

            if ( $first_dom instanceof \DOMElement && $second_dom instanceof \DOMElement ) {
                if ( $first_dom->tagName !== $second_dom->tagName || $first_dom->namespaceURI !== $second_dom->namespaceURI ) {
                    return false;
                }

                $first_attrs  = $this->svgElementAttributes( $first_dom );
                $second_attrs = $this->svgElementAttributes( $second_dom );
                if ( $first_attrs !== $second_attrs ) {
                    return false;
                }
            } elseif ( null !== $firstNode['text'] || null !== $secondNode['text'] ) {
                if ( $firstNode['text'] !== $secondNode['text'] ) {
                    return false;
                }
            } elseif ( $first_dom->nodeValue !== $second_dom->nodeValue ) {
                return false;
            }

            return $this->isSameSvgChildren( $first_dom, $second_dom );
        }

        /**
         * Child nodes that affect the drawing, in document order.
         *
         * Comments and processing instructions are left out. An
         * xml-stylesheet instruction never reaches here, since the caller
         * has already rejected it. Character-data nodes left next to each
         * other by a removed comment or instruction are merged how the
         * saved file parses back: adjacent text nodes become one, adjacent
         * CDATA sections become one, and a CDATA section after a text node
         * stays separate from it.
         *
         * @param \DOMNode $node Parent node.
         * @return array<int,array{node:\DOMNode,text:mixed}> Drawing children.
         *
         * @since 1.2.4
         */
        private function svgDrawingChildren( \DOMNode $node ): array {
            $children = [];
            foreach ( $node->childNodes as $child ) {
                if ( XML_COMMENT_NODE === $child->nodeType || XML_PI_NODE === $child->nodeType ) {
                    continue;
                }
                if ( XML_TEXT_NODE === $child->nodeType || XML_CDATA_SECTION_NODE === $child->nodeType ) {
                    $index = count( $children ) - 1;
                    $last  = $index >= 0 ? $children[ $index ] : null;
                    $merge = null !== $last
                        && $last['node'] instanceof \DOMText
                        && ( $last['node'] instanceof \DOMCdataSection ) === ( $child instanceof \DOMCdataSection )
                        && is_string( $last['text'] );
                    if ( $merge ) {
                        $children[ $index ]['text'] .= (string) $child->nodeValue;
                        continue;
                    }
                    $children[] = [ 'node' => $child, 'text' => (string) $child->nodeValue ];
                    continue;
                }
                $children[] = [ 'node' => $child, 'text' => null ];
            }

            return $children;
        }

        /**
         * Sorted attribute key for an element, namespaced attributes included.
         *
         * @param \DOMElement $element Element to read.
         * @return array<string,string> Map of attribute key to value.
         *
         * @since 1.2.4
         */
        private function svgElementAttributes( \DOMElement $element ): array {
            $attributes = [];
            foreach ( $element->attributes as $attribute ) {
                $attributes[ (string) $attribute->namespaceURI . "\0" . (string) $attribute->nodeName ] = (string) $attribute->nodeValue;
            }
            ksort( $attributes );

            return $attributes;
        }

        /**
         * Fixes SVG thumbnail display in the media library.
         *
         * Sets the full size dimensions for SVG attachments so
         * they render correctly in the media library grid.
         *
         * @since 1.0.0
         *
         * @param array $response The attachment data prepared for JavaScript.
         * @return array Modified attachment data with SVG sizes set.
         */
        public function fixSvgThumbnail( array $response ): array {
            if ( 'image/svg+xml' === $response['mime'] ) {
                $response['sizes'] = [
                    'full' => [
                        'url'         => $response['url'],
                        'width'       => $response['width'],
                        'height'      => $response['height'],
                        'orientation' => $response['orientation'],
                    ],
                ];
            }
            return $response;
        }

        /**
         * Enables SVG support by overriding file type checks.
         *
         * Hooks into wp_check_filetype_and_ext to ensure SVG
         * files pass WordPress file type validation.
         *
         * @since 1.0.0
         *
         * @return void
         */
        public function enableSvgSupport() {
            add_filter( 'wp_check_filetype_and_ext', [ $this, 'filterFiletypeAndExt' ], 10, 4 );
        }

        /**
         * Keeps WordPress's content sniff for every file except SVG and SVGZ.
         *
         * @since 1.0.0
         *
         * @param array         $data     File type data from WordPress.
         * @param string        $file     Full path to the file.
         * @param string        $filename Sanitized filename.
         * @param string[]|null $mimes    Allowed MIME types.
         * @return array File type data.
         */
        public function filterFiletypeAndExt( $data, $file, $filename, $mimes ) {
            unset( $file );
            $extension = strtolower( pathinfo( (string) $filename, PATHINFO_EXTENSION ) );
            if ( ! in_array( $extension, [ 'svg', 'svgz' ], true ) || ! $this->isSvgUploadEnabled() ) {
                return $data;
            }

            $filetype = wp_check_filetype( $filename, $mimes );
            return [
                'ext'             => $filetype['ext'],
                'type'            => $filetype['type'],
                'proper_filename' => $data['proper_filename'],
            ];
        }

        /**
         * Sanitizes inline SVG markup for safe frontend rendering.
         *
         * Strips dangerous subtrees (including inner text), XML declarations,
         * DOCTYPE declarations, and comments prior to applying a strict
         * wp_kses() allowlist covering geometric SVG vector elements.
         *
         * @since 1.2.3
         *
         * @param mixed $svg_content Raw inline SVG markup.
         * @return string Sanitized SVG markup, or an empty string if unsafe/empty.
         */
        public static function sanitize_inline_svg( $svg_content ): string {
            if ( ! is_string( $svg_content ) || '' === trim( $svg_content ) ) {
                return '';
            }

            $clean_svg = str_replace( "\0", '', $svg_content );

            // Remove XML processing instructions, DOCTYPE declarations, dangerous
            // subtrees (plus inner script/style text), and HTML/XML comments
            // iteratively so nested or comment-split payloads cannot re-form.
            $strip_patterns = [
                '/<\?(?:xml\b)?[\s\S]*?\?>/i',
                '/<!DOCTYPE\b(?>\[[\s\S]*?\]|[^>\[]+)*>/i',
                '/<((?:[a-z0-9_-]+:)?(?:script|style|iframe|object|embed|foreignobject))(?=[\s>\/])[^>]*>[\s\S]*?<\/\1\s*>/i',
                '/<!--[\s\S]*?-->/',
            ];

            $stabilized = false;
            for ( $pass = 0; $pass < 10; $pass++ ) {
                $next_svg = preg_replace( $strip_patterns, '', $clean_svg );
                if ( ! is_string( $next_svg ) ) {
                    return '';
                }
                if ( $next_svg === $clean_svg ) {
                    $stabilized = true;
                    break;
                }
                $clean_svg = $next_svg;
            }

            if ( ! $stabilized ) {
                return '';
            }

            // Strip any unclosed dangerous subtree opening tags through end of input.
            $clean_svg = preg_replace( '/<(?:[a-z0-9_-]+:)?(?:script|style|iframe|object|embed|foreignobject)(?=[\s>\/])[^>]*>[\s\S]*$/i', '', $clean_svg );
            if ( ! is_string( $clean_svg ) ) {
                return '';
            }

            $sanitized = trim( (string) wp_kses( $clean_svg, self::INLINE_SVG_ALLOWED_TAGS ) );
            if ( '' === $sanitized || 1 !== preg_match( '/^<svg(?=[\s>])/i', $sanitized ) ) {
                return '';
            }

            // Reject dangerous URI protocols inside any remaining allowlisted attributes
            // (e.g., xmlns, fill, clip-path) that WordPress wp_kses() does not classify as URLs.
            $sanitized = preg_replace_callback(
                '/\s+[a-z0-9_:-]+\s*=\s*(?:"([^"]*)"|\'([^\']*)\'|([^\s>]+))/i',
                static function ( array $matches ): string {
                    $raw_value = '';
                    if ( isset( $matches[1] ) && '' !== $matches[1] ) {
                        $raw_value = $matches[1];
                    } elseif ( isset( $matches[2] ) && '' !== $matches[2] ) {
                        $raw_value = $matches[2];
                    } elseif ( isset( $matches[3] ) ) {
                        $raw_value = $matches[3];
                    }

                    $normalized = preg_replace_callback(
                        '/&#(?:0*([0-9]+)|x0*([0-9a-f]+));?/i',
                        static function ( array $entity ): string {
                            $codepoint = ! empty( $entity[2] ) ? hexdec( $entity[2] ) : intval( $entity[1] );
                            if ( $codepoint <= 0 || $codepoint > 0x10FFFF ) {
                                return '';
                            }
                            return '&#' . $codepoint . ';';
                        },
                        $raw_value
                    );
                    $decoded    = html_entity_decode( is_string( $normalized ) ? $normalized : $raw_value, ENT_QUOTES | ENT_HTML5, 'UTF-8' );
                    $compact    = strtolower( (string) preg_replace( '/[\s\x00-\x1F\x7F-\x9F]+/', '', $decoded ) );
                    if ( 1 === preg_match( '/(?:^|url\([\'"]?)(?:javascript|vbscript|data):/', $compact ) ) {
                        return '';
                    }
                    return $matches[0];
                },
                $sanitized
            );

            return is_string( $sanitized ) ? trim( $sanitized ) : '';
        }

        /**
         * Checks that the DOCTYPE cannot add content the DOM check does not see.
         *
         * A plain DOCTYPE is fine. An internal subset may only declare
         * internal entities whose text has no markup, like the namespace
         * entities older Adobe Illustrator exports use. Entities with markup,
         * external or parameter entities, and attribute or element
         * declarations are rejected: browsers expand or apply them when the
         * file is opened, but the parsed DOM does not show them on every
         * libxml version.
         *
         * @since 1.2.3
         *
         * @param \DOMDocument $doc The parsed SVG DOM document.
         * @return bool True if the DOCTYPE is absent or safe.
         */
        private function isSafeDoctype( \DOMDocument $doc ): bool {
            if ( null === $doc->doctype ) {
                return true;
            }

            $subset = (string) $doc->doctype->internalSubset;
            if ( '' === trim( $subset ) ) {
                return true;
            }

            // Read the subset one declaration at a time from the start, so a quoted
            // entity value is always consumed whole and text such as "<!--" inside
            // it can never be taken for a comment.
            $declaration = '/\G\s*(?:<!--(?:(?!--).)*-->|<!ENTITY\s+[A-Za-z_][\w.:-]*\s+("[^"]*"|\'[^\']*\')\s*>)/s';
            $offset      = 0;
            $length      = strlen( $subset );
            $entities    = 0;
            while ( $offset < $length && 1 === preg_match( $declaration, $subset, $match, 0, $offset ) ) {
                $offset += strlen( $match[0] );
                if ( isset( $match[1] ) && '' !== $match[1] ) {
                    // Entity text with markup or references is rejected.
                    if ( 1 === preg_match( '/[<&%]/', $match[1] ) ) {
                        return false;
                    }
                    ++$entities;
                }
            }

            // Anything left (SYSTEM/PUBLIC, %, ATTLIST, ELEMENT, unparsed text) is rejected,
            // and every entity libxml loaded must be one of the plain ones read above.
            return '' === trim( substr( $subset, $offset ) )
                && $entities === $doc->doctype->entities->length;
        }

        /**
         * Validates SVG DOM for prohibited elements and attributes.
         *
         * Checks for script/iframe elements and event handler
         * attributes that could be used for XSS attacks.
         *
         * @since 1.0.0
         *
         * @param \DOMDocument $doc The parsed SVG DOM document.
         * @return bool True if the SVG is safe, false if prohibited content found.
         */
        private function validateSvgContent( \DOMDocument $doc ): bool {
            // The file must be an SVG document, not another XML format such as an XSLT stylesheet.
            $root = $doc->documentElement;
            if ( null === $root || 'svg' !== strtolower( (string) ( $root->localName ?? $root->nodeName ) ) ) {
                return false;
            }

            // Elements that are dangerous and should be banned completely.
            $prohibitedElements = [
                'script',
                'iframe',
                'object',
                'embed',
                'foreignobject',
                'html',
                'body',
                'head',
                'use',
                'image',
                'set',
                'animate',
                'animatetransform',
                'animatemotion',
            ];

            // Loop through all elements and check their local names, so a
            // namespace prefix such as <s:script> cannot hide an element.
            // XHTML elements are active content in an SVG file and are never allowed.
            $elements = $doc->getElementsByTagName( '*' );
            foreach ( $elements as $element ) {
                $tagName = strtolower( (string) ( $element->localName ?? $element->nodeName ) );
                if ( 'http://www.w3.org/1999/xhtml' === $element->namespaceURI || in_array( $tagName, $prohibitedElements, true ) ) {
                    return false;
                }

                // SVG elements must be known ones, so a new or browser-specific element cannot slip through.
                $isSvgElement = in_array( (string) $element->namespaceURI, [ '', 'http://www.w3.org/2000/svg' ], true );
                if ( $isSvgElement && ! in_array( $tagName, self::SVG_ALLOWED_ELEMENTS, true ) ) {
                    return false;
                }

                // Check text content of style tags for dynamic styles / import payloads.
                // The text is the one a browser reads: the style element's own
                // text, without the text of child elements, so a word split
                // around a child element ("da<g>x</g>ta:") is still found.
                if ( 'style' === $tagName ) {
                    $styleContent = html_entity_decode( $this->styleOwnText( $element ), ENT_QUOTES | ENT_HTML5, 'UTF-8' );
                    $styleContent = preg_replace( '/[\s\x00-\x1F\x7F-\x9F]+/', '', $styleContent );
                    $styleContent = strtolower( $styleContent );
                    if ( strpos( $styleContent, 'javascript:' ) !== false ||
                         strpos( $styleContent, 'data:' ) !== false ||
                         strpos( $styleContent, 'vbscript:' ) !== false ) {
                        return false;
                    }
                }

                // Check attributes.
                foreach ( $element->attributes as $attribute ) {
                    $name  = strtolower( (string) ( $attribute->localName ?? $attribute->nodeName ) );
                    // Decode HTML entities (e.g. &#106;&#x61;vascript: to javascript:)
                    $value = html_entity_decode( $attribute->nodeValue, ENT_QUOTES | ENT_HTML5, 'UTF-8' );
                    // Strip whitespaces, control characters, newlines, tabs, etc.
                    $value = preg_replace( '/[\s\x00-\x1F\x7F-\x9F]+/', '', $value );
                    $value = strtolower( $value );

                    // Check for any event handler attributes (starts with "on").
                    if ( 0 === strpos( $name, 'on' ) ) {
                        return false;
                    }

                    // Check for dangerous protocols.
                    if ( strpos( $value, 'javascript:' ) !== false ||
                         strpos( $value, 'data:' ) !== false ||
                         strpos( $value, 'vbscript:' ) !== false ) {
                        return false;
                    }
                }
            }

            return true;
        }

        /**
         * Sanitizes SVG content by removing unsafe elements.
         *
         * Strips XML comments and removes event handler attributes
         * (attributes starting with "on") from all elements.
         *
         * @since 1.0.0
         *
         * @param string $content The raw SVG XML content.
         * @return string The sanitized SVG XML content.
         */
        private function sanitizeSvgContent( $content ) {
            $previous_libxml = libxml_use_internal_errors( true );
            $doc = new \DOMDocument();

            // Prevent XXE by disabling external entities via LIBXML_NONET.
            $loadResult = $doc->loadXML( $content, LIBXML_NONET | LIBXML_NOERROR | LIBXML_NOWARNING );

            if ( ! $loadResult ) {
                libxml_clear_errors();
                libxml_use_internal_errors( $previous_libxml );
                return '';
            }

            // Remove comments and processing instructions such as
            // xml-stylesheet, which can apply an XSLT stylesheet when the file is opened.
            $xpath = new \DOMXPath( $doc );
            foreach ( $xpath->query( '//comment() | //processing-instruction()' ) as $node ) {
                // Nodes inside the DOCTYPE are read-only; isSafeDoctype() already checked them.
                if ( $node->parentNode instanceof \DOMDocumentType ) {
                    continue;
                }
                $node->parentNode->removeChild( $node );
            }

            // Remove elements inside <style>. A browser builds the stylesheet
            // from the style element's own text and skips child elements, so
            // they draw nothing, but textContent joins the text inside them
            // and would hide a keyword that is split around one.
            foreach ( $xpath->query( '//*[translate(local-name(), "STYLE", "style") = "style"]/*' ) as $node ) {
                if ( $node->parentNode ) {
                    $node->parentNode->removeChild( $node );
                }
            }

            // Remove unsafe attributes.
            $elements = $doc->getElementsByTagName( '*' );
            foreach ( $elements as $element ) {
                $attributes = [];
                foreach ( $element->attributes as $attribute ) {
                    $attributes[] = $attribute;
                }
                $tagName      = strtolower( (string) ( $element->localName ?? $element->nodeName ) );
                $isSvgElement = in_array( (string) $element->namespaceURI, [ '', 'http://www.w3.org/2000/svg' ], true );
                foreach ( $attributes as $attribute ) {
                    $name = strtolower( (string) ( $attribute->localName ?? $attribute->nodeName ) );
                    if ( 0 === strpos( $name, 'on' ) ) {
                        $element->removeAttributeNode( $attribute );
                        continue;
                    }

                    // SVG elements keep only known attributes. Attributes in another
                    // namespace are editor data and are not looked at here.
                    if ( $isSvgElement && '' === (string) $attribute->namespaceURI && ! $this->isAllowedSvgAttribute( $name ) ) {
                        $element->removeAttributeNode( $attribute );
                        continue;
                    }

                    // xml:base would make a same-file reference such as href="#id"
                    // resolve against another document where it is still supported.
                    if ( 'base' === $name && 'http://www.w3.org/XML/1998/namespace' === $attribute->namespaceURI ) {
                        $element->removeAttributeNode( $attribute );
                        continue;
                    }

                    // Only links may point outside the file; references such as a
                    // gradient or filter href="#id" stay. Other hrefs are dropped,
                    // not rejected, so the rest of the drawing is kept.
                    if ( 'href' === $name && 'a' !== $tagName && 0 !== strpos( trim( (string) $attribute->value ), '#' ) ) {
                        $element->removeAttributeNode( $attribute );
                    }
                }

                // Drop @import rules, which load stylesheets from other sites.
                // A <style> that does not mention @import is left exactly as it was written.
                if ( 'style' === $tagName && false !== strpos( (string) $element->textContent, '@' ) ) {
                    $original = (string) $element->textContent;
                    $css      = $this->removeCssImports( $original );
                    if ( $css !== $original ) {
                        while ( $element->firstChild ) {
                            $element->removeChild( $element->firstChild );
                        }
                        $element->appendChild( $doc->createTextNode( $css ) );
                    }
                }
            }

            libxml_clear_errors();
            libxml_use_internal_errors( $previous_libxml );
            return $doc->saveXML();
        }

        /**
         * Whether an SVG element may keep an attribute without a namespace.
         *
         * @since 1.2.3
         *
         * @param string $name Lowercase attribute name.
         * @return bool
         */
        private function isAllowedSvgAttribute( string $name ): bool {
            static $allowed = null;
            if ( null === $allowed ) {
                $allowed = array_fill_keys( self::SVG_ALLOWED_ATTRIBUTES, true );
            }

            return isset( $allowed[ $name ] ) || 0 === strpos( $name, 'data-' ) || 0 === strpos( $name, 'aria-' );
        }

        /**
         * Removes @import rules from the CSS text of a <style> element.
         *
         * Reads the text the way a CSS parser does. Comments and quoted
         * strings are copied as they are, so the word "@import" in a comment
         * does not start a rule, and a rule ends at the first ";" outside
         * strings, comments and brackets, so a ";" inside a URL does not cut
         * it short and leave half of it behind. The at-keyword is compared
         * with its CSS escapes decoded, and each removed rule leaves a space
         * so the text on both sides cannot join into a new rule.
         *
         * Any "@import" keyword still present afterwards, wherever it is, has
         * its "@" written as the CSS escape "\40 ", so the result never holds
         * one even if a browser reads some part of the text differently. In a
         * quoted value the escape still means "@", so a selector such as
         * [aria-label="@import"] keeps matching; anywhere else an escaped "@"
         * cannot start an at-rule.
         *
         * @since 1.2.3
         *
         * @param string $css CSS text.
         * @return string CSS text without @import rules, or an empty string if it cannot be read.
         */
        private function removeCssImports( string $css ): string {
            $length = strlen( $css );
            $output = '';
            $offset = 0;
            $inRule = false; // Inside an @import rule that is being removed.
            $depth  = 0;     // Open brackets inside that rule.
            $braced = false; // The rule has a { } block, which ends it instead of ";".

            while ( $offset < $length ) {
                $char  = $css[ $offset ];
                $span  = 1;
                $plain = false;

                $url_token = $this->cssUrlTokenLength( $css, $offset );
                if ( $url_token > 0 ) {
                    if ( ! $inRule ) {
                        $output .= substr( $css, $offset, $url_token );
                    }
                    $offset += $url_token;
                    continue;
                }

                if ( '/' === $char && '*' === ( $css[ $offset + 1 ] ?? '' ) ) {
                    $end  = strpos( $css, '*/', $offset + 2 );
                    $span = ( false === $end ? $length : $end + 2 ) - $offset;
                } elseif ( '"' === $char || "'" === $char ) {
                    // A quoted string ends at its closing quote or, when that is missing, at the end of the line.
                    if ( 1 === preg_match( '/\G' . $char . '(?:[^' . $char . '\\\\\n\r\f]|\\\\(?:\r\n|.))*+' . $char . '?/s', $css, $match, 0, $offset ) ) {
                        $span = strlen( $match[0] );
                    }
                } elseif ( '\\' === $char ) {
                    $span = min( 2, $length - $offset );
                } elseif ( ! $inRule && '@' === $char
                    && 1 === preg_match( '/\G' . substr( self::CSS_AT_KEYWORD, 1 ), $css, $match, 0, $offset )
                    && $this->isCssImportKeyword( $match[1] ) ) {
                    $span    = strlen( $match[0] );
                    $inRule  = true;
                    $depth   = 0;
                    $braced  = false;
                    $output .= ' ';
                    $offset += $span;
                    continue;
                } else {
                    $plain = true;
                }

                if ( ! $inRule ) {
                    $output .= substr( $css, $offset, $span );
                } elseif ( $plain ) {
                    if ( 0 === $depth && ';' === $char ) {
                        $inRule = false;
                    } elseif ( 0 === $depth && '}' === $char ) {
                        // The end of the block the rule sits in; keep it.
                        $inRule  = false;
                        $output .= $char;
                    } elseif ( '(' === $char || '[' === $char || '{' === $char ) {
                        $braced = $braced || ( 0 === $depth && '{' === $char );
                        ++$depth;
                    } elseif ( ')' === $char || ']' === $char || '}' === $char ) {
                        $depth = max( 0, $depth - 1 );
                        if ( 0 === $depth && $braced && '}' === $char ) {
                            $inRule = false;
                        }
                    }
                }

                $offset += $span;
            }

            $output = preg_replace_callback(
                self::CSS_AT_KEYWORD,
                function ( array $keyword ): string {
                    return $this->isCssImportKeyword( $keyword[1] ) ? '\\40 ' . substr( $keyword[0], 1 ) : $keyword[0];
                },
                $output
            );

            return is_string( $output ) ? $output : '';
        }

        /**
         * Whether a CSS at-keyword name is "import" once its escapes are decoded.
         *
         * @since 1.2.3
         *
         * @param string $name At-keyword name without the "@", as written.
         * @return bool
         */
        private function isCssImportKeyword( string $name ): bool {
            return 'import' === strtolower( $this->decodeCssEscapes( $name ) );
        }

        /**
         * Length of the CSS url() token at the current offset, if any.
         *
         * Reads the token the way a CSS parser does. A quoted URL ends at
         * its closing quote. An unquoted URL ends at the first unescaped
         * ")", so a quote inside it ("url(a'b)") is data, not the start of
         * a string. Returns 0 when the text at the offset is not a url()
         * function token. The function name may hold CSS escapes, which are
         * decoded before comparing, as with at-keywords.
         *
         * @since 1.2.4
         *
         * @param string $css CSS text.
         * @param int    $offset Byte offset to read from.
         * @return int Token length in bytes, or 0 if there is no url() token.
         */
        private function cssUrlTokenLength( string $css, int $offset ): int {
            // The name must start a function token, not continue a longer one.
            // "<!--" is a token of its own in CSS, so a url() right after it
            // starts fresh even though "-" is a name character elsewhere.
            if ( $offset > 0 ) {
                $prev = $css[ $offset - 1 ];
                $after_cdo = $offset >= 4 && '<!--' === substr( $css, $offset - 4, 4 );
                if ( ( ctype_alnum( $prev ) || '_' === $prev || '-' === $prev || '\\' === $prev || ord( $prev ) >= 128 ) && ! $after_cdo ) {
                    return 0;
                }
            }
            // "url" is three characters, each written as it is or as an escape.
            // Reading exactly three keeps the work at one offset small: a
            // longer name is not "url", and a long run of escapes is not
            // read and decoded again from every escape in it.
            if ( 1 !== preg_match( '/\G((?:[a-zA-Z_-]|\\\\[0-9a-fA-F]{1,6}(?:\r\n|[ \t\n\r\f])?|\\\\[^\n\r\f0-9a-fA-F]){3})\(/', $css, $match, 0, $offset ) ) {
                return 0;
            }
            if ( 'url' !== strtolower( $this->decodeCssEscapes( $match[1] ) ) ) {
                return 0;
            }

            $length = strlen( $css );
            $pos    = $offset + strlen( $match[0] );
            while ( $pos < $length && ( ' ' === $css[ $pos ] || "\t" === $css[ $pos ] || "\n" === $css[ $pos ] || "\r" === $css[ $pos ] || "\f" === $css[ $pos ] ) ) {
                ++$pos;
            }
            if ( $pos >= $length ) {
                return $length - $offset;
            }
            if ( '"' === $css[ $pos ] || "'" === $css[ $pos ] ) {
                $quote = $css[ $pos ];
                ++$pos;
                while ( $pos < $length ) {
                    if ( '\\' === $css[ $pos ] ) {
                        $pos += min( 2, $length - $pos );
                        continue;
                    }
                    if ( $quote === $css[ $pos ] ) {
                        ++$pos;
                        break;
                    }
                    if ( "\n" === $css[ $pos ] || "\r" === $css[ $pos ] || "\f" === $css[ $pos ] ) {
                        break;
                    }
                    ++$pos;
                }
                while ( $pos < $length && ( ' ' === $css[ $pos ] || "\t" === $css[ $pos ] || "\n" === $css[ $pos ] || "\r" === $css[ $pos ] || "\f" === $css[ $pos ] ) ) {
                    ++$pos;
                }
                if ( $pos < $length && ')' === $css[ $pos ] ) {
                    ++$pos;
                }
                return $pos - $offset;
            }

            // Unquoted URL: ends at the first unescaped ")".
            while ( $pos < $length ) {
                if ( '\\' === $css[ $pos ] ) {
                    $pos += min( 2, $length - $pos );
                    continue;
                }
                if ( ')' === $css[ $pos ] ) {
                    ++$pos;
                    break;
                }
                ++$pos;
            }
            return $pos - $offset;
        }

        /**
         * Whether CSS text holds a url() target outside the file.
         *
         * Reads the text the way removeCssImports() does, skipping comments
         * and quoted strings. A same-file fragment ("url(#id)") stays
         * accepted. An empty target loads nothing and stays accepted. CSS
         * escapes in the target are decoded before comparing, so an escaped
         * spelling cannot hide a reference to another file.
         *
         * @since 1.2.4
         *
         * @param string $css CSS text.
         * @return bool True if a url() target points outside the file.
         */
        private function hasExternalCssUrl( string $css ): bool {
            $length = strlen( $css );
            $offset = 0;
            while ( $offset < $length ) {
                $char = $css[ $offset ];
                $url_token = $this->cssUrlTokenLength( $css, $offset );
                if ( $url_token > 0 ) {
                    if ( $this->cssUrlTargetIsExternal( substr( $css, $offset, $url_token ) ) ) {
                        return true;
                    }
                    $offset += $url_token;
                    continue;
                }
                if ( '/' === $char && '*' === ( $css[ $offset + 1 ] ?? '' ) ) {
                    $end    = strpos( $css, '*/', $offset + 2 );
                    $offset = false === $end ? $length : $end + 2;
                    continue;
                }
                if ( '"' === $char || "'" === $char ) {
                    if ( 1 === preg_match( '/\G' . $char . '(?:[^' . $char . '\\\\\n\r\f]|\\\\(?:\r\n|.))*+' . $char . '?/s', $css, $match, 0, $offset ) ) {
                        $offset += strlen( $match[0] );
                        continue;
                    }
                }
                if ( '\\' === $char ) {
                    $offset += min( 2, $length - $offset );
                    continue;
                }
                ++$offset;
            }

            return false;
        }

        /**
         * Whether one url() token points outside the file.
         *
         * @since 1.2.4
         *
         * @param string $token A full url() token, as written.
         * @return bool True if the target is present and is not a same-file fragment.
         */
        private function cssUrlTargetIsExternal( string $token ): bool {
            $open = strpos( $token, '(' );
            if ( false === $open ) {
                return true;
            }
            $inner = trim( substr( $token, $open + 1 ) );
            if ( '' !== $inner && ( '"' === $inner[0] || "'" === $inner[0] ) ) {
                $quote = $inner[0];
                $pos   = 1;
                $len   = strlen( $inner );
                while ( $pos < $len ) {
                    if ( '\\' === $inner[ $pos ] ) {
                        $pos += min( 2, $len - $pos );
                        continue;
                    }
                    if ( $quote === $inner[ $pos ] ) {
                        break;
                    }
                    ++$pos;
                }
                $target = substr( $inner, 1, max( 0, $pos - 1 ) );
            } else {
                $target = $inner;
                if ( '' !== $target && ')' === substr( $target, -1 ) ) {
                    $target = substr( $target, 0, -1 );
                }
                $target = trim( $target );
            }
            $target = $this->decodeCssEscapes( $target );
            $target = trim( $target );

            return '' !== $target && 0 !== strpos( $target, '#' );
        }

        /**
         * Decodes CSS escapes in a name or URL target.
         *
         * @since 1.2.4
         *
         * @param string $value Text as written.
         * @return string Text with escapes decoded.
         */
        private function decodeCssEscapes( string $value ): string {
            $decoded = preg_replace_callback(
                '/\\\\(?:([0-9a-fA-F]{1,6})(?:\r\n|[ \t\n\r\f])?|(.))/s',
                static function ( array $escape ): string {
                    if ( '' === $escape[1] ) {
                        return $escape[2];
                    }
                    $codepoint = hexdec( $escape[1] );
                    return $codepoint > 0 && $codepoint < 128 ? chr( (int) $codepoint ) : '?';
                },
                $value
            );

            return is_string( $decoded ) ? $decoded : $value;
        }

    }
}

