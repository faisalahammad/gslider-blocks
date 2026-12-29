/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import { useEffect, useRef } from '@wordpress/element';
import ColorControl from '@Components/color-control';
import ImageControl from '@Components/image-control';
import InputControl from '@Components/input-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import SelectControls from '@Components/select-controls';
import SwitcherControl from '@Components/switcher-control';
import isImageFile from '@Carousel/isImageFile';
import savedText from '@Carousel/savedText';
import { WATERMARK_PLACES } from '../../components/Watermark';
import { isFocusLost } from '../../focus';
import { storedText } from '../../typedText';
import useChangeImage from '../../useChangeImage';
import type { Device, PanelProps } from '../../types';

const POSITIONS = [
	{ label: __( 'Top Start', 'gslider-blocks' ), value: 'top-start' },
	{ label: __( 'Top Center', 'gslider-blocks' ), value: 'top-center' },
	{ label: __( 'Top End', 'gslider-blocks' ), value: 'top-end' },
	{ label: __( 'Center Start', 'gslider-blocks' ), value: 'center-start' },
	{ label: __( 'Center', 'gslider-blocks' ), value: 'center-center' },
	{ label: __( 'Center End', 'gslider-blocks' ), value: 'center-end' },
	{ label: __( 'Bottom Start', 'gslider-blocks' ), value: 'bottom-start' },
	{ label: __( 'Bottom Center', 'gslider-blocks' ), value: 'bottom-center' },
	{ label: __( 'Bottom End', 'gslider-blocks' ), value: 'bottom-end' },
];

/**
 * General tab: a text or an image over both pictures.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanel     Open panel key.
 * @param props.onTogglePanel Panel toggle callback.
 * @return The panel.
 */
