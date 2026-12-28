/**
 * Attribute sets for the test that freezes the CSS of the Post Carousel.
 *
 * A new option adds a case of its own. The frozen files of the cases that are
 * here stay as they are.
 */

/**
 * Internal dependencies
 */
import definitions from '../../attributes';
import { POST_CAROUSEL_PRESETS } from '../../preset';
import buildPresetUpdates from '../../../../carousel/inspector/buildPresetUpdates';
import {
	attributeSets,
	DEVICES,
	GRADIENTS,
	onDevices,
	plainBackgroundImages,
} from '../../../../test/helpers/styleCases';

const BLOCK_ID = 'gslider-post-carousel-test0001';

const {
	defaults,
	shown,
	empty,
	withoutDevices,
	zeros,
	onlyOn,
	partOfShown,
	everyBackground,
} = attributeSets( definitions, BLOCK_ID, {
	// One of a closed list.
	postLayoutMode: 'classic',
	carouselMode: 'carousel',
	carouselEffect: 'slide',
	carouselDirection: 'horizontal',
	paginationType: 'bullets',
	paginationPositionType: 'outside',
	navigationArrowPositionType: 'outside',
	navigationArrowPosition: 'center',
	taxonomyBadgeOverlayPosition: 'top-left',
	taxonomyBadgeOverlayVisibility: 'always',
	readMoreButtonWidth: 'full',
	postTitleAlign: { Desktop: 'left', Tablet: 'center', Mobile: 'right' },
	postExcerptAlign: { Desktop: 'center', Tablet: 'right', Mobile: 'left' },
	postCategoryAlign: { Desktop: 'right', Tablet: 'left', Mobile: 'center' },
	postTagAlign: { Desktop: 'left', Tablet: 'right', Mobile: 'center' },
	readMoreButtonAlign: { Desktop: 'right', Tablet: 'center', Mobile: 'left' },
	enableSpotlight: false,
	// The style code calculates with these.
	carouselPerColumn: { Desktop: 4, Tablet: 3, Mobile: 2 },
	carouselPerColumnGap: { Desktop: 41, Tablet: 31, Mobile: 21 },
	carouselVerticalHeight: { Desktop: 610, Tablet: 510, Mobile: 410 },
	gridTileGap: { Desktop: 31, Tablet: 21, Mobile: 11 },
	desktopGridColumns: 5,
	desktopGridGap: 25,
	heroHeightDesktop: 530,
	heroHeightTablet: 430,
	heroHeightMobile: 330,
	spotlightScaleSide: 0.91,
	spotlightOpacitySide: 0.61,
	newsroomMainWidth: 61,
	horizontalMediaWidth: 41,
	overlayScrimHeight: 71,
	timelineStemThickness: 3,
	timelineDotSize: 17,
} );

/**
 * A block with the default settings and some changes.
 *
 * @param {string} name    Name of the case and of its frozen file.
 * @param {Object} changes Attributes that are not at their default.
 * @return {Object} The case.
 */
const carousel = ( name, changes ) => ( {
	name,
	attributes: { ...defaults, ...changes },
} );

/**
 * The set `shown` with other values.
 *
 * @param {string} name    Name of the case and of its frozen file.
 * @param {Object} changes Attributes that differ.
 * @return {Object} The case.
 */
const variant = ( name, changes ) => ( {
	name,
	attributes: { ...shown, ...changes },
} );

/** The hover effects of the image, the card and the button, some at a time. */
const HOVER_EFFECTS = [
	[ 'scale', 'lift', 'grow' ],
	[ 'zoom-in', 'zoom', 'shrink' ],
	[ 'zoom-out', 'lift-zoom', 'float' ],
	[ 'zoom-rotate', 'pop', 'shift-right' ],
	[ 'opacity', 'shadow-depth', 'pulse' ],
	[ 'both', 'border-glow', 'shimmer' ],
	[ 'move-up', 'none', 'none' ],
	[ 'grayscale', 'none', 'none' ],
	[ 'grayscale-to-color', 'none', 'none' ],
	[ 'blur-to-clear', 'none', 'none' ],
	[ 'blur-clear', 'none', 'none' ],
	[ 'pan-left', 'none', 'none' ],
	[ 'pan-right', 'none', 'none' ],
	[ 'shine-sweep', 'none', 'none' ],
	[ 'overlay-fade', 'none', 'none' ],
	[ 'overlay-slide', 'none', 'none' ],
];

const ONE_COLUMN = { Desktop: 1, Tablet: 1, Mobile: 1 };

