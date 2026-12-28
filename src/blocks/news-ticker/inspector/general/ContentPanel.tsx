/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import InputControls from '@Components/input-control';
import type { PanelProps } from '../../types';

/**
 * General tab: the label text, and whether the label and the date show.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanel     Open panel key.
 * @param props.onTogglePanel Panel toggle callback.
 * @return The panel.
 */
const ContentPanel = ( {
	attributes,
	setAttributes,
	openPanel,
	onTogglePanel,
}: Omit< PanelProps, 'deviceType' > ) => {
	const { showLabel, labelText, showDate } = attributes;

	return (
		<PanelBody
			title={ __( 'Content', 'gslider-blocks' ) }
			opened={ openPanel === 'content' }
			onToggle={ () => onTogglePanel( 'content' ) }
		>
			<ToggleControl
				label={ __( 'Show Label', 'gslider-blocks' ) }
				checked={ showLabel !== false }
				onChange={ ( value ) => setAttributes( { showLabel: value } ) }
			/>
			{ showLabel !== false && (
				<InputControls
					label={ __( 'Label Text', 'gslider-blocks' ) }
					value={ labelText }
					onChangeValue={ ( value ) =>
						setAttributes( { labelText: value } )
					}
					helpText={ __(
						'Empty shows "Breaking News". The label also names the ticker for screen readers.',
						'gslider-blocks'
					) }
				/>
			) }
			<ToggleControl
				label={ __( 'Show Date', 'gslider-blocks' ) }
				checked={ showDate !== false }
				onChange={ ( value ) => setAttributes( { showDate: value } ) }
			/>
		</PanelBody>
	);
};

export default ContentPanel;
