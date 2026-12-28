/**
 * Attribute sets for the tests that freeze what the Image Slider generates.
 *
 * In a sentinel set each value names its attribute, and its device as `d-`,
 * `t-` or `m-`. So a rule that reads another attribute, or the tablet value in
 * the mobile part, gives another text.
 *
 * A new option adds a case of its own. The frozen files of the cases that are
 * here stay as they are.
 */

/**
 * Internal dependencies
 */
import definitions from '../../attributes';
import { coverflowLineupStyles } from '../../presets/presetCoverflow';
import { galleryGridMosaicStyles } from '../../presets/presetGalleryGrid';
import {
	unfoldStepsStyles,
	unfoldTaperStyles,
} from '../../presets/presetUnfold';
import { heroNotchStyles, heroSlicesStyles } from '../../presets/presetHero';
import applyPreset, { applyStyles } from './applyPreset';

const DEVICES = [ 'Desktop', 'Tablet', 'Mobile' ];

const BLOCK_ID = 'gslider-image-slider-test0001';

/**
 * A set with one value for every attribute.
 *
 * @param {Function} valueOf Gets the name and the definition of an attribute.
 * @return {Object} Attributes.
 */
const setOf = ( valueOf ) => ( {
	...Object.fromEntries(
		Object.entries( definitions ).map( ( [ name, definition ] ) => [
			name,
			valueOf( name, definition ),
		] )
	),
	blockId: BLOCK_ID,
} );

const hasDevices = ( { type, default: value } ) =>
	type === 'object' && DEVICES.every( ( device ) => device in value );

const perDevice = ( valueOf ) =>
	Object.fromEntries(
		DEVICES.map( ( device ) => [ device, valueOf( device ) ] )
	);

const defaults = setOf( ( name, definition ) => definition.default );

const sentinel = {
	...setOf( ( name, definition ) => {
		if ( definition.type === 'string' ) {
			return `s-${ name }`;
		}
		if ( definition.type === 'boolean' ) {
			return true;
		}
		if ( hasDevices( definition ) ) {
			return perDevice(
				( device ) => `${ device[ 0 ].toLowerCase() }-${ name }`
			);
		}
		return definition.default;
	} ),
	// Newer than the frozen files of this set. It has cases of its own.
	showAutoplayProgress: false,
	enableSlideButtons: false,
	// The style code multiplies these by 100, so a name would print NaN.
	globalNormalBackgroundImagePosition: {
		Desktop: { x: 0.11, y: 0.12 },
		Tablet: { x: 0.21, y: 0.22 },
		Mobile: { x: 0.31, y: 0.32 },
	},
	globalHoverBackgroundImagePosition: {
		Desktop: { x: 0.41, y: 0.42 },
		Tablet: { x: 0.51, y: 0.52 },
		Mobile: { x: 0.61, y: 0.62 },
	},
};

/** Nothing is set, as after clearing every field. */
const empty = setOf( ( name, definition ) => {
	if ( definition.type === 'string' ) {
		return '';
	}
	if ( definition.type === 'boolean' ) {
		return false;
	}
	return hasDevices( definition )
		? perDevice( () => '' )
		: definition.default;
} );

/**
 * The sentinel set with other values.
 *
 * @param {string} name    Name of the case and of its frozen file.
 * @param {Object} changes Attributes that differ.
 * @return {Object} The case.
 */
const variant = ( name, changes ) => ( {
	name,
	attributes: { ...sentinel, ...changes },
} );

/**
 * One case for each value of an attribute.
 *
 * @param {string}   attribute Name of the attribute.
 * @param {string[]} values    Its values.
 * @return {Object[]} The cases.
 */
const variantsOf = ( attribute, values ) =>
	values.map( ( value ) =>
		variant( `${ attribute }-${ value }`, { [ attribute ]: value } )
	);

/** The arrow positions with offsets of their own. */
const CORNERS_AND_EDGES = [
	'top-left',
	'top-center',
	'top-right',
	'bottom-left',
	'bottom-center',
	'bottom-right',
];

/** The parts of the slider that have a background, for each state. */
const BACKGROUNDS = [
	'globalNormal',
	'globalHover',
	'imageNormal',
	'imageHover',
	'imageCaptionNormal',
	'imageCaptionHover',
	'navigationArrowNormal',
	'navigationArrowHover',
];

/**
 * Attributes of all backgrounds at once.
 *
 * @param {Object} values Values by the end of the attribute name.
 * @return {Object} Attributes.
 */
const everyBackground = ( values ) =>
	Object.fromEntries(
		BACKGROUNDS.flatMap( ( prefix ) =>
			Object.entries( values ).map( ( [ end, value ] ) => [
				prefix + end,
				value,
			] )
		)
	);

const onDevices = ( ...devices ) =>
	perDevice( ( device ) => devices.includes( device ) );

/**
 * The sentinel values of one attribute on some devices, nothing on the others.
 *
 * @param {string}    name    Name of the attribute.
 * @param {...string} devices Devices that keep their value.
 * @return {Object} Values by device.
 */
const only = ( name, ...devices ) =>
	perDevice( ( device ) =>
		devices.includes( device ) ? sentinel[ name ][ device ] : ''
	);

/**
 * Every value that belongs to a device, on one device alone. Some attributes
 * hold a value for each device, others have the device in their name.
 *
 * @param {string} device The device that keeps its values.
 * @return {Object} Attributes.
 */
const onlyOn = ( device ) =>
	Object.fromEntries(
		Object.entries( definitions ).flatMap( ( [ name, definition ] ) => {
			if ( hasDevices( definition ) ) {
				return [ [ name, only( name, device ) ] ];
			}
			const isOfAnother =
				definition.type === 'string' &&
				DEVICES.some(
					( other ) => other !== device && name.includes( other )
				);
			return isOfAnother ? [ [ name, '' ] ] : [];
		} )
	);

const backgroundImagesOn = ( ...devices ) => ( {
	globalNormalBackgroundImageUrl: only(
		'globalNormalBackgroundImageUrl',
		...devices
	),
	globalHoverBackgroundImageUrl: only(
		'globalHoverBackgroundImageUrl',
		...devices
	),
} );

// The first presets are older than the corners of the dots in `baseStyles`.
const noDotCorners = Object.fromEntries(
	DEVICES.map( ( device ) => [
		`paginationNormalDots${ device }BorderRadiusCssStyle`,
		'',
	] )
);

/** What a slide can hold, without `alt` where the name says so. */
const CAPTIONS = {
	videoCaptionsUrl: 'https://example.com/uploads/film.vtt',
	videoCaptionsId: 33,
	videoCaptionsLang: 'en',
	videoCaptionsLabel: 'English',
};

const DEVICE_IMAGES = {
	tabletImageUrl: 'https://example.com/tablet.jpg?a=1&b=2',
	tabletImageId: 31,
	mobileImageUrl: 'https://example.com/phone.jpg',
	mobileImageId: 32,
};

