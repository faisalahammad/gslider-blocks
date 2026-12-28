/**
 * Attribute sets for the test that freezes the CSS of the Product Carousel.
 *
 * A new option adds a case of its own. The frozen files of the cases that are
 * here stay as they are.
 */

/**
 * Internal dependencies
 */
import definitions from '../../attributes';
import { PRODUCT_CAROUSEL_PRESETS } from '../../preset';
import buildPresetUpdates from '../../../../carousel/inspector/buildPresetUpdates';
import {
	attributeSets,
	DEVICES,
	GRADIENTS,
	onDevices,
	perDevice,
	plainBackgroundImages,
} from '../../../../test/helpers/styleCases';

const BLOCK_ID = 'gslider-product-carousel-test0001';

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
	carouselMode: 'carousel',
	carouselEffect: 'slide',
	carouselDirection: 'horizontal',
	paginationType: 'bullets',
	paginationPositionType: 'outside',
	navigationArrowPositionType: 'outside',
	navigationArrowPosition: 'center',
	productNameLimitType: 'lines',
	productDescriptionLimitType: 'lines',
	productImageRatio: '4/5',
	productImageFit: 'contain',
	imageColorMode: 'tint',
	ratingStyle: 'compact',
	contentOverStyle: 'caption',
	contentPosition: perDevice( () => 'below' ),
	actionsOverImage: onDevices(),
	actionsFullWidth: onDevices(),
	actionsOverImageMotion: 'fade',
	actionsOverImageStyle: 'panel',
	cardHoverAnimation: 'lift',
	// The style code calculates with these.
	carouselPerColumn: { Desktop: 4, Tablet: '2.5', Mobile: 2 },
	carouselPerColumnGap: { Desktop: 11, Tablet: 7, Mobile: 5 },
	carouselVerticalHeight: { Desktop: 610, Tablet: 510, Mobile: 410 },
	desktopGridColumns: 5,
	desktopGridGap: 25,
	productImageHeight: { Desktop: '310', Tablet: '210', Mobile: '110' },
	productNameLimit: { Desktop: 3, Tablet: 4, Mobile: 5 },
	productDescriptionLimit: { Desktop: 6, Tablet: 7, Mobile: 50 },
	cardHoverAnimationDuration: { Desktop: '310', Tablet: '', Mobile: '' },
	cardHoverLift: { Desktop: '9', Tablet: '', Mobile: '' },
	cardHoverScale: { Desktop: '1.04', Tablet: '', Mobile: '' },
	cardHoverPopScale: { Desktop: '1.07', Tablet: '', Mobile: '' },
	cardHoverGlowSize: { Desktop: '16', Tablet: '', Mobile: '' },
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

/** The switches of the parts of a card. */
const PARTS = Object.keys( defaults ).filter(
	( name ) =>
		/^show/.test( name ) &&
		typeof defaults[ name ]?.Desktop === 'boolean' &&
		! [ 'showNavigation', 'showPagination' ].includes( name )
);

const partsOn = ( ...devices ) =>
	Object.fromEntries(
		PARTS.map( ( name ) => [ name, onDevices( ...devices ) ] )
	);

const CARD_COLOR = { productCardNormalClassicColor: '#fff7ed' };

