/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import { NORMAL_HOVER, BORDER_STYLES } from '@Constants';
import SwitcherControl from '@Components/switcher-control';
import ResponsiveSpacingControl from '@Components/responsive-spacing-control';
import ColorControl from '@Components/color-control';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';
import BackgroundControl from '@Components/background-control';
import SelectControls from '@Components/select-controls';
import { hasCaptionGradient } from '../../captionClasses';
import { captionColorsToSave, withUnfold } from '../../unfold';
import type { PanelProps } from '../../types';

/**
 * Styles tab: the panel that styles the caption.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanels    The open panel of each tab.
 * @param props.togglePanel   Opens or closes a panel.
 * @return The panel.
 */
const CaptionStylePanel = ( {
	attributes: stored,
	setAttributes: save,
	openPanels,
	togglePanel,
}: PanelProps ) => {
	const attributes = withUnfold( stored );
	const setAttributes: typeof save = ( changes ) =>
		save( captionColorsToSave( stored, changes ) );
	const {
		deviceType,
		imageCaptionFontFamily,
		imageCaptionFontSize,
		imageCaptionFontSizeUnits,
		imageCaptionFontWeight,
		imageCaptionFontStyle,
		imageCaptionTextTransform,
		imageCaptionTextDecoration,
		imageCaptionLineHeight,
		imageCaptionLineHeightUnits,
		imageCaptionLetterSpacing,
		imageCaptionLetterSpacingUnits,
		imageCaptionWordSpacing,
		imageCaptionWordSpacingUnits,
		imageCaptionColorSwitcher,
		imageCaptionColor,
		imageCaptionColorHover,
		imageCaptionNormalBackgroundType,
		imageCaptionNormalClassicColor,
		imageCaptionNormalGradientColor,
		imageCaptionNormalCustomGradientSwitcher,
		imageCaptionNormalCustomGradientInputValue,
		imageCaptionHoverBackgroundType,
		imageCaptionHoverClassicColor,
		imageCaptionHoverGradientColor,
		imageCaptionHoverCustomGradientSwitcher,
		imageCaptionHoverCustomGradientInputValue,
		imageCaptionBorder,
		imageCaptionBorderColorSwitcher,
		imageCaptionBorderColor,
		imageCaptionBorderHoverColor,
		imageCaptionBorderUnits,
		imageCaptionBorderDesktop,
		imageCaptionBorderTablet,
		imageCaptionBorderMobile,
		imageCaptionBorderLink,
		imageCaptionBorderRadiusUnits,
		imageCaptionBorderRadiusDesktop,
		imageCaptionBorderRadiusTablet,
		imageCaptionBorderRadiusMobile,
		imageCaptionBorderRadiusLink,
		imageCaptionPaddingUnits,
		imageCaptionPaddingDesktop,
		imageCaptionPaddingTablet,
		imageCaptionPaddingMobile,
		imageCaptionPaddingLink,
	} = attributes;

	return (
		<PanelBody
			title={ __( 'Caption', 'gslider-blocks' ) }
			opened={ openPanels.styles === 'caption' }
			onToggle={ () => togglePanel( 'styles', 'caption' ) }
		>
			<ResponsiveTypographyControl
				fontFamily={ imageCaptionFontFamily }
				onChangeFontFamily={ ( value ) =>
					setAttributes( { imageCaptionFontFamily: value } )
				}
				fontSize={ imageCaptionFontSize }
				onChangeFontSize={ ( value ) =>
					setAttributes( { imageCaptionFontSize: value } )
				}
				fontSizeUnits={ imageCaptionFontSizeUnits }
				onChangeFontSizeUnit={ ( value ) =>
					setAttributes( {
						imageCaptionFontSizeUnits: value,
					} )
				}
				fontWeight={ imageCaptionFontWeight }
				onChangeFontWeight={ ( value ) =>
					setAttributes( { imageCaptionFontWeight: value } )
				}
				fontStyle={ imageCaptionFontStyle }
				onChangeFontStyle={ ( value ) =>
					setAttributes( { imageCaptionFontStyle: value } )
				}
				textTransform={ imageCaptionTextTransform }
				onChangeTextTransform={ ( value ) =>
					setAttributes( {
						imageCaptionTextTransform: value,
					} )
				}
				textDecoration={ imageCaptionTextDecoration }
				onChangeTextDecoration={ ( value ) =>
					setAttributes( {
						imageCaptionTextDecoration: value,
					} )
				}
				lineHeight={ imageCaptionLineHeight }
				onChangeLineHeight={ ( value ) =>
					setAttributes( { imageCaptionLineHeight: value } )
				}
				lineHeightUnits={ imageCaptionLineHeightUnits }
				onChangeLineHeightUnit={ ( value ) =>
					setAttributes( {
						imageCaptionLineHeightUnits: value,
					} )
				}
				letterSpacing={ imageCaptionLetterSpacing }
				onChangeLetterSpacing={ ( value ) =>
					setAttributes( {
						imageCaptionLetterSpacing: value,
					} )
				}
				letterSpacingUnits={ imageCaptionLetterSpacingUnits }
				onChangeLetterSpacingUnit={ ( value ) =>
					setAttributes( {
						imageCaptionLetterSpacingUnits: value,
					} )
				}
				wordSpacing={ imageCaptionWordSpacing }
				onChangeWordSpacing={ ( value ) =>
					setAttributes( { imageCaptionWordSpacing: value } )
				}
				wordSpacingUnits={ imageCaptionWordSpacingUnits }
				onChangeWordSpacingUnit={ ( value ) =>
					setAttributes( {
						imageCaptionWordSpacingUnits: value,
					} )
				}
				deviceType={ deviceType }
			/>

			<SwitcherControl
				label={ __( 'Color', 'gslider-blocks' ) }
				options={ NORMAL_HOVER }
				value={ imageCaptionColorSwitcher }
				onChange={ ( value ) =>
					setAttributes( {
						imageCaptionColorSwitcher: value,
					} )
				}
			/>

			{ imageCaptionColorSwitcher === 'normal' && (
				<ColorControl
					label={ __( 'Normal Color', 'gslider-blocks' ) }
					color={ imageCaptionColor }
					onChangeColor={ ( value ) =>
						setAttributes( { imageCaptionColor: value } )
					}
					defaultColor=""
				/>
			) }

			{ imageCaptionColorSwitcher === 'hover' && (
				<ColorControl
					label={ __( 'Hover Color', 'gslider-blocks' ) }
					color={ imageCaptionColorHover }
					onChangeColor={ ( value ) =>
						setAttributes( {
							imageCaptionColorHover: value,
						} )
					}
					defaultColor=""
				/>
			) }

			{ ! hasCaptionGradient( attributes ) && (
				<BackgroundControl
					label={ __( 'Background Color', 'gslider-blocks' ) }
					normalBackgroundType={ imageCaptionNormalBackgroundType }
					setNormalBackgroundType={ ( value ) =>
						setAttributes( {
							imageCaptionNormalBackgroundType: value,
						} )
					}
					normalClassicColor={ imageCaptionNormalClassicColor }
					setNormalClassicColor={ ( value ) =>
						setAttributes( {
							imageCaptionNormalClassicColor: value,
						} )
					}
					normalGradientColor={ imageCaptionNormalGradientColor }
					setNormalGradientColor={ ( value ) =>
						setAttributes( {
							imageCaptionNormalGradientColor: value,
						} )
					}
					normalCustomGradientSwitcher={
						imageCaptionNormalCustomGradientSwitcher
					}
					setNormalCustomGradientSwitcher={ ( value ) =>
						setAttributes( {
							imageCaptionNormalCustomGradientSwitcher: value,
						} )
					}
					normalCustomGradientInputValue={
						imageCaptionNormalCustomGradientInputValue
					}
					setNormalCustomGradientInputValue={ ( value ) =>
						setAttributes( {
							imageCaptionNormalCustomGradientInputValue: value,
						} )
					}
					normalClassicDefaultColor={ '#00000075' }
					hoverBackgroundType={ imageCaptionHoverBackgroundType }
					setHoverBackgroundType={ ( value ) =>
						setAttributes( {
							imageCaptionHoverBackgroundType: value,
						} )
					}
					hoverClassicColor={ imageCaptionHoverClassicColor }
					setHoverClassicColor={ ( value ) =>
						setAttributes( {
							imageCaptionHoverClassicColor: value,
						} )
					}
					hoverGradientColor={ imageCaptionHoverGradientColor }
					setHoverGradientColor={ ( value ) =>
						setAttributes( {
							imageCaptionHoverGradientColor: value,
						} )
					}
					hoverCustomGradientSwitcher={
						imageCaptionHoverCustomGradientSwitcher
					}
					setHoverCustomGradientSwitcher={ ( value ) =>
						setAttributes( {
							imageCaptionHoverCustomGradientSwitcher: value,
						} )
					}
					hoverCustomGradientInputValue={
						imageCaptionHoverCustomGradientInputValue
					}
					setHoverCustomGradientInputValue={ ( value ) =>
						setAttributes( {
							imageCaptionHoverCustomGradientInputValue: value,
						} )
					}
					hoverClassicDefaultColor={ '' }
					isBackgroundImage={ false }
				/>
			) }

			<SelectControls
				label={ __( 'Border Style', 'gslider-blocks' ) }
				options={ BORDER_STYLES }
				value={ imageCaptionBorder }
				onChange={ ( value ) =>
					setAttributes( { imageCaptionBorder: value } )
				}
			/>

			<SwitcherControl
				label={ __( 'Border Color', 'gslider-blocks' ) }
				options={ NORMAL_HOVER }
				value={ imageCaptionBorderColorSwitcher }
				onChange={ ( value ) =>
					setAttributes( {
						imageCaptionBorderColorSwitcher: value,
					} )
				}
			/>

			{ imageCaptionBorderColorSwitcher === 'normal' && (
				<ColorControl
					label={ __( 'Normal Color', 'gslider-blocks' ) }
					color={ imageCaptionBorderColor }
					onChangeColor={ ( value ) =>
						setAttributes( {
							imageCaptionBorderColor: value,
						} )
					}
				/>
			) }

			{ imageCaptionBorderColorSwitcher === 'hover' && (
				<ColorControl
					label={ __( 'Hover Color', 'gslider-blocks' ) }
					color={ imageCaptionBorderHoverColor }
					onChangeColor={ ( value ) =>
						setAttributes( {
							imageCaptionBorderHoverColor: value,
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
				units={ imageCaptionBorderUnits }
				onChangeUnits={ ( value ) =>
					setAttributes( { imageCaptionBorderUnits: value } )
				}
				desktopSpacing={ imageCaptionBorderDesktop }
				onChangeDesktopSpacing={ ( value ) =>
					setAttributes( {
						imageCaptionBorderDesktop: value,
					} )
				}
				desktopSpacingStyle={ ( value ) =>
					setAttributes( {
						imageCaptionBorderDesktopCssStyle: value,
					} )
				}
				tabletSpacing={ imageCaptionBorderTablet }
				onChangeTabletSpacing={ ( value ) =>
					setAttributes( { imageCaptionBorderTablet: value } )
				}
				tabletSpacingStyle={ ( value ) =>
					setAttributes( {
						imageCaptionBorderTabletCssStyle: value,
					} )
				}
				mobileSpacing={ imageCaptionBorderMobile }
				onChangeMobileSpacing={ ( value ) =>
					setAttributes( { imageCaptionBorderMobile: value } )
				}
				mobileSpacingStyle={ ( value ) =>
					setAttributes( {
						imageCaptionBorderMobileCssStyle: value,
					} )
				}
				isLinked={ imageCaptionBorderLink }
				onChangeLink={ ( value ) =>
					setAttributes( { imageCaptionBorderLink: value } )
				}
			/>

			<ResponsiveSpacingControl
				label={ __( 'Border Radius', 'gslider-blocks' ) }
				deviceType={ deviceType }
				onChangeDeviceType={ ( value ) =>
					setAttributes( { deviceType: value } )
				}
				units={ imageCaptionBorderRadiusUnits }
				onChangeUnits={ ( value ) =>
					setAttributes( {
						imageCaptionBorderRadiusUnits: value,
					} )
				}
				desktopSpacing={ imageCaptionBorderRadiusDesktop }
				onChangeDesktopSpacing={ ( value ) =>
					setAttributes( {
						imageCaptionBorderRadiusDesktop: value,
					} )
				}
				desktopSpacingStyle={ ( value ) =>
					setAttributes( {
						imageCaptionBorderRadiusDesktopCssStyle: value,
					} )
				}
				tabletSpacing={ imageCaptionBorderRadiusTablet }
				onChangeTabletSpacing={ ( value ) =>
					setAttributes( {
						imageCaptionBorderRadiusTablet: value,
					} )
				}
				tabletSpacingStyle={ ( value ) =>
					setAttributes( {
						imageCaptionBorderRadiusTabletCssStyle: value,
					} )
				}
				mobileSpacing={ imageCaptionBorderRadiusMobile }
				onChangeMobileSpacing={ ( value ) =>
					setAttributes( {
						imageCaptionBorderRadiusMobile: value,
					} )
				}
				mobileSpacingStyle={ ( value ) =>
					setAttributes( {
						imageCaptionBorderRadiusMobileCssStyle: value,
					} )
				}
				isLinked={ imageCaptionBorderRadiusLink }
				onChangeLink={ ( value ) =>
					setAttributes( {
						imageCaptionBorderRadiusLink: value,
					} )
				}
			/>

			<ResponsiveSpacingControl
				label={ __( 'Padding', 'gslider-blocks' ) }
				deviceType={ deviceType }
				onChangeDeviceType={ ( value ) =>
					setAttributes( { deviceType: value } )
				}
				units={ imageCaptionPaddingUnits }
				onChangeUnits={ ( value ) =>
					setAttributes( { imageCaptionPaddingUnits: value } )
				}
				desktopSpacing={ imageCaptionPaddingDesktop }
				onChangeDesktopSpacing={ ( value ) =>
					setAttributes( {
						imageCaptionPaddingDesktop: value,
					} )
				}
				desktopSpacingStyle={ ( value ) =>
					setAttributes( {
						imageCaptionPaddingDesktopCssStyle: value,
					} )
				}
				tabletSpacing={ imageCaptionPaddingTablet }
				onChangeTabletSpacing={ ( value ) =>
					setAttributes( {
						imageCaptionPaddingTablet: value,
					} )
				}
				tabletSpacingStyle={ ( value ) =>
					setAttributes( {
						imageCaptionPaddingTabletCssStyle: value,
					} )
				}
				mobileSpacing={ imageCaptionPaddingMobile }
				onChangeMobileSpacing={ ( value ) =>
					setAttributes( {
						imageCaptionPaddingMobile: value,
					} )
				}
				mobileSpacingStyle={ ( value ) =>
					setAttributes( {
						imageCaptionPaddingMobileCssStyle: value,
					} )
				}
				isLinked={ imageCaptionPaddingLink }
				onChangeLink={ ( value ) =>
					setAttributes( { imageCaptionPaddingLink: value } )
				}
			/>
		</PanelBody>
	);
};

export default CaptionStylePanel;
