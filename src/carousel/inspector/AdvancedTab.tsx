/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import InputControls from '@Components/input-control';
import ResponsiveSpacingControl from '@Components/responsive-spacing-control';
import BackgroundControl from '@Components/background-control';
import SwitcherControl from '@Components/switcher-control';
import ColorControl from '@Components/color-control';
import Select2Control from '@Components/select2-control';
import BoxShadowSettingsControl from '@Components/box-shadow-control';
import { BORDER_STYLES, NORMAL_HOVER } from '@Constants';
import type { Device, GlobalAttributes } from '../types';

interface Props {
	attributes: GlobalAttributes;
	setAttributes: ( attributes: Partial< GlobalAttributes > ) => void;
	/** Active responsive viewport. */
	deviceType: Device;
	/** The open panel, if any. */
	openPanel: string | null;
	onTogglePanel: ( panel: string ) => void;
}

/**
 * Renders the Advanced inspector tab for wrapper layout, background, border, and box shadow.
 *
 * @param props               Component properties.
 * @param props.attributes    Current block attributes.
 * @param props.setAttributes Block attribute setter callback.
 * @param props.deviceType    Active responsive viewport.
 * @param props.openPanel     Currently expanded advanced panel key.
 * @param props.onTogglePanel Accordion toggle callback for panel key.
 * @return Advanced inspector tab content.
 */
