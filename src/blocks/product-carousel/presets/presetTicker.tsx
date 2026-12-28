import { __ } from '@wordpress/i18n';
import { baseStyles, allDevices, box, emptyBox } from './baseStyles';
import type { Preset, PresetStyles } from '../types';

/**
 * Ticker: one slim line of products that keeps moving, for the top of a shop
 * or between two sections. Each product is a small photo beside its name and
 * price, with a thin line between them. The marquee prints its pause button,
 * as every carousel that moves on its own does (WCAG 2.2.2), and stands
 * still while the pointer is on it.
 *
 * It starts from the shared base values, so it sets every key of the shared
 * preset key set. The line has no surface: its text and thin lines take the
 * colour of the section the block is in. The product under the pointer turns
 * to white text on #15171a (17.9:1).
 */
export const tickerStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'ticker',

	/* Carousel: a slow, endless line without gaps. */
	carouselMode: 'marquee',
	marqueeSpeed: 9000,
	carouselPerColumn: { Desktop: 4, Tablet: 2, Mobile: 1 },
	carouselPerColumnGap: allDevices( 0 ),
	peekNextProduct: allDevices( false ),

	/* Card: no surface until the pointer is on it, then a tint of the text. */
	productCardNormalClassicColor: '',
	productCardHoverClassicColor:
		'color-mix(in srgb, currentcolor 7%, transparent)',
	productCardPaddingDesktop: box( '14' ),
	productCardPaddingMobile: box( '12' ),
	productCardBorder: 'none',
	productCardBorderColor: '',
	productCardBorderHoverColor: '',
	productCardBorderDesktop: emptyBox,
	productCardBorderRadiusDesktop: emptyBox,
	productCardBoxShadowHoverCssValue: '',

	/* Photo: small and square, beside the text. */
	contentPosition: allDevices( 'right' ),
	productImageSize: 'woocommerce_thumbnail',
	productImageRatio: '1/1',
	productImageBorderRadiusDesktop: emptyBox,

	/* Text: the name and the price in the colour of the page. */
	showProductRating: allDevices( false ),
	showAddToCart: allDevices( false ),
	productNameFontSize: { Desktop: '18', Tablet: '18', Mobile: '17' },
	productNameFontWeight: '500',
	productNameColor: 'inherit',
	productNameColorHover: 'inherit',
	productPriceFontSize: allDevices( '15' ),
	productPriceFontWeight: '400',
	productPriceColor: 'inherit',
	productRegularPriceColor:
		'color-mix(in srgb, currentcolor 75%, transparent)',
	salePriceFirst: true,
	productDescriptionColor: 'inherit',
	termLabelColor: 'inherit',
	termLabelColorHover: 'inherit',
	readMoreColor: 'inherit',
	readMoreColorHover: 'inherit',
	productMetaColor: 'inherit',
	productMetaLabelColor: 'inherit',
	productStockColor: 'inherit',

	/* Badges: a label along the bottom of the small photo. */
	saleBadgeContent: 'percentage',
	saleBadgePosition: 'bottom-left',
	saleBadgeShape: 'square',
	saleBadgeBackgroundColor: '#c92420',
	saleBadgeBorderRadiusDesktop: emptyBox,
	saleBadgeFontSize: allDevices( '12' ),
	saleBadgeFontWeight: '600',
	outOfStockBadgePosition: 'bottom-left',
	outOfStockBadgeFontSize: allDevices( '12' ),
};

/**
 * Picker thumbnail: a line of small photos with text between two thin lines,
 * running out of both edges, and the pause button at its end.
 *
 * @return SVG.
 */
const TickerPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<path d="M0 28.5h120M0 61.5h120" stroke="#15171a" />
		<path d="M44.5 29v32M101.5 29v32" stroke="#15171a" />
		<rect x="0" y="34" width="8" height="22" fill="#d5dce3" />
		<rect x="13" y="39" width="25" height="4" rx="2" fill="#15171a" />
		<rect x="13" y="47" width="15" height="3.5" rx="1.75" fill="#6b7280" />
		<rect x="49" y="34" width="22" height="22" fill="#d5dce3" />
		<circle cx="60" cy="45" r="6" fill="#8b98a5" />
		<rect x="75" y="39" width="21" height="4" rx="2" fill="#15171a" />
		<rect x="75" y="47" width="12" height="3.5" rx="1.75" fill="#c92420" />
		<rect x="106" y="29" width="14" height="32" fill="#15171a" />
		<rect x="110" y="41" width="2" height="8" rx="1" fill="#ffffff" />
		<rect x="114" y="41" width="2" height="8" rx="1" fill="#ffffff" />
	</svg>
);

const presetTicker: Preset = {
	value: 'ticker',
	label: __( 'Ticker', 'gslider-blocks' ),
	description: __(
		'One slim moving line of small photos with a name and a price, for the top of a shop or between two sections. It has a pause button.',
		'gslider-blocks'
	),
	preview: <TickerPreview />,
	styles: tickerStyles,
	attributes: Object.entries( tickerStyles ).map( ( [ label, value ] ) => ( {
		label,
		value,
	} ) ),
};

export default presetTicker;
