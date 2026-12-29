/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import BoxShadowSettingsControl from '@Components/box-shadow-control';
import ColorControl from '@Components/color-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import ResponsiveSpacingControl from '@Components/responsive-spacing-control';
import Select2Control from '@Components/select2-control';
import { BORDER_STYLES } from '@Constants';
import type { Device, PanelProps } from '../../types';

/**
 * Style tab: the width, the corners, the border and the shadow of the frame
 * around both images.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanel     Open panel key.
 * @param props.onTogglePanel Panel toggle callback.
 * @return The panel.
 */
const FrameStylePanel = ( {
	attributes,
	setAttributes,
	openPanel,
	onTogglePanel,
}: PanelProps ) => {
	const deviceType = attributes.deviceType as Device;

	return (
		<PanelBody
			title={ __( 'Frame', 'gslider-blocks' ) }
			opened={ openPanel === 'frame' }
			onToggle={ () => onTogglePanel( 'frame' ) }
		>
			<ResponsiveRangeControl
				label={ __( 'Max Width', 'gslider-blocks' ) }
				rangeValue={ attributes.frameMaxWidth }
				onChangeValue={ ( value ) =>
					setAttributes( { frameMaxWidth: value } )
				}
				units={ attributes.frameMaxWidthUnits }
				onUnitChange={ ( value ) =>
					setAttributes( { frameMaxWidthUnits: value } )
				}
				deviceType={ deviceType }
				resetFallbackValue=""
			/>
			<ResponsiveSpacingControl
				label={ __( 'Border Radius', 'gslider-blocks' ) }
				deviceType={ deviceType }
				units={ attributes.frameBorderRadiusUnits }
				onChangeUnits={ ( value ) =>
					setAttributes( { frameBorderRadiusUnits: value } )
				}
				desktopSpacing={ attributes.frameBorderRadiusDesktop }
				onChangeDesktopSpacing={ ( value ) =>
					setAttributes( { frameBorderRadiusDesktop: value } )
				}
				desktopSpacingStyle={ ( value ) =>
					setAttributes( { frameBorderRadiusDesktopCssStyle: value } )
				}
				tabletSpacing={ attributes.frameBorderRadiusTablet }
				onChangeTabletSpacing={ ( value ) =>
					setAttributes( { frameBorderRadiusTablet: value } )
				}
				tabletSpacingStyle={ ( value ) =>
					setAttributes( { frameBorderRadiusTabletCssStyle: value } )
				}
				mobileSpacing={ attributes.frameBorderRadiusMobile }
				onChangeMobileSpacing={ ( value ) =>
					setAttributes( { frameBorderRadiusMobile: value } )
				}
				mobileSpacingStyle={ ( value ) =>
					setAttributes( { frameBorderRadiusMobileCssStyle: value } )
				}
				isLinked={ attributes.frameBorderRadiusLink }
				onChangeLink={ ( value ) =>
					setAttributes( { frameBorderRadiusLink: value } )
				}
			/>
			<Select2Control
				label={ __( 'Border Style', 'gslider-blocks' ) }
				options={ BORDER_STYLES }
				value={ attributes.frameBorder }
				onChange={ ( value ) =>
					setAttributes( { frameBorder: value } )
				}
			/>
			<ResponsiveSpacingControl
				label={ __( 'Border Width', 'gslider-blocks' ) }
				deviceType={ deviceType }
				units={ attributes.frameBorderUnits }
				onChangeUnits={ ( value ) =>
					setAttributes( { frameBorderUnits: value } )
				}
				desktopSpacing={ attributes.frameBorderDesktop }
				onChangeDesktopSpacing={ ( value ) =>
					setAttributes( { frameBorderDesktop: value } )
				}
				desktopSpacingStyle={ ( value ) =>
					setAttributes( { frameBorderDesktopCssStyle: value } )
				}
				tabletSpacing={ attributes.frameBorderTablet }
				onChangeTabletSpacing={ ( value ) =>
					setAttributes( { frameBorderTablet: value } )
				}
				tabletSpacingStyle={ ( value ) =>
					setAttributes( { frameBorderTabletCssStyle: value } )
				}
				mobileSpacing={ attributes.frameBorderMobile }
				onChangeMobileSpacing={ ( value ) =>
					setAttributes( { frameBorderMobile: value } )
				}
				mobileSpacingStyle={ ( value ) =>
					setAttributes( { frameBorderMobileCssStyle: value } )
				}
				isLinked={ attributes.frameBorderLink }
				onChangeLink={ ( value ) =>
					setAttributes( { frameBorderLink: value } )
				}
			/>
			<ColorControl
				label={ __( 'Border Color', 'gslider-blocks' ) }
				color={ attributes.frameBorderColor }
				onChangeColor={ ( value ) =>
					setAttributes( { frameBorderColor: value } )
				}
			/>
			<BoxShadowSettingsControl
				label={ __( 'Shadow', 'gslider-blocks' ) }
				initialShadowValue={ attributes.frameBoxShadowValues }
				onBoxShadowChange={ ( value ) =>
					setAttributes( { frameBoxShadowValues: value } )
				}
				onBoxShadowStyleChange={ ( value ) =>
					setAttributes( { frameBoxShadowCssValue: value } )
				}
			/>
		</PanelBody>
	);
};

export default FrameStylePanel;
