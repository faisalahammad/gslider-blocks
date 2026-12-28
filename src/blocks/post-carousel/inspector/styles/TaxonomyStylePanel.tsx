/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import { TEXT_ALIGN, BORDER_STYLES, NORMAL_HOVER } from '@Constants';
import ResponsiveAlignmentControl from '@Components/responsive-alignment-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';
import SwitcherControl from '@Components/switcher-control';
import ColorControl from '@Components/color-control';
import BackgroundControl from '@Components/background-control';
import ResponsiveSpacingControl from '@Components/responsive-spacing-control';
import Select2Control from '@Components/select2-control';
import BoxShadowSettingsControl from '@Components/box-shadow-control';
import type { TaxonomyStylePanelProps } from '../../types';

/**
 * Shared style inspector panel for post categories and tags taxonomy badges.
 *
 * @param props               Component properties.
 * @param props.title         Panel heading label ('Categories' or 'Tags').
 * @param props.prefix        Attribute prefix ('postCategory' or 'postTag').
 * @param props.attributes    Current block attributes.
 * @param props.setAttributes Block attribute setter callback.
 * @param props.deviceType    Active responsive viewport.
 * @param props.isOpen        Whether panel is expanded.
 * @param props.onToggle      Panel toggle callback.
 * @return Taxonomy style panel element.
 */
