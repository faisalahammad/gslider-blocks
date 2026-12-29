/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import PresetSelector from '@Components/preset-selector';
import useDerivedAttributes from '@Carousel/inspector/useDerivedAttributes';
import { BEFORE_AFTER_PRESETS, DEFAULT_PRESET } from '../../preset';
import presetName from '../../presetName';
import useApplyPreset from '../../useApplyPreset';
import type { BeforeAfterAttributes, PanelProps } from '../../types';
import LayoutControls from './LayoutControls';

/**
 * General tab: the presets, and the layouts of the chosen one.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanel     Name of the open panel.
 * @param props.onTogglePanel Opens or closes a panel.
 * @return The panel.
 */
const PresetPanel = ( {
	attributes,
	setAttributes,
	openPanel,
	onTogglePanel,
}: PanelProps ) => {
	const setDerivedAttributes = useDerivedAttributes(
		attributes,
		setAttributes
	);
	const applyPreset = useApplyPreset( setAttributes );
	const { preset } = presetName( attributes );

	/**
	 * Store what the picker writes. A choice holds the name of the preset, and is one
	 * change, which one Undo takes back. Else it is a string made from a spacing box,
	 * which is no change of the author.
	 *
	 * @param updates Attributes to set.
	 */
	const store = ( updates: Partial< BeforeAfterAttributes > ) =>
		'presetStyle' in updates
			? applyPreset( updates )
			: setDerivedAttributes( updates );

	return (
		<PanelBody
			title={ __( 'Presets', 'gslider-blocks' ) }
			opened={ openPanel === 'presets' }
			onToggle={ () => onTogglePanel( 'presets' ) }
		>
			<PresetSelector
				label={ __( 'Preset', 'gslider-blocks' ) }
				help={ __(
					'A preset replaces the layout and style settings. Images, texts, links and the watermark are kept.',
					'gslider-blocks'
				) }
				presets={ BEFORE_AFTER_PRESETS }
				value={ preset }
				// The name comes with the values.
				onChange={ undefined }
				setAttributes={ store }
				currentAttributes={ attributes }
				columns={ 2 }
				defaultPresetValue={ DEFAULT_PRESET }
			/>
			<LayoutControls
				layouts={
					BEFORE_AFTER_PRESETS.find(
						( { value } ) => value === preset
					)?.layouts
				}
				attributes={ attributes }
				setAttributes={ setAttributes }
			/>
		</PanelBody>
	);
};

export default PresetPanel;
