/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ColorControl from '@Components/color-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import type { DevicePanelProps } from '../../types';

/**
 * Style panel for the stars: colour and size.
 *
 * @param props               Component properties.
 * @param props.attributes    Current block attributes.
 * @param props.setAttributes Block attribute setter callback.
 * @param props.deviceType    Active responsive viewport.
 * @param props.isOpen        Whether panel is expanded.
 * @param props.onToggle      Panel toggle callback.
 * @return Rating style panel element.
 */
const RatingStylePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
}: DevicePanelProps ) => (
	<PanelBody
		title={ __( 'Rating', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<ColorControl
			label={ __( 'Star Color', 'gslider-blocks' ) }
			color={ attributes.ratingStarColor }
			onChangeColor={ ( value ) =>
				setAttributes( { ratingStarColor: value } )
			}
			defaultColor=""
		/>
		<ResponsiveRangeControl
			min={ 8 }
			max={ 48 }
			label={ __( 'Star Size (px)', 'gslider-blocks' ) }
			rangeValue={ attributes.ratingStarSize }
			onChangeValue={ ( value ) =>
				setAttributes( { ratingStarSize: value } )
			}
			deviceType={ deviceType }
			resetFallbackValue={ '' }
			isRangeUnit={ false }
		/>
	</PanelBody>
);

export default RatingStylePanel;
