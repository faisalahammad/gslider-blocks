/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ResponsiveToggleControl from '@Components/responsive-toggle-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import SwitcherControl from '@Components/switcher-control';
import ResponsiveSpacingControl from '@Components/responsive-spacing-control';
import ColorControl from '@Components/color-control';
import Select2Control from '@Components/select2-control';
import { BORDER_STYLES, NORMAL_HOVER } from '@Constants';

const PX_SIZE_FALLBACKS = { Desktop: '80', Tablet: '64', Mobile: '56' };
const REL_SIZE_FALLBACKS = { Desktop: '5', Tablet: '4', Mobile: '3.5' };

/**
 * Style inspector panel for post author avatar visibility, size, border, and spacing.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Current block attributes.
 * @param {Function} props.setAttributes Block attribute setter callback.
 * @param {string}   props.deviceType    Active responsive viewport.
 * @param {boolean}  props.isOpen        Whether panel is expanded.
 * @param {Function} props.onToggle      Panel toggle callback.
 * @return {Element} Author image style panel element.
 */
const AuthorImageStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
} ) => {
	const { showMetaAvatar, authorImageSize, authorImageSizeUnits } =
		attributes;

	const relDefault = REL_SIZE_FALLBACKS[ deviceType ] || '3.5';
	const sizeFallbacks = {
		px: PX_SIZE_FALLBACKS[ deviceType ] || '56',
		'%': relDefault,
		vh: relDefault,
		vw: relDefault,
		em: relDefault,
		rem: relDefault,
	};

	return (
		<PanelBody
			title={ __( 'Author Image', 'gslider-blocks' ) }
			opened={ isOpen }
			onToggle={ onToggle }
		>
			<ResponsiveToggleControl
				label={ __( 'Show Author Avatar', 'gslider-blocks' ) }
				toggleValue={ showMetaAvatar }
				setToggleValue={ ( value ) =>
					setAttributes( { showMetaAvatar: value } )
				}
				deviceType={ deviceType }
				setAttributes={ setAttributes }
			/>
			{ ( showMetaAvatar?.[ deviceType ] ?? true ) && (
				<>
					<ResponsiveRangeControl
						label={ __( 'Size', 'gslider-blocks' ) }
						rangeValue={ authorImageSize }
						onChangeValue={ ( value ) =>
							setAttributes( { authorImageSize: value } )
						}
						onUnitChange={ ( value ) =>
							setAttributes( { authorImageSizeUnits: value } )
						}
						deviceType={ deviceType }
						units={ authorImageSizeUnits }
						resetFallbackValue={ sizeFallbacks }
						unitBounds={ { px: { min: 0, max: 500, step: 1 } } }
					/>

					<>
						<Select2Control
							label={ __( 'Border Style', 'gslider-blocks' ) }
							options={ BORDER_STYLES }
							value={ attributes.authorImageBorder }
							onChange={ ( value ) =>
								setAttributes( { authorImageBorder: value } )
							}
						/>
						{ attributes.authorImageBorder !== 'none' && (
							<>
								<SwitcherControl
									label={ __(
										'Border Color',
										'gslider-blocks'
									) }
									options={ NORMAL_HOVER }
									value={
										attributes.authorImageBorderColorSwitcher
									}
									onChange={ ( value ) =>
										setAttributes( {
											authorImageBorderColorSwitcher:
												value,
										} )
									}
								/>
								{ attributes.authorImageBorderColorSwitcher ===
									'normal' && (
									<ColorControl
										label={ __(
											'Normal Color',
											'gslider-blocks'
										) }
										color={
											attributes.authorImageBorderColor
										}
										onChangeColor={ ( value ) =>
											setAttributes( {
												authorImageBorderColor: value,
											} )
										}
										defaultColor=""
									/>
								) }
								{ attributes.authorImageBorderColorSwitcher ===
									'hover' && (
									<ColorControl
										label={ __(
											'Hover Color',
											'gslider-blocks'
										) }
										color={
											attributes.authorImageBorderHoverColor
										}
										onChangeColor={ ( value ) =>
											setAttributes( {
												authorImageBorderHoverColor:
													value,
											} )
										}
										defaultColor=""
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
										attributes.authorImageBorderWidthUnits
									}
									onChangeUnits={ ( value ) =>
										setAttributes( {
											authorImageBorderWidthUnits: value,
										} )
									}
									desktopSpacing={
										attributes.authorImageDesktopBorderWidth
									}
									onChangeDesktopSpacing={ ( value ) =>
										setAttributes( {
											authorImageDesktopBorderWidth:
												value,
										} )
									}
									desktopSpacingStyle={ ( value ) =>
										setAttributes( {
											authorImageDesktopBorderWidthCssStyle:
												value,
										} )
									}
									tabletSpacing={
										attributes.authorImageTabletBorderWidth
									}
									onChangeTabletSpacing={ ( value ) =>
										setAttributes( {
											authorImageTabletBorderWidth: value,
										} )
									}
									tabletSpacingStyle={ ( value ) =>
										setAttributes( {
											authorImageTabletBorderWidthCssStyle:
												value,
										} )
									}
									mobileSpacing={
										attributes.authorImageMobileBorderWidth
									}
									onChangeMobileSpacing={ ( value ) =>
										setAttributes( {
											authorImageMobileBorderWidth: value,
										} )
									}
									mobileSpacingStyle={ ( value ) =>
										setAttributes( {
											authorImageMobileBorderWidthCssStyle:
												value,
										} )
									}
									isLinked={
										attributes.authorImageBorderWidthLink
									}
									onChangeLink={ ( value ) =>
										setAttributes( {
											authorImageBorderWidthLink: value,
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
							units={ attributes.authorImageBorderRadiusUnits }
							onChangeUnits={ ( value ) =>
								setAttributes( {
									authorImageBorderRadiusUnits: value,
								} )
							}
							desktopSpacing={
								attributes.authorImageDesktopBorderRadius
							}
							onChangeDesktopSpacing={ ( value ) =>
								setAttributes( {
									authorImageDesktopBorderRadius: value,
								} )
							}
							desktopSpacingStyle={ ( value ) =>
								setAttributes( {
									authorImageDesktopBorderRadiusCssStyle:
										value,
								} )
							}
							tabletSpacing={
								attributes.authorImageTabletBorderRadius
							}
							onChangeTabletSpacing={ ( value ) =>
								setAttributes( {
									authorImageTabletBorderRadius: value,
								} )
							}
							tabletSpacingStyle={ ( value ) =>
								setAttributes( {
									authorImageTabletBorderRadiusCssStyle:
										value,
								} )
							}
							mobileSpacing={
								attributes.authorImageMobileBorderRadius
							}
							onChangeMobileSpacing={ ( value ) =>
								setAttributes( {
									authorImageMobileBorderRadius: value,
								} )
							}
							mobileSpacingStyle={ ( value ) =>
								setAttributes( {
									authorImageMobileBorderRadiusCssStyle:
										value,
								} )
							}
							isLinked={ attributes.authorImageBorderRadiusLink }
							onChangeLink={ ( value ) =>
								setAttributes( {
									authorImageBorderRadiusLink: value,
								} )
							}
						/>
					</>

					<ResponsiveSpacingControl
						label={ __( 'Margin', 'gslider-blocks' ) }
						deviceType={ deviceType }
						onChangeDeviceType={ ( value ) =>
							setAttributes( { deviceType: value } )
						}
						units={ attributes.authorImageMarginUnits }
						onChangeUnits={ ( value ) =>
							setAttributes( { authorImageMarginUnits: value } )
						}
						desktopSpacing={ attributes.authorImageDesktopMargin }
						onChangeDesktopSpacing={ ( value ) =>
							setAttributes( { authorImageDesktopMargin: value } )
						}
						desktopSpacingStyle={ ( value ) =>
							setAttributes( {
								authorImageDesktopMarginCssStyle: value,
							} )
						}
						tabletSpacing={ attributes.authorImageTabletMargin }
						onChangeTabletSpacing={ ( value ) =>
							setAttributes( { authorImageTabletMargin: value } )
						}
						tabletSpacingStyle={ ( value ) =>
							setAttributes( {
								authorImageTabletMarginCssStyle: value,
							} )
						}
						mobileSpacing={ attributes.authorImageMobileMargin }
						onChangeMobileSpacing={ ( value ) =>
							setAttributes( { authorImageMobileMargin: value } )
						}
						mobileSpacingStyle={ ( value ) =>
							setAttributes( {
								authorImageMobileMarginCssStyle: value,
							} )
						}
						isLinked={ attributes.authorImageMarginLink }
						onChangeLink={ ( value ) =>
							setAttributes( { authorImageMarginLink: value } )
						}
					/>

					<ResponsiveSpacingControl
						label={ __( 'Padding', 'gslider-blocks' ) }
						deviceType={ deviceType }
						onChangeDeviceType={ ( value ) =>
							setAttributes( { deviceType: value } )
						}
						units={ attributes.authorImagePaddingUnits }
						onChangeUnits={ ( value ) =>
							setAttributes( { authorImagePaddingUnits: value } )
						}
						desktopSpacing={ attributes.authorImageDesktopPadding }
						onChangeDesktopSpacing={ ( value ) =>
							setAttributes( {
								authorImageDesktopPadding: value,
							} )
						}
						desktopSpacingStyle={ ( value ) =>
							setAttributes( {
								authorImageDesktopPaddingCssStyle: value,
							} )
						}
						tabletSpacing={ attributes.authorImageTabletPadding }
						onChangeTabletSpacing={ ( value ) =>
							setAttributes( { authorImageTabletPadding: value } )
						}
						tabletSpacingStyle={ ( value ) =>
							setAttributes( {
								authorImageTabletPaddingCssStyle: value,
							} )
						}
						mobileSpacing={ attributes.authorImageMobilePadding }
						onChangeMobileSpacing={ ( value ) =>
							setAttributes( { authorImageMobilePadding: value } )
						}
						mobileSpacingStyle={ ( value ) =>
							setAttributes( {
								authorImageMobilePaddingCssStyle: value,
							} )
						}
						isLinked={ attributes.authorImagePaddingLink }
						onChangeLink={ ( value ) =>
							setAttributes( { authorImagePaddingLink: value } )
						}
					/>
				</>
			) }
		</PanelBody>
	);
};

export default AuthorImageStylePanel;
