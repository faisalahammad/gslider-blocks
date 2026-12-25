/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import SwitcherControl from '@Components/switcher-control';
import ColorControl from '@Components/color-control';
import BackgroundControl from '@Components/background-control';
import ResponsiveSpacingControl from '@Components/responsive-spacing-control';
import Select2Control from '@Components/select2-control';
import BoxShadowSettingsControl from '@Components/box-shadow-control';
import { BORDER_STYLES, NORMAL_HOVER } from '@Constants';

const SIZE_FALLBACKS = {
	px: '16',
	'%': '5',
	vh: '',
	vw: '',
	em: '1',
	rem: '1',
};

const DIMENSION_FALLBACKS = {
	px: '46',
	'%': '5',
	vh: '',
	vw: '',
	em: '2.875',
	rem: '2.875',
};

const UNIT_BOUNDS_PX_200 = { px: { min: 0, max: 200, step: 1 } };

/**
 * Style inspector panel for navigation arrow size, dimensions, colors, border, and shadow.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Current block attributes.
 * @param {Function} props.setAttributes Block attribute setter callback.
 * @param {string}   props.deviceType    Active responsive viewport.
 * @param {boolean}  props.isOpen        Whether panel is expanded.
 * @param {Function} props.onToggle      Panel toggle callback.
 * @return {Element} Navigation style panel element.
 */
const NavStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
} ) => {
	const {
		navigationArrowSize,
		navigationArrowSizeUnits,
		navigationArrowWidth,
		navigationArrowWidthUnits,
		navigationArrowHeight,
		navigationArrowHeightUnits,
	} = attributes;

	return (
		<PanelBody
			title={ __( 'Navigation', 'gslider-blocks' ) }
			opened={ isOpen }
			onToggle={ onToggle }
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
				resetFallbackValue={ SIZE_FALLBACKS }
				unitBounds={ UNIT_BOUNDS_PX_200 }
			/>

			<ResponsiveRangeControl
				label={ __( 'Width', 'gslider-blocks' ) }
				rangeValue={ navigationArrowWidth }
				onChangeValue={ ( value ) =>
					setAttributes( { navigationArrowWidth: value } )
				}
				onUnitChange={ ( value ) =>
					setAttributes( { navigationArrowWidthUnits: value } )
				}
				deviceType={ deviceType }
				units={ navigationArrowWidthUnits }
				resetFallbackValue={ DIMENSION_FALLBACKS }
				unitBounds={ UNIT_BOUNDS_PX_200 }
			/>

			<ResponsiveRangeControl
				label={ __( 'Height', 'gslider-blocks' ) }
				rangeValue={ navigationArrowHeight }
				onChangeValue={ ( value ) =>
					setAttributes( { navigationArrowHeight: value } )
				}
				onUnitChange={ ( value ) =>
					setAttributes( { navigationArrowHeightUnits: value } )
				}
				deviceType={ deviceType }
				units={ navigationArrowHeightUnits }
				resetFallbackValue={ DIMENSION_FALLBACKS }
				unitBounds={ UNIT_BOUNDS_PX_200 }
			/>

			<>
				<SwitcherControl
					label={ __( 'Icon Color', 'gslider-blocks' ) }
					options={ NORMAL_HOVER }
					value={ attributes.navigationArrowColorSwitcher }
					onChange={ ( value ) =>
						setAttributes( { navigationArrowColorSwitcher: value } )
					}
				/>
				{ attributes.navigationArrowColorSwitcher === 'normal' && (
					<ColorControl
						label={ __( 'Normal Color', 'gslider-blocks' ) }
						color={ attributes.navigationArrowColor }
						onChangeColor={ ( value ) =>
							setAttributes( { navigationArrowColor: value } )
						}
						defaultColor="#333333"
					/>
				) }
				{ attributes.navigationArrowColorSwitcher === 'hover' && (
					<ColorControl
						label={ __( 'Hover Color', 'gslider-blocks' ) }
						color={ attributes.navigationArrowColorHover }
						onChangeColor={ ( value ) =>
							setAttributes( {
								navigationArrowColorHover: value,
							} )
						}
					/>
				) }
			</>

			<BackgroundControl
				label={ __( 'Background Color', 'gslider-blocks' ) }
				normalClassicDefaultColor="#d2d2d2c7"
				hoverClassicDefaultColor="#787878b8"
				normalBackgroundType={
					attributes.navigationArrowNormalBackgroundType
				}
				setNormalBackgroundType={ ( value ) =>
					setAttributes( {
						navigationArrowNormalBackgroundType: value,
					} )
				}
				normalClassicColor={
					attributes.navigationArrowNormalClassicColor
				}
				setNormalClassicColor={ ( value ) =>
					setAttributes( {
						navigationArrowNormalClassicColor: value,
					} )
				}
				normalGradientColor={
					attributes.navigationArrowNormalGradientColor
				}
				setNormalGradientColor={ ( value ) =>
					setAttributes( {
						navigationArrowNormalGradientColor: value,
					} )
				}
				normalCustomGradientSwitcher={
					attributes.navigationArrowNormalCustomGradientSwitcher
				}
				setNormalCustomGradientSwitcher={ ( value ) =>
					setAttributes( {
						navigationArrowNormalCustomGradientSwitcher: value,
					} )
				}
				normalCustomGradientInputValue={
					attributes.navigationArrowNormalCustomGradientInputValue
				}
				setNormalCustomGradientInputValue={ ( value ) =>
					setAttributes( {
						navigationArrowNormalCustomGradientInputValue: value,
					} )
				}
				hoverBackgroundType={
					attributes.navigationArrowHoverBackgroundType
				}
				setHoverBackgroundType={ ( value ) =>
					setAttributes( {
						navigationArrowHoverBackgroundType: value,
					} )
				}
				hoverClassicColor={
					attributes.navigationArrowHoverClassicColor
				}
				setHoverClassicColor={ ( value ) =>
					setAttributes( { navigationArrowHoverClassicColor: value } )
				}
				hoverGradientColor={
					attributes.navigationArrowHoverGradientColor
				}
				setHoverGradientColor={ ( value ) =>
					setAttributes( {
						navigationArrowHoverGradientColor: value,
					} )
				}
				hoverCustomGradientSwitcher={
					attributes.navigationArrowHoverCustomGradientSwitcher
				}
				setHoverCustomGradientSwitcher={ ( value ) =>
					setAttributes( {
						navigationArrowHoverCustomGradientSwitcher: value,
					} )
				}
				hoverCustomGradientInputValue={
					attributes.navigationArrowHoverCustomGradientInputValue
				}
				setHoverCustomGradientInputValue={ ( value ) =>
					setAttributes( {
						navigationArrowHoverCustomGradientInputValue: value,
					} )
				}
				isBackgroundImage={ false }
			/>

			<>
				<Select2Control
					label={ __( 'Border Style', 'gslider-blocks' ) }
					options={ BORDER_STYLES }
					value={ attributes.navigationArrowBorder }
					onChange={ ( value ) =>
						setAttributes( { navigationArrowBorder: value } )
					}
				/>
				<SwitcherControl
					label={ __( 'Border Color', 'gslider-blocks' ) }
					options={ NORMAL_HOVER }
					value={ attributes.navigationArrowBorderColorSwitcher }
					onChange={ ( value ) =>
						setAttributes( {
							navigationArrowBorderColorSwitcher: value,
						} )
					}
				/>
				{ attributes.navigationArrowBorderColorSwitcher ===
					'normal' && (
					<ColorControl
						label={ __( 'Normal Color', 'gslider-blocks' ) }
						color={ attributes.navigationArrowBorderColor }
						onChangeColor={ ( value ) =>
							setAttributes( {
								navigationArrowBorderColor: value,
							} )
						}
					/>
				) }
				{ attributes.navigationArrowBorderColorSwitcher === 'hover' && (
					<ColorControl
						label={ __( 'Hover Color', 'gslider-blocks' ) }
						color={ attributes.navigationArrowBorderHoverColor }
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
					units={ attributes.navigationArrowBorderUnits }
					onChangeUnits={ ( value ) =>
						setAttributes( { navigationArrowBorderUnits: value } )
					}
					desktopSpacing={ attributes.navigationArrowDesktopBorder }
					onChangeDesktopSpacing={ ( value ) =>
						setAttributes( { navigationArrowDesktopBorder: value } )
					}
					desktopSpacingStyle={ ( value ) =>
						setAttributes( {
							navigationArrowDesktopBorderCssStyle: value,
						} )
					}
					tabletSpacing={ attributes.navigationArrowTabletBorder }
					onChangeTabletSpacing={ ( value ) =>
						setAttributes( { navigationArrowTabletBorder: value } )
					}
					tabletSpacingStyle={ ( value ) =>
						setAttributes( {
							navigationArrowTabletBorderCssStyle: value,
						} )
					}
					mobileSpacing={ attributes.navigationArrowMobileBorder }
					onChangeMobileSpacing={ ( value ) =>
						setAttributes( { navigationArrowMobileBorder: value } )
					}
					mobileSpacingStyle={ ( value ) =>
						setAttributes( {
							navigationArrowMobileBorderCssStyle: value,
						} )
					}
					isLinked={ attributes.navigationArrowBorderLink }
					onChangeLink={ ( value ) =>
						setAttributes( { navigationArrowBorderLink: value } )
					}
				/>
				<ResponsiveSpacingControl
					label={ __( 'Border Radius', 'gslider-blocks' ) }
					deviceType={ deviceType }
					onChangeDeviceType={ ( value ) =>
						setAttributes( { deviceType: value } )
					}
					units={ attributes.navigationArrowBorderRadiusUnits }
					onChangeUnits={ ( value ) =>
						setAttributes( {
							navigationArrowBorderRadiusUnits: value,
						} )
					}
					desktopSpacing={
						attributes.navigationArrowDesktopBorderRadius
					}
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
					tabletSpacing={
						attributes.navigationArrowTabletBorderRadius
					}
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
					mobileSpacing={
						attributes.navigationArrowMobileBorderRadius
					}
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
					isLinked={ attributes.navigationArrowBorderRadiusLink }
					onChangeLink={ ( value ) =>
						setAttributes( {
							navigationArrowBorderRadiusLink: value,
						} )
					}
				/>
			</>

			<>
				<SwitcherControl
					label={ __( 'Box Shadow', 'gslider-blocks' ) }
					options={ NORMAL_HOVER }
					value={ attributes.navigationArrowBoxShadowValuesSwitcher }
					onChange={ ( value ) =>
						setAttributes( {
							navigationArrowBoxShadowValuesSwitcher: value,
						} )
					}
				/>
				{ attributes.navigationArrowBoxShadowValuesSwitcher ===
					'normal' && (
					<BoxShadowSettingsControl
						label={ __( 'Normal Shadow', 'gslider-blocks' ) }
						onBoxShadowChange={ ( value ) =>
							setAttributes( {
								navigationArrowBoxShadowValues: value,
							} )
						}
						initialShadowValue={
							attributes.navigationArrowBoxShadowValues
						}
						onBoxShadowStyleChange={ ( value ) =>
							setAttributes( {
								navigationArrowBoxShadowCssValue: value,
							} )
						}
					/>
				) }
				{ attributes.navigationArrowBoxShadowValuesSwitcher ===
					'hover' && (
					<BoxShadowSettingsControl
						label={ __( 'Hover Shadow', 'gslider-blocks' ) }
						onBoxShadowChange={ ( value ) =>
							setAttributes( {
								navigationArrowBoxShadowHoverValues: value,
							} )
						}
						initialShadowValue={
							attributes.navigationArrowBoxShadowHoverValues
						}
						onBoxShadowStyleChange={ ( value ) =>
							setAttributes( {
								navigationArrowBoxShadowHoverCssValue: value,
							} )
						}
					/>
				) }
			</>
		</PanelBody>
	);
};

export default NavStylePanel;