const SLIDE = {
	first: { id: 11, url: 'https://example.com/one.jpg', alt: 'One' },
	second: { id: 12, url: 'https://example.com/two.jpg', alt: 'Two' },
	third: { id: 13, url: 'https://example.com/three.jpg', alt: 'Three' },
	noAlt: { id: 14, url: 'https://example.com/no-alt.jpg' },
	linked: {
		id: 15,
		url: 'https://example.com/linked.jpg',
		alt: 'Linked',
		link: 'https://example.com/page?a=1&b=2',
	},
	linkedNoAlt: {
		id: 16,
		url: 'https://example.com/linked-no-alt.jpg',
		link: 'https://example.com/other',
	},
	decorative: {
		id: 23,
		url: 'https://example.com/decorative.jpg',
		alt: 'Not needed',
		altDecorative: true,
	},
	decorativeNoAlt: {
		id: 24,
		url: 'https://example.com/decorative-no-alt.jpg',
		alt: '',
		altDecorative: true,
	},
	decorativeLinked: {
		id: 25,
		url: 'https://example.com/decorative-linked.jpg',
		alt: 'Where the link goes',
		link: 'https://example.com/page',
		altDecorative: true,
	},
	decorativeVideo: {
		id: 26,
		url: 'https://example.com/decorative-video.jpg',
		alt: 'A film',
		altDecorative: true,
		videoSource: 'youtube',
		videoExternalUrl: 'https://www.youtube.com/watch?v=abcdefghijk',
		videoExternalId: 'abcdefghijk',
	},
	caption: {
		id: 17,
		url: 'https://example.com/caption.jpg',
		alt: 'With a caption',
		caption: 'Salt & "pepper" <b>',
	},
	tooltip: {
		id: 18,
		url: 'https://example.com/tooltip.jpg',
		alt: 'With a tooltip',
		tooltipText: 'Look & see',
	},
	youtube: {
		id: 19,
		url: 'https://example.com/youtube.jpg',
		alt: 'A film',
		videoSource: 'youtube',
		videoExternalUrl: 'https://www.youtube.com/watch?v=abcdefghijk',
		videoExternalId: 'abcdefghijk',
	},
	vimeo: {
		id: 20,
		url: 'https://example.com/vimeo.jpg',
		videoSource: 'vimeo',
		videoExternalUrl: 'https://vimeo.com/123456789/0a1b2c3d4e',
		videoExternalId: '123456789/0a1b2c3d4e',
	},
	videoWrongId: {
		id: 21,
		url: 'https://example.com/wrong-id.jpg',
		alt: 'Wrong ID',
		videoSource: 'youtube',
		videoExternalUrl: 'https://www.youtube.com/watch?v=short',
		videoExternalId: 'short',
	},
	videoFile: {
		id: 27,
		url: 'https://example.com/film.jpg',
		alt: 'Our film',
		videoSource: 'file',
		videoFileUrl: 'https://example.com/uploads/film.mp4',
		videoFileId: 28,
	},
	videoBackground: {
		id: 30,
		url: 'https://example.com/loop.jpg',
		alt: 'Our loop',
		videoSource: 'file',
		videoFileUrl: 'https://example.com/uploads/loop.mp4',
		videoFileId: 31,
		videoPlayback: 'background',
	},
	button: {
		id: 32,
		url: 'https://example.com/button.jpg',
		alt: 'With a button',
		buttonText: 'Shop & "save" <b>',
		buttonLink: 'https://example.com/shop?a=1&b=2',
	},
	videoFileRelative: {
		id: 29,
		url: 'https://example.com/relative.jpg',
		alt: 'No address',
		videoSource: 'file',
		videoFileUrl: '/uploads/film.mp4',
		videoFileId: 28,
	},
	videoNoId: {
		id: 22,
		url: 'https://example.com/no-id.jpg',
		alt: 'No ID',
		videoSource: 'vimeo',
		videoExternalUrl: 'https://example.com/film',
		videoExternalId: '',
	},
};

/** A button with every option. */
const BUTTON_OPTIONS = {
	buttonText: 'Read more',
	buttonLink: '/more',
	buttonTargetLink: true,
	buttonNofollow: true,
	buttonSponsored: true,
};

const THREE_IMAGES = [ SLIDE.first, SLIDE.second, SLIDE.third ];

/**
 * A slider with three images, as somebody would set it up.
 *
 * @param {string} name    Name of the case and of its frozen files.
 * @param {Object} changes Attributes that are not at their default.
 * @return {Object} The case.
 */
const slider = ( name, changes ) => ( {
	name,
	attributes: { ...defaults, images: THREE_IMAGES, ...changes },
} );

/** The two sides of the custom arrows. */
const LEFT_IMAGE = {
	navigationArrowsIconLeftAlign: 'image',
	navigationArrowsIconLeftImageUrl: 'https://example.com/left.png',
	navigationArrowsIconLeftImageAlt: 'Back',
};
const RIGHT_IMAGE = {
	navigationArrowsIconRightAlign: 'image',
	navigationArrowsIconRightImageUrl: 'https://example.com/right.png',
	navigationArrowsIconRightImageAlt: 'On',
};

/**
 * The cases for the arrows inside or outside the slider.
 *
 * @param {string} place `inside` or `outside`.
 * @return {Object[]} The cases.
 */
const arrowCases = ( place ) => {
	const custom = ( name, changes ) =>
		slider( `arrows-${ place }-${ name }`, {
			navigationArrowPositionType: place,
			navigationArrowsIconSwitcher: true,
			...changes,
		} );
	return [
		slider( `arrows-${ place }-default`, {
			navigationArrowPositionType: place,
			navigationArrowPosition: 'top-right',
		} ),
		custom( 'icons', {
			navigationArrowsIconLeft: 'angle-left',
			navigationArrowsIconRight: 'align-right',
		} ),
		custom( 'images', { ...LEFT_IMAGE, ...RIGHT_IMAGE } ),
		custom( 'image-and-icon', LEFT_IMAGE ),
		custom( 'icon-and-image', RIGHT_IMAGE ),
		custom( 'images-without-url', {
			navigationArrowsIconLeftAlign: 'image',
			navigationArrowsIconRightAlign: 'image',
		} ),
		{ ...custom( 'no-library', {} ), hasIconLibrary: false },
	];
};

/**
 * The cases with content somebody could have saved. The tests of the markup and
 * of the CSS both use them.
 *
 * The sets below are for the CSS alone. They are made from the list of
 * attributes, so the comment of the block would change with each attribute that
 * is added.
 */
