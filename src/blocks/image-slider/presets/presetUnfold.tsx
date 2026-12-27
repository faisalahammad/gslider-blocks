import { __ } from '@wordpress/i18n';
import { allDevices, baseStyles, box, presetAttributes } from './baseStyles';
import type { Preset, PresetStyles } from './baseStyles';

/**
 * One large picture with its text, and the others beside it as narrow doors
 * with their names. The doors are the controls. What no setting can say is in
 * `styles/_preset-unfold.scss`.
 */
export const unfoldStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'unfold',

	carouselMode: 'unfold',
	carouselPerColumnGap: { Desktop: 10, Tablet: 10, Mobile: 8 },
	infiniteLoop: false,
	rewind: true,
	speed: allDevices( 650 ),
	// Beside the doors, which Tab and Enter open.
	keyboardNavigation: true,

	layoutHeight: { Desktop: '560', Tablet: '470', Mobile: '340' },
	imageFit: allDevices( 'cover' ),
	imageBorderRadiusDesktop: box( '20' ),
	imageBorderRadiusTablet: box( '20' ),
	imageBorderRadiusMobile: box( '16' ),

	showCaption: allDevices( true ),
	imageCaptionGradient: true,
	imageCaptionFontSize: { Desktop: '34', Tablet: '28', Mobile: '26' },
	imageCaptionFontWeight: '700',
	imageCaptionLineHeight: { Desktop: '38', Tablet: '31', Mobile: '29' },
	imageCaptionLetterSpacing: {
		Desktop: '-0.7',
		Tablet: '-0.6',
		Mobile: '-0.5',
	},
	imageCaptionNormalClassicColor: '#00000000',
	imageCaptionPaddingDesktop: {
		top: '20',
		bottom: '30',
		left: '32',
		right: '32',
	},
	imageCaptionPaddingTablet: {
		top: '20',
		bottom: '24',
		left: '24',
		right: '24',
	},
	imageCaptionPaddingMobile: {
		top: '16',
		bottom: '20',
		left: '20',
		right: '20',
	},

	// The doors are the controls. Arrows and dots that are turned on stand in a
	// line below, where they cover no door.
	showNavigation: allDevices( false ),
	// Empty: the color comes from _preset-unfold.scss, white on the pictures.
	paginationNormalDotsBgColor: '',
	navigationArrowPositionType: 'outside',
	navigationArrowPosition: 'bottom-right',
	navigationArrowPositionOutsidePadding: allDevices( '62' ),
	navigationArrowWidth: allDevices( '44' ),
	navigationArrowHeight: allDevices( '44' ),
	showPagination: allDevices( false ),
};

/**
 * Picker thumbnail: five upright doors. The second one is wide, with a picture
 * and a line of text. The others are dark, with a short upright line each.
 *
 * @return SVG.
 */
const UnfoldPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<g fill="#4a5056">
			<rect x="4" y="10" width="11" height="70" rx="3" />
			<rect x="77" y="10" width="11" height="70" rx="3" />
			<rect x="91" y="10" width="11" height="70" rx="3" />
			<rect x="105" y="10" width="11" height="70" rx="3" />
		</g>
		<rect x="18" y="10" width="56" height="70" rx="3" fill="#c3c8cd" />
		<circle cx="59" cy="26" r="6" fill="#e6e9ec" />
		<path
			d="M18 58l17-20 14 15 9-8 16 15v17a3 3 0 0 1-3 3H21a3 3 0 0 1-3-3z"
			fill="#8f969c"
		/>
		<g stroke="#ffffff" strokeLinecap="round">
			<path d="M25 71h26" strokeWidth="4" />
			<path
				d="M9.5 73V59M82.5 73V55M96.5 73V61M110.5 73V57"
				strokeWidth="2.5"
			/>
		</g>
	</svg>
);

const presetUnfold: Preset = {
	value: 'unfold',
	label: __( 'Unfold', 'gslider-blocks' ),
	description: __(
		'Narrow doors side by side. Press one to open it.',
		'gslider-blocks'
	),
	preview: <UnfoldPreview />,
	styles: unfoldStyles,
	attributes: presetAttributes( unfoldStyles ),
};

export default presetUnfold;
