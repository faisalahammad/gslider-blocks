import { __ } from '@wordpress/i18n';
import { allDevices, baseStyles, box, presetAttributes } from './baseStyles';
import type { Preset, PresetStyles } from './baseStyles';

const noColor = '#00000000';
const buttonPadding = { ...box( '0' ), top: '10', bottom: '10' };
const notchPadding = { ...box( '4' ), top: '30', bottom: '18' };
const notchButton = { top: '12', bottom: '12', left: '24', right: '24' };

/**
 * What the layouts share: a wide picture that plays on its own, with a very large
 * line of text and a link.
 */
const sharedStyles: PresetStyles = {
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
	textEntrance: 'rise',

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
 * The layout "Chapters": below the headline a row with the name of every picture,
 * and a line at each that fills while the picture shows. The next picture is
 * drawn over the one before it. More is in `styles/_hero-chapters.scss`.
 */
export const heroStyles: PresetStyles = {
	...sharedStyles,
	presetLayout: 'chapters',

	carouselEffect: 'curtain',
	speed: { Desktop: 1100, Tablet: 1000, Mobile: 800 },
	autoplayProgressHeight: allDevices( 2 ),

	layoutHeight: { Desktop: '680', Tablet: '560', Mobile: '' },
	imageAspectRatio: { Desktop: '', Tablet: '', Mobile: '2/3' },

	imageCaptionFontSize: { Desktop: '88', Tablet: '64', Mobile: '46' },
	imageCaptionFontWeight: '500',
	imageCaptionLineHeight: { Desktop: '88', Tablet: '64', Mobile: '47' },
	imageCaptionLetterSpacing: {
		Desktop: '-3',
		Tablet: '-2.2',
		Mobile: '-1.5',
	},
	imageCaptionPaddingDesktop: {
		top: '96',
		bottom: '144',
		left: '56',
		right: '260',
	},
	imageCaptionPaddingTablet: {
		top: '88',
		bottom: '136',
		left: '36',
		right: '230',
	},
	imageCaptionPaddingMobile: { ...box( '20' ), top: '84', bottom: '92' },

	navigationArrowsIconSwitcher: false,
	navigationArrowPositionRightOffset: {
		Desktop: '56',
		Tablet: '36',
		Mobile: '16',
	},
	navigationArrowPositionBottomOffset: {
		Desktop: '146',
		Tablet: '138',
		Mobile: '92',
	},
	navigationArrowGap: { Desktop: '10', Tablet: '10', Mobile: '8' },
	navigationArrowWidth: { Desktop: '48', Tablet: '48', Mobile: '44' },
	navigationArrowHeight: { Desktop: '48', Tablet: '48', Mobile: '44' },
	navigationArrowSize: allDevices( '16' ),
	navigationArrowColorHover: '#14181a',
	navigationArrowNormalClassicColor: '#14181a52',
	navigationArrowHoverClassicColor: '#ffffff',

	paginationType: 'names',
	paginationPositionType: 'outside',
	paginationFractionFontSize: allDevices( '14' ),
	paginationFractionLineHeight: allDevices( '19' ),
};

/**
 * The layout "Notch": the text stands in a corner that is cut out of the picture,
 * and the arrows in the one across from it. So the text is on the page itself and
 * has its color. The next picture rises from below. The shape of the picture is
 * in `styles/_hero-notch.scss`.
 */
export const heroNotchStyles: PresetStyles = {
	...sharedStyles,
	presetLayout: 'notch',

	carouselEffect: 'rise',
	speed: { Desktop: 1000, Tablet: 900, Mobile: 750 },
	autoplayProgressColor: '',
	autoplayProgressHeight: allDevices( 2 ),
	kenBurnsEffect: 'none',

	layoutHeight: { Desktop: '680', Tablet: '540', Mobile: '' },
	imageAspectRatio: { Desktop: '', Tablet: '', Mobile: '2/3' },
	globalNormalClassicColor: '',

	imageCaptionGradient: false,
	imageCaptionColor: '',
	imageCaptionFontSize: { Desktop: '62', Tablet: '42', Mobile: '38' },
	imageCaptionFontWeight: '500',
	imageCaptionLineHeight: { Desktop: '62', Tablet: '43', Mobile: '39' },
	imageCaptionLetterSpacing: {
		Desktop: '-2.2',
		Tablet: '-1.4',
		Mobile: '-1.2',
	},
	imageCaptionPaddingDesktop: notchPadding,
	imageCaptionPaddingTablet: notchPadding,
	imageCaptionPaddingMobile: { ...notchPadding, top: '22' },

	imageButtonFontSize: allDevices( '15' ),
	imageButtonTextDecoration: 'none',
	imageButtonBgColor: '#14181a',
	imageButtonBgColorHover: '#3a4247',
	imageButtonPaddingDesktop: notchButton,
	imageButtonPaddingTablet: notchButton,
	imageButtonPaddingMobile: notchButton,

	navigationArrowsIconSwitcher: false,
	navigationArrowPosition: 'top-right',
	navigationArrowPositionTopOffset: allDevices( '0' ),
	navigationArrowPositionTopOffsetUnits: allDevices( 'px' ),
	navigationArrowPositionRightOffset: allDevices( '0' ),
	navigationArrowPositionBottomOffset: allDevices( '' ),
	navigationArrowPositionBottomOffsetUnits: allDevices( '%' ),
	navigationArrowGap: allDevices( '8' ),
	navigationArrowWidth: allDevices( '48' ),
	navigationArrowHeight: allDevices( '48' ),
	navigationArrowSize: allDevices( '16' ),
	navigationArrowColor: '',
	navigationArrowColorHover: '#ffffff',
	navigationArrowNormalClassicColor: noColor,
	navigationArrowHoverClassicColor: '#14181a',

	paginationFractionColor: '',
	paginationFractionFontSize: allDevices( '14' ),
	paginationNormalDotsBgColor: '',
	paginationActiveDotsBgColor: '',
};

/**
 * The layout "Slices": the picture hangs over a few upright panels, and the next
 * one is pushed up through them. The text stands on the wide panel, the buttons
 * on the narrow one. More is in `styles/_hero-slices.scss`.
 */
export const heroSlicesStyles: PresetStyles = {
	...sharedStyles,
	presetLayout: 'slices',

	carouselEffect: 'slices',
	speed: { Desktop: 1200, Tablet: 1100, Mobile: 950 },
	showAutoplayProgress: false,
	autoplayProgressColor: '',
	kenBurnsEffect: 'none',

	layoutHeight: { Desktop: '620', Tablet: '560', Mobile: '' },
	imageAspectRatio: { Desktop: '', Tablet: '', Mobile: '2/3' },
	globalNormalClassicColor: '',

	imageCaptionFontSize: { Desktop: '34', Tablet: '29', Mobile: '23' },
	imageCaptionFontWeight: '500',
	imageCaptionLineHeight: { Desktop: '40', Tablet: '34', Mobile: '27' },
	imageCaptionLetterSpacing: {
		Desktop: '-1',
		Tablet: '-0.8',
		Mobile: '-0.6',
	},
	imageCaptionPaddingDesktop: { ...box( '32' ), top: '24', bottom: '60' },
	imageCaptionPaddingTablet: { ...box( '26' ), top: '24', bottom: '60' },
	imageCaptionPaddingMobile: { ...box( '18' ), bottom: '46' },

	imageButtonFontSize: allDevices( '15' ),
	imageButtonFontWeight: '600',

	navigationArrowDirection: 'column',
	navigationArrowPositionRightOffset: {
		Desktop: '24',
		Tablet: '20',
		Mobile: '12',
	},
	navigationArrowPositionBottomOffset: {
		Desktop: '24',
		Tablet: '24',
		Mobile: '14',
	},
	navigationArrowGap: { Desktop: '8', Tablet: '8', Mobile: '6' },
	navigationArrowWidth: { Desktop: '48', Tablet: '48', Mobile: '44' },
	navigationArrowHeight: { Desktop: '48', Tablet: '48', Mobile: '44' },
	navigationArrowSize: allDevices( '18' ),
	navigationArrowColor: '#15181b',
	navigationArrowNormalClassicColor: '#ffffff',
	navigationArrowHoverClassicColor: '#e4e6e8',

	paginationFractionFontSize: allDevices( '13' ),
};

/**
 * Picker thumbnail: one dark picture with two large lines of text, and a row of
 * names, each with a line above it. One line is filled in part.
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
			<rect x="11" y="38" width="56" height="7" />
			<rect x="11" y="48" width="38" height="7" />
			<path d="M11 64h14v1.5H11z" />
			<path d="M11 69h15v2H11z" />
			<g opacity="0.5">
				<path d="M25 64h8v1.5h-8zM36.5 64h22v1.5h-22zM62 64h22v1.5H62zM87.5 64h22v1.5h-22z" />
				<path d="M36.5 69h17v2h-17zM62 69h12v2H62zM87.5 69h18v2h-18z" />
			</g>
		</g>
		<g stroke="#ffffff">
			<circle cx="92" cy="51" r="5" />
			<circle cx="104.5" cy="51" r="5" />
		</g>
	</svg>
);

const presetHero: Preset = {
	value: 'hero',
	label: __( 'Hero', 'gslider-blocks' ),
	description: __(
		'One wide picture with a very large headline. It plays on its own. Choose its layout below.',
		'gslider-blocks'
	),
	preview: <HeroPreview />,
	layouts: [
		{
			value: 'chapters',
			label: __( 'Chapters', 'gslider-blocks' ),
			styles: heroStyles,
		},
		{
			value: 'notch',
			label: __( 'Notch', 'gslider-blocks' ),
			styles: heroNotchStyles,
		},
		{
			value: 'slices',
			label: __( 'Slices', 'gslider-blocks' ),
			styles: heroSlicesStyles,
		},
	],
	styles: heroStyles,
	attributes: presetAttributes( heroStyles ),
};

export default presetHero;
