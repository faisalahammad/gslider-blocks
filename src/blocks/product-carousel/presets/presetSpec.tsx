import { __ } from '@wordpress/i18n';
import { baseStyles, allDevices, box, emptyBox } from './baseStyles';
import type { Preset, PresetStyles } from '../types';

/**
 * Spec: for electronics, tools and parts, where buyers compare. Each card has
 * the category with the rating, the name, the stock status, a table of the
 * brand, weight and SKU, and the price beside a button that is always there.
 *
 * It starts from the shared base values, so it sets every key of the shared
 * preset key set. On the white card #15171a is 18:1, the grey labels #5a616a
 * 6.3:1 and the green #0c6b4a of the stock status and the button 6.5:1. The
 * card brings its own background, so it stands on a section of any colour.
 * A product without a brand, weight or SKU shows no row for it.
 */
export const specStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'spec',

	/* Carousel: four cards to compare, part of the next on small screens. */
	carouselPerColumn: { Desktop: 4, Tablet: 2, Mobile: 1 },
	carouselPerColumnGap: { Desktop: 16, Tablet: 14, Mobile: 12 },
	peekNextProduct: { Desktop: false, Tablet: true, Mobile: true },
	navigationArrowColor: '#15171a',
	navigationArrowColorHover: '#ffffff',
	navigationArrowNormalClassicColor: '#e3e6ea',
	navigationArrowHoverClassicColor: '#0c6b4a',
	navigationArrowDesktopBorderRadius: box( '8' ),
	navigationArrowTabletBorderRadius: box( '8' ),
	navigationArrowMobileBorderRadius: box( '8' ),

	/* Card */
	productCardPaddingDesktop: box( '14' ),
	productCardPaddingMobile: emptyBox,
	productCardBorderColor: '#e3e6ea',
	productCardBorderHoverColor: '#c9ced5',
	productCardBorderRadiusDesktop: box( '10' ),
	productCardBoxShadowHoverCssValue:
		'0 10px 30px -14px rgba(15, 25, 35, 0.35)',
	cardElementOrder: [
		'terms',
		'name',
		'stock',
		'description',
		'rating',
		'meta',
		'price',
		'button',
	],

	/* Photo: a little wider than tall, from a size large enough for it. */
	productImageSize: 'woocommerce_single',
	productImageRatio: '5/4',
	productImageBorderRadiusDesktop: box( '6' ),

	/* The category and the rating on one line, then the stock status. */
	showCategoryLabel: allDevices( true ),
	termLabelColor: '#5a616a',
	termLabelColorHover: '#0c6b4a',
	ratingStyle: 'compact',
	ratingBesideLabels: true,
	showReviewCount: true,
	/* 3.5:1 on the white card. */
	ratingStarColor: '#c77700',
	showStockLabel: allDevices( true ),
	productStockFontSize: allDevices( '14' ),
	productStockFontWeight: '600',
	productStockColor: '#0c6b4a',

	/* Name */
	productNameColor: '#15171a',
	productNameColorHover: '#0c6b4a',

	/* The table */
	showProductSku: allDevices( true ),
	showProductBrand: allDevices( true ),
	showProductWeight: allDevices( true ),
	productMetaStyle: 'table',
	productMetaColor: '#15171a',
	productMetaLabelColor: '#5a616a',
	productDescriptionColor: '#5a616a',
	readMoreColor: '#0c6b4a',
	readMoreColorHover: '#084b34',

	/* The price now over the old one, beside the button. */
	priceBesideButton: true,
	salePriceFirst: true,
	productPriceFontSize: allDevices( '18' ),
	productPriceFontWeight: '700',
	productPriceColor: '#15171a',
	productRegularPriceColor: '#5a616a',

	/* The button: white on #0c6b4a is 6.5:1, on the hover #084b34 10:1. */
	actionsFullWidth: allDevices( false ),
	productButtonBackgroundColor: '#0c6b4a',
	productButtonBackgroundColorHover: '#084b34',
	productButtonPaddingDesktop: {
		top: '12',
		right: '14',
		bottom: '12',
		left: '14',
	},
	/* On touch screens at least 44px high. */
	productButtonPaddingTablet: {
		top: '15',
		right: '14',
		bottom: '15',
		left: '14',
	},

	/* Sale badge: the discount, white on #c92420 is 5.6:1. */
	saleBadgeContent: 'percentage',
	saleBadgePosition: 'top-left',
	saleBadgeShape: 'pill',
	saleBadgeColor: '#ffffff',
	saleBadgeBackgroundColor: '#c92420',
	saleBadgeBorderRadiusDesktop: emptyBox,
	saleBadgeFontSize: allDevices( '13' ),
	saleBadgeFontWeight: '600',
};

/**
 * Picker thumbnail: a card with the name, the stock status, three rows of
 * details, and the price beside a green button.
 *
 * @return SVG.
 */
const SpecPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect width="120" height="90" rx="4" fill="#eef0f2" />
		<rect x="26" y="4" width="68" height="82" rx="5" fill="#ffffff" />
		<rect x="30" y="8" width="60" height="26" rx="3" fill="#dfe5eb" />
		<rect x="30" y="38" width="34" height="4" rx="2" fill="#15171a" />
		<rect x="30" y="45" width="16" height="3" rx="1.5" fill="#0c6b4a" />
		<path d="M30 51.5h60M30 58h60M30 64.5h60M30 71h60" stroke="#d5dae0" />
		<rect
			x="30"
			y="53.5"
			width="14"
			height="2.5"
			rx="1.25"
			fill="#9aa1aa"
		/>
		<rect
			x="74"
			y="53.5"
			width="16"
			height="2.5"
			rx="1.25"
			fill="#15171a"
		/>
		<rect x="30" y="60" width="16" height="2.5" rx="1.25" fill="#9aa1aa" />
		<rect x="78" y="60" width="12" height="2.5" rx="1.25" fill="#15171a" />
		<rect
			x="30"
			y="66.5"
			width="10"
			height="2.5"
			rx="1.25"
			fill="#9aa1aa"
		/>
		<rect
			x="70"
			y="66.5"
			width="20"
			height="2.5"
			rx="1.25"
			fill="#15171a"
		/>
		<rect x="30" y="76" width="18" height="5" rx="2.5" fill="#15171a" />
		<rect x="62" y="74" width="28" height="9" rx="3" fill="#0c6b4a" />
	</svg>
);

const presetSpec: Preset = {
	value: 'spec',
	label: __( 'Spec', 'gslider-blocks' ),
	description: __(
		'For electronics, tools and parts: the rating, the stock status, a table of brand, weight and SKU, and the price beside a button that is always there, so products can be compared.',
		'gslider-blocks'
	),
	preview: <SpecPreview />,
	styles: specStyles,
	attributes: Object.entries( specStyles ).map( ( [ label, value ] ) => ( {
		label,
		value,
	} ) ),
};

export default presetSpec;
