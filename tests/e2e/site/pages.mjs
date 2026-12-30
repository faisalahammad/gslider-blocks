/**
 * The pages the browser tests open, one per slider.
 *
 * The markup comes from the block generator of `packages/mcp-server`, which
 * runs each block's own save and style code, so a page holds what the editor
 * would save today. A page of an older version is read from `content/`.
 */
import { readdirSync, readFileSync } from 'fs';
import { handleGenerateBlock } from '../../../packages/mcp-server/dist/tools/generate-block.js';

const IMAGES = '/wp-content/plugins/gslider-blocks/assets/images/patterns';

/** A slide takes only a whole address. server.mjs puts the clip there. */
const CLIP = `http://127.0.0.1:${
	process.env.E2E_PORT || '9400'
}/gslider-e2e/clip.webm`;

const allDevices = ( value ) => ( {
	Desktop: value,
	Tablet: value,
	Mobile: value,
} );

const times = ( count, callback ) =>
	Array.from( { length: count }, ( _, index ) => callback( index + 1 ) );

/** Seven items: an odd count leaves an uneven last page of two columns. */
const POSTS = { postsPerPage: allDevices( 7 ) };
const PRODUCTS = { productsPerPage: allDevices( 7 ) };
const ONE_COLUMN = { carouselPerColumn: allDevices( 1 ) };

/**
 * A step of 0 is a full page. Two columns do not loop with seven items, one
 * column does: a resize switches between the two.
 */
const FULL_PAGE_STEP = {
	carouselPerColumn: { Desktop: 2, Tablet: 2, Mobile: 1 },
	slidesPerStep: allDevices( 0 ),
};

const VERTICAL = {
	carouselDirection: 'vertical',
	carouselVerticalHeight: allDevices( 500 ),
};

const SLIDES = {
	base: times( 5, ( n ) => ( {
		title: `Slide ${ n }`,
		description: `Description ${ n }`,
		backgroundImageUrl: `${ IMAGES }/hero-slide-${ ( n % 4 ) + 1 }.svg`,
	} ) ),
	'image-slider': times( 6, ( n ) => ( {
		url: `${ IMAGES }/product-${ n }.svg`,
		alt: `Image ${ n }`,
		caption: `Caption ${ n }`,
		link: '/ready/',
	} ) ),
	'logo-carousel': times( 6, ( n ) => ( {
		url: `${ IMAGES }/logo-${ n }.svg`,
		alt: `Logo ${ n }`,
	} ) ),
	testimonial: times( 5, ( n ) => ( {
		testimonialTitle: `Review ${ n }`,
		testimonialText: `Review text ${ n }.`,
		authorName: `Author ${ n }`,
		rating: 5,
	} ) ),
	'flexi-content': times( 4, ( n ) => ( {
		blocks: [ { type: 'paragraph', text: `Flexi slide ${ n }` } ],
	} ) ),
};

/**
 * The two sample pictures of the plugin, by address.
 *
 * @param {Object} [attributes] Attributes that are not the default.
 * @param {Object} [item]       Keys of the item besides its images.
 * @return {Array} The block, for the generator.
 */
const comparison = ( attributes = {}, item = {} ) => [
	'before-after',
	attributes,
	[
		{
			beforeUrl: `${ IMAGES }/before-after-1-before.svg`,
			beforeAlt: 'Old kitchen',
			afterUrl: `${ IMAGES }/before-after-1-after.svg`,
			afterAlt: 'New kitchen',
			...item,
		},
	],
];
const COMPARISON = comparison();

/**
 * Several cases in one Before/After block.
 *
 * @param {Object}    attributes Attributes that are not the default.
 * @param {...Object} items      Keys of each case besides its images.
 * @return {Array} The block, for the generator.
 */
const comparisons = ( attributes, ...items ) => [
	'before-after',
	attributes,
	items.flatMap( ( item ) => comparison( {}, item )[ 2 ] ),
];

/** Keys of a case with the clip on both sides. */
const VIDEOS = {
	beforeVideoUrl: `${ CLIP }?1`,
	afterVideoUrl: `${ CLIP }?2`,
};

/**
 * A Before/After block with the clip on both sides.
 *
 * @param {Object} attributes Attributes that are not the default.
 * @param {Object} item       Keys of the case besides its files.
 * @return {Array} The block, for the generator.
 */
const videos = ( attributes, item = {} ) =>
	comparison( attributes, { ...VIDEOS, ...item } );

const CASES = JSON.parse(
	readFileSync(
		new URL(
			'../../../src/blocks/before-after/test/fixtures/markup/cases.json',
			import.meta.url
		),
		'utf8'
	)
);

/**
 * The values of a layout of a preset, those of its markup case.
 *
 * @param {string} name Name of the preset and the layout.
 * @return {Object} Attributes without the images.
 */
const presetValues = ( name ) => {
	const { items, blockId, ...values } = CASES.find(
		( markupCase ) => markupCase.name === `preset-${ name }`
	).attributes;
	return values;
};

/** The values a block from the inserter has. */
const CLASSIC = presetValues( 'slider-classic' );
const EDITORIAL = presetValues( 'slider-editorial' );
const TRACK = presetValues( 'fade-track' );
const SWITCH = presetValues( 'fade-switch' );
const SPOTLIGHT = presetValues( 'spotlight-standard' );
const SIDE_BY_SIDE = presetValues( 'side-by-side-standard' );
const SPLIT = presetValues( 'case-split' );
const PRESET_HERO = presetValues( 'case-hero' );
const COLLECTION = presetValues( 'collection-carousel' );
const GALLERY = presetValues( 'collection-gallery' );
const CARDS = presetValues( 'collection-cards' );

/** Groups that are 1100 px and 700 px wide in a wide window. */
const PLACES =
	'<!-- wp:html --><style>@media (min-width: 1200px) { body .e2e-wide { width: 1100px; max-width: none; margin-inline: calc(50% - 550px); } body .e2e-column { width: 700px; max-width: none; } } body .e2e-small { width: 180px; }</style><!-- /wp:html -->';

/**
 * A preset with a button on the picture, where the picture is small: in a
 * column of 180 px, and in a carousel with two cases on a phone. Then in a Row,
 * without a ratio, where the block has to take its width from the place.
 *
 * @param {Object} values Attributes of the preset.
 * @return {Array} Blocks and the markup around them.
 */
const smallPlaces = ( values ) => [
	PLACES,
	'<!-- wp:group {"className":"e2e-small"} --><div class="wp-block-group e2e-small">',
	comparison( values, { captionHtml: 'A kitchen.' } ),
	'</div><!-- /wp:group -->',
	comparisons(
		{
			...values,
			collectionLayout: 'carousel',
			carouselPerColumn: { Desktop: 2, Tablet: 2, Mobile: 2 },
		},
		...Array( 3 ).fill( { captionHtml: 'A kitchen.' } )
	),
	'<!-- wp:group {"layout":{"type":"flex","flexWrap":"nowrap"}} --><div class="wp-block-group">',
	comparison( {
		...values,
		aspectRatio: { Desktop: '', Tablet: '', Mobile: '' },
	} ),
	'</div><!-- /wp:group -->',
];

/** A frame that is narrower than the block. */
const NARROW = {
	frameMaxWidth: { Desktop: '60', Tablet: '', Mobile: '' },
	frameMaxWidthUnits: { Desktop: '%', Tablet: '%', Mobile: '%' },
};

/** Cases of three categories: four, two and one of them. */
const GALLERY_CASES = [
	[ 'Kitchen', 'Interior' ],
	[ 'Garden', 'Outside' ],
	[ 'Bathroom', 'Interior' ],
	[ 'Hall', 'Interior' ],
	[ 'Terrace', 'Outside' ],
	[ 'Roof', 'Facades, roofs and everything that keeps the rain out' ],
	[ 'Attic', 'Interior' ],
].map( ( [ title, name ] ) => ( {
	eyebrow: 'Finished in May',
	title,
	categories: [ name ],
} ) );

/** Room to scroll. */
const SPACER =
	'<!-- wp:html --><div style="height: 1500px"></div><!-- /wp:html -->';

/** A divider that travels by itself, from 20 to 80 percent in two seconds. */
const SWEEP = {
	autoSweep: true,
	autoSweepFrom: 80,
	autoSweepTo: 20,
	autoSweepSpeed: { Desktop: 2, Tablet: 2, Mobile: 2 },
};

/**
 * A Before/After block with a middle image.
 *
 * @param {Object} attributes Attributes that are not the default.
 * @param {Object} item       Keys of the comparison that differ.
 * @return {string} Saved markup.
 */
const threeImages = ( attributes, item = {} ) =>
	`<!-- wp:gslider-blocks/before-after ${ JSON.stringify( {
		compareType: 'three',
		...attributes,
		items: [
			{
				id: 'k3v9x2pq',
				beforeUrl: '/e2e-color/ff0000.svg',
				middleUrl: '/e2e-color/00ff00.svg',
				afterUrl: '/e2e-color/0000ff.svg',
				...item,
			},
		],
	} ) } /-->`;

/** The three images as pictures of the plugin, which load without a route. */
const PICTURES = {
	beforeUrl: `${ IMAGES }/before-after-1-before.svg`,
	middleUrl: `${ IMAGES }/hero-slide-1.svg`,
	afterUrl: `${ IMAGES }/before-after-1-after.svg`,
};

/** The content of a case, with every part. */
const CASE = {
	eyebrow: 'Dental care',
	title: 'Whitening',
	textHtml: 'Two visits and a <strong>plan</strong> for home.',
	details: [
		{ label: 'Duration', value: '2 weeks' },
		{ label: 'Visits', value: '2' },
	],
	buttonText: 'Book a visit',
	buttonUrl: '/ready/?case=1',
};
const CASE_SPLIT = { contentLayout: 'split', showExpandButton: true };
const CASE_CARD = { contentLayout: 'card', showExpandButton: true };

/** A title of two lines and a text of three. */
const HERO = {
	...CASE,
	eyebrow: '',
	title: 'A whole new kitchen in three weeks, without any dust in the house',
	textHtml:
		'We measured, built and fitted it. You cooked in the next room the whole time, and on the last evening the new oven was warm. No one had to move out for a single day.',
};

/** A title of two lines and a text of two or three, with a large type. */
const PITCH = {
	title: 'A new kitchen in three weeks',
	textHtml:
		'We measured, built and fitted it. You cooked in the next room, and no one had to move out for a day.',
};

/** Pictures as high as they are wide. */
const SQUARE = {
	beforeUrl: `${ IMAGES }/product-1.svg`,
	afterUrl: `${ IMAGES }/product-2.svg`,
};

/** Slides of the Image Slider: two looping videos, an image, a video with a play button. */
const LOOPS = SLIDES[ 'image-slider' ]
	.slice( 0, 4 )
	.map( ( slide, index ) => ( {
		...slide,
		...( index !== 2 && {
			videoSource: 'file',
			videoFileUrl: `${ CLIP }?${ index + 1 }`,
		} ),
		...( index < 2 && { videoPlayback: 'background' } ),
	} ) );

/** Slides of the Image Slider, each with a button. */
const BUTTONS = SLIDES[ 'image-slider' ].map( ( slide, index ) => ( {
	...slide,
	buttonText: `Button ${ index + 1 }`,
	buttonLink: `/ready/?button=${ index + 1 }`,
} ) );

/** An image and a text on each slide. Phones have the lightbox off. */
const FLEXI_LIGHTBOX = [
	'flexi-content',
	{
		enableSlideLightbox: {
			Desktop: true,
			Tablet: true,
			Mobile: false,
		},
	},
	times( 4, ( n ) => ( {
		blocks: [
			{
				type: 'image',
				url: `${ IMAGES }/product-${ n }.svg`,
				alt: `Flexi image ${ n }`,
			},
			{ type: 'paragraph', text: `Flexi slide ${ n }` },
		],
	} ) ),
];

const IMAGE_LIGHTBOX = [
	'image-slider',
	{
		enableLightbox: allDevices( true ),
		showCaption: { Desktop: true, Tablet: false, Mobile: false },
		autoplay: true,
		autoplayDelay: allDevices( 2000 ),
	},
];

const NATURAL_WIDTH = {
	carouselAutoWidth: allDevices( true ),
	carouselPerColumnGap: allDevices( 20 ),
	layoutHeight: allDevices( 300 ),
	infiniteLoop: true,
};

const naturalSlide = ( name, index ) => ( {
	url: `${ IMAGES }/${ name }.svg`,
	alt: `Image ${ index + 1 }`,
} );

/**
 * Give every slide a link on its image and a button.
 *
 * @param {Array} block     Name, attributes and slides.
 * @param         block."0"
 * @param         block."1"
 * @param         block."2"
 * @return {Array} The same with the links.
 */
const withLinks = ( [ name, attributes, slides ] ) => [
	name,
	attributes,
	slides.map( ( slide, index ) => ( {
		...slide,
		link: `#image-${ index + 1 }`,
		buttonText: `Button ${ index + 1 }`,
		buttonLink: `#button-${ index + 1 }`,
	} ) ),
];

const imageColumns = ( infiniteLoop ) => [
	'image-slider',
	{
		enableLightbox: allDevices( true ),
		infiniteLoop,
		carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: 1 },
	},
];

const fewCentered = ( attributes, slides ) => [
	'image-slider',
	{
		centerFewSlides: true,
		infiniteLoop: false,
		carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: '1.2' },
		carouselPerColumnGap: allDevices( 20 ),
		layoutHeight: allDevices( 200 ),
		...attributes,
	},
	slides,
];

