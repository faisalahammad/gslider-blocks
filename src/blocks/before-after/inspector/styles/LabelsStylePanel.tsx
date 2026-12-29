/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ColorControl from '@Components/color-control';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';
import type { Device, PanelProps } from '../../types';

/**
 * Styles tab: the text and the background of both labels.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.deviceType    Previewed device.
 * @param props.openPanel     Open panel key.
 * @param props.onTogglePanel Panel toggle callback.
 * @return The panel.
 */
const LabelsStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	openPanel,
	onTogglePanel,
}: PanelProps & { deviceType: Device } ) => (
	<PanelBody
		title={ __( 'Labels', 'gslider-blocks' ) }
		opened={ openPanel === 'labels' }
		onToggle={ () => onTogglePanel( 'labels' ) }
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
	</PanelBody>
);

export default LabelsStylePanel;
