/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ColorControl from '@Components/color-control';
import Select2Control from '@Components/select2-control';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';
import type { DevicePanelProps } from '../../types';

/** How the details are laid out. */
const META_STYLES = [
	{ label: __( 'Text Lines', 'gslider-blocks' ), value: 'inline' },
	{ label: __( 'Table', 'gslider-blocks' ), value: 'table' },
];

/**
 * Style panel for the product details: type, value and label colours.
 *
 * @param props               Component properties.
 * @param props.attributes    Current block attributes.
 * @param props.setAttributes Block attribute setter callback.
 * @param props.deviceType    Active responsive viewport.
 * @param props.isOpen        Whether panel is expanded.
 * @param props.onToggle      Panel toggle callback.
 * @return Panel element.
 */
const MetaStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
}: DevicePanelProps ) => (
	<PanelBody
		title={ __( 'Product Details', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<Select2Control
			label={ __( 'Layout', 'gslider-blocks' ) }
			options={ META_STYLES }
			value={ attributes.productMetaStyle || 'inline' }
			onChange={ ( value ) =>
				setAttributes( { productMetaStyle: value } )
			}
		/>
		<ResponsiveTypographyControl
			fontFamily={ attributes.productMetaFontFamily }
			onChangeFontFamily={ ( value ) =>
				setAttributes( { productMetaFontFamily: value } )
			}
			fontSize={ attributes.productMetaFontSize }
			onChangeFontSize={ ( value ) =>
				setAttributes( { productMetaFontSize: value } )
			}
			fontSizeUnits={ attributes.productMetaFontSizeUnits }
			onChangeFontSizeUnit={ ( value ) =>
				setAttributes( { productMetaFontSizeUnits: value } )
			}
			fontWeight={ attributes.productMetaFontWeight }
			onChangeFontWeight={ ( value ) =>
				setAttributes( { productMetaFontWeight: value } )
			}
			fontStyle={ attributes.productMetaFontStyle }
			onChangeFontStyle={ ( value ) =>
				setAttributes( { productMetaFontStyle: value } )
			}
			textTransform={ attributes.productMetaTextTransform }
			onChangeTextTransform={ ( value ) =>
				setAttributes( { productMetaTextTransform: value } )
			}
			textDecoration={ attributes.productMetaTextDecoration }
			onChangeTextDecoration={ ( value ) =>
				setAttributes( { productMetaTextDecoration: value } )
			}
			lineHeight={ attributes.productMetaLineHeight }
			onChangeLineHeight={ ( value ) =>
				setAttributes( { productMetaLineHeight: value } )
			}
			lineHeightUnits={ attributes.productMetaLineHeightUnits }
			onChangeLineHeightUnit={ ( value ) =>
				setAttributes( { productMetaLineHeightUnits: value } )
			}
			letterSpacing={ attributes.productMetaLetterSpacing }
			onChangeLetterSpacing={ ( value ) =>
				setAttributes( { productMetaLetterSpacing: value } )
			}
			letterSpacingUnits={ attributes.productMetaLetterSpacingUnits }
			onChangeLetterSpacingUnit={ ( value ) =>
				setAttributes( { productMetaLetterSpacingUnits: value } )
			}
			wordSpacing={ attributes.productMetaWordSpacing }
			onChangeWordSpacing={ ( value ) =>
				setAttributes( { productMetaWordSpacing: value } )
			}
			wordSpacingUnits={ attributes.productMetaWordSpacingUnits }
			onChangeWordSpacingUnit={ ( value ) =>
				setAttributes( { productMetaWordSpacingUnits: value } )
			}
			deviceType={ deviceType }
		/>
		<ColorControl
			label={ __( 'Label Color', 'gslider-blocks' ) }
			color={ attributes.productMetaLabelColor }
			onChangeColor={ ( value ) =>
				setAttributes( { productMetaLabelColor: value } )
			}
			defaultColor=""
		/>
		<ColorControl
			label={ __( 'Value Color', 'gslider-blocks' ) }
			color={ attributes.productMetaColor }
			onChangeColor={ ( value ) =>
				setAttributes( { productMetaColor: value } )
			}
			defaultColor=""
		/>
	</PanelBody>
);

export default MetaStylePanel;
