import { __ } from '@wordpress/i18n';
import { DEFAULT_PRODUCT_ELEMENT_ORDER } from '../content-order';

/**
 * The same value for Desktop, Tablet and Mobile.
 *
 * @param {*} value Value.
 * @return {Object} Responsive value.
 */
const allDevices = ( value ) => ( {
	Desktop: value,
	Tablet: value,
	Mobile: value,
} );

/**
 * A spacing box with the same value on every side.
 *
 * @param {string} value Value in the box's units.
 * @return {Object} Spacing box.
 */
const box = ( value ) => ( {
	top: value,
	right: value,
	bottom: value,
	left: value,
} );

/** An empty spacing box: the theme or the stylesheet decides. */
const emptyBox = box( '' );

/**
 * Minimal: the image, the name and the price on the page itself, with no
 * card surface, no badge, no stars and no button; the name is the link.
 *
 * It sets every key of the shared preset key set (see presetClassicCard.js),
 * so it leaves nothing of another preset behind. The text keeps the theme's
 * colours, so its contrast is the theme's own on light and dark pages, and
 * nothing is printed on the product photo.
 */
export const minimalStyles = {
	presetStyle: 'minimal',

	/* Carousel: more, smaller products per row. */
	carouselMode: 'carousel',
	carouselEffect: 'slide',
	carouselDirection: 'horizontal',
	carouselPerColumn: { Desktop: 4, Tablet: 3, Mobile: 2 },
	carouselPerColumnGap: { Desktop: 24, Tablet: 20, Mobile: 12 },
	centeredSlides: false,
	peekNextProduct: allDevices( false ),
	showThumbsNav: false,
	showNavigation: { Desktop: true, Tablet: true, Mobile: false },
	showPagination: allDevices( true ),
	desktopGridColumns: 3,
	desktopGridGap: 24,
	marqueeSpeed: 6000,

	/* Card parts: image, name and price only. */
	showProductImage: allDevices( true ),
	showProductName: allDevices( true ),
	showProductPrice: allDevices( true ),
	showSaleBadge: allDevices( false ),
	showAddToCart: allDevices( false ),
	showProductRating: allDevices( false ),
	showStockLabel: allDevices( false ),
	showStockBar: allDevices( false ),
	showOutOfStockBadge: allDevices( true ),
	showProductDescription: allDevices( false ),
	showSaleCountdown: allDevices( false ),
	showQuickView: allDevices( false ),

	/* Card: no surface, border, padding or shadow. */
	equalHeight: true,
	productTextAlign: allDevices( '' ),
	contentPosition: allDevices( 'below' ),
	actionsOverImage: allDevices( false ),
	actionsOverImageMotion: 'fade',
	actionsFullWidth: { Desktop: false, Tablet: false, Mobile: true },
	swapPriceWithRating: false,
	cardElementOrder: [ ...DEFAULT_PRODUCT_ELEMENT_ORDER ],
	imageHoverEffect: 'none',
	productCardNormalBackgroundType: 'classic',
	productCardNormalClassicColor: '',
	productCardHoverBackgroundType: 'classic',
	productCardHoverClassicColor: '',
	productCardPaddingDesktop: emptyBox,
	productCardPaddingTablet: emptyBox,
	productCardPaddingMobile: emptyBox,
	productCardBorder: 'none',
	productCardBorderColor: '',
	productCardBorderHoverColor: '',
	productCardBorderDesktop: emptyBox,
	productCardBorderTablet: emptyBox,
	productCardBorderMobile: emptyBox,
	productCardBorderRadiusDesktop: emptyBox,
	productCardBorderRadiusTablet: emptyBox,
	productCardBorderRadiusMobile: emptyBox,
	productCardBoxShadowCssValue: '',
	productCardBoxShadowHoverCssValue: '',

	/* Name: the link, in the theme's text and link colours. */
	productNameFontSize: { Desktop: '15', Tablet: '15', Mobile: '14' },
	productNameFontWeight: '500',
	productNameTextTransform: '',
	productNameLineHeight: allDevices( '' ),
	productNameColor: '',
	productNameColorHover: '',

	/* Price, in the theme's text colour. */
	productPriceFontSize: { Desktop: '14', Tablet: '14', Mobile: '13' },
	productPriceFontWeight: '400',
	productPriceTextTransform: '',
	productPriceLineHeight: allDevices( '' ),
	productPriceColor: '',
	productRegularPriceColor: '',

	/* Short description (shown when the shop or a preset turns it on). */
	productDescriptionFontSize: allDevices( '' ),
	productDescriptionLineHeight: allDevices( '' ),
	productDescriptionColor: '',
	termLabelColor: '',
	termLabelColorHover: '',
	readMoreColor: '',
	readMoreColorHover: '',
	productMetaColor: '',
	productMetaLabelColor: '',

	/* Add to cart: hidden; WooCommerce's button look if it is turned on. */
	productButtonFontSize: allDevices( '' ),
	productButtonFontWeight: '',
	productButtonTextTransform: '',
	productButtonLineHeight: allDevices( '' ),
	productButtonColor: '',
	productButtonColorHover: '',
	productButtonBackgroundColor: '',
	productButtonBackgroundColorHover: '',
	productButtonPaddingDesktop: emptyBox,
	productButtonPaddingTablet: emptyBox,
	productButtonPaddingMobile: emptyBox,
	productButtonBorder: 'none',
	productButtonBorderColor: '',
	productButtonBorderHoverColor: '',
	productButtonBorderDesktop: emptyBox,
	productButtonBorderTablet: emptyBox,
	productButtonBorderMobile: emptyBox,
	productButtonBorderRadiusDesktop: emptyBox,
	productButtonBorderRadiusTablet: emptyBox,
	productButtonBorderRadiusMobile: emptyBox,

	/* Rating: hidden; WooCommerce's star colour if it is turned on. */
	ratingStarColor: '',
	ratingStarSize: allDevices( '' ),

	/* Sale badge: hidden; the default colours (6.1:1) if it is turned on. */
	saleBadgeColor: '#ffffff',
	saleBadgeBackgroundColor: '#b32d2e',
	saleBadgeBorderRadiusDesktop: box( '4' ),
	saleBadgeBorderRadiusTablet: emptyBox,
	saleBadgeBorderRadiusMobile: emptyBox,
	saleBadgePosition: '',
	saleBadgeShape: '',
	saleBadgeFontSize: allDevices( '' ),
	saleBadgeFontWeight: '',
	saleBadgeTextTransform: '',
	saleBadgeLineHeight: allDevices( '' ),
	saleBadgeContent: 'text',
	saleCountdownStyle: 'inline',
	saleCountdownFontSize: allDevices( '' ),
	saleCountdownFontWeight: '',
	saleCountdownTextTransform: '',
	saleCountdownLineHeight: allDevices( '' ),
	saleCountdownColor: '',
	saleCountdownBoxColor: '',

	/* Stock label and bar (shown when the shop turns them on). */
	productStockFontSize: allDevices( '' ),
	productStockFontWeight: '',
	productStockTextTransform: '',
	productStockLineHeight: allDevices( '' ),
	productStockColor: '',
	stockBarColor: '#b32d2e',
	stockBarTrackColor: '#dcdcde',
	stockBarHeight: allDevices( '' ),

	/* Out-of-stock badge: hidden; white on #1e1e1e (16:1) if it is turned on. */
	outOfStockBadgePosition: 'top-left',
	outOfStockBadgeFontSize: allDevices( '' ),
	outOfStockBadgeFontWeight: '',
	outOfStockBadgeTextTransform: '',
	outOfStockBadgeLineHeight: allDevices( '' ),
	outOfStockBadgeColor: '#ffffff',
	outOfStockBadgeBackgroundColor: '#1e1e1e',
};

