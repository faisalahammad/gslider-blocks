/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import Select2Control from '@Components/select2-control';
import InputControls from '@Components/input-control';
import ColorControl from '@Components/color-control';
import type {
	BlockEditorSelectors,
	ImageSizeOption,
	NamedImageSize,
	PanelProps,
} from '../../types';

/** Image movement on hover and keyboard focus. */
const ZOOM_EFFECTS = [
	{ label: __( 'None', 'gslider-blocks' ), value: 'none' },
	{ label: __( 'Zoom In', 'gslider-blocks' ), value: 'zoom-in' },
	{ label: __( 'Zoom Out', 'gslider-blocks' ), value: 'zoom-out' },
	{ label: __( 'Fade', 'gslider-blocks' ), value: 'fade' },
];

/** Image color. */
const COLOR_MODES = [
	{ label: __( 'Normal', 'gslider-blocks' ), value: 'normal' },
	{ label: __( 'Grayscale', 'gslider-blocks' ), value: 'grayscale' },
	{
		label: __( 'Grayscale Until Hover', 'gslider-blocks' ),
		value: 'grayscale-hover',
	},
	{
		label: __( 'Color Until Hover', 'gslider-blocks' ),
		value: 'color-hover',
	},
	{ label: __( 'Tint', 'gslider-blocks' ), value: 'tint' },
];

/** What happens to the image on hover and keyboard focus. */
const HOVER_EFFECTS = [
	{ label: __( 'None', 'gslider-blocks' ), value: 'none' },
	{ label: __( 'Fade', 'gslider-blocks' ), value: 'fade' },
	{ label: __( 'Slide', 'gslider-blocks' ), value: 'slide' },
	{ label: __( 'Zoom', 'gslider-blocks' ), value: 'zoom' },
	{ label: __( 'Flip', 'gslider-blocks' ), value: 'flip' },
];

/**
 * Image size choices: WooCommerce's, then the sizes the editor offers, each
 * once. The server checks the choice against the registered sizes.
 *
 * @param sizes Editor image sizes, `{ slug, name }`.
 * @return Options.
 */
const sizeOptions = ( sizes?: NamedImageSize[] ) => {
	const options: ImageSizeOption[] = [
		{
			label: __( 'WooCommerce Thumbnail', 'gslider-blocks' ),
			value: 'woocommerce_thumbnail',
		},
		{
			label: __( 'WooCommerce Single', 'gslider-blocks' ),
			value: 'woocommerce_single',
		},
	];
	( Array.isArray( sizes ) ? sizes : [] ).forEach( ( { slug, name } ) => {
		if ( slug && ! options.some( ( option ) => option.value === slug ) ) {
			options.push( { label: name || slug, value: slug } );
		}
	} );
	return options;
};

/**
 * General panel for the product image: its size and the second image on hover.
 *
 * @param props               Component properties.
 * @param props.attributes    Current block attributes.
 * @param props.setAttributes Block attribute setter callback.
 * @param props.isOpen        Whether panel is expanded.
 * @param props.onToggle      Panel toggle callback.
 * @return Panel element.
 */
const ImagePanel = ( {
	attributes,
	setAttributes,
	isOpen,
	onToggle,
}: PanelProps ) => {
	const sizes = useSelect(
		( select ) =>
			(
				select( 'core/block-editor' ) as BlockEditorSelectors
			 ).getSettings().imageSizes,
		[]
	);
	return (
		<PanelBody
			title={ __( 'Product Image', 'gslider-blocks' ) }
			opened={ isOpen }
			onToggle={ onToggle }
		>
			<Select2Control
				label={ __( 'Image Size', 'gslider-blocks' ) }
				options={ sizeOptions( sizes ) }
				value={ attributes.productImageSize || 'woocommerce_thumbnail' }
				onChange={ ( value ) =>
					setAttributes( { productImageSize: value } )
				}
			/>
			<Select2Control
				label={ __( 'Hover Effect', 'gslider-blocks' ) }
				options={ ZOOM_EFFECTS }
				value={ attributes.imageHoverZoom || 'none' }
				onChange={ ( value ) =>
					setAttributes( { imageHoverZoom: value } )
				}
			/>
			<Select2Control
				label={ __( 'Color', 'gslider-blocks' ) }
				options={ COLOR_MODES }
				value={ attributes.imageColorMode || 'normal' }
				onChange={ ( value ) =>
					setAttributes( { imageColorMode: value } )
				}
			/>
			{ attributes.imageColorMode === 'tint' && (
				<ColorControl
					label={ __( 'Tint Color', 'gslider-blocks' ) }
					color={ attributes.imageTintColor }
					onChangeColor={ ( value ) =>
						setAttributes( { imageTintColor: value } )
					}
					defaultColor="rgba(0, 0, 0, 0.3)"
				/>
			) }
			<p className="components-base-control__help">
				{ __(
					'Effects run on hover and keyboard focus. Touch screens show the image in color; with reduced motion the image does not zoom. A tint fades out on hover.',
					'gslider-blocks'
				) }
			</p>
			<ToggleControl
				__nextHasNoMarginBottom
				label={ __( 'Open Images in a Lightbox', 'gslider-blocks' ) }
				help={ __(
					'The image opens the product image and its gallery, full size; the name still links to the product. The lightbox opens with the keyboard too.',
					'gslider-blocks'
				) }
				checked={ !! attributes.imageLightbox }
				onChange={ ( value ) =>
					setAttributes( { imageLightbox: value } )
				}
			/>
			<InputControls
				label={ __( 'Video Field', 'gslider-blocks' ) }
				value={ attributes.productVideoKey || '' }
				onChangeValue={ ( value ) =>
					setAttributes( { productVideoKey: value } )
				}
				helpText={ __(
					'Name of a product custom field that holds a YouTube or Vimeo link or a media library video (its ID or URL). A play button over the image loads the video only when pressed. Leave empty for no videos.',
					'gslider-blocks'
				) }
			/>
			<Select2Control
				label={ __( 'Second Image on Hover', 'gslider-blocks' ) }
				options={ HOVER_EFFECTS }
				value={ attributes.imageHoverEffect || 'none' }
				onChange={ ( value ) =>
					setAttributes( { imageHoverEffect: value } )
				}
			/>
			<p className="components-base-control__help">
				{ __(
					'Shows the first gallery image when the pointer is on the card or the keyboard reaches it. Products without a gallery and touch screens keep the main image; with reduced motion the images swap without moving.',
					'gslider-blocks'
				) }
			</p>
		</PanelBody>
	);
};

export default ImagePanel;
