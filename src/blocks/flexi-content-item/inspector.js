/* eslint-disable no-unused-vars, jsdoc/require-param, jsdoc/check-line-alignment, jsdoc/check-alignment, react-hooks/exhaustive-deps, import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { useEffect, memo } from '@wordpress/element';
import {
	PanelBody,
	BaseControl,
	Button,
	ToggleControl,
	RangeControl,
} from '@wordpress/components';
import { MediaUpload, MediaUploadCheck } from '@wordpress/block-editor';
import InspectorControl from '@Components/inspector-controls';
import BackgroundControl from '@Components/background-control';
import ImageControl from '@Components/image-control';
import SwitcherControl from '@Components/switcher-control';
import { YES_NO_SWITCHER } from '@Constants';
import { useDeviceType } from '@Utils/displayType';
import './editor.scss';

const Inspector = ( { attributes, setAttributes } ) => {
	const {
		blockId,
		deviceType,
		blockStyle,

		/** Start slider Item Background */
		sliderItemNormalBackgroundType,
		sliderItemNormalClassicColor,
		sliderItemNormalGradientColor,
		sliderItemNormalCustomGradientSwitcher,
		sliderItemNormalCustomGradientInputValue,
		sliderItemNormalBackgroundImageUrl,
		sliderItemNormalBackgroundImagePosition,
		sliderItemNormalBackgroundImageAttachment,
		sliderItemNormalBackgroundImageRepeat,
		sliderItemNormalBackgroundImageSize,

		sliderItemHoverBackgroundType,
		sliderItemHoverClassicColor,
		sliderItemHoverGradientColor,
		sliderItemHoverCustomGradientSwitcher,
		sliderItemHoverCustomGradientInputValue,
		sliderItemHoverBackgroundImageUrl,
		sliderItemHoverBackgroundImagePosition,
		sliderItemHoverBackgroundImageAttachment,
		sliderItemHoverBackgroundImageRepeat,
		sliderItemHoverBackgroundImageSize,
		/** End slider Item Background */
		sliderItemOverlaySwitcher,
		sliderItemOverlayType,
		sliderItemOverlayClassicColor,
		sliderItemOverlayGradientColor,
		sliderItemOverlayCustomGradientSwitcher,
		sliderItemOverlayCustomGradientInputValue,
		sliderItemOverlayOpacity,

		/** Start slider Item Background Video */
		backgroundVideoUrl,
		backgroundVideoId,
		backgroundVideoPoster,
		backgroundVideoLoop,
		backgroundVideoMuted,
		/** End slider Item Background Video */
	} = attributes;

	/** Get Current Device Type */
	const currentDeviceType = useDeviceType();

	/** Set Device Type */
	useEffect( () => {
		setAttributes( { deviceType: currentDeviceType } );
	}, [ currentDeviceType ] );

	/**
	 * Inspector General Controls
	 */
	const generalControls = (
		<>
			<PanelBody title={ __( 'General', 'gslider-blocks' ) } initialOpen>
				<p>
					{ __(
						'No settings available. Move to Style Tab',
						'gslider-blocks'
					) }
				</p>
			</PanelBody>
		</>
	);

	/**
	 * Inspector Style Controls
	 */
	const styleControls = (
		<>
			<PanelBody title={ __( 'Background', 'gslider-blocks' ) }>
				<BackgroundControl
					label={ __( 'Background', 'gslider-blocks' ) }
					deviceType={ deviceType }
					normalBackgroundType={ sliderItemNormalBackgroundType }
					setNormalBackgroundType={ ( value ) =>
						setAttributes( {
							sliderItemNormalBackgroundType: value,
						} )
					}
					normalClassicColor={ sliderItemNormalClassicColor }
					setNormalClassicColor={ ( value ) =>
						setAttributes( { sliderItemNormalClassicColor: value } )
					}
					normalGradientColor={ sliderItemNormalGradientColor }
					setNormalGradientColor={ ( value ) =>
						setAttributes( {
							sliderItemNormalGradientColor: value,
						} )
					}
					normalCustomGradientSwitcher={
						sliderItemNormalCustomGradientSwitcher
					}
					setNormalCustomGradientSwitcher={ ( value ) =>
						setAttributes( {
							sliderItemNormalCustomGradientSwitcher: value,
						} )
					}
					normalCustomGradientInputValue={
						sliderItemNormalCustomGradientInputValue
					}
					setNormalCustomGradientInputValue={ ( value ) =>
						setAttributes( {
							sliderItemNormalCustomGradientInputValue: value,
						} )
					}
					normalBackgroundImageUrl={
						sliderItemNormalBackgroundImageUrl
					}
					setNormalBackgroundImageUrl={ ( value ) =>
						setAttributes( {
							sliderItemNormalBackgroundImageUrl: value,
						} )
					}
					setNormalBackgroundImageAlt={ () => {} }
					setNormalBackgroundImageID={ () => {} }
					normalBackgroundImagePosition={
						sliderItemNormalBackgroundImagePosition
					}
					setNormalBackgroundImagePosition={ ( value ) =>
						setAttributes( {
							sliderItemNormalBackgroundImagePosition: value,
						} )
					}
					normalBackgroundImageAttachment={
						sliderItemNormalBackgroundImageAttachment
					}
					setNormalBackgroundImageAttachment={ ( value ) =>
						setAttributes( {
							sliderItemNormalBackgroundImageAttachment: value,
						} )
					}
					normalBackgroundImageRepeat={
						sliderItemNormalBackgroundImageRepeat
					}
					setNormalBackgroundImageRepeat={ ( value ) =>
						setAttributes( {
							sliderItemNormalBackgroundImageRepeat: value,
						} )
					}
					normalBackgroundImageSize={
						sliderItemNormalBackgroundImageSize
					}
					setNormalBackgroundImageSize={ ( value ) =>
						setAttributes( {
							sliderItemNormalBackgroundImageSize: value,
						} )
					}
					hoverBackgroundType={ sliderItemHoverBackgroundType }
					setHoverBackgroundType={ ( value ) =>
						setAttributes( {
							sliderItemHoverBackgroundType: value,
						} )
					}
					hoverClassicColor={ sliderItemHoverClassicColor }
					setHoverClassicColor={ ( value ) =>
						setAttributes( { sliderItemHoverClassicColor: value } )
					}
					hoverGradientColor={ sliderItemHoverGradientColor }
					setHoverGradientColor={ ( value ) =>
						setAttributes( { sliderItemHoverGradientColor: value } )
					}
					hoverCustomGradientSwitcher={
						sliderItemHoverCustomGradientSwitcher
					}
					setHoverCustomGradientSwitcher={ ( value ) =>
						setAttributes( {
							sliderItemHoverCustomGradientSwitcher: value,
						} )
					}
					hoverCustomGradientInputValue={
						sliderItemHoverCustomGradientInputValue
					}
					setHoverCustomGradientInputValue={ ( value ) =>
						setAttributes( {
							sliderItemHoverCustomGradientInputValue: value,
						} )
					}
					hoverBackgroundImageUrl={
						sliderItemHoverBackgroundImageUrl
					}
					setHoverBackgroundImageUrl={ ( value ) =>
						setAttributes( {
							sliderItemHoverBackgroundImageUrl: value,
						} )
					}
					setHoverBackgroundImageAlt={ () => {} }
					setHoverBackgroundImageID={ () => {} }
					hoverBackgroundImagePosition={
						sliderItemHoverBackgroundImagePosition
					}
					setHoverBackgroundImagePosition={ ( value ) =>
						setAttributes( {
							sliderItemHoverBackgroundImagePosition: value,
						} )
					}
					hoverBackgroundImageAttachment={
						sliderItemHoverBackgroundImageAttachment
					}
					setHoverBackgroundImageAttachment={ ( value ) =>
						setAttributes( {
							sliderItemHoverBackgroundImageAttachment: value,
						} )
					}
					hoverBackgroundImageRepeat={
						sliderItemHoverBackgroundImageRepeat
					}
					setHoverBackgroundImageRepeat={ ( value ) =>
						setAttributes( {
							sliderItemHoverBackgroundImageRepeat: value,
						} )
					}
					hoverBackgroundImageSize={
						sliderItemHoverBackgroundImageSize
					}
					setHoverBackgroundImageSize={ ( value ) =>
						setAttributes( {
							sliderItemHoverBackgroundImageSize: value,
						} )
					}
					setAttributes={ setAttributes }
				/>
				<ToggleControl
					label={ __( 'Enable Overlay', 'gslider-blocks' ) }
					checked={ sliderItemOverlaySwitcher }
					onChange={ ( value ) =>
						setAttributes( { sliderItemOverlaySwitcher: value } )
					}
				/>
				{ sliderItemOverlaySwitcher && (
					<>
						<BackgroundControl
							deviceType={ deviceType }
							normalBackgroundType={ sliderItemOverlayType }
							setNormalBackgroundType={ ( value ) =>
								setAttributes( {
									sliderItemOverlayType: value,
								} )
							}
							normalClassicColor={ sliderItemOverlayClassicColor }
							setNormalClassicColor={ ( value ) =>
								setAttributes( {
									sliderItemOverlayClassicColor: value,
								} )
							}
							normalGradientColor={
								sliderItemOverlayGradientColor
							}
							setNormalGradientColor={ ( value ) =>
								setAttributes( {
									sliderItemOverlayGradientColor: value,
								} )
							}
							normalCustomGradientSwitcher={
								sliderItemOverlayCustomGradientSwitcher
							}
							setNormalCustomGradientSwitcher={ ( value ) =>
								setAttributes( {
									sliderItemOverlayCustomGradientSwitcher:
										value,
								} )
							}
							normalCustomGradientInputValue={
								sliderItemOverlayCustomGradientInputValue
							}
							setNormalCustomGradientInputValue={ ( value ) =>
								setAttributes( {
									sliderItemOverlayCustomGradientInputValue:
										value,
								} )
							}
							setAttributes={ setAttributes }
							isBackgroundImage={ false }
							isHover={ false }
						/>
						<RangeControl
							label={ __( 'Opacity', 'gslider-blocks' ) }
							value={ sliderItemOverlayOpacity }
							onChange={ ( value ) =>
								setAttributes( {
									sliderItemOverlayOpacity: value,
								} )
							}
							min={ 0 }
							max={ 1 }
							step={ 0.1 }
						/>
					</>
				) }
			</PanelBody>
			<PanelBody
				title={ __( 'Background Video', 'gslider-blocks' ) }
				initialOpen={ false }
			>
				<BaseControl>
					<BaseControl.VisualLabel>
						{ __( 'Video (MP4 or WebM)', 'gslider-blocks' ) }
					</BaseControl.VisualLabel>
					<MediaUploadCheck>
						<MediaUpload
							allowedTypes={ [ 'video/mp4', 'video/webm' ] }
							value={ backgroundVideoId }
							onSelect={ ( media ) =>
								setAttributes( {
									backgroundVideoUrl: media.url,
									backgroundVideoId: media.id,
									backgroundVideoType: media.mime || '',
									// The old poster belongs to the old video
									backgroundVideoPoster:
										media.id === backgroundVideoId
											? backgroundVideoPoster
											: '',
								} )
							}
							render={ ( { open } ) => (
								<Button variant="secondary" onClick={ open }>
									{ backgroundVideoUrl
										? __(
												'Replace Video',
												'gslider-blocks'
										  )
										: __(
												'Select Video',
												'gslider-blocks'
										  ) }
								</Button>
							) }
						/>
					</MediaUploadCheck>
					{ backgroundVideoUrl && (
						<>
							<p>{ backgroundVideoUrl.split( '/' ).pop() }</p>
							<Button
								variant="link"
								isDestructive
								onClick={ () =>
									setAttributes( {
										backgroundVideoUrl: '',
										backgroundVideoId: 0,
										backgroundVideoType: '',
										backgroundVideoPoster: '',
									} )
								}
							>
								{ __( 'Remove Video', 'gslider-blocks' ) }
							</Button>
						</>
					) }
				</BaseControl>
				<ImageControl
					label={ __( 'Poster Image', 'gslider-blocks' ) }
					imageUrl={ backgroundVideoPoster }
					setImageUrl={ ( value ) =>
						setAttributes( { backgroundVideoPoster: value || '' } )
					}
					// Only the poster URL is stored, alt and ID are not needed.
					setImageAlt={ () => {} }
					setImageID={ () => {} }
					isImageSize={ false }
				/>
				<SwitcherControl
					label={ __( 'Loop Video', 'gslider-blocks' ) }
					options={ YES_NO_SWITCHER }
					value={ backgroundVideoLoop }
					onChange={ ( value ) =>
						setAttributes( { backgroundVideoLoop: value } )
					}
				/>
				<SwitcherControl
					label={ __( 'Mute Video', 'gslider-blocks' ) }
					help={ __(
						'Browsers only autoplay muted videos.',
						'gslider-blocks'
					) }
					options={ YES_NO_SWITCHER }
					value={ backgroundVideoMuted }
					onChange={ ( value ) =>
						setAttributes( { backgroundVideoMuted: value } )
					}
				/>
			</PanelBody>
		</>
	);

	/**
	 * Inspector Advanced Controls
	 */
	const advancedControls = (
		<>
			<PanelBody title={ __( 'Layout', 'gslider-blocks' ) } initialOpen>
				{ /* Add advanced settings here */ }
			</PanelBody>
		</>
	);

	return (
		<>
			<InspectorControl
				generalControls={ null }
				styleControls={ styleControls }
				advancedControls={ null }
			/>
		</>
	);
};

export default memo( Inspector );
