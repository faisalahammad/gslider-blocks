/* eslint-disable no-console */
import { readFileSync } from 'fs';
import { isDeepStrictEqual } from 'util';
import {
	handleGenerateBlock,
	presetUpdates,
} from '../dist/tools/generate-block.js';
import { handleValidateBlock } from '../dist/tools/validate-block.js';
import {
	attributeDefaults,
	loadBundledBlock,
} from '../dist/core/block-runtime.js';
import { handleGetBlockSchema } from '../dist/tools/get-schema.js';
import { BLOCK_ID_PREFIX, listBlocks } from '../dist/core/registry.js';
import { listTemplates } from '../dist/resources/templates.js';

const slugs = [ 'base', 'testimonial', 'image-slider', 'logo-carousel' ];
const blockIds = [];
let failed = false;

function fail( message ) {
	failed = true;
	throw new Error( message );
}

function slideFor( slug ) {
	if ( slug === 'base' ) {
		return { title: 'Hello', description: 'World' };
	}
	if ( slug === 'testimonial' ) {
		return {
			testimonialText: 'Great',
			authorName: 'Ada',
			reviewDate: 'March 2026',
			rating: 5,
		};
	}
	return { url: 'https://example.com/slide.jpg', alt: 'Slide' };
}

function swiperSettingsIn( markup ) {
	const match = markup.match( /data-swiper-settings="([^"]*)"[\s>]/ );
	if ( ! match ) {
		fail( 'markup has no data-swiper-settings attribute' );
	}
	const decoded = match[ 1 ]
		.replace( /&quot;/g, '"' )
		.replace( /&amp;/g, '&' );
	return JSON.parse( decoded );
}

function effectIn( markup ) {
	return swiperSettingsIn( markup ).effect;
}

async function generate( input ) {
	const result = await handleGenerateBlock( input );
	const text = result.content[ 0 ].text;
	if ( result.isError ) {
		throw new Error( text );
	}
	return JSON.parse( text );
}

async function check( slug, extra, expectedEffect, label ) {
	const result = await generate( {
		blockSlug: slug,
		slides: [ slideFor( slug ) ],
		...extra,
	} );
	if ( ! result.markup.startsWith( `<!-- wp:gslider-blocks/${ slug } ` ) ) {
		fail(
			`${ slug } ${ label }: comment is not wp:gslider-blocks/${ slug }`
		);
	}
	if ( ! result.markup.includes( 'data-swiper-settings' ) ) {
		fail( `${ slug } ${ label }: markup has no data-swiper-settings` );
	}
	const effect = effectIn( result.markup );
	if ( effect !== expectedEffect ) {
		fail(
			`${ slug } ${ label }: effect is ${ effect }, expected ${ expectedEffect }`
		);
	}
	const prefix = BLOCK_ID_PREFIX[ slug ];
	if ( ! new RegExp( `^${ prefix }-[a-f0-9]{8}$` ).test( result.blockId ) ) {
		fail(
			`${ slug } ${ label }: blockId ${ result.blockId } does not use ${ prefix }`
		);
	}
	blockIds.push( result.blockId );
	if (
		! result.validation.isValid ||
		result.validation.issues.length !== 0
	) {
		fail( `${ slug } ${ label }: validation failed` );
	}
	const bundled = loadBundledBlock( slug );
	const defaults = attributeDefaults( bundled.attributes );
	for ( const [ key, value ] of Object.entries( result.attributes ) ) {
		if ( isDeepStrictEqual( value, defaults[ key ] ) ) {
			fail(
				`${ slug } ${ label }: comment keeps default attribute ${ key }`
			);
		}
	}
	const recomputed = bundled.styling( { ...defaults, ...result.attributes } );
	if ( result.attributes.blockStyle !== recomputed ) {
		fail( `${ slug } ${ label }: blockStyle does not match styling()` );
	}
	console.log( `ok ${ slug } ${ label }` );
}

async function rejects( input, needle ) {
	const result = await handleGenerateBlock( input );
	const text = result.content[ 0 ].text;
	if ( ! result.isError || ! text.includes( needle ) ) {
		fail( `expected a rejection containing "${ needle }", got: ${ text }` );
	}
	console.log( `ok reject ${ needle }` );
}

for ( const slug of slugs ) {
	const carouselOnly = slug === 'image-slider' || slug === 'logo-carousel';
	await check( slug, {}, 'slide', 'defaults' );
	await check(
		slug,
		{
			layout: {
				columns: 3,
				autoplay: true,
				effect: 'coverflow',
				loop: false,
				...( carouselOnly ? {} : { mode: 'carousel' } ),
			},
		},
		'coverflow',
		'layout'
	);
}

for ( const slug of [ 'base', 'testimonial' ] ) {
	await check(
		slug,
		{ layout: { mode: 'slider', effect: 'fade' } },
		'fade',
		'fade'
	);
	await check(
		slug,
		{ layout: { mode: 'carousel', effect: 'coverflow' } },
		'coverflow',
		'coverflow'
	);
}

for ( const slug of [ 'image-slider', 'logo-carousel' ] ) {
	const generated = await generate( {
		blockSlug: slug,
		slides: [
			slideFor( slug ),
			{ ...slideFor( slug ), alt: 'Second slide' },
		],
	} );
	const field = slug === 'image-slider' ? 'images' : 'logos';
	const items = generated.attributes[ field ];
	if (
		! Array.isArray( items ) ||
		items.length !== 2 ||
		items.some( ( item ) => ! ( item.id < 0 ) ) ||
		new Set( items.map( ( item ) => item.id ) ).size !== items.length
	) {
		fail(
			`${ slug } generated slides must use unique negative non-attachment ids`
		);
	}
}
console.log( 'ok generated image and logo slides have no attachment ids' );

{
	const videoFileUrl = 'https://example.com/film.mp4';
	const slide = { ...slideFor( 'image-slider' ), videoSource: 'file' };
	const { attributes, markup } = await generate( {
		blockSlug: 'image-slider',
		slides: [ { ...slide, videoFileUrl, videoFileId: 12 } ],
	} );
	const { videoSource, videoFileId } = attributes.images[ 0 ];
	if (
		videoSource !== 'file' ||
		videoFileId !== 12 ||
		! markup.includes( `data-embed-id="${ videoFileUrl }"` )
	) {
		fail( 'image-slider lost the video file of a slide' );
	}
	console.log( 'ok image-slider video file' );
}

for ( const template of listTemplates() ) {
	let field = null;
	if ( template.blockSlug === 'image-slider' ) {
		field = 'images';
	} else if ( template.blockSlug === 'logo-carousel' ) {
		field = 'logos';
	}
	if ( ! field ) {
		continue;
	}
	const items = template.data[ field ];
	if (
		! Array.isArray( items ) ||
		items.some( ( item ) => ! ( item.id < 0 ) ) ||
		new Set( items.map( ( item ) => item.id ) ).size !== items.length
	) {
		fail( `${ template.uri } must not invent media attachment ids` );
	}
}
console.log(
	'ok image and logo templates have unique negative non-attachment ids'
);

if ( new Set( blockIds ).size !== blockIds.length ) {
	fail( 'generated block ids are not unique' );
}

// Testimonial vertical direction: the saved Swiper settings must keep the
// horizontal default free of a direction key, and vertical mode must set
// direction while dropping autoHeight (issue #648 backward compatibility).
const testimonialHorizontal = await generate( {
	blockSlug: 'testimonial',
	slides: [ slideFor( 'testimonial' ) ],
} );
if ( 'direction' in swiperSettingsIn( testimonialHorizontal.markup ) ) {
	fail( 'testimonial default markup must not include a direction key' );
}
const testimonialVertical = await generate( {
	blockSlug: 'testimonial',
	slides: [ slideFor( 'testimonial' ) ],
	attributes: { direction: 'vertical' },
} );
const verticalSettings = swiperSettingsIn( testimonialVertical.markup );
if ( verticalSettings.direction !== 'vertical' ) {
	fail( 'testimonial vertical markup must set direction to vertical' );
}
if ( 'autoHeight' in verticalSettings ) {
	fail( 'testimonial vertical markup must not include autoHeight' );
}
console.log( 'ok testimonial swiper settings direction handling' );

// The generated payload also carries the block comment, whose attribute JSON
// repeats the slide text and the class names, so these checks must run on the
// saved HTML only.
function savedHtml( markup ) {
	const end = markup.indexOf( '-->' );
	return ( end === -1 ? markup : markup.slice( end + 3 ) ).replace(
		/\\"/g,
		'"'
	);
}

