/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ColorControl from '@Components/color-control';
import InputControls from '@Components/input-control';
import Select2Control from '@Components/select2-control';
import { META_FIELDS } from '../components/metaFields';
import ResponsiveTypographyControl from '@Components/responsive-typography-control';

/** How the details are laid out. */
const META_STYLES = [
	{ label: __( 'Text Lines', 'gslider-blocks' ), value: 'inline' },
	{ label: __( 'Table', 'gslider-blocks' ), value: 'table' },
];

/**
 * General panel for the product details: the label of each line. The lines
 * are turned on per device in Show / Hide Elements.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Current block attributes.
 * @param {Function} props.setAttributes Block attribute setter callback.
 * @param {boolean}  props.isOpen        Whether panel is expanded.
 * @param {Function} props.onToggle      Panel toggle callback.
 * @return {Element} Panel element.
 */
export const MetaPanel = ( {
	attributes,
	setAttributes,
	isOpen,
	onToggle,
} ) => (
	<PanelBody
		title={ __( 'Product Details', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<p className="components-base-control__help">
			{ __(
				'Turn SKU, brand, weight and dimensions on in Show / Hide Elements. Weight and dimensions use the store’s units; a product without a value shows no line.',
				'gslider-blocks'
			) }
		</p>
		{ META_FIELDS.map( ( { key, label } ) => (
			<InputControls
				key={ key }
				label={ label }
				value={ attributes[ `${ key }Label` ] || '' }
				onChangeValue={ ( value ) =>
					setAttributes( { [ `${ key }Label` ]: value } )
				}
				helpText={ __(
					'Label; leave empty to keep this one.',
					'gslider-blocks'
				) }
			/>
		) ) }
		<InputControls
			label={ __( 'Custom Field Key', 'gslider-blocks' ) }
			value={ attributes.customFieldKey || '' }
			onChangeValue={ ( value ) =>
				setAttributes( { customFieldKey: value } )
			}
			helpText={ __(
				'The name of a public custom field, such as "material". Fields that start with "_" are private and never show.',
				'gslider-blocks'
			) }
		/>
		<InputControls
			label={ __( 'Custom Field Label', 'gslider-blocks' ) }
			value={ attributes.customFieldLabel || '' }
			onChangeValue={ ( value ) =>
				setAttributes( { customFieldLabel: value } )
			}
			helpText={ __(
				'Optional, such as "Material:".',
				'gslider-blocks'
			) }
		/>
	</PanelBody>
);

/**
 * Style panel for the product details: type, value and label colours.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Current block attributes.
 * @param {Function} props.setAttributes Block attribute setter callback.
 * @param {string}   props.deviceType    Active responsive viewport.
 * @param {boolean}  props.isOpen        Whether panel is expanded.
 * @param {Function} props.onToggle      Panel toggle callback.
 * @return {Element} Panel element.
 */
export const MetaStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
} ) => (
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
