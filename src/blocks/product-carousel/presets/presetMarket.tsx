import { __ } from '@wordpress/i18n';
import { baseStyles, allDevices, box, emptyBox } from './baseStyles';
import type { Preset, PresetStyles } from '../types';

/**
 * Market: for groceries, pharmacies and other shops where people buy several
 * of a thing. Small white cards, five in a row and two on phones, each with
 * the product on a square tile. The price comes first; at the bottom a
 * quantity field stands beside a yellow basket button.
 *
 * It starts from the shared base values, so it sets every key of the shared
 * preset key set. On white the text #1d1c17 is 17:1 and the details #5f5d52
 * 6.6:1; the button is #1d1c17 on #ffd12e (11.7:1), on hover on #f5bd00
 * (9.9:1). A product without a quantity field, such as one with options,
 * shows its button's text across the card (style.scss).
 */
export const marketStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'market',

	/* Carousel: many small cards, two whole ones on phones. */
	carouselPerColumn: { Desktop: 5, Tablet: 3, Mobile: 2 },
	carouselPerColumnGap: { Desktop: 14, Tablet: 12, Mobile: 10 },
	peekNextProduct: { Desktop: false, Tablet: true, Mobile: false },
	navigationArrowColor: '#1d1c17',
	navigationArrowColorHover: '#1d1c17',
	navigationArrowNormalClassicColor: '#efeee8',
	navigationArrowHoverClassicColor: '#ffd12e',

	/* Card */
	productCardPaddingDesktop: box( '12' ),
	productCardPaddingMobile: box( '10' ),
	productCardBorderColor: '#e6e4da',
	productCardBorderHoverColor: '#c9c6b8',
	productCardBorderRadiusDesktop: box( '18' ),
	productCardBorderRadiusMobile: box( '16' ),
	productCardBoxShadowHoverCssValue:
		'0 10px 24px -8px rgba(29, 28, 23, 0.18)',

	/* Square photos fill the tile; tall ones are cut to it. A shop with tall
	   pictures of bottles or boxes sets the image fit to Contain. */
	productImageSize: 'woocommerce_single',
	productImageRatio: '1/1',
	productImageBorderRadiusDesktop: box( '10' ),

	/* Text: the price first. */
	cardElementOrder: [
		'price',
		'name',
		'terms',
		'rating',
		'description',
		'meta',
		'stock',
		'button',
	],
	showProductRating: allDevices( false ),
	showProductWeight: allDevices( true ),
	productNameFontSize: { Desktop: '15', Tablet: '15', Mobile: '14' },
	productNameFontWeight: '500',
	productNameColor: '#1d1c17',
	productNameColorHover: '#1d1c17',
	productPriceFontSize: { Desktop: '20', Tablet: '20', Mobile: '18' },
	productPriceFontWeight: '700',
	productPriceColor: '#1d1c17',
	productRegularPriceColor: '#5f5d52',
	productSalePriceColor: '#c4231c',
	salePriceFirst: true,
	productDescriptionColor: '#5f5d52',
	termLabelColor: '#5f5d52',
	termLabelColorHover: '#1d1c17',
	readMoreColor: '#1d1c17',
	readMoreColorHover: '#1d1c17',
	productMetaColor: '#5f5d52',
	productMetaLabelColor: '#5f5d52',
	productStockColor: '#5f5d52',

	/* Quantity and basket button on one line. */
	showQuantity: allDevices( true ),
	addToCartStyle: 'icon',
	actionsFullWidth: allDevices( false ),
	productButtonColor: '#1d1c17',
	productButtonColorHover: '#1d1c17',
	productButtonBackgroundColor: '#ffd12e',
	productButtonBackgroundColorHover: '#f5bd00',
	productButtonBorderRadiusDesktop: box( '12' ),

	/* Sale badge: the discount. */
	saleBadgeContent: 'percentage',
	saleBadgePosition: 'top-left',
	saleBadgeShape: 'pill',
	saleBadgeBackgroundColor: '#c4231c',
	saleBadgeBorderRadiusDesktop: emptyBox,
	saleBadgeFontSize: allDevices( '12' ),
	saleBadgeFontWeight: '700',
	outOfStockBadgeFontSize: allDevices( '12' ),
	outOfStockBadgeBackgroundColor: '#1d1c17',
};

/**
 * Picker thumbnail: three small cards with a product on a pale tile, the
 * price, the name, a quantity field and a yellow button.
 *
 * @return SVG.
 */
const MarketPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		{ [ 4, 42, 80 ].map( ( x, index ) => (
			<g key={ x } transform={ `translate(${ x } 8)` }>
				<rect
					x="0.5"
					y="0.5"
					width="35"
					height="73"
					rx="6"
					fill="#ffffff"
					stroke="#dcd9cc"
				/>
				<rect
					x="4"
					y="4"
					width="28"
					height="28"
					rx="4"
					fill="#f4f3ee"
				/>
				{ index === 0 && (
					<path d="M14 14h8v3l2 3v9H12v-9l2-3z" fill="#5fa35a" />
				) }
				{ index === 1 && (
					<circle cx="18" cy="19" r="8" fill="#e8743b" />
				) }
				{ index === 2 && (
					<rect
						x="12"
						y="9"
						width="12"
						height="19"
						rx="3"
						fill="#5b8bd0"
					/>
				) }
				<rect
					x="4"
					y="37"
					width="14"
					height="5"
					rx="2"
					fill="#1d1c17"
				/>
				<rect
					x="4"
					y="46"
					width="24"
					height="3"
					rx="1.5"
					fill="#8d8a7c"
				/>
				<rect
					x="4"
					y="60"
					width="16"
					height="9"
					rx="3"
					fill="#efeee8"
				/>
				<path
					d="M6.5 64.5h3M14.5 64.5h3M16 63v3"
					stroke="#1d1c17"
					strokeLinecap="round"
				/>
				<rect
					x="22"
					y="60"
					width="10"
					height="9"
					rx="3"
					fill="#ffd12e"
				/>
			</g>
		) ) }
	</svg>
);

const presetMarket: Preset = {
	value: 'market',
	label: __( 'Market', 'gslider-blocks' ),
	description: __(
		'For groceries, pharmacies and food: small cards, many in a row, with the price first and a quantity field beside the basket button.',
		'gslider-blocks'
	),
	preview: <MarketPreview />,
	styles: marketStyles,
	attributes: Object.entries( marketStyles ).map( ( [ label, value ] ) => ( {
		label,
		value,
	} ) ),
};

export default presetMarket;
