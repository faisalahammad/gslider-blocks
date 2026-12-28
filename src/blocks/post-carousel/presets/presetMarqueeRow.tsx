import { __ } from '@wordpress/i18n';
import { DEFAULT_POST_CAROUSEL_CONTENT_ORDER } from '../content-order';
import type { Preset, PresetStyles } from '../types';

export const marqueeRowStyles: PresetStyles = {
	postLayoutMode: 'classic',
	presetStyle: 'marquee-row',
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
		Desktop: 4,
		Tablet: 3,
		Mobile: 1,
	},
	carouselPerColumnGap: {
		Desktop: 16,
		Tablet: 14,
		Mobile: 12,
	},
	carouselEffect: 'slide',
	speed: {
		Desktop: 800,
		Tablet: 800,
		Mobile: 800,
	},
	infiniteLoop: true,
	carouselMode: 'marquee',
	marqueeSpeed: 7000,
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
		Desktop: '150',
		Tablet: '140',
		Mobile: '170',
	},
	postCardNormalBackgroundType: 'classic',
	postCardNormalClassicColor: '#f8fafc',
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
		Desktop: '16',
		Tablet: '16',
		Mobile: '17',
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
	postTitleHoverClassicColor: '#0f766e',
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
	authorNameColor: '#111c2d',
	postDateColor: '#45464d',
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
	readMoreButtonNormalClassicColor: '#0f766e',
	readMoreButtonHoverBackgroundType: 'classic',
	readMoreButtonHoverClassicColor: '#115e59',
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

const MarqueeRowPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect
			x="-14"
			y="20"
			width="30"
			height="50"
			rx="4"
			fill="#f8fafc"
			stroke="#e2e8f0"
		/>
		<rect x="-11" y="23" width="24" height="14" rx="2" fill="#ccfbf1" />
		<rect
			x="20"
			y="20"
			width="30"
			height="50"
			rx="4"
			fill="#f8fafc"
			stroke="#e2e8f0"
		/>
		<rect x="23" y="23" width="24" height="14" rx="2" fill="#99f6e4" />
		<rect x="23" y="41" width="22" height="3.5" rx="1.75" fill="#0f172a" />
		<rect x="23" y="47" width="16" height="3" rx="1.5" fill="#94a3b8" />
		<rect x="23" y="59" width="14" height="5" rx="2.5" fill="#0f766e" />
		<rect
			x="54"
			y="20"
			width="30"
			height="50"
			rx="4"
			fill="#f8fafc"
			stroke="#e2e8f0"
		/>
		<rect x="57" y="23" width="24" height="14" rx="2" fill="#ccfbf1" />
		<rect x="57" y="41" width="22" height="3.5" rx="1.75" fill="#0f172a" />
		<rect x="57" y="47" width="16" height="3" rx="1.5" fill="#94a3b8" />
		<rect x="57" y="59" width="14" height="5" rx="2.5" fill="#0f766e" />
		<rect
			x="88"
			y="20"
			width="30"
			height="50"
			rx="4"
			fill="#f8fafc"
			stroke="#e2e8f0"
		/>
		<rect x="91" y="23" width="24" height="14" rx="2" fill="#99f6e4" />
		<rect x="91" y="41" width="22" height="3.5" rx="1.75" fill="#0f172a" />
		<rect x="91" y="47" width="16" height="3" rx="1.5" fill="#94a3b8" />
		<path
			d="M40 80 H80"
			stroke="#0f766e"
			strokeWidth="2"
			strokeLinecap="round"
		/>
		<path
			d="M74 76 L80 80 L74 84"
			stroke="#0f766e"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);

const presetMarqueeRow: Preset = {
	value: 'marquee-row',
	label: __( 'Marquee Row', 'gslider-blocks' ),
	description: __(
		'A row of compact cards that keeps scrolling on its own. It stops under the mouse and with its pause button.',
		'gslider-blocks'
	),
	preview: <MarqueeRowPreview />,
	styles: marqueeRowStyles,
	attributes: Object.entries( marqueeRowStyles ).map(
		( [ label, value ] ) => ( { label, value } )
	),
};

export default presetMarqueeRow;
