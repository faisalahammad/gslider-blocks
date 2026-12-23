/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { useRef } from '@wordpress/element';
import { PanelBody } from '@wordpress/components';
import PresetSelector from '@Components/preset-selector';
import useDerivedAttributes from '@Carousel/inspector/useDerivedAttributes';
import { DEFAULT_PRESET, PRODUCT_CAROUSEL_PRESETS } from '../preset';
import { COLOR_SCHEMES, currentColorScheme } from '../presets/colorSchemes';

/**
 * Preset picker of the Product Carousel, as in Post Carousel: thumbnails,
 * names and descriptions, the default marked. Every preset sets the same
 * keys, so choosing one after another leaves nothing of the first behind.
 *
 * @param {Object}   props               Component properties.
 * @param {Object}   props.attributes    Current block attributes.
 * @param {Function} props.setAttributes Block attribute setter callback.
 * @param {boolean}  props.isOpen        Whether panel is expanded.
 * @param {Function} props.onToggle      Panel toggle callback.
 * @return {Element} Preset panel element.
 */
const PresetPanel = ( { attributes, setAttributes, isOpen, onToggle } ) => {
	const pendingPreset = useRef( null );
	const setDerivedAttributes = useDerivedAttributes(
		attributes,
		setAttributes
	);

	/**
	 * PresetSelector reports the chosen preset first and its attribute
	 * overrides second. Hold the slug so both land in one change, which makes
	 * a preset a single undo step.
	 *
	 * @param {string} value Selected preset slug.
	 */
	const handlePresetChange = ( value ) => {
		pendingPreset.current = value;
	};

	/**
	 * Store what PresetSelector writes: the preset values as one edit, and
	 * its synced `*CssStyle` strings as derived values outside the history.
	 *
	 * @param {Object} updates Attribute updates emitted by PresetSelector.
	 */
	const applyPresetAttributes = ( updates ) => {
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
			<div className="gslider-product-carousel-color-schemes">
				<PresetSelector
					label={ __( 'Colour Scheme', 'gslider-blocks' ) }
					help={ __(
						'Sets the card, text, button, star and badge colours in one click, over any preset. Single colours can still be changed in the Style tab.',
						'gslider-blocks'
					) }
					presets={ COLOR_SCHEMES }
					value={ currentColorScheme( attributes ) }
					setAttributes={ setAttributes }
					currentAttributes={ attributes }
					columns={ 3 }
					defaultPresetValue="light"
				/>
			</div>
		</PanelBody>
	);
};

export default PresetPanel;
