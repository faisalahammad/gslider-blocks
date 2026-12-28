/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import InputControls from '@Components/input-control';
import { META_FIELDS } from '../../components/metaFields';
import type { PanelProps } from '../../types';

/**
 * General panel for the product details: the label of each line. The lines
 * are turned on per device in Show / Hide Elements.
 *
 * @param props               Component properties.
 * @param props.attributes    Current block attributes.
 * @param props.setAttributes Block attribute setter callback.
 * @param props.isOpen        Whether panel is expanded.
 * @param props.onToggle      Panel toggle callback.
 * @return Panel element.
 */
const MetaPanel = ( {
	attributes,
	setAttributes,
	isOpen,
	onToggle,
}: PanelProps ) => (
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

export default MetaPanel;
