/* eslint-disable no-unused-vars, jsdoc/require-param, react-hooks/exhaustive-deps, import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { useState, useEffect, memo, useCallback } from '@wordpress/element';
import { PanelBody, ToggleControl, BaseControl } from '@wordpress/components';

/**
 * Internal Dependencies
 */
import {
	ARROW_ICON_ALIGN,
	VERTICAL_ALIGN,
	NORMAL_HOVER,
	BORDER_STYLES,
	CAROUSEL_EFFECT_OPTIONS,
	PAGINATION_TYPE,
	NORMAL_ACTIVE,
	NAVIGATION_ARROW_POSITION_TYPE,
	PAGINATION_POSITION_TYPE,
	NAVIGATION_ARROW_POSITION,
	NAVIGATION_ARROW_DIRECTION,
} from '@Constants';

import './editor.scss';
import SwitcherControl from '@Components/switcher-control';
import ResponsiveSpacingControl from '@Components/responsive-spacing-control';
import ColorControl from '@Components/color-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';
import BoxShadowSettingsControl from '@Components/box-shadow-control';
import BackgroundControl from '@Components/background-control';
import ImageControl from '@Components/image-control';
import InspectorControl from '@Components/inspector-controls';
import LoadGoogleFont from '@Utils/loadGoogleFont';
import ResponsiveAlignmentControl from '@Components/responsive-alignment-control';
import { useDeviceType } from '@Utils/displayType';
import InputControls from '@Components/input-control';
import SelectControls from '@Components/select-controls';
import IconPicker from '@Components/icon-picker';
import ResponsiveToggleControl from '@Components/responsive-toggle-control';

