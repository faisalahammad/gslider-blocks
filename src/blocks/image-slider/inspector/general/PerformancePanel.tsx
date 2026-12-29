import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { store as blockEditorStore } from '@wordpress/block-editor';
import ResponsiveToggleControl from '@Components/responsive-toggle-control';
import SelectControls from '@Components/select-controls';
import imageSizeOptions from '@Carousel/inspector/imageSizeOptions';
import type { PanelProps } from '../../types';
import { hasBackgroundVideo } from '../../videoFile';

/**
 * General tab: the panel for the image size, lazy loading and where a
 * background video loads.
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
	const {
		deviceType,
		images,
		imageSize,
		enableLazyLoad,
		enableBackgroundVideo,
		backgroundVideoSaveData,
	} = attributes;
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
			{ hasBackgroundVideo( images ) && (
				<>
					<ResponsiveToggleControl
						label={ __(
							'Play Background Video',
							'gslider-blocks'
						) }
						toggleValue={ enableBackgroundVideo }
						setToggleValue={ ( value ) =>
							setAttributes( { enableBackgroundVideo: value } )
						}
						deviceType={ deviceType }
						setAttributes={ setAttributes }
					/>
					<ToggleControl
						label={ __(
							'Do Not Play for Data Saver Visitors',
							'gslider-blocks'
						) }
						help={ __(
							'Visitors who asked their browser to save data see the image. Chrome, Edge and Opera report this setting. Firefox and Safari do not, so the video plays there.',
							'gslider-blocks'
						) }
						checked={ backgroundVideoSaveData }
						onChange={ ( value ) =>
							setAttributes( { backgroundVideoSaveData: value } )
						}
					/>
				</>
			) }
		</PanelBody>
	);
};

export default PerformancePanel;
