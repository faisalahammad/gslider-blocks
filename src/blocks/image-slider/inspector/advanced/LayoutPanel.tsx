import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ResponsiveSpacingControl from '@Components/responsive-spacing-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import InputControls from '@Components/input-control';
import type { PanelProps } from '../../types';

/**
 * Advanced tab: the panel that sets the spacing, the z-index, the ID and the class of the slider.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanels    The open panel of each tab.
 * @param props.togglePanel   Opens or closes a panel.
 * @return The panel.
 */
const LayoutPanel = ( {
	attributes,
	setAttributes,
	openPanels,
	togglePanel,
}: PanelProps ) => {
	const {
		deviceType,
		globalMarginUnits,
		globalMarginDesktop,
		globalMarginTablet,
		globalMarginMobile,
		globalMarginLink,
		globalPaddingUnits,
		globalPaddingDesktop,
		globalPaddingTablet,
		globalPaddingMobile,
		globalPaddingLink,
		globalZIndex,
		globalID,
		globalClass,
	} = attributes;

	return (
		<PanelBody
			title={ __( 'Layout', 'gslider-blocks' ) }
			opened={ openPanels.advanced === 'layout' }
			onToggle={ () => togglePanel( 'advanced', 'layout' ) }
		>
			<ResponsiveSpacingControl
				label={ __( 'Margin', 'gslider-blocks' ) }
				deviceType={ deviceType }
				onChangeDeviceType={ ( value ) =>
					setAttributes( { deviceType: value } )
				}
				units={ globalMarginUnits }
				onChangeUnits={ ( value ) =>
					setAttributes( { globalMarginUnits: value } )
				}
				desktopSpacing={ globalMarginDesktop }
				onChangeDesktopSpacing={ ( value ) =>
					setAttributes( { globalMarginDesktop: value } )
				}
				desktopSpacingStyle={ ( value ) =>
					setAttributes( { globalMarginDesktopCssStyle: value } )
				}
				tabletSpacing={ globalMarginTablet }
				onChangeTabletSpacing={ ( value ) =>
					setAttributes( { globalMarginTablet: value } )
				}
				tabletSpacingStyle={ ( value ) =>
					setAttributes( { globalMarginTabletCssStyle: value } )
				}
				mobileSpacing={ globalMarginMobile }
				onChangeMobileSpacing={ ( value ) =>
					setAttributes( { globalMarginMobile: value } )
				}
				mobileSpacingStyle={ ( value ) =>
					setAttributes( { globalMarginMobileCssStyle: value } )
				}
				isLinked={ globalMarginLink }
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
				units={ globalPaddingUnits }
				onChangeUnits={ ( value ) =>
					setAttributes( { globalPaddingUnits: value } )
				}
				desktopSpacing={ globalPaddingDesktop }
				onChangeDesktopSpacing={ ( value ) =>
					setAttributes( { globalPaddingDesktop: value } )
				}
				desktopSpacingStyle={ ( value ) =>
					setAttributes( { globalPaddingDesktopCssStyle: value } )
				}
				tabletSpacing={ globalPaddingTablet }
				onChangeTabletSpacing={ ( value ) =>
					setAttributes( { globalPaddingTablet: value } )
				}
				tabletSpacingStyle={ ( value ) =>
					setAttributes( { globalPaddingTabletCssStyle: value } )
				}
				mobileSpacing={ globalPaddingMobile }
				onChangeMobileSpacing={ ( value ) =>
					setAttributes( { globalPaddingMobile: value } )
				}
				mobileSpacingStyle={ ( value ) =>
					setAttributes( { globalPaddingMobileCssStyle: value } )
				}
				isLinked={ globalPaddingLink }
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
				resetFallbackValue={ '' }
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
				helpText={ __( 'Separate with spaces key.', 'gslider-blocks' ) }
			/>
		</PanelBody>
	);
};

export default LayoutPanel;