// The review date is off by default (issue #117): a slide date renders
// nothing until showReviewDate is on.
if (
	savedHtml( testimonialHorizontal.markup ).includes(
		'gslider-testimonial-review-date'
	)
) {
	fail( 'testimonial saved HTML must omit the review date by default' );
}
const showDate = { showReviewDate: true };
const withDate = await generate( {
	blockSlug: 'testimonial',
	slides: [ slideFor( 'testimonial' ) ],
	attributes: showDate,
} );
if (
	! /class="gslider-testimonial-review-date">March 2026</.test(
		savedHtml( withDate.markup )
	)
) {
	fail( 'testimonial saved HTML must render the slide review date' );
}
const noDate = await generate( {
	blockSlug: 'testimonial',
	slides: [ { ...slideFor( 'testimonial' ), reviewDate: '' } ],
	attributes: showDate,
} );
if (
	savedHtml( noDate.markup ).includes( 'gslider-testimonial-review-date' )
) {
	fail( 'testimonial saved HTML must omit an empty review date' );
}
// The review date is plain text, so markup characters are stored encoded
// and render as text, matching the editor.
const markupDate = await generate( {
	blockSlug: 'testimonial',
	slides: [
		{ ...slideFor( 'testimonial' ), reviewDate: '<em>March</em> & co' },
	],
	attributes: showDate,
} );
if (
	! savedHtml( markupDate.markup ).includes(
		'class="gslider-testimonial-review-date">&lt;em&gt;March&lt;/em&gt; &amp; co<'
	)
) {
	fail( 'testimonial review date must be stored HTML-encoded as plain text' );
}
console.log( 'ok testimonial review date rendering' );

