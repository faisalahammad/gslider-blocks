/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { store as blockEditorStore } from '@wordpress/block-editor';
import ResponsiveAlignmentControl from '@Components/responsive-alignment-control';
import SelectControls from '@Components/select-controls';
import SwitcherControl from '@Components/switcher-control';
import imageSizeOptions from '@Carousel/inspector/imageSizeOptions';
import type { Device, PanelProps } from '../../types';

const ASPECT_RATIO_OPTIONS = [
	{ label: __( 'Original', 'gslider-blocks' ), value: '' },
	{ label: '1:1', value: '1/1' },
	{ label: '4:3', value: '4/3' },
	{ label: '3:2', value: '3/2' },
	{ label: '16:9', value: '16/9' },
	{ label: '3:4', value: '3/4' },
	{ label: '2:3', value: '2/3' },
	{ label: '9:16', value: '9/16' },
];

const IMAGE_FIT_OPTIONS = [
	{ label: __( 'Cover', 'gslider-blocks' ), value: 'cover' },
	{ label: __( 'Contain', 'gslider-blocks' ), value: 'contain' },
];

/**
 * General tab: which file of an image loads, the shape of the frame and how the
 * images fill it.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanel     Open panel key.
 * @param props.onTogglePanel Panel toggle callback.
 * @return The panel.
 */
const ImageSettingsPanel = ( {
	attributes,
	setAttributes,
	openPanel,
	onTogglePanel,
}: PanelProps ) => {
	const imageSizes = useSelect(
		( select ) => select( blockEditorStore ).getSettings().imageSizes,
		[]
	);

	return (
		<PanelBody
			title={ __( 'Image Settings', 'gslider-blocks' ) }
			opened={ openPanel === 'image-settings' }
			onToggle={ () => onTogglePanel( 'image-settings' ) }
		>
			<SelectControls
				label={ __( 'Image Size', 'gslider-blocks' ) }
				options={ imageSizeOptions( imageSizes ) }
				value={ attributes.imageSize }
				onChange={ ( value ) => setAttributes( { imageSize: value } ) }
			/>
			<ResponsiveAlignmentControl
				label={ __( 'Aspect Ratio', 'gslider-blocks' ) }
				options={ ASPECT_RATIO_OPTIONS }
				alignmentValue={ attributes.aspectRatio }
				setAlignmentValue={ ( value ) =>
					setAttributes( { aspectRatio: value } )
				}
				deviceType={ attributes.deviceType as Device }
				// The control sets an attribute that this block does not have.
				setAttributes={ () => {} }
				className="gslider-before-after-ratio"
			/>
			<p className="components-base-control__help">
				{ __(
					'Original has the ratio of the after image. On a tablet or a phone it means: as on the larger device. A wide or full-width frame is never higher than the screen allows.',
					'gslider-blocks'
				) }
			</p>
			<SwitcherControl
				label={ __( 'Image Fit', 'gslider-blocks' ) }
				options={ IMAGE_FIT_OPTIONS }
				value={
					attributes.imageFit === 'contain' ? 'contain' : 'cover'
				}
				onChange={ ( value ) => setAttributes( { imageFit: value } ) }
				help={ __(
					'Cover fills the frame and cuts what does not fit. Contain shows the whole picture, in the middle: the focus point is not used.',
					'gslider-blocks'
				) }
			/>
		</PanelBody>
	);
};

export default ImageSettingsPanel;
