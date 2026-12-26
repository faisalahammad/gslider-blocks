/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import { NORMAL_HOVER, BORDER_STYLES } from '@Constants';
import SwitcherControl from '@Components/switcher-control';
import ResponsiveSpacingControl from '@Components/responsive-spacing-control';
import ColorControl from '@Components/color-control';
import BoxShadowSettingsControl from '@Components/box-shadow-control';
import SelectControls from '@Components/select-controls';
import type { PanelProps } from '../../types';

/**
 * Advanced tab: the panel that sets the border and the shadow of the slider.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanels    The open panel of each tab.
 * @param props.togglePanel   Opens or closes a panel.
 * @return The panel.
 */
const BorderShadowPanel = ( {
	attributes,
	setAttributes,
	openPanels,
	togglePanel,
}: PanelProps ) => {
	const {
		deviceType,
		globalBorder,
		globalBorderColorSwitcher,
		globalBorderColor,
		globalBorderHoverColor,
		globalBorderUnits,
		globalBorderDesktop,
		globalBorderTablet,
		globalBorderMobile,
		globalBorderLink,
		globalBorderRadiusUnits,
		globalBorderRadiusDesktop,
		globalBorderRadiusTablet,
		globalBorderRadiusMobile,
		globalBorderRadiusLink,
		globalBoxShadowValuesSwitcher,
		globalBoxShadowValues,
		globalBoxShadowHoverValues,
	} = attributes;

	return (
		<PanelBody
			title={ __( 'Border and Shadow', 'gslider-blocks' ) }
			opened={ openPanels.advanced === 'border-shadow' }
			onToggle={ () => togglePanel( 'advanced', 'border-shadow' ) }
		>
			<SelectControls
				label={ __( 'Border Style', 'gslider-blocks' ) }
				options={ BORDER_STYLES }
				value={ globalBorder }
				onChange={ ( value ) =>
					setAttributes( { globalBorder: value } )
				}
			/>

			<SwitcherControl
				label={ __( 'Border Color', 'gslider-blocks' ) }
				options={ NORMAL_HOVER }
				value={ globalBorderColorSwitcher }
				onChange={ ( value ) =>
					setAttributes( { globalBorderColorSwitcher: value } )
				}
			/>

			{ globalBorderColorSwitcher === 'normal' && (
				<ColorControl
					label={ __( 'Normal Color', 'gslider-blocks' ) }
					color={ globalBorderColor }
					onChangeColor={ ( value ) =>
						setAttributes( { globalBorderColor: value } )
					}
				/>
			) }

			{ globalBorderColorSwitcher === 'hover' && (
				<ColorControl
					label={ __( 'Hover Color', 'gslider-blocks' ) }
					color={ globalBorderHoverColor }
					onChangeColor={ ( value ) =>
						setAttributes( { globalBorderHoverColor: value } )
					}
				/>
			) }

			<ResponsiveSpacingControl
				label={ __( 'Border', 'gslider-blocks' ) }
				deviceType={ deviceType }
				onChangeDeviceType={ ( value ) =>
					setAttributes( { deviceType: value } )
				}
				units={ globalBorderUnits }
				onChangeUnits={ ( value ) =>
					setAttributes( { globalBorderUnits: value } )
				}
				desktopSpacing={ globalBorderDesktop }
				onChangeDesktopSpacing={ ( value ) =>
					setAttributes( { globalBorderDesktop: value } )
				}
				desktopSpacingStyle={ ( value ) =>
					setAttributes( { globalBorderDesktopCssStyle: value } )
				}
				tabletSpacing={ globalBorderTablet }
				onChangeTabletSpacing={ ( value ) =>
					setAttributes( { globalBorderTablet: value } )
				}
				tabletSpacingStyle={ ( value ) =>
					setAttributes( { globalBorderTabletCssStyle: value } )
				}
				mobileSpacing={ globalBorderMobile }
				onChangeMobileSpacing={ ( value ) =>
					setAttributes( { globalBorderMobile: value } )
				}
				mobileSpacingStyle={ ( value ) =>
					setAttributes( { globalBorderMobileCssStyle: value } )
				}
				isLinked={ globalBorderLink }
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
				units={ globalBorderRadiusUnits }
				onChangeUnits={ ( value ) =>
					setAttributes( { globalBorderRadiusUnits: value } )
				}
				desktopSpacing={ globalBorderRadiusDesktop }
				onChangeDesktopSpacing={ ( value ) =>
					setAttributes( { globalBorderRadiusDesktop: value } )
				}
				desktopSpacingStyle={ ( value ) =>
					setAttributes( {
						globalBorderRadiusDesktopCssStyle: value,
					} )
				}
				tabletSpacing={ globalBorderRadiusTablet }
				onChangeTabletSpacing={ ( value ) =>
					setAttributes( { globalBorderRadiusTablet: value } )
				}
				tabletSpacingStyle={ ( value ) =>
					setAttributes( {
						globalBorderRadiusTabletCssStyle: value,
					} )
				}
				mobileSpacing={ globalBorderRadiusMobile }
				onChangeMobileSpacing={ ( value ) =>
					setAttributes( { globalBorderRadiusMobile: value } )
				}
				mobileSpacingStyle={ ( value ) =>
					setAttributes( {
						globalBorderRadiusMobileCssStyle: value,
					} )
				}
				isLinked={ globalBorderRadiusLink }
				onChangeLink={ ( value ) =>
					setAttributes( { globalBorderRadiusLink: value } )
				}
			/>

			<SwitcherControl
				label={ __( 'Box Shadow', 'gslider-blocks' ) }
				options={ NORMAL_HOVER }
				value={ globalBoxShadowValuesSwitcher }
				onChange={ ( value ) =>
					setAttributes( {
						globalBoxShadowValuesSwitcher: value,
					} )
				}
			/>

			{ globalBoxShadowValuesSwitcher === 'normal' && (
				<BoxShadowSettingsControl
					label={ __( 'Normal Shadow', 'gslider-blocks' ) }
					onBoxShadowChange={ ( value ) =>
						setAttributes( { globalBoxShadowValues: value } )
					}
					initialShadowValue={ globalBoxShadowValues }
					onBoxShadowStyleChange={ ( value ) =>
						setAttributes( { globalBoxShadowCssValue: value } )
					}
				/>
			) }

			{ globalBoxShadowValuesSwitcher === 'hover' && (
				<BoxShadowSettingsControl
					label={ __( 'Hover Shadow', 'gslider-blocks' ) }
					onBoxShadowChange={ ( value ) =>
						setAttributes( {
							globalBoxShadowHoverValues: value,
						} )
					}
					initialShadowValue={ globalBoxShadowHoverValues }
					onBoxShadowStyleChange={ ( value ) =>
						setAttributes( {
							globalBoxShadowHoverCssValue: value,
						} )
					}
				/>
			) }
		</PanelBody>
	);
};

export default BorderShadowPanel;
