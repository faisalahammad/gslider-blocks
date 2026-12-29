/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import SelectControls from '@Components/select-controls';
import buildPresetUpdates from '@Carousel/inspector/buildPresetUpdates';
import presetName from '../../presetName';
import useApplyPreset from '../../useApplyPreset';
import type { PresetLayout } from '../../presets/baseStyles';
import type { BeforeAfterAttributes, InspectorProps } from '../../types';

interface LayoutControlsProps extends InspectorProps {
	/** The layouts of the chosen preset. */
	layouts?: PresetLayout[];
}

/**
 * The attributes a layout sets: its values, and the strings of its spacing boxes.
 *
 * @param layouts    The layouts of the preset.
 * @param value      Name of the chosen one.
 * @param attributes Block attributes.
 * @return Attributes to set in one change, null for a layout the preset has not.
 */
export const layoutUpdates = (
	layouts: PresetLayout[],
	value: string,
	attributes: BeforeAfterAttributes
) =>
	buildPresetUpdates(
		value,
		attributes,
		layouts
	) as Partial< BeforeAfterAttributes > | null;

/**
 * The layouts of the chosen preset, for a preset that has two or more.
 *
 * @param props               Component properties.
 * @param props.layouts       The layouts.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @return The control, or nothing.
 */
const LayoutControls = ( {
	layouts = [],
	attributes,
	setAttributes,
}: LayoutControlsProps ) => {
	const applyPreset = useApplyPreset( setAttributes );
	if ( layouts.length < 2 ) {
		return null;
	}

	const { layout } = presetName( attributes );
	const isKnown = layouts.some( ( { value } ) => value === layout );

	return (
		<SelectControls
			label={ __( 'Layout', 'gslider-blocks' ) }
			// Without the empty entry a select would show the first layout as chosen,
			// and the author could not choose it.
			options={ [
				...( isKnown
					? []
					: [
							{
								value: '',
								label: __(
									'Select a layout',
									'gslider-blocks'
								),
							},
					  ] ),
				...layouts.map( ( { value, label } ) => ( { value, label } ) ),
			] }
			value={ isKnown ? layout : '' }
			onChange={ ( value: string ) =>
				applyPreset( layoutUpdates( layouts, value, attributes ) )
			}
		/>
	);
};

export default LayoutControls;
