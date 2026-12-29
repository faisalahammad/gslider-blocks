<?php
/**
 * Title: Before/After Comparison
 * Slug: gslider-blocks/before-after-comparison
 * Categories: gslider-blocks, gallery
 * Keywords: before, after, comparison, image, renovation
 * Description: One picture before and after, with a divider to drag between the two.
 *
 * The look is that of the preset Slider, layout Classic.
 *
 * @package GSlider_Blocks
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$gslider_patterns_base_url = defined( 'GSLIDER_PLUGIN_URL' )
	? trailingslashit( GSLIDER_PLUGIN_URL )
	: ( function_exists( 'plugins_url' ) ? trailingslashit( plugins_url( '/', dirname( __DIR__ ) . '/gslider-blocks.php' ) ) : '' );

$gslider_house_before = $gslider_patterns_base_url . 'assets/images/patterns/before-after-1-before.svg';
$gslider_house_after  = $gslider_patterns_base_url . 'assets/images/patterns/before-after-1-after.svg';
?>
<!-- wp:gslider-blocks/before-after {"blockId":"gslider-before-after-c1f4a7d2","aspectRatio":{"Desktop":"16/9","Tablet":"16/9","Mobile":"4/3"},"frameBorderRadiusDesktop":{"top":"16","right":"16","bottom":"16","left":"16"},"frameBorderRadiusDesktopCssStyle":"16px 16px 16px 16px","frameBorderRadiusTablet":{"top":"16","right":"16","bottom":"16","left":"16"},"frameBorderRadiusTabletCssStyle":"16px 16px 16px 16px","frameBorderRadiusMobile":{"top":"16","right":"16","bottom":"16","left":"16"},"frameBorderRadiusMobileCssStyle":"16px 16px 16px 16px","handleSize":{"Desktop":"44","Tablet":"44","Mobile":"44"},"dividerWidth":{"Desktop":"2","Tablet":"2","Mobile":"2"},"hintOnView":true,"labelColor":"#ffffff","labelBackgroundColor":"#0e1216b3","labelFontSize":{"Desktop":"13","Tablet":"13","Mobile":"13"},"labelFontWeight":"600","items":[{"id":"pattern1","beforeUrl":"<?php echo esc_url_raw( $gslider_house_before ); ?>","beforeAlt":"House with cracked gray walls and a broken roof","afterUrl":"<?php echo esc_url_raw( $gslider_house_after ); ?>","afterAlt":"The same house with cream walls, a red roof and flowers"}],"align":"wide"} /-->
