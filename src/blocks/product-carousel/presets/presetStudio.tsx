import { __ } from '@wordpress/i18n';
import { baseStyles, allDevices, box, emptyBox } from './baseStyles';
import type { Preset, PresetStyles } from '../types';

/**
 * Studio: the block default. No card around the product: a tall photo with
 * rounded corners carries it, with the category, the rating, the name and
 * the price as text on the page below. On hover and keyboard focus the photo
 * swaps to the second gallery image and shows the add to cart button and a
 * round quick view button; touch screens always show both.
 *
 * It starts from the shared base values, so it sets every key of the shared
 * preset key set. The text takes the colour of the section the block is in
 * (`inherit`), and the sale and crossed-out prices are mixed from that
 * colour, so they stay readable on light and dark pages. What sits on the
 * photo brings its own background: the button is white on #15171a (18:1),
 * on hover on #c92420 (5.6:1), as is the sale badge.
 */
export const studioStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'studio',

	/* Carousel: four photos per row, part of the next one on small screens. */
	carouselPerColumn: { Desktop: 4, Tablet: 2, Mobile: 1 },
	carouselPerColumnGap: { Desktop: 20, Tablet: 16, Mobile: 12 },
	peekNextProduct: { Desktop: false, Tablet: true, Mobile: true },

	/* White arrows on the photos, so the row is as wide as the page's text. */
	navigationArrowPositionType: 'inside',
	navigationArrowColor: '#15171a',
	navigationArrowColorHover: '#ffffff',
	navigationArrowNormalClassicColor: '#ffffff',
	navigationArrowHoverClassicColor: '#15171a',

	/* Photo: 3:4, from a size large enough for it, so it is not blurred. */
	productImageSize: 'woocommerce_single',
	productImageRatio: '3/4',
	productImageBorderRadiusDesktop: box( '14' ),
	productImageBorderRadiusTablet: emptyBox,
	productImageBorderRadiusMobile: emptyBox,
	imageHoverEffect: 'fade',

	/* Buttons on the photo. */
	actionsOverImage: allDevices( true ),
	actionsOverImageStyle: 'floating',
	actionsFullWidth: allDevices( true ),
	showQuickView: allDevices( true ),
	quickViewStyle: 'icon',

	/* The category and the rating share the first line of text. */
	showCategoryLabel: allDevices( true ),
	ratingStyle: 'compact',
	ratingBesideLabels: true,
	showReviewCount: true,
	/* 3.5:1 on white and 6.1:1 on black. */
	ratingStarColor: '#c77700',

	/* No card: no surface, border, padding or shadow. */
	productCardNormalClassicColor: '',
	productCardPaddingDesktop: emptyBox,
	productCardPaddingMobile: emptyBox,
	productCardBorder: 'none',
	productCardBorderColor: '',
	productCardBorderHoverColor: '',
	productCardBorderDesktop: emptyBox,
	productCardBorderRadiusDesktop: emptyBox,
	productCardBoxShadowHoverCssValue: '',

	/* Text in the colour of the page. */
	productNameColor: 'inherit',
	productNameColorHover: 'inherit',
	/* Lighter than the name, which is read first. */
	productPriceFontWeight: '500',
	productPriceColor: 'inherit',
	productRegularPriceColor:
		'color-mix(in srgb, currentcolor 75%, transparent)',
	productSalePriceColor: 'color-mix(in srgb, #d92b26 70%, currentcolor)',
	salePriceFirst: true,
	productDescriptionColor: 'inherit',
	termLabelColor: 'inherit',
	termLabelColorHover: 'inherit',
	readMoreColor: 'inherit',
	readMoreColorHover: 'inherit',
	productMetaColor: 'inherit',
	productMetaLabelColor: 'inherit',
	productStockColor: 'inherit',

	/* Add to cart, on the photo. */
	productButtonFontSize: allDevices( '15' ),
	productButtonBackgroundColor: '#15171a',
	productButtonBackgroundColorHover: '#3a3f45',
	productButtonPaddingDesktop: {
		top: '13',
		right: '16',
		bottom: '13',
		left: '16',
	},
	/* On touch screens at least 44px high. */
	productButtonPaddingTablet: {
		top: '15',
		right: '16',
		bottom: '15',
		left: '16',
	},
	productButtonBorderRadiusDesktop: box( '10' ),

	/* Sale badge: the discount in a pill. */
	saleBadgeContent: 'percentage',
	saleBadgeBackgroundColor: '#c92420',
	saleBadgePosition: 'top-left',
	saleBadgeShape: 'pill',
	saleBadgeBorderRadiusDesktop: emptyBox,
	saleBadgeFontSize: allDevices( '13' ),
	saleBadgeFontWeight: '600',
	outOfStockBadgeFontSize: allDevices( '13' ),
};

/**
 * Picker thumbnail: two tall photos without a card; the first is pointed at,
 * with the badge, the quick view icon and the button on it.
 *
 * @return SVG.
 */
const StudioPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect x="12" y="4" width="45" height="60" rx="6" fill="#dfe4ea" />
		<rect x="16" y="8" width="14" height="6" rx="3" fill="#c92420" />
		<circle cx="49" cy="12" r="4.5" fill="#ffffff" />
		<rect x="16" y="51" width="37" height="9" rx="3" fill="#15171a" />
		<rect x="12" y="69" width="30" height="5" rx="2.5" fill="#15171a" />
		<rect x="12" y="78" width="13" height="4" rx="2" fill="#c92420" />
		<rect x="28" y="78" width="11" height="4" rx="2" fill="#a3a9b1" />
		<rect x="63" y="4" width="45" height="60" rx="6" fill="#ebeff3" />
		<rect x="63" y="69" width="34" height="5" rx="2.5" fill="#15171a" />
		<rect x="63" y="78" width="16" height="4" rx="2" fill="#5c626b" />
	</svg>
);

const presetStudio: Preset = {
	value: 'studio',
	label: __( 'Studio', 'gslider-blocks' ),
	description: __(
		'Tall photos with no card around them. On hover the second photo shows with the add to cart and quick view buttons on it; touch screens always show the buttons.',
		'gslider-blocks'
	),
	isDefault: true,
	preview: <StudioPreview />,
	styles: studioStyles,
	attributes: Object.entries( studioStyles ).map( ( [ label, value ] ) => ( {
		label,
		value,
	} ) ),
};

export default presetStudio;
