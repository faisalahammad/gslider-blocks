/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl } from '@wordpress/components';
import ColorControl from '@Components/color-control';
import Select2Control from '@Components/select2-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import type { DevicePanelProps, PanelProps } from '../types';

/** How the rating is drawn. */
const RATING_STYLES = [
	{ value: 'stars', label: __( 'Five Stars', 'gslider-blocks' ) },
	{
		value: 'compact',
		label: __( 'One Star and the Number', 'gslider-blocks' ),
	},
];

/**
 * General panel for the star rating: its style, the review count, empty
 * stars and its place.
 *
 * @param props               Component properties.
 * @param props.attributes    Current block attributes.
 * @param props.setAttributes Block attribute setter callback.
 * @param props.isOpen        Whether panel is expanded.
 * @param props.onToggle      Panel toggle callback.
 * @return Rating panel element.
 */
export const RatingPanel = ( {
	attributes,
	setAttributes,
	isOpen,
	onToggle,
}: PanelProps ) => (
	<PanelBody
		title={ __( 'Rating', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		<Select2Control
			label={ __( 'Rating Style', 'gslider-blocks' ) }
			options={ RATING_STYLES }
			value={ attributes.ratingStyle || 'stars' }
			onChange={ ( value ) => setAttributes( { ratingStyle: value } ) }
		/>
		<ToggleControl
			__nextHasNoMarginBottom
			label={ __( 'Show Review Count', 'gslider-blocks' ) }
			checked={ !! attributes.showReviewCount }
			onChange={ ( value ) =>
				setAttributes( { showReviewCount: value } )
			}
		/>
		<ToggleControl
			__nextHasNoMarginBottom
			label={ __( 'Show Empty Rating', 'gslider-blocks' ) }
			help={ __(
				'Show empty stars for products without reviews. The rating only shows when reviews and star ratings are on in WooCommerce.',
				'gslider-blocks'
			) }
			checked={ !! attributes.showEmptyRating }
			onChange={ ( value ) =>
				setAttributes( { showEmptyRating: value } )
			}
		/>
		<ToggleControl
			__nextHasNoMarginBottom
			label={ __( 'Show Beside the Category', 'gslider-blocks' ) }
			help={ __(
				'The rating shares the line of the category and tag labels, so cards without a rating keep the same layout.',
				'gslider-blocks'
			) }
			checked={ !! attributes.ratingBesideLabels }
			onChange={ ( value ) =>
				setAttributes( { ratingBesideLabels: value } )
			}
		/>
		{ ! attributes.ratingBesideLabels && (
			<ToggleControl
				__nextHasNoMarginBottom
				label={ __(
					'Show in Place of the Price on Hover',
					'gslider-blocks'
				) }
				help={ __(
					'The rating takes the place of the price when the pointer is on the card or the keyboard reaches it. Products without a rating keep their price; touch screens show both.',
					'gslider-blocks'
				) }
				checked={ !! attributes.swapPriceWithRating }
				onChange={ ( value ) =>
					setAttributes( { swapPriceWithRating: value } )
				}
			/>
		) }
	</PanelBody>
);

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
export const RatingStylePanel = ( {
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