export default [
	{ name: 'defaults', attributes: defaults },

	// As the editor makes them when a preset is picked.
	...POST_CAROUSEL_PRESETS.map( ( { value } ) =>
		carousel(
			`preset-${ value }`,
			buildPresetUpdates( value, defaults, POST_CAROUSEL_PRESETS )
		)
	),

	{ name: 'shown', attributes: shown },
	{ name: 'empty', attributes: empty },
	carousel( 'without-devices', withoutDevices ),
	carousel( 'zeros', zeros ),

	// These show a condition that asks for another device than the rule prints.
	...DEVICES.map( ( device ) =>
		variant( `only-${ device.toLowerCase() }`, onlyOn( device ) )
	),

	// The other layouts are in the presets. Some differ in their classes alone.
	carousel( 'layout-grid', {
		postLayoutMode: 'grid',
		gridTileGap: shown.gridTileGap,
	} ),
	variant( 'layout-horizontal', { postLayoutMode: 'horizontal' } ),
	carousel( 'layout-horizontal-one-column', {
		postLayoutMode: 'horizontal',
		carouselPerColumn: { Desktop: 2, Tablet: 1, Mobile: 1 },
	} ),
	// Its chips have no look and no margin, so they move by their padding.
	carousel( 'layout-timeline-labels', {
		postLayoutMode: 'timeline',
		...partOfShown( /^post(Category|Tag)Item.*PaddingCssStyle$/ ),
		postCategoryItemDesktopPaddingCssStyle: '1px 2px 3px 4px',
		postCategoryItemTabletPaddingCssStyle: '5px 6px 7px 8px',
		postCategoryItemMobilePaddingCssStyle: '9px 10px 11px 12px',
		postTagItemDesktopPaddingCssStyle: '13px 14px 15px 16px',
		postTagTabletMarginCssStyle: '17px',
	} ),

	carousel( 'marquee', { carouselMode: 'marquee' } ),
	carousel( 'mobile-only', {
		carouselMode: 'mobile-only',
		postLayoutMode: 'horizontal',
		carouselPerColumn: ONE_COLUMN,
		desktopGridColumns: 2,
	} ),
	variant( 'vertical', { carouselDirection: 'vertical' } ),
	carousel( 'vertical-fade', {
		carouselDirection: 'vertical',
		carouselEffect: 'fade',
		carouselPerColumn: ONE_COLUMN,
		carouselVerticalHeight: { Desktop: 600, Tablet: '', Mobile: 400 },
	} ),
	// They stay horizontal.
	...Object.entries( {
		spotlight: { enableSpotlight: true },
		grid: { postLayoutMode: 'grid' },
		newsroom: { postLayoutMode: 'newsroom' },
	} ).map( ( [ name, settings ] ) =>
		carousel( `vertical-with-${ name }`, {
			carouselDirection: 'vertical',
			carouselVerticalHeight: { Desktop: 600, Tablet: 500, Mobile: 400 },
			...settings,
		} )
	),

	...[
		'top-left',
		'top-center',
		'top-right',
		'bottom-left',
		'bottom-center',
		'bottom-right',
	].map( ( navigationArrowPosition ) =>
		carousel( `arrows-${ navigationArrowPosition }`, {
			...partOfShown( /^navigationArrow/ ),
			navigationArrowPosition,
		} )
	),
	carousel( 'arrows-inside', { navigationArrowPositionType: 'inside' } ),

	...[ 'fraction', 'progressbar', 'numbers', 'scrollbar' ].map(
		( paginationType ) =>
			carousel( `pagination-${ paginationType }`, {
				...partOfShown( /^pagination/ ),
				paginationType,
			} )
	),
	variant( 'pagination-inside', { paginationPositionType: 'inside' } ),
	// The colors these two types fall back to.
	...[ 'numbers', 'scrollbar' ].map( ( paginationType ) => ( {
		name: `empty-pagination-${ paginationType }`,
		attributes: { ...empty, paginationType },
	} ) ),
	{
		name: 'empty-pagination-outside',
		attributes: {
			...empty,
			paginationPositionType: 'outside',
			showPagination: onDevices( 'Desktop', 'Mobile' ),
		},
	},

	...HOVER_EFFECTS.map( ( [ image, card, button ] ) =>
		carousel( `hover-${ image }`, {
			...partOfShown( /^(imageHover|imageTransition|cardHover)/ ),
			imageHoverEffect: image,
			cardHoverAnimation: card,
			readMoreButtonHoverAnimation: button,
		} )
	),
	// The image fills the card, so its own position stays.
	...[ 'shine-sweep', 'overlay-fade', 'overlay-slide' ].map(
		( imageHoverEffect ) =>
			carousel( `hover-${ imageHoverEffect }-over-image`, {
				postLayoutMode: 'overlay',
				imageHoverEffect,
				imageTransitionDuration: withoutDevices.imageTransitionDuration,
			} )
	),

	...[ 'top-right', 'bottom-left', 'bottom-right' ].map(
		( taxonomyBadgeOverlayPosition ) =>
			carousel( `badge-${ taxonomyBadgeOverlayPosition }`, {
				...partOfShown( /^taxonomyBadgeOverlay/ ),
				taxonomyBadgeOverlayPosition,
				taxonomyBadgeOverlayVisibility: 'hover',
			} )
	),
	carousel( 'badge-top-left-hover', {
		taxonomyBadgeOverlayVisibility: 'hover',
	} ),
	variant( 'badge-off', { enableTaxonomyBadgeOverlay: false } ),

	...[ 'solid', 'gradient' ].map( ( postTitleDividerStyle ) =>
		carousel( `title-divider-${ postTitleDividerStyle }`, {
			...partOfShown(
				/^(show|enable)?PostTitleDivider|^postTitleDivider/
			),
			showPostTitleDivider: true,
			postTitleDividerStyle,
			postTitleAlign: shown.postTitleAlign,
		} )
	),
	carousel( 'title-divider-gradient-custom', {
		showPostTitleDivider: true,
		postTitleDividerStyle: 'gradient',
		postTitleNormalCustomGradientSwitcher: true,
		postTitleNormalCustomGradientInputValue: 'linear-gradient(red, blue)',
	} ),
	carousel( 'title-divider-gradient-picked', {
		showPostTitleDivider: true,
		postTitleDividerStyle: 'gradient',
		postTitleNormalGradientColor: 'linear-gradient(blue, red)',
	} ),
	// The color of the line falls back to the one of the title.
	...[ '', '#123456' ].map( ( postTitleNormalClassicColor ) =>
		carousel(
			postTitleNormalClassicColor
				? 'title-underline-color'
				: 'title-underline-no-color',
			{
				enablePostTitleHoverUnderlineAnim: true,
				postTitleHoverUnderlineColor: '',
				postTitleHoverUnderlineHeight:
					withoutDevices.postTitleHoverUnderlineHeight,
				postTitleNormalClassicColor,
			}
		)
	),

	// Outside the range, or not a color.
	carousel( 'numbers-too-large', {
		heroHeightDesktop: 5000,
		heroHeightTablet: 5000,
		heroHeightMobile: 5000,
		spotlightScaleSide: 5,
		spotlightOpacitySide: 5,
		newsroomMainWidth: 500,
		horizontalMediaWidth: 500,
		overlayScrimHeight: 500,
		timelineStemThickness: 500,
		timelineDotSize: 500,
		gridTileGap: { Desktop: 500, Tablet: 500, Mobile: 500 },
		timelineStemColor: 'red; } body { display: none',
		timelineDotColor: ' rgb(0 0 0 / 60%) ',
		overlayGradientScrim: 'linear-gradient(red, blue); } <b>',
	} ),
	carousel( 'numbers-cleared', {
		autoplayProgressHeight: '',
		heroHeightDesktop: '',
		heroHeightTablet: '',
		heroHeightMobile: '',
		spotlightScaleSide: '',
		spotlightOpacitySide: '',
		newsroomMainWidth: '',
		horizontalMediaWidth: '',
		overlayScrimHeight: '',
		timelineStemThickness: '',
		timelineDotSize: '',
		gridTileGap: { Desktop: '', Tablet: '', Mobile: '' },
		timelineStemColor: ' ',
		overlayGradientScrim: ' ',
	} ),
	// Without a value, which is not the same as an empty one.
	carousel( 'numbers-not-set', {
		heroHeightDesktop: undefined,
		heroHeightTablet: undefined,
		heroHeightMobile: undefined,
		spotlightScaleSide: undefined,
		spotlightOpacitySide: undefined,
		newsroomMainWidth: undefined,
		horizontalMediaWidth: undefined,
		overlayScrimHeight: undefined,
		timelineStemThickness: undefined,
		timelineDotSize: undefined,
		gridTileGap: undefined,
		timelineStemColor: undefined,
		timelineDotColor: undefined,
		overlayGradientScrim: undefined,
		equalHeight: undefined,
		postLayoutMode: undefined,
		cardHoverAnimation: 'pop',
		cardHoverAnimationDuration: undefined,
	} ),
	carousel( 'mobile-only-columns-not-set', {
		carouselMode: 'mobile-only',
		postLayoutMode: 'horizontal',
		carouselPerColumn: ONE_COLUMN,
		desktopGridColumns: undefined,
		desktopGridGap: undefined,
	} ),

	...Object.entries( GRADIENTS ).map( ( [ name, values ] ) =>
		variant( name, everyBackground( values ) )
	),
	// A smaller screen without an image keeps the one of a larger screen.
	...DEVICES.map( ( device ) =>
		carousel(
			`background-image-${ device.toLowerCase() }`,
			plainBackgroundImages( device )
		)
	),
];
