import { __ } from '@wordpress/i18n';
import { baseStyles, allDevices, box, emptyBox } from './baseStyles';
import type { Preset, PresetStyles } from '../types';

/**
 * Noir: for premium shops. The whole photo stands free, whatever its
 * background; a near-black panel under it holds the category in small gold
 * capitals, a light name, and the price beside a gold button.
 *
 * It starts from the shared base values, so it sets every key of the shared
 * preset key set. On the card colour #0e1b18 the cream text #f1ece0 is
 * 15:1, the gold #d9c9a3 10.8:1 and the crossed-out price #b3ad9f 7.9:1.
 * The button is #0e1b18 on the gold, on hover on #f1ece0. The card brings
 * its own background, so it stands on a dark or a light section.
 */
export const noirStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'noir',

	/* Carousel: three large photos, part of the next on small screens. The
	   bar and the arrows show on dark and light sections. */
	carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: 1 },
	carouselPerColumnGap: { Desktop: 20, Tablet: 16, Mobile: 12 },
	peekNextProduct: { Desktop: false, Tablet: true, Mobile: true },
	paginationType: 'progressbar',
	paginationProgressbarBGColor: '#8a8a7a59',
	paginationProgressbarBGActiveColor: '#a88c4f',
	paginationProgressbarHeight: allDevices( '2' ),
	navigationArrowColor: '#f1ece0',
	navigationArrowColorHover: '#0e1b18',
	navigationArrowNormalClassicColor: '#1f332d',
	navigationArrowHoverClassicColor: '#d9c9a3',

	/* Card: near black, with square corners; the photo reaches its edges. */
	productCardNormalClassicColor: '#0e1b18',
	productCardPaddingDesktop: box( '0' ),
	productCardPaddingMobile: emptyBox,
	productCardBorder: 'none',
	productCardBorderColor: '',
	productCardBorderHoverColor: '',
	productCardBorderDesktop: emptyBox,
	productCardBorderRadiusDesktop: emptyBox,
	productCardBoxShadowHoverCssValue: '',

	/* Photo: 4:5, from a size large enough for it. */
	productImageSize: 'woocommerce_single',
	productImageRatio: '4/5',
	imageHoverZoom: 'zoom-in',

	/* Text on the panel under the photo. */
	showCategoryLabel: allDevices( true ),
	showProductRating: allDevices( false ),
	termLabelColor: '#d9c9a3',
	termLabelColorHover: '#f1ece0',
	productNameFontSize: { Desktop: '21', Tablet: '20', Mobile: '20' },
	productNameFontWeight: '400',
	productNameColor: '#f1ece0',
	productNameColorHover: '#d9c9a3',
	priceBesideButton: true,
	productPriceFontSize: allDevices( '17' ),
	productPriceFontWeight: '500',
	productPriceColor: '#f1ece0',
	productRegularPriceColor: '#b3ad9f',
	salePriceFirst: true,
	productDescriptionColor: '#d8d3c7',
	readMoreColor: '#d9c9a3',
	readMoreColorHover: '#f1ece0',
	productMetaColor: '#f1ece0',
	productMetaLabelColor: '#b3ad9f',
	ratingStarColor: '#d9c9a3',
	productStockColor: '#d8d3c7',
	stockBarColor: '#d9c9a3',
	stockBarTrackColor: '#46564f',
	saleCountdownColor: '#d9c9a3',
	saleCountdownBoxColor: '#1f332d',

	/* The button: gold, light on hover. */
	actionsFullWidth: allDevices( false ),
	productButtonFontSize: allDevices( '14' ),
	productButtonFontWeight: '600',
	productButtonColor: '#0e1b18',
	productButtonColorHover: '#0e1b18',
	productButtonBackgroundColor: '#d9c9a3',
	productButtonBackgroundColorHover: '#f1ece0',
	productButtonPaddingDesktop: {
		top: '11',
		right: '18',
		bottom: '11',
		left: '18',
	},
	/* On touch screens at least 44px high. */
	productButtonPaddingTablet: {
		top: '15',
		right: '18',
		bottom: '15',
		left: '18',
	},
	productButtonBorderRadiusDesktop: box( '0' ),

	/* Badges: gold on the photo, dark when sold out. */
	saleBadgeContent: 'percentage',
	saleBadgePosition: 'top-left',
	saleBadgeShape: 'square',
	saleBadgeColor: '#0e1b18',
	saleBadgeBackgroundColor: '#d9c9a3',
	saleBadgeBorderRadiusDesktop: emptyBox,
	saleBadgeFontSize: allDevices( '13' ),
	saleBadgeFontWeight: '600',
	outOfStockBadgeColor: '#f1ece0',
	outOfStockBadgeBackgroundColor: '#0e1b18',
};

/**
 * Picker thumbnail: two photos on dark panels with a gold category, a light
 * name, and the price beside a gold button; a thin progress bar under them.
 *
 * @return SVG.
 */
const NoirPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect width="120" height="90" rx="4" fill="#eceae4" />
		<rect x="8" y="6" width="50" height="40" fill="#b9b4ab" />
		<rect x="8" y="46" width="50" height="32" fill="#0e1b18" />
		<rect x="13" y="51" width="13" height="2" rx="1" fill="#d9c9a3" />
		<rect x="13" y="56" width="30" height="4" rx="2" fill="#f1ece0" />
		<rect
			x="13"
			y="64"
			width="40"
			height="0.75"
			fill="#d9c9a3"
			fillOpacity="0.4"
		/>
		<rect x="13" y="69" width="11" height="3.5" rx="1.75" fill="#f1ece0" />
		<rect x="33" y="67.5" width="20" height="6.5" fill="#d9c9a3" />
		<rect x="62" y="6" width="50" height="40" fill="#a3875f" />
		<rect x="62" y="46" width="50" height="32" fill="#0e1b18" />
		<rect x="67" y="51" width="13" height="2" rx="1" fill="#d9c9a3" />
		<rect x="67" y="56" width="24" height="4" rx="2" fill="#f1ece0" />
		<rect
			x="67"
			y="64"
			width="40"
			height="0.75"
			fill="#d9c9a3"
			fillOpacity="0.4"
		/>
		<rect x="67" y="69" width="11" height="3.5" rx="1.75" fill="#f1ece0" />
		<rect x="87" y="67.5" width="20" height="6.5" fill="#d9c9a3" />
		<rect x="8" y="83" width="104" height="1.5" fill="#cfcabd" />
		<rect x="8" y="83" width="34" height="1.5" fill="#a88c4f" />
	</svg>
);

const presetNoir: Preset = {
	value: 'noir',
	label: __( 'Noir', 'gslider-blocks' ),
	description: __(
		'For premium shops: the whole photo over a near-black panel, with the category in small gold capitals, a light name, and the price beside a gold button.',
		'gslider-blocks'
	),
	preview: <NoirPreview />,
	styles: noirStyles,
	attributes: Object.entries( noirStyles ).map( ( [ label, value ] ) => ( {
		label,
		value,
	} ) ),
};

export default presetNoir;