/**
 * A slider with narrow doors, on every device the same height.
 * @param count
 * @param attributes
 */
const doors = ( count, attributes ) => [
	'image-slider',
	{
		carouselMode: 'unfold',
		showCaption: allDevices( true ),
		carouselPerColumnGap: allDevices( 10 ),
		layoutHeight: allDevices( 300 ),
		speed: allDevices( 300 ),
		enableimageLinks: true,
		imageLinkTarget: '_self',
		keyboardNavigation: true,
		...attributes,
	},
	times( count, ( n ) => ( {
		url: `${ IMAGES }/product-${ ( ( n - 1 ) % 6 ) + 1 }.svg`,
		alt: `Image ${ n }`,
		caption: `Caption ${ n }`,
		link: '/ready/',
	} ) ),
];

/**
 * An image slider with the settings of a preset, as its saved fixture has them.
 * @param name
 * @param slides
 * @param attributes
 */
const preset = ( name, slides, attributes ) => {
	const [ , saved ] = readFileSync(
		new URL(
			`../../../src/blocks/image-slider/test/fixtures/save/preset-${ name }.html`,
			import.meta.url
		),
		'utf8'
	).match( /^<!-- wp:\S+ (\{.*\}) -->/ );
	const settings = JSON.parse( saved );
	delete settings.blockId;
	delete settings.images;
	return [ 'image-slider', { ...settings, ...attributes }, slides ];
};

/** Every preset that has a stylesheet. */
const PRESETS = readdirSync(
	new URL( '../../../src/blocks/image-slider/styles/', import.meta.url )
).flatMap( ( file ) => file.match( /^_preset-(.+)\.scss$/ )?.[ 1 ] ?? [] );

const NARROW_PRESETS = [
	'unfold',
	'next-up',
	'coverflow',
	'orbit',
	'thumbnails',
];

const START_PRESETS = [ 'stack', 'arches', 'framed', 'gallery-grid' ];

const TITLES = [
	'Morning light over the harbour',
	'Photography',
	'A long walk through the old town in the rain',
];

const titledSlide = ( n ) => ( {
	url: `${ IMAGES }/product-${ ( ( n - 1 ) % 6 ) + 1 }.svg`,
	alt: `Image ${ n }`,
	caption: TITLES[ ( n - 1 ) % 3 ],
} );

const titledSlides = times( 6, titledSlide );

/**
 * As the editor sets it up. One long caption, and one image without any.
 * @param attributes
 */
const captionsBelow = ( attributes ) => [
	'image-slider',
	{
		showCaption: allDevices( true ),
		imageCaptionPosition: 'below',
		imageCaptionColor: '#1e1e1e',
		imageCaptionNormalClassicColor: '#00000000',
		imageFit: { Desktop: 'cover', Tablet: '', Mobile: '' },
		carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: 1 },
		...attributes,
	},
	times( 6, ( n ) => ( {
		url: `${ IMAGES }/hero-slide-${ ( n % 4 ) + 1 }.svg`,
		alt: `Image ${ n }`,
		caption:
			[ 'Long caption. '.repeat( 20 ), '' ][ n - 1 ] ?? `Caption ${ n }`,
	} ) ),
];

/** Saved by version 1.2.3 with autoplay, but a slide each second. */
const AUTOPLAY_1_2_3 = readFileSync(
	new URL(
		'../../../src/blocks/image-slider/test/fixtures/content/1.2.3-carousel.html',
		import.meta.url
	),
	'utf8'
).replaceAll( ':60000', ':1000' );

const PARAGRAPH =
	'<!-- wp:paragraph --><p>Text beside the slider</p><!-- /wp:paragraph -->';

/**
 * Page slug: the blocks on it, each as [ block, attributes, slides ] or as
 * saved markup, or the name of a file in `content/` that holds the saved
 * content of the page.
 * Without slides of its own a block gets those of `SLIDES`.
 */
