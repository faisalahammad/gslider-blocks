<?php
/**
 * Title: WooCommerce Related Products Carousel
 * Slug: gslider-blocks/woocommerce-related-products-carousel
 * Categories: gslider-blocks, featured
 * Keywords: woocommerce, products, related, single product, carousel
 * Description: Products related to the product of the page, for the single product template. Without a product it shows best sellers. Shows only while WooCommerce is active.
 * Requires Plugins: woocommerce
 * Template Types: single-product
 *
 * @package GSlider_Blocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
?>
<!-- wp:gslider-blocks/product-carousel {"productSource":"related","relatedFallback":"best_selling","presetStyle":"classic-card","productsPerPage":{"Desktop":8,"Tablet":8,"Mobile":8},"align":"wide"} /-->
