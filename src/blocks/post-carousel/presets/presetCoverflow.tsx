import { __ } from '@wordpress/i18n';
import { DEFAULT_POST_CAROUSEL_CONTENT_ORDER } from '../content-order';
import type { Preset, PresetStyles } from '../types';

export const coverflowStyles: PresetStyles = {
	postLayoutMode: 'classic',
	presetStyle: 'coverflow',
	enableSpotlight: true,
	spotlightScaleSide: 0.96,
	spotlightOpacitySide: 0.8,
	heroHeightDesktop: 520,
	heroHeightTablet: 420,
	heroHeightMobile: 400,
	heroContentAlignment: 'bottom-left',
	newsroomMainWidth: 65,
	newsroomQueuePosition: 'right',
	horizontalMediaWidth: 45,
	horizontalMediaPosition: 'left',
	overlayGradientScrim:
		'linear-gradient(to top, rgba(0, 0, 0, 0.88) 0%, rgba(0, 0, 0, 0.64) 50%, rgba(0, 0, 0, 0.55) 88%, rgba(0, 0, 0, 0.2) 100%)',
	overlayScrimHeight: 75,
	timelineStemColor: '#e2e8f0',
	timelineStemThickness: 2,
	timelineDotSize: 16,
	timelineDotColor: '#007cba',
	timelineDatePosition: 'above',
	gridTileGap: {
		Desktop: 16,
		Tablet: 12,
		Mobile: 10,
	},
	gridPageShape: '1-4',
	carouselPerColumn: {
		Desktop: 3,
		Tablet: 2,
		Mobile: 1,
	},
	carouselPerColumnGap: {
		Desktop: 24,
		Tablet: 20,
		Mobile: 16,
	},
	carouselEffect: 'coverflow',
	speed: {
		Desktop: 800,
		Tablet: 800,
		Mobile: 800,
	},
	infiniteLoop: true,
	carouselMode: 'carousel',
	marqueeSpeed: 6000,
	autoplay: false,
	autoplayDelay: {
		Desktop: 5000,
		Tablet: 5000,
		Mobile: 5000,
	},
	pauseOnHover: true,
	showAutoplayProgress: false,
	paginationType: 'bullets',
	equalHeight: true,
	contentOrder: [ ...DEFAULT_POST_CAROUSEL_CONTENT_ORDER ],
	enableTaxonomyBadgeOverlay: true,
	imageHeight: {
		Desktop: '',
		Tablet: '',
		Mobile: '',
	},
	postCardNormalBackgroundType: 'classic',
	postCardNormalClassicColor: '#ffffff',
	postCardPaddingDesktop: {
		top: '16',
		right: '16',
		bottom: '16',
		left: '16',
	},
	postCardBorder: 'solid',
	postCardBorderDesktop: {
		top: '1',
		right: '1',
		bottom: '1',
		left: '1',
	},
	postCardBorderColor: '#f1e5d1',
	postCardBorderRadiusDesktop: {
		top: '16',
		right: '16',
		bottom: '16',
		left: '16',
	},
	postCardBoxShadowCssValue: '',
	postCardBoxShadowHoverCssValue: '',
	postTitleFontFamily: '',
	postTitleFontSize: {
		Desktop: '19',
		Tablet: '18',
		Mobile: '18',
	},
	postTitleFontWeight: '600',
	postTitleLineHeight: {
		Desktop: '',
		Tablet: '',
		Mobile: '',
	},
	postTitleLineHeightUnits: {
		Desktop: 'px',
		Tablet: 'px',
		Mobile: 'px',
	},
	postTitleNormalBackgroundType: 'classic',
	postTitleNormalClassicColor: '#1c1917',
	postTitleHoverClassicColor: '#b45309',
	postTitleDesktopMargin: {
		top: '',
		right: '',
		bottom: '',
		left: '',
	},
	postExcerptFontSize: {
		Desktop: '16',
		Tablet: '16',
		Mobile: '16',
	},
	postExcerptColor: '#57534e',
	postExcerptLineHeight: {
		Desktop: '',
		Tablet: '',
		Mobile: '',
	},
	postExcerptLineHeightUnits: {
		Desktop: 'px',
		Tablet: 'px',
		Mobile: 'px',
	},
	postExcerptDesktopMargin: {
		top: '',
		right: '',
		bottom: '',
		left: '',
	},
	authorNameColor: '#1c1917',
	postDateColor: '#57534e',
	postCategoryColor: '',
	postCategoryColorHover: '',
	postCategoryFontSize: {
		Desktop: '13',
		Tablet: '13',
		Mobile: '13',
	},
	postCategoryFontWeight: '',
	postCategoryTextTransform: '',
	postCategoryLetterSpacing: {
		Desktop: '',
		Tablet: '',
		Mobile: '',
	},
	readMoreButtonWidth: 'inline',
	readMoreButtonColor: '#ffffff',
	readMoreButtonColorHover: '#ffffff',
	readMoreButtonIconColor: '#ffffff',
	readMoreButtonIconColorHover: '#ffffff',
	readMoreButtonNormalBackgroundType: 'classic',
	readMoreButtonNormalClassicColor: '#b45309',
	readMoreButtonHoverBackgroundType: 'classic',
	readMoreButtonHoverClassicColor: '#92400e',
	readMoreButtonTextDecoration: 'none',
	readMoreButtonDesktopPadding: {
		top: '',
		right: '',
		bottom: '',
		left: '',
	},
	readMoreButtonDesktopBorderRadius: {
		top: '8',
		right: '8',
		bottom: '8',
		left: '8',
	},
	readMoreButtonBoxShadowCssValue: '',
	readMoreButtonBoxShadowHoverCssValue: '',
	readMoreButtonHoverAnimation: 'none',
};

const CoverflowPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<path d="M6 22 L30 16 L30 74 L6 68 Z" fill="#fffbeb" stroke="#f1e5d1" />
		<path d="M9 25 L27 21 L27 36 L9 38 Z" fill="#fde68a" />
		<path
			d="M114 22 L90 16 L90 74 L114 68 Z"
			fill="#fffbeb"
			stroke="#f1e5d1"
		/>
		<path d="M111 25 L93 21 L93 36 L111 38 Z" fill="#fde68a" />
		<rect
			x="34"
			y="8"
			width="52"
			height="74"
			rx="6"
			fill="#ffffff"
			stroke="#b45309"
			strokeWidth="1.5"
		/>
		<rect x="39" y="13" width="42" height="26" rx="3" fill="#fcd34d" />
		<rect x="39" y="45" width="38" height="5" rx="2" fill="#1c1917" />
		<rect x="39" y="54" width="32" height="3.5" rx="1.75" fill="#a8a29e" />
		<rect x="39" y="68" width="24" height="7" rx="3.5" fill="#b45309" />
	</svg>
);

const presetCoverflow: Preset = {
	value: 'coverflow',
	label: __( 'Coverflow', 'gslider-blocks' ),
	description: __(
		'Three cards with the middle one in front and the side cards turned away in 3D. On phones one card shows.',
		'gslider-blocks'
	),
	preview: <CoverflowPreview />,
	styles: coverflowStyles,
	attributes: Object.entries( coverflowStyles ).map(
		( [ label, value ] ) => ( { label, value } )
	),
};

export default presetCoverflow;