const PAGES = {
	base: [ [ 'base' ] ],
	'image-slider': [ [ 'image-slider' ] ],
	'logo-carousel': [ [ 'logo-carousel' ] ],
	testimonial: [ [ 'testimonial' ] ],
	'testimonial-columns': [
		[
			'testimonial',
			{
				sliderType: 'carousel',
				carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: 1 },
				carouselPerColumnGap: { Desktop: 40, Tablet: 10, Mobile: 0 },
			},
		],
	],
	'testimonial-vertical': [
		[
			'testimonial',
			{
				sliderType: 'carousel',
				direction: 'vertical',
				carouselPerColumn: { Desktop: 2, Tablet: 2, Mobile: 1 },
				// Outside, the touch area of the dots is wider than a phone.
				paginationPositionType: 'inside',
			},
		],
	],
	'flexi-content': [ [ 'flexi-content' ] ],
	'news-ticker': [ [ 'news-ticker' ] ],
	'post-carousel': [ [ 'post-carousel', POSTS ] ],
	'product-carousel': [ [ 'product-carousel', PRODUCTS ] ],

	'post-full-page-step': [
		[ 'post-carousel', { ...POSTS, ...FULL_PAGE_STEP } ],
	],
	'product-full-page-step': [
		[ 'product-carousel', { ...PRODUCTS, ...FULL_PAGE_STEP } ],
	],
	'post-vertical': [ [ 'post-carousel', { ...POSTS, ...VERTICAL } ] ],
	'product-vertical': [
		[ 'product-carousel', { ...PRODUCTS, ...VERTICAL } ],
	],
	'post-thumbnails': [
		[ 'post-carousel', { ...POSTS, ...ONE_COLUMN, showThumbsNav: true } ],
	],
	'post-autoplay': [
		[
			'post-carousel',
			{ ...POSTS, autoplay: true, autoplayDelay: allDevices( 1000 ) },
		],
	],
	'image-autoplay': [
		[
			'image-slider',
			{ autoplay: true, autoplayDelay: allDevices( 1000 ) },
		],
	],
	// One image, and as many as a desktop shows at once.
	'image-autoplay-in-view': [ 1, 3 ].map( ( count ) => [
		'image-slider',
		{
			autoplay: true,
			showPlayPause: true,
			carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: 1 },
		},
		times( count, ( n ) => ( {
			url: `${ IMAGES }/hero-slide-${ n }.svg`,
			alt: `Image ${ n }`,
		} ) ),
	] ),
	'image-play-pause': [
		[
			'image-slider',
			{
				autoplay: true,
				showPlayPause: true,
				autoplayDelay: allDevices( 1000 ),
			},
		],
	],
	// One slider for each entrance of the text, and one whose letters join.
	'image-text-entrance': [
		'rise',
		'lift',
		'focus',
		'gather',
		'side',
		'turn',
		'lift',
	].map( ( textEntrance, index ) => [
		'image-slider',
		{
			carouselPerColumn: allDevices( 1 ),
			carouselEffect: index % 2 ? 'slide' : 'fade',
			showCaption: allDevices( true ),
			enableSlideButtons: true,
			textEntrance,
		},
		times( 3, ( n ) => ( {
			url: `${ IMAGES }/hero-slide-${ n }.svg`,
			alt: `Image ${ n }`,
			caption:
				index === 6
					? 'বৃষ্টির পরে পুরোনো শহরের রাস্তা'
					: `AVA walks through the old town after the rain, picture ${ n }`,
			buttonText: 'See the story',
			buttonLink: `#story-${ n }`,
		} ) ),
	] ),
	// The image of the active slide zooms slowly.
	'image-ken-burns': [
		[
			'image-slider',
			{
				carouselPerColumn: allDevices( 1 ),
				carouselEffect: 'fade',
				kenBurnsEffect: 'in',
			},
		],
	],
	// Saved before the button. filters.php keeps it off on
	// the second page.
	'image-autoplay-released': [ AUTOPLAY_1_2_3 ],
	'image-autoplay-released-off': [ AUTOPLAY_1_2_3 ],
	'image-progress': [
		[
			'image-slider',
			{
				autoplay: true,
				showPlayPause: true,
				showAutoplayProgress: true,
				autoplayDelay: allDevices( 2000 ),
			},
		],
	],
	'image-links-loop': [
		[
			'image-slider',
			{
				enableimageLinks: true,
				enableLightbox: allDevices( false ),
				infiniteLoop: true,
				carouselPerColumn: allDevices( 1 ),
			},
		],
	],
	'image-captions': [
		[
			'image-slider',
			{
				showCaption: allDevices( true ),
				enableLightbox: allDevices( true ),
			},
		],
	],
	'image-caption-hover': [
		[
			'image-slider',
			{
				showCaption: allDevices( true ),
				imageCaptionPosition: 'hover',
				carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: 1 },
			},
			times( 6, ( n ) => ( {
				url: `${ IMAGES }/hero-slide-${ ( n % 4 ) + 1 }.svg`,
				alt: `Image ${ n }`,
				caption: `Caption ${ n }`,
			} ) ),
		],
		// The gradient takes the place of the hover color.
		[
			'image-slider',
			{
				showCaption: allDevices( true ),
				imageCaptionPosition: 'hover',
				imageCaptionGradient: true,
				imageCaptionHoverClassicColor: '#ff0000',
			},
		],
	],
	'image-caption-below': [ captionsBelow( {} ) ],
	'image-caption-below-ratio': [
		captionsBelow( { imageAspectRatio: allDevices( '4/3' ) } ),
	],
	'image-split': [
		withLinks(
			captionsBelow( {
				imageCaptionPosition: 'split',
				imageCaptionSplitWidth: { Desktop: 40, Tablet: 50, Mobile: 50 },
				carouselPerColumn: allDevices( 1 ),
				infiniteLoop: false,
				enableimageLinks: true,
				imageLinkTarget: '_self',
				enableSlideButtons: true,
			} )
		),
		captionsBelow( {
			imageCaptionPosition: 'split',
			imageCaptionSplitImageSide: 'end',
			imageCaptionSplitStack: 'tablet',
			carouselPerColumn: allDevices( 1 ),
			infiniteLoop: false,
		} ),
	],
	// The size of the images is known in three ways. The last one keeps its
	// arrows in the corner.
	'image-caption-below-arrows': [
		captionsBelow( { paginationPositionType: 'inside' } ),
		captionsBelow( {
			imageAspectRatio: allDevices( '4/3' ),
			paginationPositionType: 'inside',
			dynamicBullets: true,
			slidesPerStep: { Desktop: 3, Tablet: 1, Mobile: 1 },
		} ),
		captionsBelow( {
			layoutHeight: allDevices( 120 ),
			carouselPerColumn: allDevices( 1 ),
			navigationArrowPositionType: 'outside',
		} ),
		captionsBelow( {
			imageAspectRatio: allDevices( '4/3' ),
			navigationArrowPosition: 'top-right',
		} ),
	],
	'post-marquee': [
		[ 'post-carousel', { ...POSTS, carouselMode: 'marquee' } ],
	],
	// A stored gap, which these effects do not use.
	...Object.fromEntries(
		[ 'fade', 'flip', 'cube', 'cards', 'creative' ].map( ( effect ) => [
			`image-${ effect }`,
			[
				[
					'image-slider',
					{
						carouselEffect: effect,
						carouselPerColumn: allDevices( 1 ),
						carouselPerColumnGap: allDevices( 20 ),
						enableimageLinks: true,
						enableLightbox: allDevices( false ),
						// Depth puts the hidden slides behind the shown one.
						...( effect === 'creative' && {
							creativeTransitionStyle: 'depth',
						} ),
						infiniteLoop: true,
					},
				],
			],
		] )
	),
	// The next slide waits in the corner. With links, with the lightbox, and
	// with two slides.
	'image-corner': [
		{ enableimageLinks: true, enableLightbox: allDevices( false ) },
		{ enableLightbox: allDevices( true ) },
		{ enableLightbox: allDevices( true ) },
	].map( ( attributes, index ) => [
		'image-slider',
		{
			...attributes,
			carouselEffect: 'creative',
			creativeTransitionStyle: 'corner',
			carouselPerColumn: allDevices( 1 ),
			infiniteLoop: true,
			layoutHeight: allDevices( 300 ),
			speed: allDevices( 200 ),
		},
		SLIDES[ 'image-slider' ].slice( 0, index === 2 ? 2 : undefined ),
	] ),
	// Every hover value differs from its default.
	'image-hover': [
		[
			'image-slider',
			{
				imageLinkHoverEffect: 'both',
				imageLinkHoverOpacity: {
					Desktop: 0.3,
					Tablet: 0.4,
					Mobile: 0.5,
				},
				imageLinkHoverScale: { Desktop: 1.4, Tablet: 1.3, Mobile: 1.2 },
			},
		],
	],
	'logo-hover': [
		[
			'logo-carousel',
			{
				logoLinkHoverEffect: 'both',
				logoLinkHoverOpacity: {
					Desktop: 0.3,
					Tablet: 0.4,
					Mobile: 0.5,
				},
				logoLinkHoverScale: { Desktop: 1.4, Tablet: 1.3, Mobile: 1.2 },
			},
		],
	],
	'image-ratio': [
		[
			'image-slider',
			{
				carouselPerColumn: allDevices( 3 ),
				carouselPerColumnGap: allDevices( 20 ),
				imageAspectRatio: { Desktop: '16/9', Tablet: '', Mobile: '' },
			},
		],
		[
			'image-slider',
			{
				layoutHeight: { Desktop: 300, Tablet: 300, Mobile: 300 },
				imageFit: { Desktop: 'cover', Tablet: '', Mobile: '' },
				imagePosition: {
					Desktop: 'top center',
					Tablet: '',
					Mobile: '',
				},
			},
		],
	],
	'image-row': [
		'<!-- wp:group {"layout":{"type":"flex","flexWrap":"nowrap"}} --><div class="wp-block-group">',
		[ 'image-slider' ],
		`${ PARAGRAPH }</div><!-- /wp:group -->`,
	],
	// A narrow column of the page, in a wide window.
	'image-presets-narrow': [
		'<!-- wp:html --><style>.e2e-narrow { width: 320px; }</style><!-- /wp:html -->',
		'<!-- wp:group {"className":"e2e-narrow"} --><div class="wp-block-group e2e-narrow">',
		...NARROW_PRESETS.map( ( name ) => preset( name, titledSlides ) ),
		'</div><!-- /wp:group -->',
	],
	// On a wide page, and in a narrow column of a Stack.
	'image-hero-layouts': [
		preset( 'hero', titledSlides ),
		'<!-- wp:html --><style>.e2e-narrow { width: 320px; }</style><!-- /wp:html -->',
		'<!-- wp:group {"className":"e2e-narrow","layout":{"type":"flex","orientation":"vertical"}} --><div class="wp-block-group e2e-narrow">',
		preset( 'hero', titledSlides ),
		preset( 'hero-notch', titledSlides ),
		'</div><!-- /wp:group -->',
		// Only the first slide has a caption.
		preset(
			'hero',
			titledSlides.map( ( slide, index ) =>
				index ? { ...slide, caption: '' } : slide
			)
		),
		preset( 'hero-notch', titledSlides ),
	],
	// With a loop, without one, and in a narrow column.
	'image-hero-slices': [
		preset( 'hero-slices', titledSlides ),
		preset( 'hero-slices', titledSlides, { infiniteLoop: false } ),
		'<!-- wp:html --><style>.e2e-narrow { width: 320px; }</style><!-- /wp:html -->',
		'<!-- wp:group {"className":"e2e-narrow"} --><div class="wp-block-group e2e-narrow">',
		preset( 'hero-slices', titledSlides ),
		'</div><!-- /wp:group -->',
	],
	// As wide as the window, without a loop, with three pictures, in a narrow column.
	'image-lineup': [
		'<!-- wp:group {"align":"full"} --><div class="wp-block-group alignfull">',
		preset( 'coverflow-lineup', titledSlides ),
		preset( 'coverflow-lineup', titledSlides, { infiniteLoop: false } ),
		preset( 'coverflow-lineup', times( 3, titledSlide ) ),
		'</div><!-- /wp:group -->',
		'<!-- wp:html --><style>.e2e-narrow { width: 320px; }</style><!-- /wp:html -->',
		'<!-- wp:group {"className":"e2e-narrow"} --><div class="wp-block-group e2e-narrow">',
		preset( 'coverflow-lineup', titledSlides ),
		'</div><!-- /wp:group -->',
		// Three and four pictures that are not repeated for the loop.
		preset( 'coverflow-lineup', times( 3, titledSlide ), {
			fillLoop: false,
		} ),
		preset( 'coverflow-lineup', times( 4, titledSlide ), {
			fillLoop: false,
		} ),
	],
	// As wide as the window, with a loop in the settings and three pictures, with
	// one, in a narrow column.
	'image-mosaic': [
		'<!-- wp:group {"align":"full"} --><div class="wp-block-group alignfull">',
		preset( 'gallery-grid-mosaic', times( 9, titledSlide ) ),
		preset( 'gallery-grid-mosaic', times( 3, titledSlide ), {
			infiniteLoop: true,
		} ),
		preset( 'gallery-grid-mosaic', times( 1, titledSlide ) ),
		'</div><!-- /wp:group -->',
		'<!-- wp:html --><style>.e2e-narrow { width: 320px; }</style><!-- /wp:html -->',
		'<!-- wp:group {"className":"e2e-narrow"} --><div class="wp-block-group e2e-narrow">',
		preset( 'gallery-grid-mosaic', times( 9, titledSlide ) ),
		'</div><!-- /wp:group -->',
		// With the title on the picture, and the last one alone in its column.
		preset( 'gallery-grid-mosaic', times( 3, titledSlide ), {
			imageCaptionPosition: '',
		} ),
	],
	// As wide as the window, in both layouts and without a loop, in a narrow
	// column, with three pictures that are repeated, with two and with one.
	'image-taper': [
		'<!-- wp:group {"align":"full"} --><div class="wp-block-group alignfull">',
		preset( 'unfold-taper', titledSlides ),
		preset( 'unfold-steps', titledSlides ),
		preset( 'unfold-taper', titledSlides, { infiniteLoop: false } ),
		'</div><!-- /wp:group -->',
		'<!-- wp:html --><style>.e2e-narrow { width: 320px; }</style><!-- /wp:html -->',
		'<!-- wp:group {"className":"e2e-narrow"} --><div class="wp-block-group e2e-narrow">',
		preset( 'unfold-steps', titledSlides ),
		'</div><!-- /wp:group -->',
		preset( 'unfold-taper', times( 3, titledSlide ) ),
		preset( 'unfold-taper', times( 2, titledSlide ) ),
		preset( 'unfold-steps', times( 1, titledSlide ) ),
	],
	// A ring with three pictures, with ten and with thirty.
	'image-ring': [
		'<!-- wp:group {"align":"full"} --><div class="wp-block-group alignfull">',
		...[ 3, 10, 30 ].map( ( count ) =>
			preset( 'orbit', times( count, titledSlide ), {
				autoplay: false,
				showPlayPause: false,
			} )
		),
		// Only the buttons of the slides can be reached with the keyboard.
		preset(
			'orbit',
			times( 10, ( ...args ) => ( {
				...titledSlide( ...args ),
				buttonText: 'More',
				buttonLink: '/ready/',
			} ) ),
			{
				autoplayDelay: allDevices( 60000 ),
				enableSlideButtons: true,
				showNavigation: allDevices( false ),
			}
		),
		preset( 'orbit', times( 10, titledSlide ), {
			autoplay: false,
			showPlayPause: false,
			navigationArrowWidth: allDevices( '100' ),
			navigationArrowHeight: allDevices( '100' ),
		} ),
		'</div><!-- /wp:group -->',
	],
	// Every preset and the kinds of controls it can have, for forced colors.
	'image-forced-colors': [
		...[ 'standard', ...PRESETS ].map( ( name ) =>
			// Two pages of the Gallery Grid, so it has arrows.
			preset( name, times( 10, titledSlide ) )
		),
		...[ 'bullets', 'fraction', 'progressbar' ].map( ( paginationType ) => [
			'image-slider',
			{
				paginationType,
				autoplay: true,
				showPlayPause: true,
				showAutoplayProgress: true,
				autoplayDelay: allDevices( 60000 ),
			},
			titledSlides,
		] ),
		[
			'image-slider',
			{
				navigationArrowPositionType: 'outside',
				navigationArrowPosition: 'bottom-center',
				paginationPositionType: 'outside',
			},
			titledSlides,
		],
	],
	// Presets whose pictures or arrows get another size or place from Swiper, as
	// wide as the window and with a text below.
	...Object.fromEntries(
		START_PRESETS.map( ( name ) => [
			`image-start-${ name }`,
			[
				'<!-- wp:group {"align":"full"} --><div class="wp-block-group alignfull">',
				preset( name, titledSlides ),
				`${ PARAGRAPH }</div><!-- /wp:group -->`,
			],
		] )
	),
	// Two rows of four: one page, and one with two pictures more.
	'image-grid-one-page': [
		preset( 'gallery-grid', times( 8, titledSlide ) ),
		preset( 'gallery-grid', times( 10, titledSlide ) ),
	],
	// A line of credits, as a media library gives it.
	'image-long-captions': [ 'next-up', 'gallery-grid' ].map( ( name ) =>
		preset(
			name,
			titledSlides.map( ( slide ) => ( {
				...slide,
				caption: `Photo: ${ slide.caption } by A. Photographer. CC0, via the public library of the city and its archive.`,
			} ) )
		)
	),
	// One text that is higher than the picture, and one word without a break.
	'image-odd-content': [ 'hero', 'unfold', 'framed', 'arches' ].map(
		( name ) =>
			preset(
				name,
				titledSlides.map( ( slide, index ) => ( {
					...slide,
					...[
						{},
						{
							caption:
								'First ' + 'a long line of text '.repeat( 18 ),
						},
						{ caption: 'Uninterrupted'.repeat( 4 ) },
					][ index ],
				} ) )
			)
	),
	// The second text is much longer than the others.
	'image-thumbnails-long-caption': [
		preset(
			'thumbnails',
			titledSlides.map( ( slide, index ) => ( {
				...slide,
				caption:
					index === 1
						? 'A long line of text. '.repeat( 12 )
						: 'Short',
			} ) )
		),
	],
	// The grid of a theme, with the slider inside a cell.
	'image-grid': [
		'<!-- wp:html --><style>.e2e-grid { display: grid; grid-template-columns: repeat(2, 1fr); }</style><!-- /wp:html -->',
		'<!-- wp:group {"className":"e2e-grid"} --><div class="wp-block-group e2e-grid"><!-- wp:group --><div class="wp-block-group">',
		[ 'image-slider' ],
		`</div><!-- /wp:group -->${ PARAGRAPH }</div><!-- /wp:group -->`,
	],
	// A part of the next slide shows on the phone and on the desktop.
	'image-peek': [
		[
			'image-slider',
			{
				infiniteLoop: true,
				carouselPerColumn: {
					Desktop: '2.5',
					Tablet: '2',
					Mobile: '1.2',
				},
			},
		],
	],
	// Slides as wide as their images: a row that loops, one that is too short
	// for it, and one with Free Drag.
	'image-auto-width-long-caption': [
		[
			'image-slider',
			{ ...NATURAL_WIDTH, showCaption: allDevices( true ) },
			[ 'product-1', 'product-2', 'product-3' ]
				.map( naturalSlide )
				.map( ( slide ) => ( {
					...slide,
					caption: 'A caption with many words in it. '.repeat( 40 ),
				} ) ),
		],
	],
	'image-auto-width': [
		[
			'image-slider',
			NATURAL_WIDTH,
			[ 'hero-slide-1', 'product-1', 'logo-1' ]
				.concat( [ 'hero-slide-2', 'product-2', 'logo-2' ] )
				.map( naturalSlide ),
		],
		[
			'image-slider',
			NATURAL_WIDTH,
			[ 'hero-slide-1', 'hero-slide-2', 'hero-slide-3' ].map(
				naturalSlide
			),
		],
		[
			'image-slider',
			{ ...NATURAL_WIDTH, freeMode: true },
			[ 'hero-slide-1', 'product-1', 'logo-1' ]
				.concat( [ 'hero-slide-2', 'product-2', 'logo-2' ] )
				.map( naturalSlide ),
		],
		// One slide as wide as the slider, and a narrow one at the end.
		[
			'image-slider',
			NATURAL_WIDTH,
			[ 'product-1', 'product-2', 'hero-slide-1' ]
				.concat( [ 'logo-1', 'hero-slide-2', 'product-3' ] )
				.map( naturalSlide ),
		],
	],
	// The active slide in the middle, with a part of both neighbours.
	'image-centered': [
		[
			'image-slider',
			{
				infiniteLoop: true,
				centeredSlides: true,
				carouselPerColumn: {
					Desktop: '1.4',
					Tablet: '1.4',
					Mobile: '1.2',
				},
			},
		],
	],
	// Pages of two. Seven slides do not fill the last one, so it rewinds.
	'image-step': [
		[
			'image-slider',
			{ ...FULL_PAGE_STEP, infiniteLoop: true },
			times( 7, ( n ) => ( {
				...SLIDES[ 'image-slider' ][ ( n - 1 ) % 6 ],
				alt: `Image ${ n }`,
				caption: `Caption ${ n }`,
			} ) ),
		],
	],
	// Two rows of three, two of two on a tablet, and one row on a phone.
	'image-rows': [
		[
			'image-slider',
			{
				carouselRows: { Desktop: 2, Tablet: 2, Mobile: 1 },
				carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: 1 },
				carouselPerColumnGap: allDevices( 20 ),
				layoutHeight: allDevices( 200 ),
				infiniteLoop: true,
			},
			times( 12, ( n ) => ( {
				...SLIDES[ 'image-slider' ][ ( n - 1 ) % 6 ],
				alt: `Image ${ n }`,
				caption: `Caption ${ n }`,
			} ) ),
		],
	],
	'image-marquee': [
		[
			'image-slider',
			{
				carouselMode: 'marquee',
				marqueeSpeed: allDevices( 2000 ),
				showPlayPause: true,
				carouselPerColumn: allDevices( 4 ),
			},
			times( 12, ( n ) => ( {
				...SLIDES[ 'image-slider' ][ ( n - 1 ) % 6 ],
				alt: `Image ${ n }`,
			} ) ),
		],
	],
	// Fewer images than columns: they are repeated.
	'image-marquee-short': [
		[
			'image-slider',
			{
				carouselMode: 'marquee',
				marqueeSpeed: allDevices( 1500 ),
				carouselPerColumn: allDevices( 4 ),
				enableimageLinks: true,
				enableLightbox: allDevices( true ),
			},
			SLIDES[ 'image-slider' ].slice( 0, 3 ),
		],
	],
	// Slides as wide as their images: a row that is repeated, and one image.
	'image-marquee-auto-width': [
		[
			'image-slider',
			{
				...NATURAL_WIDTH,
				infiniteLoop: false,
				carouselMode: 'marquee',
				marqueeSpeed: allDevices( 1500 ),
			},
			[ 'hero-slide-1', 'product-1', 'logo-1' ]
				.concat( [ 'hero-slide-2', 'product-2', 'logo-2' ] )
				.map( naturalSlide ),
		],
		[
			'image-slider',
			{
				...NATURAL_WIDTH,
				layoutHeight: allDevices( 100 ),
				carouselMode: 'marquee',
				marqueeSpeed: allDevices( 1500 ),
			},
			[ 'product-1' ].map( naturalSlide ),
		],
	],
	'image-vertical': [ [ 'image-slider', VERTICAL ] ],
	'image-vertical-not-mobile': [
		[
			'image-slider',
			{
				...VERTICAL,
				carouselVerticalDevices: {
					Desktop: true,
					Tablet: true,
					Mobile: false,
				},
			},
		],
	],
	// The page is long enough to scroll past the slider.
	'image-vertical-scroll': [
		PARAGRAPH.replace( '<p>', '<p style="height:300px">' ),
		[
			'image-slider',
			{ ...VERTICAL, infiniteLoop: false, mousewheelControl: true },
		],
		PARAGRAPH.replace( '<p>', '<p style="height:1200px">' ),
	],
	// From the last slide back to the first, without a loop.
	'image-rewind': [
		[ 'image-slider', { infiniteLoop: false, rewind: true } ],
	],
	// The second slide plays a video file.
	'image-video-file': [
		[
			'image-slider',
			{ showThumbnails: allDevices( true ) },
			SLIDES[ 'image-slider' ]
				.slice( 0, 3 )
				.map( ( slide, index ) =>
					index === 1
						? { ...slide, videoSource: 'file', videoFileUrl: CLIP }
						: slide
				),
		],
	],
	// Each slide plays a video file, and the slider moves on its own. The
	// paragraph below lets the page scroll past it.
	'image-video-autoplay': [
		[
			'image-slider',
			{
				carouselPerColumn: allDevices( 1 ),
				autoplay: true,
				showPlayPause: true,
				pauseOnHover: false,
				autoplayDelay: allDevices( 1000 ),
			},
			SLIDES[ 'image-slider' ].slice( 0, 3 ).map( ( slide, index ) => ( {
				...slide,
				videoSource: 'file',
				videoFileUrl: `${ CLIP }?${ index + 1 }`,
			} ) ),
		],
		PARAGRAPH.replace( '<p>', '<p style="height:1200px">' ),
	],
	// Two video files in view, then an image that opens the lightbox.
	'image-video-files': [
		[
			'image-slider',
			{
				carouselPerColumn: allDevices( 2 ),
				infiniteLoop: false,
				keyboardNavigation: true,
				showCaption: allDevices( true ),
				enableLightbox: allDevices( true ),
			},
			SLIDES[ 'image-slider' ].slice( 0, 4 ).map( ( slide, index ) => ( {
				...slide,
				...( index < 2 && {
					videoSource: 'file',
					videoFileUrl: `${ CLIP }?${ index + 1 }`,
				} ),
			} ) ),
		],
	],
	// Another image on tablets and phones, on phones only, and none.
	'image-device-images': [
		[
			'image-slider',
			{
				carouselPerColumn: allDevices( 1 ),
				infiniteLoop: false,
				autoplay: false,
				enableLightbox: allDevices( true ),
			},
			SLIDES[ 'image-slider' ].slice( 0, 3 ).map( ( slide, index ) => ( {
				...slide,
				...( index === 0 && {
					tabletImageUrl: `${ slide.url }?tablet`,
				} ),
				...( index < 2 && { mobileImageUrl: `${ slide.url }?phone` } ),
			} ) ),
		],
	],
	// Two looping videos, an image that opens the lightbox, and a video that a
	// click starts.
	'image-video-background': [
		[
			'image-slider',
			{
				carouselPerColumn: allDevices( 1 ),
				infiniteLoop: false,
				autoplay: false,
				enableLightbox: allDevices( true ),
			},
			LOOPS,
		],
	],
	// A video that a click starts and a looping one, with captions.
	'image-video-captions': [
		[
			'image-slider',
			{ carouselPerColumn: allDevices( 1 ), infiniteLoop: false },
			SLIDES[ 'image-slider' ].slice( 0, 2 ).map( ( slide, index ) => ( {
				...slide,
				videoSource: 'file',
				videoFileUrl: CLIP,
				videoCaptionsUrl: CLIP.replace( '.webm', '.vtt' ),
				videoCaptionsLang: 'en',
				videoCaptionsLabel: 'English',
				...( index === 1 && { videoPlayback: 'background' } ),
			} ) ),
		],
	],
	// The slides of image-video-background, whose loops do not play on phones.
	'image-video-background-devices': [
		[
			'image-slider',
			{
				carouselPerColumn: allDevices( 1 ),
				infiniteLoop: false,
				autoplay: false,
				enableBackgroundVideo: { ...allDevices( true ), Mobile: false },
			},
			LOOPS,
		],
	],
	// Each slide has a button, the second one also a video a click starts.
	'image-slide-button': [
		[
			'image-slider',
			{
				carouselPerColumn: allDevices( 1 ),
				infiniteLoop: false,
				enableSlideButtons: true,
				enableLightbox: allDevices( true ),
				showCaption: { Desktop: true, Tablet: false, Mobile: false },
			},
			BUTTONS.map( ( slide, index ) => ( {
				...slide,
				...( index === 1 && {
					videoSource: 'file',
					videoFileUrl: `${ CLIP }?1`,
				} ),
			} ) ),
		],
	],
	// The text covers the middle of the picture.
	'image-ring-buttons': [
		preset( 'orbit', [ ...BUTTONS, ...BUTTONS ], {
			enableSlideButtons: true,
		} ),
	],
	'image-next-up-lightbox': [
		preset(
			'next-up',
			BUTTONS.map( ( slide ) => ( { ...slide, caption: 'A headline' } ) ),
			{
				enableSlideButtons: true,
				enableLightbox: allDevices( true ),
			}
		),
	],
	'image-hero-lightbox': [
		[
			'image-slider',
			{
				presetStyle: 'hero',
				carouselPerColumn: allDevices( 1 ),
				carouselEffect: 'fade',
				layoutHeight: allDevices( 300 ),
				imageCaptionGradient: true,
				imageCaptionFontSize: allDevices( '60' ),
				imageCaptionLineHeight: allDevices( '62' ),
				enableSlideButtons: true,
				enableLightbox: allDevices( true ),
				showCaption: allDevices( true ),
			},
			BUTTONS.map( ( slide ) => ( {
				...slide,
				caption: 'A headline of many words that needs four lines',
			} ) ),
		],
	],
	'image-slide-button-styled': [
		[
			'image-slider',
			{
				carouselPerColumn: allDevices( 1 ),
				enableSlideButtons: true,
				imageButtonFontSize: {
					Desktop: '22',
					Tablet: '18',
					Mobile: '',
				},
				imageButtonFontWeight: '700',
				imageButtonColor: '#ffffff',
				imageButtonBgColor: '#0a4b78',
				imageButtonColorHover: '#000000',
				imageButtonBgColorHover: '#ffd700',
				imageButtonPaddingDesktopCssStyle: '20px 48px 20px 48px',
				imageButtonPaddingMobileCssStyle: '0px 0px 0px 0px',
				imageButtonBorderRadiusDesktopCssStyle:
					'999px 999px 999px 999px',
				imageButtonBorderRadiusMobileCssStyle: '0px 0px 0px 0px',
				// The smallest padding still leaves a button of 24px.
				imageButtonLineHeight: {
					Desktop: '',
					Tablet: '',
					Mobile: '10',
				},
			},
			BUTTONS,
		],
	],
	'image-slide-button-effects': [
		'fade',
		'cube',
		'flip',
		'cards',
		'creative',
	].map( ( carouselEffect ) => [
		'image-slider',
		{
			carouselEffect,
			creativeTransitionStyle: 'depth',
			carouselPerColumn: allDevices( 1 ),
			enableSlideButtons: true,
			infiniteLoop: true,
		},
		BUTTONS,
	] ),
	// The slides stand behind their row, also the active one.
	'image-coverflow-links': [
		[
			'image-slider',
			{
				carouselEffect: 'coverflow',
				carouselPerColumn: allDevices( 3 ),
				enableSlideButtons: true,
				enableimageLinks: true,
				imageLinkTarget: '_self',
				imageCaptionPosition: 'below',
				infiniteLoop: false,
			},
			BUTTONS,
		],
	],
	'image-slide-button-no-controls': [
		[
			'image-slider',
			{
				enableSlideButtons: true,
				infiniteLoop: true,
				carouselPerColumn: allDevices( 1 ),
				showNavigation: allDevices( false ),
				showPagination: allDevices( false ),
			},
			BUTTONS,
		],
	],
	'image-slide-button-marquee': [
		[
			'image-slider',
			{
				enableSlideButtons: true,
				carouselMode: 'marquee',
				carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: 1 },
			},
			BUTTONS,
		],
	],
	// A link, a video a click starts and a looping one. Not on tablets.
	'image-overlay': [
		[
			'image-slider',
			{
				...ONE_COLUMN,
				infiniteLoop: false,
				enableimageLinks: true,
				imageLinkTarget: '_self',
				enableSlideButtons: true,
				showImageOverlay: {
					Desktop: true,
					Tablet: false,
					Mobile: true,
				},
				imageOverlayColor: '#ff000080',
			},
			[ BUTTONS[ 0 ], LOOPS[ 3 ], LOOPS[ 0 ] ].map( ( slide ) => ( {
				...slide,
				link: '/ready/?image=1',
			} ) ),
		],
	],
	'image-thumbnails': [
		[ 'image-slider', { showThumbnails: allDevices( true ) } ],
	],
	// Beside the slider, and below it on a phone.
	'image-thumbnails-side': [
		[
			'image-slider',
			{
				showThumbnails: allDevices( true ),
				thumbnailPosition: allDevices( 'left' ),
				thumbnailsPerView: { Desktop: 4, Tablet: 4, Mobile: 3 },
				carouselPerColumn: allDevices( 1 ),
			},
		],
	],
	'image-thumbnails-random': [
		[
			'image-slider',
			{ showThumbnails: allDevices( true ), enableRandomOrder: true },
		],
	],
	// Shuffled in the browser on each view.
	'image-random': [
		[
			'image-slider',
			{
				enableRandomOrder: true,
				enableLazyLoad: true,
				enableLightbox: allDevices( true ),
			},
		],
	],
	// Links to single slides, on a slider below the first screen.
	'image-hash': [
		'<!-- wp:html --><div style="height: 1500px"></div><!-- /wp:html -->',
		[
			'image-slider',
			{ enableHashNavigation: true },
			SLIDES[ 'image-slider' ].slice( 0, 4 ).map( ( slide, index ) => ( {
				...slide,
				...[
					{ slideHash: 'first' },
					{ slideHash: 'second' },
					{ slideHash: 'third' },
				][ index ],
			} ) ),
		],
	],
	// Too few slides for a loop: at every width, and on the desktop only.
	'image-few-slides': [
		[
			'image-slider',
			{
				infiniteLoop: true,
				carouselPerColumn: { Desktop: 2, Tablet: 2, Mobile: '1.2' },
			},
			SLIDES[ 'image-slider' ].slice( 0, 2 ),
		],
	],
	// One to four images in three columns, two as wide as their files, and two of
	// three places one above the other, also on a desktop only.
	'image-few-centered': [
		...[ 1, 2, 3, 4 ].map( ( count ) =>
			fewCentered( {}, SLIDES[ 'image-slider' ].slice( 0, count ) )
		),
		fewCentered(
			{
				carouselAutoWidth: allDevices( true ),
				layoutHeight: allDevices( 120 ),
			},
			[ 'product-1', 'product-2' ].map( naturalSlide )
		),
		fewCentered(
			{ ...VERTICAL, carouselPerColumn: allDevices( 3 ) },
			SLIDES[ 'image-slider' ].slice( 0, 2 )
		),
		fewCentered(
			{
				...VERTICAL,
				carouselVerticalDevices: {
					Desktop: true,
					Tablet: false,
					Mobile: false,
				},
				carouselPerColumn: allDevices( 3 ),
				carouselPerColumnGap: allDevices( 40 ),
			},
			SLIDES[ 'image-slider' ].slice( 0, 2 )
		),
	],
	'image-unfold': [ doors( 20 ), doors( 5 ), doors( 2 ), doors( 1 ) ],
	'image-unfold-autoplay': [
		doors( 3, { autoplay: true, autoplayDelay: allDevices( 600 ) } ),
	],
	// More and wider gaps than a narrow column has room for.
	'image-unfold-narrow': [
		doors( 8, {
			unfoldDoors: allDevices( 8 ),
			carouselPerColumnGap: allDevices( 20 ),
		} ),
	],
	// Each preset in a flex row of a theme with a text beside it, and in a Stack.
	'image-presets-in-flex': PRESETS.flatMap( ( name ) => [
		`<!-- wp:html --><div class="e2e-place" data-name="${ name } in a row" style="display: flex; gap: 20px;"><!-- /wp:html -->`,
		preset( name, titledSlides ),
		'<!-- wp:html --><span>Text</span></div><!-- /wp:html -->',
		`<!-- wp:html --><div class="e2e-place" data-name="${ name } in a Stack"><!-- /wp:html -->`,
		'<!-- wp:group {"layout":{"type":"flex","orientation":"vertical"}} --><div class="wp-block-group">',
		preset( name, titledSlides ),
		'</div><!-- /wp:group --><!-- wp:html --></div><!-- /wp:html -->',
	] ),
	// In a group with a background color, where themes style buttons the most.
	'image-in-colored-group': [
		'<!-- wp:group {"style":{"color":{"background":"#ffffff","text":"#28303d"}}} --><div class="wp-block-group has-text-color has-background" style="color:#28303d;background-color:#ffffff">',
		[ 'image-slider', { paginationType: 'names' }, titledSlides ],
		[
			'image-slider',
			{
				paginationType: 'names',
				paginationFractionColor: '#aa0000',
				paginationFractionColorHover: '#0000cc',
			},
			titledSlides,
		],
		preset( 'hero', titledSlides ),
		preset( 'panorama', titledSlides ),
		[ 'image-slider', { autoplay: true, showPlayPause: true } ],
		'</div><!-- /wp:group -->',
	],
	// The parent does not say how wide the slider is, and a row of a theme with a
	// text beside it.
	'image-unfold-in-group': [ {}, { presetStyle: 'framed' } ].flatMap(
		( settings ) => {
			const slider = doors( 5, {
				...settings,
				...( settings.presetStyle && { carouselMode: 'carousel' } ),
			} );
			return [
				...[ 'left', 'center', 'right', 'stretch' ].flatMap(
					( justifyContent ) => [
						`<!-- wp:group {"className":"e2e-place","layout":{"type":"flex","orientation":"vertical","justifyContent":"${ justifyContent }"}} --><div class="wp-block-group e2e-place">`,
						slider,
						'</div><!-- /wp:group -->',
					]
				),
				'<!-- wp:html --><div class="e2e-place" style="display: flex; flex-direction: column; align-items: center;"><!-- /wp:html -->',
				slider,
				'<!-- wp:html --></div><div class="e2e-place" style="display: flex;"><!-- /wp:html -->',
				slider,
				'<!-- wp:html --><span>Text</span></div><!-- /wp:html -->',
			];
		}
	),
	// Controls that rules of a theme for buttons and links can change.
	'image-theme-states': [
		'<!-- wp:group {"style":{"color":{"background":"#ffffff","text":"#28303d"}}} --><div class="wp-block-group has-text-color has-background" style="color:#28303d;background-color:#ffffff">',
		...[
			{},
			{
				paginationFractionColor: '#aa0000',
				paginationFractionColorHover: '#0000cc',
			},
		].map( ( colors ) => [
			'image-slider',
			{
				paginationType: 'names',
				showCaption: allDevices( true ),
				...colors,
			},
			titledSlides,
		] ),
		[ 'image-slider', { autoplay: true, showPlayPause: true } ],
		preset( 'orbit', titledSlides ),
		preset( 'orbit', titledSlides, {
			navigationArrowBoxShadowCssValue: '0 4px 12px 0 #cc0000',
		} ),
		preset( 'framed', titledSlides ),
		preset( 'next-up', titledSlides, {
			navigationArrowPositionType: 'outside',
		} ),
		preset( 'hero', BUTTONS ),
		'</div><!-- /wp:group -->',
	],
	'image-loop-or-rewind': [
		[
			'image-slider',
			{
				infiniteLoop: true,
				carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: 1 },
			},
			SLIDES[ 'image-slider' ].slice( 0, 3 ),
		],
	],
	// Nothing but the links in the slides takes the keyboard focus.
	...Object.fromEntries(
		[ 1, 3 ].flatMap( ( count ) =>
			[ true, false ].map( ( infiniteLoop ) => [
				`image-no-controls-${ count }-${
					infiniteLoop ? 'loop' : 'end'
				}`,
				[
					[
						'image-slider',
						{
							enableimageLinks: true,
							enableLightbox: allDevices( false ),
							showNavigation: allDevices( false ),
							showPagination: allDevices( false ),
							infiniteLoop,
							carouselPerColumn: allDevices( count ),
							autoplay: true,
							showPlayPause: false,
							autoplayDelay: allDevices( 1000 ),
						},
					],
				],
			] )
		)
	),
	// The slider is an item in a flex row of a theme and shows all its images.
	...Object.fromEntries(
		[ 1, 3 ].map( ( count ) => [
			`image-flex-${ count }`,
			[
				'<!-- wp:html --><style>.e2e-flex { display: flex; gap: 20px; }</style><!-- /wp:html -->',
				'<!-- wp:group {"className":"e2e-flex"} --><div class="wp-block-group e2e-flex">',
				[
					'image-slider',
					{ carouselPerColumn: allDevices( count ) },
					times( count, ( n ) => ( {
						url: `${ IMAGES }/hero-slide-${ n }.svg`,
						alt: `Wide image ${ n }`,
					} ) ),
				],
				`${ PARAGRAPH }</div><!-- /wp:group -->`,
			],
		] )
	),
	// Opened from right to left.
	'image-corner-arrows': [
		{},
		{
			navigationArrowsIconSwitcher: true,
			navigationArrowsIconLeft: 'angle-left',
			navigationArrowsIconRight: 'angle-right',
		},
		VERTICAL,
	].map( ( attributes ) => [
		'image-slider',
		{
			...attributes,
			navigationArrowPositionType: 'outside',
			navigationArrowPosition: 'top-right',
		},
	] ),
	'image-arrows-not-mobile': [
		[
			'image-slider',
			{
				navigationArrowPositionType: 'outside',
				navigationArrowPosition: 'center',
				showNavigation: { Desktop: true, Tablet: true, Mobile: false },
			},
		],
	],
	// The same file as filtered-image-slider-1-2-3-icon-arrows, not filtered.
	'image-icon-arrows':
		'../../../../src/blocks/image-slider/test/fixtures/content/1.2.3-icon-arrows.html',
	'image-lightbox': [ IMAGE_LIGHTBOX ],
	// filters.php keeps the previous lightbox on this page.
	'image-lightbox-legacy': [ IMAGE_LIGHTBOX ],
	'image-flexi-lightbox': [
		IMAGE_LIGHTBOX,
		[
			'flexi-content',
			{ enableSlideLightbox: allDevices( true ) },
			times( 4, ( n ) => ( {
				blocks: [
					{
						type: 'image',
						url: `${ IMAGES }/logo-${ n }.svg`,
						alt: `Flexi image ${ n }`,
					},
				],
			} ) ),
		],
	],
	'flexi-lightbox': [ FLEXI_LIGHTBOX ],
	// filters.php keeps the previous lightbox on this page too.
	'flexi-lightbox-legacy': [ FLEXI_LIGHTBOX ],
	// seed.php gives one of the products two more images.
	'product-lightbox': [
		[ 'product-carousel', { ...PRODUCTS, imageLightbox: true } ],
	],
	// filters.php keeps the previous lightbox on this page too.
	'product-lightbox-legacy': [
		[ 'product-carousel', { ...PRODUCTS, imageLightbox: true } ],
	],
	'image-lightbox-columns': [ imageColumns( false ) ],
	'image-lightbox-columns-loop': [ imageColumns( true ) ],
	// The thumbnails and the zoom differ between the devices, and the caption
	// does not follow the slides, which show theirs on the desktop only.
	'image-lightbox-options': [
		[
			'image-slider',
			{
				enableLightbox: allDevices( true ),
				showCaption: { Desktop: true, Tablet: false, Mobile: false },
				lightboxCaption: {
					Desktop: 'hide',
					Tablet: '',
					Mobile: 'show',
				},
				lightboxCounter: { Desktop: false, Tablet: true, Mobile: true },
				lightboxThumbnails: {
					Desktop: true,
					Tablet: true,
					Mobile: false,
				},
				lightboxZoom: { Desktop: false, Tablet: true, Mobile: true },
			},
		],
	],
	// The desktop has the slideshow and no fullscreen, the others the default.
	'image-lightbox-buttons': [
		[
			'image-slider',
			{
				enableLightbox: allDevices( true ),
				lightboxFullscreen: {
					Desktop: false,
					Tablet: true,
					Mobile: true,
				},
				lightboxSlideshow: {
					Desktop: true,
					Tablet: false,
					Mobile: false,
				},
			},
		],
	],
	// Three images and a YouTube video, saved in the editor by version 1.2.5.
	'image-lightbox-video': 'image-lightbox-video.html',
	'image-lightbox-devices': [
		[
			'image-slider',
			{
				enableLightbox: { Desktop: true, Tablet: false, Mobile: false },
				enableimageLinks: true,
				imageLinkTarget: '_self',
			},
		],
	],
	// Saved in the editor by version 1.2.1, the last one with a single lightbox
	// switch for all devices. Only the image addresses were changed.
	'image-lightbox-old': 'image-lightbox-old.html',
	'before-after': [ COMPARISON ],
	'before-after-two': [ COMPARISON, COMPARISON ],
	// The second one is full width, with the class of the alignment, and has a
	// large view. The third goes up and down, the last two are upright.
	'before-after-preset-slider-classic': [
		comparison( CLASSIC ),
		comparison( {
			...CLASSIC,
			globalClass: 'alignfull',
			showExpandButton: true,
		} ),
		comparison( {
			...CLASSIC,
			orientation: {
				Desktop: 'vertical',
				Tablet: 'vertical',
				Mobile: 'vertical',
			},
		} ),
		...[ '3/4', '9/16' ].map( ( ratio ) =>
			comparison( {
				...CLASSIC,
				aspectRatio: { Desktop: ratio, Tablet: ratio, Mobile: ratio },
			} )
		),
		SPACER,
	],
	'before-after-preset-slider-editorial': [
		comparison( EDITORIAL, {
			captionHtml: 'The arch at noon, as the camera recorded it.',
			beforeCredit: 'Photograph: Ada',
			afterCredit: 'Edit: Grace',
		} ),
		...[ 'wipe', 'diagonal' ].map( ( compareType ) =>
			comparison( {
				...EDITORIAL,
				compareType,
				orientation: {
					Desktop: 'vertical',
					Tablet: 'vertical',
					Mobile: 'vertical',
				},
				swapSides: true,
				frameBorder: 'solid',
				frameBorderDesktop: {
					top: '4',
					right: '0',
					bottom: '40',
					left: '0',
				},
				frameBorderDesktopCssStyle: '4px 0 40px 0',
				watermarkType: 'text',
				watermarkText: 'Studio',
			} )
		),
		comparison( { ...EDITORIAL, contentLayout: 'hero' }, HERO ),
		SPACER,
	],
	'before-after-preset-fade-track': [
		comparison( TRACK ),
		comparison( {
			...TRACK,
			globalClass: 'alignfull',
			showExpandButton: true,
			beforeLabel: 'The old kitchen with its first tiles, in 2019',
			afterLabel: 'The new kitchen with an oak worktop, in 2024',
		} ),
		SPACER,
	],
	'before-after-preset-fade-switch': [
		comparison( SWITCH ),
		comparison(
			{
				...SWITCH,
				showExpandButton: true,
				...NARROW,
				beforeLabel: 'The kitchen before the work',
				afterLabel: 'The kitchen with an oak worktop',
			},
			{ captionHtml: 'A kitchen in two weeks.' }
		),
		comparison( { ...SWITCH, ...NARROW, switchMode: 'hold' } ),
		comparison( {
			...SWITCH,
			showLabels: true,
			frameBorder: 'solid',
			frameBorderDesktop: {
				top: '4',
				right: '0',
				bottom: '40',
				left: '0',
			},
			frameBorderDesktopCssStyle: '4px 0 40px 0',
			watermarkType: 'text',
			watermarkText: 'Studio',
		} ),
		...smallPlaces( SWITCH ),
		SPACER,
	],
	'before-after-preset-spotlight': [
		comparison( SPOTLIGHT ),
		comparison(
			{ ...SPOTLIGHT, showExpandButton: true },
			{ captionHtml: 'The arch before and after the work.' }
		),
		comparison( {
			...SPOTLIGHT,
			frameMaxWidth: { Desktop: 420, Tablet: 420, Mobile: 300 },
			frameBorder: 'solid',
			frameBorderDesktop: {
				top: '4',
				right: '30',
				bottom: '40',
				left: '0',
			},
			frameBorderDesktopCssStyle: '4px 30px 40px 0',
			watermarkType: 'text',
			watermarkText: 'Studio',
		} ),
		...smallPlaces( SPOTLIGHT ),
		SPACER,
	],
	'before-after-preset-side-by-side': [
		comparison(
			SIDE_BY_SIDE,
			{ captionHtml: 'The arch before and after the work.' }
		),
		comparison(
			{
				...SIDE_BY_SIDE,
				beforeLabel:
					'Before the work on the arch and its columns had begun',
				swapSides: true,
				frameBorder: 'solid',
				frameBorderDesktop: {
					top: '4',
					right: '30',
					bottom: '40',
					left: '0',
				},
				frameBorderDesktopCssStyle: '4px 30px 40px 0',
				watermarkType: 'text',
				watermarkText: 'Studio',
			}
		),
		SPACER,
	],
	// The last one has only a title, and its case is less than 760 px wide.
	'before-after-preset-case-split': [
		PLACES,
		'<!-- wp:group {"className":"e2e-wide"} --><div class="wp-block-group e2e-wide">',
		comparison( SPLIT, CASE ),
		comparison( { ...SPLIT, splitReverse: true }, CASE ),
		'</div><!-- /wp:group -->',
		'<!-- wp:group {"className":"e2e-column"} --><div class="wp-block-group e2e-column">',
		comparison( SPLIT, CASE ),
		comparison( SPLIT, { title: CASE.title } ),
		'</div><!-- /wp:group -->',
	],
	// The second one has the text in the other corner, a watermark and the button
	// for the large view.
	// The third one leans and has more to say.
	'before-after-preset-case-hero': [
		PLACES,
		'<!-- wp:group {"className":"e2e-wide"} --><div class="wp-block-group e2e-wide">',
		comparison( PRESET_HERO, { ...CASE, ...PITCH } ),
		comparison(
			{
				...PRESET_HERO,
				heroContentPosition: 'bottom-end',
				showExpandButton: true,
				watermarkType: 'text',
				watermarkText: 'Studio',
				watermarkPosition: 'bottom-start',
			},
			{ ...CASE, ...PITCH }
		),
		comparison(
			{ ...PRESET_HERO, compareType: 'diagonal' },
			{
				...CASE,
				...PITCH,
				title: 'A new kitchen in three weeks and nobody had to move out',
				buttonText:
					'Book a first visit with us and tell us everything about the kitchen you have now',
			}
		),
		'</div><!-- /wp:group -->',
		SPACER,
	],
	'before-after-preset-collection-carousel': [
		...[ 4, 2, 3, 7, 1 ].map( ( count ) =>
			comparisons(
				COLLECTION,
				...Array.from( { length: count }, ( _, index ) => ( {
					title: `Kitchen ${ index + 1 }`,
					textHtml: 'New fronts and a <a href="/ready/">plan</a>.',
				} ) )
			)
		),
		comparisons( { ...COLLECTION, contentLayout: 'hero' }, HERO, HERO, HERO ),
		SPACER,
	],
	// Seven cases of three categories, one of them with a long name and a single
	// case, wide and in a mirrored place. Then three, two and one, without a
	// category.
	'before-after-preset-collection-gallery': [
		PLACES,
		'<!-- wp:group {"className":"e2e-wide"} --><div class="wp-block-group e2e-wide">',
		comparisons( GALLERY, ...GALLERY_CASES ),
		'</div><!-- /wp:group -->',
		'<!-- wp:html --><div class="e2e-wide" dir="rtl"><!-- /wp:html -->',
		comparisons( GALLERY, ...GALLERY_CASES.slice( 0, 4 ) ),
		'<!-- wp:html --></div><!-- /wp:html -->',
		...[ 3, 2, 1 ].map( ( count ) =>
			comparisons(
				GALLERY,
				...GALLERY_CASES.slice( 0, count ).map( ( { title } ) => ( {
					title,
				} ) )
			)
		),
		// The pictures have their own ratio.
		comparisons(
			{ ...GALLERY, aspectRatio: allDevices( '' ) },
			...GALLERY_CASES.slice( 0, 3 )
		),
		SPACER,
	],
	// Three cards with texts of different lengths, wide and at the normal width.
	// Then cards that each miss a part, and a single one.
	'before-after-preset-collection-cards': [
		PLACES,
		'<!-- wp:group {"className":"e2e-wide"} --><div class="wp-block-group e2e-wide">',
		comparisons( CARDS, CASE, { ...CASE, ...PITCH }, HERO ),
		'</div><!-- /wp:group -->',
		comparisons( CARDS, CASE, { ...CASE, ...PITCH }, HERO ),
		comparisons(
			CARDS,
			{ ...CASE, details: [] },
			{ ...CASE, buttonText: '' },
			{ ...CASE, eyebrow: '', title: '', textHtml: '' },
			{ captionHtml: 'A <a href="/ready/">caption</a>.' }
		),
		comparison( CARDS, CASE ),
		SPACER,
	],
	'before-after-swapped': [ comparison( { swapSides: true } ) ],
	// One in a closed Details block, one in a Group that the test shows.
	'before-after-hidden': [
		'<!-- wp:html --><style>.e2e-hidden { display: none; }</style><!-- /wp:html -->',
		'<!-- wp:details --><details class="wp-block-details"><summary>Open</summary>',
		COMPARISON,
		'</details><!-- /wp:details -->',
		'<!-- wp:group {"className":"e2e-hidden"} --><div class="wp-block-group e2e-hidden">',
		COMPARISON,
		'</div><!-- /wp:group -->',
	],
	// Under a bar that sticks to the top of the window, as low as the bar of a
	// theme can be.
	'before-after-sticky': [
		'<!-- wp:html --><style>.e2e-sticky { z-index: 1 !important; }</style><!-- /wp:html -->',
		'<!-- wp:group {"className":"e2e-sticky","style":{"position":{"type":"sticky","top":"0px"},"color":{"background":"#ffffff"}}} --><div class="wp-block-group e2e-sticky has-background" style="background-color:#ffffff">',
		...times(
			3,
			() => '<!-- wp:paragraph --><p>Sticky bar</p><!-- /wp:paragraph -->'
		),
		'</div><!-- /wp:group -->',
		COMPARISON,
		'<!-- wp:html --><div style="height: 1500px"></div><!-- /wp:html -->',
	],
	// One follows the mouse, one moves only to a click.
	'before-after-move': [
		comparison( { moveOn: 'hover', hoverReturn: true } ),
		comparison( { moveOn: 'click' } ),
		'<!-- wp:html --><div style="height: 1500px"></div><!-- /wp:html -->',
	],
	'before-after-start': [
		comparison( {
			startPosition: { Desktop: '30', Tablet: '', Mobile: '70' },
		} ),
	],
	// Up/down on every device: one to drag, one that is only clicked.
	'before-after-vertical': [
		'<!-- wp:html --><div style="height: 600px"></div><!-- /wp:html -->',
		...[ 'drag', 'click' ].map( ( moveOn ) =>
			comparison( {
				orientation: { Desktop: 'vertical', Tablet: '', Mobile: '' },
				moveOn,
			} )
		),
		'<!-- wp:html --><div style="height: 1500px"></div><!-- /wp:html -->',
	],
	// The labels of the Before/After block: typed, on hover, off, and in columns
	// that are narrow.
	'before-after-labels': [
		'<!-- wp:html --><style>.e2e-narrow { width: 300px; } .e2e-tiny { width: 140px; } .e2e-large { --gslider-ba-handle-size: 120px; } @media (max-width: 767px) { .e2e-large { --gslider-ba-handle-size: 72px; } }</style><!-- /wp:html -->',
		comparison( { beforeLabel: '2019', afterLabel: '2024' } ),
		comparison( { labelVisibility: 'hover', labelPosition: 'center' } ),
		comparison( { showLabels: false, beforeLabel: '2019' } ),
		'<!-- wp:group {"className":"e2e-narrow"} --><div class="wp-block-group e2e-narrow">',
		comparison( { beforeLabel: 'Before the renovation' } ),
		comparison( {
			beforeLabel: 'قبل التجديد الكامل للمطبخ!',
			afterLabel: 'בסוף?',
		} ),
		'</div><!-- /wp:group -->',
		'<!-- wp:group {"className":"e2e-tiny"} --><div class="wp-block-group e2e-tiny">',
		COMPARISON,
		'</div><!-- /wp:group -->',
		// Large handles at the height of the labels. The size is the property that
		// the setting writes.
		'<!-- wp:group {"className":"e2e-large"} --><div class="wp-block-group e2e-large">',
		...[
			{},
			{ handleShape: 'pill' },
			{ handleShape: 'arrows' },
			{ orientation: { Desktop: 'vertical' } },
		].map( ( attributes ) =>
			comparison( {
				labelPosition: 'center',
				beforeLabel: 'The kitchen before the work of the summer',
				...attributes,
			} )
		),
		'</div><!-- /wp:group -->',
	],
	// Each handle, in the order of HANDLES in the spec. The first has no line:
	// only the photo and the ring.
	'before-after-handles': [
		comparison( { handleShape: 'none', showDivider: false } ),
		COMPARISON,
		...[ 'pill', 'bar', 'arrows' ].map( ( handleShape ) =>
			comparison( { handleShape } )
		),
	],
	// seed.php puts pictures of the media library into them.
	'before-after-ratio': [
		comparison( {
			aspectRatio: { Desktop: '16/9', Tablet: '', Mobile: '1/1' },
		} ),
		...[ {}, { imageFit: 'contain' }, { imageSize: 'medium' } ].map(
			( settings ) =>
				comparison( {
					aspectRatio: { Desktop: '9/16', Tablet: '', Mobile: '' },
					...settings,
				} )
		),
		// In a Row, which asks for a width: one with a ratio, and a carousel.
		...[
			comparison( {
				aspectRatio: { Desktop: '16/9', Tablet: '', Mobile: '' },
			} ),
			comparisons( { collectionLayout: 'carousel' }, {}, {}, {} ),
		].flatMap( ( block ) => [
			'<!-- wp:group {"layout":{"type":"flex","flexWrap":"nowrap"}} --><div class="wp-block-group">',
			block,
			'</div><!-- /wp:group -->',
		] ),
	],
	'before-after-frame': [
		comparison( {
			frameMaxWidth: { Desktop: '600', Tablet: '', Mobile: '' },
			frameBorderRadiusDesktop: {
				top: '24',
				right: '24',
				bottom: '24',
				left: '24',
			},
			frameBorderRadiusDesktopCssStyle: '24px 24px 24px 24px',
			frameBorder: 'solid',
			frameBorderDesktop: {
				top: '10',
				right: '10',
				bottom: '10',
				left: '10',
			},
			frameBorderDesktopCssStyle: '10px 10px 10px 10px',
		} ),
	],
	// As it is stored. The block generator would clean the caption itself, and
	// here PHP has to.
	'before-after-caption': [
		`<!-- wp:gslider-blocks/before-after ${ JSON.stringify( {
			items: [
				{
					...COMPARISON[ 2 ][ 0 ],
					captionHtml:
						'Our <a href="/ready/">kitchen</a><script>window.e2eCaption = 1;</script><img src="/none.png" onerror="window.e2eCaption = 1">',
					beforeCredit: 'Ada & Co',
					afterCredit: '<b>Grace</b>',
				},
			],
		} ).replaceAll( '<', '\\u003c' ) } /-->`,
	],
	// The second is in a box that cuts off what is too much, as sections of some
	// themes do. The third is in one that can scroll, but only by 12px.
	'before-after-scroll': [
		SPACER,
		comparison( { moveWithScroll: true } ),
		SPACER,
		'<!-- wp:html --><div style="overflow:hidden"><!-- /wp:html -->',
		comparison( { moveWithScroll: true } ),
		'<!-- wp:html --></div><!-- /wp:html -->',
		SPACER,
		'<!-- wp:html --><div style="overflow-x:hidden;position:relative"><div style="position:absolute;top:100%;width:1px;height:12px"></div><!-- /wp:html -->',
		comparison( { moveWithScroll: true } ),
		'<!-- wp:html --></div><!-- /wp:html -->',
		SPACER,
		comparison( { moveWithScroll: true, compareType: 'fade' } ),
		SPACER,
	],
	// The first two travel by themselves, the second without a pause button. The
	// others have a label in each corner that the pause button can take.
	'before-after-sweep': [
		comparison( SWEEP ),
		comparison( { ...SWEEP, showPauseButton: false } ),
		...[ false, true ].flatMap( ( swapSides ) =>
			[ 'horizontal', 'vertical' ].flatMap( ( direction ) =>
				[ 'start', 'center', 'end' ].map( ( labelPosition ) =>
					comparison( {
						autoSweep: true,
						swapSides,
						labelPosition,
						orientation: {
							Desktop: direction,
							Tablet: '',
							Mobile: '',
						},
						beforeLabel: 'Before the long renovation',
						afterLabel: 'After the long renovation',
					} )
				)
			)
		),
		comparison( {
			...SWEEP,
			compareType: 'fade',
			beforeLabel: 'Before the long renovation',
		} ),
	],
	// Three images of one color each, which the test hands out itself.
	'before-after-three': [
		threeImages( {} ),
		threeImages( { swapSides: true } ),
		threeImages( { orientation: { Desktop: 'vertical' } } ),
		threeImages( {
			orientation: { Desktop: 'vertical' },
			swapSides: true,
		} ),
		// The frame is 3:2, and its images are half as wide.
		threeImages(
			{ imageFit: 'contain', aspectRatio: { Desktop: '3/2' } },
			{
				beforeUrl: '/e2e-color/ff0000.svg?narrow',
				middleUrl: '/e2e-color/00ff00.svg?narrow',
				afterUrl: '/e2e-color/0000ff.svg?narrow',
			}
		),
		threeImages( { showDivider: false, handleShape: 'none' } ),
		threeImages( {}, { middleUrl: '' } ),
		threeImages( { watermarkType: 'text', watermarkText: 'Studio' } ),
		// Room below, so that a swipe can scroll the page.
		'<!-- wp:html --><div style="height: 1500px"></div><!-- /wp:html -->',
	],
	// Comparisons that open large: a wipe, a fade, an up/down one, a switch, one that
	// travels by itself, a wipe in a right-to-left element, and the other
	// types. Text above and below, so that the page can scroll.
	'before-after-expand': [
		'<!-- wp:html --><p style="height:900px">Above</p><!-- /wp:html -->',
		comparison( { showExpandButton: true } ),
		comparison( { showExpandButton: true, compareType: 'fade' } ),
		comparison( {
			showExpandButton: true,
			orientation: { Desktop: 'vertical', Tablet: '', Mobile: '' },
		} ),
		comparison( { showExpandButton: true, compareType: 'switch' } ),
		comparison( {
			...SWEEP,
			showExpandButton: true,
			labelPosition: 'start',
		} ),
		'<!-- wp:html --><div dir="rtl"><!-- /wp:html -->',
		comparison( { showExpandButton: true } ),
		'<!-- wp:html --></div><!-- /wp:html -->',
		comparison( { showExpandButton: true, compareType: 'diagonal' } ),
		threeImages( { showExpandButton: true }, PICTURES ),
		comparison( { showExpandButton: true, compareType: 'spotlight' } ),
		comparison( { showExpandButton: true, compareType: 'filter' } ),
		comparison( { showExpandButton: true, compareType: 'curve' } ),
		comparison( { showExpandButton: true, compareType: 'sideBySide' } ),
		'<!-- wp:html --><p style="height:900px">Below</p><!-- /wp:html -->',
	],
	// Several cases with the large view: under each other with pictures of another
	// shape and a long title, in a grid with categories that is a row on a phone,
	// mirrored, in a carousel, and two pictures side by side.
	'before-after-expand-cases': [
		'<!-- wp:html --><p style="height:900px">Above</p><!-- /wp:html -->',
		comparisons(
			{ showExpandButton: true },
			{ title: 'Kitchen', eyebrow: 'Home' },
			{ ...SQUARE, title: HERO.title.repeat( 3 ) },
			{}
		),
		comparisons(
			{
				collectionLayout: 'grid',
				showExpandButton: true,
				showCategoryFilter: true,
				gridPhoneRow: true,
			},
			{ title: 'Beach', categories: [ 'Coast' ] },
			{ title: 'Square', categories: [ 'Town' ] },
			{ title: 'Pier', categories: [ 'Coast' ] },
			{ title: 'Hill', categories: [ 'Green' ] }
		),
		'<!-- wp:html --><div dir="rtl"><!-- /wp:html -->',
		comparisons(
			{ showExpandButton: true, collectionLayout: 'grid' },
			{ title: 'Hall' },
			{ title: 'Attic' }
		),
		'<!-- wp:html --></div><!-- /wp:html -->',
		comparisons(
			{ showExpandButton: true, collectionLayout: 'carousel' },
			{ title: 'Garden' },
			{}
		),
		comparisons(
			{ showExpandButton: true, compareType: 'sideBySide' },
			{ title: 'Roof' },
			{ title: 'Cellar' }
		),
		'<!-- wp:html --><p style="height:900px">Below</p><!-- /wp:html -->',
	],
	// The content of a case under its comparison, both in one card, and a card of
	// each other type.
	'before-after-case': [
		comparison( { showExpandButton: true }, CASE ),
		comparison( CASE_CARD, CASE ),
		...[ 'fade', 'switch', 'diagonal', 'curve' ].map( ( compareType ) =>
			comparison( { ...CASE_CARD, compareType }, CASE )
		),
		threeImages( CASE_CARD, { ...PICTURES, ...CASE } ),
		...[ 'sideBySide', 'spotlight', 'filter' ].map( ( compareType ) =>
			comparison( { ...CASE_CARD, compareType }, CASE )
		),
	],
	// A card in the look of a site. The font is no web font, so nothing loads.
	'before-after-case-styled': [
		comparison(
			{
				...CASE_CARD,
				caseCardBackgroundColor: '#fdf1e7',
				caseCardPaddingDesktopCssStyle: '40px 30px 20px 10px',
				caseCardPaddingMobileCssStyle: '12px 12px 12px 12px',
				caseTitleColor: '#7a1f5c',
				caseTitleFontFamily: 'Georgia, serif',
				caseTitleFontSize: { Desktop: 40, Tablet: '', Mobile: 28 },
				caseTextColor: '#5a3d1e',
				caseDetailsColor: '#0b5a50',
				caseDetailsFontSize: { Desktop: 18, Tablet: '', Mobile: '' },
				caseButtonColor: '#ffffff',
				caseButtonBackgroundColor: '#7a1f5c',
				caseButtonColorHover: '#111111',
				caseButtonBackgroundColorHover: '#ffd166',
				caseButtonPaddingDesktopCssStyle: '14px 28px 14px 28px',
			},
			CASE
		),
	],
	// Several cases in one block. The second and third block have cases that are not
	// alike; the others have two of each type and movement.
	'before-after-cases': [
		comparisons( {}, { title: 'Kitchen' }, {}, {} ),
		...[ { contentLayout: 'card' }, { contentLayout: 'split' } ].map(
			( layout ) =>
				comparisons(
					{
						...layout,
						...SWEEP,
						showExpandButton: true,
						labelPosition: 'start',
						watermarkType: 'text',
						watermarkText: 'Studio',
						watermarkPosition: 'top-end',
						casesGap: { Desktop: 60, Tablet: '', Mobile: 10 },
					},
					{ ...CASE, beforeCredit: 'Ann', captionHtml: 'In May' },
					{}
				)
		),
		...[
			{ compareType: 'fade' },
			{ compareType: 'switch' },
			{ compareType: 'spotlight' },
			{ hintOnView: true },
			{ moveWithScroll: true },
			{ moveOn: 'hover' },
		].map( ( attributes ) => comparisons( attributes, {}, {} ) ),
		comparisons(
			{ compareType: 'three' },
			{ middleUrl: PICTURES.middleUrl },
			{ middleUrl: PICTURES.middleUrl }
		),
		SPACER,
		// Over the picture, and a case between them that has no content.
		comparisons(
			{
				contentLayout: 'hero',
				heroContentPosition: 'top-start',
				showExpandButton: true,
				watermarkType: 'text',
				watermarkText: 'Studio',
				watermarkPosition: 'bottom-end',
			},
			HERO,
			{},
			HERO
		),
	],
	// Several cases in a carousel, by their texts and by what the divider does.
	// Not one of SLIDERS in sliders.spec.js: that swipes across the picture.
	'before-after-carousel': [
		comparisons(
			{
				collectionLayout: 'carousel',
				keyboardNavigation: true,
				...CASE_CARD,
			},
			...[ 'Kitchen', 'Bathroom', 'Hall', 'Garden' ].map( ( title ) => ( {
				...CASE,
				title,
				textHtml: 'Two visits and a <a href="/ready/?plan=1">plan</a>.',
			} ) )
		),
		comparisons( { collectionLayout: 'carousel', ...SWEEP }, {}, {}, {} ),
		comparisons(
			{
				collectionLayout: 'carousel',
				orientation: {
					Desktop: 'vertical',
					Tablet: 'vertical',
					Mobile: 'vertical',
				},
				paginationType: 'scrollbar',
				showPagination: { Desktop: false, Tablet: true, Mobile: true },
			},
			{ title: 'Up and down' },
			{ title: 'The next one' }
		),
		...[ 'split', 'hero' ].map( ( contentLayout ) =>
			comparisons(
				{ collectionLayout: 'carousel', contentLayout },
				HERO,
				{},
				HERO
			)
		),
	],
	// The thumbnails of a carousel: eight on a phone are more than fit. Then from
	// right to left, and across the width over a count, with a case of its own shape.
	'before-after-thumbs': [
		comparisons(
			{ collectionLayout: 'carousel', showThumbsNav: true },
			...Array.from( { length: 8 }, ( _, index ) => ( {
				title: `Room ${ index + 1 }`,
			} ) )
		),
		'<!-- wp:html --><div dir="rtl"><!-- /wp:html -->',
		comparisons(
			{ collectionLayout: 'carousel', showThumbsNav: true },
			{},
			{},
			{},
			{}
		),
		'<!-- wp:html --></div><!-- /wp:html -->',
		comparisons(
			{
				collectionLayout: 'carousel',
				contentLayout: 'split',
				showThumbsNav: true,
				thumbStripSize: 'fill',
				showCaseCount: true,
				navigationArrowPosition: 'bottom-right',
			},
			HERO,
			{},
			HERO
		),
	],
	// The count of a carousel: up to five cases it has the dots beside it, with
	// more it takes their place. In one row with the arrows and beside them.
	'before-after-count': [
		comparisons(
			{
				collectionLayout: 'carousel',
				showCaseCount: true,
				navigationArrowPosition: 'bottom-right',
			},
			...Array( 4 ).fill( {} )
		),
		comparisons(
			{
				collectionLayout: 'carousel',
				showCaseCount: true,
				infiniteLoop: true,
			},
			...Array( 7 ).fill( {} )
		),
		// Arrows in a corner, where the layout stretches what is in the block.
		...[ 'split', 'hero' ].map( ( contentLayout ) =>
			comparisons(
				{
					collectionLayout: 'carousel',
					contentLayout,
					navigationArrowPosition: 'bottom-right',
				},
				HERO,
				HERO
			)
		),
	],
	// Seven cases in a grid: one with a square picture, and one without content.
	// Then cells of 200 px and less, and the content beside and over the picture.
	'before-after-grid': [
		comparisons(
			{ collectionLayout: 'grid', ...CASE_CARD },
			{ ...CASE, title: 'Kitchen' },
			{ ...HERO, ...SQUARE },
			{},
			...[ 'Hall', 'Garden', 'Attic', 'Bathroom' ].map( ( title ) => ( {
				...CASE,
				title,
			} ) )
		),
		comparisons(
			{
				collectionLayout: 'grid',
				gridColumns: { Desktop: 6, Tablet: 4, Mobile: 2 },
				casesGap: { Desktop: 8, Tablet: '', Mobile: '' },
				showExpandButton: true,
			},
			...Array( 6 ).fill( {} )
		),
		...[ 'split', 'hero' ].map( ( contentLayout ) =>
			comparisons(
				{ collectionLayout: 'grid', contentLayout },
				HERO,
				{ ...CASE, ...SQUARE },
				HERO,
				// A picture without a text.
				...( contentLayout === 'hero' ? [ {} ] : [] )
			)
		),
		// Presets with buttons on the picture, in cells too small for them.
		...[ SWITCH, SPOTLIGHT ].map( ( values ) =>
			comparisons(
				{
					...values,
					collectionLayout: 'grid',
					gridColumns: { Desktop: 4, Tablet: '', Mobile: '' },
				},
				...Array( 4 ).fill( { captionHtml: 'A house' } )
			)
		),
	],
	// Seven cases of three categories: one has two, and one has none.
	'before-after-filter': [
		comparisons(
			{ collectionLayout: 'grid', showCategoryFilter: true },
			{ title: 'Beach', categories: [ 'Coast' ] },
			{ title: 'Hall', categories: [ 'Old Town' ] },
			{ title: 'Harbor', categories: [ 'coast', 'Old town' ] },
			{ title: 'Pier', categories: [ 'Coast' ] },
			{ title: 'Attic' },
			{ title: 'Garden', categories: [ 'Green &amp; wild' ] },
			{ title: 'Square', categories: [ 'Old Town' ] }
		),
	],
	// A grid that is one row on a phone: with a button in each case, then with
	// categories, then with more cases than it has dots for.
	'before-after-grid-row': [
		comparisons(
			{ collectionLayout: 'grid', gridPhoneRow: true },
			...[ 'Hall', 'Garden', 'Attic' ].map( ( title ) => ( {
				...CASE,
				title,
			} ) )
		),
		comparisons(
			{
				collectionLayout: 'grid',
				gridPhoneRow: true,
				showCategoryFilter: true,
			},
			{ title: 'Beach', categories: [ 'Coast' ] },
			{ title: 'Square', categories: [ 'Town' ] },
			{ title: 'Pier', categories: [ 'Coast' ] }
		),
		comparisons(
			{ collectionLayout: 'grid', gridPhoneRow: true },
			...Array( 9 ).fill( {} )
		),
	],
	// The content of a case beside its comparison: as it is, the content first,
	// in a column of 700 px, and with each other type. Wide, so that all but the
	// third one have room.
	'before-after-split': [
		PLACES,
		'<!-- wp:group {"className":"e2e-wide"} --><div class="wp-block-group e2e-wide">',
		comparison( { contentLayout: 'split' }, CASE ),
		comparison( { contentLayout: 'split', splitReverse: true }, CASE ),
		'</div><!-- /wp:group -->',
		'<!-- wp:group {"className":"e2e-column"} --><div class="wp-block-group e2e-column">',
		comparison( { contentLayout: 'split' }, CASE ),
		'</div><!-- /wp:group -->',
		'<!-- wp:group {"className":"e2e-wide"} --><div class="wp-block-group e2e-wide">',
		...[
			'fade',
			'switch',
			'diagonal',
			'curve',
			'sideBySide',
			'spotlight',
			'filter',
		].map( ( compareType ) =>
			comparison( { ...CASE_SPLIT, compareType }, CASE )
		),
		threeImages( CASE_SPLIT, { ...PICTURES, ...CASE } ),
		'</div><!-- /wp:group -->',
	],
	// The same in places that ask a block how wide it is: a Stack with each
	// justification, a floated group and a row beside a paragraph. Then two
	// Stacks that are higher than the block, which has margins in the second one,
	// and a Row that is wider than 760 px on a desktop, with nothing beside it.
	'before-after-split-places': [
		...[ 'left', 'center', 'right', 'stretch' ].flatMap(
			( justify ) => [
				`<!-- wp:group ${ JSON.stringify( {
					layout: {
						type: 'flex',
						orientation: 'vertical',
						justifyContent: justify,
					},
				} ) } --><div class="wp-block-group">`,
				comparison( { contentLayout: 'split' }, CASE ),
				'</div><!-- /wp:group -->',
			]
		),
		'<!-- wp:html --><div style="float:left"><!-- /wp:html -->',
		comparison( { contentLayout: 'split' }, CASE ),
		'<!-- wp:html --></div><div style="clear:both"></div><!-- /wp:html -->',
		'<!-- wp:group {"layout":{"type":"flex","flexWrap":"nowrap"}} --><div class="wp-block-group"><!-- wp:paragraph --><p>Beside it</p><!-- /wp:paragraph -->',
		comparison( { contentLayout: 'split' }, CASE ),
		'</div><!-- /wp:group -->',
		...[ {}, { globalMarginDesktopCssStyle: '10px 30px' } ].flatMap(
			( attributes ) => [
				'<!-- wp:group {"style":{"dimensions":{"minHeight":"1500px"}},"layout":{"type":"flex","orientation":"vertical","justifyContent":"left"}} --><div class="wp-block-group" style="min-height:1500px">',
				comparison( { ...attributes, contentLayout: 'split' }, CASE ),
				'</div><!-- /wp:group -->',
			]
		),
		'<!-- wp:html --><div style="max-width:none"><!-- /wp:html -->',
		'<!-- wp:group {"layout":{"type":"flex","flexWrap":"nowrap"}} --><div class="wp-block-group">',
		comparison( { contentLayout: 'split' }, CASE ),
		'</div><!-- /wp:group --><!-- wp:html --></div><!-- /wp:html -->',
	],
	// The content of a case over its picture: with a divider that goes left and
	// right, with one that goes up and down, and as a panel in the upper corner.
	// The first two have long texts. Then one in a Stack.
	'before-after-hero': [
		comparison( { contentLayout: 'hero' }, HERO ),
		comparison(
			{
				contentLayout: 'hero',
				orientation: {
					Desktop: 'vertical',
					Tablet: 'vertical',
					Mobile: 'vertical',
				},
			},
			HERO
		),
		comparison(
			{
				contentLayout: 'hero',
				heroContentPosition: 'top-end',
				heroOverlay: 'panel',
			},
			CASE
		),
		'<!-- wp:group {"layout":{"type":"flex","orientation":"vertical","justifyContent":"left"}} --><div class="wp-block-group">',
		comparison( { contentLayout: 'hero' }, CASE ),
		'</div><!-- /wp:group -->',
		// Every other type that has it, each in another corner, with the button
		// that opens it large. The last two go up and down.
		...[
			[ 'diagonal', 'bottom-end' ],
			[ 'curve', 'top-start' ],
			[ 'curve', 'bottom-start', { curveShape: 'arc' } ],
			[ 'filter', 'top-end' ],
			[ 'wipe', 'bottom-start', { swapSides: true }, 'vertical' ],
			[ 'diagonal', 'top-end', {}, 'vertical' ],
		].map(
			( [ compareType, heroContentPosition, more, way = 'horizontal' ] ) =>
				comparison(
					{
						contentLayout: 'hero',
						compareType,
						heroContentPosition,
						showExpandButton: true,
						orientation: { Desktop: way, Tablet: way, Mobile: way },
						...more,
					},
					HERO
				)
		),
		// More than the box can hold: a button of three lines, and a large handle
		// with a narrow box and both buttons on the picture.
		...[
			{ heroOverlay: 'panel' },
			{
				...SWEEP,
				swapSides: true,
				showExpandButton: true,
				handleSize: { Desktop: 120, Tablet: 120, Mobile: 120 },
				heroContentWidth: { Desktop: 20, Tablet: '', Mobile: '' },
			},
		].map( ( attributes ) =>
			comparison(
				{ contentLayout: 'hero', ...attributes },
				{
					...HERO,
					eyebrow: CASE.eyebrow,
					buttonText:
						'Book your free first visit with one of our kitchen planners in your own home this week',
				}
			)
		),
		// The details do not show here, so this one has no content.
		comparison( { contentLayout: 'hero' }, { details: CASE.details } ),
		// The look of a site in place of the white, also below the picture.
		...[ 'horizontal', 'vertical' ].map( ( way ) =>
			comparison(
				{
					contentLayout: 'hero',
					heroOverlayColor: '#fdf1e7',
					orientation: { Desktop: way, Tablet: way, Mobile: way },
					caseContentAlign: {
						Desktop: 'center',
						Tablet: 'center',
						Mobile: 'right',
					},
					caseTitleColor: '#7a1f5c',
					caseTitleFontSize: { Desktop: 26, Tablet: '', Mobile: 22 },
					caseTextColor: '#5a3d1e',
					caseButtonColor: '#111111',
					caseButtonBackgroundColor: '#ffd166',
					caseButtonPaddingDesktopCssStyle: '5px 30px 5px 30px',
				},
				{
					...CASE,
					textHtml: 'Read <a href="/ready/">the plan</a> first.',
				}
			)
		),
		// One line each, larger than the box expects.
		comparison(
			{
				contentLayout: 'hero',
				heroOverlay: 'panel',
				caseTitleFontSize: { Desktop: 30, Tablet: '', Mobile: '' },
				caseTextFontSize: { Desktop: 20, Tablet: '', Mobile: '' },
				caseButtonFontSize: { Desktop: 18, Tablet: '', Mobile: '' },
				caseButtonPaddingDesktopCssStyle: '14px 14px 14px 14px',
			},
			{
				...CASE,
				title: 'New oven',
				textHtml: 'Read <a href="/ready/">the plan</a>.',
			}
		),
	],
	// Two videos under one divider: with every button, a fade, in a right-to-left
	// element, one that goes up and down, the two other types that can have them, and
	// one that starts by itself and loops.
	'before-after-video': [
		videos( {
			...SWEEP,
			showExpandButton: true,
			watermarkType: 'text',
			watermarkText: 'Studio',
			watermarkPosition: 'bottom-start',
		} ),
		videos( { compareType: 'fade', showExpandButton: true } ),
		'<!-- wp:html --><div dir="rtl"><!-- /wp:html -->',
		videos( {} ),
		'<!-- wp:html --></div><!-- /wp:html -->',
		videos( {
			orientation: allDevices( 'vertical' ),
			labelPosition: 'start',
		} ),
		videos( { compareType: 'diagonal' } ),
		videos( { compareType: 'curve' } ),
		// Two cases, each with a button of its own.
		comparisons( {}, { ...VIDEOS, title: 'Kitchen' }, VIDEOS ),
		// Under the content: a box at the bottom, one at the top, and beside a
		// divider that goes up and down.
		...[
			{},
			{ heroContentPosition: 'top-start' },
			{
				orientation: allDevices( 'vertical' ),
				heroContentPosition: 'bottom-end',
			},
			{
				orientation: allDevices( 'vertical' ),
				heroContentPosition: 'top-start',
			},
		].map( ( attributes ) =>
			videos(
				{
					...SWEEP,
					contentLayout: 'hero',
					showExpandButton: true,
					...attributes,
				},
				HERO
			)
		),
		videos( { compareType: 'fade', videoAutoplay: true, videoLoop: true } ),
		// Two cases with a window between them.
		comparisons(
			{
				videoAutoplay: true,
				videoLoop: true,
				casesGap: { Desktop: 1500, Tablet: '', Mobile: '' },
			},
			VIDEOS,
			VIDEOS
		),
		// And two in a carousel, where each divider has its own pause button too.
		comparisons(
			{
				...SWEEP,
				collectionLayout: 'carousel',
				videoAutoplay: true,
				videoLoop: true,
			},
			VIDEOS,
			VIDEOS
		),
	],
	// Saved in the editor: a Flexi Content slider with the keyboard on. Two slides
	// hold a comparison, the third one holds it in a closed Details block.
	'before-after-in-slider': 'before-after-in-slider.html',
	// Three comparisons with Fade, and three that go up and down with an autoplay
	// of two seconds.
	'before-after-in-fade': 'before-after-in-fade.html',
	'before-after-in-vertical': 'before-after-in-vertical.html',
	// Below the screen, so that the hint starts only when the test scrolls there.
	'before-after-hint': [
		'<!-- wp:html --><div style="height: 2500px"></div><!-- /wp:html -->',
		comparison( { hintOnView: true } ),
		'<!-- wp:html --><div style="height: 1500px"></div><!-- /wp:html -->',
	],
	'before-after-fade': [
		comparison( { compareType: 'fade' } ),
		'<!-- wp:html --><div style="height: 1500px"></div><!-- /wp:html -->',
	],
	// Below the screen, as above.
	'before-after-fade-hint': [
		'<!-- wp:html --><div style="height: 2500px"></div><!-- /wp:html -->',
		comparison( { compareType: 'fade', hintOnView: true } ),
	],
	// The second one is a wipe, whose labels do not know of a seam that leans.
	'before-after-diagonal': [
		comparison( {
			compareType: 'diagonal',
			diagonalAngle: { Desktop: 30, Tablet: 30, Mobile: 30 },
		} ),
		comparison(),
	],
	'before-after-curve': [ comparison( { compareType: 'curve' } ) ],
	'before-after-curve-arc': [
		comparison( { compareType: 'curve', curveShape: 'arc' } ),
	],
	'before-after-side-by-side': [
		comparison( {
			compareType: 'sideBySide',
			watermarkType: 'text',
			watermarkText: 'Studio',
			watermarkPosition: 'bottom-start',
			beforeLabel:
				'A label that is long enough for two lines of text or more',
		} ),
		comparison( { compareType: 'sideBySide', sideStack: false } ),
	],
	// The second lens is as large as the picture, or larger on a phone.
	'before-after-spotlight': [
		comparison( { compareType: 'spotlight' } ),
		comparison( {
			compareType: 'spotlight',
			spotlightSize: { Desktop: 600, Tablet: 600, Mobile: 600 },
		} ),
		'<!-- wp:html --><div style="height: 1500px"></div><!-- /wp:html -->',
	],
	// Its before image is stored and not used.
	'before-after-filter-type': [
		comparison( { compareType: 'filter' } ),
		'<!-- wp:html --><div style="height: 1500px"></div><!-- /wp:html -->',
	],
	'before-after-switch': [
		comparison( { compareType: 'switch' } ),
		'<!-- wp:html --><div style="height: 1500px"></div><!-- /wp:html -->',
	],
	'before-after-switch-hold': [
		comparison( { compareType: 'switch', switchMode: 'hold' } ),
		'<!-- wp:html --><div style="height: 1500px"></div><!-- /wp:html -->',
	],
	// The watermark of the Before/After block: a text, an image in the middle of a
	// divider that goes up and down, a text in the corner of a label, an image that
	// is higher than its room, a text in the corner of the one of a fade, and one
	// in the corner of the pause button.
	'before-after-watermark': [
		comparison( {
			watermarkType: 'text',
			watermarkText: 'Studio',
			showLabels: false,
		} ),
		comparison( {
			watermarkType: 'image',
			watermarkImageUrl: `${ IMAGES }/before-after-1-after.svg`,
			watermarkPosition: 'center-center',
			orientation: { Desktop: 'vertical', Tablet: '', Mobile: '' },
		} ),
		comparison( { watermarkType: 'text', watermarkText: 'Studio' } ),
		comparison( {
			watermarkType: 'image',
			watermarkImageUrl: `${ IMAGES }/author-1.svg`,
		} ),
		comparison( {
			compareType: 'fade',
			watermarkType: 'text',
			watermarkText: 'Studio',
			watermarkPosition: 'top-start',
		} ),
		comparison( {
			autoSweep: true,
			watermarkType: 'text',
			watermarkText: 'Studio',
			watermarkPosition: 'top-end',
		} ),
	],
	'two-sliders': [
		[ 'post-carousel', POSTS ],
		[ 'product-carousel', PRODUCTS ],
	],
	...Object.fromEntries(
		[ 'fade', 'cube', 'flip', 'coverflow', 'cards' ].map( ( effect ) => [
			`post-${ effect }`,
			[
				[
					'post-carousel',
					{ ...POSTS, ...ONE_COLUMN, carouselEffect: effect },
				],
			],
		] )
	),
};

const buildBlock = async ( [
	blockSlug,
	attributes = {},
	slides = SLIDES[ blockSlug ],
] ) => {
	const result = await handleGenerateBlock( {
		blockSlug,
		attributes,
		...( slides ? { slides } : {} ),
	} );
	const text = result.content[ 0 ].text;
	if ( result.isError ) {
		throw new Error( `${ blockSlug }: ${ text }` );
	}
	return JSON.parse( text ).markup;
};

/**
 * Builds the content of every page.
 *
 * @return {Promise<Object>} Post content by page slug.
 */
export const buildPages = async () => {
	const pages = {};
	for ( const [ slug, blocks ] of Object.entries( PAGES ) ) {
		if ( typeof blocks === 'string' ) {
			pages[ slug ] = readFileSync(
				new URL( `./content/${ blocks }`, import.meta.url ),
				'utf8'
			);
			continue;
		}
		const markup = [];
		for ( const block of blocks ) {
			markup.push(
				typeof block === 'string' ? block : await buildBlock( block )
			);
		}
		pages[ slug ] = markup.join( '\n\n' );
	}
	return pages;
};
