<?php
/**
 * Title: Before/After Case Carousel
 * Slug: gslider-blocks/before-after-case-carousel
 * Categories: gslider-blocks, gallery
 * Keywords: before, after, carousel, portfolio, projects
 * Description: Four projects in a carousel, each with its pictures before and after and a title.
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

$gslider_house_before    = $gslider_patterns_base_url . 'assets/images/patterns/before-after-1-before.svg';
$gslider_house_after     = $gslider_patterns_base_url . 'assets/images/patterns/before-after-1-after.svg';
$gslider_kitchen_before  = $gslider_patterns_base_url . 'assets/images/patterns/before-after-2-before.svg';
$gslider_kitchen_after   = $gslider_patterns_base_url . 'assets/images/patterns/before-after-2-after.svg';
$gslider_garden_before   = $gslider_patterns_base_url . 'assets/images/patterns/before-after-3-before.svg';
$gslider_garden_after    = $gslider_patterns_base_url . 'assets/images/patterns/before-after-3-after.svg';
$gslider_bathroom_before = $gslider_patterns_base_url . 'assets/images/patterns/before-after-4-before.svg';
$gslider_bathroom_after  = $gslider_patterns_base_url . 'assets/images/patterns/before-after-4-after.svg';
?>
<!-- wp:gslider-blocks/before-after {"blockId":"gslider-before-after-e3b6c9f4","collectionLayout":"carousel","aspectRatio":{"Desktop":"16/9","Tablet":"16/9","Mobile":"4/3"},"frameBorderRadiusDesktop":{"top":"16","right":"16","bottom":"16","left":"16"},"frameBorderRadiusDesktopCssStyle":"16px 16px 16px 16px","frameBorderRadiusTablet":{"top":"16","right":"16","bottom":"16","left":"16"},"frameBorderRadiusTabletCssStyle":"16px 16px 16px 16px","frameBorderRadiusMobile":{"top":"16","right":"16","bottom":"16","left":"16"},"frameBorderRadiusMobileCssStyle":"16px 16px 16px 16px","handleSize":{"Desktop":"44","Tablet":"44","Mobile":"44"},"dividerWidth":{"Desktop":"2","Tablet":"2","Mobile":"2"},"hintOnView":true,"labelColor":"#ffffff","labelBackgroundColor":"#0e1216b3","labelFontSize":{"Desktop":"13","Tablet":"13","Mobile":"13"},"labelFontWeight":"600","items":[{"id":"pattern1","beforeUrl":"<?php echo esc_url_raw( $gslider_house_before ); ?>","beforeAlt":"House with cracked gray walls and a broken roof","afterUrl":"<?php echo esc_url_raw( $gslider_house_after ); ?>","afterAlt":"The same house with cream walls, a red roof and flowers","title":"House front"},{"id":"pattern2","beforeUrl":"<?php echo esc_url_raw( $gslider_kitchen_before ); ?>","beforeAlt":"Kitchen with brown cupboards, a loose door and cracked tiles","afterUrl":"<?php echo esc_url_raw( $gslider_kitchen_after ); ?>","afterAlt":"The same kitchen with green cupboards, white tiles and an oak worktop","title":"Kitchen"},{"id":"pattern3","beforeUrl":"<?php echo esc_url_raw( $gslider_garden_before ); ?>","beforeAlt":"Dry garden with a broken fence and a bare tree","afterUrl":"<?php echo esc_url_raw( $gslider_garden_after ); ?>","afterAlt":"The same garden with a lawn, a bench and a tree full of apples","title":"Garden"},{"id":"pattern4","beforeUrl":"<?php echo esc_url_raw( $gslider_bathroom_before ); ?>","beforeAlt":"Bathroom with a rusty tub, a cracked mirror and old pink tiles","afterUrl":"<?php echo esc_url_raw( $gslider_bathroom_after ); ?>","afterAlt":"The same bathroom with a white tub, a round mirror and blue tiles","title":"Bathroom"}],"align":"wide"} /-->
