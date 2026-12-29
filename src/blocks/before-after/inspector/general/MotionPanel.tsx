import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import type { PanelProps } from '../../types';

/**
 * General tab: how the divider moves by itself.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanel     Open panel key.
 * @param props.onTogglePanel Panel toggle callback.
 * @return The panel.
 */
const MotionPanel = ( {
	attributes,
	setAttributes,
	openPanel,
	onTogglePanel,
}: PanelProps ) => (
	<PanelBody
		title={ __( 'Motion', 'gslider-blocks' ) }
		opened={ openPanel === 'motion' }
		onToggle={ () => onTogglePanel( 'motion' ) }
	>
		<ToggleControl
			label={ __( 'Hint Movement', 'gslider-blocks' ) }
			help={ __(
				'On the page, the divider makes one short movement when the comparison first comes into view. Visitors who prefer reduced motion do not see it.',
				'gslider-blocks'
			) }
			checked={ attributes.hintOnView === true }
			onChange={ ( value ) => setAttributes( { hintOnView: value } ) }
		/>
	</PanelBody>
);

export default MotionPanel;
