/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import { NORMAL_ACTIVE, BORDER_STYLES, NORMAL_HOVER } from '@Constants';
import SwitcherControl from '@Components/switcher-control';
import ColorControl from '@Components/color-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import ResponsiveSpacingControl from '@Components/responsive-spacing-control';
import Select2Control from '@Components/select2-control';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';

const DOTS_SIZE_FALLBACKS = {
	px: '8',
	'%': '',
	vh: '',
	vw: '',
	em: '0.5',
	rem: '0.5',
};

const PROGRESSBAR_HEIGHT_FALLBACKS = {
	px: '4',
	'%': '',
	vh: '',
	vw: '',
	em: '0.25',
	rem: '0.25',
};

const POSITION_UNIT_BOUNDS = { px: { min: -200, max: 200, step: 1 } };
const SIZE_UNIT_BOUNDS = { px: { min: 0, max: 200, step: 1 } };

/**
 * Style inspector panel for bullets, fraction, and progressbar pagination controls.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Current block attributes.
 * @param {Function} props.setAttributes Block attribute setter callback.
 * @param {string}   props.deviceType    Active responsive viewport.
 * @param {boolean}  props.isOpen        Whether panel is expanded.
 * @param {Function} props.onToggle      Panel toggle callback.
 * @return {Element} Pagination style panel element.
 */
const PaginationStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
} ) => {
	const {
		paginationType,
		paginationPositionType,
		paginationDotsPosition,
		paginationDotsPositionUnits,
		paginationProgressbarPosition,
		paginationProgressbarPositionUnits,
		paginationOutsideOffset,
		paginationOutsideOffsetUnits,
		paginationDotsSwitcher,
		paginationNormalDotsWidth,
		paginationNormalDotsWidthUnits,
		paginationNormalDotsHeight,
		paginationNormalDotsHeightUnits,
		paginationNormalDotsBgColor,
		paginationActiveDotsWidth,
		paginationActiveDotsWidthUnits,
		paginationActiveDotsHeight,
		paginationActiveDotsHeightUnits,
		paginationActiveDotsBgColor,
		paginationProgressbarBGColorSwitcher,
		paginationProgressbarBGColor,
		paginationProgressbarBGActiveColor,
		paginationProgressbarHeight,
		paginationProgressbarHeightUnits,
	} = attributes;

	return (
		<PanelBody
			title={ __( 'Pagination', 'gslider-blocks' ) }
			opened={ isOpen }
			onToggle={ onToggle }
		>
			{ ( paginationType === 'bullets' ||
				paginationType === 'fraction' ) && (
				<ResponsiveRangeControl
					label={ __( 'Position', 'gslider-blocks' ) }
					rangeValue={ paginationDotsPosition }
					onChangeValue={ ( value ) =>
						setAttributes( { paginationDotsPosition: value } )
					}
					onUnitChange={ ( value ) =>
						setAttributes( { paginationDotsPositionUnits: value } )
					}
					deviceType={ deviceType }
					units={ paginationDotsPositionUnits }
					resetFallbackValue=""
					unitBounds={ POSITION_UNIT_BOUNDS }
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
					resetFallbackValue=""
					unitBounds={ POSITION_UNIT_BOUNDS }
				/>
			) }

			{ paginationPositionType === 'outside' && (
				<ResponsiveRangeControl
					label={ __( 'Outside Offset', 'gslider-blocks' ) }
					rangeValue={ paginationOutsideOffset }
					onChangeValue={ ( value ) =>
						setAttributes( { paginationOutsideOffset: value } )
					}
					onUnitChange={ ( value ) =>
						setAttributes( { paginationOutsideOffsetUnits: value } )
					}
					deviceType={ deviceType }
					units={ paginationOutsideOffsetUnits }
					resetFallbackValue={ { px: '30' } }
					unitBounds={ SIZE_UNIT_BOUNDS }
				/>
			) }

			<ResponsiveSpacingControl
				label={ __( 'Margin', 'gslider-blocks' ) }
				deviceType={ deviceType }
				onChangeDeviceType={ ( value ) =>
					setAttributes( { deviceType: value } )
				}
				units={ attributes.paginationDotsMarginUnits }
				onChangeUnits={ ( value ) =>
					setAttributes( { paginationDotsMarginUnits: value } )
				}
				desktopSpacing={ attributes.paginationDotsDesktopMargin }
				onChangeDesktopSpacing={ ( value ) =>
					setAttributes( { paginationDotsDesktopMargin: value } )
				}
				desktopSpacingStyle={ ( value ) =>
					setAttributes( {
						paginationDotsDesktopMarginCssStyle: value,
					} )
				}
				tabletSpacing={ attributes.paginationDotsTabletMargin }
				onChangeTabletSpacing={ ( value ) =>
					setAttributes( { paginationDotsTabletMargin: value } )
				}
				tabletSpacingStyle={ ( value ) =>
					setAttributes( {
						paginationDotsTabletMarginCssStyle: value,
					} )
				}
				mobileSpacing={ attributes.paginationDotsMobileMargin }
				onChangeMobileSpacing={ ( value ) =>
					setAttributes( { paginationDotsMobileMargin: value } )
				}
				mobileSpacingStyle={ ( value ) =>
					setAttributes( {
						paginationDotsMobileMarginCssStyle: value,
					} )
				}
				isLinked={ attributes.paginationDotsMarginLink }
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
							setAttributes( { paginationDotsSwitcher: value } )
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
								resetFallbackValue={ DOTS_SIZE_FALLBACKS }
								unitBounds={ SIZE_UNIT_BOUNDS }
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
								resetFallbackValue={ DOTS_SIZE_FALLBACKS }
								unitBounds={ SIZE_UNIT_BOUNDS }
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

							<>
								<Select2Control
									label={ __(
										'Border Style',
										'gslider-blocks'
									) }
									options={ BORDER_STYLES }
									value={
										attributes.paginationNormalDotsBorder
									}
									onChange={ ( value ) =>
										setAttributes( {
											paginationNormalDotsBorder: value,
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
										attributes.paginationNormalDotsBorderColorSwitcher
									}
									onChange={ ( value ) =>
										setAttributes( {
											paginationNormalDotsBorderColorSwitcher:
												value,
										} )
									}
								/>
								{ attributes.paginationNormalDotsBorderColorSwitcher ===
									'normal' && (
									<ColorControl
										label={ __(
											'Normal Color',
											'gslider-blocks'
										) }
										color={
											attributes.paginationNormalDotsBorderColor
										}
										onChangeColor={ ( value ) =>
											setAttributes( {
												paginationNormalDotsBorderColor:
													value,
											} )
										}
									/>
								) }
								{ attributes.paginationNormalDotsBorderColorSwitcher ===
									'hover' && (
									<ColorControl
										label={ __(
											'Hover Color',
											'gslider-blocks'
										) }
										color={
											attributes.paginationNormalDotsBorderHoverColor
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
										setAttributes( { deviceType: value } )
									}
									units={
										attributes.paginationNormalDotsBorderUnits
									}
									onChangeUnits={ ( value ) =>
										setAttributes( {
											paginationNormalDotsBorderUnits:
												value,
										} )
									}
									desktopSpacing={
										attributes.paginationNormalDotsDesktopBorder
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
										attributes.paginationNormalDotsTabletBorder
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
										attributes.paginationNormalDotsMobileBorder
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
										attributes.paginationNormalDotsBorderLink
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
										setAttributes( { deviceType: value } )
									}
									units={
										attributes.paginationNormalDotsBorderRadiusUnits
									}
									onChangeUnits={ ( value ) =>
										setAttributes( {
											paginationNormalDotsBorderRadiusUnits:
												value,
										} )
									}
									desktopSpacing={
										attributes.paginationNormalDotsDesktopBorderRadius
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
										attributes.paginationNormalDotsTabletBorderRadius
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
										attributes.paginationNormalDotsMobileBorderRadius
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
										attributes.paginationNormalDotsBorderRadiusLink
									}
									onChangeLink={ ( value ) =>
										setAttributes( {
											paginationNormalDotsBorderRadiusLink:
												value,
										} )
									}
								/>
							</>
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
								resetFallbackValue={ DOTS_SIZE_FALLBACKS }
								unitBounds={ SIZE_UNIT_BOUNDS }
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
								resetFallbackValue={ DOTS_SIZE_FALLBACKS }
								unitBounds={ SIZE_UNIT_BOUNDS }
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

							<>
								<Select2Control
									label={ __(
										'Border Style',
										'gslider-blocks'
									) }
									options={ BORDER_STYLES }
									value={
										attributes.paginationActiveDotsBorder
									}
									onChange={ ( value ) =>
										setAttributes( {
											paginationActiveDotsBorder: value,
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
										attributes.paginationActiveDotsBorderColorSwitcher
									}
									onChange={ ( value ) =>
										setAttributes( {
											paginationActiveDotsBorderColorSwitcher:
												value,
										} )
									}
								/>
								{ attributes.paginationActiveDotsBorderColorSwitcher ===
									'normal' && (
									<ColorControl
										label={ __(
											'Normal Color',
											'gslider-blocks'
										) }
										color={
											attributes.paginationActiveDotsBorderColor
										}
										onChangeColor={ ( value ) =>
											setAttributes( {
												paginationActiveDotsBorderColor:
													value,
											} )
										}
									/>
								) }
								{ attributes.paginationActiveDotsBorderColorSwitcher ===
									'hover' && (
									<ColorControl
										label={ __(
											'Hover Color',
											'gslider-blocks'
										) }
										color={
											attributes.paginationActiveDotsBorderHoverColor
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
										setAttributes( { deviceType: value } )
									}
									units={
										attributes.paginationActiveDotsBorderUnits
									}
									onChangeUnits={ ( value ) =>
										setAttributes( {
											paginationActiveDotsBorderUnits:
												value,
										} )
									}
									desktopSpacing={
										attributes.paginationActiveDotsDesktopBorder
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
										attributes.paginationActiveDotsTabletBorder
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
										attributes.paginationActiveDotsMobileBorder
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
										attributes.paginationActiveDotsBorderLink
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
										setAttributes( { deviceType: value } )
									}
									units={
										attributes.paginationActiveDotsBorderRadiusUnits
									}
									onChangeUnits={ ( value ) =>
										setAttributes( {
											paginationActiveDotsBorderRadiusUnits:
												value,
										} )
									}
									desktopSpacing={
										attributes.paginationActiveDotsDesktopBorderRadius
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
										attributes.paginationActiveDotsTabletBorderRadius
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
										attributes.paginationActiveDotsMobileBorderRadius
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
										attributes.paginationActiveDotsBorderRadiusLink
									}
									onChangeLink={ ( value ) =>
										setAttributes( {
											paginationActiveDotsBorderRadiusLink:
												value,
										} )
									}
								/>
							</>
						</>
					) }
				</>
			) }

			{ paginationType === 'fraction' && (
				<>
					<ResponsiveTypographyControl
						fontFamily={ attributes.paginationFractionFontFamily }
						onChangeFontFamily={ ( value ) =>
							setAttributes( {
								paginationFractionFontFamily: value,
							} )
						}
						fontSize={ attributes.paginationFractionFontSize }
						onChangeFontSize={ ( value ) =>
							setAttributes( {
								paginationFractionFontSize: value,
							} )
						}
						fontSizeUnits={
							attributes.paginationFractionFontSizeUnits
						}
						onChangeFontSizeUnit={ ( value ) =>
							setAttributes( {
								paginationFractionFontSizeUnits: value,
							} )
						}
						fontWeight={ attributes.paginationFractionFontWeight }
						onChangeFontWeight={ ( value ) =>
							setAttributes( {
								paginationFractionFontWeight: value,
							} )
						}
						fontStyle={ attributes.paginationFractionFontStyle }
						onChangeFontStyle={ ( value ) =>
							setAttributes( {
								paginationFractionFontStyle: value,
							} )
						}
						textTransform={
							attributes.paginationFractionTextTransform
						}
						onChangeTextTransform={ ( value ) =>
							setAttributes( {
								paginationFractionTextTransform: value,
							} )
						}
						textDecoration={
							attributes.paginationFractionTextDecoration
						}
						onChangeTextDecoration={ ( value ) =>
							setAttributes( {
								paginationFractionTextDecoration: value,
							} )
						}
						lineHeight={ attributes.paginationFractionLineHeight }
						onChangeLineHeight={ ( value ) =>
							setAttributes( {
								paginationFractionLineHeight: value,
							} )
						}
						lineHeightUnits={
							attributes.paginationFractionLineHeightUnits
						}
						onChangeLineHeightUnit={ ( value ) =>
							setAttributes( {
								paginationFractionLineHeightUnits: value,
							} )
						}
						letterSpacing={
							attributes.paginationFractionLetterSpacing
						}
						onChangeLetterSpacing={ ( value ) =>
							setAttributes( {
								paginationFractionLetterSpacing: value,
							} )
						}
						letterSpacingUnits={
							attributes.paginationFractionLetterSpacingUnits
						}
						onChangeLetterSpacingUnit={ ( value ) =>
							setAttributes( {
								paginationFractionLetterSpacingUnits: value,
							} )
						}
						wordSpacing={ attributes.paginationFractionWordSpacing }
						onChangeWordSpacing={ ( value ) =>
							setAttributes( {
								paginationFractionWordSpacing: value,
							} )
						}
						wordSpacingUnits={
							attributes.paginationFractionWordSpacingUnits
						}
						onChangeWordSpacingUnit={ ( value ) =>
							setAttributes( {
								paginationFractionWordSpacingUnits: value,
							} )
						}
						deviceType={ deviceType }
					/>

					<>
						<SwitcherControl
							label={ __( 'Color', 'gslider-blocks' ) }
							options={ NORMAL_HOVER }
							value={ attributes.paginationFractionColorSwitcher }
							onChange={ ( value ) =>
								setAttributes( {
									paginationFractionColorSwitcher: value,
								} )
							}
						/>
						{ attributes.paginationFractionColorSwitcher ===
							'normal' && (
							<ColorControl
								label={ __( 'Normal Color', 'gslider-blocks' ) }
								color={ attributes.paginationFractionColor }
								onChangeColor={ ( value ) =>
									setAttributes( {
										paginationFractionColor: value,
									} )
								}
								defaultColor=""
							/>
						) }
						{ attributes.paginationFractionColorSwitcher ===
							'hover' && (
							<ColorControl
								label={ __( 'Hover Color', 'gslider-blocks' ) }
								color={
									attributes.paginationFractionColorHover
								}
								onChangeColor={ ( value ) =>
									setAttributes( {
										paginationFractionColorHover: value,
									} )
								}
								defaultColor=""
							/>
						) }
					</>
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
						resetFallbackValue={ PROGRESSBAR_HEIGHT_FALLBACKS }
						unitBounds={ SIZE_UNIT_BOUNDS }
					/>
				</>
			) }
		</PanelBody>
	);
};

export default PaginationStylePanel;
