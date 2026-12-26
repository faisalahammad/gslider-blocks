import { __ } from '@wordpress/i18n';
import { allDevices, baseStyles, box, presetAttributes } from './baseStyles';
import type { Preset, PresetStyles } from './baseStyles';

const cord = '#22281d';
const wall = '#b7c3ad';
const label = { top: '7', right: '11', bottom: '7', left: '11' };

/**
 * A gallery wall: whole pictures in dark frames with a white mat, on cords from
 * nails at three heights. What no setting can say is in
 * `styles/_preset-framed.scss`.
 */
export const framedStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'framed',

	carouselAutoWidth: allDevices( true ),
	carouselPerColumnGap: { Desktop: 64, Tablet: 48, Mobile: 32 },
	centerFewSlides: true,
	// A loop moves the slides in the page, and the three heights with them.
	infiniteLoop: false,
	rewind: true,
	speed: allDevices( 700 ),
	autoplayProgressColor: cord,

	layoutHeight: { Desktop: '360', Tablet: '300', Mobile: '300' },

	showCaption: allDevices( true ),
	imageCaptionPosition: 'below',
	imageCaptionFontSize: allDevices( '13' ),
	imageCaptionFontWeight: '',
	imageCaptionColor: '#33382e',
	imageCaptionNormalClassicColor: '#ffffff',
	imageCaptionPaddingDesktop: label,
	imageCaptionPaddingTablet: label,
	imageCaptionPaddingMobile: label,

	navigationArrowPositionType: 'outside',
	navigationArrowPosition: 'top-right',
	navigationArrowPositionTopOffset: {
		Desktop: '16',
		Tablet: '16',
		Mobile: '8',
	},
	navigationArrowPositionTopOffsetUnits: allDevices( 'px' ),
	navigationArrowPositionRightOffset: {
		Desktop: '50',
		Tablet: '50',
		Mobile: '20',
	},
	navigationArrowPositionRightOffsetUnits: allDevices( 'px' ),
	// For the other corners.
	navigationArrowPositionBottomOffset: {
		Desktop: '16',
		Tablet: '16',
		Mobile: '8',
	},
	navigationArrowPositionBottomOffsetUnits: allDevices( 'px' ),
	navigationArrowPositionLeftOffset: {
		Desktop: '50',
		Tablet: '50',
		Mobile: '20',
	},
	navigationArrowPositionLeftOffsetUnits: allDevices( 'px' ),
	navigationArrowPositionOutsidePadding: {
		Desktop: '118',
		Tablet: '118',
		Mobile: '104',
	},
	navigationArrowGap: allDevices( '6' ),
	navigationArrowsIconSwitcher: true,
	navigationArrowsIconLeft: 'arrow-left-long',
	navigationArrowsIconRight: 'arrow-right-long',
	navigationArrowWidth: allDevices( '56' ),
	navigationArrowHeight: allDevices( '44' ),
	navigationArrowSize: allDevices( '26' ),
	navigationArrowColor: cord,
	navigationArrowNormalClassicColor: '',
	navigationArrowHoverClassicColor: '#ffffff66',
	navigationArrowDesktopBorderRadius: box( '0' ),
	navigationArrowTabletBorderRadius: box( '0' ),
	navigationArrowMobileBorderRadius: box( '0' ),

	// Off, but with the right look for somebody who switches them on.
	showPagination: allDevices( false ),
	paginationPositionType: 'inside',
	paginationFractionColor: cord,
	paginationNormalDotsBgColor: '#7d8a72',
	paginationActiveDotsBgColor: cord,
	paginationProgressbarBGColor: '#9fad94',
	paginationProgressbarBGActiveColor: cord,

	globalNormalClassicColor: wall,
};

/**
 * Picker thumbnail: a tall, a wide and a square picture in dark frames, each on
 * a cord from its nail and with a small label below.
 *
 * @return SVG.
 */
const FramedPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect x="4" y="6" width="112" height="78" fill="#b7c3ad" />
		<path
			d="m15 25 9-9 9 9M53 38l12-9 12 9M91 30l9-9 9 9"
			stroke="#22281d"
			strokeWidth="0.75"
		/>
		<path
			d="M11.25 25.75h25.5v36.5h-25.5zM44.75 38.75h40.5v26.5h-40.5zM88.75 30.75h22.5v22.5h-22.5z"
			fill="#fff"
			stroke="#1d1a17"
			strokeWidth="1.5"
		/>
		<path
			d="M15 29.5h18v29H15zM48.5 42.5h33v19h-33zM92.5 34.5h15v15h-15z"
			fill="#c4c4c4"
		/>
		<path
			d="m15 52 7-8 5 5 6-7v16.5H15zM48.5 56l11-8 8 6 6-4 8 5v6.5h-33zM92.5 45.5l5-5 4 4 2-2 4 4v3h-15z"
			fill="#949494"
		/>
		<circle cx="24" cy="16" r="1.5" fill="#22281d" />
		<circle cx="65" cy="29" r="1.5" fill="#22281d" />
		<circle cx="100" cy="21" r="1.5" fill="#22281d" />
		<path d="M11 66h14v5H11zM44 69h18v5H44zM88 57h13v5H88z" fill="#fff" />
	</svg>
);

const presetFramed: Preset = {
	value: 'framed',
	label: __( 'Framed', 'gslider-blocks' ),
	description: __(
		'A gallery wall: whole pictures in frames, hanging at different heights.',
		'gslider-blocks'
	),
	preview: <FramedPreview />,
	styles: framedStyles,
	attributes: presetAttributes( framedStyles ),
};

export default presetFramed;
