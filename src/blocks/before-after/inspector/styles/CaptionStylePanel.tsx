/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ColorControl from '@Components/color-control';
import ResponsiveAlignmentControl from '@Components/responsive-alignment-control';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';
import { TEXT_ALIGN } from '@Constants';
import type { Device, PanelProps } from '../../types';

/**
 * Style tab: the caption and the credits under the picture.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanel     Open panel key.
 * @param props.onTogglePanel Panel toggle callback.
 * @return The panel.
 */
const CaptionStylePanel = ( {
	attributes,
	setAttributes,
	openPanel,
	onTogglePanel,
}: PanelProps ) => (
	<PanelBody
		title={ __( 'Caption', 'gslider-blocks' ) }
		opened={ openPanel === 'caption' }
		onToggle={ () => onTogglePanel( 'caption' ) }
	>
		<ColorControl
			label={ __( 'Caption Color', 'gslider-blocks' ) }
			color={ attributes.captionColor }
			onChangeColor={ ( value ) =>
				setAttributes( { captionColor: value } )
			}
			defaultColor=""
		/>
		<ColorControl
			label={ __( 'Credit Color', 'gslider-blocks' ) }
			color={ attributes.creditColor }
			onChangeColor={ ( value ) =>
				setAttributes( { creditColor: value } )
			}
			defaultColor=""
		/>
		<ResponsiveAlignmentControl
			label={ __( 'Text Alignment', 'gslider-blocks' ) }
			options={ TEXT_ALIGN }
			alignmentValue={ attributes.captionAlign }
			setAlignmentValue={ ( value ) =>
				setAttributes( { captionAlign: value } )
			}
			deviceType={ attributes.deviceType as Device }
			// The control sets an attribute that this block does not have.
			setAttributes={ () => {} }
		/>
		<ResponsiveTypographyControl
			fontFamily={ attributes.captionFontFamily }
			onChangeFontFamily={ ( value ) =>
				setAttributes( { captionFontFamily: value } )
			}
			fontSize={ attributes.captionFontSize }
			onChangeFontSize={ ( value ) =>
				setAttributes( { captionFontSize: value } )
			}
			fontSizeUnits={ attributes.captionFontSizeUnits }
			onChangeFontSizeUnit={ ( value ) =>
				setAttributes( { captionFontSizeUnits: value } )
			}
			fontWeight={ attributes.captionFontWeight }
			onChangeFontWeight={ ( value ) =>
				setAttributes( { captionFontWeight: value } )
			}
			fontStyle={ attributes.captionFontStyle }
			onChangeFontStyle={ ( value ) =>
				setAttributes( { captionFontStyle: value } )
			}
			textTransform={ attributes.captionTextTransform }
			onChangeTextTransform={ ( value ) =>
				setAttributes( { captionTextTransform: value } )
			}
			textDecoration={ attributes.captionTextDecoration }
			onChangeTextDecoration={ ( value ) =>
				setAttributes( { captionTextDecoration: value } )
			}
			lineHeight={ attributes.captionLineHeight }
			onChangeLineHeight={ ( value ) =>
				setAttributes( { captionLineHeight: value } )
			}
			lineHeightUnits={ attributes.captionLineHeightUnits }
			onChangeLineHeightUnit={ ( value ) =>
				setAttributes( { captionLineHeightUnits: value } )
			}
			letterSpacing={ attributes.captionLetterSpacing }
			onChangeLetterSpacing={ ( value ) =>
				setAttributes( { captionLetterSpacing: value } )
			}
			letterSpacingUnits={ attributes.captionLetterSpacingUnits }
			onChangeLetterSpacingUnit={ ( value ) =>
				setAttributes( { captionLetterSpacingUnits: value } )
			}
			wordSpacing={ attributes.captionWordSpacing }
			onChangeWordSpacing={ ( value ) =>
				setAttributes( { captionWordSpacing: value } )
			}
			wordSpacingUnits={ attributes.captionWordSpacingUnits }
			onChangeWordSpacingUnit={ ( value ) =>
				setAttributes( { captionWordSpacingUnits: value } )
			}
			deviceType={ attributes.deviceType as Device }
		/>
	</PanelBody>
);

export default CaptionStylePanel;
