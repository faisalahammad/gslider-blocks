/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody, ToggleControl, BaseControl } from '@wordpress/components';
import {
	ARROW_ICON_ALIGN,
	NAVIGATION_ARROW_POSITION_TYPE,
	NAVIGATION_ARROW_POSITION,
	NAVIGATION_ARROW_DIRECTION,
} from '@Constants';
import SwitcherControl from '@Components/switcher-control';
import Select2Control from '@Components/select2-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import IconPicker from '@Components/icon-picker';
import ImageControl from '@Components/image-control';
import { showsThumbStrip } from '@Carousel/carouselEffect';
import type { PanelProps, SlideLayout } from '../types';

type Side = 'Top' | 'Right' | 'Bottom' | 'Left';
type OffsetKey = `navigationArrowPosition${ Side }Offset`;

interface OffsetConfig {
	verticalKey: OffsetKey;
	verticalUnitsKey: `${ OffsetKey }Units`;
	verticalLabel: string;
	horizontalKey: OffsetKey;
	horizontalUnitsKey: `${ OffsetKey }Units`;
	horizontalLabel: string;
}

type ArrowIcon = `navigationArrowsIcon${ 'Left' | 'Right' }`;

interface ArrowMediaControlProps
	extends Pick< PanelProps, 'attributes' | 'setAttributes' > {
	label: string;
	alignKey: `${ ArrowIcon }Align`;
	iconKey: ArrowIcon;
	imageUrlKey: `${ ArrowIcon }ImageUrl`;
	imageAltKey: `${ ArrowIcon }ImageAlt`;
	imageIdKey: `${ ArrowIcon }ImageID`;
}

const THUMB_SIZE_OPTIONS = [
	{ label: __( 'Small', 'gslider-blocks' ), value: 'small' },
	{ label: __( 'Fill Width', 'gslider-blocks' ), value: 'fill' },
];

const THUMB_SIZE_HELP = {
	small: __(
		'Small thumbnails side by side; many posts fit in one row.',
		'gslider-blocks'
	),
	fill: __(
		'Equal thumbnails across the width: four on desktops, three on tablets, two on phones. The others scroll into view.',
		'gslider-blocks'
	),
};

const THUMB_STRIP_NOTE = __(
	'The strip shows under the Standard Carousel mode. The marquee and the desktop grid do not use it, and Newsroom Stage and Overlay Grid have their own navigation.',
	'gslider-blocks'
);

const ARROW_VISIBILITY = [
	{ label: __( 'Always', 'gslider-blocks' ), value: 'always' },
	{ label: __( 'On Hover', 'gslider-blocks' ), value: 'hover' },
];

