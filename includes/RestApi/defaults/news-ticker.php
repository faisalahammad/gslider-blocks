<?php
/**
 * Default attribute values for the gslider-blocks/news-ticker block.
 *
 * GENERATED FILE. DO NOT EDIT BY HAND. Edit src/blocks/news-ticker/attributes.ts,
 * then run `npm run mcp:build` and `npm run defaults:generate`
 * (`npm run build` runs the second one too).
 *
 * Why it exists: Gutenberg leaves an attribute out of the block comment while
 * it equals its default, and this block's block.json declares no attributes,
 * so PHP cannot know those values. BlockParser::attribute_defaults() loads this
 * file, and BlockParser::normalize_block() fills every omitted attribute from
 * it, so the REST `attrs` and `slides` match what the editor renders.
 *
 * How it is made: scripts/generate-block-defaults.js reads
 * packages/mcp-server/src/core/schemas/news-ticker.json, which is extracted from
 * attributes.ts, and writes each attribute's `default`. Attributes without a
 * default are left out. tests/phpunit/RestApi/BlockParserTest.php fails if this file and the
 * schema disagree.
 *
 * @package GSlider\RestApi
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

return [
	'blockId' => '',
	'deviceType' => 'Desktop',
	'blockStyle' => '',
	'preview' => false,
	'showLabel' => true,
	'labelText' => '',
	'labelColor' => '',
	'labelBackgroundColor' => '',
	'labelFontFamily' => '',
	'labelFontSize' => [
		'Desktop' => '',
		'Tablet' => '',
		'Mobile' => '',
	],
	'labelFontSizeUnits' => [
		'Desktop' => 'px',
		'Tablet' => 'px',
		'Mobile' => 'px',
	],
	'labelFontWeight' => '700',
	'labelFontStyle' => '',
	'labelTextTransform' => '',
	'labelTextDecoration' => '',
	'labelLineHeight' => [
		'Desktop' => '',
		'Tablet' => '',
		'Mobile' => '',
	],
	'labelLineHeightUnits' => [
		'Desktop' => 'px',
		'Tablet' => 'px',
		'Mobile' => 'px',
	],
	'labelLetterSpacing' => [
		'Desktop' => '',
		'Tablet' => '',
		'Mobile' => '',
	],
	'labelLetterSpacingUnits' => [
		'Desktop' => 'px',
		'Tablet' => 'px',
		'Mobile' => 'px',
	],
	'labelWordSpacing' => [
		'Desktop' => '',
		'Tablet' => '',
		'Mobile' => '',
	],
	'labelWordSpacingUnits' => [
		'Desktop' => 'px',
		'Tablet' => 'px',
		'Mobile' => 'px',
	],
	'labelPaddingUnits' => [
		'Desktop' => 'px',
		'Tablet' => 'px',
		'Mobile' => 'px',
	],
	'labelPaddingDesktop' => [
		'top' => '',
		'right' => '',
		'bottom' => '',
		'left' => '',
	],
	'labelPaddingDesktopCssStyle' => '',
	'labelPaddingTablet' => [
		'top' => '',
		'right' => '',
		'bottom' => '',
		'left' => '',
	],
	'labelPaddingTabletCssStyle' => '',
	'labelPaddingMobile' => [
		'top' => '',
		'right' => '',
		'bottom' => '',
		'left' => '',
	],
	'labelPaddingMobileCssStyle' => '',
	'labelPaddingLink' => true,
	'headlineFontFamily' => '',
	'headlineFontSize' => [
		'Desktop' => '',
		'Tablet' => '',
		'Mobile' => '',
	],
	'headlineFontSizeUnits' => [
		'Desktop' => 'px',
		'Tablet' => 'px',
		'Mobile' => 'px',
	],
	'headlineFontWeight' => '',
	'headlineFontStyle' => '',
	'headlineTextTransform' => '',
	'headlineTextDecoration' => '',
	'headlineLineHeight' => [
		'Desktop' => '',
		'Tablet' => '',
		'Mobile' => '',
	],
	'headlineLineHeightUnits' => [
		'Desktop' => 'px',
		'Tablet' => 'px',
		'Mobile' => 'px',
	],
	'headlineLetterSpacing' => [
		'Desktop' => '',
		'Tablet' => '',
		'Mobile' => '',
	],
	'headlineLetterSpacingUnits' => [
		'Desktop' => 'px',
		'Tablet' => 'px',
		'Mobile' => 'px',
	],
	'headlineWordSpacing' => [
		'Desktop' => '',
		'Tablet' => '',
		'Mobile' => '',
	],
	'headlineWordSpacingUnits' => [
		'Desktop' => 'px',
		'Tablet' => 'px',
		'Mobile' => 'px',
	],
	'headlineColorSwitcher' => 'normal',
	'headlineColor' => '',
	'headlineColorHover' => '',
	'showDate' => true,
	'dateFontFamily' => '',
	'dateFontSize' => [
		'Desktop' => '',
		'Tablet' => '',
		'Mobile' => '',
	],
	'dateFontSizeUnits' => [
		'Desktop' => 'px',
		'Tablet' => 'px',
		'Mobile' => 'px',
	],
	'dateFontWeight' => '',
	'dateFontStyle' => '',
	'dateTextTransform' => '',
	'dateTextDecoration' => '',
	'dateLineHeight' => [
		'Desktop' => '',
		'Tablet' => '',
		'Mobile' => '',
	],
	'dateLineHeightUnits' => [
		'Desktop' => 'px',
		'Tablet' => 'px',
		'Mobile' => 'px',
	],
	'dateLetterSpacing' => [
		'Desktop' => '',
		'Tablet' => '',
		'Mobile' => '',
	],
	'dateLetterSpacingUnits' => [
		'Desktop' => 'px',
		'Tablet' => 'px',
		'Mobile' => 'px',
	],
	'dateWordSpacing' => [
		'Desktop' => '',
		'Tablet' => '',
		'Mobile' => '',
	],
	'dateWordSpacingUnits' => [
		'Desktop' => 'px',
		'Tablet' => 'px',
		'Mobile' => 'px',
	],
	'dateColorSwitcher' => 'normal',
	'dateColor' => '',
	'dateColorHover' => '',
	'tickerStyle' => 'step',
	'tickerEffect' => 'slide',
	'marqueeSpeed' => [
		'Desktop' => 60,
		'Tablet' => 60,
		'Mobile' => 60,
	],
	'typeSpeed' => [
		'Desktop' => 50,
		'Tablet' => 50,
		'Mobile' => 50,
	],
	'autoplay' => true,
	'autoplayDelay' => [
		'Desktop' => 4000,
		'Tablet' => 4000,
		'Mobile' => 4000,
	],
	'speed' => [
		'Desktop' => 600,
		'Tablet' => 600,
		'Mobile' => 600,
	],
	'pauseOnHover' => true,
	'showPlayPause' => true,
	'showNavigation' => true,
	'allowTouchMove' => true,
	'controlsColorSwitcher' => 'normal',
	'controlsColor' => '',
	'controlsColorHover' => '',
	'useRelatedPostsQuery' => false,
	'relatedPostsTaxonomy' => 'category',
	'globalMarginUnits' => [
		'Desktop' => 'px',
		'Tablet' => 'px',
		'Mobile' => 'px',
	],
	'globalMarginDesktop' => [
		'top' => '',
		'bottom' => '',
		'left' => '',
		'right' => '',
	],
	'globalMarginDesktopCssStyle' => '',
	'globalMarginTablet' => [
		'top' => '',
		'bottom' => '',
		'left' => '',
		'right' => '',
	],
	'globalMarginTabletCssStyle' => '',
	'globalMarginMobile' => [
		'top' => '',
		'bottom' => '',
		'left' => '',
		'right' => '',
	],
	'globalMarginMobileCssStyle' => '',
	'globalMarginLink' => true,
	'globalPaddingUnits' => [
		'Desktop' => 'px',
		'Tablet' => 'px',
		'Mobile' => 'px',
	],
	'globalPaddingDesktop' => [
		'top' => '',
		'bottom' => '',
		'left' => '',
		'right' => '',
	],
	'globalPaddingDesktopCssStyle' => '',
	'globalPaddingTablet' => [
		'top' => '',
		'bottom' => '',
		'left' => '',
		'right' => '',
	],
	'globalPaddingTabletCssStyle' => '',
	'globalPaddingMobile' => [
		'top' => '',
		'bottom' => '',
		'left' => '',
		'right' => '',
	],
	'globalPaddingMobileCssStyle' => '',
	'globalPaddingLink' => true,
	'globalZIndex' => [
		'Desktop' => '',
		'Tablet' => '',
		'Mobile' => '',
	],
	'globalID' => '',
	'globalClass' => '',
	'globalNormalBackgroundType' => 'classic',
	'globalNormalClassicColor' => '',
	'globalNormalGradientColor' => '',
	'globalNormalCustomGradientSwitcher' => false,
	'globalNormalCustomGradientInputValue' => '',
	'globalNormalBackgroundImageUrl' => [
		'Desktop' => '',
		'Tablet' => '',
		'Mobile' => '',
	],
	'globalNormalBackgroundImagePosition' => [
		'Desktop' => [
			'x' => 0.5,
			'y' => 0.5,
		],
		'Tablet' => [
			'x' => 0.5,
			'y' => 0.5,
		],
		'Mobile' => [
			'x' => 0.5,
			'y' => 0.5,
		],
	],
	'globalNormalBackgroundImageAttachment' => [
		'Desktop' => 'scroll',
		'Tablet' => 'scroll',
		'Mobile' => 'scroll',
	],
	'globalNormalBackgroundImageRepeat' => [
		'Desktop' => 'no-repeat',
		'Tablet' => 'no-repeat',
		'Mobile' => 'no-repeat',
	],
	'globalNormalBackgroundImageSize' => [
		'Desktop' => 'cover',
		'Tablet' => 'cover',
		'Mobile' => 'cover',
	],
	'globalHoverBackgroundType' => 'classic',
	'globalHoverClassicColor' => '',
	'globalHoverGradientColor' => '',
	'globalHoverCustomGradientSwitcher' => false,
	'globalHoverCustomGradientInputValue' => '',
	'globalHoverBackgroundImageUrl' => [
		'Desktop' => '',
		'Tablet' => '',
		'Mobile' => '',
	],
	'globalHoverBackgroundImagePosition' => [
		'Desktop' => [
			'x' => 0.5,
			'y' => 0.5,
		],
		'Tablet' => [
			'x' => 0.5,
			'y' => 0.5,
		],
		'Mobile' => [
			'x' => 0.5,
			'y' => 0.5,
		],
	],
	'globalHoverBackgroundImageAttachment' => [
		'Desktop' => 'scroll',
		'Tablet' => 'scroll',
		'Mobile' => 'scroll',
	],
	'globalHoverBackgroundImageRepeat' => [
		'Desktop' => 'no-repeat',
		'Tablet' => 'no-repeat',
		'Mobile' => 'no-repeat',
	],
	'globalHoverBackgroundImageSize' => [
		'Desktop' => 'cover',
		'Tablet' => 'cover',
		'Mobile' => 'cover',
	],
	'globalBorder' => 'none',
	'globalBorderColorSwitcher' => 'normal',
	'globalBorderUnits' => [
		'Desktop' => 'px',
		'Tablet' => 'px',
		'Mobile' => 'px',
	],
	'globalBorderDesktop' => [
		'top' => '',
		'bottom' => '',
		'left' => '',
		'right' => '',
	],
	'globalBorderDesktopCssStyle' => '',
	'globalBorderTablet' => [
		'top' => '',
		'bottom' => '',
		'left' => '',
		'right' => '',
	],
	'globalBorderTabletCssStyle' => '',
	'globalBorderMobile' => [
		'top' => '',
		'bottom' => '',
		'left' => '',
		'right' => '',
	],
	'globalBorderMobileCssStyle' => '',
	'globalBorderLink' => true,
	'globalBorderRadiusUnits' => [
		'Desktop' => 'px',
		'Tablet' => 'px',
		'Mobile' => 'px',
	],
	'globalBorderRadiusDesktop' => [
		'top' => '',
		'bottom' => '',
		'left' => '',
		'right' => '',
	],
	'globalBorderRadiusDesktopCssStyle' => '',
	'globalBorderRadiusTablet' => [
		'top' => '',
		'bottom' => '',
		'left' => '',
		'right' => '',
	],
	'globalBorderRadiusTabletCssStyle' => '',
	'globalBorderRadiusMobile' => [
		'top' => '',
		'bottom' => '',
		'left' => '',
		'right' => '',
	],
	'globalBorderRadiusMobileCssStyle' => '',
	'globalBorderRadiusLink' => true,
	'globalBoxShadowValuesSwitcher' => 'normal',
	'globalBoxShadowValues' => [],
	'globalBoxShadowCssValue' => '',
	'globalBoxShadowHoverValues' => [],
	'globalBoxShadowHoverCssValue' => '',
	'globalCustomCSS' => '',
	'postType' => 'post',
	'postsPerPage' => [
		'Desktop' => 6,
		'Tablet' => 6,
		'Mobile' => 6,
	],
	'categories' => [],
	'categoryFilterType' => 'include',
	'tags' => [],
	'tagFilterType' => 'include',
	'authors' => [],
	'authorFilterType' => 'include',
	'excludePosts' => '',
	'includePosts' => '',
	'offset' => [
		'Desktop' => 0,
		'Tablet' => 0,
		'Mobile' => 0,
	],
	'orderBy' => 'date',
	'order' => 'desc',
	'searchQuery' => '',
	'stickyPosts' => 'include',
	'taxonomyQuery' => [],
	'taxonomyFilterTypes' => [],
	'metaKey' => '',
	'metaValue' => '',
	'metaCompare' => '=',
	'dateRange' => 'any',
	'excludeCurrentPost' => false,
];