export const savedCases = [
	{ name: 'defaults', attributes: defaults },

	slider( 'three-images', {} ),
	slider( 'no-block-id', { blockId: '' } ),
	slider( 'id-and-class', {
		globalID: 'my-slider',
		globalClass: '  my-class other-class ',
	} ),
	slider( 'align-full', { align: 'full' } ),
	slider( 'class-name', { className: 'is-style-plain' } ),

	slider( 'pagination-off', { showPagination: onDevices() } ),
	...DEVICES.map( ( device ) =>
		slider( `pagination-${ device.toLowerCase() }`, {
			showPagination: onDevices( device ),
		} )
	),
	slider( 'pagination-inside', { paginationPositionType: 'inside' } ),
	slider( 'pagination-outside', { paginationPositionType: 'outside' } ),
	slider( 'pagination-fraction', {
		paginationType: 'fraction',
		dynamicBullets: true,
	} ),
	slider( 'pagination-progressbar', { paginationType: 'progressbar' } ),
	slider( 'pagination-dynamic-bullets', { dynamicBullets: true } ),

	slider( 'arrows-off', { showNavigation: onDevices() } ),
	...DEVICES.map( ( device ) =>
		slider( `arrows-${ device.toLowerCase() }`, {
			showNavigation: onDevices( device ),
		} )
	),
	...arrowCases( 'inside' ),
	...arrowCases( 'outside' ),

	slider( 'autoplay', { autoplay: true } ),
	slider( 'autoplay-options', {
		autoplay: true,
		autoplayDelay: { Desktop: 3100, Tablet: 3200, Mobile: 3300 },
		pauseOnHover: true,
		stopOnLastSlide: true,
		reverseDirection: true,
	} ),
	slider( 'play-pause', { autoplay: true, showPlayPause: true } ),
	slider( 'play-pause-with-arrows', {
		autoplay: true,
		showPlayPause: true,
		navigationArrowPositionType: 'inside',
		navigationArrowPosition: 'top-right',
		navigationArrowsIconSwitcher: true,
	} ),
	slider( 'progress-line', { autoplay: true, showAutoplayProgress: true } ),
	slider( 'progress-line-top', {
		autoplay: true,
		showAutoplayProgress: true,
		showPlayPause: true,
		autoplayProgressPosition: 'top',
		autoplayProgressColor: '#d63638',
		autoplayProgressHeight: { Desktop: 20, Tablet: 8, Mobile: 1 },
		paginationPositionType: 'inside',
	} ),
	slider( 'keyboard', { keyboardNavigation: true } ),
	slider( 'mousewheel', { mousewheelControl: true } ),
	slider( 'no-touch', { allowTouchMove: false } ),
	slider( 'slow-zoom-in', { kenBurnsEffect: 'in' } ),
	slider( 'slow-zoom-out-autoplay', {
		kenBurnsEffect: 'out',
		kenBurnsScale: { Desktop: 1.3, Tablet: 1.2, Mobile: 1.1 },
		autoplay: true,
		autoplayDelay: { Desktop: 4000, Tablet: 3000, Mobile: 2000 },
		speed: { Desktop: 900, Tablet: 700, Mobile: 500 },
		carouselPerColumn: { Desktop: 2, Tablet: 1.2, Mobile: 1 },
		imagePosition: { Desktop: 'top center', Tablet: '', Mobile: 'left' },
		globalClass: 'my-class',
	} ),
	// An effect of one slide runs as `slide`, and the ratio waits.
	slider( 'auto-width-desktop', {
		carouselAutoWidth: onDevices( 'Desktop' ),
		carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: 1 },
		carouselPerColumnGap: { Desktop: 16, Tablet: 12, Mobile: 8 },
		slidesPerStep: { Desktop: 0, Tablet: 2, Mobile: 1 },
		imageAspectRatio: { Desktop: '16/9', Tablet: '', Mobile: '' },
		kenBurnsEffect: 'out',
		globalClass: 'my-class',
	} ),
	slider( 'auto-width-all', {
		carouselAutoWidth: onDevices( ...DEVICES ),
		carouselEffect: 'cards',
		layoutHeight: { Desktop: 400, Tablet: 300, Mobile: 200 },
		imageCaptionPosition: 'below',
		showCaption: onDevices( ...DEVICES ),
		images: [ SLIDE.caption, SLIDE.youtube, SLIDE.linked ],
	} ),
	// The three heights of the styles: set, from Height, and none.
	slider( 'vertical', {
		carouselDirection: 'vertical',
		carouselVerticalHeight: { Desktop: 600, Tablet: '', Mobile: 70 },
		carouselVerticalHeightUnits: {
			Desktop: 'px',
			Tablet: 'px',
			Mobile: 'vh',
		},
	} ),
	slider( 'vertical-with-everything', {
		carouselDirection: 'vertical',
		carouselEffect: 'fade',
		carouselPerColumn: { Desktop: 3, Tablet: '1.2', Mobile: 1 },
		carouselPerColumnGap: { Desktop: 20, Tablet: 15, Mobile: 0 },
		slidesPerStep: { Desktop: 3, Tablet: 1, Mobile: 1 },
		layoutHeight: { Desktop: '', Tablet: 300, Mobile: '' },
		navigationArrowPositionType: 'outside',
		carouselAutoWidth: onDevices( ...DEVICES ),
		imageAspectRatio: { Desktop: '16/9', Tablet: '', Mobile: '' },
		imageFit: { Desktop: 'cover', Tablet: '', Mobile: '' },
		dynamicBullets: true,
		showCaption: onDevices( ...DEVICES ),
		imageCaptionPosition: 'below',
		showThumbnails: onDevices( ...DEVICES ),
		kenBurnsEffect: 'in',
		infiniteLoop: false,
		rewind: true,
		globalClass: 'my-class',
	} ),
	slider( 'vertical-with-mousewheel', {
		carouselDirection: 'vertical',
		mousewheelControl: true,
		centeredSlides: true,
		paginationType: 'progressbar',
	} ),
	// The phone has the height, the ratio and the rows of a horizontal slider.
	slider( 'vertical-not-mobile', {
		carouselDirection: 'vertical',
		carouselVerticalDevices: onDevices( 'Desktop', 'Tablet' ),
		carouselVerticalHeight: { Desktop: 600, Tablet: '', Mobile: '' },
		layoutHeight: { Desktop: 420, Tablet: '', Mobile: '' },
		carouselRows: { Desktop: 2, Tablet: 1, Mobile: 2 },
		navigationArrowPositionType: 'outside',
		imageCaptionPosition: 'below',
		dynamicBullets: true,
		mousewheelControl: true,
	} ),
	slider( 'vertical-desktop-only', {
		carouselDirection: 'vertical',
		carouselVerticalDevices: onDevices( 'Desktop' ),
		carouselAutoWidth: onDevices( ...DEVICES ),
		imageAspectRatio: { Desktop: '16/9', Tablet: '', Mobile: '' },
		layoutHeight: { Desktop: 420, Tablet: '', Mobile: 300 },
	} ),
	slider( 'vertical-tablet-only', {
		carouselDirection: 'vertical',
		carouselVerticalDevices: onDevices( 'Tablet' ),
		imageAspectRatio: { Desktop: '16/9', Tablet: '', Mobile: '' },
		navigationArrowPositionType: 'outside',
		navigationArrowPositionOutsidePadding: {
			Desktop: '60',
			Tablet: '',
			Mobile: '',
		},
	} ),
	slider( 'vertical-desktop-only-with-side-strip', {
		carouselDirection: 'vertical',
		carouselVerticalDevices: onDevices( 'Desktop' ),
		navigationArrowPositionType: 'outside',
		showThumbnails: onDevices( ...DEVICES ),
		thumbnailPosition: { Desktop: 'left', Tablet: 'right', Mobile: '' },
	} ),
	// The markup of a horizontal slider.
	slider( 'vertical-no-device', {
		carouselDirection: 'vertical',
		carouselVerticalDevices: onDevices(),
		dynamicBullets: true,
	} ),
	// They stay horizontal.
	...[ 'coverflow', 'creative' ].map( ( effect ) =>
		slider( `vertical-with-${ effect }`, {
			carouselDirection: 'vertical',
			carouselVerticalHeight: { Desktop: 600, Tablet: 500, Mobile: 400 },
			carouselEffect: effect,
		} )
	),
	slider( 'rows-2-desktop', {
		carouselRows: { Desktop: 2, Tablet: 1, Mobile: 1 },
		carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: 1 },
		carouselPerColumnGap: { Desktop: 20, Tablet: 10, Mobile: 0 },
		slidesPerStep: { Desktop: 0, Tablet: 1, Mobile: 1 },
		infiniteLoop: false,
		globalClass: 'my-class',
	} ),
	slider( 'rows-with-loop', {
		carouselRows: { Desktop: 3, Tablet: '2', Mobile: 2 },
		carouselPerColumn: { Desktop: '2.5', Tablet: 2, Mobile: 1 },
		infiniteLoop: true,
	} ),
	// The thumbnails and the zoom stay on the device with one row.
	slider( 'rows-with-everything', {
		carouselRows: { Desktop: 2, Tablet: 3, Mobile: 1 },
		carouselPerColumn: { Desktop: 1, Tablet: 1, Mobile: 1 },
		carouselAutoWidth: onDevices( 'Tablet' ),
		imageAspectRatio: { Desktop: '16/9', Tablet: '', Mobile: '1/1' },
		imageCaptionPosition: 'below',
		showCaption: onDevices( ...DEVICES ),
		showThumbnails: onDevices( ...DEVICES ),
		kenBurnsEffect: 'out',
		freeMode: true,
		dynamicBullets: true,
	} ),
	slider( 'rows-with-fade', {
		carouselRows: { Desktop: 2, Tablet: 2, Mobile: 2 },
		carouselPerColumn: { Desktop: 1, Tablet: 1, Mobile: 1 },
		carouselEffect: 'fade',
		kenBurnsEffect: 'in',
	} ),
	// The effect that keeps it horizontal is gone, and it stays horizontal.
	slider( 'rows-with-creative-and-vertical', {
		carouselRows: { Desktop: 2, Tablet: 2, Mobile: 2 },
		carouselEffect: 'creative',
		carouselDirection: 'vertical',
	} ),
	// They have one row, and nothing new is printed.
	...Object.entries( {
		vertical: { carouselDirection: 'vertical' },
		marquee: { carouselMode: 'marquee' },
		centered: { centeredSlides: true },
	} ).map( ( [ name, settings ] ) =>
		slider( `rows-with-${ name }`, {
			carouselRows: { Desktop: 2, Tablet: 2, Mobile: 2 },
			...settings,
		} )
	),
	slider( 'auto-width-creative', {
		carouselAutoWidth: onDevices( 'Mobile' ),
		carouselEffect: 'creative',
		imageAspectRatio: { Desktop: '4/3', Tablet: '', Mobile: '' },
	} ),
	slider( 'free-drag', { freeMode: true } ),
	slider( 'free-drag-with-fade', {
		freeMode: true,
		carouselEffect: 'fade',
		carouselPerColumn: { Desktop: 1, Tablet: 1, Mobile: 1 },
	} ),
	slider( 'no-loop', { infiniteLoop: false } ),
	slider( 'coverflow', { carouselEffect: 'coverflow' } ),
	slider( 'cards', { carouselEffect: 'cards' } ),
	// The settings hold the options as they are set, see slideEffect.ts.
	slider( 'cards-columns', {
		carouselEffect: 'cards',
		cardsSlideShadows: false,
		carouselPerColumn: { Desktop: 2, Tablet: 1, Mobile: 1 },
	} ),
	slider( 'creative', { carouselEffect: 'creative' } ),
	slider( 'creative-columns', {
		carouselEffect: 'creative',
		creativeTransitionStyle: 'tilt',
		carouselPerColumn: { Desktop: 1, Tablet: 2, Mobile: 1 },
		centeredSlides: true,
	} ),
	slider( 'hover-effect', { imageLinkHoverEffect: 'move-up' } ),
	slider( 'columns', {
		carouselPerColumn: { Desktop: 4, Tablet: 3, Mobile: 2 },
		carouselPerColumnGap: { Desktop: 41, Tablet: 31, Mobile: 21 },
		speed: { Desktop: 401, Tablet: 301, Mobile: 201 },
	} ),
	// As the control stores them. They stay text, or saved sliders are invalid.
	slider( 'columns-decimal', {
		carouselPerColumn: { Desktop: '2.5', Tablet: '2', Mobile: '1.2' },
	} ),
	slider( 'step', {
		carouselPerColumn: { Desktop: 4, Tablet: 2, Mobile: 1 },
		slidesPerStep: { Desktop: 2, Tablet: '2', Mobile: 1 },
	} ),
	slider( 'step-full-page', {
		carouselPerColumn: { Desktop: 3, Tablet: '2.5', Mobile: 1 },
		slidesPerStep: { Desktop: 0, Tablet: 0, Mobile: 0 },
	} ),
	slider( 'step-more-than-columns', {
		carouselPerColumn: { Desktop: 2, Tablet: 2, Mobile: 2 },
		slidesPerStep: { Desktop: 5, Tablet: 5, Mobile: 5 },
	} ),
	slider( 'step-centered', {
		centeredSlides: true,
		carouselPerColumn: { Desktop: 3, Tablet: 3, Mobile: 3 },
		slidesPerStep: { Desktop: 2, Tablet: 2, Mobile: 2 },
	} ),
	slider( 'rewind', { rewind: true, infiniteLoop: false } ),
	slider( 'rewind-with-loop', { rewind: true, infiniteLoop: true } ),
	slider( 'centered', { centeredSlides: true } ),
	slider( 'few-centered', {
		centerFewSlides: true,
		infiniteLoop: false,
		carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: 1.2 },
	} ),
	slider( 'unfold', {
		carouselMode: 'unfold',
		images: [ SLIDE.caption, SLIDE.first, SLIDE.button, SLIDE.youtube ],
		enableSlideButtons: true,
		showCaption: onDevices( 'Desktop', 'Mobile' ),
		carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: 1 },
		carouselPerColumnGap: { Desktop: 10, Tablet: 10, Mobile: 8 },
		carouselEffect: 'coverflow',
		showThumbnails: onDevices( ...DEVICES ),
		layoutHeight: { Desktop: 560, Tablet: '', Mobile: 340 },
	} ),
	slider( 'random-order', { enableRandomOrder: true } ),
	slider( 'random-order-lightbox', {
		enableRandomOrder: true,
		enableLightbox: { Desktop: true, Tablet: true, Mobile: false },
	} ),
	// The settings hold the option as it is set. The slider leaves it out.
	slider( 'centered-fade', { centeredSlides: true, carouselEffect: 'fade' } ),
	slider( 'zeros', {
		autoplay: true,
		autoplayDelay: { Desktop: 0, Tablet: 0, Mobile: 0 },
		carouselPerColumn: { Desktop: 0, Tablet: 0, Mobile: 0 },
		speed: { Desktop: 0, Tablet: 0, Mobile: 0 },
	} ),
	slider( 'gap-mobile-only', { carouselPerColumnGap: { Mobile: 5 } } ),

	slider( 'caption-hover', {
		imageCaptionPosition: 'hover',
		images: [ SLIDE.caption, SLIDE.first ],
	} ),
	slider( 'caption-hover-id-and-class', {
		imageCaptionPosition: 'hover',
		globalID: 'my-slider',
		globalClass: '  my-class other-class ',
	} ),
	slider( 'caption-below', {
		imageCaptionPosition: 'below',
		images: [ SLIDE.caption, SLIDE.first ],
	} ),
	slider( 'caption-below-height', {
		imageCaptionPosition: 'below',
		layoutHeight: { Desktop: 420, Tablet: '', Mobile: 30 },
		layoutHeightUnits: { Desktop: 'px', Tablet: 'px', Mobile: 'vh' },
	} ),
	slider( 'caption-below-ratio', {
		imageCaptionPosition: 'below',
		imageAspectRatio: { Desktop: '4/3', Tablet: 'none', Mobile: '1/1' },
		imageFit: { Desktop: 'cover', Tablet: '', Mobile: '' },
	} ),
	slider( 'caption-gradient', { imageCaptionGradient: true } ),
	slider( 'caption-gradient-hover', {
		imageCaptionGradient: true,
		imageCaptionPosition: 'hover',
	} ),
	// Set before the position was changed, and kept for later.
	slider( 'caption-gradient-below', {
		imageCaptionGradient: true,
		imageCaptionPosition: 'below',
	} ),
	// The options of the split layout, kept from an earlier choice.
	slider( 'caption-split-not-chosen', {
		imageCaptionPosition: 'below',
		imageCaptionSplitImageSide: 'end',
		imageCaptionSplitWidth: { Desktop: 30, Tablet: 40, Mobile: 60 },
		imageCaptionSplitStack: 'tablet',
	} ),
	// The gradient was set for a caption over the image.
	slider( 'caption-split', {
		imageCaptionPosition: 'split',
		imageCaptionGradient: true,
		images: [ SLIDE.caption, SLIDE.first ],
	} ),
	slider( 'caption-split-options', {
		imageCaptionPosition: 'split',
		imageCaptionSplitImageSide: 'end',
		imageCaptionSplitWidth: { Desktop: 35, Tablet: 40, Mobile: 60 },
		imageCaptionSplitStack: 'tablet',
		layoutHeight: { Desktop: 420, Tablet: '', Mobile: 30 },
		layoutHeightUnits: { Desktop: 'px', Tablet: 'px', Mobile: 'vh' },
	} ),
	slider( 'caption-split-wrong-values', {
		imageCaptionPosition: 'split',
		imageCaptionSplitImageSide: 'left',
		imageCaptionSplitWidth: { Desktop: 90, Tablet: '1; color: red' },
		imageCaptionSplitStack: 'desktop',
	} ),
	slider( 'caption-split-ratio', {
		imageCaptionPosition: 'split',
		imageAspectRatio: { Desktop: '16/9', Tablet: '', Mobile: '' },
		imageFit: { Desktop: 'cover', Tablet: '', Mobile: '' },
	} ),
	// Below the image on the devices with natural width.
	slider( 'caption-split-natural-width', {
		imageCaptionPosition: 'split',
		carouselAutoWidth: onDevices( 'Desktop' ),
		layoutHeight: { Desktop: 420, Tablet: '', Mobile: '' },
	} ),
	slider( 'caption-split-vertical', {
		imageCaptionPosition: 'split',
		carouselDirection: 'vertical',
		carouselAutoWidth: onDevices( ...DEVICES ),
	} ),
	slider( 'caption-split-vertical-desktop-only', {
		imageCaptionPosition: 'split',
		carouselDirection: 'vertical',
		carouselVerticalDevices: onDevices( 'Desktop' ),
		layoutHeight: { Desktop: 420, Tablet: '', Mobile: 300 },
	} ),
	// The tablet has slides of natural width, with the text below.
	slider( 'caption-split-vertical-mobile-only', {
		imageCaptionPosition: 'split',
		carouselDirection: 'vertical',
		carouselVerticalDevices: onDevices( 'Mobile' ),
		carouselAutoWidth: onDevices( ...DEVICES ),
		imageAspectRatio: { Desktop: '16/9', Tablet: '4/3', Mobile: '' },
	} ),
	// Stacked and horizontal on the desktop, beside and vertical on the tablet.
	slider( 'caption-split-vertical-tablet-only', {
		imageCaptionPosition: 'split',
		carouselDirection: 'vertical',
		carouselVerticalDevices: onDevices( 'Tablet' ),
		carouselAutoWidth: onDevices( ...DEVICES ),
		layoutHeight: { Desktop: 420, Tablet: '', Mobile: '' },
	} ),
	slider( 'caption-split-marquee', {
		imageCaptionPosition: 'split',
		carouselMode: 'marquee',
	} ),
	slider( 'caption-position-unknown', { imageCaptionPosition: 'middle' } ),

	// The color alone prints nothing.
	slider( 'image-overlay-off', { imageOverlayColor: '#123456' } ),
	slider( 'image-overlay-desktop', {
		showImageOverlay: onDevices( 'Desktop' ),
		images: [ SLIDE.linked, SLIDE.youtube, SLIDE.videoBackground ],
	} ),
	slider( 'image-overlay-not-a-color', {
		showImageOverlay: onDevices( ...DEVICES ),
		imageOverlayColor: 'red; } body { display: none',
	} ),

	slider( 'slide-overlay', {
		images: [
			SLIDE.first,
			{ ...SLIDE.second, hidden: true },
			{ ...SLIDE.caption, overlayColor: '#ff000080' },
			{ ...SLIDE.third, overlayColor: 'red; } body { display: none' },
			SLIDE.noAlt,
		],
	} ),
	slider( 'slide-overlay-over-the-one-of-the-block', {
		showImageOverlay: onDevices( 'Desktop', 'Mobile' ),
		images: [
			SLIDE.first,
			{ ...SLIDE.second, overlayColor: '#00000000' },
			{ ...SLIDE.linked, overlayColor: ' rgb(0 0 0 / 60%) ' },
		],
	} ),
	slider( 'slide-overlay-not-a-color', {
		images: [ { ...SLIDE.first, overlayColor: 'url(x)' }, SLIDE.second ],
	} ),

	// The plain image, the poster and the looping video, the lightbox, a link.
	slider( 'device-images', {
		images: [
			{ ...SLIDE.first, ...DEVICE_IMAGES },
			{
				...SLIDE.second,
				tabletImageUrl: DEVICE_IMAGES.tabletImageUrl,
			},
			{ ...SLIDE.third, mobileImageUrl: DEVICE_IMAGES.mobileImageUrl },
			{ ...SLIDE.youtube, ...DEVICE_IMAGES },
			{
				...SLIDE.noAlt,
				...DEVICE_IMAGES,
				videoSource: 'file',
				videoFileUrl: 'https://example.com/film.mp4',
				videoPlayback: 'background',
			},
			{ ...SLIDE.caption, tabletImageUrl: '', mobileImageUrl: ' ' },
		],
		imageFit: { Desktop: 'cover', Tablet: 'cover', Mobile: 'contain' },
		imageCaptionPosition: 'below',
	} ),
	slider( 'device-images-lightbox', {
		enableLightbox: onDevices( ...DEVICES ),
		images: [ { ...SLIDE.first, ...DEVICE_IMAGES }, SLIDE.second ],
	} ),
	slider( 'device-images-links', {
		enableimageLinks: true,
		images: [ { ...SLIDE.linked, ...DEVICE_IMAGES }, SLIDE.second ],
	} ),

	slider( 'slide-buttons', {
		enableSlideButtons: true,
		showCaption: onDevices( ...DEVICES ),
		images: [
			SLIDE.button,
			{ ...SLIDE.caption, ...BUTTON_OPTIONS },
			SLIDE.caption,
			{ ...SLIDE.first, buttonText: 'No link' },
			{ ...SLIDE.second, buttonText: ' ', buttonLink: '/no-text' },
		],
	} ),
	slider( 'slide-buttons-captions-off', {
		enableSlideButtons: true,
		showCaption: onDevices(),
		images: [ { ...SLIDE.caption, ...BUTTON_OPTIONS }, SLIDE.caption ],
	} ),
	slider( 'slide-buttons-captions-on-tablets', {
		enableSlideButtons: true,
		showCaption: onDevices( 'Tablet' ),
		imageCaptionPosition: 'below',
		images: [ { ...SLIDE.caption, ...BUTTON_OPTIONS }, SLIDE.button ],
	} ),
	slider( 'slide-buttons-styled', {
		...Object.fromEntries(
			Object.entries( sentinel ).filter( ( [ name ] ) =>
				/^imageButton(?!Padding|BorderRadius)/.test( name )
			)
		),
		enableSlideButtons: true,
		images: [ SLIDE.button ],
	} ),
	slider( 'slide-buttons-spaced', {
		...Object.fromEntries(
			Object.entries( sentinel ).filter( ( [ name ] ) =>
				/^imageButton(Padding|BorderRadius)/.test( name )
			)
		),
		enableSlideButtons: true,
		images: [ SLIDE.button ],
	} ),
	slider( 'slide-buttons-with-links-and-videos', {
		enableSlideButtons: true,
		enableimageLinks: true,
		images: [ SLIDE.linked, SLIDE.youtube, SLIDE.videoBackground ].map(
			( slide ) => ( { ...slide, ...BUTTON_OPTIONS } )
		),
	} ),

	slider( 'lightbox', {
		enableLightbox: onDevices( ...DEVICES ),
		images: [ SLIDE.linked, SLIDE.noAlt, SLIDE.caption ],
	} ),
	slider( 'lightbox-with-links', {
		enableLightbox: onDevices( ...DEVICES ),
		enableimageLinks: true,
		images: [ SLIDE.linked, SLIDE.first ],
	} ),
	slider( 'lightbox-desktop', {
		enableLightbox: onDevices( 'Desktop' ),
		images: [ SLIDE.linked, SLIDE.first ],
	} ),
	slider( 'lightbox-desktop-with-links', {
		enableLightbox: onDevices( 'Desktop' ),
		enableimageLinks: true,
		imageLinkTarget: '_self',
		imageLinkRel: 'nofollow',
		images: [ SLIDE.linked, SLIDE.first ],
	} ),
	slider( 'links', {
		enableimageLinks: true,
		imageLinkTarget: '_self',
		imageLinkRel: 'nofollow',
		images: [ SLIDE.linked, SLIDE.first ],
	} ),
	slider( 'videos', {
		images: [
			SLIDE.youtube,
			SLIDE.vimeo,
			SLIDE.videoWrongId,
			SLIDE.videoNoId,
		],
	} ),
	slider( 'lightbox-options', {
		enableLightbox: onDevices( ...DEVICES ),
		lightboxCaption: { Desktop: 'show', Tablet: 'hide', Mobile: '' },
		lightboxCounter: onDevices( 'Desktop', 'Tablet' ),
		lightboxThumbnails: onDevices( 'Desktop' ),
		lightboxZoom: onDevices( 'Tablet', 'Mobile' ),
		images: [ SLIDE.caption, SLIDE.first ],
	} ),
	slider( 'lightbox-buttons', {
		enableLightbox: onDevices( ...DEVICES ),
		lightboxFullscreen: onDevices( 'Desktop', 'Mobile' ),
		lightboxSlideshow: onDevices( 'Tablet' ),
		images: [ SLIDE.caption, SLIDE.first ],
	} ),
	slider( 'videos-in-lightbox', {
		enableLightbox: onDevices( ...DEVICES ),
		images: [ SLIDE.youtube, SLIDE.videoWrongId ],
	} ),
	slider( 'video-file', {
		images: [ SLIDE.videoFile, SLIDE.videoFileRelative, SLIDE.youtube ],
	} ),
	// A looping video prints the track, one that a click starts names it.
	slider( 'video-captions', {
		showPlayPause: true,
		images: [
			{ ...SLIDE.videoFile, ...CAPTIONS },
			{ ...SLIDE.videoBackground, ...CAPTIONS },
			{
				...SLIDE.videoFile,
				id: 34,
				videoCaptionsUrl: CAPTIONS.videoCaptionsUrl,
				videoCaptionsLang: '',
				videoCaptionsLabel: '',
			},
			{
				...SLIDE.videoBackground,
				id: 35,
				videoCaptionsUrl: CAPTIONS.videoCaptionsUrl,
			},
		],
	} ),
	// Left on a slide of another kind, or not a file that can be used.
	slider( 'video-captions-not-used', {
		showPlayPause: true,
		images: [
			{ ...SLIDE.first, ...CAPTIONS },
			{ ...SLIDE.youtube, ...CAPTIONS },
			{
				...SLIDE.videoFile,
				...CAPTIONS,
				videoCaptionsUrl: 'javascript:alert(1)//film.vtt',
			},
			{
				...SLIDE.videoBackground,
				...CAPTIONS,
				videoCaptionsUrl: 'https://example.com/uploads/film.txt',
			},
		],
	} ),
	slider( 'video-file-with-everything', {
		enableLightbox: onDevices( 'Desktop' ),
		enableimageLinks: true,
		enableLazyLoad: true,
		showCaption: onDevices( ...DEVICES ),
		showTooltip: true,
		showThumbnails: onDevices( ...DEVICES ),
		images: [
			{
				...SLIDE.videoFile,
				link: 'https://example.com/page',
				caption: 'The film',
				tooltipText: 'Watch it',
			},
			SLIDE.videoFileRelative,
		],
	} ),
	// A looping video always comes with the play/pause button.
	slider( 'video-background', {
		autoplay: false,
		showPlayPause: false,
		images: [ SLIDE.videoBackground, SLIDE.first ],
	} ),
	slider( 'video-background-with-everything', {
		autoplay: true,
		showPlayPause: true,
		enableLightbox: onDevices( 'Desktop' ),
		enableimageLinks: true,
		enableLazyLoad: true,
		showCaption: onDevices( ...DEVICES ),
		showThumbnails: onDevices( ...DEVICES ),
		imageFit: { Desktop: 'cover', Tablet: 'contain', Mobile: '' },
		imagePosition: { Desktop: 'top left', Tablet: '', Mobile: '' },
		imageMaxWidth: { Desktop: 80, Tablet: '', Mobile: '' },
		images: [
			SLIDE.first,
			{
				...SLIDE.videoBackground,
				link: 'https://example.com/page',
				caption: 'The loop',
			},
			SLIDE.videoFile,
		],
	} ),
	slider( 'video-background-devices', {
		autoplay: false,
		enableBackgroundVideo: onDevices( 'Desktop', 'Tablet' ),
		backgroundVideoSaveData: false,
		images: [ SLIDE.videoBackground, SLIDE.first ],
	} ),
	// The places an image is printed: a video, a link, alone, in the lightbox.
	slider( 'lazy', {
		enableLazyLoad: true,
		enableimageLinks: true,
		images: [
			SLIDE.first,
			SLIDE.noAlt,
			SLIDE.linked,
			SLIDE.linkedNoAlt,
			SLIDE.youtube,
			SLIDE.vimeo,
		],
	} ),
	slider( 'lazy-lightbox', {
		enableLazyLoad: true,
		enableLightbox: onDevices( ...DEVICES ),
		images: [ SLIDE.first, SLIDE.noAlt ],
	} ),
	slider( 'no-alt', {
		enableimageLinks: true,
		images: [ SLIDE.noAlt, SLIDE.linkedNoAlt, SLIDE.vimeo ],
	} ),

	// Without a link the alt is empty, a link keeps its name.
	slider( 'decorative', {
		images: [
			SLIDE.decorative,
			SLIDE.decorativeNoAlt,
			SLIDE.decorativeVideo,
			SLIDE.first,
		],
	} ),
	slider( 'decorative-with-links', {
		enableimageLinks: true,
		images: [
			SLIDE.decorativeLinked,
			SLIDE.decorative,
			SLIDE.decorativeVideo,
		],
	} ),
	slider( 'decorative-in-lightbox', {
		enableLightbox: onDevices( 'Desktop' ),
		images: [
			SLIDE.decorative,
			SLIDE.decorativeNoAlt,
			SLIDE.decorativeVideo,
		],
	} ),

	slider( 'caption-off', {
		showCaption: onDevices(),
		images: [ SLIDE.caption, SLIDE.first ],
	} ),
	...DEVICES.map( ( device ) =>
		slider( `caption-${ device.toLowerCase() }`, {
			showCaption: onDevices( device ),
			images: [ SLIDE.caption, SLIDE.first ],
		} )
	),
	slider( 'tooltip', {
		showTooltip: true,
		images: [ SLIDE.tooltip, SLIDE.first ],
	} ),
	slider( 'tooltip-off', { images: [ SLIDE.tooltip ] } ),

	// The switch prints the anchor of a slide that has one.
	slider( 'slide-anchors', {
		enableHashNavigation: true,
		images: [
			{ ...SLIDE.first, slideHash: 'first-photo' },
			SLIDE.second,
			{ ...SLIDE.third, slideHash: '#Third Photo!' },
		],
	} ),
	slider( 'slide-anchors-off', {
		images: [ { ...SLIDE.first, slideHash: 'first-photo' }, SLIDE.second ],
	} ),

	// A hidden slide stays in the comment of the block, and is not printed.
	slider( 'hidden-slide', {
		images: [
			SLIDE.noAlt,
			{ ...SLIDE.caption, hidden: true },
			{ ...SLIDE.noAlt, id: 99 },
		],
	} ),
	slider( 'hidden-all', {
		images: THREE_IMAGES.map( ( image ) => ( { ...image, hidden: true } ) ),
	} ),

	slider( 'thumbnails', { showThumbnails: onDevices( ...DEVICES ) } ),
	slider( 'thumbs-left-desktop', {
		showThumbnails: onDevices( ...DEVICES ),
		thumbnailPosition: {
			Desktop: 'left',
			Tablet: 'below',
			Mobile: 'below',
		},
	} ),
	slider( 'thumbs-right-all', {
		showThumbnails: onDevices( ...DEVICES ),
		thumbnailPosition: {
			Desktop: 'right',
			Tablet: 'right',
			Mobile: 'right',
		},
		thumbnailSideWidth: { Desktop: 120, Tablet: '', Mobile: 60 },
		navigationArrowPositionType: 'outside',
		navigationArrowPosition: 'center',
	} ),
	// A device with more rows has no strip, so it has none at a side.
	slider( 'thumbs-left-rows', {
		showThumbnails: onDevices( ...DEVICES ),
		thumbnailPosition: { Desktop: 'left', Tablet: 'left', Mobile: 'left' },
		carouselRows: { Desktop: 2, Tablet: 1, Mobile: 1 },
	} ),
	slider( 'thumbnails-mobile', { showThumbnails: onDevices( 'Mobile' ) } ),
	slider( 'thumbnails-names-and-videos', {
		showThumbnails: onDevices( ...DEVICES ),
		thumbnailGap: { Desktop: 20, Tablet: 0, Mobile: 4 },
		showCaption: onDevices( ...DEVICES ),
		images: [
			SLIDE.caption,
			{ ...SLIDE.noAlt, caption: 'Named by its caption' },
			SLIDE.vimeo,
			SLIDE.youtube,
			SLIDE.videoWrongId,
			SLIDE.decorative,
		],
	} ),
	slider( 'thumbnails-with-everything', {
		showThumbnails: onDevices( ...DEVICES ),
		enableLightbox: onDevices( 'Desktop' ),
		enableimageLinks: true,
		enableLazyLoad: true,
		enableRandomOrder: true,
		showCaption: onDevices( ...DEVICES ),
		showTooltip: true,
		imageCaptionPosition: 'below',
		kenBurnsEffect: 'in',
		globalID: 'my-slider',
		globalClass: 'my-class',
		navigationArrowPositionType: 'outside',
		paginationPositionType: 'outside',
		images: [ SLIDE.linked, SLIDE.caption, SLIDE.tooltip ],
	} ),

	slider( 'marquee', { carouselMode: 'marquee', showPlayPause: true } ),
	slider( 'marquee-no-hover', {
		carouselMode: 'marquee',
		marqueePauseOnHover: false,
		pauseOnHover: true,
		marqueeSpeed: { Desktop: 9000, Tablet: '4000', Mobile: '' },
		reverseDirection: true,
	} ),
	// None of them has a place in a row that never stops.
	slider( 'marquee-with-other-modes', {
		carouselMode: 'marquee',
		carouselEffect: 'cards',
		kenBurnsEffect: 'in',
		centeredSlides: true,
		stopOnLastSlide: true,
		showThumbnails: onDevices( ...DEVICES ),
		showAutoplayProgress: true,
		enableHashNavigation: true,
		images: [
			{ ...SLIDE.linked, slideHash: 'one' },
			SLIDE.caption,
			SLIDE.tooltip,
		],
	} ),
	slider( 'marquee-auto-width', {
		carouselMode: 'marquee',
		carouselAutoWidth: onDevices( 'Desktop', 'Mobile' ),
		carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: 1 },
		images: [ SLIDE.linked, SLIDE.caption, SLIDE.tooltip ],
	} ),
	slider( 'marquee-creative', {
		carouselMode: 'marquee',
		carouselEffect: 'creative',
	} ),

	slider( 'preset-orbit', {
		...applyPreset( {}, 'orbit' ),
		...noDotCorners,
	} ),
	slider( 'preset-hero', {
		...applyPreset( {}, 'hero' ),
		...noDotCorners,
	} ),
	slider( 'preset-hero-notch', {
		...applyStyles( {}, heroNotchStyles ),
		...noDotCorners,
	} ),
	slider( 'preset-hero-slices', {
		...applyStyles( {}, heroSlicesStyles ),
		...noDotCorners,
	} ),
	slider( 'preset-thumbnails', applyPreset( {}, 'thumbnails' ) ),
	slider( 'preset-gallery-grid', applyPreset( {}, 'gallery-grid' ) ),
	slider(
		'preset-gallery-grid-mosaic',
		applyStyles( {}, galleryGridMosaicStyles )
	),
	slider( 'preset-arches', applyPreset( {}, 'arches' ) ),
	slider( 'preset-framed', applyPreset( {}, 'framed' ) ),
	slider( 'preset-stack', applyPreset( {}, 'stack' ) ),
	slider( 'preset-coverflow', applyPreset( {}, 'coverflow' ) ),
	slider(
		'preset-coverflow-lineup',
		applyStyles( {}, coverflowLineupStyles )
	),
	slider( 'preset-filmstrip', applyPreset( {}, 'filmstrip' ) ),
	slider( 'preset-panorama', applyPreset( {}, 'panorama' ) ),
	slider( 'preset-next-up', applyPreset( {}, 'next-up' ) ),
	slider( 'pagination-names', {
		paginationType: 'names',
		showCaption: onDevices( true ),
	} ),
	slider( 'preset-unfold', applyPreset( {}, 'unfold' ) ),
	slider( 'preset-unfold-taper', applyStyles( {}, unfoldTaperStyles ) ),
	slider( 'preset-unfold-steps', applyStyles( {}, unfoldStepsStyles ) ),
	slider( 'preset-standard', { presetStyle: 'standard' } ),
	// The class of the preset is the last one.
	slider( 'preset-after-every-other-class', {
		presetStyle: 'standard',
		carouselDirection: 'vertical',
		carouselVerticalDevices: onDevices( 'Desktop' ),
		imageCaptionPosition: 'split',
		imageCaptionSplitImageSide: 'end',
		imageCaptionSplitStack: 'tablet',
		showImageOverlay: onDevices( ...DEVICES ),
		showThumbnails: onDevices( ...DEVICES ),
		thumbnailPosition: { Desktop: 'left', Tablet: 'right', Mobile: '' },
	} ),
	slider( 'preset-wrong-slug', { presetStyle: 'Not a slug' } ),
];

