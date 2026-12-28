/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { useRef } from '@wordpress/element';
import { PanelBody } from '@wordpress/components';
import PresetSelector from '@Components/preset-selector';
import useDerivedAttributes from '@Carousel/inspector/useDerivedAttributes';
import { DEFAULT_PRESET, PRODUCT_CAROUSEL_PRESETS } from '../../preset';
import type { PanelProps, ProductCarouselAttributes } from '../../types';

/**
 * Preset picker of the Product Carousel, as in Post Carousel: thumbnails,
 * names and descriptions, the default marked. Every preset sets the same
 * keys, so choosing one after another leaves nothing of the first behind.
 *
 * @param props               Component properties.
 * @param props.attributes    Current block attributes.
 * @param props.setAttributes Block attribute setter callback.
 * @param props.isOpen        Whether panel is expanded.
 * @param props.onToggle      Panel toggle callback.
 * @return Preset panel element.
 */
const PresetPanel = ( {
	attributes,
	setAttributes,
	isOpen,
	onToggle,
}: PanelProps ) => {
	const pendingPreset = useRef< string | null >( null );
	const setDerivedAttributes = useDerivedAttributes(
		attributes,
		setAttributes
	);

	/**
	 * PresetSelector reports the chosen preset first and its attribute
	 * overrides second. Hold the slug so both land in one change, which makes
	 * a preset a single undo step.
	 *
	 * @param value Selected preset slug.
	 */
	const handlePresetChange = ( value: string ) => {
		pendingPreset.current = value;
	};

	/**
	 * Store what PresetSelector writes: the preset values as one edit, and
	 * its synced `*CssStyle` strings as derived values outside the history.
	 *
	 * @param updates Attribute updates emitted by PresetSelector.
	 */
	const applyPresetAttributes = (
		updates: Partial< ProductCarouselAttributes >
	) => {
		const keys = Object.keys( updates );
		if ( keys.every( ( key ) => key.endsWith( 'CssStyle' ) ) ) {
			setDerivedAttributes( updates );
			return;
		}
		const preset = pendingPreset.current;
		pendingPreset.current = null;
		setAttributes( preset ? { ...updates, presetStyle: preset } : updates );
	};

	return (
		<PanelBody
			title={ __( 'Presets', 'gslider-blocks' ) }
			opened={ isOpen }
			onToggle={ onToggle }
		>
			<div className="gslider-product-carousel-preset-picker">
				<PresetSelector
					label={ __( 'Card Preset', 'gslider-blocks' ) }
					presets={ PRODUCT_CAROUSEL_PRESETS }
					value={ attributes.presetStyle || DEFAULT_PRESET }
					onChange={ handlePresetChange }
					setAttributes={ applyPresetAttributes }
					currentAttributes={ attributes }
					columns={ 2 }
					defaultPresetValue={ DEFAULT_PRESET }
				/>
			</div>
		</PanelBody>
	);
};

export default PresetPanel;
