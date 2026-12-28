import { __ } from '@wordpress/i18n';
import { DEFAULT_POST_CAROUSEL_CONTENT_ORDER } from '../content-order';
import type { Preset, PresetStyles } from '../types';

export const spotlightCenterStyles: PresetStyles = {
	postLayoutMode: 'classic',
	presetStyle: 'spotlight-center',
	enableSpotlight: true,
	spotlightScaleSide: 0.92,
	spotlightOpacitySide: 0.65,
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
		Desktop: 1.6,
		Tablet: 1.3,
		Mobile: 1,
	},
	carouselPerColumnGap: {
		Desktop: 24,
		Tablet: 18,
		Mobile: 16,
	},
	carouselEffect: 'slide',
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
	postCardNormalClassicColor: '#f8faff',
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
	postCardBorderColor: '#dbe4ff',
	postCardBorderRadiusDesktop: {
		top: '20',
		right: '20',
		bottom: '20',
		left: '20',
	},
	postCardBoxShadowCssValue: '',
	postCardBoxShadowHoverCssValue: '',
	postTitleFontFamily: '',
	postTitleFontSize: {
		Desktop: '22',
		Tablet: '20',
		Mobile: '20',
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
	postTitleNormalClassicColor: '#1e1b4b',
	postTitleHoverClassicColor: '#3730a3',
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
	postExcerptColor: '#475569',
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
	authorNameColor: '#1e1b4b',
	postDateColor: '#475569',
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
	readMoreButtonWidth: 'full',
	readMoreButtonColor: '#ffffff',
	readMoreButtonColorHover: '#ffffff',
	readMoreButtonIconColor: '#ffffff',
	readMoreButtonIconColorHover: '#ffffff',
	readMoreButtonNormalBackgroundType: 'classic',
	readMoreButtonNormalClassicColor: '#4f46e5',
	readMoreButtonHoverBackgroundType: 'classic',
	readMoreButtonHoverClassicColor: '#3730a3',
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

const SpotlightCenterPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<g opacity="0.55">
			<rect
				x="6"
				y="18"
				width="22"
				height="54"
				rx="5"
				fill="#f8faff"
				stroke="#dbe4ff"
			/>
			<rect x="9" y="22" width="16" height="16" rx="3" fill="#c7d2fe" />
			<rect
				x="92"
				y="18"
				width="22"
				height="54"
				rx="5"
				fill="#f8faff"
				stroke="#dbe4ff"
			/>
			<rect x="95" y="22" width="16" height="16" rx="3" fill="#c7d2fe" />
		</g>
		<rect
			x="31"
			y="8"
			width="58"
			height="74"
			rx="8"
			fill="#f8faff"
			stroke="#4f46e5"
			strokeWidth="1.5"
		/>
		<rect x="36" y="13" width="48" height="28" rx="4" fill="#c7d2fe" />
		<rect x="40" y="17" width="16" height="5" rx="2.5" fill="#4f46e5" />
		<rect x="36" y="47" width="44" height="5" rx="2.5" fill="#1e1b4b" />
		<rect x="36" y="56" width="38" height="3.5" rx="1.75" fill="#94a3b8" />
		<rect x="36" y="68" width="48" height="7" rx="3.5" fill="#4f46e5" />
	</svg>
);

const presetSpotlightCenter: Preset = {
	value: 'spotlight-center',
	label: __( 'Centered Spotlight', 'gslider-blocks' ),
	description: __(
		'One post in focus at full size with a soft shadow, and the posts on either side shown smaller and dimmed.',
		'gslider-blocks'
	),
	preview: <SpotlightCenterPreview />,
	styles: spotlightCenterStyles,
	attributes: Object.entries( spotlightCenterStyles ).map(
		( [ label, value ] ) => ( { label, value } )
	),
};

export default presetSpotlightCenter;
