import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { store as blockEditorStore } from '@wordpress/block-editor';
import SelectControls from '@Components/select-controls';
import type { PanelProps } from '../../types';
import imageSizeOptions from './imageSizeOptions';

/**
 * General tab: the panel for the image size and lazy loading.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanels    The open panel of each tab.
 * @param props.togglePanel   Opens or closes a panel.
 * @return The panel.
 */
const PerformancePanel = ( {
	attributes,
	setAttributes,
	openPanels,
	togglePanel,
}: PanelProps ) => {
	const { imageSize, enableLazyLoad } = attributes;
	const imageSizes = useSelect(
		( select ) => select( blockEditorStore ).getSettings().imageSizes,
		[]
	);

	return (
		<PanelBody
			title={ __( 'Performance Settings', 'gslider-blocks' ) }
			opened={ openPanels.general === 'performance-settings' }
			onToggle={ () => togglePanel( 'general', 'performance-settings' ) }
			initialOpen={ false }
		>
			<SelectControls
				label={ __( 'Image Size', 'gslider-blocks' ) }
				options={ imageSizeOptions( imageSizes ) }
				value={ imageSize }
				onChange={ ( value ) => setAttributes( { imageSize: value } ) }
			/>
			<ToggleControl
				label={ __( 'Enable Lazy Loading', 'gslider-blocks' ) }
				help={ __(
					'Delay loading of images until they are in the viewport.',
					'gslider-blocks'
				) }
				checked={ enableLazyLoad }
				onChange={ ( value ) =>
					setAttributes( { enableLazyLoad: value } )
				}
			/>
		</PanelBody>
	);
};

export default PerformancePanel;
