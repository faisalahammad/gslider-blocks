/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ColorControl from '@Components/color-control';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';
import ResponsiveSpacingControl from '@Components/responsive-spacing-control';
import type { PanelProps } from '../../types';

/**
 * Styles tab: the label.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.deviceType    Previewed device.
 * @param props.openPanel     Open panel key.
 * @param props.onTogglePanel Panel toggle callback.
 * @return The panel.
 */
const LabelStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	openPanel,
	onTogglePanel,
}: PanelProps ) => (
	<PanelBody
		title={ __( 'Label', 'gslider-blocks' ) }
		opened={ openPanel === 'label' }
		onToggle={ () => onTogglePanel( 'label' ) }
	>
		<ColorControl
			label={ __( 'Text Color', 'gslider-blocks' ) }
			color={ attributes.labelColor }
			onChangeColor={ ( value ) =>
				setAttributes( { labelColor: value } )
			}
			defaultColor=""
		/>
		<ColorControl
			label={ __( 'Background Color', 'gslider-blocks' ) }
			color={ attributes.labelBackgroundColor }
			onChangeColor={ ( value ) =>
				setAttributes( { labelBackgroundColor: value } )
			}
			defaultColor=""
		/>
		<ResponsiveTypographyControl
			fontFamily={ attributes.labelFontFamily }
			onChangeFontFamily={ ( value ) =>
				setAttributes( { labelFontFamily: value } )
			}
			fontSize={ attributes.labelFontSize }
			onChangeFontSize={ ( value ) =>
				setAttributes( { labelFontSize: value } )
			}
			fontSizeUnits={ attributes.labelFontSizeUnits }
			onChangeFontSizeUnit={ ( value ) =>
				setAttributes( { labelFontSizeUnits: value } )
			}
			fontWeight={ attributes.labelFontWeight }
			onChangeFontWeight={ ( value ) =>
				setAttributes( { labelFontWeight: value } )
			}
			fontStyle={ attributes.labelFontStyle }
			onChangeFontStyle={ ( value ) =>
				setAttributes( { labelFontStyle: value } )
			}
			textTransform={ attributes.labelTextTransform }
			onChangeTextTransform={ ( value ) =>
				setAttributes( { labelTextTransform: value } )
			}
			textDecoration={ attributes.labelTextDecoration }
			onChangeTextDecoration={ ( value ) =>
				setAttributes( { labelTextDecoration: value } )
			}
			lineHeight={ attributes.labelLineHeight }
			onChangeLineHeight={ ( value ) =>
				setAttributes( { labelLineHeight: value } )
			}
			lineHeightUnits={ attributes.labelLineHeightUnits }
			onChangeLineHeightUnit={ ( value ) =>
				setAttributes( { labelLineHeightUnits: value } )
			}
			letterSpacing={ attributes.labelLetterSpacing }
			onChangeLetterSpacing={ ( value ) =>
				setAttributes( { labelLetterSpacing: value } )
			}
			letterSpacingUnits={ attributes.labelLetterSpacingUnits }
			onChangeLetterSpacingUnit={ ( value ) =>
				setAttributes( { labelLetterSpacingUnits: value } )
			}
			wordSpacing={ attributes.labelWordSpacing }
			onChangeWordSpacing={ ( value ) =>
				setAttributes( { labelWordSpacing: value } )
			}
			wordSpacingUnits={ attributes.labelWordSpacingUnits }
			onChangeWordSpacingUnit={ ( value ) =>
				setAttributes( { labelWordSpacingUnits: value } )
			}
			deviceType={ deviceType }
		/>
		<ResponsiveSpacingControl
			label={ __( 'Padding', 'gslider-blocks' ) }
			deviceType={ deviceType }
			onChangeDeviceType={ ( value ) =>
				setAttributes( { deviceType: value } )
			}
			units={ attributes.labelPaddingUnits }
			onChangeUnits={ ( value ) =>
				setAttributes( { labelPaddingUnits: value } )
			}
			desktopSpacing={ attributes.labelPaddingDesktop }
			onChangeDesktopSpacing={ ( value ) =>
				setAttributes( { labelPaddingDesktop: value } )
			}
			desktopSpacingStyle={ ( value ) =>
				setAttributes( { labelPaddingDesktopCssStyle: value } )
			}
			tabletSpacing={ attributes.labelPaddingTablet }
			onChangeTabletSpacing={ ( value ) =>
				setAttributes( { labelPaddingTablet: value } )
			}
			tabletSpacingStyle={ ( value ) =>
				setAttributes( { labelPaddingTabletCssStyle: value } )
			}
			mobileSpacing={ attributes.labelPaddingMobile }
			onChangeMobileSpacing={ ( value ) =>
				setAttributes( { labelPaddingMobile: value } )
			}
			mobileSpacingStyle={ ( value ) =>
				setAttributes( { labelPaddingMobileCssStyle: value } )
			}
			isLinked={ attributes.labelPaddingLink }
			onChangeLink={ ( value ) =>
				setAttributes( { labelPaddingLink: value } )
			}
		/>
	</PanelBody>
);

export default LabelStylePanel;
