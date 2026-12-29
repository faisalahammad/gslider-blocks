<?php
/**
 * Before/After Block - Server-Side Render Bootstrap.
 *
 * Delegates the markup to the PSR-4
 * `GSlider\Blocks\BeforeAfter\BeforeAfterRenderer` service.
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Block default content.
 * @var WP_Block $block      Block instance.
 *
 * @package GSlider\Blocks
 * @since   1.2.6
 */

use GSlider\Blocks\BeforeAfter\BeforeAfterRenderer;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

echo BeforeAfterRenderer::render(
    isset( $attributes ) && is_array( $attributes ) ? $attributes : array(),
    isset( $content ) && is_string( $content ) ? $content : '',
    isset( $block ) ? $block : null
);