const WatermarkPanel = ( {
	attributes,
	setAttributes,
	openPanel,
	onTogglePanel,
}: PanelProps ) => {
	const { watermarkType, watermarkImageUrl, watermarkPosition } = attributes;
	const deviceType = attributes.deviceType as Device;
	const isText = watermarkType === 'text';
	const isImage = watermarkType === 'image';
	const { showError } = useChangeImage( { attributes, setAttributes } );

	// The control tells the address first and the ID last. Both are written at
	// once, and only for an image: it lets the author pick any file.
	const chosenUrl = useRef< string | null >( null );
	const storeImage = ( id?: number | null ) => {
		const file = id ? window.wp.media?.attachment( id ) : undefined;
		if (
			id &&
			! isImageFile( {
				type: file?.get( 'type' ),
				mime: file?.get( 'mime' ),
			} )
		) {
			showError(
				__(
					'This file is not an image. Choose an image file.',
					'gslider-blocks'
				)
			);
			return;
		}
		setAttributes( {
			watermarkImageId: id || 0,
			watermarkImageUrl: chosenUrl.current ?? '',
		} );
	};

	// The control shows other buttons after a change, so the focus can be gone.
	const imageRef = useRef< HTMLDivElement >( null );
	const lastUrl = useRef( watermarkImageUrl );
	useEffect( () => {
		const group = imageRef.current;
		if (
			group &&
			lastUrl.current !== watermarkImageUrl &&
			isFocusLost( group )
		) {
			group
				.querySelector< HTMLElement >(
					'button:not(.gslider-image-delete)'
				)
				?.focus();
		}
		lastUrl.current = watermarkImageUrl;
	}, [ watermarkImageUrl ] );

	return (
		<PanelBody
			title={ __( 'Watermark', 'gslider-blocks' ) }
			opened={ openPanel === 'watermark' }
			onToggle={ () => onTogglePanel( 'watermark' ) }
		>
			<SwitcherControl
				label={ __( 'Type', 'gslider-blocks' ) }
				options={ [
					{ label: __( 'None', 'gslider-blocks' ), value: 'none' },
					{ label: __( 'Text', 'gslider-blocks' ), value: 'text' },
					{ label: __( 'Image', 'gslider-blocks' ), value: 'image' },
				] }
				value={ isText || isImage ? watermarkType : 'none' }
				onChange={ ( value: string ) =>
					setAttributes( { watermarkType: value } )
				}
				help={ __(
					'Shows over both pictures. It does not stop anybody from saving the files.',
					'gslider-blocks'
				) }
			/>
			{ isText && (
				<InputControl
					label={ __( 'Watermark Text', 'gslider-blocks' ) }
					value={ savedText( attributes.watermarkText ) }
					onChangeValue={ ( value?: string ) =>
						setAttributes( {
							watermarkText: storedText( value ?? '' ),
						} )
					}
				/>
			) }
			{ isImage && (
				<div ref={ imageRef }>
					<ImageControl
						label={ __( 'Watermark Image', 'gslider-blocks' ) }
						imageUrl={ savedText( watermarkImageUrl ) }
						setImageUrl={ ( url: string | null ) => {
							chosenUrl.current = url;
						} }
						// It is decoration, and has none.
						setImageAlt={ () => {} }
						imageID={ attributes.watermarkImageId }
						setImageID={ storeImage }
						isImageSize={ false }
					/>
				</div>
			) }
			{ ( isText || isImage ) && (
				<>
					<SelectControls
						label={ __( 'Position', 'gslider-blocks' ) }
						options={ POSITIONS }
						value={
							WATERMARK_PLACES.includes( watermarkPosition )
								? watermarkPosition
								: 'bottom-end'
						}
						onChange={ ( value ) =>
							setAttributes( { watermarkPosition: value } )
						}
					/>
					<ResponsiveRangeControl
						label={ __( 'Offset (px)', 'gslider-blocks' ) }
						rangeValue={ attributes.watermarkOffset }
						onChangeValue={ ( value ) =>
							setAttributes( { watermarkOffset: value } )
						}
						deviceType={ deviceType }
						isRangeUnit={ false }
						min={ 0 }
						max={ 100 }
						step={ 1 }
						resetFallbackValue=""
					/>
				</>
			) }
			{ isImage && (
				<ResponsiveRangeControl
					label={ __( 'Image Width (%)', 'gslider-blocks' ) }
					rangeValue={ attributes.watermarkImageWidth }
					onChangeValue={ ( value ) =>
						setAttributes( { watermarkImageWidth: value } )
					}
					deviceType={ deviceType }
					isRangeUnit={ false }
					min={ 5 }
					max={ 60 }
					step={ 1 }
					resetFallbackValue=""
				/>
			) }
			{ isText && (
				<ResponsiveRangeControl
					label={ __( 'Text Size (px)', 'gslider-blocks' ) }
					rangeValue={ attributes.watermarkTextSize }
					onChangeValue={ ( value ) =>
						setAttributes( { watermarkTextSize: value } )
					}
					deviceType={ deviceType }
					isRangeUnit={ false }
					min={ 10 }
					max={ 60 }
					step={ 1 }
					resetFallbackValue=""
				/>
			) }
			{ ( isText || isImage ) && (
				<ResponsiveRangeControl
					label={ __( 'Opacity (%)', 'gslider-blocks' ) }
					rangeValue={ attributes.watermarkOpacity }
					onChangeValue={ ( value ) =>
						setAttributes( { watermarkOpacity: value } )
					}
					deviceType={ deviceType }
					isRangeUnit={ false }
					min={ 10 }
					max={ 100 }
					step={ 1 }
					resetFallbackValue=""
				/>
			) }
			{ isText && (
				<ColorControl
					label={ __( 'Text Color', 'gslider-blocks' ) }
					color={ attributes.watermarkColor }
					onChangeColor={ ( value ) =>
						setAttributes( { watermarkColor: value ?? '' } )
					}
					defaultColor=""
				/>
			) }
		</PanelBody>
	);
};

export default WatermarkPanel;
