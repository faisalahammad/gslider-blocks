/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ColorControl from '@Components/color-control';
import ResponsiveSpacingControl from '@Components/responsive-spacing-control';
import type { Device, PanelProps } from '../../types';

/**
 * Style tab: the background and the padding of the layout `card`.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanel     Open panel key.
 * @param props.onTogglePanel Panel toggle callback.
 * @return The panel.
 */
const CaseCardStylePanel = ( {
	attributes,
	setAttributes,
	openPanel,
	onTogglePanel,
}: PanelProps ) => {
	const deviceType = attributes.deviceType as Device;

	return (
		<PanelBody
			title={ __( 'Case Card', 'gslider-blocks' ) }
			opened={ openPanel === 'caseCard' }
			onToggle={ () => onTogglePanel( 'caseCard' ) }
		>
			<ColorControl
				label={ __( 'Background Color', 'gslider-blocks' ) }
				color={ attributes.caseCardBackgroundColor }
				onChangeColor={ ( value ) =>
					setAttributes( { caseCardBackgroundColor: value } )
				}
				defaultColor=""
			/>
			<ResponsiveSpacingControl
				label={ __( 'Padding', 'gslider-blocks' ) }
				deviceType={ deviceType }
				units={ attributes.caseCardPaddingUnits }
				onChangeUnits={ ( value ) =>
					setAttributes( { caseCardPaddingUnits: value } )
				}
				desktopSpacing={ attributes.caseCardPaddingDesktop }
				onChangeDesktopSpacing={ ( value ) =>
					setAttributes( { caseCardPaddingDesktop: value } )
				}
				desktopSpacingStyle={ ( value ) =>
					setAttributes( {
						caseCardPaddingDesktopCssStyle: value,
					} )
				}
				tabletSpacing={ attributes.caseCardPaddingTablet }
				onChangeTabletSpacing={ ( value ) =>
					setAttributes( { caseCardPaddingTablet: value } )
				}
				tabletSpacingStyle={ ( value ) =>
					setAttributes( {
						caseCardPaddingTabletCssStyle: value,
					} )
				}
				mobileSpacing={ attributes.caseCardPaddingMobile }
				onChangeMobileSpacing={ ( value ) =>
					setAttributes( { caseCardPaddingMobile: value } )
				}
				mobileSpacingStyle={ ( value ) =>
					setAttributes( {
						caseCardPaddingMobileCssStyle: value,
					} )
				}
				isLinked={ attributes.caseCardPaddingLink }
				onChangeLink={ ( value ) =>
					setAttributes( { caseCardPaddingLink: value } )
				}
			/>
		</PanelBody>
	);
};

export default CaseCardStylePanel;
