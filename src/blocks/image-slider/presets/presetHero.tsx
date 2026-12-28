import { __ } from '@wordpress/i18n';
import { allDevices, baseStyles, box, presetAttributes } from './baseStyles';
import type { Preset, PresetStyles } from './baseStyles';

const noColor = '#00000000';
const buttonPadding = { ...box( '0' ), top: '10', bottom: '10' };

/**
 * One wide picture that plays on its own, with a very large line of text on a
 * dark fade. What no setting can say is in `styles/_preset-hero.scss`.
 */
export const heroStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'hero',

	carouselEffect: 'fade',
	speed: allDevices( 700 ),
	autoplay: true,
	autoplayDelay: allDevices( 6000 ),
	pauseOnHover: true,
	showPlayPause: true,
	showAutoplayProgress: true,
	autoplayProgressColor: '#ffffff',
	autoplayProgressHeight: allDevices( 4 ),
	kenBurnsEffect: 'in',
	kenBurnsScale: allDevices( 1.1 ),

	layoutHeight: { Desktop: '640', Tablet: '520', Mobile: '' },
	imageAspectRatio: { Desktop: '', Tablet: '', Mobile: '3/4' },
	imageFit: allDevices( 'cover' ),
	globalNormalClassicColor: '#14181a',

	// The wide side of the padding keeps the text away from the arrows.
	showCaption: allDevices( true ),
	imageCaptionGradient: true,
	imageCaptionFontSize: { Desktop: '60', Tablet: '46', Mobile: '36' },
	imageCaptionFontWeight: '300',
	imageCaptionLineHeight: { Desktop: '62', Tablet: '48', Mobile: '38' },
	imageCaptionLetterSpacing: {
		Desktop: '-1.5',
		Tablet: '-1.2',
		Mobile: '-0.9',
	},
	imageCaptionNormalClassicColor: noColor,
	imageCaptionPaddingDesktop: {
		top: '40',
		bottom: '56',
		left: '56',
		right: '224',
	},
	imageCaptionPaddingTablet: {
		top: '30',
		bottom: '36',
		left: '36',
		right: '200',
	},
	imageCaptionPaddingMobile: { ...box( '20' ), bottom: '78' },

	// A plain link below the text.
	enableSlideButtons: true,
	imageButtonFontSize: allDevices( '16' ),
	imageButtonFontWeight: '500',
	imageButtonTextDecoration: 'underline',
	imageButtonColor: '#ffffff',
	imageButtonColorHover: '#ffffff',
	imageButtonBgColor: noColor,
	imageButtonBgColorHover: noColor,
	imageButtonPaddingDesktop: buttonPadding,
	imageButtonPaddingTablet: buttonPadding,
	imageButtonPaddingMobile: buttonPadding,

	navigationArrowsIconSwitcher: true,
	navigationArrowsIconLeft: 'arrow-left-long',
	navigationArrowsIconRight: 'arrow-right-long',
	navigationArrowPosition: 'bottom-right',
	navigationArrowPositionRightOffset: {
		Desktop: '44',
		Tablet: '22',
		Mobile: '6',
	},
	navigationArrowPositionRightOffsetUnits: allDevices( 'px' ),
	navigationArrowPositionBottomOffset: {
		Desktop: '48',
		Tablet: '32',
		Mobile: '16',
	},
	navigationArrowPositionBottomOffsetUnits: allDevices( 'px' ),
	navigationArrowGap: allDevices( '0' ),
	navigationArrowWidth: allDevices( '56' ),
	navigationArrowHeight: allDevices( '44' ),
	navigationArrowSize: allDevices( '28' ),
	navigationArrowColor: '#ffffff',
	navigationArrowNormalClassicColor: '',
	navigationArrowHoverClassicColor: '',

	paginationType: 'fraction',
	paginationPositionType: 'inside',
	paginationFractionColor: '#ffffff',
	paginationFractionFontSize: allDevices( '15' ),
	paginationNormalDotsBgColor: '#ffffff',
	paginationActiveDotsBgColor: '#ffffff',
};

/**
 * Picker thumbnail: one dark picture with two large lines of text, a link and
 * the line that shows the time left.
 *
 * @return SVG.
 */
const HeroPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect x="4" y="12" width="112" height="66" fill="#4a535c" />
		<path d="M4 50 30 34l22 14 26-22 38 22v30H4z" fill="#23292e" />
		<g fill="#ffffff">
			<rect x="12" y="46" width="52" height="6" />
			<rect x="12" y="55" width="38" height="6" />
			<rect x="12" y="66" width="18" height="1.5" />
			<rect x="4" y="76" width="37" height="2" />
		</g>
		<g stroke="#ffffff">
			<path d="M99 67h-9m2.5-2.5L90 67l2.5 2.5" />
			<path d="M102 67h9m-2.5-2.5L111 67l-2.5 2.5" />
		</g>
	</svg>
);

const presetHero: Preset = {
	value: 'hero',
	label: __( 'Hero', 'gslider-blocks' ),
	description: __(
		'One wide picture with a very large headline and a link. It plays on its own.',
		'gslider-blocks'
	),
	preview: <HeroPreview />,
	styles: heroStyles,
	attributes: presetAttributes( heroStyles ),
};

export default presetHero;