export default [
	{ name: 'defaults', attributes: defaults },

	// As the editor makes them when a preset is picked.
	...PRODUCT_CAROUSEL_PRESETS.map( ( { value } ) =>
		carousel(
			`preset-${ value }`,
			buildPresetUpdates( value, defaults, PRODUCT_CAROUSEL_PRESETS )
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

	// Where the image is hidden, the icon of the quick view becomes a button.
	carousel( 'parts-off', partsOn() ),
	...DEVICES.map( ( device ) =>
		carousel( `parts-${ device.toLowerCase() }`, {
			...partsOn( device ),
			quickViewStyle: 'icon',
			addToCartStyle: 'icon',
		} )
	),

	carousel( 'marquee', { carouselMode: 'marquee' } ),
	carousel( 'mobile-only', {
		carouselMode: 'mobile-only',
		largeFirstProduct: true,
		desktopGridColumns: 4,
	} ),
	variant( 'vertical', { carouselDirection: 'vertical' } ),
	// It stays horizontal.
	carousel( 'vertical-with-coverflow', {
		carouselDirection: 'vertical',
		carouselEffect: 'coverflow',
		carouselVerticalHeight: { Desktop: 600, Tablet: 500, Mobile: 400 },
	} ),
	carousel( 'numbers-not-set', {
		desktopGridColumns: undefined,
		desktopGridGap: undefined,
		carouselMode: undefined,
		carouselPerColumn: undefined,
		carouselPerColumnGap: undefined,
	} ),

	...[
		'top-left',
		'top-center',
		'top-right',
		'bottom-left',
		'bottom-center',
		'bottom-right',
	].flatMap( ( navigationArrowPosition ) => [
		carousel( `arrows-${ navigationArrowPosition }`, {
			...partOfShown( /^navigationArrow/ ),
			navigationArrowPosition,
		} ),
		{
			name: `empty-arrows-${ navigationArrowPosition }`,
			attributes: { ...empty, navigationArrowPosition },
		},
	] ),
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

	...[ 'zoom', 'lift-zoom', 'pop', 'shadow-depth', 'border-glow' ].map(
		( cardHoverAnimation ) =>
			carousel( `card-hover-${ cardHoverAnimation }`, {
				...partOfShown( /^cardHover/ ),
				cardHoverAnimation,
			} )
	),
	carousel( 'card-hover-nothing-set', {
		cardHoverAnimation: 'lift',
		cardHoverAnimationDuration: {},
		cardHoverLift: {},
		cardHoverScale: {},
		cardHoverPopScale: {},
		cardHoverGlowSize: {},
		cardHoverShadowColor: '',
		cardHoverGlowColor: '',
	} ),
	carousel( 'card-hover-not-a-number', {
		cardHoverAnimation: 'lift',
		cardHoverLift: { Desktop: '' },
		cardHoverScale: { Desktop: '' },
		cardHoverPopScale: { Desktop: '' },
		cardHoverGlowSize: { Desktop: '' },
	} ),

	carousel( 'image-cover', {
		productImageRatio: '16/9',
		productImageFit: 'cover',
		productImageHeight: { Desktop: 300, Tablet: '', Mobile: 200 },
	} ),
	carousel( 'name-color-inherit', { productNameColor: 'inherit' } ),
	carousel( 'line-limits-wrong', {
		productDescriptionLimitType: 'lines',
		productNameLimit: { Desktop: 'two', Tablet: -3, Mobile: 30 },
	} ),

	...Object.entries( {
		above: [ 'above', 'above', 'above' ],
		left: [ 'left', 'left', 'left' ],
		right: [ 'right', 'right', 'right' ],
		over: [ 'over', 'over', 'over' ],
		mixed: [ 'over', 'right', 'below' ],
		'unknown-and-left': [ 'middle', 'left', '' ],
	} ).map( ( [ name, [ Desktop, Tablet, Mobile ] ] ) =>
		carousel( `content-${ name }`, {
			contentPosition: { Desktop, Tablet, Mobile },
		} )
	),
	carousel( 'content-over-background-type-not-set', {
		...CARD_COLOR,
		productCardNormalBackgroundType: undefined,
		contentPosition: { Desktop: 'over', Tablet: 'below', Mobile: 'below' },
	} ),
	// The button is in the corner where the name starts.
	carousel( 'content-right-with-play-pause', {
		autoplay: true,
		contentPosition: { Desktop: 'right', Tablet: 'above', Mobile: 'below' },
	} ),
	carousel( 'content-above-in-marquee', {
		carouselMode: 'marquee',
		contentPosition: { Desktop: 'above', Tablet: 'left', Mobile: 'above' },
	} ),
	carousel( 'content-right-play-pause-off', {
		autoplay: true,
		showPlayPause: false,
		contentPosition: { Desktop: 'right', Tablet: 'above', Mobile: 'below' },
	} ),
	carousel( 'content-over-fade', {
		...CARD_COLOR,
		contentOverStyle: 'fade',
		contentPosition: { Desktop: 'over', Tablet: 'over', Mobile: 'below' },
	} ),
	carousel( 'content-over-without-image', {
		...CARD_COLOR,
		contentPosition: { Desktop: 'over', Tablet: 'over', Mobile: 'over' },
		showProductImage: onDevices( 'Desktop' ),
	} ),

	carousel( 'buttons-full-width-off', { actionsFullWidth: onDevices() } ),
	// Each style and motion, in a row on some devices and full width on others.
	...[ 'panel', 'floating' ].flatMap( ( actionsOverImageStyle ) =>
		[ 'fade', 'slide' ].flatMap( ( actionsOverImageMotion ) => [
			carousel(
				`buttons-over-${ actionsOverImageStyle }-${ actionsOverImageMotion }`,
				{
					actionsOverImage: onDevices( 'Desktop', 'Tablet' ),
					actionsFullWidth: onDevices( 'Tablet', 'Mobile' ),
					actionsOverImageStyle,
					actionsOverImageMotion,
				}
			),
			carousel(
				`buttons-over-${ actionsOverImageStyle }-${ actionsOverImageMotion }-card-color`,
				{
					...CARD_COLOR,
					actionsOverImage: onDevices( 'Desktop', 'Tablet' ),
					actionsFullWidth: onDevices( 'Desktop' ),
					actionsOverImageStyle,
					actionsOverImageMotion,
				}
			),
		] )
	),
	// Only over an image that shows, with the content below it.
	carousel( 'buttons-over-not-possible', {
		actionsOverImage: onDevices( ...DEVICES ),
		actionsFullWidth: onDevices(),
		showProductImage: onDevices( 'Desktop', 'Mobile' ),
		contentPosition: { Desktop: 'over', Tablet: 'below', Mobile: 'below' },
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
