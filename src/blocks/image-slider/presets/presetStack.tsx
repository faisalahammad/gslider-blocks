import { __ } from '@wordpress/i18n';
import { allDevices, baseStyles, box, presetAttributes } from './baseStyles';
import type { Preset, PresetStyles } from './baseStyles';

const brown = '#2a2410';
// The lower margin of a print holds the text.
const printMargin = { ...box( '16' ), bottom: '0' };
const textPadding = { ...box( '0' ), top: '15', bottom: '15' };

/**
 * A pile of printed photos on a yellow table, with the arrows and the number
 * below it. What no setting can say is in `styles/_preset-stack.scss`.
 */
export const stackStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'stack',

	carouselEffect: 'cards',
	cardsSlideShadows: false,
	infiniteLoop: false,
	rewind: true,
	speed: allDevices( 500 ),

	imageAspectRatio: allDevices( '1/1' ),
	imageFit: allDevices( 'cover' ),
	imageNormalClassicColor: '#ffffff',
	imagePaddingDesktop: printMargin,
	imagePaddingTablet: printMargin,
	imagePaddingMobile: { ...box( '11' ), bottom: '0' },

	showCaption: allDevices( true ),
	imageCaptionPosition: 'below',
	imageCaptionFontSize: { Desktop: '18', Tablet: '18', Mobile: '16' },
	imageCaptionFontStyle: 'italic',
	imageCaptionLineHeight: { Desktop: '24', Tablet: '24', Mobile: '21' },
	imageCaptionColor: brown,
	// None on the print; on the picture _preset-stack.scss has a light one.
	imageCaptionNormalClassicColor: '',
	imageCaptionPaddingDesktop: textPadding,
	imageCaptionPaddingTablet: textPadding,
	imageCaptionPaddingMobile: { ...textPadding, top: '12', bottom: '12' },

	navigationArrowPositionType: 'outside',
	navigationArrowPosition: 'bottom-center',
	navigationArrowPositionBottomOffset: {
		Desktop: '34',
		Tablet: '34',
		Mobile: '26',
	},
	navigationArrowPositionBottomOffsetUnits: allDevices( 'px' ),
	navigationArrowPositionOutsidePadding: {
		Desktop: '120',
		Tablet: '120',
		Mobile: '112',
	},
	// Room for the number between them.
	navigationArrowGap: allDevices( '88' ),
	navigationArrowWidth: allDevices( '52' ),
	navigationArrowHeight: allDevices( '52' ),
	navigationArrowColor: '#ffffff',
	navigationArrowNormalClassicColor: brown,
	navigationArrowHoverClassicColor: '#574b21',

	paginationType: 'fraction',
	paginationOutsideOffset: allDevices( '0' ),
	paginationNormalDotsBgColor: brown,
	paginationActiveDotsBgColor: brown,
	paginationProgressbarBGColor: '#2a241040',
	paginationProgressbarBGActiveColor: brown,
	paginationFractionColor: brown,
	paginationFractionFontSize: allDevices( '16' ),
	paginationFractionFontWeight: '600',

	globalNormalClassicColor: '#f3cd5b',
};

/**
 * Picker thumbnail: a print with a line of text on two others, on yellow, with
 * two round arrows below.
 *
 * @return SVG.
 */
const StackPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect x="4" y="5" width="112" height="80" fill="#f3cd5b" />
		<g stroke="#d3ac3c" strokeWidth=".75" fill="#fff">
			<rect
				x="42"
				y="12"
				width="42"
				height="50"
				transform="rotate(9 63 37)"
			/>
			<rect
				x="41"
				y="12"
				width="42"
				height="50"
				transform="rotate(4 62 37)"
			/>
			<rect x="39" y="12" width="42" height="50" />
		</g>
		<rect x="42.5" y="15.5" width="35" height="35" fill="#d5d9de" />
		<path d="m42.5 50.5 11-14 8 9 5-6 11 11z" fill="#aab2bc" />
		<rect x="50" y="55" width="20" height="2.5" fill="#2a2410" />
		<circle cx="47" cy="75" r="5" fill="#2a2410" />
		<circle cx="73" cy="75" r="5" fill="#2a2410" />
	</svg>
);

const presetStack: Preset = {
	value: 'stack',
	label: __( 'Stack', 'gslider-blocks' ),
	description: __(
		'A pile of printed photos. Flick the top one away.',
		'gslider-blocks'
	),
	preview: <StackPreview />,
	styles: stackStyles,
	attributes: presetAttributes( stackStyles ),
};

export default presetStack;
