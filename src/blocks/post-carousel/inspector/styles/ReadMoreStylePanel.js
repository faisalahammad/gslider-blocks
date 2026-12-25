/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import {
	NORMAL_HOVER,
	TEXT_ALIGN,
	WIDTH_MODE,
	BORDER_STYLES,
} from '@Constants';
import SwitcherControl from '@Components/switcher-control';
import ResponsiveAlignmentControl from '@Components/responsive-alignment-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import Select2Control from '@Components/select2-control';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';
import ColorControl from '@Components/color-control';
import BackgroundControl from '@Components/background-control';
import ResponsiveSpacingControl from '@Components/responsive-spacing-control';
import BoxShadowSettingsControl from '@Components/box-shadow-control';

const BUTTON_HOVER_ANIMATIONS = [
	{ label: __( 'None', 'gslider-blocks' ), value: 'none' },
	{ label: __( 'Grow', 'gslider-blocks' ), value: 'grow' },
	{ label: __( 'Shrink', 'gslider-blocks' ), value: 'shrink' },
	{ label: __( 'Float Up', 'gslider-blocks' ), value: 'float' },
	{ label: __( 'Shift Right', 'gslider-blocks' ), value: 'shift-right' },
	{
		label: __( 'Shimmer (Shiny Sweep)', 'gslider-blocks' ),
		value: 'shimmer',
	},
	{ label: __( 'Pulse', 'gslider-blocks' ), value: 'pulse' },
];

const ICON_HOVER_ANIMATIONS = [
	{ label: __( 'None', 'gslider-blocks' ), value: 'none' },
	{ label: __( 'Slide Right', 'gslider-blocks' ), value: 'slide-right' },
	{ label: __( 'Slide Left', 'gslider-blocks' ), value: 'slide-left' },
	{ label: __( 'Zoom In', 'gslider-blocks' ), value: 'zoom-in' },
	{ label: __( 'Zoom Out', 'gslider-blocks' ), value: 'zoom-out' },
];

const ICON_SIZE_FALLBACKS = {
	px: '16',
	'%': '5',
	vh: '',
	vw: '',
	em: '1',
	rem: '1',
};

const ICON_WIDTH_FALLBACKS = {
	px: '46',
	'%': '5',
	vh: '',
	vw: '',
	em: '2.875',
	rem: '2.875',
};

const UNIT_BOUNDS_PX_200 = { px: { min: 0, max: 200, step: 1 } };

/**
 * Style inspector panels for Read More button typography, dimensions, animation, colors, and icon.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Current block attributes.
 * @param {Function} props.setAttributes Block attribute setter callback.
 * @param {string}   props.deviceType    Active responsive viewport.
 * @param {string}   props.openPanel     Currently expanded style panel key.
 * @param {Function} props.onTogglePanel Accordion toggle callback for panel key.
 * @return {Element} Read More button and icon style panels.
 */
const ReadMoreStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	openPanel,
	onTogglePanel,
} ) => {
	const {
		readMoreButtonWidth,
		readMoreButtonAlign,
		readMoreButtonHoverAnimation,
		readMoreButtonIconSize,
		readMoreButtonIconSizeUnits,
		readMoreButtonIconHoverAnimation,
		readMoreButtonIconWidth,
		readMoreButtonIconWidthUnits,
		readMoreButtonIconHeight,
		readMoreButtonIconHeightUnits,
		readMoreButtonIconGap,
		readMoreButtonIconGapUnits,
		readMoreButtonIconRotationSwitcher,
		readMoreButtonIconRotation,
		readMoreButtonIconHoverRotation,
	} = attributes;

	return (
		<>
			<PanelBody
				title={ __( 'Read More Button', 'gslider-blocks' ) }
				opened={ openPanel === 'read-more-button' }
				onToggle={ () => onTogglePanel( 'read-more-button' ) }
			>
				<ResponsiveTypographyControl
					fontFamily={ attributes.readMoreButtonFontFamily }
					onChangeFontFamily={ ( value ) =>
						setAttributes( { readMoreButtonFontFamily: value } )
					}
					fontSize={ attributes.readMoreButtonFontSize }
					onChangeFontSize={ ( value ) =>
						setAttributes( { readMoreButtonFontSize: value } )
					}
					fontSizeUnits={ attributes.readMoreButtonFontSizeUnits }
					onChangeFontSizeUnit={ ( value ) =>
						setAttributes( { readMoreButtonFontSizeUnits: value } )
					}
					fontWeight={ attributes.readMoreButtonFontWeight }
					onChangeFontWeight={ ( value ) =>
						setAttributes( { readMoreButtonFontWeight: value } )
					}
					fontStyle={ attributes.readMoreButtonFontStyle }
					onChangeFontStyle={ ( value ) =>
						setAttributes( { readMoreButtonFontStyle: value } )
					}
					textTransform={ attributes.readMoreButtonTextTransform }
					onChangeTextTransform={ ( value ) =>
						setAttributes( { readMoreButtonTextTransform: value } )
					}
					textDecoration={ attributes.readMoreButtonTextDecoration }
					onChangeTextDecoration={ ( value ) =>
						setAttributes( { readMoreButtonTextDecoration: value } )
					}
					lineHeight={ attributes.readMoreButtonLineHeight }
					onChangeLineHeight={ ( value ) =>
						setAttributes( { readMoreButtonLineHeight: value } )
					}
					lineHeightUnits={ attributes.readMoreButtonLineHeightUnits }
					onChangeLineHeightUnit={ ( value ) =>
						setAttributes( {
							readMoreButtonLineHeightUnits: value,
						} )
					}
					letterSpacing={ attributes.readMoreButtonLetterSpacing }
					onChangeLetterSpacing={ ( value ) =>
						setAttributes( { readMoreButtonLetterSpacing: value } )
					}
					letterSpacingUnits={
						attributes.readMoreButtonLetterSpacingUnits
					}
					onChangeLetterSpacingUnit={ ( value ) =>
						setAttributes( {
							readMoreButtonLetterSpacingUnits: value,
						} )
					}
					wordSpacing={ attributes.readMoreButtonWordSpacing }
					onChangeWordSpacing={ ( value ) =>
						setAttributes( { readMoreButtonWordSpacing: value } )
					}
					wordSpacingUnits={
						attributes.readMoreButtonWordSpacingUnits
					}
					onChangeWordSpacingUnit={ ( value ) =>
						setAttributes( {
							readMoreButtonWordSpacingUnits: value,
						} )
					}
					deviceType={ deviceType }
				/>

				<SwitcherControl
					label={ __( 'Button Width', 'gslider-blocks' ) }
					options={ WIDTH_MODE }
					// Four presets stored `auto` up to 1.2.3; the style code
					// treats every value but `full` as inline, so the switch does too.
					value={ readMoreButtonWidth === 'full' ? 'full' : 'inline' }
					onChange={ ( value ) =>
						setAttributes( { readMoreButtonWidth: value } )
					}
				/>

				{ readMoreButtonWidth !== 'full' && (
					<ResponsiveAlignmentControl
						label={ __( 'Button Alignment', 'gslider-blocks' ) }
						options={ TEXT_ALIGN }
						alignmentValue={ readMoreButtonAlign }
						setAlignmentValue={ ( value ) =>
							setAttributes( { readMoreButtonAlign: value } )
						}
						deviceType={ deviceType }
						setAttributes={ setAttributes }
					/>
				) }

				<Select2Control
					label={ __( 'Button Hover Animation', 'gslider-blocks' ) }
					options={ BUTTON_HOVER_ANIMATIONS }
					value={ readMoreButtonHoverAnimation }
					onChange={ ( value ) =>
						setAttributes( { readMoreButtonHoverAnimation: value } )
					}
				/>

				<>
					<SwitcherControl
						label={ __( 'Color', 'gslider-blocks' ) }
						options={ NORMAL_HOVER }
						value={ attributes.readMoreButtonColorSwitcher }
						onChange={ ( value ) =>
							setAttributes( {
								readMoreButtonColorSwitcher: value,
							} )
						}
					/>
					{ attributes.readMoreButtonColorSwitcher === 'normal' && (
						<ColorControl
							label={ __( 'Normal Color', 'gslider-blocks' ) }
							color={ attributes.readMoreButtonColor }
							onChangeColor={ ( value ) =>
								setAttributes( { readMoreButtonColor: value } )
							}
							defaultColor=""
						/>
					) }
					{ attributes.readMoreButtonColorSwitcher === 'hover' && (
						<ColorControl
							label={ __( 'Hover Color', 'gslider-blocks' ) }
							color={ attributes.readMoreButtonColorHover }
							onChangeColor={ ( value ) =>
								setAttributes( {
									readMoreButtonColorHover: value,
								} )
							}
							defaultColor=""
						/>
					) }
				</>

				<BackgroundControl
					label={ __( 'Background Color', 'gslider-blocks' ) }
					normalClassicDefaultColor="#d2d2d2c7"
					hoverClassicDefaultColor="#787878b8"
					normalBackgroundType={
						attributes.readMoreButtonNormalBackgroundType
					}
					setNormalBackgroundType={ ( value ) =>
						setAttributes( {
							readMoreButtonNormalBackgroundType: value,
						} )
					}
					normalClassicColor={
						attributes.readMoreButtonNormalClassicColor
					}
					setNormalClassicColor={ ( value ) =>
						setAttributes( {
							readMoreButtonNormalClassicColor: value,
						} )
					}
					normalGradientColor={
						attributes.readMoreButtonNormalGradientColor
					}
					setNormalGradientColor={ ( value ) =>
						setAttributes( {
							readMoreButtonNormalGradientColor: value,
						} )
					}
					normalCustomGradientSwitcher={
						attributes.readMoreButtonNormalCustomGradientSwitcher
					}
					setNormalCustomGradientSwitcher={ ( value ) =>
						setAttributes( {
							readMoreButtonNormalCustomGradientSwitcher: value,
						} )
					}
					normalCustomGradientInputValue={
						attributes.readMoreButtonNormalCustomGradientInputValue
					}
					setNormalCustomGradientInputValue={ ( value ) =>
						setAttributes( {
							readMoreButtonNormalCustomGradientInputValue: value,
						} )
					}
					hoverBackgroundType={
						attributes.readMoreButtonHoverBackgroundType
					}
					setHoverBackgroundType={ ( value ) =>
						setAttributes( {
							readMoreButtonHoverBackgroundType: value,
						} )
					}
					hoverClassicColor={
						attributes.readMoreButtonHoverClassicColor
					}
					setHoverClassicColor={ ( value ) =>
						setAttributes( {
							readMoreButtonHoverClassicColor: value,
						} )
					}
					hoverGradientColor={
						attributes.readMoreButtonHoverGradientColor
					}
					setHoverGradientColor={ ( value ) =>
						setAttributes( {
							readMoreButtonHoverGradientColor: value,
						} )
					}
					hoverCustomGradientSwitcher={
						attributes.readMoreButtonHoverCustomGradientSwitcher
					}
					setHoverCustomGradientSwitcher={ ( value ) =>
						setAttributes( {
							readMoreButtonHoverCustomGradientSwitcher: value,
						} )
					}
					hoverCustomGradientInputValue={
						attributes.readMoreButtonHoverCustomGradientInputValue
					}
					setHoverCustomGradientInputValue={ ( value ) =>
						setAttributes( {
							readMoreButtonHoverCustomGradientInputValue: value,
						} )
					}
					isBackgroundImage={ false }
				/>

				<>
					<Select2Control
						label={ __( 'Border Style', 'gslider-blocks' ) }
						options={ BORDER_STYLES }
						value={ attributes.readMoreButtonBorder }
						onChange={ ( value ) =>
							setAttributes( { readMoreButtonBorder: value } )
						}
					/>
					<SwitcherControl
						label={ __( 'Border Color', 'gslider-blocks' ) }
						options={ NORMAL_HOVER }
						value={ attributes.readMoreButtonBorderColorSwitcher }
						onChange={ ( value ) =>
							setAttributes( {
								readMoreButtonBorderColorSwitcher: value,
							} )
						}
					/>
					{ attributes.readMoreButtonBorderColorSwitcher ===
						'normal' && (
						<ColorControl
							label={ __( 'Normal Color', 'gslider-blocks' ) }
							color={ attributes.readMoreButtonBorderColor }
							onChangeColor={ ( value ) =>
								setAttributes( {
									readMoreButtonBorderColor: value,
								} )
							}
						/>
					) }
					{ attributes.readMoreButtonBorderColorSwitcher ===
						'hover' && (
						<ColorControl
							label={ __( 'Hover Color', 'gslider-blocks' ) }
							color={ attributes.readMoreButtonBorderHoverColor }
							onChangeColor={ ( value ) =>
								setAttributes( {
									readMoreButtonBorderHoverColor: value,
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
						units={ attributes.readMoreButtonBorderUnits }
						onChangeUnits={ ( value ) =>
							setAttributes( {
								readMoreButtonBorderUnits: value,
							} )
						}
						desktopSpacing={
							attributes.readMoreButtonDesktopBorder
						}
						onChangeDesktopSpacing={ ( value ) =>
							setAttributes( {
								readMoreButtonDesktopBorder: value,
							} )
						}
						desktopSpacingStyle={ ( value ) =>
							setAttributes( {
								readMoreButtonDesktopBorderCssStyle: value,
							} )
						}
						tabletSpacing={ attributes.readMoreButtonTabletBorder }
						onChangeTabletSpacing={ ( value ) =>
							setAttributes( {
								readMoreButtonTabletBorder: value,
							} )
						}
						tabletSpacingStyle={ ( value ) =>
							setAttributes( {
								readMoreButtonTabletBorderCssStyle: value,
							} )
						}
						mobileSpacing={ attributes.readMoreButtonMobileBorder }
						onChangeMobileSpacing={ ( value ) =>
							setAttributes( {
								readMoreButtonMobileBorder: value,
							} )
						}
						mobileSpacingStyle={ ( value ) =>
							setAttributes( {
								readMoreButtonMobileBorderCssStyle: value,
							} )
						}
						isLinked={ attributes.readMoreButtonBorderLink }
						onChangeLink={ ( value ) =>
							setAttributes( { readMoreButtonBorderLink: value } )
						}
					/>
					<ResponsiveSpacingControl
						label={ __( 'Border Radius', 'gslider-blocks' ) }
						deviceType={ deviceType }
						onChangeDeviceType={ ( value ) =>
							setAttributes( { deviceType: value } )
						}
						units={ attributes.readMoreButtonBorderRadiusUnits }
						onChangeUnits={ ( value ) =>
							setAttributes( {
								readMoreButtonBorderRadiusUnits: value,
							} )
						}
						desktopSpacing={
							attributes.readMoreButtonDesktopBorderRadius
						}
						onChangeDesktopSpacing={ ( value ) =>
							setAttributes( {
								readMoreButtonDesktopBorderRadius: value,
							} )
						}
						desktopSpacingStyle={ ( value ) =>
							setAttributes( {
								readMoreButtonDesktopBorderRadiusCssStyle:
									value,
							} )
						}
						tabletSpacing={
							attributes.readMoreButtonTabletBorderRadius
						}
						onChangeTabletSpacing={ ( value ) =>
							setAttributes( {
								readMoreButtonTabletBorderRadius: value,
							} )
						}
						tabletSpacingStyle={ ( value ) =>
							setAttributes( {
								readMoreButtonTabletBorderRadiusCssStyle: value,
							} )
						}
						mobileSpacing={
							attributes.readMoreButtonMobileBorderRadius
						}
						onChangeMobileSpacing={ ( value ) =>
							setAttributes( {
								readMoreButtonMobileBorderRadius: value,
							} )
						}
						mobileSpacingStyle={ ( value ) =>
							setAttributes( {
								readMoreButtonMobileBorderRadiusCssStyle: value,
							} )
						}
						isLinked={ attributes.readMoreButtonBorderRadiusLink }
						onChangeLink={ ( value ) =>
							setAttributes( {
								readMoreButtonBorderRadiusLink: value,
							} )
						}
					/>
				</>

				<>
					<SwitcherControl
						label={ __( 'Box Shadow', 'gslider-blocks' ) }
						options={ NORMAL_HOVER }
						value={
							attributes.readMoreButtonBoxShadowValuesSwitcher
						}
						onChange={ ( value ) =>
							setAttributes( {
								readMoreButtonBoxShadowValuesSwitcher: value,
							} )
						}
					/>
					{ attributes.readMoreButtonBoxShadowValuesSwitcher ===
						'normal' && (
						<BoxShadowSettingsControl
							label={ __( 'Normal Shadow', 'gslider-blocks' ) }
							onBoxShadowChange={ ( value ) =>
								setAttributes( {
									readMoreButtonBoxShadowValues: value,
								} )
							}
							initialShadowValue={
								attributes.readMoreButtonBoxShadowValues
							}
							onBoxShadowStyleChange={ ( value ) =>
								setAttributes( {
									readMoreButtonBoxShadowCssValue: value,
								} )
							}
						/>
					) }
					{ attributes.readMoreButtonBoxShadowValuesSwitcher ===
						'hover' && (
						<BoxShadowSettingsControl
							label={ __( 'Hover Shadow', 'gslider-blocks' ) }
							onBoxShadowChange={ ( value ) =>
								setAttributes( {
									readMoreButtonBoxShadowHoverValues: value,
								} )
							}
							initialShadowValue={
								attributes.readMoreButtonBoxShadowHoverValues
							}
							onBoxShadowStyleChange={ ( value ) =>
								setAttributes( {
									readMoreButtonBoxShadowHoverCssValue: value,
								} )
							}
						/>
					) }
				</>

				<ResponsiveSpacingControl
					label={ __( 'Margin', 'gslider-blocks' ) }
					deviceType={ deviceType }
					onChangeDeviceType={ ( value ) =>
						setAttributes( { deviceType: value } )
					}
					units={ attributes.readMoreButtonMarginUnits }
					onChangeUnits={ ( value ) =>
						setAttributes( { readMoreButtonMarginUnits: value } )
					}
					desktopSpacing={ attributes.readMoreButtonDesktopMargin }
					onChangeDesktopSpacing={ ( value ) =>
						setAttributes( { readMoreButtonDesktopMargin: value } )
					}
					desktopSpacingStyle={ ( value ) =>
						setAttributes( {
							readMoreButtonDesktopMarginCssStyle: value,
						} )
					}
					tabletSpacing={ attributes.readMoreButtonTabletMargin }
					onChangeTabletSpacing={ ( value ) =>
						setAttributes( { readMoreButtonTabletMargin: value } )
					}
					tabletSpacingStyle={ ( value ) =>
						setAttributes( {
							readMoreButtonTabletMarginCssStyle: value,
						} )
					}
					mobileSpacing={ attributes.readMoreButtonMobileMargin }
					onChangeMobileSpacing={ ( value ) =>
						setAttributes( { readMoreButtonMobileMargin: value } )
					}
					mobileSpacingStyle={ ( value ) =>
						setAttributes( {
							readMoreButtonMobileMarginCssStyle: value,
						} )
					}
					isLinked={ attributes.readMoreButtonMarginLink }
					onChangeLink={ ( value ) =>
						setAttributes( { readMoreButtonMarginLink: value } )
					}
				/>

				<ResponsiveSpacingControl
					label={ __( 'Padding', 'gslider-blocks' ) }
					deviceType={ deviceType }
					onChangeDeviceType={ ( value ) =>
						setAttributes( { deviceType: value } )
					}
					units={ attributes.readMoreButtonPaddingUnits }
					onChangeUnits={ ( value ) =>
						setAttributes( { readMoreButtonPaddingUnits: value } )
					}
					desktopSpacing={ attributes.readMoreButtonDesktopPadding }
					onChangeDesktopSpacing={ ( value ) =>
						setAttributes( { readMoreButtonDesktopPadding: value } )
					}
					desktopSpacingStyle={ ( value ) =>
						setAttributes( {
							readMoreButtonDesktopPaddingCssStyle: value,
						} )
					}
					tabletSpacing={ attributes.readMoreButtonTabletPadding }
					onChangeTabletSpacing={ ( value ) =>
						setAttributes( { readMoreButtonTabletPadding: value } )
					}
					tabletSpacingStyle={ ( value ) =>
						setAttributes( {
							readMoreButtonTabletPaddingCssStyle: value,
						} )
					}
					mobileSpacing={ attributes.readMoreButtonMobilePadding }
					onChangeMobileSpacing={ ( value ) =>
						setAttributes( { readMoreButtonMobilePadding: value } )
					}
					mobileSpacingStyle={ ( value ) =>
						setAttributes( {
							readMoreButtonMobilePaddingCssStyle: value,
						} )
					}
					isLinked={ attributes.readMoreButtonPaddingLink }
					onChangeLink={ ( value ) =>
						setAttributes( { readMoreButtonPaddingLink: value } )
					}
				/>
			</PanelBody>

			<PanelBody
				title={ __( 'Read More Button Icon', 'gslider-blocks' ) }
				opened={ openPanel === 'readMoreButtonIcon' }
				onToggle={ () => onTogglePanel( 'readMoreButtonIcon' ) }
			>
				<ResponsiveRangeControl
					label={ __( 'Icon Size', 'gslider-blocks' ) }
					rangeValue={ readMoreButtonIconSize }
					onChangeValue={ ( value ) =>
						setAttributes( { readMoreButtonIconSize: value } )
					}
					onUnitChange={ ( value ) =>
						setAttributes( { readMoreButtonIconSizeUnits: value } )
					}
					deviceType={ deviceType }
					units={ readMoreButtonIconSizeUnits }
					resetFallbackValue={ ICON_SIZE_FALLBACKS }
					unitBounds={ UNIT_BOUNDS_PX_200 }
				/>

				<Select2Control
					label={ __( 'Icon Hover Animation', 'gslider-blocks' ) }
					options={ ICON_HOVER_ANIMATIONS }
					value={ readMoreButtonIconHoverAnimation }
					onChange={ ( value ) =>
						setAttributes( {
							readMoreButtonIconHoverAnimation: value,
						} )
					}
				/>

				<ResponsiveRangeControl
					label={ __( 'Width', 'gslider-blocks' ) }
					rangeValue={ readMoreButtonIconWidth }
					onChangeValue={ ( value ) =>
						setAttributes( { readMoreButtonIconWidth: value } )
					}
					onUnitChange={ ( value ) =>
						setAttributes( { readMoreButtonIconWidthUnits: value } )
					}
					deviceType={ deviceType }
					units={ readMoreButtonIconWidthUnits }
					resetFallbackValue={ ICON_WIDTH_FALLBACKS }
					unitBounds={ UNIT_BOUNDS_PX_200 }
				/>

				<ResponsiveRangeControl
					label={ __( 'Height', 'gslider-blocks' ) }
					rangeValue={ readMoreButtonIconHeight }
					onChangeValue={ ( value ) =>
						setAttributes( { readMoreButtonIconHeight: value } )
					}
					onUnitChange={ ( value ) =>
						setAttributes( {
							readMoreButtonIconHeightUnits: value,
						} )
					}
					deviceType={ deviceType }
					units={ readMoreButtonIconHeightUnits }
					resetFallbackValue={ ICON_SIZE_FALLBACKS }
					unitBounds={ UNIT_BOUNDS_PX_200 }
				/>

				<ResponsiveRangeControl
					min={ 0 }
					max={ 100 }
					label={ __( 'Gap', 'gslider-blocks' ) }
					rangeValue={ readMoreButtonIconGap }
					onChangeValue={ ( value ) =>
						setAttributes( { readMoreButtonIconGap: value } )
					}
					onUnitChange={ ( value ) =>
						setAttributes( { readMoreButtonIconGapUnits: value } )
					}
					deviceType={ deviceType }
					units={ readMoreButtonIconGapUnits }
					resetFallbackValue={ { px: '8', em: '0.5', rem: '0.5' } }
				/>

				<SwitcherControl
					label={ __( 'Icon Rotation', 'gslider-blocks' ) }
					options={ NORMAL_HOVER }
					value={ readMoreButtonIconRotationSwitcher }
					onChange={ ( value ) =>
						setAttributes( {
							readMoreButtonIconRotationSwitcher: value,
						} )
					}
				/>

				{ readMoreButtonIconRotationSwitcher === 'normal' && (
					<ResponsiveRangeControl
						min={ -360 }
						max={ 360 }
						label={ __( 'Icon Rotation (deg)', 'gslider-blocks' ) }
						rangeValue={ readMoreButtonIconRotation }
						onChangeValue={ ( value ) =>
							setAttributes( {
								readMoreButtonIconRotation: value,
							} )
						}
						deviceType={ deviceType }
						step={ 1 }
						resetFallbackValue="0"
						isRangeUnit={ false }
					/>
				) }

				{ readMoreButtonIconRotationSwitcher === 'hover' && (
					<ResponsiveRangeControl
						min={ -360 }
						max={ 360 }
						label={ __(
							'Icon Hover Rotation (deg)',
							'gslider-blocks'
						) }
						rangeValue={ readMoreButtonIconHoverRotation }
						onChangeValue={ ( value ) =>
							setAttributes( {
								readMoreButtonIconHoverRotation: value,
							} )
						}
						deviceType={ deviceType }
						step={ 1 }
						resetFallbackValue="0"
						isRangeUnit={ false }
					/>
				) }

				<>
					<SwitcherControl
						label={ __( 'Icon Color', 'gslider-blocks' ) }
						options={ NORMAL_HOVER }
						value={ attributes.readMoreButtonIconColorSwitcher }
						onChange={ ( value ) =>
							setAttributes( {
								readMoreButtonIconColorSwitcher: value,
							} )
						}
					/>
					{ attributes.readMoreButtonIconColorSwitcher ===
						'normal' && (
						<ColorControl
							label={ __( 'Normal Color', 'gslider-blocks' ) }
							color={ attributes.readMoreButtonIconColor }
							onChangeColor={ ( value ) =>
								setAttributes( {
									readMoreButtonIconColor: value,
								} )
							}
							defaultColor="#333333"
						/>
					) }
					{ attributes.readMoreButtonIconColorSwitcher ===
						'hover' && (
						<ColorControl
							label={ __( 'Hover Color', 'gslider-blocks' ) }
							color={ attributes.readMoreButtonIconColorHover }
							onChangeColor={ ( value ) =>
								setAttributes( {
									readMoreButtonIconColorHover: value,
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
						attributes.readMoreButtonIconNormalBackgroundType
					}
					setNormalBackgroundType={ ( value ) =>
						setAttributes( {
							readMoreButtonIconNormalBackgroundType: value,
						} )
					}
					normalClassicColor={
						attributes.readMoreButtonIconNormalClassicColor
					}
					setNormalClassicColor={ ( value ) =>
						setAttributes( {
							readMoreButtonIconNormalClassicColor: value,
						} )
					}
					normalGradientColor={
						attributes.readMoreButtonIconNormalGradientColor
					}
					setNormalGradientColor={ ( value ) =>
						setAttributes( {
							readMoreButtonIconNormalGradientColor: value,
						} )
					}
					normalCustomGradientSwitcher={
						attributes.readMoreButtonIconNormalCustomGradientSwitcher
					}
					setNormalCustomGradientSwitcher={ ( value ) =>
						setAttributes( {
							readMoreButtonIconNormalCustomGradientSwitcher:
								value,
						} )
					}
					normalCustomGradientInputValue={
						attributes.readMoreButtonIconNormalCustomGradientInputValue
					}
					setNormalCustomGradientInputValue={ ( value ) =>
						setAttributes( {
							readMoreButtonIconNormalCustomGradientInputValue:
								value,
						} )
					}
					hoverBackgroundType={
						attributes.readMoreButtonIconHoverBackgroundType
					}
					setHoverBackgroundType={ ( value ) =>
						setAttributes( {
							readMoreButtonIconHoverBackgroundType: value,
						} )
					}
					hoverClassicColor={
						attributes.readMoreButtonIconHoverClassicColor
					}
					setHoverClassicColor={ ( value ) =>
						setAttributes( {
							readMoreButtonIconHoverClassicColor: value,
						} )
					}
					hoverGradientColor={
						attributes.readMoreButtonIconHoverGradientColor
					}
					setHoverGradientColor={ ( value ) =>
						setAttributes( {
							readMoreButtonIconHoverGradientColor: value,
						} )
					}
					hoverCustomGradientSwitcher={
						attributes.readMoreButtonIconHoverCustomGradientSwitcher
					}
					setHoverCustomGradientSwitcher={ ( value ) =>
						setAttributes( {
							readMoreButtonIconHoverCustomGradientSwitcher:
								value,
						} )
					}
					hoverCustomGradientInputValue={
						attributes.readMoreButtonIconHoverCustomGradientInputValue
					}
					setHoverCustomGradientInputValue={ ( value ) =>
						setAttributes( {
							readMoreButtonIconHoverCustomGradientInputValue:
								value,
						} )
					}
					isBackgroundImage={ false }
				/>

				<>
					<Select2Control
						label={ __( 'Border Style', 'gslider-blocks' ) }
						options={ BORDER_STYLES }
						value={ attributes.readMoreButtonIconBorder }
						onChange={ ( value ) =>
							setAttributes( { readMoreButtonIconBorder: value } )
						}
					/>
					<SwitcherControl
						label={ __( 'Border Color', 'gslider-blocks' ) }
						options={ NORMAL_HOVER }
						value={
							attributes.readMoreButtonIconBorderColorSwitcher
						}
						onChange={ ( value ) =>
							setAttributes( {
								readMoreButtonIconBorderColorSwitcher: value,
							} )
						}
					/>
					{ attributes.readMoreButtonIconBorderColorSwitcher ===
						'normal' && (
						<ColorControl
							label={ __( 'Normal Color', 'gslider-blocks' ) }
							color={ attributes.readMoreButtonIconBorderColor }
							onChangeColor={ ( value ) =>
								setAttributes( {
									readMoreButtonIconBorderColor: value,
								} )
							}
						/>
					) }
					{ attributes.readMoreButtonIconBorderColorSwitcher ===
						'hover' && (
						<ColorControl
							label={ __( 'Hover Color', 'gslider-blocks' ) }
							color={
								attributes.readMoreButtonIconBorderHoverColor
							}
							onChangeColor={ ( value ) =>
								setAttributes( {
									readMoreButtonIconBorderHoverColor: value,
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
						units={ attributes.readMoreButtonIconBorderUnits }
						onChangeUnits={ ( value ) =>
							setAttributes( {
								readMoreButtonIconBorderUnits: value,
							} )
						}
						desktopSpacing={
							attributes.readMoreButtonIconDesktopBorder
						}
						onChangeDesktopSpacing={ ( value ) =>
							setAttributes( {
								readMoreButtonIconDesktopBorder: value,
							} )
						}
						desktopSpacingStyle={ ( value ) =>
							setAttributes( {
								readMoreButtonIconDesktopBorderCssStyle: value,
							} )
						}
						tabletSpacing={
							attributes.readMoreButtonIconTabletBorder
						}
						onChangeTabletSpacing={ ( value ) =>
							setAttributes( {
								readMoreButtonIconTabletBorder: value,
							} )
						}
						tabletSpacingStyle={ ( value ) =>
							setAttributes( {
								readMoreButtonIconTabletBorderCssStyle: value,
							} )
						}
						mobileSpacing={
							attributes.readMoreButtonIconMobileBorder
						}
						onChangeMobileSpacing={ ( value ) =>
							setAttributes( {
								readMoreButtonIconMobileBorder: value,
							} )
						}
						mobileSpacingStyle={ ( value ) =>
							setAttributes( {
								readMoreButtonIconMobileBorderCssStyle: value,
							} )
						}
						isLinked={ attributes.readMoreButtonIconBorderLink }
						onChangeLink={ ( value ) =>
							setAttributes( {
								readMoreButtonIconBorderLink: value,
							} )
						}
					/>
					<ResponsiveSpacingControl
						label={ __( 'Border Radius', 'gslider-blocks' ) }
						deviceType={ deviceType }
						onChangeDeviceType={ ( value ) =>
							setAttributes( { deviceType: value } )
						}
						units={ attributes.readMoreButtonIconBorderRadiusUnits }
						onChangeUnits={ ( value ) =>
							setAttributes( {
								readMoreButtonIconBorderRadiusUnits: value,
							} )
						}
						desktopSpacing={
							attributes.readMoreButtonIconDesktopBorderRadius
						}
						onChangeDesktopSpacing={ ( value ) =>
							setAttributes( {
								readMoreButtonIconDesktopBorderRadius: value,
							} )
						}
						desktopSpacingStyle={ ( value ) =>
							setAttributes( {
								readMoreButtonIconDesktopBorderRadiusCssStyle:
									value,
							} )
						}
						tabletSpacing={
							attributes.readMoreButtonIconTabletBorderRadius
						}
						onChangeTabletSpacing={ ( value ) =>
							setAttributes( {
								readMoreButtonIconTabletBorderRadius: value,
							} )
						}
						tabletSpacingStyle={ ( value ) =>
							setAttributes( {
								readMoreButtonIconTabletBorderRadiusCssStyle:
									value,
							} )
						}
						mobileSpacing={
							attributes.readMoreButtonIconMobileBorderRadius
						}
						onChangeMobileSpacing={ ( value ) =>
							setAttributes( {
								readMoreButtonIconMobileBorderRadius: value,
							} )
						}
						mobileSpacingStyle={ ( value ) =>
							setAttributes( {
								readMoreButtonIconMobileBorderRadiusCssStyle:
									value,
							} )
						}
						isLinked={
							attributes.readMoreButtonIconBorderRadiusLink
						}
						onChangeLink={ ( value ) =>
							setAttributes( {
								readMoreButtonIconBorderRadiusLink: value,
							} )
						}
					/>
				</>

				<>
					<SwitcherControl
						label={ __( 'Box Shadow', 'gslider-blocks' ) }
						options={ NORMAL_HOVER }
						value={
							attributes.readMoreButtonIconBoxShadowValuesSwitcher
						}
						onChange={ ( value ) =>
							setAttributes( {
								readMoreButtonIconBoxShadowValuesSwitcher:
									value,
							} )
						}
					/>
					{ attributes.readMoreButtonIconBoxShadowValuesSwitcher ===
						'normal' && (
						<BoxShadowSettingsControl
							label={ __( 'Normal Shadow', 'gslider-blocks' ) }
							onBoxShadowChange={ ( value ) =>
								setAttributes( {
									readMoreButtonIconBoxShadowValues: value,
								} )
							}
							initialShadowValue={
								attributes.readMoreButtonIconBoxShadowValues
							}
							onBoxShadowStyleChange={ ( value ) =>
								setAttributes( {
									readMoreButtonIconBoxShadowCssValue: value,
								} )
							}
						/>
					) }
					{ attributes.readMoreButtonIconBoxShadowValuesSwitcher ===
						'hover' && (
						<BoxShadowSettingsControl
							label={ __( 'Hover Shadow', 'gslider-blocks' ) }
							onBoxShadowChange={ ( value ) =>
								setAttributes( {
									readMoreButtonIconBoxShadowHoverValues:
										value,
								} )
							}
							initialShadowValue={
								attributes.readMoreButtonIconBoxShadowHoverValues
							}
							onBoxShadowStyleChange={ ( value ) =>
								setAttributes( {
									readMoreButtonIconBoxShadowHoverCssValue:
										value,
								} )
							}
						/>
					) }
				</>
			</PanelBody>
		</>
	);
};

export default ReadMoreStylePanel;