// Testimonial vertical styling must use the dedicated verticalHeight
// defaults and never fall back to the horizontal layoutHeight attributes.
const testimonialBlock = loadBundledBlock( 'testimonial' );
const testimonialDefaults = attributeDefaults( testimonialBlock.attributes );
const verticalStyle = testimonialBlock.styling( {
	...testimonialDefaults,
	direction: 'vertical',
	layoutHeight: { Desktop: '', Tablet: '', Mobile: '' },
	layoutHeightUnits: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
} );
const verticalHeights = [
	...verticalStyle.matchAll(
		/gslider-testimonial-wrapper > \.swiper \{\s*height: ([^;]+);/g
	),
].map( ( match ) => match[ 1 ].trim() );
if ( ! isDeepStrictEqual( verticalHeights, [ '500px', '420px', '350px' ] ) ) {
	fail(
		`testimonial vertical heights ${ JSON.stringify(
			verticalHeights
		) } do not use the dedicated verticalHeight defaults`
	);
}
console.log( 'ok testimonial vertical height independence' );

// Vertical sliders using outside pagination must place the bullets outside
// the slider. Swiper tags the pagination element with swiper-pagination-vertical
// when the direction is vertical, so the outside offset has to be applied on
// the vertical axis. Horizontal sliders must keep the horizontal rule only.
const horizontalPaginationStyle = testimonialBlock.styling( {
	...testimonialDefaults,
	paginationPositionType: 'outside',
} );
if ( horizontalPaginationStyle.includes( 'swiper-pagination-vertical' ) ) {
	fail(
		'testimonial horizontal pagination must not use vertical pagination rules'
	);
}
if (
	! horizontalPaginationStyle.includes(
		'.gslider-testimonial-wrapper.has-pagination { margin-bottom:'
	)
) {
	fail(
		'testimonial horizontal outside pagination must keep the bottom margin'
	);
}
if (
	horizontalPaginationStyle.includes(
		'.gslider-testimonial-wrapper.has-pagination { margin-right:'
	)
) {
	fail(
		'testimonial horizontal outside pagination must not use the right margin'
	);
}

const verticalPaginationStyle = testimonialBlock.styling( {
	...testimonialDefaults,
	direction: 'vertical',
	paginationPositionType: 'outside',
} );
if (
	! verticalPaginationStyle.includes(
		'.swiper-pagination-bullets.swiper-pagination-vertical'
	)
) {
	fail(
		'testimonial vertical outside pagination must target the vertical pagination class'
	);
}
if (
	! verticalPaginationStyle.includes(
		'.gslider-testimonial-wrapper.has-pagination { margin-right:'
	)
) {
	fail(
		'testimonial vertical outside pagination must reserve space on the right'
	);
}
if (
	verticalPaginationStyle.includes(
		'.gslider-testimonial-wrapper.has-pagination { margin-bottom:'
	)
) {
	fail(
		'testimonial vertical outside pagination must not use the bottom margin'
	);
}
// The generic pagination rule can emit a bottom offset. Vertical bullets are
// centered with top: 50%, so every breakpoint must reset bottom or the element
// stretches between both edges.
const verticalBulletBottomResets = [
	...verticalPaginationStyle.matchAll(
		/\.swiper-pagination-vertical\.swiper-pagination-bullets \{ top: 50%; bottom: auto !important;/g
	),
];
if ( verticalBulletBottomResets.length !== 3 ) {
	fail(
		`testimonial vertical outside bullets must reset bottom at all 3 breakpoints, found ${ verticalBulletBottomResets.length }`
	);
}
console.log( 'ok testimonial vertical outside pagination positioning' );

// Fraction pagination stays bottom positioned in vertical mode, so only
// bullets may switch the outside space reservation to the right margin.
const verticalFractionStyle = testimonialBlock.styling( {
	...testimonialDefaults,
	direction: 'vertical',
	paginationType: 'fraction',
	paginationPositionType: 'outside',
} );
if (
	! verticalFractionStyle.includes(
		'.gslider-testimonial-wrapper.has-pagination { margin-bottom:'
	)
) {
	fail(
		'testimonial vertical fraction outside pagination must keep the bottom margin'
	);
}
if (
	verticalFractionStyle.includes(
		'.gslider-testimonial-wrapper.has-pagination { margin-right:'
	)
) {
	fail(
		'testimonial vertical fraction outside pagination must not reserve right margin'
	);
}
console.log( 'ok testimonial vertical fraction outside pagination margin' );

// Testimonial vertical pagination left alignment (issue #776)
const testimonialLeftInsideStyle = testimonialBlock.styling( {
	...testimonialDefaults,
	direction: 'vertical',
	verticalPaginationAlignment: 'left',
	paginationPositionType: 'inside',
} );
if (
	! testimonialLeftInsideStyle.includes(
		'left: 10px !important; right: auto !important;'
	)
) {
	fail( 'testimonial vertical left inside pagination must set left: 10px' );
}

const testimonialRightOutsideStyle = testimonialBlock.styling( {
	...testimonialDefaults,
	direction: 'vertical',
	verticalPaginationAlignment: 'right',
	paginationPositionType: 'outside',
} );
if (
	! testimonialRightOutsideStyle.includes( 'right: -30px !important;' ) ||
	! testimonialRightOutsideStyle.includes(
		'.gslider-testimonial-wrapper.has-pagination { margin-right: 30px;'
	)
) {
	fail(
		'testimonial vertical right outside pagination must set right offset and margin-right'
	);
}
console.log( 'ok testimonial vertical right pagination alignment' );

const testimonialLeftOutsideStyle = testimonialBlock.styling( {
	...testimonialDefaults,
	direction: 'vertical',
	verticalPaginationAlignment: 'left',
	paginationPositionType: 'outside',
} );
if (
	! testimonialLeftOutsideStyle.includes(
		'left: -30px !important; right: auto !important;'
	) ||
	! testimonialLeftOutsideStyle.includes(
		'.gslider-testimonial-wrapper.has-pagination { margin-left: 30px; margin-right: 0;'
	)
) {
	fail(
		'testimonial vertical left outside pagination must set left offset and margin-left'
	);
}
console.log( 'ok testimonial vertical left pagination alignment' );

// Flexi-content vertical pagination left alignment (issue #776)
const flexiBlock = loadBundledBlock( 'flexi-content' );
const flexiDefaults = attributeDefaults( flexiBlock.attributes );
const flexiLeftInsideStyle = flexiBlock.styling( {
	...flexiDefaults,
	direction: 'vertical',
	verticalPaginationAlignment: 'left',
	paginationPositionType: 'inside',
} );
if (
	! flexiLeftInsideStyle.includes(
		'left: 10px !important; right: auto !important;'
	)
) {
	fail( 'flexi vertical left inside pagination must set left: 10px' );
}

const flexiRightOutsideStyle = flexiBlock.styling( {
	...flexiDefaults,
	direction: 'vertical',
	verticalPaginationAlignment: 'right',
	paginationPositionType: 'outside',
} );
if (
	! flexiRightOutsideStyle.includes( 'right: -30px !important;' ) ||
	! flexiRightOutsideStyle.includes(
		'.gslider-flexi-content-wrapper.has-pagination { margin-right: 30px;'
	)
) {
	fail(
		'flexi vertical right outside pagination must set right offset and margin-right'
	);
}
console.log( 'ok flexi-content vertical right pagination alignment' );

const flexiLeftOutsideStyle = flexiBlock.styling( {
	...flexiDefaults,
	direction: 'vertical',
	verticalPaginationAlignment: 'left',
	paginationPositionType: 'outside',
} );
if (
	! flexiLeftOutsideStyle.includes(
		'left: -30px !important; right: auto !important;'
	) ||
	! flexiLeftOutsideStyle.includes(
		'.gslider-flexi-content-wrapper.has-pagination { margin-left: 30px; margin-right: 0;'
	)
) {
	fail(
		'flexi vertical left outside pagination must set left offset and margin-left'
	);
}
console.log( 'ok flexi-content vertical left pagination alignment' );

for ( const slug of slugs ) {
	if ( slug === 'image-slider' ) {
		continue;
	}
	await rejects(
		{
			blockSlug: slug,
			slides: [ slideFor( slug ) ],
			layout: { effect: 'cube' },
		},
		'cube'
	);
}
await rejects(
	{
		blockSlug: 'logo-carousel',
		slides: [ slideFor( 'logo-carousel' ) ],
		layout: { effect: 'fade' },
	},
	'fade'
);
for ( const effect of [ 'fade', 'flip', 'cube', 'cards', 'creative' ] ) {
	await check(
		'image-slider',
		{ layout: { effect, columns: 1 } },
		effect,
		effect
	);
}
await rejects(
	{
		blockSlug: 'logo-carousel',
		slides: [ { url: 'https://example.com/slide.jpg', rating: 4 } ],
	},
	'rating'
);
await rejects(
	{
		blockSlug: 'base',
		slides: [ slideFor( 'base' ) ],
		attributes: { notARealAttribute: true },
	},
	'notARealAttribute'
);

const sample = await generate( {
	blockSlug: 'image-slider',
	slides: [ slideFor( 'image-slider' ) ],
} );
const valid = await handleValidateBlock( { markup: sample.markup } );
const validReport = JSON.parse( valid.content[ 0 ].text );
if (
	valid.isError ||
	! validReport.isValid ||
	validReport.warnings.length !== 0
) {
	fail(
		`generated markup did not validate cleanly: ${ valid.content[ 0 ].text }`
	);
}
console.log( 'ok validate generated markup' );

// Only an image slider that gets its autoplay here gets the play/pause button.
for ( const [ slug, input, expected ] of [
	[ 'image-slider', { layout: { autoplay: true } }, true ],
	[ 'image-slider', { layout: { autoplay: false } }, undefined ],
	[ 'image-slider', {}, undefined ],
	[
		'image-slider',
		{ layout: { autoplay: true }, attributes: { showPlayPause: false } },
		false,
	],
	[ 'logo-carousel', { layout: { autoplay: true } }, undefined ],
] ) {
	const { attributes, markup } = await generate( {
		blockSlug: slug,
		slides: [ slideFor( slug ) ],
		...input,
	} );
	if (
		attributes.showPlayPause !== expected ||
		markup.includes( 'class="gslider-play-pause' ) !== !! expected
	) {
		fail(
			`${ slug }: wrong play/pause button for ${ JSON.stringify(
				input
			) }`
		);
	}
}
console.log( 'ok play/pause button with autoplay' );

const badEffect = await handleValidateBlock( {
	blockSlug: 'image-slider',
	attributes: {
		blockId: 'gslider-image-slider-abcd1234',
		carouselEffect: 'spin',
	},
} );
if ( ! badEffect.content[ 0 ].text.includes( 'spin' ) ) {
	fail(
		`validate did not report an unknown effect: ${ badEffect.content[ 0 ].text }`
	);
}
console.log( 'ok validate unknown effect' );

const badKey = await handleValidateBlock( {
	blockSlug: 'base',
	attributes: { blockId: 'gslider-abcd1234', notARealAttribute: true },
} );
if ( ! badKey.content[ 0 ].text.includes( 'notARealAttribute' ) ) {
	fail(
		`validate did not report the unknown key: ${ badKey.content[ 0 ].text }`
	);
}
console.log( 'ok validate unknown key' );

const badType = await handleValidateBlock( {
	blockSlug: 'base',
	attributes: { blockId: 'gslider-abcd1234', autoplay: 'yes' },
} );
if ( ! badType.content[ 0 ].text.includes( 'autoplay' ) ) {
	fail(
		`validate did not report the wrong type: ${ badType.content[ 0 ].text }`
	);
}
console.log( 'ok validate wrong type' );

await rejects(
	{ blockSlug: 'flexi-content', slides: [ { title: 'One' } ] },
	'title'
);
await rejects(
	{ blockSlug: 'flexi-content-item', slides: [ { title: 'One' } ] },
	'blockSlug'
);
await rejects(
	{
		blockSlug: 'flexi-content',
		slides: [ { blocks: [ { type: 'paragraph', text: 'Hi' } ] } ],
		layout: { effect: 'cube' },
	},
	'cube'
);

const flexi = await generate( {
	blockSlug: 'flexi-content',
	slides: [
		{ blocks: [ { type: 'paragraph', text: 'First slide' } ] },
		{
			blocks: [
				{ type: 'heading', text: 'Second', level: 2 },
				{ type: 'button', text: 'Go', url: 'https://example.com' },
			],
		},
	],
	layout: { mode: 'carousel', effect: 'coverflow', columns: 2 },
} );
if ( ! flexi.markup.includes( '<!-- wp:gslider-blocks/flexi-content ' ) ) {
	fail( 'flexi comment name' );
}
const itemMatches =
	flexi.markup.match( /<!-- wp:gslider-blocks\/flexi-content-item /g ) || [];
if ( itemMatches.length !== 2 ) {
	fail( `flexi expected 2 items, found ${ itemMatches.length }` );
}
if (
	! flexi.markup.includes( 'wp:paragraph' ) ||
	! flexi.markup.includes( 'wp:heading' ) ||
	! flexi.markup.includes( 'wp:buttons' )
) {
	fail( 'flexi inner core blocks are missing' );
}
if ( ! /^gslider-flexi-content-[a-f0-9]{8}$/.test( flexi.blockId ) ) {
	fail( `flexi blockId ${ flexi.blockId }` );
}
const itemIds = [
	...flexi.markup.matchAll(
		/"blockId":"(gslider-flexi-content-item-[a-f0-9]{8})"/g
	),
].map( ( match ) => match[ 1 ] );
if ( itemIds.length !== 2 || new Set( itemIds ).size !== 2 ) {
	fail( `flexi item ids ${ itemIds.join( ', ' ) }` );
}
if ( effectIn( flexi.markup ) !== 'coverflow' ) {
	fail( `flexi effect ${ effectIn( flexi.markup ) }` );
}
if ( ! flexi.validation.isValid ) {
	fail( 'flexi validation' );
}
console.log( 'ok flexi-content' );

// Post Carousel (dynamic SSR block with save() => null and WP_Query attributes).
await rejects(
	{
		blockSlug: 'post-carousel',
		slides: [ { title: 'Static slide not allowed' } ],
	},
	'WP_Query'
);
await rejects(
	{
		blockSlug: 'post-carousel',
		layout: { mode: 'slider' },
	},
	'no slider mode'
);
await rejects(
	{
		blockSlug: 'post-carousel',
		layout: { effect: 'creative' },
	},
	'creative'
);
await rejects(
	{
		blockSlug: 'base',
	},
	'slides'
);

// Fade is a Post Carousel effect. The block runs it where one post shows per view.
const postCarouselFade = await generate( {
	blockSlug: 'post-carousel',
	layout: { effect: 'fade', columns: 1 },
} );
if ( postCarouselFade.attributes.carouselEffect !== 'fade' ) {
	fail( 'post-carousel fade effect' );
}
if ( ! postCarouselFade.validation.isValid ) {
	fail( 'post-carousel fade validation' );
}

const postCarousel = await generate( {
	blockSlug: 'post-carousel',
	layout: {
		columns: { Desktop: 3, Tablet: 2, Mobile: 1 },
		gap: 20,
		effect: 'coverflow',
		autoplay: true,
		navigation: true,
		pagination: true,
	},
	attributes: {
		postType: 'post',
		postsPerPage: { Desktop: 6, Tablet: 6, Mobile: 6 },
		postTaxonomyDisplay: 'both',
	},
} );
if (
	! postCarousel.markup.startsWith( '<!-- wp:gslider-blocks/post-carousel ' )
) {
	fail( `post-carousel comment mismatch: ${ postCarousel.markup }` );
}
if ( ! postCarousel.markup.endsWith( '/-->' ) ) {
	fail(
		`dynamic post-carousel save() => null should serialize as self-closing block delimiter: ${ postCarousel.markup }`
	);
}
if ( ! /^gslider-post-carousel-[a-f0-9]{8}$/.test( postCarousel.blockId ) ) {
	fail( `post-carousel blockId ${ postCarousel.blockId }` );
}
if (
	! postCarousel.validation.isValid ||
	postCarousel.validation.issues.length !== 0
) {
	fail( 'post-carousel validation failed' );
}
const postCarouselBundled = loadBundledBlock( 'post-carousel' );
const postCarouselDefaults = attributeDefaults(
	postCarouselBundled.attributes
);
if (
	postCarousel.attributes.blockStyle !==
	postCarouselBundled.styling( {
		...postCarouselDefaults,
		...postCarousel.attributes,
	} )
) {
	fail( 'post-carousel blockStyle does not match styling()' );
}
const postValid = await handleValidateBlock( { markup: postCarousel.markup } );
const postValidReport = JSON.parse( postValid.content[ 0 ].text );
if (
	postValid.isError ||
	! postValidReport.isValid ||
	postValidReport.warnings.length !== 0
) {
	fail(
		`post-carousel markup did not validate cleanly: ${ postValid.content[ 0 ].text }`
	);
}
const postBadEffect = await handleValidateBlock( {
	blockSlug: 'post-carousel',
	attributes: {
		blockId: 'gslider-post-carousel-abcd1234',
		carouselEffect: 'creative',
	},
} );
if ( ! postBadEffect.content[ 0 ].text.includes( 'creative' ) ) {
	fail(
		`post-carousel validate did not report the unknown effect: ${ postBadEffect.content[ 0 ].text }`
	);
}

// Product Carousel (dynamic SSR block with presets and product sources).
await rejects(
	{
		blockSlug: 'product-carousel',
		slides: [ { title: 'Static slide not allowed' } ],
	},
	'queries products'
);
await rejects(
	{ blockSlug: 'product-carousel', layout: { mode: 'slider' } },
	'no slider mode'
);
await rejects(
	{ blockSlug: 'product-carousel', preset: 'neon' },
	'Unknown preset "neon" for product-carousel. Presets: studio, runway, lookbook, big-sale'
);
await rejects(
	{ blockSlug: 'product-carousel', source: 'everything' },
	'source must be one of: latest, featured, on_sale'
);
await rejects(
	{ blockSlug: 'product-carousel', attributes: { productSourceX: 'latest' } },
	'Unknown attribute "productSourceX" for product-carousel.'
);
await rejects(
	{ blockSlug: 'product-carousel', attributes: { productSource: 'all' } },
	'Attribute "productSource" must be one of'
);
await rejects(
	{ blockSlug: 'base', slides: [ slideFor( 'base' ) ], preset: 'noir' },
	'preset applies to product-carousel and before-after only'
);
await rejects(
	{ blockSlug: 'post-carousel', source: 'on_sale' },
	'source applies to product-carousel only'
);

const productCarousel = await generate( {
	blockSlug: 'product-carousel',
	preset: 'noir',
	source: 'on_sale',
	layout: {
		columns: { Desktop: 4, Tablet: 2, Mobile: 1 },
		autoplay: true,
		pagination: { Mobile: true },
	},
	attributes: {
		productsPerPage: { Desktop: 8, Tablet: 8, Mobile: 8 },
	},
} );
if (
	! productCarousel.markup.startsWith(
		'<!-- wp:gslider-blocks/product-carousel '
	) ||
	! productCarousel.markup.endsWith( '/-->' )
) {
	fail( `product-carousel markup: ${ productCarousel.markup }` );
}
if (
	! /^gslider-product-carousel-[a-f0-9]{8}$/.test( productCarousel.blockId )
) {
	fail( `product-carousel blockId ${ productCarousel.blockId }` );
}
if (
	productCarousel.attributes.presetStyle !== 'noir' ||
	productCarousel.attributes.productSource !== 'on_sale' ||
	productCarousel.attributes.autoplay !== true ||
	productCarousel.attributes.carouselPerColumn?.Desktop !== 4
) {
	fail(
		`product-carousel preset, source or layout missing: ${ JSON.stringify(
			productCarousel.attributes
		) }`
	);
}
const productBundled = loadBundledBlock( 'product-carousel' );
const productDefaults = attributeDefaults( productBundled.attributes );
if (
	productCarousel.attributes.blockStyle !==
	productBundled.styling( {
		...productDefaults,
		...productCarousel.attributes,
	} )
) {
	fail( 'product-carousel blockStyle does not match styling()' );
}
const productValid = await handleValidateBlock( {
	markup: productCarousel.markup,
} );
const productValidReport = JSON.parse( productValid.content[ 0 ].text );
if (
	productValid.isError ||
	! productValidReport.isValid ||
	productValidReport.warnings.length !== 0
) {
	fail(
		`product-carousel markup did not validate cleanly: ${ productValid.content[ 0 ].text }`
	);
}
const productBadKey = await handleValidateBlock( {
	blockSlug: 'product-carousel',
	attributes: {
		blockId: 'gslider-product-carousel-abcd1234',
		productSorce: 'latest',
	},
} );
if (
	! JSON.parse( productBadKey.content[ 0 ].text ).errors.includes(
		'Unknown attribute "productSorce".'
	)
) {
	fail(
		`product-carousel validate did not name the unknown key: ${ productBadKey.content[ 0 ].text }`
	);
}

// Without a preset the block gets the default one, as a new block in the editor.
const productPlain = await generate( { blockSlug: 'product-carousel' } );
const productDefaultPreset = productBundled.presets.find(
	( item ) => item.isDefault
);
for ( const { label, value } of productDefaultPreset.attributes ) {
	if (
		JSON.stringify(
			{ ...productDefaults, ...productPlain.attributes }[ label ]
		) !== JSON.stringify( value )
	) {
		fail( `product-carousel without a preset misses ${ label }` );
	}
}

// Every preset generates and validates; a preset's spacing reaches the styles.
for ( const preset of productBundled.presets.map( ( item ) => item.value ) ) {
	const result = await generate( { blockSlug: 'product-carousel', preset } );
	// Values equal to the defaults are left out of the comment, as the editor does.
	const saved = { ...productDefaults, ...result.attributes };
	if ( saved.presetStyle !== preset || ! result.validation.isValid ) {
		fail( `product-carousel preset ${ preset }` );
	}
	const presetItem = productBundled.presets.find(
		( item ) => item.value === preset
	);
	for ( const { label, value } of presetItem.attributes ) {
		if (
			value &&
			typeof value === 'object' &&
			'top' in value &&
			/(Desktop|Tablet|Mobile)/.test( label ) &&
			typeof saved[ `${ label }CssStyle` ] !== 'string'
		) {
			fail(
				`product-carousel preset ${ preset } did not set ${ label }CssStyle`
			);
		}
	}
}
console.log( 'ok product-carousel presets' );
console.log( 'ok product-carousel' );

// News Ticker (dynamic SSR block: one line of headlines, its own layout fields).
await rejects(
	{
		blockSlug: 'news-ticker',
		slides: [ { title: 'Static slide not allowed' } ],
	},
	'WP_Query'
);
await rejects(
	{ blockSlug: 'news-ticker', layout: { columns: 2 } },
	'does not apply to news-ticker'
);
await rejects(
	{
		blockSlug: 'news-ticker',
		layout: { navigation: { Desktop: true, Mobile: false } },
	},
	'true or false'
);
await rejects(
	{ blockSlug: 'news-ticker', layout: { effect: 'cube' } },
	'cube'
);
await rejects(
	{ blockSlug: 'news-ticker', attributes: { tickerStyle: 'scroll' } },
	'tickerStyle'
);

const ticker = await generate( {
	blockSlug: 'news-ticker',
	layout: {
		effect: 'fade',
		autoplayDelay: 5000,
		navigation: false,
	},
	attributes: { tickerStyle: 'typewriter' },
} );
if ( ! ticker.markup.startsWith( '<!-- wp:gslider-blocks/news-ticker ' ) ) {
	fail( `news-ticker comment mismatch: ${ ticker.markup }` );
}
if ( ! ticker.markup.endsWith( '/-->' ) ) {
	fail(
		`dynamic news-ticker save() => null should serialize as self-closing block delimiter: ${ ticker.markup }`
	);
}
if ( ! /^gslider-news-ticker-[a-f0-9]{8}$/.test( ticker.blockId ) ) {
	fail( `news-ticker blockId ${ ticker.blockId }` );
}
if (
	ticker.attributes.tickerEffect !== 'fade' ||
	ticker.attributes.showNavigation !== false ||
	ticker.attributes.tickerStyle !== 'typewriter' ||
	ticker.attributes.autoplayDelay?.Desktop !== 5000
) {
	fail( `news-ticker attributes ${ JSON.stringify( ticker.attributes ) }` );
}
const tickerBundled = loadBundledBlock( 'news-ticker' );
if (
	ticker.attributes.blockStyle !==
	tickerBundled.styling( {
		...attributeDefaults( tickerBundled.attributes ),
		...ticker.attributes,
	} )
) {
	fail( 'news-ticker blockStyle does not match styling()' );
}
const tickerValid = await handleValidateBlock( { markup: ticker.markup } );
const tickerValidReport = JSON.parse( tickerValid.content[ 0 ].text );
if (
	tickerValid.isError ||
	! tickerValidReport.isValid ||
	tickerValidReport.warnings.length !== 0
) {
	fail(
		`news-ticker markup did not validate cleanly: ${ tickerValid.content[ 0 ].text }`
	);
}
console.log( 'ok news-ticker' );

// Before/After: PHP renders it, and it stores a list of comparisons
const comparison = {
	beforeUrl: 'https://example.com/before.jpg',
	afterUrl: '/after.jpg',
};
const comparisonBundled = loadBundledBlock( 'before-after' );
const comparisonKeys = Object.keys(
	comparisonBundled.attributes.items.items.properties
).sort();
for ( const comparisons of [
	[ comparison ],
	[
		{
			...comparison,
			beforeId: 11,
			beforeAlt: 'Kitchen; old',
			beforeFocus: { x: 30, y: 70 },
			beforeCredit: 'City',
			beforeVideoUrl: 'https://example.com/before.mp4',
			captionHtml: 'One <b onclick="x()">street</b>',
			middleUrl: 'https://example.com/half.jpg',
			middleAlt: 'Kitchen, half done',
			middleCredit: 'Bo',
			eyebrow: 'Dental care',
			title: 'Whitening <b>',
			textHtml: 'Two <b onclick="x()">visits</b>',
			details: [ { label: 'Duration', value: '2 weeks' } ],
			buttonText: 'Book',
			buttonUrl: '/book',
			buttonNewTab: true,
			buttonNofollow: true,
			buttonSponsored: true,
			categories: [ 'Coast', 'City' ],
			afterId: 12,
			afterAlt: 'Kitchen, new',
			afterVideoUrl: 'https://example.com/after.webm',
		},
		{ ...comparison, buttonText: 'Call us', buttonUrl: 'tel:+88-017' },
		{ ...comparison, buttonText: 'Down', buttonUrl: '#place' },
	],
] ) {
	const result = await generate( {
		blockSlug: 'before-after',
		slides: comparisons,
	} );
	if (
		! result.markup.startsWith( '<!-- wp:gslider-blocks/before-after ' ) ||
		! result.markup.endsWith( '/-->' ) ||
		result.markup.split( '<!--' ).length !== 2
	) {
		fail(
			`before-after is not one self-closing comment: ${ result.markup }`
		);
	}
	if ( ! /^gslider-before-after-[a-z0-9]{8}$/.test( result.blockId ) ) {
		fail( `before-after blockId ${ result.blockId }` );
	}
	const { items } = result.attributes;
	if ( items.length !== comparisons.length ) {
		fail( `before-after wrote ${ items.length } items` );
	}
	items.forEach( ( item, index ) => {
		const { id, ...stored } = item;
		if (
			! isDeepStrictEqual( Object.keys( item ).sort(), comparisonKeys )
		) {
			fail( `before-after item keys ${ Object.keys( item ) }` );
		}
		if ( ! /^[a-z0-9]{8}$/.test( id ) ) {
			fail( `before-after item id ${ id }` );
		}
		const expected = {
			beforeId: 0,
			beforeAlt: '',
			beforeFocus: { x: 50, y: 50 },
			beforeCredit: '',
			beforeVideoUrl: '',
			middleId: 0,
			middleUrl: '',
			middleAlt: '',
			middleFocus: { x: 50, y: 50 },
			middleCredit: '',
			afterId: 0,
			afterAlt: '',
			afterFocus: { x: 50, y: 50 },
			afterCredit: '',
			afterVideoUrl: '',
			captionHtml: '',
			eyebrow: '',
			title: '',
			textHtml: '',
			details: [],
			buttonText: '',
			buttonUrl: '',
			buttonNewTab: false,
			buttonNofollow: false,
			buttonSponsored: false,
			categories: [],
			...comparisons[ index ],
		};
		for ( const key of [ 'captionHtml', 'textHtml' ] ) {
			expected[ key ] = expected[ key ].replace( ' onclick="x()"', '' );
		}
		if ( ! isDeepStrictEqual( stored, expected ) ) {
			fail( `before-after item ${ JSON.stringify( item ) }` );
		}
	} );
	if ( new Set( items.map( ( item ) => item.id ) ).size !== items.length ) {
		fail( 'before-after items share an id' );
	}
	const { blockStyle } = JSON.parse(
		result.markup.slice(
			result.markup.indexOf( '{' ),
			result.markup.lastIndexOf( '}' ) + 1
		)
	);
	const expectedStyle = comparisonBundled.styling( {
		...attributeDefaults( comparisonBundled.attributes ),
		...result.attributes,
	} );
	// The serializer leaves out a value that equals its default
	if ( ( blockStyle ?? '' ) !== expectedStyle ) {
		fail( 'before-after blockStyle does not match styling()' );
	}
	const report = JSON.parse(
		( await handleValidateBlock( { markup: result.markup } ) ).content[ 0 ]
			.text
	);
	if ( ! report.isValid || report.warnings.length !== 0 ) {
		fail( `before-after did not validate: ${ JSON.stringify( report ) }` );
	}
}
const filtered = await generate( {
	blockSlug: 'before-after',
	attributes: { compareType: 'filter' },
	slides: [ { afterUrl: '/after.jpg' } ],
} );
if (
	filtered.attributes.items[ 0 ].beforeUrl !== '' ||
	filtered.attributes.items[ 0 ].afterUrl !== '/after.jpg'
) {
	fail( 'before-after of the type filter needs one image only' );
}
for ( const [ input, needle ] of [
	[ {}, 'slides is required' ],
	[ { slides: [] }, 'slides is required' ],
	[
		{
			attributes: { compareType: 'filter' },
			slides: [ { beforeUrl: '/a.jpg' } ],
		},
		'needs an afterUrl',
	],
	[
		{ slides: [ { beforeUrl: '/a.jpg' } ] },
		'needs a beforeUrl and an afterUrl',
	],
	[
		{ slides: [ { afterUrl: '/a.jpg' } ] },
		'needs a beforeUrl and an afterUrl',
	],
	[
		{ slides: [ { ...comparison, beforeUrl: '   ' } ] },
		'needs a beforeUrl and an afterUrl',
	],
	[
		{ slides: [ { ...comparison, afterUrl: '   ' } ] },
		'needs a beforeUrl and an afterUrl',
	],
	[
		{ slides: [ { ...comparison, beforeId: '11' } ] },
		'slides.0.beforeId: ',
	],
	[ { slides: [ { ...comparison, afterId: '12' } ] }, 'slides.0.afterId: ' ],
	[
		{ slides: [ { ...comparison, caption: 'A' } ] },
		'"caption" is not valid for before-after',
	],
	[ { slides: [ { ...comparison, bogus: 1 } ] }, 'bogus' ],
	[
		{ slides: [ { ...comparison, afterFocus: { x: 101, y: 0 } } ] },
		'slides.0.afterFocus.x: ',
	],
	[
		{ slides: [ { ...comparison, afterUrl: 'javascript:alert(1)' } ] },
		'afterUrl',
	],
	[
		{ slides: [ { ...comparison, buttonUrl: 'javascript:alert(1)' } ] },
		'buttonUrl',
	],
	[
		{ slides: [ { ...comparison, buttonUrl: 'ftp://example.com' } ] },
		'buttonUrl',
	],
	[ { slides: [ { ...comparison, afterUrl: 'tel:123' } ] }, 'afterUrl' ],
	[
		{ slides: [ { ...comparison, details: [ { label: 'A' } ] } ] },
		'slides.0.details.0.value: ',
	],
	[
		{ slides: [ comparison ], layout: { speed: 500 } },
		'layout.speed does not apply to before-after',
	],
	[
		{ slides: [ comparison ], layout: { mode: 'carousel' } },
		'layout.mode does not apply to before-after',
	],
	[
		{ slides: [ comparison ], attributes: { items: [] } },
		'pass slides instead',
	],
	[
		{ slides: [ comparison ], preset: 'neon' },
		`Unknown preset "neon" for before-after. Presets: ${ comparisonBundled.presets
			.map( ( { value } ) => value )
			.join( ', ' ) }.`,
	],
	[
		{ slides: [ comparison ], preset: 'slider', presetLayout: 'neon' },
		'Unknown presetLayout "neon" for the preset "slider" of before-after. Layouts: classic, ',
	],
	[
		{ slides: [ comparison ], presetLayout: 'classic' },
		'presetLayout needs a preset',
	],
	[
		{ slides: [ comparison ], source: 'latest' },
		'source applies to product-carousel only',
	],
] ) {
	await rejects( { blockSlug: 'before-after', ...input }, needle );
}
await rejects(
	{
		blockSlug: 'image-slider',
		slides: [ { url: '/a.jpg', beforeAlt: 'A' } ],
	},
	'"beforeAlt" is not valid for image-slider'
);
for ( const input of [
	{ blockSlug: 'product-carousel', preset: 'noir' },
	{ blockSlug: 'base', slides: [ slideFor( 'base' ) ] },
] ) {
	await rejects(
		{ ...input, presetLayout: 'classic' },
		'presetLayout applies to before-after only'
	);
}

// Without a preset nothing of one is written. Every preset and layout has all of
// its values, and what equals a default is not in the comment.
const comparisonDefaults = attributeDefaults( comparisonBundled.attributes );
const plainComparison = await generate( {
	blockSlug: 'before-after',
	slides: [ comparison ],
} );
if (
	Object.keys( plainComparison.attributes ).sort().join() !== 'blockId,items'
) {
	fail(
		`before-after without a preset wrote ${ Object.keys(
			plainComparison.attributes
		) }`
	);
}
for ( const { value: preset, layouts } of comparisonBundled.presets ) {
	for ( const [ index, { value: presetLayout, styles } ] of [
		...layouts.entries(),
	] ) {
		const input = {
			blockSlug: 'before-after',
			slides: [ comparison ],
			preset,
		};
		const result = await generate( { ...input, presetLayout } );
		const saved = { ...comparisonDefaults, ...result.attributes };
		const name = `before-after preset ${ preset }, ${ presetLayout }`;
		for ( const [ key, value ] of Object.entries( {
			...styles,
			presetStyle: preset,
			presetLayout,
		} ) ) {
			if ( ! isDeepStrictEqual( saved[ key ], value ) ) {
				fail( `${ name } misses ${ key }` );
			}
			if (
				isDeepStrictEqual( value, comparisonDefaults[ key ] ) &&
				key in result.attributes
			) {
				fail( `${ name } wrote the default of ${ key }` );
			}
		}
		const report = JSON.parse(
			( await handleValidateBlock( { markup: result.markup } ) )
				.content[ 0 ].text
		);
		if ( ! report.isValid || report.warnings.length !== 0 ) {
			fail( `${ name }: ${ JSON.stringify( report ) }` );
		}
		if ( index === 0 ) {
			const first = ( await generate( input ) ).attributes;
			for ( const key of Object.keys( styles ) ) {
				if (
					! isDeepStrictEqual(
						first[ key ],
						result.attributes[ key ]
					)
				) {
					fail( `${ name } is not the first layout: ${ key }` );
				}
			}
		}
	}
}
const classicComparison = await generate( {
	blockSlug: 'before-after',
	slides: [ comparison ],
	preset: 'slider',
	attributes: { labelColor: '#ff0000' },
} );
if (
	classicComparison.attributes.labelColor !== '#ff0000' ||
	classicComparison.attributes.labelFontWeight !== '600' ||
	classicComparison.attributes.frameBorderRadiusDesktopCssStyle !==
		'16px 16px 16px 16px'
) {
	fail( 'before-after: attributes do not win over the preset alone' );
}

// Layouts that no block has, so that the names above can change.
const madeUp = {
	presets: [
		{
			value: 'twin',
			attributes: [ { label: 'size', value: 1 } ],
			layouts: [
				{ value: 'one', styles: { size: 1 } },
				{
					value: 'two',
					styles: {
						size: 2,
						gapUnits: { Desktop: 'em' },
						gapDesktop: {
							top: '1',
							right: '',
							bottom: '2',
							left: '',
						},
					},
				},
			],
		},
		{ value: 'single', attributes: [ { label: 'size', value: 3 } ] },
	],
};
const updatesOf = ( ...names ) =>
	presetUpdates( 'made-up', madeUp, names[ 0 ], {}, names[ 1 ] );
for ( const [ names, expected ] of [
	[ [ 'twin' ], { size: 1, presetStyle: 'twin' } ],
	[
		[ 'twin', 'two' ],
		{
			...madeUp.presets[ 0 ].layouts[ 1 ].styles,
			gapDesktopCssStyle: '1em 0 2em 0',
			presetStyle: 'twin',
		},
	],
	[ [ 'single' ], { size: 3, presetStyle: 'single' } ],
] ) {
	if ( ! isDeepStrictEqual( updatesOf( ...names ), expected ) ) {
		fail(
			`presetUpdates( ${ names } ): ${ JSON.stringify(
				updatesOf( ...names )
			) }`
		);
	}
}
let refusal = '';
try {
	updatesOf( 'single', 'one' );
} catch ( error ) {
	refusal = error.message;
}
if ( refusal !== 'The preset "single" of made-up has no layouts.' ) {
	fail( `a layout of a preset without layouts: ${ refusal }` );
}
console.log( 'ok before-after presets' );

// An empty style may be missing from the comment. Any other difference is told.
for ( const input of [
	{
		blockSlug: 'image-slider',
		attributes: { blockId: 'gslider-image-slider-abcd1234' },
	},
	{
		blockSlug: 'before-after',
		attributes: {
			blockId: 'gslider-before-after-abcd1234',
			blockStyle: '.gslider-before-after-abcd1234{color:red}',
		},
	},
] ) {
	const { warnings } = JSON.parse(
		( await handleValidateBlock( input ) ).content[ 0 ].text
	);
	if ( ! warnings.some( ( item ) => item.includes( 'rewrites it' ) ) ) {
		fail( `${ input.blockSlug }: a different blockStyle is not told` );
	}
}
const comparisonItemReport = JSON.parse(
	(
		await handleValidateBlock( {
			blockSlug: 'before-after',
			attributes: {
				blockId: 'gslider-before-after-abcd1234',
				items: [ { ...comparison, bogus: 1 } ],
			},
		} )
	).content[ 0 ].text
);
if (
	! isDeepStrictEqual( comparisonItemReport.errors, [
		'Attribute "items[0]" has unknown key "bogus".',
	] )
) {
	fail(
		`before-after item keys: ${ JSON.stringify(
			comparisonItemReport.errors
		) }`
	);
}
const comparisonSchema = JSON.parse(
	( await handleGetBlockSchema( { blockSlug: 'before-after' } ) ).content[ 0 ]
		.text
);
if (
	comparisonSchema.slideField !== 'items' ||
	! isDeepStrictEqual( comparisonSchema.allowedEffects, {} ) ||
	! isDeepStrictEqual(
		Object.keys( comparisonSchema.slideItemSchema.properties ).sort(),
		comparisonKeys
	) ||
	! listBlocks().some( ( block ) => block.slug === 'before-after' )
) {
	fail( 'the server does not describe before-after' );
}
console.log( 'ok before-after' );

const postTemplates = listTemplates().filter(
	( tpl ) => tpl.blockSlug === 'post-carousel'
);
if ( postTemplates.length < 2 ) {
	fail(
		`expected at least 2 post-carousel templates, found ${ postTemplates.length }`
	);
}
for ( const tpl of postTemplates ) {
	const tplValid = await handleValidateBlock( {
		blockSlug: 'post-carousel',
		attributes: {
			...tpl.data,
			blockId: 'gslider-post-carousel-1234abcd',
		},
	} );
	const tplReport = JSON.parse( tplValid.content[ 0 ].text );
	if ( ! tplReport.isValid || tplReport.errors.length !== 0 ) {
		fail(
			`post-carousel template ${ tpl.uri } failed attribute validation: ${ tplValid.content[ 0 ].text }`
		);
	}
}
console.log( 'ok post-carousel' );

// A block comment without JSON means every attribute is at its default, and a
// later block's JSON belongs to that block
for ( const slug of slugs ) {
	const bare = await handleValidateBlock( {
		markup: `<!-- wp:gslider-blocks/${ slug } /-->`,
	} );
	const bareReport = JSON.parse( bare.content[ 0 ].text );
	if (
		bare.content[ 0 ].text.includes( 'attribute JSON' ) ||
		bareReport.errors.some( ( item ) => item.includes( 'attribute JSON' ) )
	) {
		fail(
			`default-only ${ slug } markup was not read as a block with no attributes: ${ bare.content[ 0 ].text }`
		);
	}
}
console.log( 'ok a comment with no JSON reads as defaults' );

const nextBlock = await handleValidateBlock( {
	markup: '<!-- wp:gslider-blocks/base /-->\n<!-- wp:paragraph {"x":1} --><p>x</p><!-- /wp:paragraph -->',
} );
const nextBlockText = nextBlock.content[ 0 ].text;
if ( nextBlockText.includes( 'Unknown attribute "x"' ) ) {
	fail(
		`a following block's attributes were read as the slider's: ${ nextBlockText }`
	);
}
console.log( 'ok a following block keeps its own attributes' );

const malformed = await handleValidateBlock( {
	markup: '<!-- wp:gslider-blocks/base {"blockId": /-->',
} );
const malformedText = malformed.content[ 0 ].text;
if (
	! malformed.isError ||
	! malformedText.includes( 'malformed attribute JSON' ) ||
	malformedText.includes( ' at ' )
) {
	fail( `malformed JSON was not reported as itself: ${ malformedText }` );
}
console.log( 'ok malformed JSON is named as itself' );

// The slide array is built from `slides`; a raw override would skip the item
// checks the generator makes
for ( const [ slug, field ] of [
	[ 'base', 'sliderItems' ],
	[ 'testimonial', 'sliderItems' ],
	[ 'image-slider', 'images' ],
	[ 'logo-carousel', 'logos' ],
] ) {
	const rejected = await handleGenerateBlock( {
		blockSlug: slug,
		slides: [ slideFor( slug ) ],
		attributes: { [ field ]: [] },
	} );
	if (
		! rejected.isError ||
		! rejected.content[ 0 ].text.includes( 'pass slides instead' )
	) {
		fail(
			`${ slug } accepted an override of ${ field }: ${ rejected.content[ 0 ].text }`
		);
	}
}
console.log( 'ok a raw slide-array override is refused' );

const itemKeyReport = JSON.parse(
	(
		await handleValidateBlock( {
			blockSlug: 'image-slider',
			attributes: {
				blockId: 'gslider-image-slider-abcd1234',
				images: [ { url: 'https://example.com/a.jpg', bogus: 1 } ],
			},
		} )
	).content[ 0 ].text
);
if (
	! itemKeyReport.errors.some( ( item ) =>
		item.includes( 'has unknown key "bogus"' )
	)
) {
	fail(
		`an unknown key inside a slide item was not reported: ${ JSON.stringify(
			itemKeyReport.errors
		) }`
	);
}
console.log( 'ok an unknown key inside a slide item is reported' );

// flexi-content validation walks the slide tree, not only the outer block
const flexiGenerated = await handleGenerateBlock( {
	blockSlug: 'flexi-content',
	slides: [ { blocks: [ { type: 'paragraph', text: 'Hello' } ] } ],
} );
const flexiMarkup = JSON.parse( flexiGenerated.content[ 0 ].text ).markup;

const cleanFlexi = JSON.parse(
	( await handleValidateBlock( { markup: flexiMarkup } ) ).content[ 0 ].text
);
if ( ! cleanFlexi.isValid || cleanFlexi.errors.length !== 0 ) {
	fail(
		`generated flexi-content markup did not validate: ${ JSON.stringify(
			cleanFlexi.errors
		) }`
	);
}
console.log( 'ok generated flexi-content validates' );

const badItemId = flexiMarkup.replace(
	/gslider-flexi-content-item-[a-z0-9]{8}/,
	'gslider-flexi-content-item-bad'
);
const badItemReport = JSON.parse(
	( await handleValidateBlock( { markup: badItemId } ) ).content[ 0 ].text
);
if (
	badItemReport.isValid ||
	! badItemReport.errors.some(
		( item ) =>
			item.startsWith( 'block.innerBlocks[0]:' ) &&
			item.includes( 'blockId' )
	)
) {
	fail(
		`an invalid slide blockId was not reported with its path: ${ JSON.stringify(
			badItemReport.errors
		) }`
	);
}
console.log( 'ok an invalid slide blockId is reported with its path' );

const openEnd = flexiMarkup.indexOf( '-->' ) + 3;
const strayChild =
	flexiMarkup.slice( 0, openEnd ) +
	'<!-- wp:paragraph --><p>x</p><!-- /wp:paragraph -->' +
	flexiMarkup.slice( openEnd );
const strayReport = JSON.parse(
	( await handleValidateBlock( { markup: strayChild } ) ).content[ 0 ].text
);
if (
	strayReport.isValid ||
	! strayReport.errors.some( ( item ) =>
		item.includes( 'only gslider-blocks/flexi-content-item may be a slide' )
	)
) {
	fail(
		`a non-slide child of flexi-content was accepted: ${ JSON.stringify(
			strayReport.errors
		) }`
	);
}
console.log( 'ok a non-slide child of flexi-content is refused' );

// Values that would escape their declaration, or carry a script scheme, are
// refused by generate and reported by validate
const scriptUrl = await handleGenerateBlock( {
	blockSlug: 'base',
	slides: [
		{
			title: 'A',
			description: 'B',
			buttonUrl: 'javascript:alert(1)',
		},
	],
} );
if (
	! scriptUrl.isError ||
	! scriptUrl.content[ 0 ].text.includes( 'http(s)' )
) {
	fail(
		`a script-scheme slide URL was accepted: ${ scriptUrl.content[ 0 ].text }`
	);
}
console.log( 'ok a script-scheme URL is refused' );

const cssPayload = await handleGenerateBlock( {
	blockSlug: 'base',
	slides: [ { title: 'A', description: 'B' } ],
	attributes: {
		contentAlignment: { Desktop: 'left;} body{display:none' },
	},
} );
if ( ! cssPayload.isError ) {
	fail( 'an out-of-scope per-device value was accepted' );
}
console.log( 'ok an out-of-scope per-device value is refused' );

const colorPayload = await handleGenerateBlock( {
	blockSlug: 'base',
	slides: [ { title: 'A', description: 'B' } ],
	attributes: { titleColor: 'red;} body{display:none' },
} );
if ( ! colorPayload.isError ) {
	fail( 'an out-of-scope colour was accepted' );
}
console.log( 'ok an out-of-scope colour is refused' );

const leakedStyle = await handleValidateBlock( {
	blockSlug: 'base',
	attributes: {
		blockId: 'gslider-abcd1234',
		blockStyle: '.gslider-abcd1234{color:red} body{display:none}',
	},
} );
const leakedReport = JSON.parse( leakedStyle.content[ 0 ].text );
if (
	! leakedReport.errors.some( ( item ) =>
		item.includes( 'outside .gslider-abcd1234' )
	)
) {
	fail(
		`an out-of-scope blockStyle was accepted: ${ JSON.stringify(
			leakedReport.errors
		) }`
	);
}
console.log( 'ok an out-of-scope blockStyle is reported' );

// Every field that takes a URL or HTML, in each block, refuses what could run
// a script, and validate reports the same in finished markup
const SCRIPT_URLS = [
	'javascript:alert(1)',
	' JavaScript:alert(1)',
	'java\tscript:alert(1)',
	'javascript&#58;alert(1)',
	'data:text/html,x',
];
const urlSlides = ( url ) => [
	[ 'base', { buttonText: 'x', buttonUrl: url } ],
	[ 'base', { secondaryButtonText: 'x', secondaryButtonUrl: url } ],
	[ 'base', { backgroundImageUrl: url } ],
	[ 'testimonial', { testimonialText: 'x', authorImageUrl: url } ],
	[ 'image-slider', { url } ],
	[ 'image-slider', { url: 'https://example.com/a.jpg', link: url } ],
	[ 'logo-carousel', { url: 'https://example.com/a.jpg', link: url } ],
	[ 'flexi-content', { blocks: [ { type: 'button', text: 'x', url } ] } ],
	[ 'flexi-content', { blocks: [ { type: 'image', url } ] } ],
];
for ( const url of SCRIPT_URLS ) {
	for ( const [ blockSlug, slide ] of urlSlides( url ) ) {
		await rejects( { blockSlug, slides: [ slide ] }, 'relative URL' );
	}
}
for ( const [ html, expected ] of [
	[ '<a href="javascript:alert(1)">x</a>', 'href of <a>' ],
	[ '<img src="x" onerror="alert(1)">', 'onerror' ],
	[ '<style>body{display:none}</style>', '<style>' ],
	[
		'<svg><a><set attributeName="href" to="javascript:alert(1)"></set></a></svg>',
		'<set>',
	],
] ) {
	await rejects(
		{ blockSlug: 'base', slides: [ { title: html } ] },
		expected
	);
	await rejects(
		{
			blockSlug: 'flexi-content',
			slides: [ { blocks: [ { type: 'paragraph', text: html } ] } ],
		},
		expected
	);
}
console.log( 'ok script URLs and HTML are refused in every field' );

const SAFE = 'https://example.com/safe';
const reportOf = async ( input ) =>
	( await handleValidateBlock( input ) ).content[ 0 ].text;
for ( const [ blockSlug, slide ] of urlSlides( SAFE ) ) {
	const { markup } = await generate( { blockSlug, slides: [ slide ] } );
	if ( ! JSON.parse( await reportOf( { markup } ) ).isValid ) {
		fail( `validate refused a safe URL in ${ blockSlug }` );
	}
	const report = await reportOf( {
		markup: markup.replaceAll( SAFE, 'javascript:alert(1)' ),
	} );
	if ( ! report.includes( 'relative URL' ) ) {
		fail( `validate missed a script URL in ${ blockSlug }: ${ report }` );
	}
}
// The generator has no field for the review link, but a post can hold one. The
// block prints web addresses and site paths only.
const reviewed = await generate( { blockSlug: 'testimonial', slides: [ {} ] } );
for ( const url of [ ...SCRIPT_URLS, 'mailto:a@example.com' ] ) {
	const report = await reportOf( {
		markup: reviewed.markup.replace(
			'"reviewLink":""',
			() => `"reviewLink":${ JSON.stringify( url ) }`
		),
	} );
	if ( ! /reviewLink\\?" must be an http\(s\) or rel/.test( report ) ) {
		fail( `validate missed the review link ${ url }: ${ report }` );
	}
}
const styled = await generate( { blockSlug: 'base', slides: [ {} ] } );
const styledReport = await reportOf( {
	markup: styled.markup.replace(
		'"blockStyle":"',
		'"blockStyle":"body{display:none}'
	),
} );
if ( ! styledReport.includes( 'blockStyle holds a rule outside' ) ) {
	fail( `validate missed page-wide CSS in markup: ${ styledReport }` );
}
console.log( 'ok validate reports the same faults in markup' );

const scope = '.gslider-abcd1234';
for ( const blockStyle of [
	`body:not(${ scope }){display:none}`,
	`body:has(${ scope }){display:none}`,
	`body/*${ scope }*/{display:none}`,
	`${ scope }x{display:none}`,
	`${ scope } ~ *{display:none}`,
	`${ scope }{color:red}} body{display:none}`,
	`${ scope }{color:red}/* body{display:none}`,
	`@media screen{${ scope }{color:red}} body{display:none}`,
	'@import url(https://example.com/a.css);',
	'@supports (color:red){body{display:none}}',
	`${ scope }{color:red`,
	`@media screen{${ scope }{color:red}`,
	`${ scope }{content:"/*"} body{display:none} ${ scope }{content:"*/"}`,
	`${ scope }{color:\\"} body{display:none} ${ scope }{color:\\"}`,
	`${ scope }{src:url(a')} body{display:none} ${ scope }{src:url('b)}`,
	`${ scope }{content:"</style><script>alert(1)</script>"}`,
] ) {
	const report = await reportOf( {
		blockSlug: 'base',
		attributes: { blockId: 'gslider-abcd1234', blockStyle },
	} );
	if ( ! report.includes( 'blockStyle holds a rule outside' ) ) {
		fail( `an out-of-scope blockStyle was accepted: ${ blockStyle }` );
	}
}
console.log( 'ok a selector that only mentions the block is out of scope' );

// CSS that never closes what it opens is read once, not once per opener
const started = performance.now();
for ( const opener of [ '/*a', '"a\\', 'url(a' ] ) {
	await reportOf( {
		blockSlug: 'base',
		attributes: {
			blockId: 'gslider-abcd1234',
			blockStyle: opener.repeat( 100000 ),
		},
	} );
}
if ( performance.now() - started > 5000 ) {
	fail( 'unclosed CSS takes too long to check' );
}
console.log( 'ok unclosed CSS is checked in linear time' );

const slideAttributes = (
	await generate( {
		blockSlug: 'base',
		slides: [ { title: 'A' } ],
	} )
).attributes;
for ( const [ field, expected ] of [
	[ { normalBackgroundImageSize: { Watch: 'cover' } }, 'Watch' ],
	[ { normalBackgroundImagePosition: { Desktop: 'x' } }, 'be a object' ],
	[ { normalBackgroundImagePosition: { Desktop: { x: 1 } } }, 'Desktop.y' ],
	[ { normalBackgroundImagePosition: { Desktop: { x: 0, y: 1 } } }, '' ],
] ) {
	const [ slide ] = slideAttributes.sliderItems;
	const report = await reportOf( {
		blockSlug: 'base',
		attributes: {
			...slideAttributes,
			sliderItems: [ { ...slide, ...field } ],
		},
	} );
	if (
		expected
			? ! report.includes( expected )
			: ! JSON.parse( report ).isValid
	) {
		fail(
			`per-device slide value ${ JSON.stringify( field ) }: ${ report }`
		);
	}
}
console.log( 'ok per-device values inside a slide are checked' );

for ( const [ attributes, expected ] of [
	[ { contentAlignment: { Desktop: 'left', Watch: 'left' } }, 'Watch' ],
	[ { carouselPerColumn: { Desktop: 'three' } }, 'must be a number' ],
	[ { titleColor: 'not-a-colour' }, 'must be a CSS colour' ],
	[ { titleFontFamily: 'Arial;position:fixed' }, 'terminator' ],
	[ { contentPaddingDesktopCssStyle: '1px;position:fixed' }, 'terminator' ],
] ) {
	await rejects(
		{ blockSlug: 'base', slides: [ { title: 'A' } ], attributes },
		expected
	);
}
console.log( 'ok values that leave their declaration are refused' );

// The same fields still take every ordinary value
for ( const buttonUrl of [
	'https://example.com/a?b=1#c',
	'mailto:a@example.com',
	'tel:+123',
	'#top',
	'/about',
	'about/team.html',
	'?page=2',
	'//example.com/a',
] ) {
	await generate( {
		blockSlug: 'base',
		slides: [ { buttonText: 'x', buttonUrl } ],
	} );
}
for ( const titleColor of [
	'#fff',
	'#11223344',
	'red',
	'rgba(0, 0, 0, .5)',
	'hsl(120deg 50% 50% / 40%)',
	'var(--wp--preset--color--primary, #000)',
	'color-mix(in srgb, red 20%, blue)',
] ) {
	await generate( {
		blockSlug: 'base',
		slides: [ { title: 'A' } ],
		attributes: { titleColor },
	} );
}
await generate( {
	blockSlug: 'base',
	slides: [
		{
			title: 'Salt &amp; pepper; {fresh}',
			description: '<a href="/menu?a=1;b=2"><strong>Menu</strong></a>',
			backgroundImageUrl: 'https://example.com/a.jpg?w=1&h=2',
		},
	],
	attributes: {
		titleFontFamily: 'Georgia, "Times New Roman", serif',
		carouselPerColumn: { Desktop: '3', Tablet: 2, Mobile: 1 },
		globalNormalBackgroundType: 'gradient',
		globalNormalGradientColor:
			'linear-gradient(135deg, #fff 0%, rgba(0, 0, 0, .5) 100%)',
	},
} );
console.log( 'ok ordinary URLs, colours, gradients and text are accepted' );

// Icons are drawn from the editor's library, and markup that has them is valid
const drawings = JSON.parse(
	readFileSync(
		new URL(
			'../../../assets/icon-library/font-awesome.json',
			import.meta.url
		),
		'utf8'
	)
);
const drawingOf = ( name ) => drawings[ name ].svg.solid.path;
const customArrows = {
	navigationArrowsIconSwitcher: true,
	navigationArrowsIconLeft: 'chevron-left',
};
for ( const slug of [ ...slugs, 'flexi-content' ] ) {
	const attributes = { ...customArrows };
	const expectedIcons = [ 'chevron-left', 'arrow-right' ];
	if ( slug === 'testimonial' ) {
		attributes.showQuoteIcon = true;
		expectedIcons.push( 'quote-left' );
	}
	const slide =
		slug === 'flexi-content'
			? { blocks: [ { type: 'paragraph', text: 'A' } ] }
			: slideFor( slug );
	const { markup } = await generate( {
		blockSlug: slug,
		slides: [ slide, slide ],
		attributes,
	} );
	for ( const icon of expectedIcons ) {
		if ( ! markup.includes( `<path d="${ drawingOf( icon ) }"` ) ) {
			fail( `${ slug }: ${ icon } is not in the markup` );
		}
	}
	const report = await handleValidateBlock( { markup } );
	if ( report.isError ) {
		fail(
			`${ slug } with icons is refused: ${ report.content[ 0 ].text }`
		);
	}
}
for ( const slug of [ 'post-carousel', 'product-carousel' ] ) {
	const { attributes } = await generate( {
		blockSlug: slug,
		attributes: customArrows,
	} );
	if (
		! attributes.navigationArrowsIconLeftHtml?.includes(
			drawingOf( 'chevron-left' )
		)
	) {
		fail( `${ slug }: the markup of the picked arrow is not stored` );
	}
}
// Stored as the editor writes it, the icons it draws itself included, and
// never in place of markup the caller passed
const own = '<svg viewBox="0 0 1 1"><path d="M0 0h1v1z"></path></svg>';
const { attributes: storedIcons } = await generate( {
	blockSlug: 'post-carousel',
	attributes: {
		navigationArrowsIconLeft: 'align-justify',
		navigationArrowsIconRight: 'chevron-right',
		readMoreButtonIcon: 'chevron-left',
		readMoreButtonIconHtml: own,
	},
} );
for ( const [ key, expected ] of Object.entries( {
	navigationArrowsIconLeftHtml:
		'<svg width="18" height="12" viewBox="0 0 18 12" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><path d="M0 0H18V2H0V0ZM0 5.00001H18V7.00001H0V5.00001ZM0 10H18V12H0V10Z"></path></svg>',
	navigationArrowsIconRightHtml: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512" aria-hidden="true" focusable="false"><path d="${ drawingOf(
		'chevron-right'
	) }"></path></svg>`,
	readMoreButtonIconHtml: own,
} ) ) {
	if ( storedIcons[ key ] !== expected ) {
		fail( `${ key }: ${ storedIcons[ key ] }` );
	}
}
await rejects(
	{
		blockSlug: 'base',
		slides: [ { title: 'A' } ],
		attributes: {
			...customArrows,
			navigationArrowsIconLeft: 'no-such-icon',
		},
	},
	'is not in the icon library'
);
console.log( 'ok custom arrows and the quote icon are drawn and valid' );

if ( failed ) {
	process.exit( 1 );
}
console.log( 'generate tests passed' );