const AdvancedTab = ( {
	attributes,
	setAttributes,
	deviceType,
	openPanel,
	onTogglePanel,
}: Props ) => {
	const { globalZIndex, globalID, globalClass } = attributes;

	return (
		<>
			<PanelBody
				title={ __( 'Layout', 'gslider-blocks' ) }
				opened={ openPanel === 'layout' }
				onToggle={ () => onTogglePanel( 'layout' ) }
			>
				<ResponsiveSpacingControl
					label={ __( 'Margin', 'gslider-blocks' ) }
					deviceType={ deviceType }
					onChangeDeviceType={ ( value ) =>
						setAttributes( { deviceType: value } )
					}
					units={ attributes.globalMarginUnits }
					onChangeUnits={ ( value ) =>
						setAttributes( { globalMarginUnits: value } )
					}
					desktopSpacing={ attributes.globalMarginDesktop }
					onChangeDesktopSpacing={ ( value ) =>
						setAttributes( { globalMarginDesktop: value } )
					}
					desktopSpacingStyle={ ( value ) =>
						setAttributes( { globalMarginDesktopCssStyle: value } )
					}
					tabletSpacing={ attributes.globalMarginTablet }
					onChangeTabletSpacing={ ( value ) =>
						setAttributes( { globalMarginTablet: value } )
					}
					tabletSpacingStyle={ ( value ) =>
						setAttributes( { globalMarginTabletCssStyle: value } )
					}
					mobileSpacing={ attributes.globalMarginMobile }
					onChangeMobileSpacing={ ( value ) =>
						setAttributes( { globalMarginMobile: value } )
					}
					mobileSpacingStyle={ ( value ) =>
						setAttributes( { globalMarginMobileCssStyle: value } )
					}
					isLinked={ attributes.globalMarginLink }
					onChangeLink={ ( value ) =>
						setAttributes( { globalMarginLink: value } )
					}
				/>

				<ResponsiveSpacingControl
					label={ __( 'Padding', 'gslider-blocks' ) }
					deviceType={ deviceType }
					onChangeDeviceType={ ( value ) =>
						setAttributes( { deviceType: value } )
					}
					units={ attributes.globalPaddingUnits }
					onChangeUnits={ ( value ) =>
						setAttributes( { globalPaddingUnits: value } )
					}
					desktopSpacing={ attributes.globalPaddingDesktop }
					onChangeDesktopSpacing={ ( value ) =>
						setAttributes( { globalPaddingDesktop: value } )
					}
					desktopSpacingStyle={ ( value ) =>
						setAttributes( { globalPaddingDesktopCssStyle: value } )
					}
					tabletSpacing={ attributes.globalPaddingTablet }
					onChangeTabletSpacing={ ( value ) =>
						setAttributes( { globalPaddingTablet: value } )
					}
					tabletSpacingStyle={ ( value ) =>
						setAttributes( { globalPaddingTabletCssStyle: value } )
					}
					mobileSpacing={ attributes.globalPaddingMobile }
					onChangeMobileSpacing={ ( value ) =>
						setAttributes( { globalPaddingMobile: value } )
					}
					mobileSpacingStyle={ ( value ) =>
						setAttributes( { globalPaddingMobileCssStyle: value } )
					}
					isLinked={ attributes.globalPaddingLink }
					onChangeLink={ ( value ) =>
						setAttributes( { globalPaddingLink: value } )
					}
				/>

				<ResponsiveRangeControl
					min={ -999 }
					max={ 9999 }
					label={ __( 'Z Index', 'gslider-blocks' ) }
					rangeValue={ globalZIndex }
					onChangeValue={ ( value ) =>
						setAttributes( { globalZIndex: value } )
					}
					deviceType={ deviceType }
					step={ 1 }
					resetFallbackValue=""
					isRangeUnit={ false }
				/>

				<InputControls
					label={ __( 'CSS ID', 'gslider-blocks' ) }
					value={ globalID }
					onChangeValue={ ( value ) =>
						setAttributes( { globalID: value } )
					}
					helpText={ __(
						'Add an ID to the block wrapper.',
						'gslider-blocks'
					) }
				/>

				<InputControls
					label={ __( 'CSS Classes', 'gslider-blocks' ) }
					value={ globalClass }
					onChangeValue={ ( value ) =>
						setAttributes( { globalClass: value } )
					}
					helpText={ __(
						'Separate with spaces key.',
						'gslider-blocks'
					) }
				/>
			</PanelBody>

			<PanelBody
				title={ __( 'Background', 'gslider-blocks' ) }
				opened={ openPanel === 'background' }
				onToggle={ () => onTogglePanel( 'background' ) }
			>
				<BackgroundControl
					label={ __( 'Background', 'gslider-blocks' ) }
					deviceType={ deviceType }
					setAttributes={ setAttributes }
					normalBackgroundType={
						attributes.globalNormalBackgroundType
					}
					setNormalBackgroundType={ ( value ) =>
						setAttributes( { globalNormalBackgroundType: value } )
					}
					normalClassicColor={ attributes.globalNormalClassicColor }
					setNormalClassicColor={ ( value ) =>
						setAttributes( { globalNormalClassicColor: value } )
					}
					normalGradientColor={ attributes.globalNormalGradientColor }
					setNormalGradientColor={ ( value ) =>
						setAttributes( { globalNormalGradientColor: value } )
					}
					normalCustomGradientSwitcher={
						attributes.globalNormalCustomGradientSwitcher
					}
					setNormalCustomGradientSwitcher={ ( value ) =>
						setAttributes( {
							globalNormalCustomGradientSwitcher: value,
						} )
					}
					normalCustomGradientInputValue={
						attributes.globalNormalCustomGradientInputValue
					}
					setNormalCustomGradientInputValue={ ( value ) =>
						setAttributes( {
							globalNormalCustomGradientInputValue: value,
						} )
					}
					hoverBackgroundType={ attributes.globalHoverBackgroundType }
					setHoverBackgroundType={ ( value ) =>
						setAttributes( { globalHoverBackgroundType: value } )
					}
					hoverClassicColor={ attributes.globalHoverClassicColor }
					setHoverClassicColor={ ( value ) =>
						setAttributes( { globalHoverClassicColor: value } )
					}
					hoverGradientColor={ attributes.globalHoverGradientColor }
					setHoverGradientColor={ ( value ) =>
						setAttributes( { globalHoverGradientColor: value } )
					}
					hoverCustomGradientSwitcher={
						attributes.globalHoverCustomGradientSwitcher
					}
					setHoverCustomGradientSwitcher={ ( value ) =>
						setAttributes( {
							globalHoverCustomGradientSwitcher: value,
						} )
					}
					hoverCustomGradientInputValue={
						attributes.globalHoverCustomGradientInputValue
					}
					setHoverCustomGradientInputValue={ ( value ) =>
						setAttributes( {
							globalHoverCustomGradientInputValue: value,
						} )
					}
					normalBackgroundImageUrl={
						attributes.globalNormalBackgroundImageUrl
					}
					setNormalBackgroundImageUrl={ ( value ) =>
						setAttributes( {
							globalNormalBackgroundImageUrl: value,
						} )
					}
					setNormalBackgroundImageAlt={ () => {} }
					setNormalBackgroundImageID={ () => {} }
					normalBackgroundImagePosition={
						attributes.globalNormalBackgroundImagePosition
					}
					setNormalBackgroundImagePosition={ ( value ) =>
						setAttributes( {
							globalNormalBackgroundImagePosition: value,
						} )
					}
					normalBackgroundImageAttachment={
						attributes.globalNormalBackgroundImageAttachment
					}
					setNormalBackgroundImageAttachment={ ( value ) =>
						setAttributes( {
							globalNormalBackgroundImageAttachment: value,
						} )
					}
					normalBackgroundImageRepeat={
						attributes.globalNormalBackgroundImageRepeat
					}
					setNormalBackgroundImageRepeat={ ( value ) =>
						setAttributes( {
							globalNormalBackgroundImageRepeat: value,
						} )
					}
					normalBackgroundImageSize={
						attributes.globalNormalBackgroundImageSize
					}
					setNormalBackgroundImageSize={ ( value ) =>
						setAttributes( {
							globalNormalBackgroundImageSize: value,
						} )
					}
					hoverBackgroundImageUrl={
						attributes.globalHoverBackgroundImageUrl
					}
					setHoverBackgroundImageUrl={ ( value ) =>
						setAttributes( {
							globalHoverBackgroundImageUrl: value,
						} )
					}
					setHoverBackgroundImageAlt={ () => {} }
					setHoverBackgroundImageID={ () => {} }
					hoverBackgroundImagePosition={
						attributes.globalHoverBackgroundImagePosition
					}
					setHoverBackgroundImagePosition={ ( value ) =>
						setAttributes( {
							globalHoverBackgroundImagePosition: value,
						} )
					}
					hoverBackgroundImageAttachment={
						attributes.globalHoverBackgroundImageAttachment
					}
					setHoverBackgroundImageAttachment={ ( value ) =>
						setAttributes( {
							globalHoverBackgroundImageAttachment: value,
						} )
					}
					hoverBackgroundImageRepeat={
						attributes.globalHoverBackgroundImageRepeat
					}
					setHoverBackgroundImageRepeat={ ( value ) =>
						setAttributes( {
							globalHoverBackgroundImageRepeat: value,
						} )
					}
					hoverBackgroundImageSize={
						attributes.globalHoverBackgroundImageSize
					}
					setHoverBackgroundImageSize={ ( value ) =>
						setAttributes( {
							globalHoverBackgroundImageSize: value,
						} )
					}
				/>
			</PanelBody>

			<PanelBody
				title={ __( 'Border and Shadow', 'gslider-blocks' ) }
				opened={ openPanel === 'border-shadow' }
				onToggle={ () => onTogglePanel( 'border-shadow' ) }
			>
				<>
					<Select2Control
						label={ __( 'Border Style', 'gslider-blocks' ) }
						options={ BORDER_STYLES }
						value={ attributes.globalBorder }
						onChange={ ( value ) =>
							setAttributes( { globalBorder: value } )
						}
					/>
					<SwitcherControl
						label={ __( 'Border Color', 'gslider-blocks' ) }
						options={ NORMAL_HOVER }
						value={ attributes.globalBorderColorSwitcher }
						onChange={ ( value ) =>
							setAttributes( {
								globalBorderColorSwitcher: value,
							} )
						}
					/>
					{ attributes.globalBorderColorSwitcher === 'normal' && (
						<ColorControl
							label={ __( 'Normal Color', 'gslider-blocks' ) }
							color={ attributes.globalBorderColor }
							onChangeColor={ ( value ) =>
								setAttributes( { globalBorderColor: value } )
							}
						/>
					) }
					{ attributes.globalBorderColorSwitcher === 'hover' && (
						<ColorControl
							label={ __( 'Hover Color', 'gslider-blocks' ) }
							color={ attributes.globalBorderHoverColor }
							onChangeColor={ ( value ) =>
								setAttributes( {
									globalBorderHoverColor: value,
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
						units={ attributes.globalBorderUnits }
						onChangeUnits={ ( value ) =>
							setAttributes( { globalBorderUnits: value } )
						}
						desktopSpacing={ attributes.globalBorderDesktop }
						onChangeDesktopSpacing={ ( value ) =>
							setAttributes( { globalBorderDesktop: value } )
						}
						desktopSpacingStyle={ ( value ) =>
							setAttributes( {
								globalBorderDesktopCssStyle: value,
							} )
						}
						tabletSpacing={ attributes.globalBorderTablet }
						onChangeTabletSpacing={ ( value ) =>
							setAttributes( { globalBorderTablet: value } )
						}
						tabletSpacingStyle={ ( value ) =>
							setAttributes( {
								globalBorderTabletCssStyle: value,
							} )
						}
						mobileSpacing={ attributes.globalBorderMobile }
						onChangeMobileSpacing={ ( value ) =>
							setAttributes( { globalBorderMobile: value } )
						}
						mobileSpacingStyle={ ( value ) =>
							setAttributes( {
								globalBorderMobileCssStyle: value,
							} )
						}
						isLinked={ attributes.globalBorderLink }
						onChangeLink={ ( value ) =>
							setAttributes( { globalBorderLink: value } )
						}
					/>
					<ResponsiveSpacingControl
						label={ __( 'Border Radius', 'gslider-blocks' ) }
						deviceType={ deviceType }
						onChangeDeviceType={ ( value ) =>
							setAttributes( { deviceType: value } )
						}
						units={ attributes.globalBorderRadiusUnits }
						onChangeUnits={ ( value ) =>
							setAttributes( { globalBorderRadiusUnits: value } )
						}
						desktopSpacing={ attributes.globalBorderRadiusDesktop }
						onChangeDesktopSpacing={ ( value ) =>
							setAttributes( {
								globalBorderRadiusDesktop: value,
							} )
						}
						desktopSpacingStyle={ ( value ) =>
							setAttributes( {
								globalBorderRadiusDesktopCssStyle: value,
							} )
						}
						tabletSpacing={ attributes.globalBorderRadiusTablet }
						onChangeTabletSpacing={ ( value ) =>
							setAttributes( { globalBorderRadiusTablet: value } )
						}
						tabletSpacingStyle={ ( value ) =>
							setAttributes( {
								globalBorderRadiusTabletCssStyle: value,
							} )
						}
						mobileSpacing={ attributes.globalBorderRadiusMobile }
						onChangeMobileSpacing={ ( value ) =>
							setAttributes( { globalBorderRadiusMobile: value } )
						}
						mobileSpacingStyle={ ( value ) =>
							setAttributes( {
								globalBorderRadiusMobileCssStyle: value,
							} )
						}
						isLinked={ attributes.globalBorderRadiusLink }
						onChangeLink={ ( value ) =>
							setAttributes( { globalBorderRadiusLink: value } )
						}
					/>
				</>

				<>
					<SwitcherControl
						label={ __( 'Box Shadow', 'gslider-blocks' ) }
						options={ NORMAL_HOVER }
						value={ attributes.globalBoxShadowValuesSwitcher }
						onChange={ ( value ) =>
							setAttributes( {
								globalBoxShadowValuesSwitcher: value,
							} )
						}
					/>
					{ attributes.globalBoxShadowValuesSwitcher === 'normal' && (
						<BoxShadowSettingsControl
							label={ __( 'Normal Shadow', 'gslider-blocks' ) }
							onBoxShadowChange={ ( value ) =>
								setAttributes( {
									globalBoxShadowValues: value,
								} )
							}
							initialShadowValue={
								attributes.globalBoxShadowValues
							}
							onBoxShadowStyleChange={ ( value ) =>
								setAttributes( {
									globalBoxShadowCssValue: value,
								} )
							}
						/>
					) }
					{ attributes.globalBoxShadowValuesSwitcher === 'hover' && (
						<BoxShadowSettingsControl
							label={ __( 'Hover Shadow', 'gslider-blocks' ) }
							onBoxShadowChange={ ( value ) =>
								setAttributes( {
									globalBoxShadowHoverValues: value,
								} )
							}
							initialShadowValue={
								attributes.globalBoxShadowHoverValues
							}
							onBoxShadowStyleChange={ ( value ) =>
								setAttributes( {
									globalBoxShadowHoverCssValue: value,
								} )
							}
						/>
					) }
				</>
			</PanelBody>
		</>
	);
};

export default AdvancedTab;
