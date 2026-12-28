/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { useRef } from '@wordpress/element';
import { PanelBody } from '@wordpress/components';
import PresetSelector from '@Components/preset-selector';
import SelectControls from '@Components/select-controls';
import useDerivedAttributes from '@Carousel/inspector/useDerivedAttributes';
import { DEFAULT_PRESET, IMAGE_SLIDER_PRESETS } from '../../preset';
import type { ImageSliderAttributes, PanelProps } from '../../types';

/**
 * General tab: the presets, with a thumbnail, a name and a description.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanels    The open panel of each tab.
 * @param props.togglePanel   Opens or closes a panel.
 * @return The panel.
 */
const PresetPanel = ( {
	attributes,
	setAttributes,
	openPanels,
	togglePanel,
}: PanelProps ) => {
	const pendingPreset = useRef< string | null >( null );
	const setDerivedAttributes = useDerivedAttributes(
		attributes,
		setAttributes
	);

	/**
	 * Store what the picker writes. It gives the slug first and the values
	 * second, and both land in one change, which one Undo takes back. The
	 * strings it makes from the spacing boxes are no change of the author.
	 *
	 * @param updates Attributes to set.
	 */
	const applyPresetAttributes = (
		updates: Partial< ImageSliderAttributes >
	) => {
		const presetStyle = pendingPreset.current;
		pendingPreset.current = null;
		if ( presetStyle ) {
			setAttributes( { ...updates, presetStyle } );
		} else {
			setDerivedAttributes( updates );
		}
	};

	const layouts = IMAGE_SLIDER_PRESETS.find(
		( { value } ) => value === attributes.presetStyle
	)?.layouts;

	return (
		<PanelBody
			title={ __( 'Presets', 'gslider-blocks' ) }
			opened={ openPanels.general === 'presets' }
			onToggle={ () => togglePanel( 'general', 'presets' ) }
		>
			{ /* An older slider without a preset has none marked, and nothing is
			     written to it. A new one gets Standard with its first images. */ }
			<PresetSelector
				label={ __( 'Slider Preset', 'gslider-blocks' ) }
				help={ __(
					'A preset replaces the layout and style settings it covers. Images, links and captions are kept.',
					'gslider-blocks'
				) }
				presets={ IMAGE_SLIDER_PRESETS }
				value={
					attributes.presetStyle ||
					( attributes.images.length ? '' : DEFAULT_PRESET )
				}
				onChange={ ( value: string ) => {
					pendingPreset.current = value;
				} }
				setAttributes={ applyPresetAttributes }
				currentAttributes={ attributes }
				columns={ 2 }
				defaultPresetValue={ DEFAULT_PRESET }
			/>

			{ /* The picker writes the strings of the spacing boxes after it. */ }
			{ layouts && (
				<SelectControls
					label={ __( 'Layout', 'gslider-blocks' ) }
					options={ layouts }
					value={ attributes.presetLayout }
					onChange={ ( value: string ) => {
						const layout = layouts.find(
							( item ) => item.value === value
						);
						if ( layout ) {
							setAttributes( layout.styles );
						}
					} }
				/>
			) }
		</PanelBody>
	);
};

export default PresetPanel;
