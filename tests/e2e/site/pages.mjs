/**
 * The pages the browser tests open, one per slider.
 *
 * The markup comes from the block generator of `packages/mcp-server`, which
 * runs each block's own save and style code, so a page holds what the editor
 * would save today. A page of an older version is read from `content/`.
 */
import { readFileSync } from 'fs';
import { handleGenerateBlock } from '../../../packages/mcp-server/dist/tools/generate-block.js';

const IMAGES = '/wp-content/plugins/gslider-blocks/assets/images/patterns';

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
 * Page slug: the blocks on it, each as [ block, attributes, slides ], or the
 * name of a file in `content/` that holds the saved content of the page.
 * Without slides of its own a block gets those of `SLIDES`.
 */
const PAGES = {
	base: [ [ 'base' ] ],
	'image-slider': [ [ 'image-slider' ] ],
	'logo-carousel': [ [ 'logo-carousel' ] ],
	testimonial: [ [ 'testimonial' ] ],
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
	'post-marquee': [
		[ 'post-carousel', { ...POSTS, carouselMode: 'marquee' } ],
	],
	// Every hover value differs from its default.
	'image-hover': [
		[
			'image-slider',
			{
				imageLinkHoverEffect: 'both',
				imageLinkHoverOpacity: { Desktop: 0.3, Tablet: 0.4, Mobile: 0.5 },
				imageLinkHoverScale: { Desktop: 1.4, Tablet: 1.3, Mobile: 1.2 },
			},
		],
	],
	'logo-hover': [
		[
			'logo-carousel',
			{
				logoLinkHoverEffect: 'both',
				logoLinkHoverOpacity: { Desktop: 0.3, Tablet: 0.4, Mobile: 0.5 },
				logoLinkHoverScale: { Desktop: 1.4, Tablet: 1.3, Mobile: 1.2 },
			},
		],
	],
	'image-lightbox': [
		[
			'image-slider',
			{
				enableLightbox: allDevices( true ),
				showCaption: { Desktop: true, Tablet: false, Mobile: false },
				autoplay: true,
				autoplayDelay: allDevices( 2000 ),
			},
		],
	],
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
			markup.push( await buildBlock( block ) );
		}
		pages[ slug ] = markup.join( '\n\n' );
	}
	return pages;
};
