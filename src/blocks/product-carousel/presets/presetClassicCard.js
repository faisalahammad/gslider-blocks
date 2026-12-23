import { __ } from '@wordpress/i18n';
import { DEFAULT_PRODUCT_ELEMENT_ORDER } from '../content-order';

/**
 * The same value for Desktop, Tablet and Mobile.
 *
 * @param {*} value Value.
 * @return {Object} Responsive value.
 */
export const allDevices = ( value ) => ( {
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
export const box = ( value ) => ( {
	top: value,
	right: value,
	bottom: value,
	left: value,
} );

/** An empty spacing box: the theme or the stylesheet decides. */
export const emptyBox = box( '' );

/**
 * Classic Product Card: the block default and the first preset key set.
 *
 * Every preset sets exactly these keys (rule 10 of #1029, checked by
 * `npm run mcp:test`), so applying one preset after another leaves nothing
 * of the first behind. Text colours meet 4.5:1 on the white card and the
 * button and stars meet 3:1, whatever the product photo is.
 */
export const classicCardStyles = {
	presetStyle: 'classic-card',

	/* Carousel */
	carouselMode: 'carousel',
	carouselEffect: 'slide',
	carouselDirection: 'horizontal',
	carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: 1 },
	carouselPerColumnGap: { Desktop: 24, Tablet: 20, Mobile: 16 },
	centeredSlides: false,
	peekNextProduct: { Desktop: false, Tablet: false, Mobile: true },
	showThumbsNav: false,
	showNavigation: { Desktop: true, Tablet: true, Mobile: false },
	showPagination: allDevices( true ),
	desktopGridColumns: 3,
	desktopGridGap: 24,
	marqueeSpeed: 6000,

	/* Card parts per device. The shop's own texts and behaviour choices
	   (button text, badge texts, review count, dimmed sold-out images) are
	   not part of a preset; what the sale badge shows (text or discount) is,
	   so the Deal Countdown preset can show the discount. */
	showProductImage: allDevices( true ),
	showProductName: allDevices( true ),
	showProductPrice: allDevices( true ),
	showSaleBadge: allDevices( true ),
	showAddToCart: allDevices( true ),
	showProductRating: allDevices( true ),
	showStockLabel: allDevices( false ),
	showStockBar: allDevices( false ),
	showOutOfStockBadge: allDevices( true ),
	showProductDescription: allDevices( false ),
	showSaleCountdown: allDevices( false ),
	showQuickView: allDevices( false ),

	/* Card */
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
	productCardNormalClassicColor: '#ffffff',
	productCardHoverBackgroundType: 'classic',
	productCardHoverClassicColor: '',
	productCardPaddingDesktop: box( '16' ),
	productCardPaddingTablet: emptyBox,
	productCardPaddingMobile: box( '12' ),
	productCardBorder: 'solid',
	productCardBorderColor: '#e2e8f0',
	productCardBorderHoverColor: '#cbd5e1',
	productCardBorderDesktop: box( '1' ),
	productCardBorderTablet: emptyBox,
	productCardBorderMobile: emptyBox,
	productCardBorderRadiusDesktop: box( '12' ),
	productCardBorderRadiusTablet: emptyBox,
	productCardBorderRadiusMobile: emptyBox,
	productCardBoxShadowCssValue: '',
	productCardBoxShadowHoverCssValue: '0 8px 24px rgba(15, 23, 42, 0.08)',

	/* Name: #111c2d on white is 17:1, the hover #0a4b78 is 8.6:1. */
	productNameFontSize: allDevices( '16' ),
	productNameFontWeight: '600',
	productNameTextTransform: '',
	productNameLineHeight: allDevices( '' ),
	productNameColor: '#111c2d',
	productNameColorHover: '#0a4b78',

	/* Price: the crossed-out price #50575e is 7.4:1. */
	productPriceFontSize: allDevices( '15' ),
	productPriceFontWeight: '600',
	productPriceTextTransform: '',
	productPriceLineHeight: allDevices( '' ),
	productPriceColor: '#111c2d',
	productRegularPriceColor: '#50575e',

	/* Short description (shown when the shop or a preset turns it on). */
	productDescriptionFontSize: allDevices( '' ),
	productDescriptionLineHeight: allDevices( '' ),
	productDescriptionColor: '#50575e',

	/* Category and tag labels, "Read more" and product details (shown when
	   the shop turns them on): #50575e is 7.4:1, #0a4b78 8.6:1 on white. */
	termLabelColor: '#50575e',
	termLabelColorHover: '#0a4b78',
	readMoreColor: '#0a4b78',
	readMoreColorHover: '#0a4b78',
	productMetaColor: '#111c2d',
	productMetaLabelColor: '#50575e',

	/* Add to cart: white on #111c2d is 17:1, on the hover #0a4b78 8.6:1. */
	productButtonFontSize: allDevices( '14' ),
	productButtonFontWeight: '600',
	productButtonTextTransform: '',
	productButtonLineHeight: allDevices( '' ),
	productButtonColor: '#ffffff',
	productButtonColorHover: '#ffffff',
	productButtonBackgroundColor: '#111c2d',
	productButtonBackgroundColorHover: '#0a4b78',
	productButtonPaddingDesktop: {
		top: '10',
		right: '16',
		bottom: '10',
		left: '16',
	},
	productButtonPaddingTablet: emptyBox,
	productButtonPaddingMobile: emptyBox,
	productButtonBorder: 'none',
	productButtonBorderColor: '',
	productButtonBorderHoverColor: '',
	productButtonBorderDesktop: emptyBox,
	productButtonBorderTablet: emptyBox,
	productButtonBorderMobile: emptyBox,
	productButtonBorderRadiusDesktop: box( '8' ),
	productButtonBorderRadiusTablet: emptyBox,
	productButtonBorderRadiusMobile: emptyBox,

	/* Rating: the amber stars #b45309 are 5:1 on white. */
	ratingStarColor: '#b45309',
	ratingStarSize: allDevices( '' ),

	/* Sale badge on the image: white on #b32d2e is 6.1:1. */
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

	/* Sale countdown (shown when the shop or a preset turns it on): #b32d2e
	   is 6.3:1 on white and 5.7:1 on its #fdf2f2 boxes. */
	saleCountdownStyle: 'inline',
	saleCountdownFontSize: allDevices( '' ),
	saleCountdownFontWeight: '',
	saleCountdownTextTransform: '',
	saleCountdownLineHeight: allDevices( '' ),
	saleCountdownColor: '#b32d2e',
	saleCountdownBoxColor: '#fdf2f2',

	/* Stock label and bar (shown when the shop turns them on). */
	productStockFontSize: allDevices( '' ),
	productStockFontWeight: '',
	productStockTextTransform: '',
	productStockLineHeight: allDevices( '' ),
	productStockColor: '#50575e',
	stockBarColor: '#b32d2e',
	stockBarTrackColor: '#dcdcde',
	stockBarHeight: allDevices( '' ),

	/* Out-of-stock badge: white on #1e1e1e is 16:1. */
	outOfStockBadgePosition: 'top-left',
	outOfStockBadgeFontSize: allDevices( '' ),
	outOfStockBadgeFontWeight: '',
	outOfStockBadgeTextTransform: '',
	outOfStockBadgeLineHeight: allDevices( '' ),
	outOfStockBadgeColor: '#ffffff',
	outOfStockBadgeBackgroundColor: '#1e1e1e',
};

/**
 * Picker thumbnail: a white card with an image, a sale badge on the image,
 * the name, the price, the stars and the button.
 *
 * @return {Element} SVG.
 */
const ClassicCardPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect
			x="30"
			y="3"
			width="60"
			height="84"
			rx="5"
			fill="#ffffff"
			stroke="#cbd5e1"
			strokeWidth="1.5"
		/>
		<rect x="35" y="8" width="50" height="38" rx="3" fill="#e2e8f0" />
		<rect x="38" y="11" width="14" height="6" rx="1.5" fill="#b32d2e" />
		<rect x="35" y="51" width="40" height="5" rx="2.5" fill="#111c2d" />
		<rect x="35" y="59" width="22" height="4" rx="2" fill="#50575e" />
		<rect x="35" y="66" width="24" height="3" rx="1.5" fill="#b45309" />
		<rect x="35" y="73" width="50" height="9" rx="3" fill="#111c2d" />
	</svg>
);

const presetClassicCard = {
	value: 'classic-card',
	label: __( 'Classic Card', 'gslider-blocks' ),
	description: __(
		'A white card with a soft border: the image with the sale badge on it, then the name, the price, the stars and the add to cart button.',
		'gslider-blocks'
	),
	isDefault: true,
	preview: <ClassicCardPreview />,
	styles: classicCardStyles,
	attributes: Object.entries( classicCardStyles ).map(
		( [ label, value ] ) => ( { label, value } )
	),
};

export default presetClassicCard;
