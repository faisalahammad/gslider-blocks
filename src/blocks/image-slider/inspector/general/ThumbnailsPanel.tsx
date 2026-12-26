/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import type { PanelProps } from '../../types';

/**
 * General tab: the panel for the number, gap and height of the thumbnails.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.openPanels    The open panel of each tab.
 * @param props.togglePanel   Opens or closes a panel.
 * @return The panel.
 */
const ThumbnailsPanel = ( {
	attributes,
	setAttributes,
	openPanels,
	togglePanel,
}: PanelProps ) => {
	const { deviceType, thumbnailsPerView, thumbnailGap, thumbnailHeight } =
		attributes;

	return (
		<PanelBody
			title={ __( 'Thumbnails', 'gslider-blocks' ) }
			opened={ openPanels.general === 'thumbnails' }
			onToggle={ () => togglePanel( 'general', 'thumbnails' ) }
		>
			<ResponsiveRangeControl
				min={ 2 }
				max={ 12 }
				step={ 1 }
				label={ __( 'Thumbnails per View', 'gslider-blocks' ) }
				rangeValue={ thumbnailsPerView }
				onChangeValue={ ( value ) =>
					setAttributes( { thumbnailsPerView: value } )
				}
				deviceType={ deviceType }
				resetFallbackValue={
					{ Desktop: '6', Tablet: '5', Mobile: '4' }[ deviceType ]
				}
				isRangeUnit={ false }
			/>
			<ResponsiveRangeControl
				min={ 0 }
				max={ 40 }
				step={ 1 }
				label={ __( 'Gap (px)', 'gslider-blocks' ) }
				rangeValue={ thumbnailGap }
				onChangeValue={ ( value ) =>
					setAttributes( { thumbnailGap: value } )
				}
				deviceType={ deviceType }
				resetFallbackValue={
					{ Desktop: '10', Tablet: '10', Mobile: '8' }[ deviceType ]
				}
				isRangeUnit={ false }
			/>
			<ResponsiveRangeControl
				min={ 32 }
				max={ 200 }
				step={ 1 }
				label={ __( 'Height (px)', 'gslider-blocks' ) }
				rangeValue={ thumbnailHeight }
				onChangeValue={ ( value ) =>
					setAttributes( { thumbnailHeight: value } )
				}
				deviceType={ deviceType }
				resetFallbackValue={
					{ Desktop: '72', Tablet: '64', Mobile: '48' }[ deviceType ]
				}
				isRangeUnit={ false }
			/>
		</PanelBody>
	);
};

export default ThumbnailsPanel;
