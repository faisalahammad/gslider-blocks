import { __ } from '@wordpress/i18n';
import { allDevices, baseStyles, box, presetAttributes } from './baseStyles';
import type { Preset, PresetStyles } from './baseStyles';

const ink = '#14303c';
const mist = '#d5e0e5';
const noRoom = box( '0' );
const besideArrows = { top: '12', right: '88', bottom: '12', left: '12' };

/**
 * Three very wide strips on top of each other that move up and down, with tall
 * arrows beside them. On a phone the three move sideways, so that a finger
 * scrolls the page. What no setting can say is in
 * `styles/_preset-horizon.scss`.
 */
export const horizonStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'horizon',

	carouselDirection: 'vertical',
	carouselVerticalDevices: { Desktop: true, Tablet: true, Mobile: false },
	carouselVerticalHeight: { Desktop: '620', Tablet: '500', Mobile: '' },
	carouselPerColumn: { Desktop: 3, Tablet: 3, Mobile: 1 },
	carouselRows: { Desktop: 1, Tablet: 1, Mobile: 3 },
	carouselPerColumnGap: { Desktop: 10, Tablet: 10, Mobile: 8 },
	infiniteLoop: false,
	speed: allDevices( 700 ),
	autoplayProgressColor: ink,

	layoutHeight: { Desktop: '', Tablet: '', Mobile: '155' },
	imageFit: allDevices( 'cover' ),
	globalNormalClassicColor: mist,
	globalPaddingDesktop: besideArrows,
	globalPaddingTablet: besideArrows,
	globalPaddingMobile: { top: '8', right: '8', bottom: '68', left: '8' },

	// The box of the text is the fade.
	showCaption: allDevices( true ),
	imageCaptionNormalBackgroundType: 'gradient',
	imageCaptionNormalGradientColor:
		'linear-gradient(90deg, #08161ecc 0%, #08161e9e 55%, #08161e00 100%)',
	imageCaptionNormalClassicColor: '#00000000',
	imageCaptionColor: '#ffffff',
	imageCaptionFontSize: { Desktop: '31', Tablet: '25', Mobile: '22' },
	imageCaptionFontWeight: '300',
	imageCaptionLineHeight: { Desktop: '36', Tablet: '29', Mobile: '26' },
	imageCaptionLetterSpacing: {
		Desktop: '-0.3',
		Tablet: '-0.3',
		Mobile: '-0.2',
	},
	// Parts of the strip, so a text keeps its lines in a narrow column.
	imageCaptionPaddingUnits: allDevices( '%' ),
	imageCaptionPaddingDesktop: { ...noRoom, right: '27', left: '3' },
	imageCaptionPaddingTablet: { ...noRoom, right: '26', left: '3' },
	imageCaptionPaddingMobile: { ...noRoom, right: '20', left: '5' },

	navigationArrowDirection: 'column',
	navigationArrowPositionType: 'inside',
	navigationArrowPosition: 'top-right',
	navigationArrowPositionTopOffset: allDevices( '0' ),
	navigationArrowPositionTopOffsetUnits: allDevices( 'px' ),
	navigationArrowPositionRightOffset: allDevices( '0' ),
	navigationArrowPositionRightOffsetUnits: allDevices( 'px' ),
	// For somebody who moves them outside.
	navigationArrowPositionOutsidePadding: {
		Desktop: '132',
		Tablet: '132',
		Mobile: '92',
	},
	navigationArrowGap: { Desktop: '60', Tablet: '60', Mobile: '10' },
	navigationArrowWidth: { Desktop: '44', Tablet: '44', Mobile: '84' },
	navigationArrowHeight: { Desktop: '120', Tablet: '120', Mobile: '44' },
	navigationArrowColor: ink,
	navigationArrowColorHover: '#ffffff',
	navigationArrowNormalClassicColor: '',
	navigationArrowHoverClassicColor: ink,
	navigationArrowDesktopBorderRadius: box( '22' ),
	navigationArrowTabletBorderRadius: box( '22' ),
	navigationArrowMobileBorderRadius: box( '22' ),

	paginationType: 'fraction',
	paginationOutsideOffset: allDevices( '0' ),
	paginationFractionColor: ink,
	paginationFractionFontSize: allDevices( '15' ),
	paginationFractionFontWeight: '600',
	// For somebody who takes another type.
	paginationNormalDotsBgColor: ink,
	paginationActiveDotsBgColor: ink,
	paginationProgressbarBGActiveColor: ink,
};

/**
 * Picker thumbnail: three wide strips with a dark left end and a line of text,
 * and two tall outlined arrows beside them.
 *
 * @return SVG.
 */
const HorizonPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect x="4" y="6" width="112" height="78" fill="#d5e0e5" />
		<path d="M9 11h90v21H9zM9 35h90v21H9zM9 59h90v21H9z" fill="#8fa9b5" />
		<path
			d="m9 32 22-13 20 9 18-12 30 14v2zM9 56l30-8 24 5 36-9v12zM9 80l18-12 16 7 24-10 32 13v2z"
			fill="#64828f"
		/>
		<path d="M9 11h34v21H9zM9 35h34v21H9zM9 59h34v21H9z" fill="#14303c" />
		<path
			d="M14 21.5h22M14 45.5h18M14 69.5h24"
			stroke="#fff"
			strokeWidth="2"
		/>
		<rect
			x="103.5"
			y="11.5"
			width="9"
			height="22"
			rx="4.5"
			stroke="#14303c"
		/>
		<rect
			x="103.5"
			y="57.5"
			width="9"
			height="22"
			rx="4.5"
			stroke="#14303c"
		/>
		<path d="m106 23.5 2-2 2 2M106 67.5l2 2 2-2" stroke="#14303c" />
	</svg>
);

const presetHorizon: Preset = {
	value: 'horizon',
	label: __( 'Horizon', 'gslider-blocks' ),
	description: __(
		'Three wide strips on top of each other that move up and down.',
		'gslider-blocks'
	),
	preview: <HorizonPreview />,
	styles: horizonStyles,
	attributes: presetAttributes( horizonStyles ),
};

export default presetHorizon;
