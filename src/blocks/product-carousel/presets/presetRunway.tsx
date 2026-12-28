import { __ } from '@wordpress/i18n';
import { allDevices, emptyBox, box } from './baseStyles';
import { studioStyles } from './presetStudio';
import type { Preset, PresetStyles } from '../types';

/**
 * Runway: for fashion. Tall 2:3 photos side by side with only a hairline
 * between them, made for a full-width block. Under each photo stand only the
 * name and, at the end of its line, the price. On hover and keyboard focus
 * the photo zooms a little and a bar with the add to cart text slides up;
 * touch screens always show the bar.
 *
 * It starts from the Studio values, whose text takes the colour of the page.
 * The arrows sit on the photos, so the row can reach both edges. The bar,
 * the arrows and the sale badge are #15171a on white (18:1), and the bar and
 * the arrows turn the two around on hover, so any photo keeps them readable.
 */
export const runwayStyles: PresetStyles = {
	...studioStyles,
	presetStyle: 'runway',

	/* Carousel: edge to edge, arrows on the photos, bullets only on phones. */
	carouselPerColumnGap: allDevices( 2 ),
	navigationArrowPositionType: 'inside',
	navigationArrowColor: '#15171a',
	navigationArrowColorHover: '#ffffff',
	navigationArrowNormalClassicColor: '#ffffff',
	navigationArrowHoverClassicColor: '#15171a',
	navigationArrowDesktopBorderRadius: box( '0' ),
	navigationArrowTabletBorderRadius: box( '0' ),
	navigationArrowMobileBorderRadius: box( '0' ),
	showPagination: { Desktop: false, Tablet: false, Mobile: true },

	/* Photo */
	productImageRatio: '2/3',
	productImageBorderRadiusDesktop: emptyBox,
	imageHoverZoom: 'zoom-in',

	/* The bar over the bottom of the photo: dark, so it does not look like the
	   photo ends early on a white page. */
	actionsOverImageStyle: 'panel',
	actionsOverImageMotion: 'slide',
	showQuickView: allDevices( false ),
	quickViewStyle: 'text',
	productButtonFontWeight: '500',
	productButtonColor: '#ffffff',
	productButtonColorHover: '#ffffff',
	productButtonBackgroundColor: '#15171a',
	productButtonBackgroundColorHover: '#3a3f45',
	productButtonPaddingDesktop: {
		top: '16',
		right: '14',
		bottom: '16',
		left: '14',
	},
	productButtonBorderRadiusDesktop: box( '0' ),

	/* Text: the name and the price on one line. */
	showCategoryLabel: allDevices( false ),
	showProductRating: allDevices( false ),
	ratingBesideLabels: false,
	priceBesideName: true,
	productNameFontWeight: '500',
	productPriceFontWeight: '400',

	/* Sale badge: a plain white label. */
	saleBadgeColor: '#15171a',
	saleBadgeBackgroundColor: '#ffffff',
	saleBadgeShape: 'square',
	saleBadgeFontWeight: '500',
};

/**
 * Picker thumbnail: tall photos from edge to edge; the second is pointed at,
 * with the bar over its bottom edge.
 *
 * @return SVG.
 */
const RunwayPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect x="0" y="4" width="39" height="68" fill="#d9d3cb" />
		<rect x="40.5" y="4" width="39" height="68" fill="#bfc9d4" />
		<rect x="81" y="4" width="39" height="68" fill="#e4e1dc" />
		<rect x="84" y="8" width="12" height="6" fill="#ffffff" />
		<rect x="40.5" y="61" width="39" height="11" fill="#15171a" />
		<rect x="44" y="65" width="18" height="3" rx="1.5" fill="#ffffff" />
		<path
			d="M70 66.5h6M74 64.5l2 2-2 2"
			stroke="#ffffff"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
		<rect x="3" y="78" width="16" height="4" rx="2" fill="#15171a" />
		<rect x="28" y="78" width="8" height="4" rx="2" fill="#5c626b" />
		<rect x="44" y="78" width="18" height="4" rx="2" fill="#15171a" />
		<rect x="68" y="78" width="8" height="4" rx="2" fill="#5c626b" />
		<rect x="84" y="78" width="14" height="4" rx="2" fill="#15171a" />
		<rect x="108" y="78" width="8" height="4" rx="2" fill="#5c626b" />
	</svg>
);

const presetRunway: Preset = {
	value: 'runway',
	label: __( 'Runway', 'gslider-blocks' ),
	description: __(
		'For fashion: tall photos side by side with the name and the price on one line. On hover a bar with the add to cart text slides up; touch screens always show it. Made for full width.',
		'gslider-blocks'
	),
	preview: <RunwayPreview />,
	styles: runwayStyles,
	attributes: Object.entries( runwayStyles ).map( ( [ label, value ] ) => ( {
		label,
		value,
	} ) ),
};

export default presetRunway;