const TaxonomyStylePanel = ( {
	title,
	prefix,
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
}: TaxonomyStylePanelProps ) => {
	const alignKey = `${ prefix }Align` as const;
	const gapKey = `${ prefix }Gap` as const;
	const gapUnitsKey = `${ prefix }GapUnits` as const;

	return (
		<PanelBody title={ title } opened={ isOpen } onToggle={ onToggle }>
			<ResponsiveTypographyControl
				fontFamily={ attributes[ `${ prefix }FontFamily` ] }
				onChangeFontFamily={ ( value ) =>
					setAttributes( { [ `${ prefix }FontFamily` ]: value } )
				}
				fontSize={ attributes[ `${ prefix }FontSize` ] }
				onChangeFontSize={ ( value ) =>
					setAttributes( { [ `${ prefix }FontSize` ]: value } )
				}
				fontSizeUnits={ attributes[ `${ prefix }FontSizeUnits` ] }
				onChangeFontSizeUnit={ ( value ) =>
					setAttributes( { [ `${ prefix }FontSizeUnits` ]: value } )
				}
				fontWeight={ attributes[ `${ prefix }FontWeight` ] }
				onChangeFontWeight={ ( value ) =>
					setAttributes( { [ `${ prefix }FontWeight` ]: value } )
				}
				fontStyle={ attributes[ `${ prefix }FontStyle` ] }
				onChangeFontStyle={ ( value ) =>
					setAttributes( { [ `${ prefix }FontStyle` ]: value } )
				}
				textTransform={ attributes[ `${ prefix }TextTransform` ] }
				onChangeTextTransform={ ( value ) =>
					setAttributes( { [ `${ prefix }TextTransform` ]: value } )
				}
				textDecoration={ attributes[ `${ prefix }TextDecoration` ] }
				onChangeTextDecoration={ ( value ) =>
					setAttributes( { [ `${ prefix }TextDecoration` ]: value } )
				}
				lineHeight={ attributes[ `${ prefix }LineHeight` ] }
				onChangeLineHeight={ ( value ) =>
					setAttributes( { [ `${ prefix }LineHeight` ]: value } )
				}
				lineHeightUnits={ attributes[ `${ prefix }LineHeightUnits` ] }
				onChangeLineHeightUnit={ ( value ) =>
					setAttributes( { [ `${ prefix }LineHeightUnits` ]: value } )
				}
				letterSpacing={ attributes[ `${ prefix }LetterSpacing` ] }
				onChangeLetterSpacing={ ( value ) =>
					setAttributes( { [ `${ prefix }LetterSpacing` ]: value } )
				}
				letterSpacingUnits={
					attributes[ `${ prefix }LetterSpacingUnits` ]
				}
				onChangeLetterSpacingUnit={ ( value ) =>
					setAttributes( {
						[ `${ prefix }LetterSpacingUnits` ]: value,
					} )
				}
				wordSpacing={ attributes[ `${ prefix }WordSpacing` ] }
				onChangeWordSpacing={ ( value ) =>
					setAttributes( { [ `${ prefix }WordSpacing` ]: value } )
				}
				wordSpacingUnits={ attributes[ `${ prefix }WordSpacingUnits` ] }
				onChangeWordSpacingUnit={ ( value ) =>
					setAttributes( {
						[ `${ prefix }WordSpacingUnits` ]: value,
					} )
				}
				deviceType={ deviceType }
			/>

			<ResponsiveAlignmentControl
				label={ __( 'Alignment', 'gslider-blocks' ) }
				options={ TEXT_ALIGN }
				alignmentValue={ attributes[ alignKey ] }
				setAlignmentValue={ ( value ) =>
					setAttributes( { [ alignKey ]: value } )
				}
				deviceType={ deviceType }
				setAttributes={ setAttributes }
			/>

			<>
				<SwitcherControl
					label={ __( 'Text Color', 'gslider-blocks' ) }
					options={ NORMAL_HOVER }
					value={ attributes[ `${ prefix }ColorSwitcher` ] }
					onChange={ ( value ) =>
						setAttributes( {
							[ `${ prefix }ColorSwitcher` ]: value,
						} )
					}
				/>
				{ attributes[ `${ prefix }ColorSwitcher` ] === 'normal' && (
					<ColorControl
						label={ __( 'Normal Color', 'gslider-blocks' ) }
						color={ attributes[ `${ prefix }Color` ] }
						onChangeColor={ ( value ) =>
							setAttributes( { [ `${ prefix }Color` ]: value } )
						}
						defaultColor=""
					/>
				) }
				{ attributes[ `${ prefix }ColorSwitcher` ] === 'hover' && (
					<ColorControl
						label={ __( 'Hover Color', 'gslider-blocks' ) }
						color={ attributes[ `${ prefix }ColorHover` ] }
						onChangeColor={ ( value ) =>
							setAttributes( {
								[ `${ prefix }ColorHover` ]: value,
							} )
						}
						defaultColor=""
					/>
				) }
			</>

			<BackgroundControl
				label={ __( 'Background Color', 'gslider-blocks' ) }
				deviceType={ deviceType }
				setAttributes={ setAttributes }
				normalBackgroundType={
					attributes[ `${ prefix }NormalBackgroundType` ]
				}
				setNormalBackgroundType={ ( value ) =>
					setAttributes( {
						[ `${ prefix }NormalBackgroundType` ]: value,
					} )
				}
				normalClassicColor={
					attributes[ `${ prefix }NormalClassicColor` ]
				}
				setNormalClassicColor={ ( value ) =>
					setAttributes( {
						[ `${ prefix }NormalClassicColor` ]: value,
					} )
				}
				normalGradientColor={
					attributes[ `${ prefix }NormalGradientColor` ]
				}
				setNormalGradientColor={ ( value ) =>
					setAttributes( {
						[ `${ prefix }NormalGradientColor` ]: value,
					} )
				}
				normalCustomGradientSwitcher={
					attributes[ `${ prefix }NormalCustomGradientSwitcher` ]
				}
				setNormalCustomGradientSwitcher={ ( value ) =>
					setAttributes( {
						[ `${ prefix }NormalCustomGradientSwitcher` ]: value,
					} )
				}
				normalCustomGradientInputValue={
					attributes[ `${ prefix }NormalCustomGradientInputValue` ]
				}
				setNormalCustomGradientInputValue={ ( value ) =>
					setAttributes( {
						[ `${ prefix }NormalCustomGradientInputValue` ]: value,
					} )
				}
				hoverBackgroundType={
					attributes[ `${ prefix }HoverBackgroundType` ]
				}
				setHoverBackgroundType={ ( value ) =>
					setAttributes( {
						[ `${ prefix }HoverBackgroundType` ]: value,
					} )
				}
				hoverClassicColor={
					attributes[ `${ prefix }HoverClassicColor` ]
				}
				setHoverClassicColor={ ( value ) =>
					setAttributes( {
						[ `${ prefix }HoverClassicColor` ]: value,
					} )
				}
				hoverGradientColor={
					attributes[ `${ prefix }HoverGradientColor` ]
				}
				setHoverGradientColor={ ( value ) =>
					setAttributes( {
						[ `${ prefix }HoverGradientColor` ]: value,
					} )
				}
				hoverCustomGradientSwitcher={
					attributes[ `${ prefix }HoverCustomGradientSwitcher` ]
				}
				setHoverCustomGradientSwitcher={ ( value ) =>
					setAttributes( {
						[ `${ prefix }HoverCustomGradientSwitcher` ]: value,
					} )
				}
				hoverCustomGradientInputValue={
					attributes[ `${ prefix }HoverCustomGradientInputValue` ]
				}
				setHoverCustomGradientInputValue={ ( value ) =>
					setAttributes( {
						[ `${ prefix }HoverCustomGradientInputValue` ]: value,
					} )
				}
				isBackgroundImage={ false }
			/>

			<>
				<Select2Control
					label={ __( 'Border Style', 'gslider-blocks' ) }
					options={ BORDER_STYLES }
					value={ attributes[ `${ prefix }Border` ] }
					onChange={ ( value ) =>
						setAttributes( { [ `${ prefix }Border` ]: value } )
					}
				/>
				{ attributes[ `${ prefix }Border` ] !== 'none' && (
					<>
						<SwitcherControl
							label={ __( 'Border Color', 'gslider-blocks' ) }
							options={ NORMAL_HOVER }
							value={
								attributes[ `${ prefix }BorderColorSwitcher` ]
							}
							onChange={ ( value ) =>
								setAttributes( {
									[ `${ prefix }BorderColorSwitcher` ]: value,
								} )
							}
						/>
						{ attributes[ `${ prefix }BorderColorSwitcher` ] ===
							'normal' && (
							<ColorControl
								label={ __( 'Border Color', 'gslider-blocks' ) }
								color={ attributes[ `${ prefix }BorderColor` ] }
								onChangeColor={ ( value ) =>
									setAttributes( {
										[ `${ prefix }BorderColor` ]: value,
									} )
								}
							/>
						) }
						{ attributes[ `${ prefix }BorderColorSwitcher` ] ===
							'hover' && (
							<ColorControl
								label={ __( 'Hover Color', 'gslider-blocks' ) }
								color={
									attributes[ `${ prefix }BorderHoverColor` ]
								}
								onChangeColor={ ( value ) =>
									setAttributes( {
										[ `${ prefix }BorderHoverColor` ]:
											value,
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
							units={ attributes[ `${ prefix }BorderUnits` ] }
							onChangeUnits={ ( value ) =>
								setAttributes( {
									[ `${ prefix }BorderUnits` ]: value,
								} )
							}
							desktopSpacing={
								attributes[ `${ prefix }BorderDesktop` ]
							}
							onChangeDesktopSpacing={ ( value ) =>
								setAttributes( {
									[ `${ prefix }BorderDesktop` ]: value,
								} )
							}
							desktopSpacingStyle={ ( value ) =>
								setAttributes( {
									[ `${ prefix }BorderDesktopCssStyle` ]:
										value,
								} )
							}
							tabletSpacing={
								attributes[ `${ prefix }BorderTablet` ]
							}
							onChangeTabletSpacing={ ( value ) =>
								setAttributes( {
									[ `${ prefix }BorderTablet` ]: value,
								} )
							}
							tabletSpacingStyle={ ( value ) =>
								setAttributes( {
									[ `${ prefix }BorderTabletCssStyle` ]:
										value,
								} )
							}
							mobileSpacing={
								attributes[ `${ prefix }BorderMobile` ]
							}
							onChangeMobileSpacing={ ( value ) =>
								setAttributes( {
									[ `${ prefix }BorderMobile` ]: value,
								} )
							}
							mobileSpacingStyle={ ( value ) =>
								setAttributes( {
									[ `${ prefix }BorderMobileCssStyle` ]:
										value,
								} )
							}
							isLinked={ attributes[ `${ prefix }BorderLink` ] }
							onChangeLink={ ( value ) =>
								setAttributes( {
									[ `${ prefix }BorderLink` ]: value,
								} )
							}
						/>
					</>
				) }
				<ResponsiveSpacingControl
					label={ __( 'Border Radius', 'gslider-blocks' ) }
					deviceType={ deviceType }
					onChangeDeviceType={ ( value ) =>
						setAttributes( { deviceType: value } )
					}
					units={ attributes[ `${ prefix }BorderRadiusUnits` ] }
					onChangeUnits={ ( value ) =>
						setAttributes( {
							[ `${ prefix }BorderRadiusUnits` ]: value,
						} )
					}
					desktopSpacing={
						attributes[ `${ prefix }BorderRadiusDesktop` ]
					}
					onChangeDesktopSpacing={ ( value ) =>
						setAttributes( {
							[ `${ prefix }BorderRadiusDesktop` ]: value,
						} )
					}
					desktopSpacingStyle={ ( value ) =>
						setAttributes( {
							[ `${ prefix }BorderRadiusDesktopCssStyle` ]: value,
						} )
					}
					tabletSpacing={
						attributes[ `${ prefix }BorderRadiusTablet` ]
					}
					onChangeTabletSpacing={ ( value ) =>
						setAttributes( {
							[ `${ prefix }BorderRadiusTablet` ]: value,
						} )
					}
					tabletSpacingStyle={ ( value ) =>
						setAttributes( {
							[ `${ prefix }BorderRadiusTabletCssStyle` ]: value,
						} )
					}
					mobileSpacing={
						attributes[ `${ prefix }BorderRadiusMobile` ]
					}
					onChangeMobileSpacing={ ( value ) =>
						setAttributes( {
							[ `${ prefix }BorderRadiusMobile` ]: value,
						} )
					}
					mobileSpacingStyle={ ( value ) =>
						setAttributes( {
							[ `${ prefix }BorderRadiusMobileCssStyle` ]: value,
						} )
					}
					isLinked={ attributes[ `${ prefix }BorderRadiusLink` ] }
					onChangeLink={ ( value ) =>
						setAttributes( {
							[ `${ prefix }BorderRadiusLink` ]: value,
						} )
					}
				/>
			</>

			<>
				<SwitcherControl
					label={ __( 'Box Shadow', 'gslider-blocks' ) }
					options={ NORMAL_HOVER }
					value={ attributes[ `${ prefix }BoxShadowValuesSwitcher` ] }
					onChange={ ( value ) =>
						setAttributes( {
							[ `${ prefix }BoxShadowValuesSwitcher` ]: value,
						} )
					}
				/>
				{ attributes[ `${ prefix }BoxShadowValuesSwitcher` ] ===
					'normal' && (
					<BoxShadowSettingsControl
						label={ __( 'Normal Shadow', 'gslider-blocks' ) }
						onBoxShadowChange={ ( value ) =>
							setAttributes( {
								[ `${ prefix }BoxShadowValues` ]: value,
							} )
						}
						initialShadowValue={
							attributes[ `${ prefix }BoxShadowValues` ]
						}
						onBoxShadowStyleChange={ ( value ) =>
							setAttributes( {
								[ `${ prefix }BoxShadowCssValue` ]: value,
							} )
						}
					/>
				) }
				{ attributes[ `${ prefix }BoxShadowValuesSwitcher` ] ===
					'hover' && (
					<BoxShadowSettingsControl
						label={ __( 'Hover Shadow', 'gslider-blocks' ) }
						onBoxShadowChange={ ( value ) =>
							setAttributes( {
								[ `${ prefix }BoxShadowHoverValues` ]: value,
							} )
						}
						initialShadowValue={
							attributes[ `${ prefix }BoxShadowHoverValues` ]
						}
						onBoxShadowStyleChange={ ( value ) =>
							setAttributes( {
								[ `${ prefix }BoxShadowHoverCssValue` ]: value,
							} )
						}
					/>
				) }
			</>

			<ResponsiveRangeControl
				min={ 0 }
				max={ 100 }
				label={ __( 'Gap', 'gslider-blocks' ) }
				rangeValue={ attributes[ gapKey ] }
				onChangeValue={ ( value ) =>
					setAttributes( { [ gapKey ]: value } )
				}
				onUnitChange={ ( value ) =>
					setAttributes( { [ gapUnitsKey ]: value } )
				}
				deviceType={ deviceType }
				units={ attributes[ gapUnitsKey ] }
				resetFallbackValue={ {
					px: '5',
					em: '0.5',
					rem: '0.5',
				} }
			/>

			<ResponsiveSpacingControl
				label={ __( 'Margin', 'gslider-blocks' ) }
				deviceType={ deviceType }
				onChangeDeviceType={ ( value ) =>
					setAttributes( { deviceType: value } )
				}
				units={ attributes[ `${ prefix }MarginUnits` ] }
				onChangeUnits={ ( value ) =>
					setAttributes( { [ `${ prefix }MarginUnits` ]: value } )
				}
				desktopSpacing={ attributes[ `${ prefix }DesktopMargin` ] }
				onChangeDesktopSpacing={ ( value ) =>
					setAttributes( { [ `${ prefix }DesktopMargin` ]: value } )
				}
				desktopSpacingStyle={ ( value ) =>
					setAttributes( {
						[ `${ prefix }DesktopMarginCssStyle` ]: value,
					} )
				}
				tabletSpacing={ attributes[ `${ prefix }TabletMargin` ] }
				onChangeTabletSpacing={ ( value ) =>
					setAttributes( { [ `${ prefix }TabletMargin` ]: value } )
				}
				tabletSpacingStyle={ ( value ) =>
					setAttributes( {
						[ `${ prefix }TabletMarginCssStyle` ]: value,
					} )
				}
				mobileSpacing={ attributes[ `${ prefix }MobileMargin` ] }
				onChangeMobileSpacing={ ( value ) =>
					setAttributes( { [ `${ prefix }MobileMargin` ]: value } )
				}
				mobileSpacingStyle={ ( value ) =>
					setAttributes( {
						[ `${ prefix }MobileMarginCssStyle` ]: value,
					} )
				}
				isLinked={ attributes[ `${ prefix }MarginLink` ] }
				onChangeLink={ ( value ) =>
					setAttributes( { [ `${ prefix }MarginLink` ]: value } )
				}
			/>

			<ResponsiveSpacingControl
				label={ __( 'Padding', 'gslider-blocks' ) }
				deviceType={ deviceType }
				onChangeDeviceType={ ( value ) =>
					setAttributes( { deviceType: value } )
				}
				units={ attributes[ `${ prefix }PaddingUnits` ] }
				onChangeUnits={ ( value ) =>
					setAttributes( { [ `${ prefix }PaddingUnits` ]: value } )
				}
				desktopSpacing={ attributes[ `${ prefix }DesktopPadding` ] }
				onChangeDesktopSpacing={ ( value ) =>
					setAttributes( { [ `${ prefix }DesktopPadding` ]: value } )
				}
				desktopSpacingStyle={ ( value ) =>
					setAttributes( {
						[ `${ prefix }DesktopPaddingCssStyle` ]: value,
					} )
				}
				tabletSpacing={ attributes[ `${ prefix }TabletPadding` ] }
				onChangeTabletSpacing={ ( value ) =>
					setAttributes( { [ `${ prefix }TabletPadding` ]: value } )
				}
				tabletSpacingStyle={ ( value ) =>
					setAttributes( {
						[ `${ prefix }TabletPaddingCssStyle` ]: value,
					} )
				}
				mobileSpacing={ attributes[ `${ prefix }MobilePadding` ] }
				onChangeMobileSpacing={ ( value ) =>
					setAttributes( { [ `${ prefix }MobilePadding` ]: value } )
				}
				mobileSpacingStyle={ ( value ) =>
					setAttributes( {
						[ `${ prefix }MobilePaddingCssStyle` ]: value,
					} )
				}
				isLinked={ attributes[ `${ prefix }PaddingLink` ] }
				onChangeLink={ ( value ) =>
					setAttributes( { [ `${ prefix }PaddingLink` ]: value } )
				}
			/>

			<ResponsiveSpacingControl
				label={ __( 'Item Padding', 'gslider-blocks' ) }
				deviceType={ deviceType }
				onChangeDeviceType={ ( value ) =>
					setAttributes( { deviceType: value } )
				}
				units={ attributes[ `${ prefix }ItemPaddingUnits` ] }
				onChangeUnits={ ( value ) =>
					setAttributes( {
						[ `${ prefix }ItemPaddingUnits` ]: value,
					} )
				}
				desktopSpacing={ attributes[ `${ prefix }ItemDesktopPadding` ] }
				onChangeDesktopSpacing={ ( value ) =>
					setAttributes( {
						[ `${ prefix }ItemDesktopPadding` ]: value,
					} )
				}
				desktopSpacingStyle={ ( value ) =>
					setAttributes( {
						[ `${ prefix }ItemDesktopPaddingCssStyle` ]: value,
					} )
				}
				tabletSpacing={ attributes[ `${ prefix }ItemTabletPadding` ] }
				onChangeTabletSpacing={ ( value ) =>
					setAttributes( {
						[ `${ prefix }ItemTabletPadding` ]: value,
					} )
				}
				tabletSpacingStyle={ ( value ) =>
					setAttributes( {
						[ `${ prefix }ItemTabletPaddingCssStyle` ]: value,
					} )
				}
				mobileSpacing={ attributes[ `${ prefix }ItemMobilePadding` ] }
				onChangeMobileSpacing={ ( value ) =>
					setAttributes( {
						[ `${ prefix }ItemMobilePadding` ]: value,
					} )
				}
				mobileSpacingStyle={ ( value ) =>
					setAttributes( {
						[ `${ prefix }ItemMobilePaddingCssStyle` ]: value,
					} )
				}
				isLinked={ attributes[ `${ prefix }ItemPaddingLink` ] }
				onChangeLink={ ( value ) =>
					setAttributes( { [ `${ prefix }ItemPaddingLink` ]: value } )
				}
			/>
		</PanelBody>
	);
};

export default TaxonomyStylePanel;
