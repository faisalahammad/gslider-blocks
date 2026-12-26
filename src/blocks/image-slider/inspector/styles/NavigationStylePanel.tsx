/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import { NORMAL_HOVER, BORDER_STYLES } from '@Constants';
import SwitcherControl from '@Components/switcher-control';
import ResponsiveSpacingControl from '@Components/responsive-spacing-control';
import ColorControl from '@Components/color-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import BoxShadowSettingsControl from '@Components/box-shadow-control';
import BackgroundControl from '@Components/background-control';
import SelectControls from '@Components/select-controls';
import type { PanelProps } from '../../types';

/**
 * Styles tab: the panel that styles the arrows.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanels    The open panel of each tab.
 * @param props.togglePanel   Opens or closes a panel.
 * @return The panel.
 */
const NavigationStylePanel = ( {
	attributes,
	setAttributes,
	openPanels,
	togglePanel,
}: PanelProps ) => {
	const {
		deviceType,
		navigationArrowSize,
		navigationArrowSizeUnits,
		navigationArrowColorSwitcher,
		navigationArrowColor,
		navigationArrowColorHover,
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
		navigationArrowWidth,
		navigationArrowWidthUnits,
		navigationArrowHeight,
		navigationArrowHeightUnits,
		navigationArrowBorder,
		navigationArrowBorderColorSwitcher,
		navigationArrowBorderColor,
		navigationArrowBorderHoverColor,
		navigationArrowBorderUnits,
		navigationArrowDesktopBorder,
		navigationArrowTabletBorder,
		navigationArrowMobileBorder,
		navigationArrowBorderLink,
		navigationArrowBorderRadiusUnits,
		navigationArrowDesktopBorderRadius,
		navigationArrowTabletBorderRadius,
		navigationArrowMobileBorderRadius,
		navigationArrowBorderRadiusLink,
		navigationArrowBoxShadowValuesSwitcher,
		navigationArrowBoxShadowValues,
		navigationArrowBoxShadowHoverValues,
	} = attributes;

	return (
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
				normalBackgroundType={ navigationArrowNormalBackgroundType }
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
				normalGradientColor={ navigationArrowNormalGradientColor }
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
						navigationArrowNormalCustomGradientSwitcher: value,
					} )
				}
				normalCustomGradientInputValue={
					navigationArrowNormalCustomGradientInputValue
				}
				setNormalCustomGradientInputValue={ ( value ) =>
					setAttributes( {
						navigationArrowNormalCustomGradientInputValue: value,
					} )
				}
				normalClassicDefaultColor={ '#d2d2d2c7' }
				hoverBackgroundType={ navigationArrowHoverBackgroundType }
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
						navigationArrowHoverCustomGradientSwitcher: value,
					} )
				}
				hoverCustomGradientInputValue={
					navigationArrowHoverCustomGradientInputValue
				}
				setHoverCustomGradientInputValue={ ( value ) =>
					setAttributes( {
						navigationArrowHoverCustomGradientInputValue: value,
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
						navigationArrowDesktopBorderRadiusCssStyle: value,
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
						navigationArrowTabletBorderRadiusCssStyle: value,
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
						navigationArrowMobileBorderRadiusCssStyle: value,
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
					initialShadowValue={ navigationArrowBoxShadowValues }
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
					initialShadowValue={ navigationArrowBoxShadowHoverValues }
					onBoxShadowStyleChange={ ( value ) =>
						setAttributes( {
							navigationArrowBoxShadowHoverCssValue: value,
						} )
					}
				/>
			) }
		</PanelBody>
	);
};

export default NavigationStylePanel;
