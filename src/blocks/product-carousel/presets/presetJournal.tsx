import { __ } from '@wordpress/i18n';
import { baseStyles, allDevices, box, emptyBox } from './baseStyles';
import type { Preset, PresetStyles } from '../types';

/**
 * Journal: a page of a magazine. A tall photo fills one half of a warm card;
 * the other half has the category, a large light name and the description,
 * with the price and a link to buy at the bottom.
 *
 * It starts from the shared base values, so it sets every key of the shared
 * preset key set. On the card's #fffaf2 the text is 15.3:1, the description
 * 7.8:1, the category 6:1 and the link 6.8:1. The button has no surface,
 * only its underline and an arrow (style.scss). In a narrow card the text
 * goes below the photo, as on phones.
 */
export const journalStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'journal',

	/* Carousel: two pages. */
	carouselPerColumn: { Desktop: 2, Tablet: 1, Mobile: 1 },
	carouselPerColumnGap: { Desktop: 24, Tablet: 20, Mobile: 14 },
	peekNextProduct: { Desktop: false, Tablet: true, Mobile: true },
	navigationArrowColor: '#fffaf2',
	navigationArrowColorHover: '#fffaf2',
	navigationArrowNormalClassicColor: '#2b2019',
	navigationArrowHoverClassicColor: '#99391a',

	/* Card: warm paper with square corners; the photo reaches its edges. */
	productCardNormalClassicColor: '#fffaf2',
	productCardPaddingDesktop: box( '0' ),
	productCardPaddingMobile: emptyBox,
	productCardBorder: 'none',
	productCardBorderColor: '',
	productCardBorderHoverColor: '',
	productCardBorderDesktop: emptyBox,
	productCardBorderRadiusDesktop: emptyBox,
	productCardBoxShadowHoverCssValue: '',

	/* Photo: tall, from a size large enough for it. */
	productImageSize: 'woocommerce_single',
	productImageRatio: '3/4',
	productImageBorderRadiusDesktop: emptyBox,

	/* Text: the price stands with the link at the bottom. */
	contentPosition: { Desktop: 'right', Tablet: 'right', Mobile: 'below' },
	cardElementOrder: [
		'terms',
		'name',
		'rating',
		'description',
		'meta',
		'stock',
		'price',
		'button',
	],
	showCategoryLabel: allDevices( true ),
	showProductRating: allDevices( false ),
	termLabelColor: '#7a5a45',
	termLabelColorHover: '#2b2019',
	productNameFontSize: { Desktop: '30', Tablet: '30', Mobile: '26' },
	productNameFontWeight: '400',
	productNameColor: '#2b2019',
	productNameColorHover: '#99391a',
	showProductDescription: allDevices( true ),
	productDescriptionFontSize: allDevices( '15' ),
	productDescriptionLineHeight: allDevices( '24' ),
	productDescriptionColor: '#5d4c41',
	readMoreColor: '#2b2019',
	readMoreColorHover: '#99391a',
	productMetaColor: '#5d4c41',
	productMetaLabelColor: '#2b2019',
	productStockColor: '#5d4c41',
	ratingStarColor: '#a85400',
	productPriceFontSize: allDevices( '18' ),
	productPriceFontWeight: '500',
	productPriceColor: '#2b2019',
	productRegularPriceColor: '#7a5a45',
	salePriceFirst: true,

	/* The button: a link with a line under it. */
	actionsFullWidth: allDevices( false ),
	productButtonFontSize: allDevices( '16' ),
	productButtonColor: '#99391a',
	productButtonColorHover: '#6f2610',
	productButtonBackgroundColor: 'transparent',
	productButtonBackgroundColorHover: 'transparent',
	productButtonPaddingDesktop: {
		top: '10',
		right: '0',
		bottom: '10',
		left: '0',
	},
	/* On touch screens 44px high, with the line as close to the text. */
	productButtonPaddingTablet: {
		top: '18',
		right: '0',
		bottom: '10',
		left: '0',
	},
	productButtonBorderRadiusDesktop: box( '0' ),

	/* Sale badge: the discount on a dark label. */
	saleBadgeContent: 'percentage',
	saleBadgePosition: 'top-left',
	saleBadgeShape: 'square',
	saleBadgeBackgroundColor: '#99391a',
	saleBadgeBorderRadiusDesktop: emptyBox,
	saleBadgeFontSize: allDevices( '14' ),
	saleBadgeFontWeight: '600',
};

/**
 * Picker thumbnail: a tall photo beside a large name, lines of text and an
 * underlined link.
 *
 * @return SVG.
 */
const JournalPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect x="4" y="8" width="112" height="74" fill="#f8eddc" />
		<rect x="4" y="8" width="52" height="74" fill="#c9ab8f" />
		<circle cx="30" cy="36" r="9" fill="#f8eddc" />
		<path
			d="M12 82c0-19 7-32 18-32s18 13 18 32z"
			fill="#7a5a45"
			fillOpacity="0.8"
		/>
		<rect x="63" y="16" width="16" height="3" rx="1.5" fill="#a98a73" />
		<rect x="63" y="23" width="44" height="6" rx="3" fill="#2b2019" />
		<rect x="63" y="32" width="30" height="6" rx="3" fill="#2b2019" />
		<rect x="63" y="44" width="46" height="2.5" rx="1.25" fill="#b9a596" />
		<rect x="63" y="49" width="38" height="2.5" rx="1.25" fill="#b9a596" />
		<rect x="63" y="60" width="15" height="4" rx="2" fill="#2b2019" />
		<path
			d="M63 74h30m-5-4l5 4-5 4"
			stroke="#99391a"
			strokeWidth="1.75"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);

const presetJournal: Preset = {
	value: 'journal',
	label: __( 'Journal', 'gslider-blocks' ),
	description: __(
		'Reads like a magazine page: a tall photo beside a large light name and a few lines about the product, with a link to buy at the bottom.',
		'gslider-blocks'
	),
	preview: <JournalPreview />,
	styles: journalStyles,
	attributes: Object.entries( journalStyles ).map( ( [ label, value ] ) => ( {
		label,
		value,
	} ) ),
};

export default presetJournal;
