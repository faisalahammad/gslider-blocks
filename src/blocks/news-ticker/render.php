<?php
/**
 * News Ticker Block - Server-Side Render Bootstrap.
 *
 * Delegates the query and the markup to the PSR-4
 * `GSlider\Blocks\NewsTicker\NewsTickerRenderer` service.
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Block default content.
 * @var WP_Block $block      Block instance.
 *
 * @package GSlider\Blocks
 * @since   1.2.3
 */

use GSlider\Blocks\NewsTicker\NewsTickerRenderer;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

echo NewsTickerRenderer::render(
    isset( $attributes ) && is_array( $attributes ) ? $attributes : array(),
    isset( $content ) && is_string( $content ) ? $content : '',
    isset( $block ) ? $block : null
);
