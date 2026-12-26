/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ResponsiveAlignmentControl from '@Components/responsive-alignment-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import { sideThumbs } from '../../thumbnailSide';
import type { PanelProps } from '../../types';

const THUMBNAIL_POSITION_OPTIONS = [
	{ label: __( 'Left', 'gslider-blocks' ), value: 'left' },
	{ label: __( 'Below', 'gslider-blocks' ), value: 'below' },
	{ label: __( 'Right', 'gslider-blocks' ), value: 'right' },
];

/**
 * General tab: the panel for the place, number, gap and size of the thumbnails.
 * It is open only on a device with a strip, which inspector.tsx decides.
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
	const {
		deviceType,
		thumbnailPosition,
		thumbnailSideWidth,
		thumbnailsPerView,
		thumbnailGap,
		thumbnailHeight,
	} = attributes;
	const isPhone = deviceType === 'Mobile';
	const isAtSide = sideThumbs( attributes )[ deviceType ] !== '';

	return (
		<PanelBody
			title={ __( 'Thumbnails', 'gslider-blocks' ) }
			opened={ openPanels.general === 'thumbnails' }
			onToggle={ () => togglePanel( 'general', 'thumbnails' ) }
		>
			<ResponsiveAlignmentControl
				label={ __( 'Thumbnail Position', 'gslider-blocks' ) }
				className="gslider-image-slider-thumbs-position"
				options={ THUMBNAIL_POSITION_OPTIONS.filter(
					( { value } ) => ! isPhone || value === 'below'
				) }
				// A stored side does not count on a phone.
				alignmentValue={
					isPhone
						? { ...thumbnailPosition, Mobile: 'below' }
						: thumbnailPosition
				}
				setAlignmentValue={ ( value ) =>
					setAttributes( { thumbnailPosition: value } )
				}
				deviceType={ deviceType }
				setAttributes={ setAttributes }
			/>
			{ isPhone && (
				<p className="components-base-control__help">
					{ __(
						'On phones the thumbnails are always below the slider, so the image keeps the full width.',
						'gslider-blocks'
					) }
				</p>
			) }
			{ isAtSide && (
				<ResponsiveRangeControl
					min={ 48 }
					max={ 240 }
					step={ 1 }
					label={ __( 'Strip Width (px)', 'gslider-blocks' ) }
					rangeValue={ thumbnailSideWidth }
					onChangeValue={ ( value ) =>
						setAttributes( { thumbnailSideWidth: value } )
					}
					deviceType={ deviceType }
					resetFallbackValue={
						{ Desktop: '96', Tablet: '80', Mobile: '72' }[
							deviceType
						]
					}
					isRangeUnit={ false }
				/>
			) }
			<ResponsiveRangeControl
				min={ 2 }
				max={ 12 }
				step={ 1 }
				label={
					isAtSide
						? __( 'Thumbnails in the Column', 'gslider-blocks' )
						: __( 'Thumbnails per View', 'gslider-blocks' )
				}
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
			{ ! isAtSide && (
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
						{ Desktop: '72', Tablet: '64', Mobile: '48' }[
							deviceType
						]
					}
					isRangeUnit={ false }
				/>
			) }
		</PanelBody>
	);
};

export default ThumbnailsPanel;
