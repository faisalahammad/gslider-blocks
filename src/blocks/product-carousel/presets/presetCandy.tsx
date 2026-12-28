import { __ } from '@wordpress/i18n';
import { baseStyles, allDevices, box, emptyBox } from './baseStyles';
import type { Preset, PresetStyles } from '../types';

/**
 * Candy: for gifts, kids and accessories. Every card has its own soft colour,
 * the product stands straight on it, and a round button at the end of the
 * price adds it to the cart.
 *
 * It starts from the shared base values, so it sets every key of the shared
 * preset key set. On the four card colours the text #15171a is at least 13:1
 * and the crossed-out price #4d535b at least 5.8:1. The product image is
 * multiplied with the card (see style.scss), so a white or light backdrop
 * takes the card's colour.
 */
export const candyStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'candy',

	/* Carousel: four cards, part of the next on small screens. */
	carouselPerColumn: { Desktop: 4, Tablet: 2, Mobile: 1 },
	carouselPerColumnGap: { Desktop: 18, Tablet: 16, Mobile: 12 },
	peekNextProduct: { Desktop: false, Tablet: true, Mobile: true },
	navigationArrowColor: '#15171a',
	navigationArrowColorHover: '#ffffff',
	navigationArrowNormalClassicColor: '#e9e9ec',
	navigationArrowHoverClassicColor: '#15171a',

	/* Card: four colours in turn, no border. */
	productCardNormalClassicColor: '#ffd9d2',
	cardColors: true,
	cardColorOne: '#ffd9d2',
	cardColorTwo: '#cfeee0',
	cardColorThree: '#ffe9a8',
	cardColorFour: '#d3e4ff',
	productCardPaddingDesktop: box( '18' ),
	productCardPaddingMobile: emptyBox,
	productCardBorder: 'none',
	productCardBorderColor: '',
	productCardBorderHoverColor: '',
	productCardBorderDesktop: emptyBox,
	productCardBorderRadiusDesktop: box( '32' ),
	productCardBoxShadowHoverCssValue: '',

	/* Photo */
	productImageSize: 'woocommerce_single',
	productImageRatio: '1/1',
	productImageBorderRadiusDesktop: box( '18' ),
	imageHoverZoom: 'zoom-in',

	/* Name and price */
	showProductRating: allDevices( false ),
	productNameFontSize: { Desktop: '19', Tablet: '18', Mobile: '18' },
	productNameFontWeight: '700',
	productNameColor: '#15171a',
	productNameColorHover: '#15171a',
	priceBesideButton: true,
	salePriceFirst: true,
	productPriceFontSize: allDevices( '16' ),
	productPriceFontWeight: '500',
	productPriceColor: '#15171a',
	productRegularPriceColor: '#4d535b',
	productDescriptionColor: '#4d535b',
	termLabelColor: '#4d535b',
	termLabelColorHover: '#15171a',
	readMoreColor: '#15171a',
	readMoreColorHover: '#15171a',
	productMetaColor: '#15171a',
	productMetaLabelColor: '#4d535b',
	productStockColor: '#4d535b',
	ratingStarColor: '#8a4b00',

	/* The round button */
	addToCartStyle: 'icon',
	actionsFullWidth: allDevices( false ),
	productButtonBackgroundColor: '#15171a',
	productButtonBackgroundColorHover: '#3a3f47',
	productButtonBorderRadiusDesktop: box( '26' ),

	/* Sale badge: the discount, dark on white. */
	saleBadgeContent: 'percentage',
	saleBadgePosition: 'top-left',
	saleBadgeShape: 'pill',
	saleBadgeColor: '#15171a',
	saleBadgeBackgroundColor: '#ffffff',
	saleBadgeBorderRadiusDesktop: emptyBox,
	saleBadgeFontSize: allDevices( '13' ),
	saleBadgeFontWeight: '700',
};

/**
 * Picker thumbnail: two cards in their own colours, each with a product, two
 * lines of text and a round button with a plus.
 *
 * @return SVG.
 */
const CandyPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect width="120" height="90" rx="4" fill="#ffffff" />
		<rect x="8" y="9" width="50" height="72" rx="10" fill="#ffd9d2" />
		<rect x="62" y="9" width="50" height="72" rx="10" fill="#cfeee0" />
		<circle cx="33" cy="35" r="14" fill="#f2a093" />
		<rect x="74" y="22" width="26" height="26" rx="6" fill="#7fcfae" />
		<rect x="14" y="60" width="22" height="4.5" rx="2.25" fill="#15171a" />
		<rect x="14" y="68" width="14" height="3.5" rx="1.75" fill="#4d535b" />
		<circle cx="47" cy="67" r="6.5" fill="#15171a" />
		<path
			d="M47 64v6M44 67h6"
			stroke="#ffffff"
			strokeWidth="1.4"
			strokeLinecap="round"
		/>
		<rect x="68" y="60" width="20" height="4.5" rx="2.25" fill="#15171a" />
		<rect x="68" y="68" width="14" height="3.5" rx="1.75" fill="#4d535b" />
		<circle cx="101" cy="67" r="6.5" fill="#15171a" />
		<path
			d="M101 64v6M98 67h6"
			stroke="#ffffff"
			strokeWidth="1.4"
			strokeLinecap="round"
		/>
	</svg>
);

const presetCandy: Preset = {
	value: 'candy',
	label: __( 'Candy', 'gslider-blocks' ),
	description: __(
		'For gifts, kids and accessories: every card has its own soft color, the product stands straight on it, and a round button adds it to the cart.',
		'gslider-blocks'
	),
	preview: <CandyPreview />,
	styles: candyStyles,
	attributes: Object.entries( candyStyles ).map( ( [ label, value ] ) => ( {
		label,
		value,
	} ) ),
};

export default presetCandy;
