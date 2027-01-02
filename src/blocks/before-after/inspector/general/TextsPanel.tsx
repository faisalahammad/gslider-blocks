import { PanelBody, ToggleControl } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import type { PanelProps } from '../../types';

/**
 * General tab: which texts of the cases show.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanel     Open panel key.
 * @param props.onTogglePanel Panel toggle callback.
 * @return The panel.
 */
const TextsPanel = ( {
	attributes,
	setAttributes,
	openPanel,
	onTogglePanel,
}: PanelProps ) => (
	<PanelBody
		title={ __( 'Texts', 'gslider-blocks' ) }
		opened={ openPanel === 'texts' }
		onToggle={ () => onTogglePanel( 'texts' ) }
	>
		<p>
			{ __(
				'For every case of this block. A text that is switched off stays saved.',
				'gslider-blocks'
			) }
		</p>
		<ToggleControl
			label={ __( 'Show Caption', 'gslider-blocks' ) }
			checked={ attributes.showCaption !== false }
			onChange={ ( value ) => setAttributes( { showCaption: value } ) }
		/>
		<ToggleControl
			label={ __( 'Show Credits', 'gslider-blocks' ) }
			checked={ attributes.showCredits !== false }
			onChange={ ( value ) => setAttributes( { showCredits: value } ) }
		/>
		<ToggleControl
			label={ __( 'Show Eyebrow', 'gslider-blocks' ) }
			checked={ attributes.showEyebrow !== false }
			onChange={ ( value ) => setAttributes( { showEyebrow: value } ) }
		/>
		<ToggleControl
			label={ __( 'Show Title', 'gslider-blocks' ) }
			checked={ attributes.showTitle !== false }
			onChange={ ( value ) => setAttributes( { showTitle: value } ) }
		/>
		<ToggleControl
			label={ __( 'Show Text', 'gslider-blocks' ) }
			checked={ attributes.showText !== false }
			onChange={ ( value ) => setAttributes( { showText: value } ) }
		/>
		<ToggleControl
			label={ __( 'Show Details', 'gslider-blocks' ) }
			checked={ attributes.showDetails !== false }
			onChange={ ( value ) => setAttributes( { showDetails: value } ) }
		/>
		<ToggleControl
			label={ __( 'Show Button', 'gslider-blocks' ) }
			checked={ attributes.showButton !== false }
			onChange={ ( value ) => setAttributes( { showButton: value } ) }
		/>
	</PanelBody>
);

export default TextsPanel;
