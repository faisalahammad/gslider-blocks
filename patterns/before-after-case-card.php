<?php
/**
 * Title: Before/After Case Card
 * Slug: gslider-blocks/before-after-case-card
 * Categories: gslider-blocks, gallery
 * Keywords: before, after, case, project, card
 * Description: One project as a card: the pictures before and after, a title, a line of text, two facts and a button.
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

$gslider_kitchen_before = $gslider_patterns_base_url . 'assets/images/patterns/before-after-2-before.svg';
$gslider_kitchen_after  = $gslider_patterns_base_url . 'assets/images/patterns/before-after-2-after.svg';
?>
<!-- wp:gslider-blocks/before-after {"blockId":"gslider-before-after-d2a5b8e3","contentLayout":"card","aspectRatio":{"Desktop":"16/9","Tablet":"16/9","Mobile":"4/3"},"frameBorderRadiusDesktop":{"top":"16","right":"16","bottom":"16","left":"16"},"frameBorderRadiusDesktopCssStyle":"16px 16px 16px 16px","frameBorderRadiusTablet":{"top":"16","right":"16","bottom":"16","left":"16"},"frameBorderRadiusTabletCssStyle":"16px 16px 16px 16px","frameBorderRadiusMobile":{"top":"16","right":"16","bottom":"16","left":"16"},"frameBorderRadiusMobileCssStyle":"16px 16px 16px 16px","handleSize":{"Desktop":"44","Tablet":"44","Mobile":"44"},"dividerWidth":{"Desktop":"2","Tablet":"2","Mobile":"2"},"hintOnView":true,"labelColor":"#ffffff","labelBackgroundColor":"#0e1216b3","labelFontSize":{"Desktop":"13","Tablet":"13","Mobile":"13"},"labelFontWeight":"600","items":[{"id":"pattern1","beforeUrl":"<?php echo esc_url_raw( $gslider_kitchen_before ); ?>","beforeAlt":"Kitchen with brown cupboards, a loose door and cracked tiles","afterUrl":"<?php echo esc_url_raw( $gslider_kitchen_after ); ?>","afterAlt":"The same kitchen with green cupboards, white tiles and an oak worktop","title":"A brighter kitchen","textHtml":"New fronts, white tiles and an oak worktop, in the same room.","details":[{"label":"Time","value":"3 weeks"},{"label":"Size","value":"14 m²"}],"buttonText":"See the project","buttonUrl":"#"}],"align":"wide"} /-->
