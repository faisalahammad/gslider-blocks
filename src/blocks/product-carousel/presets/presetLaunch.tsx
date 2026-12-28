import { __ } from '@wordpress/i18n';
import { baseStyles, allDevices, box, emptyBox } from './baseStyles';
import type { Preset, PresetStyles } from '../types';

/**
 * Launch: for a new arrival or a campaign. One product at a time, changing
 * with a fade: a large photo that fills its side of a soft blue card, and
 * beside it the rating, a very large name, the short description, the price
 * and the button. On phones the text goes below the photo. Autoplay stays
 * off, ready to switch on in the carousel settings.
 *
 * It starts from the shared base values, so it sets every key of the shared
 * preset key set. The fade needs one product per view on every device (the
 * carousel keeps it to that case). On the card #dde7f1 the text #10233c is
 * 12.6:1, the description and the crossed-out price #3a4d66 6.9:1 and the
 * star 4.3:1; the button is white on #10233c, 15.8:1, on hover 8.9:1.
 */
export const launchStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'launch',

	/* Carousel: one product, with its number under it. */
	carouselEffect: 'fade',
	carouselPerColumn: allDevices( 1 ),
	carouselPerColumnGap: allDevices( 24 ),
	peekNextProduct: allDevices( false ),
	paginationType: 'fraction',
	navigationArrowColor: '#ffffff',
	navigationArrowColorHover: '#ffffff',
	navigationArrowNormalClassicColor: '#10233c',
	navigationArrowHoverClassicColor: '#234a7d',

	/* Card: the photo reaches its edges. */
	productCardNormalClassicColor: '#dde7f1',
	productCardPaddingDesktop: box( '0' ),
	productCardPaddingMobile: emptyBox,
	productCardBorder: 'none',
	productCardBorderColor: '',
	productCardBorderHoverColor: '',
	productCardBorderDesktop: emptyBox,
	productCardBorderRadiusDesktop: box( '28' ),
	productCardBorderRadiusMobile: box( '20' ),
	productCardBoxShadowHoverCssValue: '',

	/* Photo: from a size large enough for it. */
	productImageSize: 'large',
	productImageRatio: '5/4',

	/* Text: the rating, the name, the description, the price and the button. */
	contentPosition: { Desktop: 'right', Tablet: 'right', Mobile: 'below' },
	cardElementOrder: [
		'terms',
		'rating',
		'name',
		'description',
		'meta',
		'stock',
		'price',
		'button',
	],
	ratingStyle: 'compact',
	showReviewCount: true,
	ratingStarColor: '#a85400',
	termLabelColor: '#3a4d66',
	termLabelColorHover: '#10233c',
	productNameFontSize: { Desktop: '52', Tablet: '36', Mobile: '32' },
	productNameFontWeight: '700',
	productNameColor: '#10233c',
	productNameColorHover: '#234a7d',
	showProductDescription: allDevices( true ),
	productDescriptionFontSize: { Desktop: '17', Tablet: '16', Mobile: '16' },
	productDescriptionLineHeight: { Desktop: '26', Tablet: '24', Mobile: '24' },
	productDescriptionColor: '#3a4d66',
	readMoreColor: '#10233c',
	readMoreColorHover: '#234a7d',
	productMetaColor: '#10233c',
	productMetaLabelColor: '#3a4d66',
	productStockColor: '#3a4d66',

	/* The price and the button on one line. */
	priceBesideButton: true,
	salePriceFirst: true,
	productPriceFontSize: { Desktop: '26', Tablet: '22', Mobile: '22' },
	productPriceColor: '#10233c',
	productRegularPriceColor: '#3a4d66',
	actionsFullWidth: allDevices( false ),
	productButtonFontSize: { Desktop: '17', Tablet: '16', Mobile: '16' },
	productButtonBackgroundColor: '#10233c',
	productButtonBackgroundColorHover: '#234a7d',
	productButtonPaddingDesktop: {
		top: '16',
		right: '32',
		bottom: '16',
		left: '32',
	},
	productButtonPaddingTablet: {
		top: '14',
		right: '26',
		bottom: '14',
		left: '26',
	},
	productButtonBorderRadiusDesktop: box( '40' ),

	/* Sale badge: the discount in a pill. */
	saleBadgeContent: 'percentage',
	saleBadgePosition: 'top-left',
	saleBadgeShape: 'pill',
	saleBadgeBackgroundColor: '#c92420',
	saleBadgeBorderRadiusDesktop: emptyBox,
	saleBadgeFontSize: allDevices( '15' ),
	saleBadgeFontWeight: '700',
};

/**
 * Picker thumbnail: one wide blue card with a photo on its left side, a
 * large name, two text lines, the price and a round-ended button.
 *
 * @return SVG.
 */
const LaunchPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect x="4" y="10" width="112" height="62" rx="9" fill="#dde7f1" />
		<path
			d="M13 10h50v62H13a9 9 0 0 1-9-9V19a9 9 0 0 1 9-9z"
			fill="#9fb4cb"
		/>
		<circle cx="33" cy="33" r="8" fill="#dde7f1" />
		<path d="M17 72c0-14 7-24 16-24s16 10 16 24z" fill="#10233c" />
		<rect x="70" y="22" width="38" height="8" rx="3" fill="#10233c" />
		<rect x="70" y="36" width="38" height="3" rx="1.5" fill="#7389a3" />
		<rect x="70" y="42" width="28" height="3" rx="1.5" fill="#7389a3" />
		<rect x="70" y="55" width="12" height="4" rx="2" fill="#10233c" />
		<rect x="86" y="51.5" width="24" height="11" rx="5.5" fill="#10233c" />
		<rect x="54" y="79" width="12" height="4" rx="2" fill="#10233c" />
	</svg>
);

const presetLaunch: Preset = {
	value: 'launch',
	label: __( 'Launch', 'gslider-blocks' ),
	description: __(
		'For a new arrival or a campaign: one product at a time, with a large photo beside a very large name, the short description, the price and the button. Autoplay is ready to switch on.',
		'gslider-blocks'
	),
	preview: <LaunchPreview />,
	styles: launchStyles,
	attributes: Object.entries( launchStyles ).map( ( [ label, value ] ) => ( {
		label,
		value,
	} ) ),
};

export default presetLaunch;
