import { __ } from '@wordpress/i18n';
import { allDevices, baseStyles, box, presetAttributes } from './baseStyles';
import type { Preset, PresetStyles } from './baseStyles';

const square = box( '0' );
const captionPadding = { ...square, top: '22' };
const roomPadding = { ...square, top: '44', bottom: '26' };

/**
 * One picture at a time, shown whole in a dark room, with a small line of text
 * and the number below it. What no setting can say is in
 * `styles/_preset-theatre.scss`.
 */
export const theatreStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'theatre',

	carouselEffect: 'fade',
	speed: allDevices( 700 ),
	keyboardNavigation: true,

	layoutHeight: { Desktop: '560', Tablet: '470', Mobile: '' },
	imageAspectRatio: { Desktop: '', Tablet: '', Mobile: '3/4' },
	imageFit: allDevices( 'contain' ),
	imagePaddingDesktop: { ...square, left: '92', right: '92' },
	imagePaddingTablet: { ...square, left: '70', right: '70' },
	imagePaddingMobile: square,

	showCaption: allDevices( true ),
	imageCaptionPosition: 'below',
	imageCaptionFontSize: allDevices( '14' ),
	imageCaptionColor: '#c4c1bb',
	imageCaptionNormalClassicColor: '#00000000',
	imageCaptionLetterSpacing: allDevices( '0.3' ),
	imageCaptionPaddingDesktop: captionPadding,
	imageCaptionPaddingTablet: captionPadding,
	imageCaptionPaddingMobile: {
		top: '18',
		bottom: '0',
		left: '24',
		right: '24',
	},

	// The dark areas beside the picture are the arrows.
	navigationArrowWidth: { Desktop: '84', Tablet: '64', Mobile: '64' },
	navigationArrowHeight: { Desktop: '560', Tablet: '470', Mobile: '44' },
	navigationArrowSize: allDevices( '26' ),
	navigationArrowColor: '#96938e',
	navigationArrowColorHover: '#ffffff',
	navigationArrowNormalClassicColor: '',
	navigationArrowHoverClassicColor: '',
	navigationArrowDesktopBorderRadius: square,
	navigationArrowTabletBorderRadius: square,
	navigationArrowMobileBorderRadius: square,

	paginationType: 'fraction',
	paginationPositionType: 'inside',
	paginationFractionColor: '#96938e',
	paginationFractionFontSize: allDevices( '13' ),
	paginationFractionLetterSpacing: allDevices( '1' ),
	// For an author who changes the number to dots.
	paginationNormalDotsBgColor: '#ffffff',
	paginationActiveDotsBgColor: '#ffffff',

	globalNormalClassicColor: '#0d0d0e',
	globalPaddingDesktop: roomPadding,
	globalPaddingTablet: roomPadding,
	globalPaddingMobile: { ...square, bottom: '18' },
};

/**
 * Picker thumbnail: a tall picture in a dark room, arrows far to the sides,
 * and a line of text with the number below.
 *
 * @return SVG.
 */
const TheatrePreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect x="4" y="6" width="112" height="78" fill="#0d0d0e" />
		<rect x="43" y="12" width="34" height="46" fill="#d9d6d0" />
		<path d="M43 58V46l11-10 9 8 6-5 8 7v12z" fill="#a8a49c" />
		<g stroke="#96938e" strokeWidth="1.5">
			<path d="m14 31-4 4 4 4" />
			<path d="m106 31 4 4-4 4" />
		</g>
		<rect x="47" y="64" width="26" height="2.5" fill="#c4c1bb" />
		<rect x="57" y="73" width="6" height="2.5" fill="#96938e" />
	</svg>
);

const presetTheatre: Preset = {
	value: 'theatre',
	label: __( 'Theatre', 'gslider-blocks' ),
	description: __(
		'A dark room where every picture is shown whole.',
		'gslider-blocks'
	),
	preview: <TheatrePreview />,
	styles: theatreStyles,
	attributes: presetAttributes( theatreStyles ),
};

export default presetTheatre;
