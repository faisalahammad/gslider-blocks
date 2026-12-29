/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { BlockControls } from '@wordpress/block-editor';
import { ToolbarDropdownMenu } from '@wordpress/components';
import buildPresetUpdates from '@Carousel/inspector/buildPresetUpdates';
import { BEFORE_AFTER_PRESETS } from '../preset';
import presetName from '../presetName';
import useApplyPreset from '../useApplyPreset';
import type { BeforeAfterAttributes, InspectorProps } from '../types';

/**
 * Block toolbar: the presets of the panel as a menu. A choice sets the first layout
 * of the preset, in one change.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @return The menu.
 */
const PresetToolbar = ( { attributes, setAttributes }: InspectorProps ) => {
	const applyPreset = useApplyPreset( setAttributes );
	const { preset } = presetName( attributes );

	return (
		<BlockControls group="other">
			<ToolbarDropdownMenu
				icon="layout"
				label={ __( 'Preset', 'gslider-blocks' ) }
				controls={ BEFORE_AFTER_PRESETS.map( ( { value, label } ) => ( {
					title: label,
					isActive: value === preset,
					onClick: () =>
						applyPreset(
							buildPresetUpdates(
								value,
								attributes,
								BEFORE_AFTER_PRESETS
							) as Partial< BeforeAfterAttributes > | null
						),
				} ) ) }
			/>
		</BlockControls>
	);
};

export default PresetToolbar;
