/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import { BORDER_STYLES } from '@Constants';
import ResponsiveSpacingControl from '@Components/responsive-spacing-control';
import ColorControl from '@Components/color-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';
import SelectControls from '@Components/select-controls';
import type { PanelProps } from '../../types';

/**
 * Styles tab: the panel that styles the tooltip.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanels    The open panel of each tab.
 * @param props.togglePanel   Opens or closes a panel.
 * @return The panel.
 */
const TooltipStylePanel = ( {
	attributes,
	setAttributes,
	openPanels,
	togglePanel,
}: PanelProps ) => {
	const {
		deviceType,
		imageTooltipFontFamily,
		imageTooltipFontSize,
		imageTooltipFontSizeUnits,
		imageTooltipFontWeight,
		imageTooltipFontStyle,
		imageTooltipTextTransform,
		imageTooltipTextDecoration,
		imageTooltipLineHeight,
		imageTooltipLineHeightUnits,
		imageTooltipLetterSpacing,
		imageTooltipLetterSpacingUnits,
		imageTooltipWordSpacing,
		imageTooltipWordSpacingUnits,
		imageTooltipColor,
		imageTooltipBgColor,
		imageTooltipBorder,
		imageTooltipBorderColor,
		imageTooltipBorderUnits,
		imageTooltipBorderDesktop,
		imageTooltipBorderTablet,
		imageTooltipBorderMobile,
		imageTooltipBorderLink,
		imageTooltipBorderRadiusUnits,
		imageTooltipBorderRadiusDesktop,
		imageTooltipBorderRadiusTablet,
		imageTooltipBorderRadiusMobile,
		imageTooltipBorderRadiusLink,
		imageTooltipPaddingUnits,
		imageTooltipPaddingDesktop,
		imageTooltipPaddingTablet,
		imageTooltipPaddingMobile,
		imageTooltipPaddingLink,
		imageTooltipTopPosition,
		imageTooltipTopPositionUnits,
		imageTooltipLeftPosition,
		imageTooltipLeftPositionUnits,
	} = attributes;

	return (
		<PanelBody
			title={ __( 'Tooltip', 'gslider-blocks' ) }
			opened={ openPanels.styles === 'tooltip' }
			onToggle={ () => togglePanel( 'styles', 'tooltip' ) }
		>
			<ResponsiveTypographyControl
				fontFamily={ imageTooltipFontFamily }
				onChangeFontFamily={ ( value ) =>
					setAttributes( { imageTooltipFontFamily: value } )
				}
				fontSize={ imageTooltipFontSize }
				onChangeFontSize={ ( value ) =>
					setAttributes( { imageTooltipFontSize: value } )
				}
				fontSizeUnits={ imageTooltipFontSizeUnits }
				onChangeFontSizeUnit={ ( value ) =>
					setAttributes( {
						imageTooltipFontSizeUnits: value,
					} )
				}
				fontWeight={ imageTooltipFontWeight }
				onChangeFontWeight={ ( value ) =>
					setAttributes( { imageTooltipFontWeight: value } )
				}
				fontStyle={ imageTooltipFontStyle }
				onChangeFontStyle={ ( value ) =>
					setAttributes( { imageTooltipFontStyle: value } )
				}
				textTransform={ imageTooltipTextTransform }
				onChangeTextTransform={ ( value ) =>
					setAttributes( {
						imageTooltipTextTransform: value,
					} )
				}
				textDecoration={ imageTooltipTextDecoration }
				onChangeTextDecoration={ ( value ) =>
					setAttributes( {
						imageTooltipTextDecoration: value,
					} )
				}
				lineHeight={ imageTooltipLineHeight }
				onChangeLineHeight={ ( value ) =>
					setAttributes( { imageTooltipLineHeight: value } )
				}
				lineHeightUnits={ imageTooltipLineHeightUnits }
				onChangeLineHeightUnit={ ( value ) =>
					setAttributes( {
						imageTooltipLineHeightUnits: value,
					} )
				}
				letterSpacing={ imageTooltipLetterSpacing }
				onChangeLetterSpacing={ ( value ) =>
					setAttributes( {
						imageTooltipLetterSpacing: value,
					} )
				}
				letterSpacingUnits={ imageTooltipLetterSpacingUnits }
				onChangeLetterSpacingUnit={ ( value ) =>
					setAttributes( {
						imageTooltipLetterSpacingUnits: value,
					} )
				}
				wordSpacing={ imageTooltipWordSpacing }
				onChangeWordSpacing={ ( value ) =>
					setAttributes( { imageTooltipWordSpacing: value } )
				}
				wordSpacingUnits={ imageTooltipWordSpacingUnits }
				onChangeWordSpacingUnit={ ( value ) =>
					setAttributes( {
						imageTooltipWordSpacingUnits: value,
					} )
				}
				deviceType={ deviceType }
			/>

			<ColorControl
				label={ __( 'Text Color', 'gslider-blocks' ) }
				color={ imageTooltipColor }
				onChangeColor={ ( value ) =>
					setAttributes( { imageTooltipColor: value } )
				}
				defaultColor=""
			/>

			<ColorControl
				label={ __( 'Background Color', 'gslider-blocks' ) }
				color={ imageTooltipBgColor }
				onChangeColor={ ( value ) =>
					setAttributes( { imageTooltipBgColor: value } )
				}
				defaultColor=""
			/>

			<SelectControls
				label={ __( 'Border Style', 'gslider-blocks' ) }
				options={ BORDER_STYLES }
				value={ imageTooltipBorder }
				onChange={ ( value ) =>
					setAttributes( { imageTooltipBorder: value } )
				}
			/>

			<ColorControl
				label={ __( 'Border Color', 'gslider-blocks' ) }
				color={ imageTooltipBorderColor }
				onChangeColor={ ( value ) =>
					setAttributes( { imageTooltipBorderColor: value } )
				}
			/>

			<ResponsiveSpacingControl
				label={ __( 'Border', 'gslider-blocks' ) }
				deviceType={ deviceType }
				onChangeDeviceType={ ( value ) =>
					setAttributes( { deviceType: value } )
				}
				units={ imageTooltipBorderUnits }
				onChangeUnits={ ( value ) =>
					setAttributes( { imageTooltipBorderUnits: value } )
				}
				desktopSpacing={ imageTooltipBorderDesktop }
				onChangeDesktopSpacing={ ( value ) =>
					setAttributes( {
						imageTooltipBorderDesktop: value,
					} )
				}
				desktopSpacingStyle={ ( value ) =>
					setAttributes( {
						imageTooltipBorderDesktopCssStyle: value,
					} )
				}
				tabletSpacing={ imageTooltipBorderTablet }
				onChangeTabletSpacing={ ( value ) =>
					setAttributes( { imageTooltipBorderTablet: value } )
				}
				tabletSpacingStyle={ ( value ) =>
					setAttributes( {
						imageTooltipBorderTabletCssStyle: value,
					} )
				}
				mobileSpacing={ imageTooltipBorderMobile }
				onChangeMobileSpacing={ ( value ) =>
					setAttributes( { imageTooltipBorderMobile: value } )
				}
				mobileSpacingStyle={ ( value ) =>
					setAttributes( {
						imageTooltipBorderMobileCssStyle: value,
					} )
				}
				isLinked={ imageTooltipBorderLink }
				onChangeLink={ ( value ) =>
					setAttributes( { imageTooltipBorderLink: value } )
				}
			/>

			<ResponsiveSpacingControl
				label={ __( 'Border Radius', 'gslider-blocks' ) }
				deviceType={ deviceType }
				onChangeDeviceType={ ( value ) =>
					setAttributes( { deviceType: value } )
				}
				units={ imageTooltipBorderRadiusUnits }
				onChangeUnits={ ( value ) =>
					setAttributes( {
						imageTooltipBorderRadiusUnits: value,
					} )
				}
				desktopSpacing={ imageTooltipBorderRadiusDesktop }
				onChangeDesktopSpacing={ ( value ) =>
					setAttributes( {
						imageTooltipBorderRadiusDesktop: value,
					} )
				}
				desktopSpacingStyle={ ( value ) =>
					setAttributes( {
						imageTooltipBorderRadiusDesktopCssStyle: value,
					} )
				}
				tabletSpacing={ imageTooltipBorderRadiusTablet }
				onChangeTabletSpacing={ ( value ) =>
					setAttributes( {
						imageTooltipBorderRadiusTablet: value,
					} )
				}
				tabletSpacingStyle={ ( value ) =>
					setAttributes( {
						imageTooltipBorderRadiusTabletCssStyle: value,
					} )
				}
				mobileSpacing={ imageTooltipBorderRadiusMobile }
				onChangeMobileSpacing={ ( value ) =>
					setAttributes( {
						imageTooltipBorderRadiusMobile: value,
					} )
				}
				mobileSpacingStyle={ ( value ) =>
					setAttributes( {
						imageTooltipBorderRadiusMobileCssStyle: value,
					} )
				}
				isLinked={ imageTooltipBorderRadiusLink }
				onChangeLink={ ( value ) =>
					setAttributes( {
						imageTooltipBorderRadiusLink: value,
					} )
				}
			/>

			<ResponsiveSpacingControl
				label={ __( 'Padding', 'gslider-blocks' ) }
				deviceType={ deviceType }
				onChangeDeviceType={ ( value ) =>
					setAttributes( { deviceType: value } )
				}
				units={ imageTooltipPaddingUnits }
				onChangeUnits={ ( value ) =>
					setAttributes( { imageTooltipPaddingUnits: value } )
				}
				desktopSpacing={ imageTooltipPaddingDesktop }
				onChangeDesktopSpacing={ ( value ) =>
					setAttributes( {
						imageTooltipPaddingDesktop: value,
					} )
				}
				desktopSpacingStyle={ ( value ) =>
					setAttributes( {
						imageTooltipPaddingDesktopCssStyle: value,
					} )
				}
				tabletSpacing={ imageTooltipPaddingTablet }
				onChangeTabletSpacing={ ( value ) =>
					setAttributes( {
						imageTooltipPaddingTablet: value,
					} )
				}
				tabletSpacingStyle={ ( value ) =>
					setAttributes( {
						imageTooltipPaddingTabletCssStyle: value,
					} )
				}
				mobileSpacing={ imageTooltipPaddingMobile }
				onChangeMobileSpacing={ ( value ) =>
					setAttributes( {
						imageTooltipPaddingMobile: value,
					} )
				}
				mobileSpacingStyle={ ( value ) =>
					setAttributes( {
						imageTooltipPaddingMobileCssStyle: value,
					} )
				}
				isLinked={ imageTooltipPaddingLink }
				onChangeLink={ ( value ) =>
					setAttributes( { imageTooltipPaddingLink: value } )
				}
			/>

			<ResponsiveRangeControl
				label={ __( 'Top Position', 'gslider-blocks' ) }
				rangeValue={ imageTooltipTopPosition }
				onChangeValue={ ( value ) =>
					setAttributes( { imageTooltipTopPosition: value } )
				}
				onUnitChange={ ( value ) =>
					setAttributes( {
						imageTooltipTopPositionUnits: value,
					} )
				}
				deviceType={ deviceType }
				units={ imageTooltipTopPositionUnits }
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
				rangeValue={ imageTooltipLeftPosition }
				onChangeValue={ ( value ) =>
					setAttributes( { imageTooltipLeftPosition: value } )
				}
				onUnitChange={ ( value ) =>
					setAttributes( {
						imageTooltipLeftPositionUnits: value,
					} )
				}
				deviceType={ deviceType }
				units={ imageTooltipLeftPositionUnits }
				resetFallbackValue={ {
					'%': '50',
				} }
				unitBounds={ {
					'%': { min: 0, max: 100, step: 1 },
					px: { min: 0, max: 500, step: 1 },
				} }
			/>
		</PanelBody>
	);
};

export default TooltipStylePanel;
