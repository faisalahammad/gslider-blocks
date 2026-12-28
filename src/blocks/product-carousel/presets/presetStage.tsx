import { __ } from '@wordpress/i18n';
import { baseStyles, allDevices, box, emptyBox } from './baseStyles';
import type { Preset, PresetStyles } from '../types';

/**
 * Stage: the product in the middle stands alone, with a tall photo and its
 * large name, price and button centred under it. The products beside it are
 * smaller, faded photos without text, so there is one thing to look at.
 *
 * It starts from the shared base values, so it sets every key of the shared
 * preset key set. There is no card: the text takes the colour of the section
 * the block is in, and the crossed-out price is mixed from it, so both stay
 * readable on light and dark pages. The button is white on #1f3fd6 (7.7:1),
 * on hover on #162d9c (11.1:1). What steps back is in style.scss: it needs
 * centred slides, so with them off every product shows in full.
 */
export const stageStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'stage',

	/* Carousel: the middle product and a part of its neighbours. */
	centeredSlides: true,
	carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: 1 },
	carouselPerColumnGap: allDevices( 0 ),
	peekNextProduct: { Desktop: false, Tablet: true, Mobile: true },
	navigationArrowColor: '#1f3fd6',
	navigationArrowColorHover: '#ffffff',
	navigationArrowNormalClassicColor: '#e6eafb',
	navigationArrowHoverClassicColor: '#1f3fd6',

	/* No card: no surface, border, padding or shadow. */
	productCardNormalClassicColor: '',
	productCardPaddingDesktop: emptyBox,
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
	productImageBorderRadiusDesktop: box( '24' ),

	/* Text: centred, in the colour of the page. */
	productTextAlign: allDevices( 'center' ),
	showProductRating: allDevices( false ),
	productNameFontSize: { Desktop: '28', Tablet: '26', Mobile: '24' },
	productNameColor: 'inherit',
	productNameColorHover: 'inherit',
	productPriceFontSize: allDevices( '18' ),
	productPriceFontWeight: '500',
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
	ratingStarColor: '#c77700',

	/* The button */
	actionsFullWidth: allDevices( false ),
	productButtonFontSize: allDevices( '16' ),
	productButtonBackgroundColor: '#1f3fd6',
	productButtonBackgroundColorHover: '#162d9c',
	productButtonPaddingDesktop: {
		top: '14',
		right: '30',
		bottom: '14',
		left: '30',
	},
	productButtonBorderRadiusDesktop: box( '40' ),

	/* Sale badge: the discount in a pill. */
	saleBadgeContent: 'percentage',
	saleBadgePosition: 'top-left',
	saleBadgeShape: 'pill',
	saleBadgeBackgroundColor: '#c92420',
	saleBadgeBorderRadiusDesktop: emptyBox,
	saleBadgeFontSize: allDevices( '14' ),
	saleBadgeFontWeight: '700',
};

/**
 * Picker thumbnail: a large photo in the middle with a name and a button
 * under it, between two smaller, faded photos.
 *
 * @return SVG.
 */
const StagePreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect x="0" y="13" width="34" height="42" rx="6" fill="#dfe4f4" />
		<rect x="86" y="13" width="34" height="42" rx="6" fill="#dfe4f4" />
		<rect x="39" y="4" width="42" height="56" rx="7" fill="#8fa0e6" />
		<circle cx="60" cy="26" r="8" fill="#e6eafb" />
		<path
			d="M44 60c0-14 7-23 16-23s16 9 16 23z"
			fill="#1f3fd6"
			fillOpacity="0.75"
		/>
		<rect x="43" y="65" width="34" height="5" rx="2.5" fill="#15171a" />
		<rect x="46" y="75" width="28" height="10" rx="5" fill="#1f3fd6" />
	</svg>
);

const presetStage: Preset = {
	value: 'stage',
	label: __( 'Stage', 'gslider-blocks' ),
	description: __(
		'One product in the middle with a tall photo, a large name and a button centered under it, between smaller, faded photos of the next ones.',
		'gslider-blocks'
	),
	preview: <StagePreview />,
	styles: stageStyles,
	attributes: Object.entries( stageStyles ).map( ( [ label, value ] ) => ( {
		label,
		value,
	} ) ),
};

export default presetStage;
