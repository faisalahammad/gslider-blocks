import { __ } from '@wordpress/i18n';
import { allDevices, baseStyles, box, presetAttributes } from './baseStyles';
import type { Preset, PresetStyles } from './baseStyles';

/** The corners of the frame. */
const corners = box( '16' );

/**
 * One large case at a time, with the edge of the next one beside it. What no
 * setting can say is in `styles/_preset-collection-carousel.scss`.
 */
const carouselStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'collection',
	presetLayout: 'carousel',

	collectionLayout: 'carousel',
	carouselPerColumnGap: allDevices( 12 ),
	infiniteLoop: true,
	speed: allDevices( 550 ),
	showNavigation: allDevices( true ),
	showCaseCount: true,

	navigationArrowPosition: 'bottom-right',
	navigationArrowPositionOutsidePadding: allDevices( '64' ),
	navigationArrowWidth: allDevices( '44' ),
	navigationArrowHeight: allDevices( '44' ),
	navigationArrowSize: allDevices( '18' ),
	navigationArrowColor: '#0e1216',
	navigationArrowNormalClassicColor: '#ffffff',
	navigationArrowHoverClassicColor: '#eceef1',

	paginationNormalDotsBgColor: '#76808c',
	paginationActiveDotsBgColor: '#0e1216',
	paginationNormalDotsWidth: allDevices( '10' ),
	paginationNormalDotsHeight: allDevices( '10' ),
	paginationActiveDotsWidth: allDevices( '24' ),
	paginationActiveDotsHeight: allDevices( '10' ),

	aspectRatio: { Desktop: '16/9', Tablet: '16/9', Mobile: '1/1' },
	frameBorderRadiusDesktop: corners,
	frameBorderRadiusTablet: corners,
	frameBorderRadiusMobile: corners,

	handleSize: allDevices( '44' ),
	labelColor: '#ffffff',
	labelBackgroundColor: '#0e1216b3',
	labelFontSize: allDevices( '13' ),
	labelFontWeight: '600',

	caseTitleFontSize: allDevices( '18' ),
	caseTitleFontWeight: '700',
};

/** The corners of a small picture. */
const smallCorners = box( '12' );

/**
 * Many small pictures with the buttons of their categories, each with a large
 * view. What no setting can say is in `styles/_preset-collection-gallery.scss`.
 */
const galleryStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'collection',
	presetLayout: 'gallery',

	collectionLayout: 'grid',
	gridColumns: { Desktop: 3, Tablet: 2, Mobile: 1 },
	casesGap: { Desktop: 24, Tablet: 20, Mobile: 24 },
	showExpandButton: true,

	showCategoryFilter: true,
	filterAlign: allDevices( 'left' ),
	filterButtonColor: '#30363d',
	filterButtonBackgroundColor: '#ffffff',
	filterButtonActiveColor: '#ffffff',
	filterButtonActiveBackgroundColor: '#0e1216',
	filterButtonFontSize: allDevices( '14' ),
	filterButtonFontWeight: '600',

	aspectRatio: allDevices( '4/3' ),
	frameBorderRadiusDesktop: smallCorners,
	frameBorderRadiusTablet: smallCorners,
	frameBorderRadiusMobile: smallCorners,

	handleSize: allDevices( '32' ),
	labelColor: '#ffffff',
	labelBackgroundColor: '#0e1216b3',
	labelFontSize: allDevices( '11' ),
	labelFontWeight: '600',

	caseTitleFontSize: allDevices( '16' ),
	caseTitleFontWeight: '700',
};

/** No space between the edge of a card, or of its link, and what is in it. */
const flush = box( '0' );

/**
 * Three cards in a row, each with a comparison, facts and a link. What no
 * setting can say is in `styles/_preset-collection-cards.scss`.
 */
