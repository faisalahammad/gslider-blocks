import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import type { PanelProps } from '../../types';

/**
 * General tab: how the two images are compared.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanel     Open panel key.
 * @param props.onTogglePanel Panel toggle callback.
 * @return The panel.
 */
const ComparisonPanel = ( {
	attributes,
	setAttributes,
	openPanel,
	onTogglePanel,
}: PanelProps ) => (
	<PanelBody
		title={ __( 'Comparison', 'gslider-blocks' ) }
		opened={ openPanel === 'comparison' }
		onToggle={ () => onTogglePanel( 'comparison' ) }
	>
		<ToggleControl
			label={ __( 'Swap Sides', 'gslider-blocks' ) }
			help={ __(
				'Puts the after image where the before image stands. The labels go with their images.',
				'gslider-blocks'
			) }
			checked={ attributes.swapSides === true }
			onChange={ ( value ) => setAttributes( { swapSides: value } ) }
		/>
	</PanelBody>
);

export default ComparisonPanel;
