/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ColorControl from '@Components/color-control';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';
import type { DevicePanelProps } from '../../types';

/**
 * Style panel for the description text and the "Read more" link.
 *
 * @param props               Component properties.
 * @param props.attributes    Current block attributes.
 * @param props.setAttributes Block attribute setter callback.
 * @param props.deviceType    Active responsive viewport.
 * @param props.isOpen        Whether panel is expanded.
 * @param props.onToggle      Panel toggle callback.
 * @return Panel element.
 */
const DescriptionStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
}: DevicePanelProps ) => (
	<PanelBody
		title={ __( 'Description', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<ResponsiveTypographyControl
			fontFamily={ attributes.productDescriptionFontFamily }
			onChangeFontFamily={ ( value ) =>
				setAttributes( { productDescriptionFontFamily: value } )
			}
			fontSize={ attributes.productDescriptionFontSize }
			onChangeFontSize={ ( value ) =>
				setAttributes( { productDescriptionFontSize: value } )
			}
			fontSizeUnits={ attributes.productDescriptionFontSizeUnits }
			onChangeFontSizeUnit={ ( value ) =>
				setAttributes( { productDescriptionFontSizeUnits: value } )
			}
			fontWeight={ attributes.productDescriptionFontWeight }
			onChangeFontWeight={ ( value ) =>
				setAttributes( { productDescriptionFontWeight: value } )
			}
			fontStyle={ attributes.productDescriptionFontStyle }
			onChangeFontStyle={ ( value ) =>
				setAttributes( { productDescriptionFontStyle: value } )
			}
			textTransform={ attributes.productDescriptionTextTransform }
			onChangeTextTransform={ ( value ) =>
				setAttributes( { productDescriptionTextTransform: value } )
			}
			textDecoration={ attributes.productDescriptionTextDecoration }
			onChangeTextDecoration={ ( value ) =>
				setAttributes( { productDescriptionTextDecoration: value } )
			}
			lineHeight={ attributes.productDescriptionLineHeight }
			onChangeLineHeight={ ( value ) =>
				setAttributes( { productDescriptionLineHeight: value } )
			}
			lineHeightUnits={ attributes.productDescriptionLineHeightUnits }
			onChangeLineHeightUnit={ ( value ) =>
				setAttributes( { productDescriptionLineHeightUnits: value } )
			}
			letterSpacing={ attributes.productDescriptionLetterSpacing }
			onChangeLetterSpacing={ ( value ) =>
				setAttributes( { productDescriptionLetterSpacing: value } )
			}
			letterSpacingUnits={
				attributes.productDescriptionLetterSpacingUnits
			}
			onChangeLetterSpacingUnit={ ( value ) =>
				setAttributes( { productDescriptionLetterSpacingUnits: value } )
			}
			wordSpacing={ attributes.productDescriptionWordSpacing }
			onChangeWordSpacing={ ( value ) =>
				setAttributes( { productDescriptionWordSpacing: value } )
			}
			wordSpacingUnits={ attributes.productDescriptionWordSpacingUnits }
			onChangeWordSpacingUnit={ ( value ) =>
				setAttributes( { productDescriptionWordSpacingUnits: value } )
			}
			deviceType={ deviceType }
		/>
		<ColorControl
			label={ __( 'Text Color', 'gslider-blocks' ) }
			color={ attributes.productDescriptionColor }
			onChangeColor={ ( value ) =>
				setAttributes( { productDescriptionColor: value } )
			}
			defaultColor=""
		/>
	</PanelBody>
);

export default DescriptionStylePanel;
