import { __ } from '@wordpress/i18n';
import { allDevices, baseStyles, box, presetAttributes } from './baseStyles';
import type { Preset, PresetStyles } from './baseStyles';

const olive = '#41401f';
const cream = '#f8f0e2';
const flat = box( '0' );
// Top left, top right, bottom right, bottom left.
const arch = { top: '999', right: '999', bottom: '0', left: '0' };
const captionPadding = { ...flat, top: '26' };
const roomPadding = { ...flat, top: '66', bottom: '26' };

/**
 * Pictures in tall arches on one ground line. The middle one is larger, with a
 * fine line around it and its text between two arrows below. What no setting
 * can say is in `styles/_preset-arches.scss`.
 */
export const archesStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'arches',

	carouselPerColumn: { Desktop: 4.2, Tablet: 3, Mobile: 1.7 },
	carouselPerColumnGap: { Desktop: 26, Tablet: 18, Mobile: 6 },
	centeredSlides: true,
	fillLoop: true,
	autoplayProgressColor: olive,

	imageAspectRatio: allDevices( '2/3' ),
	imageFit: allDevices( 'cover' ),
	imageBorderRadiusDesktop: arch,
	imageBorderRadiusTablet: arch,
	imageBorderRadiusMobile: arch,

	showCaption: allDevices( true ),
	imageCaptionPosition: 'below',
	imageCaptionFontSize: { Desktop: '23', Tablet: '23', Mobile: '20' },
	imageCaptionFontWeight: '400',
	imageCaptionLineHeight: { Desktop: '30', Tablet: '30', Mobile: '26' },
	imageCaptionColor: olive,
	imageCaptionNormalClassicColor: '#00000000',
	imageCaptionPaddingDesktop: captionPadding,
	imageCaptionPaddingTablet: captionPadding,
	imageCaptionPaddingMobile: captionPadding,

	// At both sides of the text.
	navigationArrowPosition: 'bottom-center',
	navigationArrowPositionBottomOffset: {
		Desktop: '49',
		Tablet: '49',
		Mobile: '51',
	},
	navigationArrowPositionBottomOffsetUnits: allDevices( 'px' ),
	navigationArrowGap: { Desktop: '470', Tablet: '470', Mobile: '230' },
	navigationArrowsIconSwitcher: true,
	navigationArrowsIconLeft: 'arrow-left-long',
	navigationArrowsIconRight: 'arrow-right-long',
	navigationArrowWidth: allDevices( '44' ),
	navigationArrowHeight: allDevices( '44' ),
	navigationArrowSize: { Desktop: '26', Tablet: '26', Mobile: '24' },
	navigationArrowColor: olive,
	navigationArrowNormalClassicColor: '',
	navigationArrowHoverClassicColor: '#ece0c8',

	// Off, but with the right look for somebody who switches them on.
	showPagination: allDevices( false ),
	paginationPositionType: 'inside',
	paginationFractionColor: olive,
	paginationNormalDotsBgColor: '#8b8a5b',
	paginationActiveDotsBgColor: olive,
	paginationProgressbarBGColor: '#ece0c8',
	paginationProgressbarBGActiveColor: olive,

	globalNormalClassicColor: cream,
	globalPaddingDesktop: roomPadding,
	globalPaddingTablet: roomPadding,
	globalPaddingMobile: { ...flat, top: '48', bottom: '18' },
};

/**
 * Picker thumbnail: a tall arch with a fine line around it between two smaller
 * ones that the edges cut, and a line of text between two arrows below.
 *
 * @return SVG.
 */
const ArchesPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect x="4" y="6" width="112" height="78" fill="#f8f0e2" />
		<path
			d="M4 28.5a13.5 13.5 0 0 1 23 9.5V66H4zM116 28.5A13.5 13.5 0 0 0 93 38v28h23z"
			fill="#c9b98f"
		/>
		<path d="M43 66V34a17 17 0 0 1 34 0v32z" fill="#a9a35f" />
		<path d="M43 66V54l11-9 9 7 6-4 8 6v12z" fill="#6f6d38" />
		<path d="M39.5 66V34a20.5 20.5 0 0 1 41 0v32" stroke="#8b8a5b" />
		<path d="M50 75h20" stroke="#41401f" strokeWidth="2.5" />
		<path d="M40 75h-9m3-3-3 3 3 3M80 75h9m-3-3 3 3-3 3" stroke="#41401f" />
	</svg>
);

const presetArches: Preset = {
	value: 'arches',
	label: __( 'Arches', 'gslider-blocks' ),
	description: __(
		'Tall arches with the middle one standing higher than its neighbors.',
		'gslider-blocks'
	),
	preview: <ArchesPreview />,
	styles: archesStyles,
	attributes: presetAttributes( archesStyles ),
};

export default presetArches;
