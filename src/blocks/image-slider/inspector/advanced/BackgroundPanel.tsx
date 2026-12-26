import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import BackgroundControl from '@Components/background-control';
import type { PanelProps } from '../../types';

/**
 * Advanced tab: the panel that sets the background of the slider.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanels    The open panel of each tab.
 * @param props.togglePanel   Opens or closes a panel.
 * @return The panel.
 */
const BackgroundPanel = ( {
	attributes,
	setAttributes,
	openPanels,
	togglePanel,
}: PanelProps ) => {
	const {
		deviceType,
		globalNormalBackgroundType,
		globalNormalClassicColor,
		globalNormalGradientColor,
		globalNormalCustomGradientSwitcher,
		globalNormalCustomGradientInputValue,
		globalNormalBackgroundImageUrl,
		globalNormalBackgroundImagePosition,
		globalNormalBackgroundImageAttachment,
		globalNormalBackgroundImageRepeat,
		globalNormalBackgroundImageSize,
		globalHoverBackgroundType,
		globalHoverClassicColor,
		globalHoverGradientColor,
		globalHoverCustomGradientSwitcher,
		globalHoverCustomGradientInputValue,
		globalHoverBackgroundImageUrl,
		globalHoverBackgroundImagePosition,
		globalHoverBackgroundImageAttachment,
		globalHoverBackgroundImageRepeat,
		globalHoverBackgroundImageSize,
	} = attributes;

	return (
		<PanelBody
			title={ __( 'Background', 'gslider-blocks' ) }
			opened={ openPanels.advanced === 'background' }
			onToggle={ () => togglePanel( 'advanced', 'background' ) }
		>
			<BackgroundControl
				label={ __( 'Background', 'gslider-blocks' ) }
				deviceType={ deviceType }
				normalBackgroundType={ globalNormalBackgroundType }
				setNormalBackgroundType={ ( value ) =>
					setAttributes( { globalNormalBackgroundType: value } )
				}
				normalClassicColor={ globalNormalClassicColor }
				setNormalClassicColor={ ( value ) =>
					setAttributes( { globalNormalClassicColor: value } )
				}
				normalGradientColor={ globalNormalGradientColor }
				setNormalGradientColor={ ( value ) =>
					setAttributes( { globalNormalGradientColor: value } )
				}
				normalCustomGradientSwitcher={
					globalNormalCustomGradientSwitcher
				}
				setNormalCustomGradientSwitcher={ ( value ) =>
					setAttributes( {
						globalNormalCustomGradientSwitcher: value,
					} )
				}
				normalCustomGradientInputValue={
					globalNormalCustomGradientInputValue
				}
				setNormalCustomGradientInputValue={ ( value ) =>
					setAttributes( {
						globalNormalCustomGradientInputValue: value,
					} )
				}
				normalBackgroundImageUrl={ globalNormalBackgroundImageUrl }
				setNormalBackgroundImageUrl={ ( value ) =>
					setAttributes( {
						globalNormalBackgroundImageUrl: value,
					} )
				}
				setNormalBackgroundImageAlt={ () => {} }
				setNormalBackgroundImageID={ () => {} }
				normalBackgroundImagePosition={
					globalNormalBackgroundImagePosition
				}
				setNormalBackgroundImagePosition={ ( value ) =>
					setAttributes( {
						globalNormalBackgroundImagePosition: value,
					} )
				}
				normalBackgroundImageAttachment={
					globalNormalBackgroundImageAttachment
				}
				setNormalBackgroundImageAttachment={ ( value ) =>
					setAttributes( {
						globalNormalBackgroundImageAttachment: value,
					} )
				}
				normalBackgroundImageRepeat={
					globalNormalBackgroundImageRepeat
				}
				setNormalBackgroundImageRepeat={ ( value ) =>
					setAttributes( {
						globalNormalBackgroundImageRepeat: value,
					} )
				}
				normalBackgroundImageSize={ globalNormalBackgroundImageSize }
				setNormalBackgroundImageSize={ ( value ) =>
					setAttributes( {
						globalNormalBackgroundImageSize: value,
					} )
				}
				hoverBackgroundType={ globalHoverBackgroundType }
				setHoverBackgroundType={ ( value ) =>
					setAttributes( { globalHoverBackgroundType: value } )
				}
				hoverClassicColor={ globalHoverClassicColor }
				setHoverClassicColor={ ( value ) =>
					setAttributes( { globalHoverClassicColor: value } )
				}
				hoverGradientColor={ globalHoverGradientColor }
				setHoverGradientColor={ ( value ) =>
					setAttributes( { globalHoverGradientColor: value } )
				}
				hoverCustomGradientSwitcher={
					globalHoverCustomGradientSwitcher
				}
				setHoverCustomGradientSwitcher={ ( value ) =>
					setAttributes( {
						globalHoverCustomGradientSwitcher: value,
					} )
				}
				hoverCustomGradientInputValue={
					globalHoverCustomGradientInputValue
				}
				setHoverCustomGradientInputValue={ ( value ) =>
					setAttributes( {
						globalHoverCustomGradientInputValue: value,
					} )
				}
				hoverBackgroundImageUrl={ globalHoverBackgroundImageUrl }
				setHoverBackgroundImageUrl={ ( value ) =>
					setAttributes( {
						globalHoverBackgroundImageUrl: value,
					} )
				}
				setHoverBackgroundImageAlt={ () => {} }
				setHoverBackgroundImageID={ () => {} }
				hoverBackgroundImagePosition={
					globalHoverBackgroundImagePosition
				}
				setHoverBackgroundImagePosition={ ( value ) =>
					setAttributes( {
						globalHoverBackgroundImagePosition: value,
					} )
				}
				hoverBackgroundImageAttachment={
					globalHoverBackgroundImageAttachment
				}
				setHoverBackgroundImageAttachment={ ( value ) =>
					setAttributes( {
						globalHoverBackgroundImageAttachment: value,
					} )
				}
				hoverBackgroundImageRepeat={ globalHoverBackgroundImageRepeat }
				setHoverBackgroundImageRepeat={ ( value ) =>
					setAttributes( {
						globalHoverBackgroundImageRepeat: value,
					} )
				}
				hoverBackgroundImageSize={ globalHoverBackgroundImageSize }
				setHoverBackgroundImageSize={ ( value ) =>
					setAttributes( {
						globalHoverBackgroundImageSize: value,
					} )
				}
				setAttributes={ setAttributes }
			/>
		</PanelBody>
	);
};

export default BackgroundPanel;
