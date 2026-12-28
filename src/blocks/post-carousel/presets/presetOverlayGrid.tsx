import { __ } from '@wordpress/i18n';
import { DEFAULT_POST_CAROUSEL_CONTENT_ORDER } from '../content-order';
import type { Preset, PresetStyles } from '../types';

export const overlayGridStyles: PresetStyles = {
	postLayoutMode: 'grid',
	presetStyle: 'overlay-grid',
	enableSpotlight: false,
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
	equalHeight: true,
	contentOrder: [ ...DEFAULT_POST_CAROUSEL_CONTENT_ORDER ],
	enableTaxonomyBadgeOverlay: true,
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
		Desktop: 1,
		Tablet: 1,
		Mobile: 1,
	},
	carouselPerColumnGap: {
		Desktop: 24,
		Tablet: 20,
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
	imageHeight: {
		Desktop: '',
		Tablet: '',
		Mobile: '',
	},
	postCardNormalBackgroundType: 'classic',
	postCardNormalClassicColor: '',
	postCardPaddingDesktop: {
		top: '',
		right: '',
		bottom: '',
		left: '',
	},
	postCardBorder: 'none',
	postCardBorderDesktop: {
		top: '',
		right: '',
		bottom: '',
		left: '',
	},
	postCardBorderColor: '',
	postCardBorderRadiusDesktop: {
		top: '14',
		right: '14',
		bottom: '14',
		left: '14',
	},
	postCardBoxShadowCssValue: '',
	postCardBoxShadowHoverCssValue: '',
	postTitleFontFamily: '',
	postTitleFontSize: {
		Desktop: '28',
		Tablet: '24',
		Mobile: '22',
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
	postTitleNormalClassicColor: '#ffffff',
	postTitleHoverClassicColor: '#e2e8f0',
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
	postExcerptColor: 'rgba(255, 255, 255, 0.88)',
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
	authorNameColor: '#ffffff',
	postDateColor: 'rgba(255, 255, 255, 0.8)',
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
	readMoreButtonColor: '#111c2d',
	readMoreButtonColorHover: '#111c2d',
	readMoreButtonIconColor: '#111c2d',
	readMoreButtonIconColorHover: '#111c2d',
	readMoreButtonNormalBackgroundType: 'classic',
	readMoreButtonNormalClassicColor: '#ffffff',
	readMoreButtonHoverBackgroundType: 'classic',
	readMoreButtonHoverClassicColor: '#e2e8f0',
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

const OverlayGridPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect x="6" y="10" width="56" height="70" rx="5" fill="#93c5fd" />
		<rect x="65" y="10" width="23" height="33.5" rx="4" fill="#a5b4fc" />
		<rect x="91" y="10" width="23" height="33.5" rx="4" fill="#fca5a5" />
		<rect x="65" y="46.5" width="23" height="33.5" rx="4" fill="#86efac" />
		<rect x="91" y="46.5" width="23" height="33.5" rx="4" fill="#fcd34d" />
		<rect
			x="6"
			y="52"
			width="56"
			height="28"
			rx="5"
			fill="#0f172a"
			fillOpacity="0.55"
		/>
		<rect x="11" y="60" width="40" height="5" rx="2.5" fill="#ffffff" />
		<rect
			x="11"
			y="69"
			width="28"
			height="4"
			rx="2"
			fill="#e2e8f0"
			fillOpacity="0.85"
		/>
		<rect x="68" y="35" width="17" height="3" rx="1.5" fill="#ffffff" />
		<rect x="94" y="35" width="17" height="3" rx="1.5" fill="#ffffff" />
		<rect x="68" y="71.5" width="17" height="3" rx="1.5" fill="#ffffff" />
		<rect x="94" y="71.5" width="17" height="3" rx="1.5" fill="#ffffff" />
	</svg>
);

const presetOverlayGrid: Preset = {
	value: 'overlay-grid',
	label: __( 'Overlay Grid', 'gslider-blocks' ),
	description: __(
		'A front page that turns: pages of one large and four small photo tiles with the text over a dark scrim. Small tiles show the title and date.',
		'gslider-blocks'
	),
	preview: <OverlayGridPreview />,
	styles: overlayGridStyles,
	attributes: Object.entries( overlayGridStyles ).map(
		( [ label, value ] ) => ( { label, value } )
	),
};

export default presetOverlayGrid;
