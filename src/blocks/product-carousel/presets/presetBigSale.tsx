import { __ } from '@wordpress/i18n';
import { baseStyles, allDevices, box, emptyBox } from './baseStyles';
import type { Preset, PresetStyles } from '../types';

/**
 * Big Sale: for campaigns. The discount is the largest thing on the card, in
 * a red corner on a square photo. Under it stand the name, a large price, a
 * countdown in four dark boxes, the stock left with a bar, and a full-width
 * button that is always there. The shop picks which products show (the "On
 * sale" source suits it); a preset never changes the products.
 *
 * It starts from the shared base values, so it sets every key of the shared
 * preset key set. On the white card #15171a is 18:1, the red #d8131b 5.2:1
 * and the crossed-out price #5a5a5a 6.9:1; white on the red is 5.2:1 too. The
 * card brings its own background, so it stands on a section of any colour.
 * The countdown and the bar show only for sales with an end date and products
 * that track their stock.
 */
export const bigSaleStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'big-sale',

	/* Carousel: many deals at once, part of the next one on small screens. */
	carouselPerColumn: { Desktop: 4, Tablet: 2, Mobile: 1 },
	carouselPerColumnGap: { Desktop: 14, Tablet: 14, Mobile: 12 },
	peekNextProduct: { Desktop: false, Tablet: true, Mobile: true },
	navigationArrowColor: '#ffffff',
	navigationArrowColorHover: '#ffffff',
	navigationArrowNormalClassicColor: '#15171a',
	navigationArrowHoverClassicColor: '#d8131b',
	navigationArrowDesktopBorderRadius: box( '6' ),
	navigationArrowTabletBorderRadius: box( '6' ),
	navigationArrowMobileBorderRadius: box( '6' ),

	/* Card: the photo and the button reach its edges. */
	productCardPaddingDesktop: box( '0' ),
	productCardPaddingMobile: emptyBox,
	productCardBorderColor: '#15171a1f',
	productCardBorderHoverColor: '#15171a1f',
	productCardBorderRadiusDesktop: box( '6' ),
	productCardBoxShadowHoverCssValue: '',
	actionsFullWidth: allDevices( true ),

	/* Photo: square, from a size large enough for it. */
	productImageSize: 'woocommerce_single',
	productImageRatio: '1/1',
	productImageBorderRadiusDesktop: {
		top: '5',
		right: '5',
		bottom: '0',
		left: '0',
	},
	imageHoverZoom: 'zoom-in',

	/* The discount: a red corner at the bottom of the photo. */
	saleBadgeContent: 'percentage',
	saleBadgePosition: 'bottom-left',
	saleBadgeColor: '#ffffff',
	saleBadgeBackgroundColor: '#d8131b',
	saleBadgeFontSize: allDevices( '26' ),
	saleBadgeFontWeight: '800',
	saleBadgeLineHeight: allDevices( '' ),
	saleBadgeBorderRadiusDesktop: {
		top: '0',
		right: '6',
		bottom: '0',
		left: '0',
	},

	/* Name and price: the price now is large, red and first. */
	showProductRating: allDevices( false ),
	productNameColor: '#15171a',
	productNameColorHover: '#d8131b',
	productPriceFontSize: { Desktop: '26', Tablet: '26', Mobile: '24' },
	productPriceFontWeight: '800',
	productPriceColor: '#15171a',
	productRegularPriceColor: '#5a5a5a',
	productSalePriceColor: '#d8131b',
	salePriceFirst: true,

	/* Countdown: white on #15171a is 18:1. */
	showSaleCountdown: allDevices( true ),
	saleCountdownStyle: 'boxed',
	saleCountdownFontSize: allDevices( '14' ),
	saleCountdownFontWeight: '600',
	saleCountdownColor: '#15171a',
	saleCountdownBoxColor: '#15171a',
	saleCountdownBoxTextColor: '#ffffff',

	/* Stock left: the text and an 8px bar. */
	showStockLabel: allDevices( true ),
	showStockBar: allDevices( true ),
	productStockFontSize: allDevices( '14' ),
	productStockFontWeight: '600',
	productStockColor: '#15171a',
	stockBarColor: '#d8131b',
	stockBarTrackColor: '#ececec',
	stockBarHeight: allDevices( '8' ),

	/* The button: the bottom edge of the card. */
	productButtonFontSize: allDevices( '16' ),
	productButtonFontWeight: '700',
	productButtonBackgroundColor: '#15171a',
	productButtonBackgroundColorHover: '#d8131b',
	productButtonPaddingDesktop: box( '15' ),
	productButtonBorderRadiusDesktop: {
		top: '0',
		right: '0',
		bottom: '5',
		left: '5',
	},
};

/**
 * Picker thumbnail: a card with a large discount in the corner of the photo,
 * a red price, four dark countdown boxes, a stock bar and a dark button.
 *
 * @return SVG.
 */
const BigSalePreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect width="120" height="90" rx="4" fill="#ffd21f" />
		<rect x="28" y="4" width="64" height="82" rx="3" fill="#ffffff" />
		<path d="M28 7a3 3 0 0 1 3-3h58a3 3 0 0 1 3 3v31H28z" fill="#dde3ea" />
		<path d="M28 23h30a3 3 0 0 1 3 3v12H28z" fill="#d8131b" />
		<path
			d="M33 30.5h5M42 34l8-8"
			stroke="#ffffff"
			strokeWidth="2.5"
			strokeLinecap="round"
		/>
		<circle cx="43" cy="27.5" r="2" fill="#ffffff" />
		<circle cx="50" cy="33" r="2" fill="#ffffff" />
		<rect x="33" y="42" width="36" height="4" rx="2" fill="#15171a" />
		<rect x="33" y="49" width="22" height="5" rx="2.5" fill="#d8131b" />
		<rect x="58" y="50" width="14" height="3" rx="1.5" fill="#a3a3a3" />
		<rect x="33" y="57" width="12" height="8" rx="1.5" fill="#15171a" />
		<rect x="47" y="57" width="12" height="8" rx="1.5" fill="#15171a" />
		<rect x="61" y="57" width="12" height="8" rx="1.5" fill="#15171a" />
		<rect x="75" y="57" width="12" height="8" rx="1.5" fill="#15171a" />
		<rect x="33" y="68" width="54" height="3" rx="1.5" fill="#ececec" />
		<rect x="33" y="68" width="34" height="3" rx="1.5" fill="#d8131b" />
		<path d="M28 75h64v8a3 3 0 0 1-3 3H31a3 3 0 0 1-3-3z" fill="#15171a" />
		<rect x="48" y="79" width="24" height="3" rx="1.5" fill="#ffffff" />
	</svg>
);

const presetBigSale: Preset = {
	value: 'big-sale',
	label: __( 'Big Sale', 'gslider-blocks' ),
	description: __(
		'For campaigns: the discount is the largest thing on the card, with a large price, a countdown to the end of the sale, the stock left and a button that is always there. Choose "On sale" products to show only deals.',
		'gslider-blocks'
	),
	preview: <BigSalePreview />,
	styles: bigSaleStyles,
	attributes: Object.entries( bigSaleStyles ).map( ( [ label, value ] ) => ( {
		label,
		value,
	} ) ),
};

export default presetBigSale;
