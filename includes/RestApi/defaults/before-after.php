<?php
/**
 * Default attribute values for the gslider-blocks/before-after block.
 *
 * GENERATED FILE. DO NOT EDIT BY HAND. Edit src/blocks/before-after/attributes.ts,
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
 * packages/mcp-server/src/core/schemas/before-after.json, which is extracted from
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
	'items' => [],
	'compareType' => 'wipe',
	'switchMode' => 'buttons',
	'diagonalAngle' => [
		'Desktop' => 15,
		'Tablet' => 15,
		'Mobile' => 15,
	],
	'curveShape' => 'wave',
	'swapSides' => false,
	'orientation' => [
		'Desktop' => 'horizontal',
		'Tablet' => '',
		'Mobile' => '',
	],
	'startPosition' => [
		'Desktop' => 50,
		'Tablet' => '',
		'Mobile' => '',
	],
	'moveOn' => 'drag',
	'hoverReturn' => false,
	'sideGap' => [
		'Desktop' => 16,
		'Tablet' => 12,
		'Mobile' => 8,
	],
	'sideStack' => true,
	'spotlightSize' => [
		'Desktop' => 220,
		'Tablet' => 180,
		'Mobile' => 140,
	],
	'filterEffect' => 'grayscale',
	'filterAmount' => [
		'Desktop' => 100,
		'Tablet' => 100,
		'Mobile' => 100,
	],
	'showExpandButton' => false,
	'showLabels' => true,
	'beforeLabel' => '',
	'middleLabel' => '',
	'afterLabel' => '',
	'labelVisibility' => 'always',
	'labelPosition' => 'end',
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
	'labelFontWeight' => '',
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
	'handleShape' => 'circle',
	'handleIcon' => '',
	'handleIconHtml' => '',
	'handleSize' => [
		'Desktop' => '',
		'Tablet' => '',
		'Mobile' => '',
	],
	'handleColor' => '',
	'handleBackgroundColor' => '',
	'handleBorderColor' => '',
	'showDivider' => true,
	'dividerWidth' => [
		'Desktop' => '',
		'Tablet' => '',
		'Mobile' => '',
	],
	'dividerColor' => '',
	'imageSize' => 'full',
	'aspectRatio' => [
		'Desktop' => '',
		'Tablet' => '',
		'Mobile' => '',
	],
	'imageFit' => 'cover',
	'frameMaxWidth' => [
		'Desktop' => '',
		'Tablet' => '',
		'Mobile' => '',
	],
	'frameMaxWidthUnits' => [
		'Desktop' => 'px',
		'Tablet' => 'px',
		'Mobile' => 'px',
	],
	'frameBorderRadiusUnits' => [
		'Desktop' => 'px',
		'Tablet' => 'px',
		'Mobile' => 'px',
	],
	'frameBorderRadiusDesktop' => [
		'top' => '',
		'right' => '',
		'bottom' => '',
		'left' => '',
	],
	'frameBorderRadiusDesktopCssStyle' => '',
	'frameBorderRadiusTablet' => [
		'top' => '',
		'right' => '',
		'bottom' => '',
		'left' => '',
	],
	'frameBorderRadiusTabletCssStyle' => '',
	'frameBorderRadiusMobile' => [
		'top' => '',
		'right' => '',
		'bottom' => '',
		'left' => '',
	],
	'frameBorderRadiusMobileCssStyle' => '',
	'frameBorderRadiusLink' => true,
	'frameBorder' => 'none',
	'frameBorderColor' => '',
	'frameBorderUnits' => [
		'Desktop' => 'px',
		'Tablet' => 'px',
		'Mobile' => 'px',
	],
	'frameBorderDesktop' => [
		'top' => '',
		'right' => '',
		'bottom' => '',
		'left' => '',
	],
	'frameBorderDesktopCssStyle' => '',
	'frameBorderTablet' => [
		'top' => '',
		'right' => '',
		'bottom' => '',
		'left' => '',
	],
	'frameBorderTabletCssStyle' => '',
	'frameBorderMobile' => [
		'top' => '',
		'right' => '',
		'bottom' => '',
		'left' => '',
	],
	'frameBorderMobileCssStyle' => '',
	'frameBorderLink' => true,
	'frameBoxShadowValues' => [],
	'frameBoxShadowCssValue' => '',
	'captionColor' => '',
	'creditColor' => '',
	'captionAlign' => [
		'Desktop' => '',
		'Tablet' => '',
		'Mobile' => '',
	],
	'captionFontFamily' => '',
	'captionFontSize' => [
		'Desktop' => '',
		'Tablet' => '',
		'Mobile' => '',
	],
	'captionFontSizeUnits' => [
		'Desktop' => 'px',
		'Tablet' => 'px',
		'Mobile' => 'px',
	],
	'captionFontWeight' => '',
	'captionFontStyle' => '',
	'captionTextTransform' => '',
	'captionTextDecoration' => '',
	'captionLineHeight' => [
		'Desktop' => '',
		'Tablet' => '',
		'Mobile' => '',
	],
	'captionLineHeightUnits' => [
		'Desktop' => 'px',
		'Tablet' => 'px',
		'Mobile' => 'px',
	],
	'captionLetterSpacing' => [
		'Desktop' => '',
		'Tablet' => '',
		'Mobile' => '',
	],
	'captionLetterSpacingUnits' => [
		'Desktop' => 'px',
		'Tablet' => 'px',
		'Mobile' => 'px',
	],
	'captionWordSpacing' => [
		'Desktop' => '',
		'Tablet' => '',
		'Mobile' => '',
	],
	'captionWordSpacingUnits' => [
		'Desktop' => 'px',
		'Tablet' => 'px',
		'Mobile' => 'px',
	],
	'hintOnView' => false,
	'moveWithScroll' => false,
	'autoSweep' => false,
	'autoSweepFrom' => 0,
	'autoSweepTo' => 100,
	'autoSweepSpeed' => [
		'Desktop' => 4,
		'Tablet' => 4,
		'Mobile' => 4,
	],
	'showPauseButton' => true,
	'watermarkType' => 'none',
	'watermarkText' => '',
	'watermarkImageId' => 0,
	'watermarkImageUrl' => '',
	'watermarkPosition' => 'bottom-end',
	'watermarkOffset' => [
		'Desktop' => '',
		'Tablet' => '',
		'Mobile' => '',
	],
	'watermarkImageWidth' => [
		'Desktop' => '',
		'Tablet' => '',
		'Mobile' => '',
	],
	'watermarkTextSize' => [
		'Desktop' => '',
		'Tablet' => '',
		'Mobile' => '',
	],
	'watermarkOpacity' => [
		'Desktop' => '',
		'Tablet' => '',
		'Mobile' => '',
	],
	'watermarkColor' => '',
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
];