export default [
	...savedCases,
	{ name: 'sentinel', attributes: sentinel },

	...variantsOf( 'navigationArrowPosition', [
		'center',
		...CORNERS_AND_EDGES,
	] ),
	...variantsOf( 'paginationPositionType', [ 'inside', 'outside' ] ),
	...variantsOf( 'paginationType', [ 'bullets', 'fraction', 'progressbar' ] ),
	...variantsOf( 'imageLinkHoverEffect', [
		'none',
		'opacity',
		'scale',
		'both',
		'move-up',
		'grayscale',
	] ),
	// Without a gradient all eight take the same path, so one case will do.
	variant(
		'backgroundTypes-classic',
		everyBackground( { BackgroundType: 'classic' } )
	),
	// Its own switch is the only one that is on.
	...BACKGROUNDS.map( ( prefix ) =>
		variant( `${ prefix }BackgroundType-gradient`, {
			...everyBackground( { CustomGradientSwitcher: false } ),
			[ `${ prefix }BackgroundType` ]: 'gradient',
			[ `${ prefix }CustomGradientSwitcher` ]: true,
		} )
	),

	// What a gradient falls back to: the picked one, the colour, nothing.
	variant(
		'gradient-picked',
		everyBackground( {
			BackgroundType: 'gradient',
			CustomGradientSwitcher: false,
		} )
	),
	variant(
		'gradient-custom-empty',
		everyBackground( {
			BackgroundType: 'gradient',
			CustomGradientInputValue: '',
		} )
	),
	variant(
		'gradient-colour',
		everyBackground( {
			BackgroundType: 'gradient',
			CustomGradientSwitcher: false,
			GradientColor: '',
		} )
	),
	variant(
		'gradient-nothing',
		everyBackground( {
			BackgroundType: 'gradient',
			CustomGradientSwitcher: false,
			GradientColor: '',
			ClassicColor: '',
		} )
	),

	{
		name: 'booleans-off',
		attributes: {
			...sentinel,
			...Object.fromEntries(
				Object.entries( definitions )
					.filter( ( [ , { type } ] ) => type === 'boolean' )
					.map( ( [ name ] ) => [ name, false ] )
			),
			// These hold a boolean for each device.
			showCaption: onDevices(),
			showNavigation: onDevices(),
			showPagination: onDevices(),
			enableLightbox: onDevices(),
		},
	},

	// These show a condition that asks for another device than the rule prints.
	...DEVICES.flatMap( ( device ) => [
		variant( `only-${ device.toLowerCase() }`, onlyOn( device ) ),
		...CORNERS_AND_EDGES.map( ( position ) =>
			variant( `only-${ device.toLowerCase() }-${ position }`, {
				...onlyOn( device ),
				navigationArrowPosition: position,
			} )
		),
	] ),

	// And this one a condition that asks for the unit instead of the value.
	variant(
		'no-units',
		Object.fromEntries(
			Object.entries( definitions )
				.filter(
					( [ name, definition ] ) =>
						name.endsWith( 'Units' ) && hasDevices( definition )
				)
				.map( ( [ name ] ) => [ name, only( name ) ] )
		)
	),

	variant( 'background-image-desktop', backgroundImagesOn( 'Desktop' ) ),
	variant( 'background-image-tablet', backgroundImagesOn( 'Tablet' ) ),

	// An image with nothing else set gets the middle as its position.
	variant( 'background-image-plain', {
		globalNormalBackgroundImagePosition: perDevice( () => undefined ),
		globalNormalBackgroundImageAttachment: perDevice( () => '' ),
		globalNormalBackgroundImageRepeat: perDevice( () => '' ),
		globalNormalBackgroundImageSize: perDevice( () => '' ),
		globalHoverBackgroundImagePosition: perDevice( () => undefined ),
		globalHoverBackgroundImageAttachment: perDevice( () => '' ),
		globalHoverBackgroundImageRepeat: perDevice( () => '' ),
		globalHoverBackgroundImageSize: perDevice( () => '' ),
	} ),

	// Below the slider: a smaller screen takes the offset of a larger one, and
	// no room when only the larger one shows the pagination.
	variant( 'pagination-outside-desktop', {
		paginationPositionType: 'outside',
		paginationOutsideOffset: only( 'paginationOutsideOffset', 'Desktop' ),
		paginationOutsideOffsetUnits: only( 'paginationOutsideOffsetUnits' ),
		showPagination: onDevices( 'Desktop' ),
	} ),
	variant( 'pagination-outside-tablet', {
		paginationPositionType: 'outside',
		paginationOutsideOffset: only( 'paginationOutsideOffset', 'Tablet' ),
		showPagination: onDevices( 'Tablet' ),
	} ),
	...[ 'Desktop', 'Tablet' ].map( ( device ) =>
		variant( `pagination-outside-offset-${ device.toLowerCase() }`, {
			paginationPositionType: 'outside',
			paginationOutsideOffset: only( 'paginationOutsideOffset', device ),
		} )
	),
	variant( 'pagination-outside-no-offset', {
		paginationPositionType: 'outside',
		paginationOutsideOffset: only( 'paginationOutsideOffset' ),
	} ),

	// A ratio in place of the height, and the height again on a smaller device.
	slider( 'ratio', {
		imageAspectRatio: { Desktop: '16/9', Tablet: '', Mobile: '' },
		layoutHeight: { Desktop: '', Tablet: 300, Mobile: '' },
	} ),
	slider( 'ratio-tablet', {
		imageAspectRatio: { Desktop: '16/9', Tablet: '4/3', Mobile: '' },
		carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: '1.2' },
		carouselPerColumnGap: { Desktop: 20, Tablet: 15, Mobile: 10 },
	} ),
	slider( 'ratio-mobile-only', {
		imageAspectRatio: { Desktop: '', Tablet: '', Mobile: '1/1' },
	} ),
	slider( 'ratio-columns-fallback', {
		imageAspectRatio: { Desktop: '16/9', Tablet: '', Mobile: '' },
		carouselPerColumn: { Desktop: 0, Tablet: 0, Mobile: 0 },
		carouselPerColumnGap: { Mobile: 5 },
	} ),
	slider( 'ratio-fixed-mobile', {
		imageAspectRatio: { Desktop: '16/9', Tablet: '', Mobile: 'none' },
	} ),
	slider( 'ratio-fixed-mobile-own-height', {
		imageAspectRatio: { Desktop: '16/9', Tablet: '', Mobile: 'none' },
		layoutHeight: { Desktop: 400, Tablet: 300, Mobile: 50 },
		layoutHeightUnits: { Desktop: 'px', Tablet: 'px', Mobile: 'vh' },
	} ),
	slider( 'ratio-fixed-mobile-inherited-height', {
		imageAspectRatio: { Desktop: '16/9', Tablet: '', Mobile: 'none' },
		layoutHeight: { Desktop: 40, Tablet: '', Mobile: '' },
		layoutHeightUnits: { Desktop: 'vh', Tablet: 'px', Mobile: 'px' },
	} ),
	slider( 'ratio-fixed-tablet', {
		imageAspectRatio: { Desktop: '16/9', Tablet: 'none', Mobile: '' },
		layoutHeight: { Desktop: 400, Tablet: '', Mobile: 200 },
	} ),
	slider( 'ratio-fixed-desktop', {
		imageAspectRatio: { Desktop: 'none', Tablet: '', Mobile: '' },
		layoutHeight: { Desktop: 400, Tablet: '', Mobile: '' },
	} ),

	slider( 'fit', {
		imageFit: { Desktop: 'cover', Tablet: '', Mobile: '' },
	} ),
	slider( 'fit-mobile', {
		imageFit: { Desktop: 'cover', Tablet: '', Mobile: 'contain' },
	} ),
	slider( 'fit-tablet-only', {
		imageFit: { Desktop: '', Tablet: 'cover', Mobile: '' },
	} ),
	slider( 'fit-position', {
		imageFit: { Desktop: 'cover', Tablet: '', Mobile: '' },
		imagePosition: {
			Desktop: 'top center',
			Tablet: '',
			Mobile: 'bottom right',
		},
	} ),
	slider( 'marquee-outside-controls', {
		carouselMode: 'marquee',
		kenBurnsEffect: 'in',
		showThumbnails: onDevices( ...DEVICES ),
		navigationArrowPositionType: 'outside',
		paginationPositionType: 'outside',
		globalMarginDesktopCssStyle: '1px 2px 3px 4px',
		globalPaddingDesktopCssStyle: '5px 6px 7px 8px',
		globalMarginTabletCssStyle: '9px',
	} ),
	slider( 'position-without-fit', {
		imagePosition: {
			Desktop: 'top center',
			Tablet: 'center left',
			Mobile: 'bottom right',
		},
	} ),
	slider( 'ratio-fit', {
		imageAspectRatio: { Desktop: '16/9', Tablet: '', Mobile: '1/1' },
		imageFit: { Desktop: 'cover', Tablet: '', Mobile: '' },
	} ),

	{ name: 'empty', attributes: empty },
	...CORNERS_AND_EDGES.map( ( position ) => ( {
		name: `empty-arrows-${ position }`,
		attributes: { ...empty, navigationArrowPosition: position },
	} ) ),
	{
		name: 'empty-progressbar',
		attributes: { ...empty, paginationType: 'progressbar' },
	},
	{
		name: 'empty-pagination-outside',
		attributes: { ...empty, paginationPositionType: 'outside' },
	},
];
