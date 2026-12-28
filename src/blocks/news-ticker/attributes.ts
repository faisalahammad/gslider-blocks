/* eslint-disable import/no-unresolved */
import { queryAttributes } from '@Components/query-settings-panel/query-attributes';
import postCarouselGlobalAttributes from '@Carousel/attributes/globalAttributes';

// The schema markup switch belongs to the Post Carousel.
const { enableSchemaMarkup, ...globalAttributes } =
	postCarouselGlobalAttributes;

const attributes = {
	blockId: { type: 'string', default: '' },
	deviceType: { type: 'string', default: 'Desktop' },
	blockStyle: { type: 'string', default: '' },
	preview: { type: 'boolean', default: false },

	/** Label */
	showLabel: { type: 'boolean', default: true },
	labelText: { type: 'string', default: '' },
	labelColor: { type: 'string', default: '' },
	labelBackgroundColor: { type: 'string', default: '' },
	labelFontFamily: { type: 'string', default: '' },
	labelFontSize: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	labelFontSizeUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	labelFontWeight: { type: 'string', default: '700' },
	labelFontStyle: { type: 'string', default: '' },
	labelTextTransform: { type: 'string', default: '' },
	labelTextDecoration: { type: 'string', default: '' },
	labelLineHeight: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	labelLineHeightUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	labelLetterSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	labelLetterSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	labelWordSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	labelWordSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	labelPaddingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	labelPaddingDesktop: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	labelPaddingDesktopCssStyle: { type: 'string', default: '' },
	labelPaddingTablet: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	labelPaddingTabletCssStyle: { type: 'string', default: '' },
	labelPaddingMobile: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	labelPaddingMobileCssStyle: { type: 'string', default: '' },
	labelPaddingLink: { type: 'boolean', default: true },

	/** Headline */
	headlineFontFamily: { type: 'string', default: '' },
	headlineFontSize: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	headlineFontSizeUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	headlineFontWeight: { type: 'string', default: '' },
	headlineFontStyle: { type: 'string', default: '' },
	headlineTextTransform: { type: 'string', default: '' },
	headlineTextDecoration: { type: 'string', default: '' },
	headlineLineHeight: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	headlineLineHeightUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	headlineLetterSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	headlineLetterSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	headlineWordSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	headlineWordSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	headlineColorSwitcher: { type: 'string', default: 'normal' },
	headlineColor: { type: 'string', default: '' },
	headlineColorHover: { type: 'string', default: '' },

	/** Date */
	showDate: { type: 'boolean', default: true },
	dateFontFamily: { type: 'string', default: '' },
	dateFontSize: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	dateFontSizeUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	dateFontWeight: { type: 'string', default: '' },
	dateFontStyle: { type: 'string', default: '' },
	dateTextTransform: { type: 'string', default: '' },
	dateTextDecoration: { type: 'string', default: '' },
	dateLineHeight: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	dateLineHeightUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	dateLetterSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	dateLetterSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	dateWordSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	dateWordSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	dateColorSwitcher: { type: 'string', default: 'normal' },
	dateColor: { type: 'string', default: '' },
	dateColorHover: { type: 'string', default: '' },

	/** Playback */
	tickerStyle: { type: 'string', default: 'step' },
	tickerEffect: { type: 'string', default: 'slide' },
	marqueeSpeed: {
		type: 'object',
		default: { Desktop: 60, Tablet: 60, Mobile: 60 },
	},
	typeSpeed: {
		type: 'object',
		default: { Desktop: 50, Tablet: 50, Mobile: 50 },
	},
	autoplay: { type: 'boolean', default: true },
	autoplayDelay: {
		type: 'object',
		default: { Desktop: 4000, Tablet: 4000, Mobile: 4000 },
	},
	speed: {
		type: 'object',
		default: { Desktop: 600, Tablet: 600, Mobile: 600 },
	},
	pauseOnHover: { type: 'boolean', default: true },
	showPlayPause: { type: 'boolean', default: true },
	showNavigation: { type: 'boolean', default: true },
	allowTouchMove: { type: 'boolean', default: true },
	controlsColorSwitcher: { type: 'string', default: 'normal' },
	controlsColor: { type: 'string', default: '' },
	controlsColorHover: { type: 'string', default: '' },

	/** Query */
	useRelatedPostsQuery: { type: 'boolean', default: false },
	relatedPostsTaxonomy: { type: 'string', default: 'category' },

	...globalAttributes,
	...queryAttributes,
};

export default attributes;
