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
import ResponsiveToggleControl from '@Components/responsive-toggle-control';
import { hasImageFrame } from '../../imageFrame';
import type { PanelProps } from '../../types';

/**
 * Styles tab: the panel that styles the image and its box.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanels    The open panel of each tab.
 * @param props.togglePanel   Opens or closes a panel.
 * @return The panel.
 */
const ImageStylePanel = ( {
	attributes,
	setAttributes,
	openPanels,
	togglePanel,
}: PanelProps ) => {
	const {
		deviceType,
		imageMaxWidth,
		imageMaxWidthUnits,
		imagePaddingUnits,
		imagePaddingDesktop,
		imagePaddingTablet,
		imagePaddingMobile,
		imagePaddingLink,
		imageNormalBackgroundType,
		imageNormalClassicColor,
		imageNormalGradientColor,
		imageNormalCustomGradientSwitcher,
		imageNormalCustomGradientInputValue,
		imageHoverBackgroundType,
		imageHoverClassicColor,
		imageHoverGradientColor,
		imageHoverCustomGradientSwitcher,
		imageHoverCustomGradientInputValue,
		imageBorder,
		imageBorderColorSwitcher,
		imageBorderColor,
		imageBorderHoverColor,
		imageBorderUnits,
		imageBorderDesktop,
		imageBorderTablet,
		imageBorderMobile,
		imageBorderLink,
		imageBorderRadiusUnits,
		imageBorderRadiusDesktop,
		imageBorderRadiusTablet,
		imageBorderRadiusMobile,
		imageBorderRadiusLink,
		imageBoxShadowValuesSwitcher,
		imageBoxShadowValues,
		imageBoxShadowHoverValues,
		showImageOverlay,
		imageOverlayColor,
	} = attributes;
	const hasFrame = hasImageFrame( attributes );

	return (
		<PanelBody
			title={ __( 'image', 'gslider-blocks' ) }
			opened={ openPanels.styles === 'content' }
			onToggle={ () => togglePanel( 'styles', 'content' ) }
		>
			{ hasFrame ? (
				<>
					<ResponsiveRangeControl
						label={ __( 'Max Width', 'gslider-blocks' ) }
						rangeValue={ imageMaxWidth }
						onChangeValue={ ( value ) =>
							setAttributes( { imageMaxWidth: value } )
						}
						onUnitChange={ ( value ) =>
							setAttributes( { imageMaxWidthUnits: value } )
						}
						deviceType={ deviceType }
						units={ imageMaxWidthUnits }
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
						units={ imagePaddingUnits }
						onChangeUnits={ ( value ) =>
							setAttributes( { imagePaddingUnits: value } )
						}
						desktopSpacing={ imagePaddingDesktop }
						onChangeDesktopSpacing={ ( value ) =>
							setAttributes( { imagePaddingDesktop: value } )
						}
						desktopSpacingStyle={ ( value ) =>
							setAttributes( {
								imagePaddingDesktopCssStyle: value,
							} )
						}
						tabletSpacing={ imagePaddingTablet }
						onChangeTabletSpacing={ ( value ) =>
							setAttributes( { imagePaddingTablet: value } )
						}
						tabletSpacingStyle={ ( value ) =>
							setAttributes( {
								imagePaddingTabletCssStyle: value,
							} )
						}
						mobileSpacing={ imagePaddingMobile }
						onChangeMobileSpacing={ ( value ) =>
							setAttributes( { imagePaddingMobile: value } )
						}
						mobileSpacingStyle={ ( value ) =>
							setAttributes( {
								imagePaddingMobileCssStyle: value,
							} )
						}
						isLinked={ imagePaddingLink }
						onChangeLink={ ( value ) =>
							setAttributes( { imagePaddingLink: value } )
						}
					/>

					<BackgroundControl
						label={ __( 'Background Color', 'gslider-blocks' ) }
						deviceType={ deviceType }
						normalBackgroundType={ imageNormalBackgroundType }
						setNormalBackgroundType={ ( value ) =>
							setAttributes( {
								imageNormalBackgroundType: value,
							} )
						}
						normalClassicColor={ imageNormalClassicColor }
						setNormalClassicColor={ ( value ) =>
							setAttributes( { imageNormalClassicColor: value } )
						}
						normalGradientColor={ imageNormalGradientColor }
						setNormalGradientColor={ ( value ) =>
							setAttributes( { imageNormalGradientColor: value } )
						}
						normalCustomGradientSwitcher={
							imageNormalCustomGradientSwitcher
						}
						setNormalCustomGradientSwitcher={ ( value ) =>
							setAttributes( {
								imageNormalCustomGradientSwitcher: value,
							} )
						}
						normalCustomGradientInputValue={
							imageNormalCustomGradientInputValue
						}
						setNormalCustomGradientInputValue={ ( value ) =>
							setAttributes( {
								imageNormalCustomGradientInputValue: value,
							} )
						}
						hoverBackgroundType={ imageHoverBackgroundType }
						setHoverBackgroundType={ ( value ) =>
							setAttributes( { imageHoverBackgroundType: value } )
						}
						hoverClassicColor={ imageHoverClassicColor }
						setHoverClassicColor={ ( value ) =>
							setAttributes( { imageHoverClassicColor: value } )
						}
						hoverGradientColor={ imageHoverGradientColor }
						setHoverGradientColor={ ( value ) =>
							setAttributes( { imageHoverGradientColor: value } )
						}
						hoverCustomGradientSwitcher={
							imageHoverCustomGradientSwitcher
						}
						setHoverCustomGradientSwitcher={ ( value ) =>
							setAttributes( {
								imageHoverCustomGradientSwitcher: value,
							} )
						}
						hoverCustomGradientInputValue={
							imageHoverCustomGradientInputValue
						}
						setHoverCustomGradientInputValue={ ( value ) =>
							setAttributes( {
								imageHoverCustomGradientInputValue: value,
							} )
						}
						setAttributes={ setAttributes }
						isBackgroundImage={ false }
					/>

					<SelectControls
						label={ __( 'Border Style', 'gslider-blocks' ) }
						options={ BORDER_STYLES }
						value={ imageBorder }
						onChange={ ( value ) =>
							setAttributes( { imageBorder: value } )
						}
					/>

					<SwitcherControl
						label={ __( 'Border Color', 'gslider-blocks' ) }
						options={ NORMAL_HOVER }
						value={ imageBorderColorSwitcher }
						onChange={ ( value ) =>
							setAttributes( { imageBorderColorSwitcher: value } )
						}
					/>

					{ imageBorderColorSwitcher === 'normal' && (
						<ColorControl
							label={ __( 'Normal Color', 'gslider-blocks' ) }
							color={ imageBorderColor }
							onChangeColor={ ( value ) =>
								setAttributes( { imageBorderColor: value } )
							}
						/>
					) }

					{ imageBorderColorSwitcher === 'hover' && (
						<ColorControl
							label={ __( 'Hover Color', 'gslider-blocks' ) }
							color={ imageBorderHoverColor }
							onChangeColor={ ( value ) =>
								setAttributes( {
									imageBorderHoverColor: value,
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
						units={ imageBorderUnits }
						onChangeUnits={ ( value ) =>
							setAttributes( { imageBorderUnits: value } )
						}
						desktopSpacing={ imageBorderDesktop }
						onChangeDesktopSpacing={ ( value ) =>
							setAttributes( { imageBorderDesktop: value } )
						}
						desktopSpacingStyle={ ( value ) =>
							setAttributes( {
								imageBorderDesktopCssStyle: value,
							} )
						}
						tabletSpacing={ imageBorderTablet }
						onChangeTabletSpacing={ ( value ) =>
							setAttributes( { imageBorderTablet: value } )
						}
						tabletSpacingStyle={ ( value ) =>
							setAttributes( {
								imageBorderTabletCssStyle: value,
							} )
						}
						mobileSpacing={ imageBorderMobile }
						onChangeMobileSpacing={ ( value ) =>
							setAttributes( { imageBorderMobile: value } )
						}
						mobileSpacingStyle={ ( value ) =>
							setAttributes( {
								imageBorderMobileCssStyle: value,
							} )
						}
						isLinked={ imageBorderLink }
						onChangeLink={ ( value ) =>
							setAttributes( { imageBorderLink: value } )
						}
					/>
				</>
			) : (
				<p className="components-base-control__help">
					{ __(
						'Max Width, Padding, Background Color, Border and Box Shadow are not used with the chosen Effect Type: Mosaic and Taper cut the images to the places of the layout.',
						'gslider-blocks'
					) }
				</p>
			) }

			<ResponsiveSpacingControl
				label={ __( 'Border Radius', 'gslider-blocks' ) }
				deviceType={ deviceType }
				onChangeDeviceType={ ( value ) =>
					setAttributes( { deviceType: value } )
				}
				units={ imageBorderRadiusUnits }
				onChangeUnits={ ( value ) =>
					setAttributes( { imageBorderRadiusUnits: value } )
				}
				desktopSpacing={ imageBorderRadiusDesktop }
				onChangeDesktopSpacing={ ( value ) =>
					setAttributes( { imageBorderRadiusDesktop: value } )
				}
				desktopSpacingStyle={ ( value ) =>
					setAttributes( {
						imageBorderRadiusDesktopCssStyle: value,
					} )
				}
				tabletSpacing={ imageBorderRadiusTablet }
				onChangeTabletSpacing={ ( value ) =>
					setAttributes( { imageBorderRadiusTablet: value } )
				}
				tabletSpacingStyle={ ( value ) =>
					setAttributes( {
						imageBorderRadiusTabletCssStyle: value,
					} )
				}
				mobileSpacing={ imageBorderRadiusMobile }
				onChangeMobileSpacing={ ( value ) =>
					setAttributes( { imageBorderRadiusMobile: value } )
				}
				mobileSpacingStyle={ ( value ) =>
					setAttributes( {
						imageBorderRadiusMobileCssStyle: value,
					} )
				}
				isLinked={ imageBorderRadiusLink }
				onChangeLink={ ( value ) =>
					setAttributes( { imageBorderRadiusLink: value } )
				}
			/>

			{ hasFrame && (
				<>
					<SwitcherControl
						label={ __( 'Box Shadow', 'gslider-blocks' ) }
						options={ NORMAL_HOVER }
						value={ imageBoxShadowValuesSwitcher }
						onChange={ ( value ) =>
							setAttributes( {
								imageBoxShadowValuesSwitcher: value,
							} )
						}
					/>

					{ imageBoxShadowValuesSwitcher === 'normal' && (
						<BoxShadowSettingsControl
							label={ __( 'Normal Shadow', 'gslider-blocks' ) }
							onBoxShadowChange={ ( value ) =>
								setAttributes( { imageBoxShadowValues: value } )
							}
							initialShadowValue={ imageBoxShadowValues }
							onBoxShadowStyleChange={ ( value ) =>
								setAttributes( {
									imageBoxShadowCssValue: value,
								} )
							}
						/>
					) }

					{ imageBoxShadowValuesSwitcher === 'hover' && (
						<BoxShadowSettingsControl
							label={ __( 'Hover Shadow', 'gslider-blocks' ) }
							onBoxShadowChange={ ( value ) =>
								setAttributes( {
									imageBoxShadowHoverValues: value,
								} )
							}
							initialShadowValue={ imageBoxShadowHoverValues }
							onBoxShadowStyleChange={ ( value ) =>
								setAttributes( {
									imageBoxShadowHoverCssValue: value,
								} )
							}
						/>
					) }
				</>
			) }

			<ResponsiveToggleControl
				label={ __( 'Image Overlay', 'gslider-blocks' ) }
				toggleValue={ showImageOverlay }
				setToggleValue={ ( value ) =>
					setAttributes( { showImageOverlay: value } )
				}
				deviceType={ deviceType }
				setAttributes={ setAttributes }
			/>
			{ showImageOverlay?.[ deviceType ] && (
				<ColorControl
					label={ __( 'Overlay Color', 'gslider-blocks' ) }
					color={ imageOverlayColor }
					onChangeColor={ ( value ) =>
						setAttributes( { imageOverlayColor: value } )
					}
					defaultColor="#00000066"
				/>
			) }
		</PanelBody>
	);
};

export default ImageStylePanel;