/** Without an entry for `center`. */
const OFFSET_BY_POSITION: Record< string, OffsetConfig | undefined > = {
	'top-left': {
		verticalKey: 'navigationArrowPositionTopOffset',
		verticalUnitsKey: 'navigationArrowPositionTopOffsetUnits',
		verticalLabel: __( 'Top Offset', 'gslider-blocks' ),
		horizontalKey: 'navigationArrowPositionLeftOffset',
		horizontalUnitsKey: 'navigationArrowPositionLeftOffsetUnits',
		horizontalLabel: __( 'Left Offset', 'gslider-blocks' ),
	},
	'top-center': {
		verticalKey: 'navigationArrowPositionTopOffset',
		verticalUnitsKey: 'navigationArrowPositionTopOffsetUnits',
		verticalLabel: __( 'Top Offset', 'gslider-blocks' ),
		horizontalKey: 'navigationArrowPositionLeftOffset',
		horizontalUnitsKey: 'navigationArrowPositionLeftOffsetUnits',
		horizontalLabel: __( 'Left Offset', 'gslider-blocks' ),
	},
	'top-right': {
		verticalKey: 'navigationArrowPositionTopOffset',
		verticalUnitsKey: 'navigationArrowPositionTopOffsetUnits',
		verticalLabel: __( 'Top Offset', 'gslider-blocks' ),
		horizontalKey: 'navigationArrowPositionRightOffset',
		horizontalUnitsKey: 'navigationArrowPositionRightOffsetUnits',
		horizontalLabel: __( 'Right Offset', 'gslider-blocks' ),
	},
	'bottom-left': {
		verticalKey: 'navigationArrowPositionBottomOffset',
		verticalUnitsKey: 'navigationArrowPositionBottomOffsetUnits',
		verticalLabel: __( 'Bottom Offset', 'gslider-blocks' ),
		horizontalKey: 'navigationArrowPositionLeftOffset',
		horizontalUnitsKey: 'navigationArrowPositionLeftOffsetUnits',
		horizontalLabel: __( 'Left Offset', 'gslider-blocks' ),
	},
	'bottom-center': {
		verticalKey: 'navigationArrowPositionBottomOffset',
		verticalUnitsKey: 'navigationArrowPositionBottomOffsetUnits',
		verticalLabel: __( 'Top Offset', 'gslider-blocks' ),
		horizontalKey: 'navigationArrowPositionLeftOffset',
		horizontalUnitsKey: 'navigationArrowPositionLeftOffsetUnits',
		horizontalLabel: __( 'Left Offset', 'gslider-blocks' ),
	},
	'bottom-right': {
		verticalKey: 'navigationArrowPositionBottomOffset',
		verticalUnitsKey: 'navigationArrowPositionBottomOffsetUnits',
		verticalLabel: __( 'Top Offset', 'gslider-blocks' ),
		horizontalKey: 'navigationArrowPositionRightOffset',
		horizontalUnitsKey: 'navigationArrowPositionRightOffsetUnits',
		horizontalLabel: __( 'Right Offset', 'gslider-blocks' ),
	},
};

/**
 * Renders icon or image selector controls for either navigation arrow side.
 *
 * @param props               Component properties.
 * @param props.label         Switcher heading label.
 * @param props.alignKey      Attribute key for arrow icon vs image switcher.
 * @param props.iconKey       Attribute key for chosen icon identifier.
 * @param props.imageUrlKey   Attribute key for custom arrow image URL.
 * @param props.imageAltKey   Attribute key for custom arrow image alt text.
 * @param props.imageIdKey    Attribute key for custom arrow attachment ID.
 * @param props.attributes    Current block attributes.
 * @param props.setAttributes Block attribute setter callback.
 * @return Arrow icon/image selector control group.
 */
const ArrowMediaControl = ( {
	label,
	alignKey,
	iconKey,
	imageUrlKey,
	imageAltKey,
	imageIdKey,
	attributes,
	setAttributes,
}: ArrowMediaControlProps ) => {
	const mode = attributes[ alignKey ];

	return (
		<BaseControl>
			<SwitcherControl
				label={ label }
				options={ ARROW_ICON_ALIGN }
				value={ mode }
				onChange={ ( value ) =>
					setAttributes( { [ alignKey ]: value } )
				}
			/>

			{ mode === 'icon' && (
				<IconPicker
					value={ attributes[ iconKey ] }
					setIconHandler={ ( iconName ) =>
						setAttributes( { [ iconKey ]: iconName } )
					}
				/>
			) }

			{ mode === 'image' && (
				<ImageControl
					imageUrl={ attributes[ imageUrlKey ] }
					setImageUrl={ ( value ) =>
						setAttributes( { [ imageUrlKey ]: value } )
					}
					imageAlt={ attributes[ imageAltKey ] }
					setImageAlt={ ( value ) =>
						setAttributes( { [ imageAltKey ]: value } )
					}
					imageID={ attributes[ imageIdKey ] }
					setImageID={ ( value ) =>
						setAttributes( { [ imageIdKey ]: value } )
					}
					isImageSize={ false }
				/>
			) }
		</BaseControl>
	);
};

/**
 * General inspector panel for navigation arrow icons, positioning, offsets, and gap.
 *
 * @param props                 Component properties.
 * @param props.attributes      Current block attributes.
 * @param props.setAttributes   Block attribute setter callback.
 * @param props.deviceType      Active responsive viewport.
 * @param props.isOpen          Whether panel is expanded.
 * @param props.onToggle        Panel toggle callback.
 * @param props.layout          What the block's layout fixes (see carouselEffect.ts).
 * @param props.thumbStripHelp  Help of the switch for the thumbnail strip.
 * @param props.smallThumbsHelp Help of its small size.
 * @return Navigation settings panel element.
 */
const NavigationSettingsPanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
	layout = {},
	thumbStripHelp = __(
		'A row of post images under the slider; click one to show its post.',
		'gslider-blocks'
	),
	smallThumbsHelp = THUMB_SIZE_HELP.small,
}: PanelProps & {
	layout?: SlideLayout;
	thumbStripHelp?: string;
	smallThumbsHelp?: string;
} ) => {
	const {
		showThumbsNav,
		thumbStripSize,
		navigationArrowsIconSwitcher,
		navigationArrowPositionType,
		navigationArrowPosition,
		navigationArrowDirection,
		navigationArrowGap,
		navigationArrowGapUnits,
		navigationArrowPositionOutsidePadding,
		navigationArrowPositionOutsidePaddingUnits,
	} = attributes;

	const offsetConfig = OFFSET_BY_POSITION[ navigationArrowPosition ];

	return (
		<PanelBody
			title={ __( 'Navigation', 'gslider-blocks' ) }
			opened={ isOpen }
			onToggle={ onToggle }
		>
			<ToggleControl
				label={ __( 'Thumbnail Strip', 'gslider-blocks' ) }
				help={ thumbStripHelp }
				checked={ Boolean( showThumbsNav ) }
				onChange={ ( value ) =>
					setAttributes( { showThumbsNav: value } )
				}
			/>
			{ showThumbsNav && ! showsThumbStrip( attributes, layout ) && (
				<p className="components-base-control__help">
					{ THUMB_STRIP_NOTE }
				</p>
			) }
			{ showsThumbStrip( attributes, layout ) && (
				<SwitcherControl
					label={ __( 'Thumbnail Size', 'gslider-blocks' ) }
					options={ THUMB_SIZE_OPTIONS }
					value={ thumbStripSize === 'fill' ? 'fill' : 'small' }
					onChange={ ( value ) =>
						setAttributes( { thumbStripSize: value } )
					}
					help={
						thumbStripSize === 'fill'
							? THUMB_SIZE_HELP.fill
							: smallThumbsHelp
					}
				/>
			) }
			<ToggleControl
				label={ __( 'Custom Icon', 'gslider-blocks' ) }
				checked={ navigationArrowsIconSwitcher }
				onChange={ ( value ) =>
					setAttributes( { navigationArrowsIconSwitcher: value } )
				}
			/>

			{ navigationArrowsIconSwitcher && (
				<>
					<ArrowMediaControl
						label={ __( 'Left Icon', 'gslider-blocks' ) }
						alignKey="navigationArrowsIconLeftAlign"
						iconKey="navigationArrowsIconLeft"
						imageUrlKey="navigationArrowsIconLeftImageUrl"
						imageAltKey="navigationArrowsIconLeftImageAlt"
						imageIdKey="navigationArrowsIconLeftImageID"
						attributes={ attributes }
						setAttributes={ setAttributes }
					/>
					<ArrowMediaControl
						label={ __( 'Right Icon', 'gslider-blocks' ) }
						alignKey="navigationArrowsIconRightAlign"
						iconKey="navigationArrowsIconRight"
						imageUrlKey="navigationArrowsIconRightImageUrl"
						imageAltKey="navigationArrowsIconRightImageAlt"
						imageIdKey="navigationArrowsIconRightImageID"
						attributes={ attributes }
						setAttributes={ setAttributes }
					/>
				</>
			) }

			<SwitcherControl
				label={ __( 'Arrow Visibility', 'gslider-blocks' ) }
				options={ ARROW_VISIBILITY }
				value={
					attributes.navigationArrowVisibility === 'hover'
						? 'hover'
						: 'always'
				}
				onChange={ ( value ) =>
					setAttributes( { navigationArrowVisibility: value } )
				}
				help={
					attributes.navigationArrowVisibility === 'hover'
						? __(
								'The arrows show when the pointer is over the carousel or a control in it has keyboard focus. On touch screens they always show.',
								'gslider-blocks'
						  )
						: ''
				}
			/>

			<SwitcherControl
				label={ __( 'Positioning', 'gslider-blocks' ) }
				options={ NAVIGATION_ARROW_POSITION_TYPE }
				value={ navigationArrowPositionType }
				onChange={ ( value ) =>
					setAttributes( { navigationArrowPositionType: value } )
				}
			/>

			<Select2Control
				label={ __( 'Position', 'gslider-blocks' ) }
				options={ NAVIGATION_ARROW_POSITION }
				value={ navigationArrowPosition }
				onChange={ ( value ) =>
					setAttributes( { navigationArrowPosition: value } )
				}
			/>

			{ navigationArrowPosition !== 'center' && (
				<Select2Control
					label={ __( 'Arrow Direction', 'gslider-blocks' ) }
					options={ NAVIGATION_ARROW_DIRECTION }
					value={ navigationArrowDirection }
					onChange={ ( value ) =>
						setAttributes( { navigationArrowDirection: value } )
					}
				/>
			) }

			{ offsetConfig && (
				<>
					<ResponsiveRangeControl
						label={ offsetConfig.verticalLabel }
						rangeValue={ attributes[ offsetConfig.verticalKey ] }
						onChangeValue={ ( value ) =>
							setAttributes( {
								[ offsetConfig.verticalKey ]: value,
							} )
						}
						onUnitChange={ ( value ) =>
							setAttributes( {
								[ offsetConfig.verticalUnitsKey ]: value,
							} )
						}
						deviceType={ deviceType }
						units={ attributes[ offsetConfig.verticalUnitsKey ] }
						resetFallbackValue={ '' }
						unitBounds={ {
							px: { min: 0, max: 1000, step: 1 },
						} }
					/>
					<ResponsiveRangeControl
						label={ offsetConfig.horizontalLabel }
						rangeValue={ attributes[ offsetConfig.horizontalKey ] }
						onChangeValue={ ( value ) =>
							setAttributes( {
								[ offsetConfig.horizontalKey ]: value,
							} )
						}
						onUnitChange={ ( value ) =>
							setAttributes( {
								[ offsetConfig.horizontalUnitsKey ]: value,
							} )
						}
						deviceType={ deviceType }
						units={ attributes[ offsetConfig.horizontalUnitsKey ] }
						resetFallbackValue={ '' }
						unitBounds={ {
							px: { min: 0, max: 1000, step: 1 },
						} }
					/>
				</>
			) }

			{ navigationArrowPosition !== 'center' && (
				<ResponsiveRangeControl
					label={ __( 'Gap', 'gslider-blocks' ) }
					rangeValue={ navigationArrowGap }
					onChangeValue={ ( value ) =>
						setAttributes( { navigationArrowGap: value } )
					}
					onUnitChange={ ( value ) =>
						setAttributes( { navigationArrowGapUnits: value } )
					}
					deviceType={ deviceType }
					units={ navigationArrowGapUnits }
					resetFallbackValue={ {
						px: '10',
						'%': '2',
						vh: '2',
						vw: '2',
						em: '0.75',
						rem: '0.75',
					} }
					unitBounds={ {
						px: { min: 0, max: 200, step: 1 },
					} }
				/>
			) }

			{ navigationArrowPositionType === 'outside' && (
				<ResponsiveRangeControl
					label={ __( 'Padding', 'gslider-blocks' ) }
					rangeValue={ navigationArrowPositionOutsidePadding }
					onChangeValue={ ( value ) =>
						setAttributes( {
							navigationArrowPositionOutsidePadding: value,
						} )
					}
					onUnitChange={ ( value ) =>
						setAttributes( {
							navigationArrowPositionOutsidePaddingUnits: value,
						} )
					}
					deviceType={ deviceType }
					units={ navigationArrowPositionOutsidePaddingUnits }
					resetFallbackValue={ {
						px: '60',
						'%': '5',
						vh: '5',
						vw: '5',
						em: '3.75',
						rem: '3.75',
					} }
					unitBounds={ {
						px: { min: 0, max: 200, step: 1 },
					} }
				/>
			) }
		</PanelBody>
	);
};

export default NavigationSettingsPanel;
