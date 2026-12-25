<?php
/**
 * Renders one dynamic GSlider block from a JSON file of attributes.
 *
 * Usage (from the WordPress root):
 *   wp eval-file <plugin>/scripts/audit/lib/render.php <block-slug> <in.json> <out.html>
 *
 * The block queries the site as it would on a page, so this reads the database.
 * It writes nothing but <out.html>.
 *
 * @package GSlider
 */

if ( ! defined( 'WP_CLI' ) || ! WP_CLI ) {
	exit;
}

if ( count( $args ) < 3 ) {
	WP_CLI::error( 'Usage: wp eval-file render.php <block-slug> <in.json> <out.html>' );
}

list( $gslider_audit_slug, $gslider_audit_in, $gslider_audit_out ) = $args;

$gslider_audit_data = json_decode( (string) file_get_contents( $gslider_audit_in ), true );
if ( ! is_array( $gslider_audit_data ) || ! isset( $gslider_audit_data['attrs'] ) || ! is_array( $gslider_audit_data['attrs'] ) ) {
	WP_CLI::error( 'No "attrs" object in ' . $gslider_audit_in );
}

$gslider_audit_name = 'gslider-blocks/' . sanitize_key( $gslider_audit_slug );
$gslider_audit_type = WP_Block_Type_Registry::get_instance()->get_registered( $gslider_audit_name );
if ( ! $gslider_audit_type || ! $gslider_audit_type->is_dynamic() ) {
	WP_CLI::error( $gslider_audit_name . ' is not a registered dynamic block. Static blocks are saved by the editor and cannot be rendered here.' );
}

$gslider_audit_html = render_block(
	array(
		'blockName'    => $gslider_audit_name,
		'attrs'        => $gslider_audit_data['attrs'],
		'innerBlocks'  => array(),
		'innerHTML'    => '',
		'innerContent' => array(),
	)
);

// phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_file_put_contents -- CLI developer tool writing a scratch file.
file_put_contents( $gslider_audit_out, $gslider_audit_html );
WP_CLI::log( strlen( $gslider_audit_html ) . ' bytes of markup' );
