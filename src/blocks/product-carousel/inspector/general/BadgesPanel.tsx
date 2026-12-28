/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import { Fragment } from '@wordpress/element';
import InputControls from '@Components/input-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import ResponsiveToggleControl from '@Components/responsive-toggle-control';
import Select2Control from '@Components/select2-control';
import { syncAllDevices } from '@Carousel/inspector/deviceIndependent';
import BADGES, { badgePrefix } from '../../attributes/badgeKeys';
import { useTermOptions } from './ProductsPanel';
import { LABELS, isOn } from '../badges';
import type {
	BadgeNumberSetting,
	BadgeNumberProps,
	ControlsProps,
	DevicePanelProps,
} from '../../types';

/** Corners of a badge. */
const POSITIONS = [
	{ label: __( 'Top Left', 'gslider-blocks' ), value: 'top-left' },
	{ label: __( 'Top Right', 'gslider-blocks' ), value: 'top-right' },
	{ label: __( 'Bottom Left', 'gslider-blocks' ), value: 'bottom-left' },
	{ label: __( 'Bottom Right', 'gslider-blocks' ), value: 'bottom-right' },
];

/**
 * The number setting of a badge (days, count or minimum rating).
 *
 * @param props               Component properties.
 * @param props.badgeKey      Badge key.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.deviceType    Active preview device.
 * @return Control.
 */
const BadgeNumber = ( {
	badgeKey,
	attributes,
	setAttributes,
	deviceType,
}: BadgeNumberProps ) => {
	const setting = (
		{
			new: {
				key: 'newBadgeDays',
				label: __( 'Published in the Last (days)', 'gslider-blocks' ),
				min: 1,
				max: 365,
				step: 1,
				fallback: '30',
			},
			best_seller: {
				key: 'bestSellerBadgeCount',
				label: __( 'Top Sellers Counted', 'gslider-blocks' ),
				min: 1,
				max: 100,
				step: 1,
				fallback: '10',
			},
			top_rated: {
				key: 'topRatedBadgeMin',
				label: __( 'Minimum Rating', 'gslider-blocks' ),
				min: 1,
				max: 5,
				step: 0.1,
				fallback: '4',
			},
		} as Record< string, BadgeNumberSetting >
	 )[ badgeKey ];
	if ( ! setting ) {
		return null;
	}
	return (
		<ResponsiveRangeControl
			label={ setting.label }
			rangeValue={ attributes[ setting.key ] }
			onChangeValue={ ( value ) =>
				setAttributes( {
					[ setting.key ]: syncAllDevices(
						attributes[ setting.key ],
						value,
						deviceType
					),
				} )
			}
			deviceType={ deviceType }
			min={ setting.min }
			max={ setting.max }
			step={ setting.step }
			resetFallbackValue={ setting.fallback }
			isRangeUnit={ false }
		/>
	);
};

/**
 * The categories and tags of the custom badge.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @return Controls.
 */
const CustomBadgeTerms = ( { attributes, setAttributes }: ControlsProps ) => {
	const categoryOptions = useTermOptions( 'product_cat' );
	const tagOptions = useTermOptions( 'product_tag' );
	return (
		<>
			<Select2Control
				label={ __( 'Categories', 'gslider-blocks' ) }
				options={ categoryOptions }
				value={ attributes.customBadgeCategories || [] }
				onChange={ ( ids ) =>
					setAttributes( { customBadgeCategories: ids } )
				}
				isMulti
				isClearable
			/>
			<Select2Control
				label={ __( 'Tags', 'gslider-blocks' ) }
				options={ tagOptions }
				value={ attributes.customBadgeTags || [] }
				onChange={ ( ids ) =>
					setAttributes( { customBadgeTags: ids } )
				}
				isMulti
				isClearable
			/>
		</>
	);
};

/**
 * General panel for the New, Featured, Best seller, Top rated and custom
 * badges: where each shows, its text, corner and rule. Read on the server by
 * GSlider\Blocks\ProductCarousel\ProductBadges.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.deviceType    Active preview device.
 * @param props.isOpen        Whether the panel is open.
 * @param props.onToggle      Panel toggle callback.
 * @return Panel.
 */
const BadgesPanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
}: DevicePanelProps ) => (
	<PanelBody
		title={ __( 'Product Badges', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		{ BADGES.map( ( { key, name } ) => {
			const prefix = badgePrefix( name );
			const toggle = attributes[ `show${ name }` ];
			return (
				<Fragment key={ key }>
					<ResponsiveToggleControl
						label={ LABELS[ key ].title }
						toggleValue={ toggle }
						setToggleValue={ ( value ) =>
							setAttributes( { [ `show${ name }` ]: value } )
						}
						deviceType={ deviceType }
						setAttributes={ setAttributes }
					/>
					{ isOn( toggle ) && (
						<>
							<p className="components-base-control__help">
								{ LABELS[ key ].help }
							</p>
							<InputControls
								label={ __( 'Badge Text', 'gslider-blocks' ) }
								value={ attributes[ `${ prefix }Text` ] || '' }
								onChangeValue={ ( value ) =>
									setAttributes( {
										[ `${ prefix }Text` ]: value,
									} )
								}
								helpText={
									key === 'custom'
										? __(
												'The badge shows only with a text.',
												'gslider-blocks'
										  )
										: __(
												'Leave empty to keep the default text.',
												'gslider-blocks'
										  )
								}
							/>
							<Select2Control
								label={ __( 'Position', 'gslider-blocks' ) }
								options={ POSITIONS }
								value={
									attributes[ `${ prefix }Position` ] ||
									'top-right'
								}
								onChange={ ( value ) =>
									setAttributes( {
										[ `${ prefix }Position` ]: value,
									} )
								}
							/>
							<BadgeNumber
								badgeKey={ key }
								attributes={ attributes }
								setAttributes={ setAttributes }
								deviceType={ deviceType }
							/>
							{ key === 'custom' && (
								<CustomBadgeTerms
									attributes={ attributes }
									setAttributes={ setAttributes }
								/>
							) }
						</>
					) }
				</Fragment>
			);
		} ) }
	</PanelBody>
);

export default BadgesPanel;