const Inspector = ( { attributes, setAttributes, clientId } ) => {
	const {
		blockId,
		deviceType,
		blockStyle,
		carouselPerColumn,
		carouselPerColumnGap,
		layoutRows,
		rowGap,
		speed,
		autoplay,
		autoplayDelay,
		infiniteLoop,
		allowTouchMove,
		pauseOnHover,
		stopOnLastSlide,
		reverseDirection,
		enableLazyLoad,
		verticalAlign,
		carouselEffect,
		mousewheelControl,
		keyboardNavigation,
		paginationType,
		dynamicBullets,

		logos,
		showCaption,

		/** Start Show/Hide Elements */
		paginationPositionType,
		showNavigation,
		showPagination,
		/** End Show/Hide Elements */

		/** Start Logo Link Settings */
		enableLogoLinks,
		showTooltip,
		logoLinkTarget,
		logoLinkRel,
		logoLinkHoverEffect,
		logoLinkHoverOpacity,
		logoLinkHoverScale,
		logoLinkHoverLift,
		logoLinkHoverLiftUnits,
		logoLinkTransitionDuration,
		/** End Logo Link Settings */

		/** Start Layout & Content Setting */
		layoutHeight,
		layoutHeightUnits,
		/** End Layout & Content Setting */

		/** Start Logo Max Width */
		logoMaxWidth,
		logoMaxWidthUnits,
		/** End Logo Max Width */

		/** Start Logo Padding */
		logoPaddingUnits,
		logoPaddingDesktop,
		logoPaddingDesktopCssStyle,
		logoPaddingTablet,
		logoPaddingTabletCssStyle,
		logoPaddingMobile,
		logoPaddingMobileCssStyle,
		logoPaddingLink,
		/** End Logo Padding */

		/** Start Logo Background */
		logoNormalBackgroundType,
		logoNormalClassicColor,
		logoNormalGradientColor,
		logoNormalCustomGradientSwitcher,
		logoNormalCustomGradientInputValue,
		logoNormalBackgroundImageUrl,
		logoNormalBackgroundImagePosition,
		logoNormalBackgroundImageAttachment,
		logoNormalBackgroundImageRepeat,
		logoNormalBackgroundImageSize,
		logoHoverBackgroundType,
		logoHoverClassicColor,
		logoHoverGradientColor,
		logoHoverCustomGradientSwitcher,
		logoHoverCustomGradientInputValue,
		logoHoverBackgroundImageUrl,
		logoHoverBackgroundImagePosition,
		logoHoverBackgroundImageAttachment,
		logoHoverBackgroundImageRepeat,
		logoHoverBackgroundImageSize,
		/** End Logo Background */

		/** Start Logo Border */
		logoBorder,
		logoBorderColorSwitcher,
		logoBorderColor,
		logoBorderHoverColor,
		logoBorderUnits,
		logoBorderDesktop,
		logoBorderDesktopCssStyle,
		logoBorderTablet,
		logoBorderTabletCssStyle,
		logoBorderMobile,
		logoBorderMobileCssStyle,
		logoBorderLink,
		/** End Logo Border */

		/** Start Logo Border Radius */
		logoBorderRadiusUnits,
		logoBorderRadiusDesktop,
		logoBorderRadiusDesktopCssStyle,
		logoBorderRadiusTablet,
		logoBorderRadiusTabletCssStyle,
		logoBorderRadiusMobile,
		logoBorderRadiusMobileCssStyle,
		logoBorderRadiusLink,
		/** End Logo Border Radius */

		/** Start Logo Box Shadow */
		logoBoxShadowValuesSwitcher,
		logoBoxShadowValues,
		logoBoxShadowCssValue,
		logoBoxShadowHoverValues,
		logoBoxShadowHoverCssValue,
		/** End Logo Box Shadow */

		/** Start Logo Caption Typography */
		logoCaptionFontFamily,
		logoCaptionFontSize,
		logoCaptionFontSizeUnits,
		logoCaptionFontWeight,
		logoCaptionFontStyle,
		logoCaptionTextTransform,
		logoCaptionTextDecoration,
		logoCaptionLineHeight,
		logoCaptionLineHeightUnits,
		logoCaptionLetterSpacing,
		logoCaptionLetterSpacingUnits,
		logoCaptionWordSpacing,
		logoCaptionWordSpacingUnits,
		/** End Logo Caption Typography */

		/** Start Logo Caption Color */
		logoCaptionColorSwitcher,
		logoCaptionColor,
		logoCaptionColorHover,
		/** End Logo Caption Color */

		/** Start Logo Caption Background */
		logoCaptionNormalBackgroundType,
		logoCaptionNormalClassicColor,
		logoCaptionNormalGradientColor,
		logoCaptionNormalCustomGradientSwitcher,
		logoCaptionNormalCustomGradientInputValue,
		logoCaptionHoverBackgroundType,
		logoCaptionHoverClassicColor,
		logoCaptionHoverGradientColor,
		logoCaptionHoverCustomGradientSwitcher,
		logoCaptionHoverCustomGradientInputValue,
		/** End Logo Caption Background */

		/** Start Logo Caption Border and color */
		logoCaptionBorder,
		logoCaptionBorderColorSwitcher,
		logoCaptionBorderColor,
		logoCaptionBorderHoverColor,
		/** End Logo Caption Border and color */

		/** Start Logo Caption Border */
		logoCaptionBorderUnits,
		logoCaptionBorderDesktop,
		logoCaptionBorderDesktopCssStyle,
		logoCaptionBorderTablet,
		logoCaptionBorderTabletCssStyle,
		logoCaptionBorderMobile,
		logoCaptionBorderMobileCssStyle,
		logoCaptionBorderLink,
		/** End Logo Caption Border */

		/** Start Logo Caption Border Radius */
		logoCaptionBorderRadiusUnits,
		logoCaptionBorderRadiusDesktop,
		logoCaptionBorderRadiusDesktopCssStyle,
		logoCaptionBorderRadiusTablet,
		logoCaptionBorderRadiusTabletCssStyle,
		logoCaptionBorderRadiusMobile,
		logoCaptionBorderRadiusMobileCssStyle,
		logoCaptionBorderRadiusLink,
		/** End Logo Caption Border Radius */

		/** Start Logo Caption Padding */
		logoCaptionPaddingUnits,
		logoCaptionPaddingDesktop,
		logoCaptionPaddingDesktopCssStyle,
		logoCaptionPaddingTablet,
		logoCaptionPaddingTabletCssStyle,
		logoCaptionPaddingMobile,
		logoCaptionPaddingMobileCssStyle,
		logoCaptionPaddingLink,
		/** End Logo Caption Padding */

		/** Start Logo Tooltip Typography */
		logoTooltipFontFamily,
		logoTooltipFontSize,
		logoTooltipFontSizeUnits,
		logoTooltipFontWeight,
		logoTooltipFontStyle,
		logoTooltipTextTransform,
		logoTooltipTextDecoration,
		logoTooltipLineHeight,
		logoTooltipLineHeightUnits,
		logoTooltipLetterSpacing,
		logoTooltipLetterSpacingUnits,
		logoTooltipWordSpacing,
		logoTooltipWordSpacingUnits,
		/** End Logo Tooltip Typography */

		/** Start Logo Tooltip Color */
		logoTooltipColor,
		logoTooltipBgColor,
		/** End Logo Tooltip Color */

		/** Start Logo Tooltip Border and color */
		logoTooltipBorder,
		logoTooltipBorderColor,
		/** End Logo Tooltip Border and color */

		/** Start Logo Tooltip Border */
		logoTooltipBorderUnits,
		logoTooltipBorderDesktop,
		logoTooltipBorderDesktopCssStyle,
		logoTooltipBorderTablet,
		logoTooltipBorderTabletCssStyle,
		logoTooltipBorderMobile,
		logoTooltipBorderMobileCssStyle,
		logoTooltipBorderLink,
		/** End Logo Tooltip Border */

		/** Start Logo Tooltip Border Radius */
		logoTooltipBorderRadiusUnits,
		logoTooltipBorderRadiusDesktop,
		logoTooltipBorderRadiusDesktopCssStyle,
		logoTooltipBorderRadiusTablet,
		logoTooltipBorderRadiusTabletCssStyle,
		logoTooltipBorderRadiusMobile,
		logoTooltipBorderRadiusMobileCssStyle,
		logoTooltipBorderRadiusLink,
		/** End Logo Tooltip Border Radius */

		/** Start Logo Tooltip Padding */
		logoTooltipPaddingUnits,
		logoTooltipPaddingDesktop,
		logoTooltipPaddingDesktopCssStyle,
		logoTooltipPaddingTablet,
		logoTooltipPaddingTabletCssStyle,
		logoTooltipPaddingMobile,
		logoTooltipPaddingMobileCssStyle,
		logoTooltipPaddingLink,
		/** End Logo Tooltip Padding */

		/** Start Logo Tooltip Position */
		logoTooltipTopPosition,
		logoTooltipTopPositionUnits,
		logoTooltipLeftPosition,
		logoTooltipLeftPositionUnits,
		/** End Logo Tooltip Position */

		/** Start Navigation Custom Arrows */
		navigationArrowsIconSwitcher,
		navigationArrowsIconLeftAlign,
		navigationArrowsIconLeft,
		navigationArrowsIconLeftImageUrl,
		navigationArrowsIconLeftImageAlt,
		navigationArrowsIconLeftImageID,

		navigationArrowsIconRightAlign,
		navigationArrowsIconRight,
		navigationArrowsIconRightImageUrl,
		navigationArrowsIconRightImageAlt,
		navigationArrowsIconRightImageID,
		/** End Navigation Custom Arrows */

		/** Start Arrows Style */
		navigationArrowSize,
		navigationArrowSizeUnits,

		/** Start Arrows Color */
		navigationArrowColorSwitcher,
		navigationArrowColor,
		navigationArrowColorHover,
		/** End Arrows Color */

		/** Start Background */
		navigationArrowNormalBackgroundType,
		navigationArrowNormalClassicColor,
		navigationArrowNormalGradientColor,
		navigationArrowNormalCustomGradientSwitcher,
		navigationArrowNormalCustomGradientInputValue,
		navigationArrowHoverBackgroundType,
		navigationArrowHoverClassicColor,
		navigationArrowHoverGradientColor,
		navigationArrowHoverCustomGradientSwitcher,
		navigationArrowHoverCustomGradientInputValue,
		/** End Background */

		/** Start Arrows Dimensions */
		navigationArrowWidth,
		navigationArrowWidthUnits,
		navigationArrowHeight,
		navigationArrowHeightUnits,
		/** End Arrows Dimensions */

		/** Start Border */
		navigationArrowBorder,
		navigationArrowBorderColorSwitcher,
		navigationArrowBorderColor,
		navigationArrowBorderHoverColor,
		navigationArrowBorderUnits,
		navigationArrowDesktopBorder,
		navigationArrowDesktopBorderCssStyle,
		navigationArrowTabletBorder,
		navigationArrowTabletBorderCssStyle,
		navigationArrowMobileBorder,
		navigationArrowMobileBorderCssStyle,
		navigationArrowBorderLink,
		/** End Border */

		/** Start Border Radius */
		navigationArrowBorderRadiusUnits,
		navigationArrowDesktopBorderRadius,
		navigationArrowDesktopBorderRadiusCssStyle,
		navigationArrowTabletBorderRadius,
		navigationArrowTabletBorderRadiusCssStyle,
		navigationArrowMobileBorderRadius,
		navigationArrowMobileBorderRadiusCssStyle,
		navigationArrowBorderRadiusLink,
		/** End Border Radius */

		/** Start Box Shadow */
		navigationArrowBoxShadowValuesSwitcher,
		navigationArrowBoxShadowValues,
		navigationArrowBoxShadowCssValue,
		navigationArrowBoxShadowHoverValues,
		navigationArrowBoxShadowHoverCssValue,
		/** End Box Shadow */

		/** Start Position */
		navigationArrowPositionType,
		navigationArrowPosition,
		navigationArrowDirection,

		navigationArrowPositionTopOffset,
		navigationArrowPositionTopOffsetUnits,
		navigationArrowPositionLeftOffset,
		navigationArrowPositionLeftOffsetUnits,
		navigationArrowPositionRightOffset,
		navigationArrowPositionRightOffsetUnits,
		navigationArrowPositionBottomOffset,
		navigationArrowPositionBottomOffsetUnits,

		navigationArrowGap,
		navigationArrowGapUnits,

		navigationArrowPositionOutsidePadding,
		navigationArrowPositionOutsidePaddingUnits,
		/** End Position */

		/** Start Dots Margin */
		paginationDotsMarginUnits,
		paginationDotsDesktopMargin,
		paginationDotsDesktopMarginCssStyle,
		paginationDotsTabletMargin,
		paginationDotsTabletMarginCssStyle,
		paginationDotsMobileMargin,
		paginationDotsMobileMarginCssStyle,
		paginationDotsMarginLink,
		/** End Dots Margin */

		/** Start Dots Position */
		paginationDotsPosition,
		paginationDotsPositionUnits,
		paginationProgressbarPosition,
		paginationProgressbarPositionUnits,
		/** End Dots Position */

		/** Start Pagination Outside Offset */
		paginationOutsideOffset,
		paginationOutsideOffsetUnits,
		/** End Pagination Outside Offset */

		/** Start Dots Style */
		paginationDotsSwitcher,
		paginationNormalDotsBgColor,
		paginationActiveDotsBgColor,
		paginationNormalDotsWidth,
		paginationNormalDotsWidthUnits,
		paginationNormalDotsHeight,
		paginationNormalDotsHeightUnits,
		/** End Dots Style */

		/** Start Dots Border */
		paginationNormalDotsBorder,
		paginationNormalDotsBorderColorSwitcher,
		paginationNormalDotsBorderColor,
		paginationNormalDotsBorderHoverColor,
		paginationNormalDotsBorderUnits,
		paginationNormalDotsDesktopBorder,
		paginationNormalDotsDesktopBorderCssStyle,
		paginationNormalDotsTabletBorder,
		paginationNormalDotsTabletBorderCssStyle,
		paginationNormalDotsMobileBorder,
		paginationNormalDotsMobileBorderCssStyle,
		paginationNormalDotsBorderLink,
		/** End Dots Border */

		/** Start Dots Border Radius */
		paginationNormalDotsBorderRadius,
		paginationNormalDotsBorderRadiusUnits,
		paginationNormalDotsDesktopBorderRadius,
		paginationNormalDotsDesktopBorderRadiusCssStyle,
		paginationNormalDotsTabletBorderRadius,
		paginationNormalDotsTabletBorderRadiusCssStyle,
		paginationNormalDotsMobileBorderRadius,
		paginationNormalDotsMobileBorderRadiusCssStyle,
		paginationNormalDotsBorderRadiusLink,
		/** End Dots Border Radius */

		/** Start Active Dots */
		paginationActiveDotsWidth,
		paginationActiveDotsWidthUnits,
		paginationActiveDotsHeight,
		paginationActiveDotsHeightUnits,
		/** End Active Dots */

		/** Start Active Dots Border */
		paginationActiveDotsBorder,
		paginationActiveDotsBorderColorSwitcher,
		paginationActiveDotsBorderColor,
		paginationActiveDotsBorderHoverColor,
		/** End Active Dots Border */

		/** Start Active Dots Border */
		paginationActiveDotsBorderUnits,
		paginationActiveDotsDesktopBorder,
		paginationActiveDotsDesktopBorderCssStyle,
		paginationActiveDotsTabletBorder,
		paginationActiveDotsTabletBorderCssStyle,
		paginationActiveDotsMobileBorder,
		paginationActiveDotsMobileBorderCssStyle,
		paginationActiveDotsBorderLink,
		/** End Active Dots Border */

		/** Start Active Dots Border Radius */
		paginationActiveDotsBorderRadiusUnits,
		paginationActiveDotsDesktopBorderRadius,
		paginationActiveDotsDesktopBorderRadiusCssStyle,
		paginationActiveDotsTabletBorderRadius,
		paginationActiveDotsTabletBorderRadiusCssStyle,
		paginationActiveDotsMobileBorderRadius,
		paginationActiveDotsMobileBorderRadiusCssStyle,
		paginationActiveDotsBorderRadiusLink,
		/** End Active Dots Border Radius */

		/** start Fraction Typography and Color */
		paginationFractionFontFamily,
		paginationFractionFontSize,
		paginationFractionFontSizeUnits,
		paginationFractionFontWeight,
		paginationFractionFontStyle,
		paginationFractionTextTransform,
		paginationFractionTextDecoration,
		paginationFractionLineHeight,
		paginationFractionLineHeightUnits,
		paginationFractionLetterSpacing,
		paginationFractionLetterSpacingUnits,
		paginationFractionWordSpacing,
		paginationFractionWordSpacingUnits,
		paginationFractionColorSwitcher,
		paginationFractionColor,
		paginationFractionColorHover,
		/** End Fraction Typography and Color */

		/** start pagination Progressbar Color */
		paginationProgressbarBGColorSwitcher,
		paginationProgressbarBGColor,
		paginationProgressbarBGActiveColor,
		paginationProgressbarHeight,
		paginationProgressbarHeightUnits,
		/** End pagination Progressbar Color */

		/** Global Settings */

		/** Start Global Margin */
		globalMarginUnits,
		globalMarginDesktop,
		globalMarginDesktopCssStyle,
		globalMarginTablet,
		globalMarginTabletCssStyle,
		globalMarginMobile,
		globalMarginMobileCssStyle,
		globalMarginLink,
		/** End Global Margin */

		/** Start Global Padding */
		globalPaddingUnits,
		globalPaddingDesktop,
		globalPaddingDesktopCssStyle,
		globalPaddingTablet,
		globalPaddingTabletCssStyle,
		globalPaddingMobile,
		globalPaddingMobileCssStyle,
		globalPaddingLink,
		/** End Global Padding */

		/** Start Global Z-Index */
		globalZIndex,
		globalID,
		globalClass,
		/** End Global Z-Index */

		/** Start Global Background */
		globalNormalBackgroundType,
		globalNormalClassicColor,
		globalNormalGradientColor,
		globalNormalCustomGradientSwitcher,
		globalNormalCustomGradientInputValue,
		globalNormalBackgroundImageUrl,
		globalNormalBackgroundImagePosition,
		globalNormalBackgroundImageAttachment,
		globalNormalBackgroundImageRepeat,
		globalNormalBackgroundImageSize,

		globalHoverBackgroundType,
		globalHoverClassicColor,
		globalHoverGradientColor,
		globalHoverCustomGradientSwitcher,
		globalHoverCustomGradientInputValue,
		globalHoverBackgroundImageUrl,
		globalHoverBackgroundImagePosition,
		globalHoverBackgroundImageAttachment,
		globalHoverBackgroundImageRepeat,
		globalHoverBackgroundImageSize,
		/** End Global Setting */

		/** Start Global Border */
		globalBorder,
		globalBorderColorSwitcher,
		globalBorderColor,
		globalBorderHoverColor,

		globalBorderUnits,
		globalBorderDesktop,
		globalBorderDesktopCssStyle,
		globalBorderTablet,
		globalBorderTabletCssStyle,
		globalBorderMobile,
		globalBorderMobileCssStyle,
		globalBorderLink,
		/** End Global Border */

		/** Start Global Border Radius */
		globalBorderRadiusUnits,
		globalBorderRadiusDesktop,
		globalBorderRadiusDesktopCssStyle,
		globalBorderRadiusTablet,
		globalBorderRadiusTabletCssStyle,
		globalBorderRadiusMobile,
		globalBorderRadiusMobileCssStyle,
		globalBorderRadiusLink,
		/** End Global Border Radius */

		/** Start Global Box Shadow */
		globalBoxShadowValuesSwitcher,
		globalBoxShadowValues,
		globalBoxShadowCssValue,
		globalBoxShadowHoverValues,
		globalBoxShadowHoverCssValue,
		/** End Global Box Shadow */
	} = attributes;

	/** Get Current Device Type */
	const currentDeviceType = useDeviceType();

	/** Set Device Type */
	useEffect( () => {
		setAttributes( { deviceType: currentDeviceType } );
	}, [ currentDeviceType ] );

	const defaultOpenPanels = {
		general: 'show-hide-elements',
		styles: 'content',
		advanced: 'layout',
	};

	const [ openPanels, setOpenPanels ] = useState( defaultOpenPanels );

	const togglePanel = useCallback( ( tabName, panelKey ) => {
		setOpenPanels( ( prev ) => ( {
			...prev,
			[ tabName ]: prev[ tabName ] === panelKey ? null : panelKey,
		} ) );
	}, [] );

	/** Format Spacing */
	const formatSpacingSide = ( value, unit ) =>
		value === '' || value === undefined || value === null
			? '0'
			: `${ value }${ unit }`;

	const spacingFormat = ( spacing, units ) => {
		const hasValue = ( v ) => v !== '' && v !== undefined && v !== null;
		const hasAny =
			hasValue( spacing?.top ) ||
			hasValue( spacing?.right ) ||
			hasValue( spacing?.bottom ) ||
			hasValue( spacing?.left );

		return hasAny
			? `${ formatSpacingSide(
					spacing.top,
					units
			  ) } ${ formatSpacingSide(
					spacing.right,
					units
			  ) } ${ formatSpacingSide(
					spacing.bottom,
					units
			  ) } ${ formatSpacingSide( spacing.left, units ) }`
			: '';
	};

	/** set the css style if have default padding */
	useEffect( () => {
		setAttributes( {
			navigationArrowDesktopBorderRadiusCssStyle: spacingFormat(
				navigationArrowDesktopBorderRadius,
				navigationArrowBorderRadiusUnits.Desktop
			),
			navigationArrowTabletBorderRadiusCssStyle: spacingFormat(
				navigationArrowTabletBorderRadius,
				navigationArrowBorderRadiusUnits.Tablet
			),
			navigationArrowMobileBorderRadiusCssStyle: spacingFormat(
				navigationArrowMobileBorderRadius,
				navigationArrowBorderRadiusUnits.Mobile
			),

			paginationNormalDotsDesktopBorderRadiusCssStyle: spacingFormat(
				paginationNormalDotsDesktopBorderRadius,
				paginationNormalDotsBorderRadiusUnits.Desktop
			),
			paginationNormalDotsTabletBorderRadiusCssStyle: spacingFormat(
				paginationNormalDotsTabletBorderRadius,
				paginationNormalDotsBorderRadiusUnits.Tablet
			),
			paginationNormalDotsMobileBorderRadiusCssStyle: spacingFormat(
				paginationNormalDotsMobileBorderRadius,
				paginationNormalDotsBorderRadiusUnits.Mobile
			),
		} );
	}, [
		navigationArrowDesktopBorderRadius,
		navigationArrowTabletBorderRadius,
		navigationArrowMobileBorderRadius,
		navigationArrowBorderRadiusUnits,

		paginationNormalDotsDesktopBorderRadius,
		paginationNormalDotsTabletBorderRadius,
		paginationNormalDotsMobileBorderRadius,
		paginationNormalDotsBorderRadiusUnits,
	] );
	/** end if have default padding then set the css style */

	/** Navigation Custom Arrows */
	const navigationArrowsIconLeftHandler = ( IconName ) => {
		setAttributes( { navigationArrowsIconLeft: IconName } );
	};
	const navigationArrowsIconRightHandler = ( IconName ) => {
		setAttributes( { navigationArrowsIconRight: IconName } );
	};
	/** End Navigation Custom Arrows */

	/** Start Load Google Font */
	LoadGoogleFont( logoCaptionFontFamily );
	LoadGoogleFont( logoTooltipFontFamily );
	/** End Load Google Font */

	/**
	 * Inspector General Controls
	 */
	const generalControls = (
		<>
			<PanelBody
				title={ __( 'Show / Hide Elements', 'gslider-blocks' ) }
				opened={ openPanels.general === 'show-hide-elements' }
				onToggle={ () =>
					togglePanel( 'general', 'show-hide-elements' )
				}
			>
				<ResponsiveToggleControl
					label={ __( 'Show Caption', 'gslider-blocks' ) }
					toggleValue={ showCaption }
					setToggleValue={ ( value ) =>
						setAttributes( { showCaption: value } )
					}
					deviceType={ deviceType }
					setAttributes={ setAttributes }
				/>
				{ layoutRows !== 2 && (
					<ResponsiveToggleControl
						label={ __( 'Show Navigation', 'gslider-blocks' ) }
						toggleValue={ showNavigation }
						setToggleValue={ ( value ) =>
							setAttributes( { showNavigation: value } )
						}
						deviceType={ deviceType }
						setAttributes={ setAttributes }
					/>
				) }
				{ layoutRows !== 2 && (
					<ResponsiveToggleControl
						label={ __( 'Show Pagination', 'gslider-blocks' ) }
						toggleValue={ showPagination }
						setToggleValue={ ( value ) =>
							setAttributes( { showPagination: value } )
						}
						deviceType={ deviceType }
						setAttributes={ setAttributes }
					/>
				) }
				<ToggleControl
					label={ __( 'Enable Logo Links', 'gslider-blocks' ) }
					help={ __(
						'Allow logos to be clickable with custom URLs',
						'gslider-blocks'
					) }
					checked={ enableLogoLinks }
					onChange={ ( value ) =>
						setAttributes( { enableLogoLinks: value } )
					}
				/>
				<ToggleControl
					label={ __( 'Enable Tooltip', 'gslider-blocks' ) }
					help={ __(
						'Show custom tooltip text when hovering over logos',
						'gslider-blocks'
					) }
					checked={ showTooltip }
					onChange={ ( value ) =>
						setAttributes( { showTooltip: value } )
					}
				/>
			</PanelBody>
			<PanelBody
				title={ __( 'Layout & Content Setting', 'gslider-blocks' ) }
				opened={ openPanels.general === 'layout-content-setting' }
				onToggle={ () =>
					togglePanel( 'general', 'layout-content-setting' )
				}
			>
				<ResponsiveRangeControl
					label={ __( 'Height', 'gslider-blocks' ) }
					rangeValue={ layoutHeight }
					onChangeValue={ ( value ) =>
						setAttributes( { layoutHeight: value } )
					}
					onUnitChange={ ( value ) =>
						setAttributes( { layoutHeightUnits: value } )
					}
					deviceType={ deviceType }
					units={ layoutHeightUnits }
					resetFallbackValue={ {
						px: '150',
						'%': '50',
						vh: '50',
						vw: '50',
						em: '20',
						rem: '20',
					} }
				/>

				<ResponsiveAlignmentControl
					label={ __( 'Vertical Alignment', 'gslider-blocks' ) }
					options={ VERTICAL_ALIGN }
					alignmentValue={ verticalAlign }
					setAlignmentValue={ ( value ) =>
						setAttributes( { verticalAlign: value } )
					}
					deviceType={ deviceType }
					setAttributes={ setAttributes }
					className="gslider-vertical-alignment"
				/>
			</PanelBody>

			<PanelBody
				title={ __( 'Carousel Settings', 'gslider-blocks' ) }
				opened={ openPanels.general === 'carousel-settings' }
				onToggle={ () => togglePanel( 'general', 'carousel-settings' ) }
			>
				<SwitcherControl
					label={ __( 'Layout Rows', 'gslider-blocks' ) }
					options={ [
						{
							label: __( 'Single row', 'gslider-blocks' ),
							value: 1,
						},
						{
							label: __( 'Two rows', 'gslider-blocks' ),
							value: 2,
						},
					] }
					value={ layoutRows || 1 }
					onChange={ ( value ) =>
						setAttributes( { layoutRows: Number( value ) } )
					}
					help={ __(
						'Two rows split logos alternately and scroll in opposite directions.',
						'gslider-blocks'
					) }
				/>
				<ResponsiveRangeControl
					min={ 1 }
					max={ 12 }
					label={ __( 'Number of Columns', 'gslider-blocks' ) }
					rangeValue={ carouselPerColumn }
					onChangeValue={ ( value ) =>
						setAttributes( { carouselPerColumn: value } )
					}
					deviceType={ deviceType }
					step={ 1 }
					resetFallbackValue={ deviceType === 'Mobile' ? '1' : '2' }
					isRangeUnit={ false }
				/>
				<ResponsiveRangeControl
					min={ 0 }
					max={ 200 }
					label={ __( 'Column Gap (px)', 'gslider-blocks' ) }
					rangeValue={ carouselPerColumnGap }
					onChangeValue={ ( value ) =>
						setAttributes( { carouselPerColumnGap: value } )
					}
					deviceType={ deviceType }
					step={ 1 }
					resetFallbackValue={ '10' }
					isRangeUnit={ false }
				/>
				{ layoutRows === 2 && (
					<ResponsiveRangeControl
						min={ 0 }
						max={ 100 }
						label={ __( 'Row Gap (px)', 'gslider-blocks' ) }
						rangeValue={ rowGap }
						onChangeValue={ ( value ) =>
							setAttributes( { rowGap: value } )
						}
						deviceType={ deviceType }
						step={ 1 }
						resetFallbackValue={ '20' }
						isRangeUnit={ false }
					/>
				) }
				{ layoutRows !== 2 && (
					<ToggleControl
						label={ __( 'Infinite Loop', 'gslider-blocks' ) }
						checked={ infiniteLoop }
						onChange={ ( value ) =>
							setAttributes( { infiniteLoop: value } )
						}
					/>
				) }
				<ToggleControl
					label={ __( 'Touch Swipe Control', 'gslider-blocks' ) }
					checked={ allowTouchMove }
					onChange={ ( value ) =>
						setAttributes( { allowTouchMove: value } )
					}
				/>
				<ToggleControl
					label={ __( 'Pause on Hover', 'gslider-blocks' ) }
					checked={ pauseOnHover }
					onChange={ ( value ) =>
						setAttributes( { pauseOnHover: value } )
					}
				/>
				{ layoutRows !== 2 && (
					<ToggleControl
						label={ __(
							'Stop Autoplay at Last Slide',
							'gslider-blocks'
						) }
						checked={ stopOnLastSlide }
						onChange={ ( value ) => {
							setAttributes( { stopOnLastSlide: value } );
							if ( value ) {
								setAttributes( { infiniteLoop: false } );
								setAttributes( { autoplay: true } );
							}
						} }
					/>
				) }
				<ToggleControl
					label={ __(
						'Reverse Autoplay Direction',
						'gslider-blocks'
					) }
					checked={ reverseDirection }
					onChange={ ( value ) => {
						setAttributes( { reverseDirection: value } );
						if ( value ) {
							setAttributes( { autoplay: true } );
						}
					} }
				/>
				{ layoutRows !== 2 && (
					<ToggleControl
						label={ __(
							'Mousewheel Navigation',
							'gslider-blocks'
						) }
						checked={ mousewheelControl }
						onChange={ ( value ) =>
							setAttributes( { mousewheelControl: value } )
						}
					/>
				) }
				{ layoutRows !== 2 && (
					<ToggleControl
						label={ __( 'Keyboard Navigation', 'gslider-blocks' ) }
						checked={ keyboardNavigation }
						onChange={ ( value ) =>
							setAttributes( { keyboardNavigation: value } )
						}
					/>
				) }
				{ layoutRows !== 2 && (
					<ToggleControl
						label={ __( 'Autoplay', 'gslider-blocks' ) }
						checked={ autoplay }
						onChange={ ( value ) =>
							setAttributes( { autoplay: value } )
						}
					/>
				) }
				{ layoutRows !== 2 && autoplay && (
					<ResponsiveRangeControl
						min={ 500 }
						max={ 20000 }
						label={ __( 'Autoplay Delay (ms)', 'gslider-blocks' ) }
						rangeValue={ autoplayDelay }
						onChangeValue={ ( value ) =>
							setAttributes( { autoplayDelay: value } )
						}
						deviceType={ deviceType }
						step={ 100 }
						resetFallbackValue={ '1000' }
						isRangeUnit={ false }
					/>
				) }

				<ResponsiveRangeControl
					min={ 100 }
					max={ 5000 }
					label={ __( 'Transition Speed (ms)', 'gslider-blocks' ) }
					rangeValue={ speed }
					onChangeValue={ ( value ) =>
						setAttributes( { speed: value } )
					}
					deviceType={ deviceType }
					step={ 50 }
					resetFallbackValue={ '800' }
					isRangeUnit={ false }
				/>
			</PanelBody>

			<PanelBody
				title={ __( 'Logo Hover Effect', 'gslider-blocks' ) }
				opened={ openPanels.general === 'logo-hover-effect' }
				onToggle={ () => togglePanel( 'general', 'logo-hover-effect' ) }
			>
				<SelectControls
					label={ __( 'Hover Effect', 'gslider-blocks' ) }
					options={ [
						{
							label: __( 'None', 'gslider-blocks' ),
							value: 'none',
						},
						{
							label: __( 'Opacity', 'gslider-blocks' ),
							value: 'opacity',
						},
						{
							label: __( 'Scale', 'gslider-blocks' ),
							value: 'scale',
						},
						{
							label: __( 'Move Up', 'gslider-blocks' ),
							value: 'move-up',
						},
						{
							label: __( 'Grayscale to Color', 'gslider-blocks' ),
							value: 'grayscale',
						},
						{
							label: __( 'Opacity & Scale', 'gslider-blocks' ),
							value: 'both',
						},
					] }
					value={ logoLinkHoverEffect }
					onChange={ ( value ) =>
						setAttributes( { logoLinkHoverEffect: value } )
					}
				/>

				{ ( logoLinkHoverEffect === 'opacity' ||
					logoLinkHoverEffect === 'both' ) && (
					<ResponsiveRangeControl
						min={ 0 }
						max={ 1 }
						step={ 0.05 }
						label={ __( 'Hover Opacity', 'gslider-blocks' ) }
						rangeValue={ logoLinkHoverOpacity }
						onChangeValue={ ( value ) =>
							setAttributes( { logoLinkHoverOpacity: value } )
						}
						deviceType={ deviceType }
						resetFallbackValue={ '0.8' }
						isRangeUnit={ false }
					/>
				) }

				{ ( logoLinkHoverEffect === 'scale' ||
					logoLinkHoverEffect === 'both' ) && (
					<ResponsiveRangeControl
						min={ 0.8 }
						max={ 1.5 }
						step={ 0.05 }
						label={ __( 'Hover Scale', 'gslider-blocks' ) }
						rangeValue={ logoLinkHoverScale }
						onChangeValue={ ( value ) =>
							setAttributes( { logoLinkHoverScale: value } )
						}
						deviceType={ deviceType }
						resetFallbackValue={ '1.05' }
						isRangeUnit={ false }
					/>
				) }

				{ logoLinkHoverEffect === 'move-up' && (
					<ResponsiveRangeControl
						label={ __( 'Lift Amount', 'gslider-blocks' ) }
						rangeValue={ logoLinkHoverLift }
						onChangeValue={ ( value ) =>
							setAttributes( { logoLinkHoverLift: value } )
						}
						onUnitChange={ ( value ) =>
							setAttributes( { logoLinkHoverLiftUnits: value } )
						}
						deviceType={ deviceType }
						units={ logoLinkHoverLiftUnits }
						resetFallbackValue={ {
							px: '10',
							'%': '5',
							em: '1',
							rem: '1',
							vw: '1',
							vh: '1',
						} }
						isRangeUnit={ true }
						unitBounds={ {
							px: { min: 0, max: 200, step: 1 },
							em: { min: 0, max: 10, step: 0.1 },
							rem: { min: 0, max: 10, step: 0.1 },
							'%': { min: 0, max: 100, step: 1 },
						} }
					/>
				) }

				<ResponsiveRangeControl
					min={ 100 }
					max={ 1000 }
					step={ 50 }
					label={ __( 'Transition Duration (ms)', 'gslider-blocks' ) }
					rangeValue={ logoLinkTransitionDuration }
					onChangeValue={ ( value ) =>
						setAttributes( { logoLinkTransitionDuration: value } )
					}
					deviceType={ deviceType }
					resetFallbackValue={ '300' }
					isRangeUnit={ false }
				/>
			</PanelBody>
			{ layoutRows !== 2 && (
				<PanelBody
					title={ __( 'Carousel Effect', 'gslider-blocks' ) }
					opened={ openPanels.general === 'carousel-effect' }
					onToggle={ () =>
						togglePanel( 'general', 'carousel-effect' )
					}
				>
					<SelectControls
						label={ __( 'Effect Type', 'gslider-blocks' ) }
						options={ CAROUSEL_EFFECT_OPTIONS }
						value={ carouselEffect }
						onChange={ ( value ) =>
							setAttributes( { carouselEffect: value } )
						}
					/>
				</PanelBody>
			) }

			{ layoutRows !== 2 && showNavigation?.[ deviceType ] && (
				<PanelBody
					title={ __( 'Navigation', 'gslider-blocks' ) }
					opened={ openPanels.general === 'navigation' }
					onToggle={ () => togglePanel( 'general', 'navigation' ) }
				>
					<ToggleControl
						label={ __( 'Custom Icon', 'gslider-blocks' ) }
						checked={ navigationArrowsIconSwitcher }
						onChange={ ( value ) =>
							setAttributes( {
								navigationArrowsIconSwitcher: value,
							} )
						}
					/>

					{ navigationArrowsIconSwitcher && (
						<>
							<BaseControl>
								<SwitcherControl
									label={ __(
										'Left Icon',
										'gslider-blocks'
									) }
									options={ ARROW_ICON_ALIGN }
									value={ navigationArrowsIconLeftAlign }
									onChange={ ( value ) =>
										setAttributes( {
											navigationArrowsIconLeftAlign:
												value,
										} )
									}
								/>

								{ navigationArrowsIconLeftAlign === 'icon' && (
									<IconPicker
										value={ navigationArrowsIconLeft }
										setIconHandler={
											navigationArrowsIconLeftHandler
										}
									/>
								) }

								{ navigationArrowsIconLeftAlign === 'image' && (
									<ImageControl
										imageUrl={
											navigationArrowsIconLeftImageUrl
										}
										setImageUrl={ ( value ) =>
											setAttributes( {
												navigationArrowsIconLeftImageUrl:
													value,
											} )
										}
										imageAlt={
											navigationArrowsIconLeftImageAlt
										}
										setImageAlt={ ( value ) =>
											setAttributes( {
												navigationArrowsIconLeftImageAlt:
													value,
											} )
										}
										imageID={
											navigationArrowsIconLeftImageID
										}
										setImageID={ ( value ) =>
											setAttributes( {
												navigationArrowsIconLeftImageID:
													value,
											} )
										}
										isImageSize={ false }
									/>
								) }
							</BaseControl>

							<BaseControl>
								<SwitcherControl
									label={ __(
										'Right Icon',
										'gslider-blocks'
									) }
									options={ ARROW_ICON_ALIGN }
									value={ navigationArrowsIconRightAlign }
									onChange={ ( value ) =>
										setAttributes( {
											navigationArrowsIconRightAlign:
												value,
										} )
									}
								/>

								{ navigationArrowsIconRightAlign === 'icon' && (
									<IconPicker
										value={ navigationArrowsIconRight }
										setIconHandler={
											navigationArrowsIconRightHandler
										}
									/>
								) }

								{ navigationArrowsIconRightAlign ===
									'image' && (
									<ImageControl
										imageUrl={
											navigationArrowsIconRightImageUrl
										}
										setImageUrl={ ( value ) =>
											setAttributes( {
												navigationArrowsIconRightImageUrl:
													value,
											} )
										}
										imageAlt={
											navigationArrowsIconRightImageAlt
										}
										setImageAlt={ ( value ) =>
											setAttributes( {
												navigationArrowsIconRightImageAlt:
													value,
											} )
										}
										imageID={
											navigationArrowsIconRightImageID
										}
										setImageID={ ( value ) =>
											setAttributes( {
												navigationArrowsIconRightImageID:
													value,
											} )
										}
										isImageSize={ false }
									/>
								) }
							</BaseControl>
						</>
					) }

					<SwitcherControl
						label={ __( 'Positioning', 'gslider-blocks' ) }
						options={ NAVIGATION_ARROW_POSITION_TYPE }
						value={ navigationArrowPositionType }
						onChange={ ( value ) =>
							setAttributes( {
								navigationArrowPositionType: value,
							} )
						}
					/>

					<SelectControls
						label={ __( 'Position', 'gslider-blocks' ) }
						options={ NAVIGATION_ARROW_POSITION }
						value={ navigationArrowPosition }
						onChange={ ( value ) =>
							setAttributes( { navigationArrowPosition: value } )
						}
					/>

					{ navigationArrowPosition !== 'center' && (
						<SelectControls
							label={ __( 'Arrow Direction', 'gslider-blocks' ) }
							options={ NAVIGATION_ARROW_DIRECTION }
							value={ navigationArrowDirection }
							onChange={ ( value ) =>
								setAttributes( {
									navigationArrowDirection: value,
								} )
							}
						/>
					) }

					{ navigationArrowPosition === 'top-left' && (
						<>
							<ResponsiveRangeControl
								label={ __( 'Top Offset', 'gslider-blocks' ) }
								rangeValue={ navigationArrowPositionTopOffset }
								onChangeValue={ ( value ) =>
									setAttributes( {
										navigationArrowPositionTopOffset: value,
									} )
								}
								onUnitChange={ ( value ) =>
									setAttributes( {
										navigationArrowPositionTopOffsetUnits:
											value,
									} )
								}
								deviceType={ deviceType }
								units={ navigationArrowPositionTopOffsetUnits }
								resetFallbackValue={ '' }
								unitBounds={ {
									px: { min: 0, max: 1000, step: 1 },
								} }
							/>
							<ResponsiveRangeControl
								label={ __( 'Left Offset', 'gslider-blocks' ) }
								rangeValue={ navigationArrowPositionLeftOffset }
								onChangeValue={ ( value ) =>
									setAttributes( {
										navigationArrowPositionLeftOffset:
											value,
									} )
								}
								onUnitChange={ ( value ) =>
									setAttributes( {
										navigationArrowPositionLeftOffsetUnits:
											value,
									} )
								}
								deviceType={ deviceType }
								units={ navigationArrowPositionLeftOffsetUnits }
								resetFallbackValue={ '' }
								unitBounds={ {
									px: { min: 0, max: 1000, step: 1 },
								} }
							/>
						</>
					) }
					{ navigationArrowPosition === 'top-center' && (
						<>
							<ResponsiveRangeControl
								label={ __( 'Top Offset', 'gslider-blocks' ) }
								rangeValue={ navigationArrowPositionTopOffset }
								onChangeValue={ ( value ) =>
									setAttributes( {
										navigationArrowPositionTopOffset: value,
									} )
								}
								onUnitChange={ ( value ) =>
									setAttributes( {
										navigationArrowPositionTopOffsetUnits:
											value,
									} )
								}
								deviceType={ deviceType }
								units={ navigationArrowPositionTopOffsetUnits }
								resetFallbackValue={ '' }
								unitBounds={ {
									px: { min: 0, max: 1000, step: 1 },
								} }
							/>
							<ResponsiveRangeControl
								label={ __( 'Left Offset', 'gslider-blocks' ) }
								rangeValue={ navigationArrowPositionLeftOffset }
								onChangeValue={ ( value ) =>
									setAttributes( {
										navigationArrowPositionLeftOffset:
											value,
									} )
								}
								onUnitChange={ ( value ) =>
									setAttributes( {
										navigationArrowPositionLeftOffsetUnits:
											value,
									} )
								}
								deviceType={ deviceType }
								units={ navigationArrowPositionLeftOffsetUnits }
								resetFallbackValue={ '' }
								unitBounds={ {
									px: { min: 0, max: 1000, step: 1 },
								} }
							/>
						</>
					) }

					{ navigationArrowPosition === 'top-right' && (
						<>
							<ResponsiveRangeControl
								label={ __( 'Top Offset', 'gslider-blocks' ) }
								rangeValue={ navigationArrowPositionTopOffset }
								onChangeValue={ ( value ) =>
									setAttributes( {
										navigationArrowPositionTopOffset: value,
									} )
								}
								onUnitChange={ ( value ) =>
									setAttributes( {
										navigationArrowPositionTopOffsetUnits:
											value,
									} )
								}
								deviceType={ deviceType }
								units={ navigationArrowPositionTopOffsetUnits }
								resetFallbackValue={ '' }
								unitBounds={ {
									px: { min: 0, max: 1000, step: 1 },
								} }
							/>
							<ResponsiveRangeControl
								label={ __( 'Right Offset', 'gslider-blocks' ) }
								rangeValue={
									navigationArrowPositionRightOffset
								}
								onChangeValue={ ( value ) =>
									setAttributes( {
										navigationArrowPositionRightOffset:
											value,
									} )
								}
								onUnitChange={ ( value ) =>
									setAttributes( {
										navigationArrowPositionRightOffsetUnits:
											value,
									} )
								}
								deviceType={ deviceType }
								units={
									navigationArrowPositionRightOffsetUnits
								}
								resetFallbackValue={ '' }
								unitBounds={ {
									px: { min: 0, max: 1000, step: 1 },
								} }
							/>
						</>
					) }

					{ navigationArrowPosition === 'bottom-left' && (
						<>
							<ResponsiveRangeControl
								label={ __(
									'Bottom Offset',
									'gslider-blocks'
								) }
								rangeValue={
									navigationArrowPositionBottomOffset
								}
								onChangeValue={ ( value ) =>
									setAttributes( {
										navigationArrowPositionBottomOffset:
											value,
									} )
								}
								onUnitChange={ ( value ) =>
									setAttributes( {
										navigationArrowPositionBottomOffsetUnits:
											value,
									} )
								}
								deviceType={ deviceType }
								units={
									navigationArrowPositionBottomOffsetUnits
								}
								resetFallbackValue={ '' }
								unitBounds={ {
									px: { min: 0, max: 1000, step: 1 },
								} }
							/>
							<ResponsiveRangeControl
								label={ __( 'Left Offset', 'gslider-blocks' ) }
								rangeValue={ navigationArrowPositionLeftOffset }
								onChangeValue={ ( value ) =>
									setAttributes( {
										navigationArrowPositionLeftOffset:
											value,
									} )
								}
								onUnitChange={ ( value ) =>
									setAttributes( {
										navigationArrowPositionLeftOffsetUnits:
											value,
									} )
								}
								deviceType={ deviceType }
								units={ navigationArrowPositionLeftOffsetUnits }
								resetFallbackValue={ '' }
								unitBounds={ {
									px: { min: 0, max: 1000, step: 1 },
								} }
							/>
						</>
					) }
					{ navigationArrowPosition === 'bottom-center' && (
						<>
							<ResponsiveRangeControl
								label={ __(
									'Bottom Offset',
									'gslider-blocks'
								) }
								rangeValue={
									navigationArrowPositionBottomOffset
								}
								onChangeValue={ ( value ) =>
									setAttributes( {
										navigationArrowPositionBottomOffset:
											value,
									} )
								}
								onUnitChange={ ( value ) =>
									setAttributes( {
										navigationArrowPositionBottomOffsetUnits:
											value,
									} )
								}
								deviceType={ deviceType }
								units={
									navigationArrowPositionBottomOffsetUnits
								}
								resetFallbackValue={ '' }
								unitBounds={ {
									px: { min: 0, max: 1000, step: 1 },
								} }
							/>
							<ResponsiveRangeControl
								label={ __( 'Left Offset', 'gslider-blocks' ) }
								rangeValue={ navigationArrowPositionLeftOffset }
								onChangeValue={ ( value ) =>
									setAttributes( {
										navigationArrowPositionLeftOffset:
											value,
									} )
								}
								onUnitChange={ ( value ) =>
									setAttributes( {
										navigationArrowPositionLeftOffsetUnits:
											value,
									} )
								}
								deviceType={ deviceType }
								units={ navigationArrowPositionLeftOffsetUnits }
								resetFallbackValue={ '' }
								unitBounds={ {
									px: { min: 0, max: 1000, step: 1 },
								} }
							/>
						</>
					) }

					{ navigationArrowPosition === 'bottom-right' && (
						<>
							<ResponsiveRangeControl
								label={ __(
									'Bottom Offset',
									'gslider-blocks'
								) }
								rangeValue={
									navigationArrowPositionBottomOffset
								}
								onChangeValue={ ( value ) =>
									setAttributes( {
										navigationArrowPositionBottomOffset:
											value,
									} )
								}
								onUnitChange={ ( value ) =>
									setAttributes( {
										navigationArrowPositionBottomOffsetUnits:
											value,
									} )
								}
								deviceType={ deviceType }
								units={
									navigationArrowPositionBottomOffsetUnits
								}
								resetFallbackValue={ '' }
								unitBounds={ {
									px: { min: 0, max: 1000, step: 1 },
								} }
							/>
							<ResponsiveRangeControl
								label={ __( 'Right Offset', 'gslider-blocks' ) }
								rangeValue={
									navigationArrowPositionRightOffset
								}
								onChangeValue={ ( value ) =>
									setAttributes( {
										navigationArrowPositionRightOffset:
											value,
									} )
								}
								onUnitChange={ ( value ) =>
									setAttributes( {
										navigationArrowPositionRightOffsetUnits:
											value,
									} )
								}
								deviceType={ deviceType }
								units={
									navigationArrowPositionRightOffsetUnits
								}
								resetFallbackValue={ '' }
								unitBounds={ {
									px: { min: 0, max: 1000, step: 1 },
								} }
							/>
						</>
					) }

					{ navigationArrowPosition !== 'center' && (
						<ResponsiveRangeControl
							label={ __( 'Gap', 'gslider-blocks' ) }
							rangeValue={ navigationArrowGap }
							onChangeValue={ ( value ) =>
								setAttributes( { navigationArrowGap: value } )
							}
							onUnitChange={ ( value ) =>
								setAttributes( {
									navigationArrowGapUnits: value,
								} )
							}
							deviceType={ deviceType }
							units={ navigationArrowGapUnits }
							resetFallbackValue={ {
								px: '10',
								'%': '2',
								vh: '2',
								vw: '2',
								em: '0.75',
								rem: '0.75',
							} }
							unitBounds={ {
								px: { min: 0, max: 200, step: 1 },
							} }
						/>
					) }

					{ navigationArrowPositionType === 'outside' && (
						<ResponsiveRangeControl
							label={ __( 'Padding', 'gslider-blocks' ) }
							rangeValue={ navigationArrowPositionOutsidePadding }
							onChangeValue={ ( value ) =>
								setAttributes( {
									navigationArrowPositionOutsidePadding:
										value,
								} )
							}
							onUnitChange={ ( value ) =>
								setAttributes( {
									navigationArrowPositionOutsidePaddingUnits:
										value,
								} )
							}
							deviceType={ deviceType }
							units={ navigationArrowPositionOutsidePaddingUnits }
							resetFallbackValue={ {
								px: '60',
								'%': '5',
								vh: '5',
								vw: '5',
								em: '3.75',
								rem: '3.75',
							} }
							unitBounds={ {
								px: { min: 0, max: 200, step: 1 },
							} }
						/>
					) }
				</PanelBody>
			) }

			{ layoutRows !== 2 && showPagination?.[ deviceType ] && (
				<PanelBody
					title={ __( 'Pagination', 'gslider-blocks' ) }
					opened={ openPanels.general === 'pagination' }
					onToggle={ () => togglePanel( 'general', 'pagination' ) }
				>
					<SwitcherControl
						label={ __( 'Position', 'gslider-blocks' ) }
						options={ PAGINATION_POSITION_TYPE }
						value={ paginationPositionType }
						onChange={ ( value ) =>
							setAttributes( { paginationPositionType: value } )
						}
					/>

					<SelectControls
						label={ __( 'Type', 'gslider-blocks' ) }
						options={ PAGINATION_TYPE }
						value={ paginationType }
						onChange={ ( value ) =>
							setAttributes( { paginationType: value } )
						}
					/>

					{ paginationType === 'bullets' && (
						<ToggleControl
							label={ __( 'Dynamic Bullets', 'gslider-blocks' ) }
							checked={ dynamicBullets }
							onChange={ ( value ) =>
								setAttributes( { dynamicBullets: value } )
							}
						/>
					) }
				</PanelBody>
			) }

			{ enableLogoLinks && (
				<PanelBody
					title={ __( 'Logo Link Settings', 'gslider-blocks' ) }
					opened={ openPanels.general === 'logo-link-settings' }
					onToggle={ () =>
						togglePanel( 'general', 'logo-link-settings' )
					}
				>
					<SelectControls
						label={ __( 'Link Target', 'gslider-blocks' ) }
						options={ [
							{
								label: __( 'New Tab', 'gslider-blocks' ),
								value: '_blank',
							},
							{
								label: __( 'Same Tab', 'gslider-blocks' ),
								value: '_self',
							},
						] }
						value={ logoLinkTarget }
						onChange={ ( value ) =>
							setAttributes( { logoLinkTarget: value } )
						}
					/>

					<InputControls
						label={ __( 'Link Rel Attribute', 'gslider-blocks' ) }
						helpText={ __(
							'Relationship between current and linked document',
							'gslider-blocks'
						) }
						value={ logoLinkRel }
						onChangeValue={ ( value ) =>
							setAttributes( { logoLinkRel: value } )
						}
					/>
				</PanelBody>
			) }

			<PanelBody
				title={ __( 'Performance Settings', 'gslider-blocks' ) }
				opened={ openPanels.general === 'performance-settings' }
				onToggle={ () =>
					togglePanel( 'general', 'performance-settings' )
				}
				initialOpen={ false }
			>
				<ToggleControl
					label={ __( 'Enable Lazy Loading', 'gslider-blocks' ) }
					help={ __(
						'Delay loading of images until they are in the viewport.',
						'gslider-blocks'
					) }
					checked={ enableLazyLoad }
					onChange={ ( value ) =>
						setAttributes( { enableLazyLoad: value } )
					}
				/>
			</PanelBody>
		</>
	);

	/**
	 * Inspector Style Controls
	 */
	const styleControls = (
		<>
			<PanelBody
				title={ __( 'Logo', 'gslider-blocks' ) }
				opened={ openPanels.styles === 'content' }
				onToggle={ () => togglePanel( 'styles', 'content' ) }
			>
				<ResponsiveRangeControl
					label={ __( 'Max Width', 'gslider-blocks' ) }
					rangeValue={ logoMaxWidth }
					onChangeValue={ ( value ) =>
						setAttributes( { logoMaxWidth: value } )
					}
					onUnitChange={ ( value ) =>
						setAttributes( { logoMaxWidthUnits: value } )
					}
					deviceType={ deviceType }
					units={ logoMaxWidthUnits }
					resetFallbackValue={ '' }
					unitBounds={ {
						px: { min: 0, max: 1000, step: 1 },
					} }
				/>

				<ResponsiveSpacingControl
					label={ __( 'Padding', 'gslider-blocks' ) }
					deviceType={ deviceType }
					onChangeDeviceType={ ( value ) =>
						setAttributes( { deviceType: value } )
					}
					units={ logoPaddingUnits }
					onChangeUnits={ ( value ) =>
						setAttributes( { logoPaddingUnits: value } )
					}
					desktopSpacing={ logoPaddingDesktop }
					onChangeDesktopSpacing={ ( value ) =>
						setAttributes( { logoPaddingDesktop: value } )
					}
					desktopSpacingStyle={ ( value ) =>
						setAttributes( { logoPaddingDesktopCssStyle: value } )
					}
					tabletSpacing={ logoPaddingTablet }
					onChangeTabletSpacing={ ( value ) =>
						setAttributes( { logoPaddingTablet: value } )
					}
					tabletSpacingStyle={ ( value ) =>
						setAttributes( { logoPaddingTabletCssStyle: value } )
					}
					mobileSpacing={ logoPaddingMobile }
					onChangeMobileSpacing={ ( value ) =>
						setAttributes( { logoPaddingMobile: value } )
					}
					mobileSpacingStyle={ ( value ) =>
						setAttributes( { logoPaddingMobileCssStyle: value } )
					}
					isLinked={ logoPaddingLink }
					onChangeLink={ ( value ) =>
						setAttributes( { logoPaddingLink: value } )
					}
				/>

				<BackgroundControl
					label={ __( 'Background', 'gslider-blocks' ) }
					deviceType={ deviceType }
					normalBackgroundType={ logoNormalBackgroundType }
					setNormalBackgroundType={ ( value ) =>
						setAttributes( { logoNormalBackgroundType: value } )
					}
					normalClassicColor={ logoNormalClassicColor }
					setNormalClassicColor={ ( value ) =>
						setAttributes( { logoNormalClassicColor: value } )
					}
					normalGradientColor={ logoNormalGradientColor }
					setNormalGradientColor={ ( value ) =>
						setAttributes( { logoNormalGradientColor: value } )
					}
					normalCustomGradientSwitcher={
						logoNormalCustomGradientSwitcher
					}
					setNormalCustomGradientSwitcher={ ( value ) =>
						setAttributes( {
							logoNormalCustomGradientSwitcher: value,
						} )
					}
					normalCustomGradientInputValue={
						logoNormalCustomGradientInputValue
					}
					setNormalCustomGradientInputValue={ ( value ) =>
						setAttributes( {
							logoNormalCustomGradientInputValue: value,
						} )
					}
					normalBackgroundImageUrl={ logoNormalBackgroundImageUrl }
					setNormalBackgroundImageUrl={ ( value ) =>
						setAttributes( { logoNormalBackgroundImageUrl: value } )
					}
					setNormalBackgroundImageAlt={ () => {} }
					setNormalBackgroundImageID={ () => {} }
					normalBackgroundImagePosition={
						logoNormalBackgroundImagePosition
					}
					setNormalBackgroundImagePosition={ ( value ) =>
						setAttributes( {
							logoNormalBackgroundImagePosition: value,
						} )
					}
					normalBackgroundImageAttachment={
						logoNormalBackgroundImageAttachment
					}
					setNormalBackgroundImageAttachment={ ( value ) =>
						setAttributes( {
							logoNormalBackgroundImageAttachment: value,
						} )
					}
					normalBackgroundImageRepeat={
						logoNormalBackgroundImageRepeat
					}
					setNormalBackgroundImageRepeat={ ( value ) =>
						setAttributes( {
							logoNormalBackgroundImageRepeat: value,
						} )
					}
					normalBackgroundImageSize={ logoNormalBackgroundImageSize }
					setNormalBackgroundImageSize={ ( value ) =>
						setAttributes( {
							logoNormalBackgroundImageSize: value,
						} )
					}
					hoverBackgroundType={ logoHoverBackgroundType }
					setHoverBackgroundType={ ( value ) =>
						setAttributes( { logoHoverBackgroundType: value } )
					}
					hoverClassicColor={ logoHoverClassicColor }
					setHoverClassicColor={ ( value ) =>
						setAttributes( { logoHoverClassicColor: value } )
					}
					hoverGradientColor={ logoHoverGradientColor }
					setHoverGradientColor={ ( value ) =>
						setAttributes( { logoHoverGradientColor: value } )
					}
					hoverCustomGradientSwitcher={
						logoHoverCustomGradientSwitcher
					}
					setHoverCustomGradientSwitcher={ ( value ) =>
						setAttributes( {
							logoHoverCustomGradientSwitcher: value,
						} )
					}
					hoverCustomGradientInputValue={
						logoHoverCustomGradientInputValue
					}
					setHoverCustomGradientInputValue={ ( value ) =>
						setAttributes( {
							logoHoverCustomGradientInputValue: value,
						} )
					}
					hoverBackgroundImageUrl={ logoHoverBackgroundImageUrl }
					setHoverBackgroundImageUrl={ ( value ) =>
						setAttributes( { logoHoverBackgroundImageUrl: value } )
					}
					setHoverBackgroundImageAlt={ () => {} }
					setHoverBackgroundImageID={ () => {} }
					hoverBackgroundImagePosition={
						logoHoverBackgroundImagePosition
					}
					setHoverBackgroundImagePosition={ ( value ) =>
						setAttributes( {
							logoHoverBackgroundImagePosition: value,
						} )
					}
					hoverBackgroundImageAttachment={
						logoHoverBackgroundImageAttachment
					}
					setHoverBackgroundImageAttachment={ ( value ) =>
						setAttributes( {
							logoHoverBackgroundImageAttachment: value,
						} )
					}
					hoverBackgroundImageRepeat={
						logoHoverBackgroundImageRepeat
					}
					setHoverBackgroundImageRepeat={ ( value ) =>
						setAttributes( {
							logoHoverBackgroundImageRepeat: value,
						} )
					}
					hoverBackgroundImageSize={ logoHoverBackgroundImageSize }
					setHoverBackgroundImageSize={ ( value ) =>
						setAttributes( { logoHoverBackgroundImageSize: value } )
					}
					setAttributes={ setAttributes }
				/>

				<SelectControls
					label={ __( 'Border Style', 'gslider-blocks' ) }
					options={ BORDER_STYLES }
					value={ logoBorder }
					onChange={ ( value ) =>
						setAttributes( { logoBorder: value } )
					}
				/>

				<SwitcherControl
					label={ __( 'Border Color', 'gslider-blocks' ) }
					options={ NORMAL_HOVER }
					value={ logoBorderColorSwitcher }
					onChange={ ( value ) =>
						setAttributes( { logoBorderColorSwitcher: value } )
					}
				/>

				{ logoBorderColorSwitcher === 'normal' && (
					<ColorControl
						label={ __( 'Normal Color', 'gslider-blocks' ) }
						color={ logoBorderColor }
						onChangeColor={ ( value ) =>
							setAttributes( { logoBorderColor: value } )
						}
					/>
				) }

				{ logoBorderColorSwitcher === 'hover' && (
					<ColorControl
						label={ __( 'Hover Color', 'gslider-blocks' ) }
						color={ logoBorderHoverColor }
						onChangeColor={ ( value ) =>
							setAttributes( { logoBorderHoverColor: value } )
						}
					/>
				) }

				<ResponsiveSpacingControl
					label={ __( 'Border', 'gslider-blocks' ) }
					deviceType={ deviceType }
					onChangeDeviceType={ ( value ) =>
						setAttributes( { deviceType: value } )
					}
					units={ logoBorderUnits }
					onChangeUnits={ ( value ) =>
						setAttributes( { logoBorderUnits: value } )
					}
					desktopSpacing={ logoBorderDesktop }
					onChangeDesktopSpacing={ ( value ) =>
						setAttributes( { logoBorderDesktop: value } )
					}
					desktopSpacingStyle={ ( value ) =>
						setAttributes( { logoBorderDesktopCssStyle: value } )
					}
					tabletSpacing={ logoBorderTablet }
					onChangeTabletSpacing={ ( value ) =>
						setAttributes( { logoBorderTablet: value } )
					}
					tabletSpacingStyle={ ( value ) =>
						setAttributes( { logoBorderTabletCssStyle: value } )
					}
					mobileSpacing={ logoBorderMobile }
					onChangeMobileSpacing={ ( value ) =>
						setAttributes( { logoBorderMobile: value } )
					}
					mobileSpacingStyle={ ( value ) =>
						setAttributes( { logoBorderMobileCssStyle: value } )
					}
					isLinked={ logoBorderLink }
					onChangeLink={ ( value ) =>
						setAttributes( { logoBorderLink: value } )
					}
				/>

				<ResponsiveSpacingControl
					label={ __( 'Border Radius', 'gslider-blocks' ) }
					deviceType={ deviceType }
					onChangeDeviceType={ ( value ) =>
						setAttributes( { deviceType: value } )
					}
					units={ logoBorderRadiusUnits }
					onChangeUnits={ ( value ) =>
						setAttributes( { logoBorderRadiusUnits: value } )
					}
					desktopSpacing={ logoBorderRadiusDesktop }
					onChangeDesktopSpacing={ ( value ) =>
						setAttributes( { logoBorderRadiusDesktop: value } )
					}
					desktopSpacingStyle={ ( value ) =>
						setAttributes( {
							logoBorderRadiusDesktopCssStyle: value,
						} )
					}
					tabletSpacing={ logoBorderRadiusTablet }
					onChangeTabletSpacing={ ( value ) =>
						setAttributes( { logoBorderRadiusTablet: value } )
					}
					tabletSpacingStyle={ ( value ) =>
						setAttributes( {
							logoBorderRadiusTabletCssStyle: value,
						} )
					}
					mobileSpacing={ logoBorderRadiusMobile }
					onChangeMobileSpacing={ ( value ) =>
						setAttributes( { logoBorderRadiusMobile: value } )
					}
					mobileSpacingStyle={ ( value ) =>
						setAttributes( {
							logoBorderRadiusMobileCssStyle: value,
						} )
					}
					isLinked={ logoBorderRadiusLink }
					onChangeLink={ ( value ) =>
						setAttributes( { logoBorderRadiusLink: value } )
					}
				/>

				<SwitcherControl
					label={ __( 'Box Shadow', 'gslider-blocks' ) }
					options={ NORMAL_HOVER }
					value={ logoBoxShadowValuesSwitcher }
					onChange={ ( value ) =>
						setAttributes( { logoBoxShadowValuesSwitcher: value } )
					}
				/>

				{ logoBoxShadowValuesSwitcher === 'normal' && (
					<BoxShadowSettingsControl
						label={ __( 'Normal Shadow', 'gslider-blocks' ) }
						onBoxShadowChange={ ( value ) =>
							setAttributes( { logoBoxShadowValues: value } )
						}
						initialShadowValue={ logoBoxShadowValues }
						onBoxShadowStyleChange={ ( value ) =>
							setAttributes( { logoBoxShadowCssValue: value } )
						}
					/>
				) }

				{ logoBoxShadowValuesSwitcher === 'hover' && (
					<BoxShadowSettingsControl
						label={ __( 'Hover Shadow', 'gslider-blocks' ) }
						onBoxShadowChange={ ( value ) =>
							setAttributes( { logoBoxShadowHoverValues: value } )
						}
						initialShadowValue={ logoBoxShadowHoverValues }
						onBoxShadowStyleChange={ ( value ) =>
							setAttributes( {
								logoBoxShadowHoverCssValue: value,
							} )
						}
					/>
				) }
			</PanelBody>

			{ showCaption?.[ deviceType ] && (
				<PanelBody
					title={ __( 'Caption', 'gslider-blocks' ) }
					opened={ openPanels.styles === 'caption' }
					onToggle={ () => togglePanel( 'styles', 'caption' ) }
				>
					<ResponsiveTypographyControl
						fontFamily={ logoCaptionFontFamily }
						onChangeFontFamily={ ( value ) =>
							setAttributes( { logoCaptionFontFamily: value } )
						}
						fontSize={ logoCaptionFontSize }
						onChangeFontSize={ ( value ) =>
							setAttributes( { logoCaptionFontSize: value } )
						}
						fontSizeUnits={ logoCaptionFontSizeUnits }
						onChangeFontSizeUnit={ ( value ) =>
							setAttributes( { logoCaptionFontSizeUnits: value } )
						}
						fontWeight={ logoCaptionFontWeight }
						onChangeFontWeight={ ( value ) =>
							setAttributes( { logoCaptionFontWeight: value } )
						}
						fontStyle={ logoCaptionFontStyle }
						onChangeFontStyle={ ( value ) =>
							setAttributes( { logoCaptionFontStyle: value } )
						}
						textTransform={ logoCaptionTextTransform }
						onChangeTextTransform={ ( value ) =>
							setAttributes( { logoCaptionTextTransform: value } )
						}
						textDecoration={ logoCaptionTextDecoration }
						onChangeTextDecoration={ ( value ) =>
							setAttributes( {
								logoCaptionTextDecoration: value,
							} )
						}
						lineHeight={ logoCaptionLineHeight }
						onChangeLineHeight={ ( value ) =>
							setAttributes( { logoCaptionLineHeight: value } )
						}
						lineHeightUnits={ logoCaptionLineHeightUnits }
						onChangeLineHeightUnit={ ( value ) =>
							setAttributes( {
								logoCaptionLineHeightUnits: value,
							} )
						}
						letterSpacing={ logoCaptionLetterSpacing }
						onChangeLetterSpacing={ ( value ) =>
							setAttributes( { logoCaptionLetterSpacing: value } )
						}
						letterSpacingUnits={ logoCaptionLetterSpacingUnits }
						onChangeLetterSpacingUnit={ ( value ) =>
							setAttributes( {
								logoCaptionLetterSpacingUnits: value,
							} )
						}
						wordSpacing={ logoCaptionWordSpacing }
						onChangeWordSpacing={ ( value ) =>
							setAttributes( { logoCaptionWordSpacing: value } )
						}
						wordSpacingUnits={ logoCaptionWordSpacingUnits }
						onChangeWordSpacingUnit={ ( value ) =>
							setAttributes( {
								logoCaptionWordSpacingUnits: value,
							} )
						}
						deviceType={ deviceType }
					/>

					<SwitcherControl
						label={ __( 'Color', 'gslider-blocks' ) }
						options={ NORMAL_HOVER }
						value={ logoCaptionColorSwitcher }
						onChange={ ( value ) =>
							setAttributes( { logoCaptionColorSwitcher: value } )
						}
					/>

					{ logoCaptionColorSwitcher === 'normal' && (
						<ColorControl
							label={ __( 'Normal Color', 'gslider-blocks' ) }
							color={ logoCaptionColor }
							onChangeColor={ ( value ) =>
								setAttributes( { logoCaptionColor: value } )
							}
							defaultColor=""
						/>
					) }

					{ logoCaptionColorSwitcher === 'hover' && (
						<ColorControl
							label={ __( 'Hover Color', 'gslider-blocks' ) }
							color={ logoCaptionColorHover }
							onChangeColor={ ( value ) =>
								setAttributes( {
									logoCaptionColorHover: value,
								} )
							}
							defaultColor=""
						/>
					) }

					<BackgroundControl
						label={ __( 'Background Color', 'gslider-blocks' ) }
						normalBackgroundType={ logoCaptionNormalBackgroundType }
						setNormalBackgroundType={ ( value ) =>
							setAttributes( {
								logoCaptionNormalBackgroundType: value,
							} )
						}
						normalClassicColor={ logoCaptionNormalClassicColor }
						setNormalClassicColor={ ( value ) =>
							setAttributes( {
								logoCaptionNormalClassicColor: value,
							} )
						}
						normalGradientColor={ logoCaptionNormalGradientColor }
						setNormalGradientColor={ ( value ) =>
							setAttributes( {
								logoCaptionNormalGradientColor: value,
							} )
						}
						normalCustomGradientSwitcher={
							logoCaptionNormalCustomGradientSwitcher
						}
						setNormalCustomGradientSwitcher={ ( value ) =>
							setAttributes( {
								logoCaptionNormalCustomGradientSwitcher: value,
							} )
						}
						normalCustomGradientInputValue={
							logoCaptionNormalCustomGradientInputValue
						}
						setNormalCustomGradientInputValue={ ( value ) =>
							setAttributes( {
								logoCaptionNormalCustomGradientInputValue:
									value,
							} )
						}
						normalClassicDefaultColor={ '#00000075' }
						hoverBackgroundType={ logoCaptionHoverBackgroundType }
						setHoverBackgroundType={ ( value ) =>
							setAttributes( {
								logoCaptionHoverBackgroundType: value,
							} )
						}
						hoverClassicColor={ logoCaptionHoverClassicColor }
						setHoverClassicColor={ ( value ) =>
							setAttributes( {
								logoCaptionHoverClassicColor: value,
							} )
						}
						hoverGradientColor={ logoCaptionHoverGradientColor }
						setHoverGradientColor={ ( value ) =>
							setAttributes( {
								logoCaptionHoverGradientColor: value,
							} )
						}
						hoverCustomGradientSwitcher={
							logoCaptionHoverCustomGradientSwitcher
						}
						setHoverCustomGradientSwitcher={ ( value ) =>
							setAttributes( {
								logoCaptionHoverCustomGradientSwitcher: value,
							} )
						}
						hoverCustomGradientInputValue={
							logoCaptionHoverCustomGradientInputValue
						}
						setHoverCustomGradientInputValue={ ( value ) =>
							setAttributes( {
								logoCaptionHoverCustomGradientInputValue: value,
							} )
						}
						hoverClassicDefaultColor={ '' }
						isBackgroundImage={ false }
					/>

					<SelectControls
						label={ __( 'Border Style', 'gslider-blocks' ) }
						options={ BORDER_STYLES }
						value={ logoCaptionBorder }
						onChange={ ( value ) =>
							setAttributes( { logoCaptionBorder: value } )
						}
					/>

					<SwitcherControl
						label={ __( 'Border Color', 'gslider-blocks' ) }
						options={ NORMAL_HOVER }
						value={ logoCaptionBorderColorSwitcher }
						onChange={ ( value ) =>
							setAttributes( {
								logoCaptionBorderColorSwitcher: value,
							} )
						}
					/>

					{ logoCaptionBorderColorSwitcher === 'normal' && (
						<ColorControl
							label={ __( 'Normal Color', 'gslider-blocks' ) }
							color={ logoCaptionBorderColor }
							onChangeColor={ ( value ) =>
								setAttributes( {
									logoCaptionBorderColor: value,
								} )
							}
						/>
					) }

					{ logoCaptionBorderColorSwitcher === 'hover' && (
						<ColorControl
							label={ __( 'Hover Color', 'gslider-blocks' ) }
							color={ logoCaptionBorderHoverColor }
							onChangeColor={ ( value ) =>
								setAttributes( {
									logoCaptionBorderHoverColor: value,
								} )
							}
						/>
					) }

					<ResponsiveSpacingControl
						label={ __( 'Border', 'gslider-blocks' ) }
						deviceType={ deviceType }
						onChangeDeviceType={ ( value ) =>
							setAttributes( { deviceType: value } )
						}
						units={ logoCaptionBorderUnits }
						onChangeUnits={ ( value ) =>
							setAttributes( { logoCaptionBorderUnits: value } )
						}
						desktopSpacing={ logoCaptionBorderDesktop }
						onChangeDesktopSpacing={ ( value ) =>
							setAttributes( { logoCaptionBorderDesktop: value } )
						}
						desktopSpacingStyle={ ( value ) =>
							setAttributes( {
								logoCaptionBorderDesktopCssStyle: value,
							} )
						}
						tabletSpacing={ logoCaptionBorderTablet }
						onChangeTabletSpacing={ ( value ) =>
							setAttributes( { logoCaptionBorderTablet: value } )
						}
						tabletSpacingStyle={ ( value ) =>
							setAttributes( {
								logoCaptionBorderTabletCssStyle: value,
							} )
						}
						mobileSpacing={ logoCaptionBorderMobile }
						onChangeMobileSpacing={ ( value ) =>
							setAttributes( { logoCaptionBorderMobile: value } )
						}
						mobileSpacingStyle={ ( value ) =>
							setAttributes( {
								logoCaptionBorderMobileCssStyle: value,
							} )
						}
						isLinked={ logoCaptionBorderLink }
						onChangeLink={ ( value ) =>
							setAttributes( { logoCaptionBorderLink: value } )
						}
					/>

					<ResponsiveSpacingControl
						label={ __( 'Border Radius', 'gslider-blocks' ) }
						deviceType={ deviceType }
						onChangeDeviceType={ ( value ) =>
							setAttributes( { deviceType: value } )
						}
						units={ logoCaptionBorderRadiusUnits }
						onChangeUnits={ ( value ) =>
							setAttributes( {
								logoCaptionBorderRadiusUnits: value,
							} )
						}
						desktopSpacing={ logoCaptionBorderRadiusDesktop }
						onChangeDesktopSpacing={ ( value ) =>
							setAttributes( {
								logoCaptionBorderRadiusDesktop: value,
							} )
						}
						desktopSpacingStyle={ ( value ) =>
							setAttributes( {
								logoCaptionBorderRadiusDesktopCssStyle: value,
							} )
						}
						tabletSpacing={ logoCaptionBorderRadiusTablet }
						onChangeTabletSpacing={ ( value ) =>
							setAttributes( {
								logoCaptionBorderRadiusTablet: value,
							} )
						}
						tabletSpacingStyle={ ( value ) =>
							setAttributes( {
								logoCaptionBorderRadiusTabletCssStyle: value,
							} )
						}
						mobileSpacing={ logoCaptionBorderRadiusMobile }
						onChangeMobileSpacing={ ( value ) =>
							setAttributes( {
								logoCaptionBorderRadiusMobile: value,
							} )
						}
						mobileSpacingStyle={ ( value ) =>
							setAttributes( {
								logoCaptionBorderRadiusMobileCssStyle: value,
							} )
						}
						isLinked={ logoCaptionBorderRadiusLink }
						onChangeLink={ ( value ) =>
							setAttributes( {
								logoCaptionBorderRadiusLink: value,
							} )
						}
					/>

					<ResponsiveSpacingControl
						label={ __( 'Padding', 'gslider-blocks' ) }
						deviceType={ deviceType }
						onChangeDeviceType={ ( value ) =>
							setAttributes( { deviceType: value } )
						}
						units={ logoCaptionPaddingUnits }
						onChangeUnits={ ( value ) =>
							setAttributes( { logoCaptionPaddingUnits: value } )
						}
						desktopSpacing={ logoCaptionPaddingDesktop }
						onChangeDesktopSpacing={ ( value ) =>
							setAttributes( {
								logoCaptionPaddingDesktop: value,
							} )
						}
						desktopSpacingStyle={ ( value ) =>
							setAttributes( {
								logoCaptionPaddingDesktopCssStyle: value,
							} )
						}
						tabletSpacing={ logoCaptionPaddingTablet }
						onChangeTabletSpacing={ ( value ) =>
							setAttributes( { logoCaptionPaddingTablet: value } )
						}
						tabletSpacingStyle={ ( value ) =>
							setAttributes( {
								logoCaptionPaddingTabletCssStyle: value,
							} )
						}
						mobileSpacing={ logoCaptionPaddingMobile }
						onChangeMobileSpacing={ ( value ) =>
							setAttributes( { logoCaptionPaddingMobile: value } )
						}
						mobileSpacingStyle={ ( value ) =>
							setAttributes( {
								logoCaptionPaddingMobileCssStyle: value,
							} )
						}
						isLinked={ logoCaptionPaddingLink }
						onChangeLink={ ( value ) =>
							setAttributes( { logoCaptionPaddingLink: value } )
						}
					/>
				</PanelBody>
			) }

			{ showTooltip && (
				<PanelBody
					title={ __( 'Tooltip', 'gslider-blocks' ) }
					opened={ openPanels.styles === 'tooltip' }
					onToggle={ () => togglePanel( 'styles', 'tooltip' ) }
				>
					<ResponsiveTypographyControl
						fontFamily={ logoTooltipFontFamily }
						onChangeFontFamily={ ( value ) =>
							setAttributes( { logoTooltipFontFamily: value } )
						}
						fontSize={ logoTooltipFontSize }
						onChangeFontSize={ ( value ) =>
							setAttributes( { logoTooltipFontSize: value } )
						}
						fontSizeUnits={ logoTooltipFontSizeUnits }
						onChangeFontSizeUnit={ ( value ) =>
							setAttributes( { logoTooltipFontSizeUnits: value } )
						}
						fontWeight={ logoTooltipFontWeight }
						onChangeFontWeight={ ( value ) =>
							setAttributes( { logoTooltipFontWeight: value } )
						}
						fontStyle={ logoTooltipFontStyle }
						onChangeFontStyle={ ( value ) =>
							setAttributes( { logoTooltipFontStyle: value } )
						}
						textTransform={ logoTooltipTextTransform }
						onChangeTextTransform={ ( value ) =>
							setAttributes( { logoTooltipTextTransform: value } )
						}
						textDecoration={ logoTooltipTextDecoration }
						onChangeTextDecoration={ ( value ) =>
							setAttributes( {
								logoTooltipTextDecoration: value,
							} )
						}
						lineHeight={ logoTooltipLineHeight }
						onChangeLineHeight={ ( value ) =>
							setAttributes( { logoTooltipLineHeight: value } )
						}
						lineHeightUnits={ logoTooltipLineHeightUnits }
						onChangeLineHeightUnit={ ( value ) =>
							setAttributes( {
								logoTooltipLineHeightUnits: value,
							} )
						}
						letterSpacing={ logoTooltipLetterSpacing }
						onChangeLetterSpacing={ ( value ) =>
							setAttributes( { logoTooltipLetterSpacing: value } )
						}
						letterSpacingUnits={ logoTooltipLetterSpacingUnits }
						onChangeLetterSpacingUnit={ ( value ) =>
							setAttributes( {
								logoTooltipLetterSpacingUnits: value,
							} )
						}
						wordSpacing={ logoTooltipWordSpacing }
						onChangeWordSpacing={ ( value ) =>
							setAttributes( { logoTooltipWordSpacing: value } )
						}
						wordSpacingUnits={ logoTooltipWordSpacingUnits }
						onChangeWordSpacingUnit={ ( value ) =>
							setAttributes( {
								logoTooltipWordSpacingUnits: value,
							} )
						}
						deviceType={ deviceType }
					/>

					<ColorControl
						label={ __( 'Text Color', 'gslider-blocks' ) }
						color={ logoTooltipColor }
						onChangeColor={ ( value ) =>
							setAttributes( { logoTooltipColor: value } )
						}
						defaultColor=""
					/>

					<ColorControl
						label={ __( 'Background Color', 'gslider-blocks' ) }
						color={ logoTooltipBgColor }
						onChangeColor={ ( value ) =>
							setAttributes( { logoTooltipBgColor: value } )
						}
						defaultColor=""
					/>

					<SelectControls
						label={ __( 'Border Style', 'gslider-blocks' ) }
						options={ BORDER_STYLES }
						value={ logoTooltipBorder }
						onChange={ ( value ) =>
							setAttributes( { logoTooltipBorder: value } )
						}
					/>

					<ColorControl
						label={ __( 'Border Color', 'gslider-blocks' ) }
						color={ logoTooltipBorderColor }
						onChangeColor={ ( value ) =>
							setAttributes( { logoTooltipBorderColor: value } )
						}
					/>

					<ResponsiveSpacingControl
						label={ __( 'Border', 'gslider-blocks' ) }
						deviceType={ deviceType }
						onChangeDeviceType={ ( value ) =>
							setAttributes( { deviceType: value } )
						}
						units={ logoTooltipBorderUnits }
						onChangeUnits={ ( value ) =>
							setAttributes( { logoTooltipBorderUnits: value } )
						}
						desktopSpacing={ logoTooltipBorderDesktop }
						onChangeDesktopSpacing={ ( value ) =>
							setAttributes( { logoTooltipBorderDesktop: value } )
						}
						desktopSpacingStyle={ ( value ) =>
							setAttributes( {
								logoTooltipBorderDesktopCssStyle: value,
							} )
						}
						tabletSpacing={ logoTooltipBorderTablet }
						onChangeTabletSpacing={ ( value ) =>
							setAttributes( { logoTooltipBorderTablet: value } )
						}
						tabletSpacingStyle={ ( value ) =>
							setAttributes( {
								logoTooltipBorderTabletCssStyle: value,
							} )
						}
						mobileSpacing={ logoTooltipBorderMobile }
						onChangeMobileSpacing={ ( value ) =>
							setAttributes( { logoTooltipBorderMobile: value } )
						}
						mobileSpacingStyle={ ( value ) =>
							setAttributes( {
								logoTooltipBorderMobileCssStyle: value,
							} )
						}
						isLinked={ logoTooltipBorderLink }
						onChangeLink={ ( value ) =>
							setAttributes( { logoTooltipBorderLink: value } )
						}
					/>

					<ResponsiveSpacingControl
						label={ __( 'Border Radius', 'gslider-blocks' ) }
						deviceType={ deviceType }
						onChangeDeviceType={ ( value ) =>
							setAttributes( { deviceType: value } )
						}
						units={ logoTooltipBorderRadiusUnits }
						onChangeUnits={ ( value ) =>
							setAttributes( {
								logoTooltipBorderRadiusUnits: value,
							} )
						}
						desktopSpacing={ logoTooltipBorderRadiusDesktop }
						onChangeDesktopSpacing={ ( value ) =>
							setAttributes( {
								logoTooltipBorderRadiusDesktop: value,
							} )
						}
						desktopSpacingStyle={ ( value ) =>
							setAttributes( {
								logoTooltipBorderRadiusDesktopCssStyle: value,
							} )
						}
						tabletSpacing={ logoTooltipBorderRadiusTablet }
						onChangeTabletSpacing={ ( value ) =>
							setAttributes( {
								logoTooltipBorderRadiusTablet: value,
							} )
						}
						tabletSpacingStyle={ ( value ) =>
							setAttributes( {
								logoTooltipBorderRadiusTabletCssStyle: value,
							} )
						}
						mobileSpacing={ logoTooltipBorderRadiusMobile }
						onChangeMobileSpacing={ ( value ) =>
							setAttributes( {
								logoTooltipBorderRadiusMobile: value,
							} )
						}
						mobileSpacingStyle={ ( value ) =>
							setAttributes( {
								logoTooltipBorderRadiusMobileCssStyle: value,
							} )
						}
						isLinked={ logoTooltipBorderRadiusLink }
						onChangeLink={ ( value ) =>
							setAttributes( {
								logoTooltipBorderRadiusLink: value,
							} )
						}
					/>

					<ResponsiveSpacingControl
						label={ __( 'Padding', 'gslider-blocks' ) }
						deviceType={ deviceType }
						onChangeDeviceType={ ( value ) =>
							setAttributes( { deviceType: value } )
						}
						units={ logoTooltipPaddingUnits }
						onChangeUnits={ ( value ) =>
							setAttributes( { logoTooltipPaddingUnits: value } )
						}
						desktopSpacing={ logoTooltipPaddingDesktop }
						onChangeDesktopSpacing={ ( value ) =>
							setAttributes( {
								logoTooltipPaddingDesktop: value,
							} )
						}
						desktopSpacingStyle={ ( value ) =>
							setAttributes( {
								logoTooltipPaddingDesktopCssStyle: value,
							} )
						}
						tabletSpacing={ logoTooltipPaddingTablet }
						onChangeTabletSpacing={ ( value ) =>
							setAttributes( { logoTooltipPaddingTablet: value } )
						}
						tabletSpacingStyle={ ( value ) =>
							setAttributes( {
								logoTooltipPaddingTabletCssStyle: value,
							} )
						}
						mobileSpacing={ logoTooltipPaddingMobile }
						onChangeMobileSpacing={ ( value ) =>
							setAttributes( { logoTooltipPaddingMobile: value } )
						}
						mobileSpacingStyle={ ( value ) =>
							setAttributes( {
								logoTooltipPaddingMobileCssStyle: value,
							} )
						}
						isLinked={ logoTooltipPaddingLink }
						onChangeLink={ ( value ) =>
							setAttributes( { logoTooltipPaddingLink: value } )
						}
					/>

					<ResponsiveRangeControl
						label={ __( 'Top Position', 'gslider-blocks' ) }
						rangeValue={ logoTooltipTopPosition }
						onChangeValue={ ( value ) =>
							setAttributes( { logoTooltipTopPosition: value } )
						}
						onUnitChange={ ( value ) =>
							setAttributes( {
								logoTooltipTopPositionUnits: value,
							} )
						}
						deviceType={ deviceType }
						units={ logoTooltipTopPositionUnits }
						resetFallbackValue={ {
							'%': '50',
						} }
						unitBounds={ {
							'%': { min: 0, max: 100, step: 1 },
							px: { min: 0, max: 500, step: 1 },
						} }
					/>

					<ResponsiveRangeControl
						label={ __( 'Left Position', 'gslider-blocks' ) }
						rangeValue={ logoTooltipLeftPosition }
						onChangeValue={ ( value ) =>
							setAttributes( { logoTooltipLeftPosition: value } )
						}
						onUnitChange={ ( value ) =>
							setAttributes( {
								logoTooltipLeftPositionUnits: value,
							} )
						}
						deviceType={ deviceType }
						units={ logoTooltipLeftPositionUnits }
						resetFallbackValue={ {
							'%': '50',
						} }
						unitBounds={ {
							'%': { min: 0, max: 100, step: 1 },
							px: { min: 0, max: 500, step: 1 },
						} }
					/>
				</PanelBody>
			) }

			{ layoutRows !== 2 && showNavigation?.[ deviceType ] && (
				<PanelBody
					title={ __( 'Navigation', 'gslider-blocks' ) }
					opened={ openPanels.styles === 'navigation' }
					onToggle={ () => togglePanel( 'styles', 'navigation' ) }
				>
					<ResponsiveRangeControl
						label={ __( 'Icon Size', 'gslider-blocks' ) }
						rangeValue={ navigationArrowSize }
						onChangeValue={ ( value ) =>
							setAttributes( { navigationArrowSize: value } )
						}
						onUnitChange={ ( value ) =>
							setAttributes( { navigationArrowSizeUnits: value } )
						}
						deviceType={ deviceType }
						units={ navigationArrowSizeUnits }
						resetFallbackValue={ {
							px: '16',
							'%': '5',
							vh: '',
							vw: '',
							em: '1',
							rem: '1',
						} }
						unitBounds={ {
							px: { min: 0, max: 200, step: 1 },
						} }
					/>

					<ResponsiveRangeControl
						label={ __( 'Width', 'gslider-blocks' ) }
						rangeValue={ navigationArrowWidth }
						onChangeValue={ ( value ) =>
							setAttributes( { navigationArrowWidth: value } )
						}
						onUnitChange={ ( value ) =>
							setAttributes( {
								navigationArrowWidthUnits: value,
							} )
						}
						deviceType={ deviceType }
						units={ navigationArrowWidthUnits }
						resetFallbackValue={ {
							px: '46',
							'%': '5',
							vh: '',
							vw: '',
							em: '2.875',
							rem: '2.875',
						} }
						unitBounds={ {
							px: { min: 0, max: 200, step: 1 },
						} }
					/>
					<ResponsiveRangeControl
						label={ __( 'Height', 'gslider-blocks' ) }
						rangeValue={ navigationArrowHeight }
						onChangeValue={ ( value ) =>
							setAttributes( { navigationArrowHeight: value } )
						}
						onUnitChange={ ( value ) =>
							setAttributes( {
								navigationArrowHeightUnits: value,
							} )
						}
						deviceType={ deviceType }
						units={ navigationArrowHeightUnits }
						resetFallbackValue={ {
							px: '46',
							'%': '5',
							vh: '',
							vw: '',
							em: '2.875',
							rem: '2.875',
						} }
						unitBounds={ {
							px: { min: 0, max: 200, step: 1 },
						} }
					/>

					<SwitcherControl
						label={ __( 'Icon Color', 'gslider-blocks' ) }
						options={ NORMAL_HOVER }
						value={ navigationArrowColorSwitcher }
						onChange={ ( value ) =>
							setAttributes( {
								navigationArrowColorSwitcher: value,
							} )
						}
					/>

					{ navigationArrowColorSwitcher === 'normal' && (
						<ColorControl
							label={ __( 'Normal Color', 'gslider-blocks' ) }
							color={ navigationArrowColor }
							onChangeColor={ ( value ) =>
								setAttributes( { navigationArrowColor: value } )
							}
							defaultColor="#333333"
						/>
					) }

					{ navigationArrowColorSwitcher === 'hover' && (
						<ColorControl
							label={ __( 'Hover Color', 'gslider-blocks' ) }
							color={ navigationArrowColorHover }
							onChangeColor={ ( value ) =>
								setAttributes( {
									navigationArrowColorHover: value,
								} )
							}
						/>
					) }

					<BackgroundControl
						label={ __( 'Background Color', 'gslider-blocks' ) }
						normalBackgroundType={
							navigationArrowNormalBackgroundType
						}
						setNormalBackgroundType={ ( value ) =>
							setAttributes( {
								navigationArrowNormalBackgroundType: value,
							} )
						}
						normalClassicColor={ navigationArrowNormalClassicColor }
						setNormalClassicColor={ ( value ) =>
							setAttributes( {
								navigationArrowNormalClassicColor: value,
							} )
						}
						normalGradientColor={
							navigationArrowNormalGradientColor
						}
						setNormalGradientColor={ ( value ) =>
							setAttributes( {
								navigationArrowNormalGradientColor: value,
							} )
						}
						normalCustomGradientSwitcher={
							navigationArrowNormalCustomGradientSwitcher
						}
						setNormalCustomGradientSwitcher={ ( value ) =>
							setAttributes( {
								navigationArrowNormalCustomGradientSwitcher:
									value,
							} )
						}
						normalCustomGradientInputValue={
							navigationArrowNormalCustomGradientInputValue
						}
						setNormalCustomGradientInputValue={ ( value ) =>
							setAttributes( {
								navigationArrowNormalCustomGradientInputValue:
									value,
							} )
						}
						normalClassicDefaultColor={ '#d2d2d2c7' }
						hoverBackgroundType={
							navigationArrowHoverBackgroundType
						}
						setHoverBackgroundType={ ( value ) =>
							setAttributes( {
								navigationArrowHoverBackgroundType: value,
							} )
						}
						hoverClassicColor={ navigationArrowHoverClassicColor }
						setHoverClassicColor={ ( value ) =>
							setAttributes( {
								navigationArrowHoverClassicColor: value,
							} )
						}
						hoverGradientColor={ navigationArrowHoverGradientColor }
						setHoverGradientColor={ ( value ) =>
							setAttributes( {
								navigationArrowHoverGradientColor: value,
							} )
						}
						hoverCustomGradientSwitcher={
							navigationArrowHoverCustomGradientSwitcher
						}
						setHoverCustomGradientSwitcher={ ( value ) =>
							setAttributes( {
								navigationArrowHoverCustomGradientSwitcher:
									value,
							} )
						}
						hoverCustomGradientInputValue={
							navigationArrowHoverCustomGradientInputValue
						}
						setHoverCustomGradientInputValue={ ( value ) =>
							setAttributes( {
								navigationArrowHoverCustomGradientInputValue:
									value,
							} )
						}
						hoverClassicDefaultColor={ '#787878b8' }
						isBackgroundImage={ false }
					/>

					<SelectControls
						label={ __( 'Border Style', 'gslider-blocks' ) }
						options={ BORDER_STYLES }
						value={ navigationArrowBorder }
						onChange={ ( value ) =>
							setAttributes( { navigationArrowBorder: value } )
						}
					/>

					<SwitcherControl
						label={ __( 'Border Color', 'gslider-blocks' ) }
						options={ NORMAL_HOVER }
						value={ navigationArrowBorderColorSwitcher }
						onChange={ ( value ) =>
							setAttributes( {
								navigationArrowBorderColorSwitcher: value,
							} )
						}
					/>

					{ navigationArrowBorderColorSwitcher === 'normal' && (
						<ColorControl
							label={ __( 'Normal Color', 'gslider-blocks' ) }
							color={ navigationArrowBorderColor }
							onChangeColor={ ( value ) =>
								setAttributes( {
									navigationArrowBorderColor: value,
								} )
							}
						/>
					) }

					{ navigationArrowBorderColorSwitcher === 'hover' && (
						<ColorControl
							label={ __( 'Hover Color', 'gslider-blocks' ) }
							color={ navigationArrowBorderHoverColor }
							onChangeColor={ ( value ) =>
								setAttributes( {
									navigationArrowBorderHoverColor: value,
								} )
							}
						/>
					) }

					<ResponsiveSpacingControl
						label={ __( 'Border Width', 'gslider-blocks' ) }
						deviceType={ deviceType }
						onChangeDeviceType={ ( value ) =>
							setAttributes( { deviceType: value } )
						}
						units={ navigationArrowBorderUnits }
						onChangeUnits={ ( value ) =>
							setAttributes( {
								navigationArrowBorderUnits: value,
							} )
						}
						desktopSpacing={ navigationArrowDesktopBorder }
						onChangeDesktopSpacing={ ( value ) =>
							setAttributes( {
								navigationArrowDesktopBorder: value,
							} )
						}
						desktopSpacingStyle={ ( value ) =>
							setAttributes( {
								navigationArrowDesktopBorderCssStyle: value,
							} )
						}
						tabletSpacing={ navigationArrowTabletBorder }
						onChangeTabletSpacing={ ( value ) =>
							setAttributes( {
								navigationArrowTabletBorder: value,
							} )
						}
						tabletSpacingStyle={ ( value ) =>
							setAttributes( {
								navigationArrowTabletBorderCssStyle: value,
							} )
						}
						mobileSpacing={ navigationArrowMobileBorder }
						onChangeMobileSpacing={ ( value ) =>
							setAttributes( {
								navigationArrowMobileBorder: value,
							} )
						}
						mobileSpacingStyle={ ( value ) =>
							setAttributes( {
								navigationArrowMobileBorderCssStyle: value,
							} )
						}
						isLinked={ navigationArrowBorderLink }
						onChangeLink={ ( value ) =>
							setAttributes( {
								navigationArrowBorderLink: value,
							} )
						}
					/>

					<ResponsiveSpacingControl
						label={ __( 'Border Radius', 'gslider-blocks' ) }
						deviceType={ deviceType }
						onChangeDeviceType={ ( value ) =>
							setAttributes( { deviceType: value } )
						}
						units={ navigationArrowBorderRadiusUnits }
						onChangeUnits={ ( value ) =>
							setAttributes( {
								navigationArrowBorderRadiusUnits: value,
							} )
						}
						desktopSpacing={ navigationArrowDesktopBorderRadius }
						onChangeDesktopSpacing={ ( value ) =>
							setAttributes( {
								navigationArrowDesktopBorderRadius: value,
							} )
						}
						desktopSpacingStyle={ ( value ) =>
							setAttributes( {
								navigationArrowDesktopBorderRadiusCssStyle:
									value,
							} )
						}
						tabletSpacing={ navigationArrowTabletBorderRadius }
						onChangeTabletSpacing={ ( value ) =>
							setAttributes( {
								navigationArrowTabletBorderRadius: value,
							} )
						}
						tabletSpacingStyle={ ( value ) =>
							setAttributes( {
								navigationArrowTabletBorderRadiusCssStyle:
									value,
							} )
						}
						mobileSpacing={ navigationArrowMobileBorderRadius }
						onChangeMobileSpacing={ ( value ) =>
							setAttributes( {
								navigationArrowMobileBorderRadius: value,
							} )
						}
						mobileSpacingStyle={ ( value ) =>
							setAttributes( {
								navigationArrowMobileBorderRadiusCssStyle:
									value,
							} )
						}
						isLinked={ navigationArrowBorderRadiusLink }
						onChangeLink={ ( value ) =>
							setAttributes( {
								navigationArrowBorderRadiusLink: value,
							} )
						}
					/>

					<SwitcherControl
						label={ __( 'Box Shadow', 'gslider-blocks' ) }
						options={ NORMAL_HOVER }
						value={ navigationArrowBoxShadowValuesSwitcher }
						onChange={ ( value ) =>
							setAttributes( {
								navigationArrowBoxShadowValuesSwitcher: value,
							} )
						}
					/>

					{ navigationArrowBoxShadowValuesSwitcher === 'normal' && (
						<BoxShadowSettingsControl
							label={ __( 'Normal Shadow', 'gslider-blocks' ) }
							onBoxShadowChange={ ( value ) =>
								setAttributes( {
									navigationArrowBoxShadowValues: value,
								} )
							}
							initialShadowValue={
								navigationArrowBoxShadowValues
							}
							onBoxShadowStyleChange={ ( value ) =>
								setAttributes( {
									navigationArrowBoxShadowCssValue: value,
								} )
							}
						/>
					) }

					{ navigationArrowBoxShadowValuesSwitcher === 'hover' && (
						<BoxShadowSettingsControl
							label={ __( 'Hover Shadow', 'gslider-blocks' ) }
							onBoxShadowChange={ ( value ) =>
								setAttributes( {
									navigationArrowBoxShadowHoverValues: value,
								} )
							}
							initialShadowValue={
								navigationArrowBoxShadowHoverValues
							}
							onBoxShadowStyleChange={ ( value ) =>
								setAttributes( {
									navigationArrowBoxShadowHoverCssValue:
										value,
								} )
							}
						/>
					) }
				</PanelBody>
			) }

			{ layoutRows !== 2 && showPagination?.[ deviceType ] && (
				<PanelBody
					title={ __( 'Pagination', 'gslider-blocks' ) }
					opened={ openPanels.styles === 'pagination' }
					onToggle={ () => togglePanel( 'styles', 'pagination' ) }
				>
					{ ( paginationType === 'bullets' ||
						paginationType === 'fraction' ) && (
						<ResponsiveRangeControl
							label={ __( 'Position', 'gslider-blocks' ) }
							rangeValue={ paginationDotsPosition }
							onChangeValue={ ( value ) =>
								setAttributes( {
									paginationDotsPosition: value,
								} )
							}
							onUnitChange={ ( value ) =>
								setAttributes( {
									paginationDotsPositionUnits: value,
								} )
							}
							deviceType={ deviceType }
							units={ paginationDotsPositionUnits }
							resetFallbackValue={ '' }
							unitBounds={ {
								px: { min: -200, max: 200, step: 1 },
							} }
						/>
					) }

					{ paginationType === 'progressbar' && (
						<ResponsiveRangeControl
							label={ __( 'Position', 'gslider-blocks' ) }
							rangeValue={ paginationProgressbarPosition }
							onChangeValue={ ( value ) =>
								setAttributes( {
									paginationProgressbarPosition: value,
								} )
							}
							onUnitChange={ ( value ) =>
								setAttributes( {
									paginationProgressbarPositionUnits: value,
								} )
							}
							deviceType={ deviceType }
							units={ paginationProgressbarPositionUnits }
							resetFallbackValue={ '' }
							unitBounds={ {
								px: { min: -200, max: 200, step: 1 },
							} }
						/>
					) }

					{ paginationPositionType === 'outside' && (
						<ResponsiveRangeControl
							label={ __( 'Outside Offset', 'gslider-blocks' ) }
							rangeValue={ paginationOutsideOffset }
							onChangeValue={ ( value ) =>
								setAttributes( {
									paginationOutsideOffset: value,
								} )
							}
							onUnitChange={ ( value ) =>
								setAttributes( {
									paginationOutsideOffsetUnits: value,
								} )
							}
							deviceType={ deviceType }
							units={ paginationOutsideOffsetUnits }
							resetFallbackValue={ {
								px: '30',
							} }
							unitBounds={ {
								px: { min: 0, max: 200, step: 1 },
							} }
						/>
					) }

					<ResponsiveSpacingControl
						label={ __( 'Margin', 'gslider-blocks' ) }
						deviceType={ deviceType }
						onChangeDeviceType={ ( value ) =>
							setAttributes( { deviceType: value } )
						}
						units={ paginationDotsMarginUnits }
						onChangeUnits={ ( value ) =>
							setAttributes( {
								paginationDotsMarginUnits: value,
							} )
						}
						desktopSpacing={ paginationDotsDesktopMargin }
						onChangeDesktopSpacing={ ( value ) =>
							setAttributes( {
								paginationDotsDesktopMargin: value,
							} )
						}
						desktopSpacingStyle={ ( value ) =>
							setAttributes( {
								paginationDotsDesktopMarginCssStyle: value,
							} )
						}
						tabletSpacing={ paginationDotsTabletMargin }
						onChangeTabletSpacing={ ( value ) =>
							setAttributes( {
								paginationDotsTabletMargin: value,
							} )
						}
						tabletSpacingStyle={ ( value ) =>
							setAttributes( {
								paginationDotsTabletMarginCssStyle: value,
							} )
						}
						mobileSpacing={ paginationDotsMobileMargin }
						onChangeMobileSpacing={ ( value ) =>
							setAttributes( {
								paginationDotsMobileMargin: value,
							} )
						}
						mobileSpacingStyle={ ( value ) =>
							setAttributes( {
								paginationDotsMobileMarginCssStyle: value,
							} )
						}
						isLinked={ paginationDotsMarginLink }
						onChangeLink={ ( value ) =>
							setAttributes( { paginationDotsMarginLink: value } )
						}
					/>

					{ paginationType === 'bullets' && (
						<>
							<SwitcherControl
								label={ __(
									'Bullets Style',
									'gslider-blocks'
								) }
								options={ NORMAL_ACTIVE }
								value={ paginationDotsSwitcher }
								onChange={ ( value ) =>
									setAttributes( {
										paginationDotsSwitcher: value,
									} )
								}
							/>
							{ paginationDotsSwitcher === 'normal' && (
								<>
									<ResponsiveRangeControl
										label={ __(
											'Width',
											'gslider-blocks'
										) }
										rangeValue={ paginationNormalDotsWidth }
										onChangeValue={ ( value ) =>
											setAttributes( {
												paginationNormalDotsWidth:
													value,
											} )
										}
										onUnitChange={ ( value ) =>
											setAttributes( {
												paginationNormalDotsWidthUnits:
													value,
											} )
										}
										deviceType={ deviceType }
										units={ paginationNormalDotsWidthUnits }
										resetFallbackValue={ {
											px: '8',
											'%': '',
											vh: '',
											vw: '',
											em: '0.5',
											rem: '0.5',
										} }
										unitBounds={ {
											px: { min: 0, max: 200, step: 1 },
										} }
									/>

									<ResponsiveRangeControl
										label={ __(
											'Height',
											'gslider-blocks'
										) }
										rangeValue={
											paginationNormalDotsHeight
										}
										onChangeValue={ ( value ) =>
											setAttributes( {
												paginationNormalDotsHeight:
													value,
											} )
										}
										onUnitChange={ ( value ) =>
											setAttributes( {
												paginationNormalDotsHeightUnits:
													value,
											} )
										}
										deviceType={ deviceType }
										units={
											paginationNormalDotsHeightUnits
										}
										resetFallbackValue={ {
											px: '8',
											'%': '',
											vh: '',
											vw: '',
											em: '0.5',
											rem: '0.5',
										} }
										unitBounds={ {
											px: { min: 0, max: 200, step: 1 },
										} }
									/>

									<ColorControl
										label={ __(
											'Color',
											'gslider-blocks'
										) }
										color={ paginationNormalDotsBgColor }
										onChangeColor={ ( value ) =>
											setAttributes( {
												paginationNormalDotsBgColor:
													value,
											} )
										}
										defaultColor="#333333"
									/>

									<SelectControls
										label={ __(
											'Border Style',
											'gslider-blocks'
										) }
										options={ BORDER_STYLES }
										value={ paginationNormalDotsBorder }
										onChange={ ( value ) =>
											setAttributes( {
												paginationNormalDotsBorder:
													value,
											} )
										}
									/>

									<SwitcherControl
										label={ __(
											'Border Color',
											'gslider-blocks'
										) }
										options={ NORMAL_HOVER }
										value={
											paginationNormalDotsBorderColorSwitcher
										}
										onChange={ ( value ) =>
											setAttributes( {
												paginationNormalDotsBorderColorSwitcher:
													value,
											} )
										}
									/>

									{ paginationNormalDotsBorderColorSwitcher ===
										'normal' && (
										<ColorControl
											label={ __(
												'Normal Color',
												'gslider-blocks'
											) }
											color={
												paginationNormalDotsBorderColor
											}
											onChangeColor={ ( value ) =>
												setAttributes( {
													paginationNormalDotsBorderColor:
														value,
												} )
											}
										/>
									) }

									{ paginationNormalDotsBorderColorSwitcher ===
										'hover' && (
										<ColorControl
											label={ __(
												'Hover Color',
												'gslider-blocks'
											) }
											color={
												paginationNormalDotsBorderHoverColor
											}
											onChangeColor={ ( value ) =>
												setAttributes( {
													paginationNormalDotsBorderHoverColor:
														value,
												} )
											}
										/>
									) }

									<ResponsiveSpacingControl
										label={ __(
											'Border Width',
											'gslider-blocks'
										) }
										deviceType={ deviceType }
										onChangeDeviceType={ ( value ) =>
											setAttributes( {
												deviceType: value,
											} )
										}
										units={
											paginationNormalDotsBorderUnits
										}
										onChangeUnits={ ( value ) =>
											setAttributes( {
												paginationNormalDotsBorderUnits:
													value,
											} )
										}
										desktopSpacing={
											paginationNormalDotsDesktopBorder
										}
										onChangeDesktopSpacing={ ( value ) =>
											setAttributes( {
												paginationNormalDotsDesktopBorder:
													value,
											} )
										}
										desktopSpacingStyle={ ( value ) =>
											setAttributes( {
												paginationNormalDotsDesktopBorderCssStyle:
													value,
											} )
										}
										tabletSpacing={
											paginationNormalDotsTabletBorder
										}
										onChangeTabletSpacing={ ( value ) =>
											setAttributes( {
												paginationNormalDotsTabletBorder:
													value,
											} )
										}
										tabletSpacingStyle={ ( value ) =>
											setAttributes( {
												paginationNormalDotsTabletBorderCssStyle:
													value,
											} )
										}
										mobileSpacing={
											paginationNormalDotsMobileBorder
										}
										onChangeMobileSpacing={ ( value ) =>
											setAttributes( {
												paginationNormalDotsMobileBorder:
													value,
											} )
										}
										mobileSpacingStyle={ ( value ) =>
											setAttributes( {
												paginationNormalDotsMobileBorderCssStyle:
													value,
											} )
										}
										isLinked={
											paginationNormalDotsBorderLink
										}
										onChangeLink={ ( value ) =>
											setAttributes( {
												paginationNormalDotsBorderLink:
													value,
											} )
										}
									/>

									<ResponsiveSpacingControl
										label={ __(
											'Border Radius',
											'gslider-blocks'
										) }
										deviceType={ deviceType }
										onChangeDeviceType={ ( value ) =>
											setAttributes( {
												deviceType: value,
											} )
										}
										units={
											paginationNormalDotsBorderRadiusUnits
										}
										onChangeUnits={ ( value ) =>
											setAttributes( {
												paginationNormalDotsBorderRadiusUnits:
													value,
											} )
										}
										desktopSpacing={
											paginationNormalDotsDesktopBorderRadius
										}
										onChangeDesktopSpacing={ ( value ) =>
											setAttributes( {
												paginationNormalDotsDesktopBorderRadius:
													value,
											} )
										}
										desktopSpacingStyle={ ( value ) =>
											setAttributes( {
												paginationNormalDotsDesktopBorderRadiusCssStyle:
													value,
											} )
										}
										tabletSpacing={
											paginationNormalDotsTabletBorderRadius
										}
										onChangeTabletSpacing={ ( value ) =>
											setAttributes( {
												paginationNormalDotsTabletBorderRadius:
													value,
											} )
										}
										tabletSpacingStyle={ ( value ) =>
											setAttributes( {
												paginationNormalDotsTabletBorderRadiusCssStyle:
													value,
											} )
										}
										mobileSpacing={
											paginationNormalDotsMobileBorderRadius
										}
										onChangeMobileSpacing={ ( value ) =>
											setAttributes( {
												paginationNormalDotsMobileBorderRadius:
													value,
											} )
										}
										mobileSpacingStyle={ ( value ) =>
											setAttributes( {
												paginationNormalDotsMobileBorderRadiusCssStyle:
													value,
											} )
										}
										isLinked={
											paginationNormalDotsBorderRadiusLink
										}
										onChangeLink={ ( value ) =>
											setAttributes( {
												paginationNormalDotsBorderRadiusLink:
													value,
											} )
										}
									/>
								</>
							) }

							{ paginationDotsSwitcher === 'active' && (
								<>
									<ResponsiveRangeControl
										label={ __(
											'Width',
											'gslider-blocks'
										) }
										rangeValue={ paginationActiveDotsWidth }
										onChangeValue={ ( value ) =>
											setAttributes( {
												paginationActiveDotsWidth:
													value,
											} )
										}
										onUnitChange={ ( value ) =>
											setAttributes( {
												paginationActiveDotsWidthUnits:
													value,
											} )
										}
										deviceType={ deviceType }
										units={ paginationActiveDotsWidthUnits }
										resetFallbackValue={ {
											px: '8',
											'%': '',
											vh: '',
											vw: '',
											em: '0.5',
											rem: '0.5',
										} }
										unitBounds={ {
											px: { min: 0, max: 200, step: 1 },
										} }
									/>

									<ResponsiveRangeControl
										label={ __(
											'Height',
											'gslider-blocks'
										) }
										rangeValue={
											paginationActiveDotsHeight
										}
										onChangeValue={ ( value ) =>
											setAttributes( {
												paginationActiveDotsHeight:
													value,
											} )
										}
										onUnitChange={ ( value ) =>
											setAttributes( {
												paginationActiveDotsHeightUnits:
													value,
											} )
										}
										deviceType={ deviceType }
										units={
											paginationActiveDotsHeightUnits
										}
										resetFallbackValue={ {
											px: '8',
											'%': '',
											vh: '',
											vw: '',
											em: '0.5',
											rem: '0.5',
										} }
										unitBounds={ {
											px: { min: 0, max: 200, step: 1 },
										} }
									/>

									<ColorControl
										label={ __(
											'Color',
											'gslider-blocks'
										) }
										color={ paginationActiveDotsBgColor }
										onChangeColor={ ( value ) =>
											setAttributes( {
												paginationActiveDotsBgColor:
													value,
											} )
										}
									/>

									<SelectControls
										label={ __(
											'Border Style',
											'gslider-blocks'
										) }
										options={ BORDER_STYLES }
										value={ paginationActiveDotsBorder }
										onChange={ ( value ) =>
											setAttributes( {
												paginationActiveDotsBorder:
													value,
											} )
										}
									/>

									<SwitcherControl
										label={ __(
											'Border Color',
											'gslider-blocks'
										) }
										options={ NORMAL_HOVER }
										value={
											paginationActiveDotsBorderColorSwitcher
										}
										onChange={ ( value ) =>
											setAttributes( {
												paginationActiveDotsBorderColorSwitcher:
													value,
											} )
										}
									/>

									{ paginationActiveDotsBorderColorSwitcher ===
										'normal' && (
										<ColorControl
											label={ __(
												'Normal Color',
												'gslider-blocks'
											) }
											color={
												paginationActiveDotsBorderColor
											}
											onChangeColor={ ( value ) =>
												setAttributes( {
													paginationActiveDotsBorderColor:
														value,
												} )
											}
										/>
									) }

									{ paginationActiveDotsBorderColorSwitcher ===
										'hover' && (
										<ColorControl
											label={ __(
												'Hover Color',
												'gslider-blocks'
											) }
											color={
												paginationActiveDotsBorderHoverColor
											}
											onChangeColor={ ( value ) =>
												setAttributes( {
													paginationActiveDotsBorderHoverColor:
														value,
												} )
											}
										/>
									) }

									<ResponsiveSpacingControl
										label={ __(
											'Border Width',
											'gslider-blocks'
										) }
										deviceType={ deviceType }
										onChangeDeviceType={ ( value ) =>
											setAttributes( {
												deviceType: value,
											} )
										}
										units={
											paginationActiveDotsBorderUnits
										}
										onChangeUnits={ ( value ) =>
											setAttributes( {
												paginationActiveDotsBorderUnits:
													value,
											} )
										}
										desktopSpacing={
											paginationActiveDotsDesktopBorder
										}
										onChangeDesktopSpacing={ ( value ) =>
											setAttributes( {
												paginationActiveDotsDesktopBorder:
													value,
											} )
										}
										desktopSpacingStyle={ ( value ) =>
											setAttributes( {
												paginationActiveDotsDesktopBorderCssStyle:
													value,
											} )
										}
										tabletSpacing={
											paginationActiveDotsTabletBorder
										}
										onChangeTabletSpacing={ ( value ) =>
											setAttributes( {
												paginationActiveDotsTabletBorder:
													value,
											} )
										}
										tabletSpacingStyle={ ( value ) =>
											setAttributes( {
												paginationActiveDotsTabletBorderCssStyle:
													value,
											} )
										}
										mobileSpacing={
											paginationActiveDotsMobileBorder
										}
										onChangeMobileSpacing={ ( value ) =>
											setAttributes( {
												paginationActiveDotsMobileBorder:
													value,
											} )
										}
										mobileSpacingStyle={ ( value ) =>
											setAttributes( {
												paginationActiveDotsMobileBorderCssStyle:
													value,
											} )
										}
										isLinked={
											paginationActiveDotsBorderLink
										}
										onChangeLink={ ( value ) =>
											setAttributes( {
												paginationActiveDotsBorderLink:
													value,
											} )
										}
									/>

									<ResponsiveSpacingControl
										label={ __(
											'Border Radius',
											'gslider-blocks'
										) }
										deviceType={ deviceType }
										onChangeDeviceType={ ( value ) =>
											setAttributes( {
												deviceType: value,
											} )
										}
										units={
											paginationActiveDotsBorderRadiusUnits
										}
										onChangeUnits={ ( value ) =>
											setAttributes( {
												paginationActiveDotsBorderRadiusUnits:
													value,
											} )
										}
										desktopSpacing={
											paginationActiveDotsDesktopBorderRadius
										}
										onChangeDesktopSpacing={ ( value ) =>
											setAttributes( {
												paginationActiveDotsDesktopBorderRadius:
													value,
											} )
										}
										desktopSpacingStyle={ ( value ) =>
											setAttributes( {
												paginationActiveDotsDesktopBorderRadiusCssStyle:
													value,
											} )
										}
										tabletSpacing={
											paginationActiveDotsTabletBorderRadius
										}
										onChangeTabletSpacing={ ( value ) =>
											setAttributes( {
												paginationActiveDotsTabletBorderRadius:
													value,
											} )
										}
										tabletSpacingStyle={ ( value ) =>
											setAttributes( {
												paginationActiveDotsTabletBorderRadiusCssStyle:
													value,
											} )
										}
										mobileSpacing={
											paginationActiveDotsMobileBorderRadius
										}
										onChangeMobileSpacing={ ( value ) =>
											setAttributes( {
												paginationActiveDotsMobileBorderRadius:
													value,
											} )
										}
										mobileSpacingStyle={ ( value ) =>
											setAttributes( {
												paginationActiveDotsMobileBorderRadiusCssStyle:
													value,
											} )
										}
										isLinked={
											paginationActiveDotsBorderRadiusLink
										}
										onChangeLink={ ( value ) =>
											setAttributes( {
												paginationActiveDotsBorderRadiusLink:
													value,
											} )
										}
									/>
								</>
							) }
						</>
					) }

					{ paginationType === 'fraction' && (
						<>
							<ResponsiveTypographyControl
								fontFamily={ paginationFractionFontFamily }
								onChangeFontFamily={ ( value ) =>
									setAttributes( {
										paginationFractionFontFamily: value,
									} )
								}
								fontSize={ paginationFractionFontSize }
								onChangeFontSize={ ( value ) =>
									setAttributes( {
										paginationFractionFontSize: value,
									} )
								}
								fontSizeUnits={
									paginationFractionFontSizeUnits
								}
								onChangeFontSizeUnit={ ( value ) =>
									setAttributes( {
										paginationFractionFontSizeUnits: value,
									} )
								}
								fontWeight={ paginationFractionFontWeight }
								onChangeFontWeight={ ( value ) =>
									setAttributes( {
										paginationFractionFontWeight: value,
									} )
								}
								fontStyle={ paginationFractionFontStyle }
								onChangeFontStyle={ ( value ) =>
									setAttributes( {
										paginationFractionFontStyle: value,
									} )
								}
								textTransform={
									paginationFractionTextTransform
								}
								onChangeTextTransform={ ( value ) =>
									setAttributes( {
										paginationFractionTextTransform: value,
									} )
								}
								textDecoration={
									paginationFractionTextDecoration
								}
								onChangeTextDecoration={ ( value ) =>
									setAttributes( {
										paginationFractionTextDecoration: value,
									} )
								}
								lineHeight={ paginationFractionLineHeight }
								onChangeLineHeight={ ( value ) =>
									setAttributes( {
										paginationFractionLineHeight: value,
									} )
								}
								lineHeightUnits={
									paginationFractionLineHeightUnits
								}
								onChangeLineHeightUnit={ ( value ) =>
									setAttributes( {
										paginationFractionLineHeightUnits:
											value,
									} )
								}
								letterSpacing={
									paginationFractionLetterSpacing
								}
								onChangeLetterSpacing={ ( value ) =>
									setAttributes( {
										paginationFractionLetterSpacing: value,
									} )
								}
								letterSpacingUnits={
									paginationFractionLetterSpacingUnits
								}
								onChangeLetterSpacingUnit={ ( value ) =>
									setAttributes( {
										paginationFractionLetterSpacingUnits:
											value,
									} )
								}
								wordSpacing={ paginationFractionWordSpacing }
								onChangeWordSpacing={ ( value ) =>
									setAttributes( {
										paginationFractionWordSpacing: value,
									} )
								}
								wordSpacingUnits={
									paginationFractionWordSpacingUnits
								}
								onChangeWordSpacingUnit={ ( value ) =>
									setAttributes( {
										paginationFractionWordSpacingUnits:
											value,
									} )
								}
								deviceType={ deviceType }
							/>

							<SwitcherControl
								label={ __( 'Color', 'gslider-blocks' ) }
								options={ NORMAL_HOVER }
								value={ paginationFractionColorSwitcher }
								onChange={ ( value ) =>
									setAttributes( {
										paginationFractionColorSwitcher: value,
									} )
								}
							/>

							{ paginationFractionColorSwitcher === 'normal' && (
								<ColorControl
									label={ __(
										'Normal Color',
										'gslider-blocks'
									) }
									color={ paginationFractionColor }
									onChangeColor={ ( value ) =>
										setAttributes( {
											paginationFractionColor: value,
										} )
									}
									defaultColor=""
								/>
							) }

							{ paginationFractionColorSwitcher === 'hover' && (
								<ColorControl
									label={ __(
										'Hover Color',
										'gslider-blocks'
									) }
									color={ paginationFractionColorHover }
									onChangeColor={ ( value ) =>
										setAttributes( {
											paginationFractionColorHover: value,
										} )
									}
									defaultColor=""
								/>
							) }
						</>
					) }

					{ paginationType === 'progressbar' && (
						<>
							<SwitcherControl
								label={ __(
									'Background Color',
									'gslider-blocks'
								) }
								options={ NORMAL_ACTIVE }
								value={ paginationProgressbarBGColorSwitcher }
								onChange={ ( value ) =>
									setAttributes( {
										paginationProgressbarBGColorSwitcher:
											value,
									} )
								}
							/>

							{ paginationProgressbarBGColorSwitcher ===
								'normal' && (
								<ColorControl
									label={ __(
										'Normal Color',
										'gslider-blocks'
									) }
									color={ paginationProgressbarBGColor }
									onChangeColor={ ( value ) =>
										setAttributes( {
											paginationProgressbarBGColor: value,
										} )
									}
									defaultColor=""
								/>
							) }

							{ paginationProgressbarBGColorSwitcher ===
								'active' && (
								<ColorControl
									label={ __(
										'Active Color',
										'gslider-blocks'
									) }
									color={ paginationProgressbarBGActiveColor }
									onChangeColor={ ( value ) =>
										setAttributes( {
											paginationProgressbarBGActiveColor:
												value,
										} )
									}
									defaultColor=""
								/>
							) }

							<ResponsiveRangeControl
								label={ __( 'Height', 'gslider-blocks' ) }
								rangeValue={ paginationProgressbarHeight }
								onChangeValue={ ( value ) =>
									setAttributes( {
										paginationProgressbarHeight: value,
									} )
								}
								onUnitChange={ ( value ) =>
									setAttributes( {
										paginationProgressbarHeightUnits: value,
									} )
								}
								deviceType={ deviceType }
								units={ paginationProgressbarHeightUnits }
								resetFallbackValue={ {
									px: '4',
									'%': '',
									vh: '',
									vw: '',
									em: '0.25',
									rem: '0.25',
								} }
								unitBounds={ {
									px: { min: 0, max: 200, step: 1 },
								} }
							/>
						</>
					) }
				</PanelBody>
			) }
		</>
	);

	/**
	 * Inspector Advanced Controls
	 */
	const advancedControls = (
		<>
			<PanelBody
				title={ __( 'Layout', 'gslider-blocks' ) }
				opened={ openPanels.advanced === 'layout' }
				onToggle={ () => togglePanel( 'advanced', 'layout' ) }
			>
				<ResponsiveSpacingControl
					label={ __( 'Margin', 'gslider-blocks' ) }
					deviceType={ deviceType }
					onChangeDeviceType={ ( value ) =>
						setAttributes( { deviceType: value } )
					}
					units={ globalMarginUnits }
					onChangeUnits={ ( value ) =>
						setAttributes( { globalMarginUnits: value } )
					}
					desktopSpacing={ globalMarginDesktop }
					onChangeDesktopSpacing={ ( value ) =>
						setAttributes( { globalMarginDesktop: value } )
					}
					desktopSpacingStyle={ ( value ) =>
						setAttributes( { globalMarginDesktopCssStyle: value } )
					}
					tabletSpacing={ globalMarginTablet }
					onChangeTabletSpacing={ ( value ) =>
						setAttributes( { globalMarginTablet: value } )
					}
					tabletSpacingStyle={ ( value ) =>
						setAttributes( { globalMarginTabletCssStyle: value } )
					}
					mobileSpacing={ globalMarginMobile }
					onChangeMobileSpacing={ ( value ) =>
						setAttributes( { globalMarginMobile: value } )
					}
					mobileSpacingStyle={ ( value ) =>
						setAttributes( { globalMarginMobileCssStyle: value } )
					}
					isLinked={ globalMarginLink }
					onChangeLink={ ( value ) =>
						setAttributes( { globalMarginLink: value } )
					}
				/>

				<ResponsiveSpacingControl
					label={ __( 'Padding', 'gslider-blocks' ) }
					deviceType={ deviceType }
					onChangeDeviceType={ ( value ) =>
						setAttributes( { deviceType: value } )
					}
					units={ globalPaddingUnits }
					onChangeUnits={ ( value ) =>
						setAttributes( { globalPaddingUnits: value } )
					}
					desktopSpacing={ globalPaddingDesktop }
					onChangeDesktopSpacing={ ( value ) =>
						setAttributes( { globalPaddingDesktop: value } )
					}
					desktopSpacingStyle={ ( value ) =>
						setAttributes( { globalPaddingDesktopCssStyle: value } )
					}
					tabletSpacing={ globalPaddingTablet }
					onChangeTabletSpacing={ ( value ) =>
						setAttributes( { globalPaddingTablet: value } )
					}
					tabletSpacingStyle={ ( value ) =>
						setAttributes( { globalPaddingTabletCssStyle: value } )
					}
					mobileSpacing={ globalPaddingMobile }
					onChangeMobileSpacing={ ( value ) =>
						setAttributes( { globalPaddingMobile: value } )
					}
					mobileSpacingStyle={ ( value ) =>
						setAttributes( { globalPaddingMobileCssStyle: value } )
					}
					isLinked={ globalPaddingLink }
					onChangeLink={ ( value ) =>
						setAttributes( { globalPaddingLink: value } )
					}
				/>

				<ResponsiveRangeControl
					min={ -999 }
					max={ 9999 }
					label={ __( 'Z Index', 'gslider-blocks' ) }
					rangeValue={ globalZIndex }
					onChangeValue={ ( value ) =>
						setAttributes( { globalZIndex: value } )
					}
					deviceType={ deviceType }
					step={ 1 }
					resetFallbackValue={ '' }
					isRangeUnit={ false }
				/>

				<InputControls
					label={ __( 'CSS ID', 'gslider-blocks' ) }
					value={ globalID }
					onChangeValue={ ( value ) =>
						setAttributes( { globalID: value } )
					}
					helpText={ __(
						'Add an ID to the block wrapper.',
						'gslider-blocks'
					) }
				/>

				<InputControls
					label={ __( 'CSS Classes', 'gslider-blocks' ) }
					value={ globalClass }
					onChangeValue={ ( value ) =>
						setAttributes( { globalClass: value } )
					}
					helpText={ __(
						'Separate with spaces key.',
						'gslider-blocks'
					) }
				/>
			</PanelBody>

			<PanelBody
				title={ __( 'Background', 'gslider-blocks' ) }
				opened={ openPanels.advanced === 'background' }
				onToggle={ () => togglePanel( 'advanced', 'background' ) }
			>
				<BackgroundControl
					label={ __( 'Background', 'gslider-blocks' ) }
					deviceType={ deviceType }
					normalBackgroundType={ globalNormalBackgroundType }
					setNormalBackgroundType={ ( value ) =>
						setAttributes( { globalNormalBackgroundType: value } )
					}
					normalClassicColor={ globalNormalClassicColor }
					setNormalClassicColor={ ( value ) =>
						setAttributes( { globalNormalClassicColor: value } )
					}
					normalGradientColor={ globalNormalGradientColor }
					setNormalGradientColor={ ( value ) =>
						setAttributes( { globalNormalGradientColor: value } )
					}
					normalCustomGradientSwitcher={
						globalNormalCustomGradientSwitcher
					}
					setNormalCustomGradientSwitcher={ ( value ) =>
						setAttributes( {
							globalNormalCustomGradientSwitcher: value,
						} )
					}
					normalCustomGradientInputValue={
						globalNormalCustomGradientInputValue
					}
					setNormalCustomGradientInputValue={ ( value ) =>
						setAttributes( {
							globalNormalCustomGradientInputValue: value,
						} )
					}
					normalBackgroundImageUrl={ globalNormalBackgroundImageUrl }
					setNormalBackgroundImageUrl={ ( value ) =>
						setAttributes( {
							globalNormalBackgroundImageUrl: value,
						} )
					}
					setNormalBackgroundImageAlt={ () => {} }
					setNormalBackgroundImageID={ () => {} }
					normalBackgroundImagePosition={
						globalNormalBackgroundImagePosition
					}
					setNormalBackgroundImagePosition={ ( value ) =>
						setAttributes( {
							globalNormalBackgroundImagePosition: value,
						} )
					}
					normalBackgroundImageAttachment={
						globalNormalBackgroundImageAttachment
					}
					setNormalBackgroundImageAttachment={ ( value ) =>
						setAttributes( {
							globalNormalBackgroundImageAttachment: value,
						} )
					}
					normalBackgroundImageRepeat={
						globalNormalBackgroundImageRepeat
					}
					setNormalBackgroundImageRepeat={ ( value ) =>
						setAttributes( {
							globalNormalBackgroundImageRepeat: value,
						} )
					}
					normalBackgroundImageSize={
						globalNormalBackgroundImageSize
					}
					setNormalBackgroundImageSize={ ( value ) =>
						setAttributes( {
							globalNormalBackgroundImageSize: value,
						} )
					}
					hoverBackgroundType={ globalHoverBackgroundType }
					setHoverBackgroundType={ ( value ) =>
						setAttributes( { globalHoverBackgroundType: value } )
					}
					hoverClassicColor={ globalHoverClassicColor }
					setHoverClassicColor={ ( value ) =>
						setAttributes( { globalHoverClassicColor: value } )
					}
					hoverGradientColor={ globalHoverGradientColor }
					setHoverGradientColor={ ( value ) =>
						setAttributes( { globalHoverGradientColor: value } )
					}
					hoverCustomGradientSwitcher={
						globalHoverCustomGradientSwitcher
					}
					setHoverCustomGradientSwitcher={ ( value ) =>
						setAttributes( {
							globalHoverCustomGradientSwitcher: value,
						} )
					}
					hoverCustomGradientInputValue={
						globalHoverCustomGradientInputValue
					}
					setHoverCustomGradientInputValue={ ( value ) =>
						setAttributes( {
							globalHoverCustomGradientInputValue: value,
						} )
					}
					hoverBackgroundImageUrl={ globalHoverBackgroundImageUrl }
					setHoverBackgroundImageUrl={ ( value ) =>
						setAttributes( {
							globalHoverBackgroundImageUrl: value,
						} )
					}
					setHoverBackgroundImageAlt={ () => {} }
					setHoverBackgroundImageID={ () => {} }
					hoverBackgroundImagePosition={
						globalHoverBackgroundImagePosition
					}
					setHoverBackgroundImagePosition={ ( value ) =>
						setAttributes( {
							globalHoverBackgroundImagePosition: value,
						} )
					}
					hoverBackgroundImageAttachment={
						globalHoverBackgroundImageAttachment
					}
					setHoverBackgroundImageAttachment={ ( value ) =>
						setAttributes( {
							globalHoverBackgroundImageAttachment: value,
						} )
					}
					hoverBackgroundImageRepeat={
						globalHoverBackgroundImageRepeat
					}
					setHoverBackgroundImageRepeat={ ( value ) =>
						setAttributes( {
							globalHoverBackgroundImageRepeat: value,
						} )
					}
					hoverBackgroundImageSize={ globalHoverBackgroundImageSize }
					setHoverBackgroundImageSize={ ( value ) =>
						setAttributes( {
							globalHoverBackgroundImageSize: value,
						} )
					}
					setAttributes={ setAttributes }
				/>
			</PanelBody>

			<PanelBody
				title={ __( 'Border and Shadow', 'gslider-blocks' ) }
				opened={ openPanels.advanced === 'border-shadow' }
				onToggle={ () => togglePanel( 'advanced', 'border-shadow' ) }
			>
				<SelectControls
					label={ __( 'Border Style', 'gslider-blocks' ) }
					options={ BORDER_STYLES }
					value={ globalBorder }
					onChange={ ( value ) =>
						setAttributes( { globalBorder: value } )
					}
				/>

				<SwitcherControl
					label={ __( 'Border Color', 'gslider-blocks' ) }
					options={ NORMAL_HOVER }
					value={ globalBorderColorSwitcher }
					onChange={ ( value ) =>
						setAttributes( { globalBorderColorSwitcher: value } )
					}
				/>

				{ globalBorderColorSwitcher === 'normal' && (
					<ColorControl
						label={ __( 'Normal Color', 'gslider-blocks' ) }
						color={ globalBorderColor }
						onChangeColor={ ( value ) =>
							setAttributes( { globalBorderColor: value } )
						}
					/>
				) }

				{ globalBorderColorSwitcher === 'hover' && (
					<ColorControl
						label={ __( 'Hover Color', 'gslider-blocks' ) }
						color={ globalBorderHoverColor }
						onChangeColor={ ( value ) =>
							setAttributes( { globalBorderHoverColor: value } )
						}
					/>
				) }

				<ResponsiveSpacingControl
					label={ __( 'Border', 'gslider-blocks' ) }
					deviceType={ deviceType }
					onChangeDeviceType={ ( value ) =>
						setAttributes( { deviceType: value } )
					}
					units={ globalBorderUnits }
					onChangeUnits={ ( value ) =>
						setAttributes( { globalBorderUnits: value } )
					}
					desktopSpacing={ globalBorderDesktop }
					onChangeDesktopSpacing={ ( value ) =>
						setAttributes( { globalBorderDesktop: value } )
					}
					desktopSpacingStyle={ ( value ) =>
						setAttributes( { globalBorderDesktopCssStyle: value } )
					}
					tabletSpacing={ globalBorderTablet }
					onChangeTabletSpacing={ ( value ) =>
						setAttributes( { globalBorderTablet: value } )
					}
					tabletSpacingStyle={ ( value ) =>
						setAttributes( { globalBorderTabletCssStyle: value } )
					}
					mobileSpacing={ globalBorderMobile }
					onChangeMobileSpacing={ ( value ) =>
						setAttributes( { globalBorderMobile: value } )
					}
					mobileSpacingStyle={ ( value ) =>
						setAttributes( { globalBorderMobileCssStyle: value } )
					}
					isLinked={ globalBorderLink }
					onChangeLink={ ( value ) =>
						setAttributes( { globalBorderLink: value } )
					}
				/>

				<ResponsiveSpacingControl
					label={ __( 'Border Radius', 'gslider-blocks' ) }
					deviceType={ deviceType }
					onChangeDeviceType={ ( value ) =>
						setAttributes( { deviceType: value } )
					}
					units={ globalBorderRadiusUnits }
					onChangeUnits={ ( value ) =>
						setAttributes( { globalBorderRadiusUnits: value } )
					}
					desktopSpacing={ globalBorderRadiusDesktop }
					onChangeDesktopSpacing={ ( value ) =>
						setAttributes( { globalBorderRadiusDesktop: value } )
					}
					desktopSpacingStyle={ ( value ) =>
						setAttributes( {
							globalBorderRadiusDesktopCssStyle: value,
						} )
					}
					tabletSpacing={ globalBorderRadiusTablet }
					onChangeTabletSpacing={ ( value ) =>
						setAttributes( { globalBorderRadiusTablet: value } )
					}
					tabletSpacingStyle={ ( value ) =>
						setAttributes( {
							globalBorderRadiusTabletCssStyle: value,
						} )
					}
					mobileSpacing={ globalBorderRadiusMobile }
					onChangeMobileSpacing={ ( value ) =>
						setAttributes( { globalBorderRadiusMobile: value } )
					}
					mobileSpacingStyle={ ( value ) =>
						setAttributes( {
							globalBorderRadiusMobileCssStyle: value,
						} )
					}
					isLinked={ globalBorderRadiusLink }
					onChangeLink={ ( value ) =>
						setAttributes( { globalBorderRadiusLink: value } )
					}
				/>

				<SwitcherControl
					label={ __( 'Box Shadow', 'gslider-blocks' ) }
					options={ NORMAL_HOVER }
					value={ globalBoxShadowValuesSwitcher }
					onChange={ ( value ) =>
						setAttributes( {
							globalBoxShadowValuesSwitcher: value,
						} )
					}
				/>

				{ globalBoxShadowValuesSwitcher === 'normal' && (
					<BoxShadowSettingsControl
						label={ __( 'Normal Shadow', 'gslider-blocks' ) }
						onBoxShadowChange={ ( value ) =>
							setAttributes( { globalBoxShadowValues: value } )
						}
						initialShadowValue={ globalBoxShadowValues }
						onBoxShadowStyleChange={ ( value ) =>
							setAttributes( { globalBoxShadowCssValue: value } )
						}
					/>
				) }

				{ globalBoxShadowValuesSwitcher === 'hover' && (
					<BoxShadowSettingsControl
						label={ __( 'Hover Shadow', 'gslider-blocks' ) }
						onBoxShadowChange={ ( value ) =>
							setAttributes( {
								globalBoxShadowHoverValues: value,
							} )
						}
						initialShadowValue={ globalBoxShadowHoverValues }
						onBoxShadowStyleChange={ ( value ) =>
							setAttributes( {
								globalBoxShadowHoverCssValue: value,
							} )
						}
					/>
				) }
			</PanelBody>
		</>
	);

	return (
		<>
			<InspectorControl
				generalControls={ generalControls }
				styleControls={ styleControls }
				advancedControls={ advancedControls }
			/>
		</>
	);
};

export default memo( Inspector );
