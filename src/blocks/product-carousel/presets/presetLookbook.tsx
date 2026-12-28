import { __ } from '@wordpress/i18n';
import { baseStyles, allDevices, box, emptyBox } from './baseStyles';
import type { Preset, PresetStyles } from '../types';

/**
 * Lookbook: the photo is the whole card. The name and the price stand on a
 * low white caption that floats on it, with a round dark button at its end.
 * The caption lets a little of the photo through, blurred, so it suits light
 * and dark photos alike. Nothing waits for a hover, so phones show the same
 * card.
 *
 * It starts from the shared base values, so it sets every key of the shared
 * preset key set. The caption is 88% white (buildContentPositionStyles.ts):
 * on a black photo, the darkest case, the text #15171a is still 13.6:1 and
 * the details #50575e 5.6:1. The button is white on #15171a (18:1).
 */
export const lookbookStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'lookbook',

	/* Carousel: three photos, close together. */
	carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: 1 },
	carouselPerColumnGap: { Desktop: 16, Tablet: 14, Mobile: 12 },
	peekNextProduct: { Desktop: false, Tablet: true, Mobile: true },
	navigationArrowPositionType: 'inside',
	navigationArrowColor: '#15171a',
	navigationArrowColorHover: '#ffffff',
	navigationArrowNormalClassicColor: '#ffffff',
	navigationArrowHoverClassicColor: '#15171a',

	/* Card: the photo to every edge. */
	productCardPaddingDesktop: box( '0' ),
	productCardPaddingMobile: emptyBox,
	productCardBorder: 'none',
	productCardBorderColor: '',
	productCardBorderHoverColor: '',
	productCardBorderDesktop: emptyBox,
	productCardBorderRadiusDesktop: box( '22' ),
	productCardBorderRadiusMobile: box( '18' ),
	productCardBoxShadowHoverCssValue: '',

	/* Photo: tall, from a size large enough for it. */
	productImageSize: 'woocommerce_single',
	productImageRatio: '3/4',
	imageHoverZoom: 'zoom-in',

	/* Text on the caption. */
	contentPosition: allDevices( 'over' ),
	contentOverStyle: 'caption',
	showProductRating: allDevices( false ),
	productNameFontSize: { Desktop: '18', Tablet: '17', Mobile: '17' },
	productNameColor: '#15171a',
	productNameColorHover: '#15171a',
	productPriceFontWeight: '500',
	productPriceColor: '#15171a',
	salePriceFirst: true,
	termLabelColorHover: '#15171a',
	readMoreColor: '#15171a',
	readMoreColorHover: '#15171a',
	productMetaColor: '#15171a',

	/* The round button. */
	addToCartStyle: 'icon',
	actionsFullWidth: allDevices( false ),
	productButtonBackgroundColor: '#15171a',
	productButtonBackgroundColorHover: '#3a3f45',
	productButtonBorderRadiusDesktop: box( '26' ),

	/* Sale badge: the discount, dark on white. */
	saleBadgeContent: 'percentage',
	saleBadgePosition: 'top-left',
	saleBadgeShape: 'pill',
	saleBadgeColor: '#15171a',
	saleBadgeBackgroundColor: '#ffffff',
	saleBadgeBorderRadiusDesktop: emptyBox,
	saleBadgeFontSize: allDevices( '13' ),
	saleBadgeFontWeight: '600',
	outOfStockBadgeFontSize: allDevices( '13' ),
	outOfStockBadgeBackgroundColor: '#15171a',
};

/**
 * Picker thumbnail: two photos that fill their cards, each with a white
 * caption that holds the name, the price and a round button.
 *
 * @return SVG.
 */
const LookbookPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect x="6" y="5" width="52" height="80" rx="8" fill="#b7c3cf" />
		<circle cx="32" cy="27" r="8.5" fill="#f1e2d6" />
		<path d="M13 85V64c0-17 7-26 19-26s19 9 19 26v21z" fill="#5f7d9c" />
		<rect x="10" y="62" width="44" height="19" rx="5" fill="#ffffff" />
		<rect x="14" y="67" width="23" height="4" rx="2" fill="#15171a" />
		<rect x="14" y="74" width="12" height="3" rx="1.5" fill="#6b727b" />
		<circle cx="47" cy="71.5" r="5" fill="#15171a" />
		<path
			d="M47 69.3v4.4M44.8 71.5h4.4"
			stroke="#ffffff"
			strokeWidth="1.2"
			strokeLinecap="round"
		/>
		<rect x="62" y="5" width="52" height="80" rx="8" fill="#d8c8b8" />
		<circle cx="88" cy="27" r="8.5" fill="#8a5a3c" />
		<path d="M69 85V64c0-17 7-26 19-26s19 9 19 26v21z" fill="#f4efe8" />
		<rect x="66" y="62" width="44" height="19" rx="5" fill="#ffffff" />
		<rect x="70" y="67" width="18" height="4" rx="2" fill="#15171a" />
		<rect x="70" y="74" width="12" height="3" rx="1.5" fill="#6b727b" />
		<circle cx="103" cy="71.5" r="5" fill="#15171a" />
		<path
			d="M103 69.3v4.4M100.8 71.5h4.4"
			stroke="#ffffff"
			strokeWidth="1.2"
			strokeLinecap="round"
		/>
	</svg>
);

const presetLookbook: Preset = {
	value: 'lookbook',
	label: __( 'Lookbook', 'gslider-blocks' ),
	description: __(
		'The photo is the whole card: the name and the price stand on a white caption that floats on it, with a round button to add the product. For fashion, jewelry and other shops with strong photos.',
		'gslider-blocks'
	),
	preview: <LookbookPreview />,
	styles: lookbookStyles,
	attributes: Object.entries( lookbookStyles ).map(
		( [ label, value ] ) => ( {
			label,
			value,
		} )
	),
};

export default presetLookbook;
