import { __ } from '@wordpress/i18n';
import { baseStyles, allDevices, box, emptyBox } from './baseStyles';
import type { Preset, PresetStyles } from '../types';

/**
 * Mosaic: a grid on desktops in which the first product takes the place of
 * four, with its photo filling the card and its name, price and button in a
 * bar on the photo. The other products are small cards with a name and a
 * price. On tablets and phones it is a row to swipe.
 *
 * It starts from the shared base values, so it sets every key of the shared
 * preset key set. The grid is the shared "Desktop Grid / Mobile Carousel"
 * mode with the large first product. On the card's #eaeff3 the text is
 * 14.3:1 and the crossed-out price 6.6:1; the button is white on #2f4a2c
 * (9.8:1), on hover on #1c2f1a (14.3:1). The bar takes the card's colour, so
 * changing the card's colour changes both.
 */
export const mosaicStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'mosaic',

	/* Layout: four columns, the first product two wide and two high. */
	carouselMode: 'mobile-only',
	desktopGridColumns: 4,
	desktopGridGap: 16,
	largeFirstProduct: true,
	carouselPerColumn: { Desktop: 4, Tablet: 2, Mobile: 1 },
	carouselPerColumnGap: { Desktop: 16, Tablet: 16, Mobile: 12 },
	peekNextProduct: { Desktop: false, Tablet: true, Mobile: true },
	navigationArrowColor: '#2f4a2c',
	navigationArrowColorHover: '#ffffff',
	navigationArrowNormalClassicColor: '#eaeff3',
	navigationArrowHoverClassicColor: '#2f4a2c',

	/* Card: a quiet surface without a border, a shadow or padding. */
	productCardNormalClassicColor: '#eaeff3',
	productCardPaddingDesktop: emptyBox,
	productCardPaddingMobile: emptyBox,
	productCardBorder: 'none',
	productCardBorderColor: '',
	productCardBorderHoverColor: '',
	productCardBorderDesktop: emptyBox,
	productCardBorderRadiusDesktop: box( '20' ),
	productCardBoxShadowHoverCssValue: '',

	/* Photo: from a size large enough for the first product. */
	productImageSize: 'large',
	productImageRatio: '5/4',
	productImageBorderRadiusDesktop: emptyBox,

	/* Text */
	showProductRating: allDevices( false ),
	productNameFontSize: allDevices( '16' ),
	productNameFontWeight: '500',
	productNameColor: '#16211a',
	productNameColorHover: '#16211a',
	productPriceFontSize: allDevices( '15' ),
	productPriceFontWeight: '500',
	productPriceColor: '#16211a',
	productRegularPriceColor: '#4b5560',
	salePriceFirst: true,
	productDescriptionColor: '#4b5560',
	termLabelColor: '#4b5560',
	termLabelColorHover: '#16211a',
	readMoreColor: '#16211a',
	readMoreColorHover: '#2f4a2c',
	productMetaColor: '#4b5560',
	productMetaLabelColor: '#16211a',
	productStockColor: '#4b5560',
	ratingStarColor: '#9a5800',

	/* The button */
	actionsFullWidth: allDevices( false ),
	productButtonFontSize: allDevices( '15' ),
	productButtonBackgroundColor: '#2f4a2c',
	productButtonBackgroundColorHover: '#1c2f1a',
	productButtonPaddingDesktop: {
		top: '13',
		right: '20',
		bottom: '13',
		left: '20',
	},
	/* On touch screens at least 44px high. */
	productButtonPaddingTablet: {
		top: '15',
		right: '20',
		bottom: '15',
		left: '20',
	},
	productButtonBorderRadiusDesktop: box( '10' ),

	/* Sale badge: the discount in a pill. */
	saleBadgeContent: 'percentage',
	saleBadgePosition: 'top-left',
	saleBadgeShape: 'pill',
	saleBadgeBackgroundColor: '#c92420',
	saleBadgeBorderRadiusDesktop: emptyBox,
	saleBadgeFontSize: allDevices( '13' ),
	saleBadgeFontWeight: '700',
};

/**
 * Picker thumbnail: a large card with a bar on it beside four small cards.
 *
 * @return SVG.
 */
const MosaicPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect x="4" y="9" width="54" height="72" rx="6" fill="#a9bfa4" />
		<circle cx="31" cy="33" r="13" fill="#2f4a2c" fillOpacity="0.7" />
		<rect x="8" y="62" width="46" height="15" rx="4" fill="#ffffff" />
		<rect x="12" y="66" width="17" height="3" rx="1.5" fill="#16211a" />
		<rect x="12" y="71" width="10" height="2.5" rx="1.25" fill="#4b5560" />
		<rect x="36" y="65.5" width="15" height="8" rx="2.5" fill="#2f4a2c" />
		{ [
			[ 62, 9 ],
			[ 91, 9 ],
			[ 62, 47 ],
			[ 91, 47 ],
		].map( ( [ x, y ] ) => (
			<g key={ `${ x }-${ y }` }>
				<rect
					x={ x }
					y={ y }
					width="25"
					height="34"
					rx="4"
					fill="#e2e9ee"
				/>
				<circle cx={ x + 12.5 } cy={ y + 12 } r="6" fill="#a9b8c2" />
				<rect
					x={ x + 4 }
					y={ y + 23 }
					width="14"
					height="2.5"
					rx="1.25"
					fill="#16211a"
				/>
				<rect
					x={ x + 4 }
					y={ y + 28 }
					width="8"
					height="2"
					rx="1"
					fill="#4b5560"
				/>
			</g>
		) ) }
	</svg>
);

const presetMosaic: Preset = {
	value: 'mosaic',
	label: __( 'Mosaic', 'gslider-blocks' ),
	description: __(
		'A desktop grid that leads with one large product and its button, and shows the others as small cards beside it. A row to swipe on tablets and phones.',
		'gslider-blocks'
	),
	preview: <MosaicPreview />,
	styles: mosaicStyles,
	attributes: Object.entries( mosaicStyles ).map( ( [ label, value ] ) => ( {
		label,
		value,
	} ) ),
};

export default presetMosaic;