const cardsStyles: PresetStyles = {
	...baseStyles,
	presetStyle: 'collection',
	presetLayout: 'cards',

	collectionLayout: 'grid',
	contentLayout: 'card',
	gridColumns: { Desktop: 3, Tablet: 2, Mobile: 1 },
	gridPhoneRow: true,
	casesGap: { Desktop: 20, Tablet: 20, Mobile: 12 },

	aspectRatio: allDevices( '3/2' ),
	handleSize: allDevices( '36' ),
	labelColor: '#ffffff',
	labelBackgroundColor: '#0e1216b3',
	labelFontSize: allDevices( '11' ),
	labelFontWeight: '600',

	caseCardBackgroundColor: '#ffffff',
	caseCardPaddingDesktop: flush,
	caseCardPaddingTablet: flush,
	caseCardPaddingMobile: flush,

	caseTitleColor: '#0e1216',
	caseTitleFontSize: allDevices( '21' ),
	caseTitleFontWeight: '700',
	caseTextColor: '#5c6570',
	caseTextFontSize: allDevices( '15' ),
	caseDetailsColor: '#0e1216',
	caseDetailsFontSize: allDevices( '14' ),

	caseButtonColor: '#0e1216',
	caseButtonColorHover: '#0e1216',
	caseButtonBackgroundColor: 'transparent',
	caseButtonBackgroundColorHover: 'transparent',
	caseButtonFontSize: allDevices( '15' ),
	caseButtonFontWeight: '600',
	caseButtonPaddingDesktop: flush,
	caseButtonPaddingTablet: flush,
	caseButtonPaddingMobile: flush,
};

/**
 * Picker thumbnail: a comparison with the edge of the next one, and under it the
 * dots and the two arrows.
 *
 * @return SVG.
 */
const CollectionPreview = () => (
	<svg
		viewBox="0 0 120 90"
		width="120"
		height="90"
		fill="none"
		aria-hidden="true"
	>
		<rect x="8" y="10" width="92" height="54" rx="3" fill="#b4bcc7" />
		<path d="M54 10h43a3 3 0 0 1 3 3v48a3 3 0 0 1-3 3H54z" fill="#5f8fc4" />
		<path d="M104 13a3 3 0 0 1 3-3h5v54h-5a3 3 0 0 1-3-3z" fill="#dfe4ea" />
		<path d="M54 10v54" stroke="#ffffff" strokeWidth="2" />
		<circle cx="54" cy="37" r="8" fill="#ffffff" />
		<path
			d="M51.5 34l-3 3 3 3M56.5 34l3 3-3 3"
			stroke="#333333"
			strokeWidth="1.5"
		/>
		<rect x="8" y="73" width="12" height="5" rx="2.5" fill="#15171a" />
		<circle cx="26.5" cy="75.5" r="2.5" fill="#76808c" />
		<circle cx="34.5" cy="75.5" r="2.5" fill="#76808c" />
		<circle cx="91" cy="75.5" r="6" stroke="#76808c" />
		<circle cx="106" cy="75.5" r="6" stroke="#76808c" />
		<path
			d="M92 73l-2.5 2.5L92 78M105 73l2.5 2.5L105 78"
			stroke="#15171a"
		/>
	</svg>
);

const presetCollection: Preset = {
	value: 'collection',
	label: __( 'Collection', 'gslider-blocks' ),
	description: __(
		'For several cases in one block. The visitor moves from case to case, and the divider in each one.',
		'gslider-blocks'
	),
	preview: <CollectionPreview />,
	layouts: [
		{
			value: 'carousel',
			label: __( 'Carousel', 'gslider-blocks' ),
			styles: carouselStyles,
		},
		{
			value: 'gallery',
			label: __( 'Gallery', 'gslider-blocks' ),
			styles: galleryStyles,
		},
		{
			value: 'cards',
			label: __( 'Cards', 'gslider-blocks' ),
			styles: cardsStyles,
		},
	],
	styles: carouselStyles,
	attributes: presetAttributes( carouselStyles ),
};

export default presetCollection;
