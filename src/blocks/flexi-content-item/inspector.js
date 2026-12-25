/* eslint-disable no-unused-vars, jsdoc/require-param, jsdoc/check-line-alignment, jsdoc/check-alignment, react-hooks/exhaustive-deps */
import { __ } from '@wordpress/i18n';
import { useEffect, memo } from '@wordpress/element';
import { PanelBody, ToggleControl, RangeControl } from '@wordpress/components';
import InspectorControl from '@Components/inspector-controls';
import BackgroundControl from '@Components/background-control';
import { useDeviceType } from '@Utils/displayType';
import './editor.scss';

const Inspector = ( { attributes, setAttributes } ) => {
	const {
		blockId,
		deviceType,
		blockStyle,
		isSlideHidden,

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
			<PanelBody
				title={ __( 'Slide Visibility', 'gslider-blocks' ) }
				initialOpen
			>
				<ToggleControl
					label={ __( 'Hide Slide (Draft)', 'gslider-blocks' ) }
					help={ __(
						'Temporarily hides this slide on the frontend without deleting its content.',
						'gslider-blocks'
					) }
					checked={ isSlideHidden }
					onChange={ ( value ) =>
						setAttributes( { isSlideHidden: value } )
					}
				/>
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
				generalControls={ generalControls }
				styleControls={ styleControls }
				advancedControls={ null }
			/>
		</>
	);
};

export default memo( Inspector );