/**
 * Picker thumbnail: three products, each an image with a name and a price
 * under it, and no card around them.
 *
 * @return {Element} SVG.
 */
const MinimalPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect x="6" y="14" width="32" height="40" rx="2" fill="#e2e8f0" />
		<rect x="6" y="60" width="26" height="4" rx="2" fill="#1e1e1e" />
		<rect x="6" y="68" width="14" height="3" rx="1.5" fill="#757575" />
		<rect x="44" y="14" width="32" height="40" rx="2" fill="#e2e8f0" />
		<rect x="44" y="60" width="22" height="4" rx="2" fill="#1e1e1e" />
		<rect x="44" y="68" width="14" height="3" rx="1.5" fill="#757575" />
		<rect x="82" y="14" width="32" height="40" rx="2" fill="#e2e8f0" />
		<rect x="82" y="60" width="28" height="4" rx="2" fill="#1e1e1e" />
		<rect x="82" y="68" width="14" height="3" rx="1.5" fill="#757575" />
	</svg>
);

const presetMinimal = {
	value: 'minimal',
	label: __( 'Minimal', 'gslider-blocks' ),
	description: __(
		'Only the image, the name and the price, on the page itself: no card, badge, stars or button. The name links to the product.',
		'gslider-blocks'
	),
	preview: <MinimalPreview />,
	styles: minimalStyles,
	attributes: Object.entries( minimalStyles ).map( ( [ label, value ] ) => ( {
		label,
		value,
	} ) ),
};

export default presetMinimal;
