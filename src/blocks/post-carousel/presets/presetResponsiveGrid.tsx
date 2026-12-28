import { __ } from '@wordpress/i18n';
import { DEFAULT_POST_CAROUSEL_CONTENT_ORDER } from '../content-order';
import type { Preset, PresetStyles } from '../types';

export const responsiveGridStyles: PresetStyles = {
	postLayoutMode: 'classic',
	presetStyle: 'responsive-grid',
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
		Mobile: 1.2,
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
	carouselMode: 'mobile-only',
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
	postCardBorderColor: '#e2e8f0',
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
		Desktop: '18',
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
	postTitleNormalClassicColor: '#0f172a',
	postTitleHoverClassicColor: '#6d28d9',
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
	postExcerptColor: '#45464d',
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
	authorNameColor: '#0f172a',
	postDateColor: '#45464d',
	postCategoryColor: '#6d28d9',
	postCategoryColorHover: '#5b21b6',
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
	readMoreButtonNormalClassicColor: '#6d28d9',
	readMoreButtonHoverBackgroundType: 'classic',
	readMoreButtonHoverClassicColor: '#5b21b6',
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

const ResponsiveGridPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		{ [ 8, 44, 80 ].map( ( x ) => (
			<g key={ x }>
				<rect
					x={ x }
					y="8"
					width="32"
					height="34"
					rx="4"
					fill="#ffffff"
					stroke="#e2e8f0"
				/>
				<rect
					x={ x + 3 }
					y="11"
					width="26"
					height="14"
					rx="2"
					fill="#ede9fe"
				/>
				<rect
					x={ x + 3 }
					y="29"
					width="22"
					height="3.5"
					rx="1.75"
					fill="#0f172a"
				/>
				<rect
					x={ x + 3 }
					y="35"
					width="12"
					height="3.5"
					rx="1.75"
					fill="#6d28d9"
				/>
			</g>
		) ) }
		{ [ 8, 44, 80 ].map( ( x ) => (
			<g key={ x }>
				<rect
					x={ x }
					y="48"
					width="32"
					height="34"
					rx="4"
					fill="#ffffff"
					stroke="#e2e8f0"
				/>
				<rect
					x={ x + 3 }
					y="51"
					width="26"
					height="14"
					rx="2"
					fill="#ddd6fe"
				/>
				<rect
					x={ x + 3 }
					y="69"
					width="22"
					height="3.5"
					rx="1.75"
					fill="#0f172a"
				/>
				<rect
					x={ x + 3 }
					y="75"
					width="12"
					height="3.5"
					rx="1.75"
					fill="#6d28d9"
				/>
			</g>
		) ) }
	</svg>
);

const presetResponsiveGrid: Preset = {
	value: 'responsive-grid',
	label: __( 'Responsive Grid', 'gslider-blocks' ),
	description: __(
		'Your latest posts in a card grid on desktop that turns into a swipeable carousel on tablets and phones.',
		'gslider-blocks'
	),
	preview: <ResponsiveGridPreview />,
	styles: responsiveGridStyles,
	attributes: Object.entries( responsiveGridStyles ).map(
		( [ label, value ] ) => ( { label, value } )
	),
};

export default presetResponsiveGrid;
