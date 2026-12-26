/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ColorControl from '@Components/color-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import type { PanelProps } from '../../types';

/**
 * Styles tab: the panel that styles the thumbnails.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanels    The open panel of each tab.
 * @param props.togglePanel   Opens or closes a panel.
 * @return The panel.
 */
const ThumbnailsStylePanel = ( {
	attributes,
	setAttributes,
	openPanels,
	togglePanel,
}: PanelProps ) => {
	const {
		deviceType,
		thumbnailBorderRadius,
		thumbnailInactiveOpacity,
		thumbnailActiveBorderColor,
	} = attributes;

	return (
		<PanelBody
			title={ __( 'Thumbnails', 'gslider-blocks' ) }
			opened={ openPanels.styles === 'thumbnails' }
			onToggle={ () => togglePanel( 'styles', 'thumbnails' ) }
		>
			<ResponsiveRangeControl
				min={ 0 }
				max={ 50 }
				step={ 1 }
				label={ __( 'Border Radius (px)', 'gslider-blocks' ) }
				rangeValue={ thumbnailBorderRadius }
				onChangeValue={ ( value ) =>
					setAttributes( { thumbnailBorderRadius: value } )
				}
				deviceType={ deviceType }
				resetFallbackValue={ '8' }
				isRangeUnit={ false }
			/>
			<ResponsiveRangeControl
				min={ 0.2 }
				max={ 1 }
				step={ 0.05 }
				label={ __( 'Inactive Opacity', 'gslider-blocks' ) }
				rangeValue={ thumbnailInactiveOpacity }
				onChangeValue={ ( value ) =>
					setAttributes( { thumbnailInactiveOpacity: value } )
				}
				deviceType={ deviceType }
				resetFallbackValue={ '0.6' }
				isRangeUnit={ false }
			/>
			<ColorControl
				label={ __( 'Active Border Color', 'gslider-blocks' ) }
				color={ thumbnailActiveBorderColor }
				onChangeColor={ ( value ) =>
					setAttributes( { thumbnailActiveBorderColor: value } )
				}
			/>
		</PanelBody>
	);
};

export default ThumbnailsStylePanel;
