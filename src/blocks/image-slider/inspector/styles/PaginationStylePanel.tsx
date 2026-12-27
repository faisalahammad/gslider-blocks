/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import { NORMAL_HOVER, BORDER_STYLES, NORMAL_ACTIVE } from '@Constants';
import SwitcherControl from '@Components/switcher-control';
import ResponsiveSpacingControl from '@Components/responsive-spacing-control';
import ColorControl from '@Components/color-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';
import SelectControls from '@Components/select-controls';
import { NAMES, withNames } from '../../names';
import type { PanelProps } from '../../types';

/**
 * Styles tab: the panel that styles the dots, the fraction and the progress bar.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanels    The open panel of each tab.
 * @param props.togglePanel   Opens or closes a panel.
 * @return The panel.
 */
const PaginationStylePanel = ( {
	attributes,
	setAttributes,
	openPanels,
	togglePanel,
}: PanelProps ) => {
	const {
		deviceType,
		paginationPositionType,
		paginationDotsMarginUnits,
		paginationDotsDesktopMargin,
		paginationDotsTabletMargin,
		paginationDotsMobileMargin,
		paginationDotsMarginLink,
		paginationDotsPosition,
		paginationDotsPositionUnits,
		paginationProgressbarPosition,
		paginationProgressbarPositionUnits,
		paginationOutsideOffset,
		paginationOutsideOffsetUnits,
		paginationDotsSwitcher,
		paginationNormalDotsBgColor,
		paginationActiveDotsBgColor,
		paginationNormalDotsWidth,
		paginationNormalDotsWidthUnits,
		paginationNormalDotsHeight,
		paginationNormalDotsHeightUnits,
		paginationNormalDotsBorder,
		paginationNormalDotsBorderColorSwitcher,
		paginationNormalDotsBorderColor,
		paginationNormalDotsBorderHoverColor,
		paginationNormalDotsBorderUnits,
		paginationNormalDotsDesktopBorder,
		paginationNormalDotsTabletBorder,
		paginationNormalDotsMobileBorder,
		paginationNormalDotsBorderLink,
		paginationNormalDotsBorderRadiusUnits,
		paginationNormalDotsDesktopBorderRadius,
		paginationNormalDotsTabletBorderRadius,
		paginationNormalDotsMobileBorderRadius,
		paginationNormalDotsBorderRadiusLink,
		paginationActiveDotsWidth,
		paginationActiveDotsWidthUnits,
		paginationActiveDotsHeight,
		paginationActiveDotsHeightUnits,
		paginationActiveDotsBorder,
		paginationActiveDotsBorderColorSwitcher,
		paginationActiveDotsBorderColor,
		paginationActiveDotsBorderHoverColor,
		paginationActiveDotsBorderUnits,
		paginationActiveDotsDesktopBorder,
		paginationActiveDotsTabletBorder,
		paginationActiveDotsMobileBorder,
		paginationActiveDotsBorderLink,
		paginationActiveDotsBorderRadiusUnits,
		paginationActiveDotsDesktopBorderRadius,
		paginationActiveDotsTabletBorderRadius,
		paginationActiveDotsMobileBorderRadius,
		paginationActiveDotsBorderRadiusLink,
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
		paginationProgressbarBGColorSwitcher,
		paginationProgressbarBGColor,
		paginationProgressbarBGActiveColor,
		paginationProgressbarHeight,
		paginationProgressbarHeightUnits,
	} = attributes;
	// Dots where the slider cannot have names.
	const { paginationType } = withNames( attributes );

	return (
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
						label={ __( 'Bullets Style', 'gslider-blocks' ) }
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
								label={ __( 'Width', 'gslider-blocks' ) }
								rangeValue={ paginationNormalDotsWidth }
								onChangeValue={ ( value ) =>
									setAttributes( {
										paginationNormalDotsWidth: value,
									} )
								}
								onUnitChange={ ( value ) =>
									setAttributes( {
										paginationNormalDotsWidthUnits: value,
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
								label={ __( 'Height', 'gslider-blocks' ) }
								rangeValue={ paginationNormalDotsHeight }
								onChangeValue={ ( value ) =>
									setAttributes( {
										paginationNormalDotsHeight: value,
									} )
								}
								onUnitChange={ ( value ) =>
									setAttributes( {
										paginationNormalDotsHeightUnits: value,
									} )
								}
								deviceType={ deviceType }
								units={ paginationNormalDotsHeightUnits }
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
								label={ __( 'Color', 'gslider-blocks' ) }
								color={ paginationNormalDotsBgColor }
								onChangeColor={ ( value ) =>
									setAttributes( {
										paginationNormalDotsBgColor: value,
									} )
								}
								defaultColor="#333333"
							/>

							<SelectControls
								label={ __( 'Border Style', 'gslider-blocks' ) }
								options={ BORDER_STYLES }
								value={ paginationNormalDotsBorder }
								onChange={ ( value ) =>
									setAttributes( {
										paginationNormalDotsBorder: value,
									} )
								}
							/>

							<SwitcherControl
								label={ __( 'Border Color', 'gslider-blocks' ) }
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
									color={ paginationNormalDotsBorderColor }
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
								label={ __( 'Border Width', 'gslider-blocks' ) }
								deviceType={ deviceType }
								onChangeDeviceType={ ( value ) =>
									setAttributes( {
										deviceType: value,
									} )
								}
								units={ paginationNormalDotsBorderUnits }
								onChangeUnits={ ( value ) =>
									setAttributes( {
										paginationNormalDotsBorderUnits: value,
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
										paginationNormalDotsTabletBorder: value,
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
										paginationNormalDotsMobileBorder: value,
									} )
								}
								mobileSpacingStyle={ ( value ) =>
									setAttributes( {
										paginationNormalDotsMobileBorderCssStyle:
											value,
									} )
								}
								isLinked={ paginationNormalDotsBorderLink }
								onChangeLink={ ( value ) =>
									setAttributes( {
										paginationNormalDotsBorderLink: value,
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
								units={ paginationNormalDotsBorderRadiusUnits }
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
								label={ __( 'Width', 'gslider-blocks' ) }
								rangeValue={ paginationActiveDotsWidth }
								onChangeValue={ ( value ) =>
									setAttributes( {
										paginationActiveDotsWidth: value,
									} )
								}
								onUnitChange={ ( value ) =>
									setAttributes( {
										paginationActiveDotsWidthUnits: value,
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
								label={ __( 'Height', 'gslider-blocks' ) }
								rangeValue={ paginationActiveDotsHeight }
								onChangeValue={ ( value ) =>
									setAttributes( {
										paginationActiveDotsHeight: value,
									} )
								}
								onUnitChange={ ( value ) =>
									setAttributes( {
										paginationActiveDotsHeightUnits: value,
									} )
								}
								deviceType={ deviceType }
								units={ paginationActiveDotsHeightUnits }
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
								label={ __( 'Color', 'gslider-blocks' ) }
								color={ paginationActiveDotsBgColor }
								onChangeColor={ ( value ) =>
									setAttributes( {
										paginationActiveDotsBgColor: value,
									} )
								}
							/>

							<SelectControls
								label={ __( 'Border Style', 'gslider-blocks' ) }
								options={ BORDER_STYLES }
								value={ paginationActiveDotsBorder }
								onChange={ ( value ) =>
									setAttributes( {
										paginationActiveDotsBorder: value,
									} )
								}
							/>

							<SwitcherControl
								label={ __( 'Border Color', 'gslider-blocks' ) }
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
									color={ paginationActiveDotsBorderColor }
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
								label={ __( 'Border Width', 'gslider-blocks' ) }
								deviceType={ deviceType }
								onChangeDeviceType={ ( value ) =>
									setAttributes( {
										deviceType: value,
									} )
								}
								units={ paginationActiveDotsBorderUnits }
								onChangeUnits={ ( value ) =>
									setAttributes( {
										paginationActiveDotsBorderUnits: value,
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
										paginationActiveDotsTabletBorder: value,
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
										paginationActiveDotsMobileBorder: value,
									} )
								}
								mobileSpacingStyle={ ( value ) =>
									setAttributes( {
										paginationActiveDotsMobileBorderCssStyle:
											value,
									} )
								}
								isLinked={ paginationActiveDotsBorderLink }
								onChangeLink={ ( value ) =>
									setAttributes( {
										paginationActiveDotsBorderLink: value,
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
								units={ paginationActiveDotsBorderRadiusUnits }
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

			{ ( paginationType === 'fraction' || paginationType === NAMES ) && (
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
						fontSizeUnits={ paginationFractionFontSizeUnits }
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
						textTransform={ paginationFractionTextTransform }
						onChangeTextTransform={ ( value ) =>
							setAttributes( {
								paginationFractionTextTransform: value,
							} )
						}
						textDecoration={ paginationFractionTextDecoration }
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
						lineHeightUnits={ paginationFractionLineHeightUnits }
						onChangeLineHeightUnit={ ( value ) =>
							setAttributes( {
								paginationFractionLineHeightUnits: value,
							} )
						}
						letterSpacing={ paginationFractionLetterSpacing }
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
								paginationFractionLetterSpacingUnits: value,
							} )
						}
						wordSpacing={ paginationFractionWordSpacing }
						onChangeWordSpacing={ ( value ) =>
							setAttributes( {
								paginationFractionWordSpacing: value,
							} )
						}
						wordSpacingUnits={ paginationFractionWordSpacingUnits }
						onChangeWordSpacingUnit={ ( value ) =>
							setAttributes( {
								paginationFractionWordSpacingUnits: value,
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
							label={ __( 'Normal Color', 'gslider-blocks' ) }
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
							label={ __( 'Hover Color', 'gslider-blocks' ) }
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
						label={ __( 'Background Color', 'gslider-blocks' ) }
						options={ NORMAL_ACTIVE }
						value={ paginationProgressbarBGColorSwitcher }
						onChange={ ( value ) =>
							setAttributes( {
								paginationProgressbarBGColorSwitcher: value,
							} )
						}
					/>

					{ paginationProgressbarBGColorSwitcher === 'normal' && (
						<ColorControl
							label={ __( 'Normal Color', 'gslider-blocks' ) }
							color={ paginationProgressbarBGColor }
							onChangeColor={ ( value ) =>
								setAttributes( {
									paginationProgressbarBGColor: value,
								} )
							}
							defaultColor=""
						/>
					) }

					{ paginationProgressbarBGColorSwitcher === 'active' && (
						<ColorControl
							label={ __( 'Active Color', 'gslider-blocks' ) }
							color={ paginationProgressbarBGActiveColor }
							onChangeColor={ ( value ) =>
								setAttributes( {
									paginationProgressbarBGActiveColor: value,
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
	);
};

export default PaginationStylePanel;
