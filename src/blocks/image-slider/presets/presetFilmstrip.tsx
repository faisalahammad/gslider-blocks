import { __ } from '@wordpress/i18n';
import { allDevices, baseStyles, box, presetAttributes } from './baseStyles';
import type { Preset, PresetStyles } from './baseStyles';

const amber = '#f4ad42';
const amberDark = '#4a3818';
const film = '#0a0a0a';
const captionPadding = { top: '8', right: '10', bottom: '8', left: '10' };

/**
 * A strip of film to push along: whole pictures of one height, almost touching,
 * with frame numbers above and a line with two arrows below. What no setting can
 * say is in `styles/_preset-filmstrip.scss`.
 */
export const filmstripStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'filmstrip',

	carouselAutoWidth: allDevices( true ),
	carouselPerColumnGap: allDevices( 6 ),
	centerFewSlides: true,
	freeMode: true,
	// A loop moves the slides in the page, and the frame numbers with them.
	infiniteLoop: false,
	speed: allDevices( 600 ),
	autoplayProgressColor: amber,

	layoutHeight: { Desktop: '380', Tablet: '310', Mobile: '270' },
	imageBorderRadiusDesktop: box( '3' ),
	imageBorderRadiusTablet: box( '3' ),
	imageBorderRadiusMobile: box( '3' ),

	showCaption: allDevices( true ),
	imageCaptionPosition: 'below',
	imageCaptionFontSize: allDevices( '12' ),
	imageCaptionFontWeight: '500',
	imageCaptionLetterSpacing: allDevices( '1.2' ),
	imageCaptionTextTransform: 'uppercase',
	imageCaptionColor: amber,
	imageCaptionNormalClassicColor: '#00000000',
	imageCaptionPaddingDesktop: captionPadding,
	imageCaptionPaddingTablet: captionPadding,
	imageCaptionPaddingMobile: captionPadding,

	// Beside the line.
	navigationArrowPositionType: 'outside',
	navigationArrowPosition: 'bottom-right',
	navigationArrowPositionRightOffset: {
		Desktop: '14',
		Tablet: '14',
		Mobile: '4',
	},
	navigationArrowPositionRightOffsetUnits: allDevices( 'px' ),
	navigationArrowPositionBottomOffset: allDevices( '12' ),
	navigationArrowPositionBottomOffsetUnits: allDevices( 'px' ),
	navigationArrowPositionOutsidePadding: allDevices( '62' ),
	navigationArrowGap: allDevices( '0' ),
	navigationArrowsIconSwitcher: true,
	navigationArrowsIconLeft: 'arrow-left-long',
	navigationArrowsIconRight: 'arrow-right-long',
	navigationArrowWidth: allDevices( '44' ),
	navigationArrowHeight: allDevices( '44' ),
	navigationArrowSize: allDevices( '26' ),
	navigationArrowColor: amber,
	navigationArrowColorHover: '#ffffff',
	navigationArrowNormalClassicColor: '',
	navigationArrowHoverClassicColor: '',

	paginationType: 'progressbar',
	paginationOutsideOffset: allDevices( '0' ),
	paginationProgressbarHeight: allDevices( '2' ),
	paginationProgressbarBGColor: amberDark,
	paginationProgressbarBGActiveColor: amber,
	// For somebody who takes another type.
	paginationFractionColor: amber,
	paginationNormalDotsBgColor: '#8a6a35',
	paginationActiveDotsBgColor: amber,

	globalNormalClassicColor: film,
};

/**
 * Picker thumbnail: a black strip with pictures of three widths, small marks
 * above them, and a line with two arrows below.
 *
 * @return SVG.
 */
const FilmstripPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect x="4" y="6" width="112" height="78" fill="#0a0a0a" />
		<path
			d="M4 20h23a1 1 0 0 1 1 1v38a1 1 0 0 1-1 1H4zM31 20h50a1 1 0 0 1 1 1v38a1 1 0 0 1-1 1H31a1 1 0 0 1-1-1V21a1 1 0 0 1 1-1zM85 20h31v40H85a1 1 0 0 1-1-1V21a1 1 0 0 1 1-1z"
			fill="#8c8c8c"
		/>
		<path
			d="m4 48 8-9 7 7 4-3 5 5v11a1 1 0 0 1-1 1H4zM30 50l15-15 12 12 8-6 17 13v5a1 1 0 0 1-1 1H31a1 1 0 0 1-1-1zM84 50l13-12 10 9 9-5v18H85a1 1 0 0 1-1-1z"
			fill="#565656"
		/>
		<path
			d="M7 14.5h4M21 14.5h4M33 14.5h4M75 14.5h4M87 14.5h4"
			stroke="#f4ad42"
			strokeWidth="2"
		/>
		<path d="M10 73h76" stroke="#4a3818" strokeWidth="1.5" />
		<path d="M10 73h22" stroke="#f4ad42" strokeWidth="1.5" />
		<path
			d="M99 73h-7m2.5-2.5L92 73l2.5 2.5M103 73h7m-2.5-2.5L110 73l-2.5 2.5"
			stroke="#f4ad42"
		/>
	</svg>
);

const presetFilmstrip: Preset = {
	value: 'filmstrip',
	label: __( 'Filmstrip', 'gslider-blocks' ),
	description: __(
		'A strip of film to push along, with frame numbers.',
		'gslider-blocks'
	),
	preview: <FilmstripPreview />,
	styles: filmstripStyles,
	attributes: presetAttributes( filmstripStyles ),
};

export default presetFilmstrip;
