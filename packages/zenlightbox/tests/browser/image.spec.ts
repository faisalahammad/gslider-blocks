/**
 * Image items in a real browser: the size on the stage, which file is asked for
 * and when.
 */
import type { Page } from '@playwright/test';
import type {} from '../../src/global.js';
import type { ImageItem } from '../../src/index.js';
import { expect, test } from './helpers/base.js';

const FILES = '/tests/fixtures/';
const grid = ( number: number ) => ( {
	src: `${ FILES }grid-${ number }.png`,
} );
const small = { src: `${ FILES }grid-1-small.png` };
const wide = { src: `${ FILES }wide.png` };
const tall = { src: `${ FILES }tall.png` };
const VIEWPORTS = [
	{ width: 1280, height: 720 },
	{ width: 320, height: 480 },
	{ width: 568, height: 320 },
];

/** Opens a lightbox and waits for the image, or gives the box before it. */
const open = (
	page: Page,
	options: {
		items: Omit< ImageItem, 'opener' | 'caption' >[];
		preload?: number;
	},
	index = 0,
	isWaiting = true
) =>
	page.evaluate(
		async ( [ given, at, waits ] ) => {
			const lightbox = window.ZenLightbox.createLightbox( given );
			Object.assign( window, { lightbox } );
			const loaded = new Promise< void >( ( done ) => {
				lightbox.on( 'load', ( { detail } ) => {
					if ( detail.index === at ) {
						done();
					}
				} );
			} );
			lightbox.open( at );
			if ( waits ) {
				await loaded;
			}
		},
		[ options, index, isWaiting ] as const
	);

const media = ( page: Page ) =>
	page.locator( '.is-current .zenlightbox-media' );
const image = ( page: Page ) =>
	page.locator( '.is-current .zenlightbox-image' );

/** The place an item has: the slide without its padding. */
const space = ( page: Page ) =>
	page.locator( '.zenlightbox-slide.is-current' ).evaluate( ( slide ) => {
		const { x, y, width, height } = slide.getBoundingClientRect();
		const { paddingLeft, paddingTop } = getComputedStyle( slide );
		const left = parseFloat( paddingLeft );
		const top = parseFloat( paddingTop );
		return {
			x: x + left,
			y: y + top,
			width: width - 2 * left,
			height: height - 2 * top,
		};
	} );

/** Resizes the window and waits until the page has the new size. */
async function resize( page: Page, size: { width: number; height: number } ) {
	await page.setViewportSize( size );
	await page.waitForFunction(
		( { width, height } ) =>
			window.innerWidth === width && window.innerHeight === height,
		size
	);
}

/** Waits until the image fills one side of its place in the middle. */
const expectFitted = ( page: Page, ratio: number ) =>
	expect( async () => {
		const place = await space( page );
		const box = ( await image( page ).boundingBox() )!;
		const width = Math.min( place.width, place.height * ratio );
		expect( box.width ).toBeCloseTo( width, 0 );
		expect( box.height ).toBeCloseTo( width / ratio, 0 );
		expect( box.x + box.width / 2 ).toBeCloseTo(
			place.x + place.width / 2,
			0
		);
		expect( box.y + box.height / 2 ).toBeCloseTo(
			place.y + place.height / 2,
			0
		);
	} ).toPass( { timeout: 5000 } );

/** The images the page asks for from now on. */
function watchRequests( page: Page ) {
	const files: string[] = [];
	page.on( 'request', ( request ) => {
		if ( request.resourceType() === 'image' ) {
			files.push( request.url().replace( /.*\//, '' ) );
		}
	} );
	return files;
}

test.beforeEach( ( { page } ) => page.goto( '/demo/index.html' ) );

for ( const viewport of VIEWPORTS ) {
	const { width, height } = viewport;
	test( `fits a wide and a tall image, ${ width } by ${ height }`, async ( {
		page,
	} ) => {
		await resize( page, viewport );
		for ( const [ item, ratio ] of [
			[ wide, 4 ],
			[ { ...wide, width: 2400, height: 600 }, 4 ],
			[ tall, 1 / 4 ],
			[ { ...tall, width: 600, height: 2400 }, 1 / 4 ],
		] as const ) {
			await open( page, { items: [ item ] } );
			await expectFitted( page, ratio );
			await page.evaluate( () => {
				document.querySelector( 'dialog' )!.remove();
			} );
			await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
		}
	} );
}

test( 'fits again when the window changes', async ( { page } ) => {
	for ( const [ item, ratio ] of [
		[ wide, 4 ],
		[ tall, 1 / 4 ],
	] as const ) {
		await open( page, { items: [ item ] } );
		for ( const viewport of VIEWPORTS ) {
			await resize( page, viewport );
			await expectFitted( page, ratio );
		}
		await page.evaluate( () =>
			document.querySelector( 'dialog' )!.remove()
		);
	}
} );

test( 'draws a small image in its own size', async ( { page } ) => {
	for ( const item of [ small, { ...small, width: 320, height: 240 } ] ) {
		await open( page, { items: [ item ] } );
		expect( await image( page ).boundingBox() ).toMatchObject( {
			width: 320,
			height: 240,
		} );
		await page.evaluate( () =>
			document.querySelector( 'dialog' )!.remove()
		);
	}
} );

test( 'shows an SVG file that has a shape and no size', async ( { page } ) => {
	await page.route( '**/shape.svg', ( route ) =>
		route.fulfill( {
			contentType: 'image/svg+xml',
			body: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 20"><path d="M0 0h30v20H0z"/></svg>',
		} )
	);
	await open( page, { items: [ { src: `${ FILES }shape.svg` } ] } );
	const box = ( await image( page ).boundingBox() )!;
	expect( box.width ).toBeGreaterThan( 100 );
	expect( box.width / box.height ).toBeCloseTo( 1.5, 1 );
} );

test( 'has its box before the file', async ( { page } ) => {
	let answer = () => {};
	const held = new Promise< void >( ( done ) => ( answer = done ) );
	await page.route( `**${ grid( 1 ).src }`, async ( route ) => {
		await held;
		await route.continue();
	} );
	const items = [ { ...grid( 1 ), width: 1600, height: 1200 } ];
	await open( page, { items }, 0, false );
	const holder = page.locator( '.zenlightbox-slide' );
	await expect( holder ).toHaveClass( /is-loading/ );
	await expect( image( page ) ).toHaveCSS( 'opacity', '0' );
	const before = await media( page ).boundingBox();
	expect( before!.width ).toBeGreaterThan( 500 );
	answer();
	await expect( holder ).toHaveClass( /is-loaded/ );
	await expect( image( page ) ).toHaveCSS( 'opacity', '1' );
	expect( await media( page ).boundingBox() ).toEqual( before );
} );

test( 'lets the browser choose the file', async ( { page } ) => {
	await resize( page, { width: 320, height: 480 } );
	const files = watchRequests( page );
	const srcset = `${ small.src } 320w, ${ grid( 1 ).src } 1600w`;
	await open( page, { items: [ { ...grid( 1 ), srcset, sizes: '100vw' } ] } );
	const chosen = await image( page ).evaluate(
		( node ) => ( node as HTMLImageElement ).currentSrc
	);
	expect( chosen ).toMatch( /grid-1-small\.png$/ );
	expect( files ).toEqual( [ 'grid-1-small.png' ] );
} );

test( 'never draws a list of files wider than `width`', async ( { page } ) => {
	await resize( page, { width: 1280, height: 720 } );
	await open( page, {
		items: [
			{
				...small,
				srcset: `${ small.src } 320w`,
				sizes: '100vw',
				width: 320,
				height: 240,
			},
		],
	} );
	expect( ( await image( page ).boundingBox() )!.width ).toBe( 320 );
} );

for ( const [ preload, expected ] of [
	[ 0, [ 'grid-2.png' ] ],
	[ 1, [ 'grid-2.png', 'grid-3.png', 'grid-1.png' ] ],
] as const ) {
	test( `asks for ${ expected.length } files, preload: ${ preload }`, async ( {
		page,
	} ) => {
		const files = watchRequests( page );
		const items = [ grid( 1 ), grid( 2 ), grid( 3 ), grid( 4 ), wide ];
		await open( page, { items, preload }, 1 );
		await expect( page.locator( '.is-loaded' ) ).toHaveCount(
			expected.length
		);
		await page.waitForLoadState( 'networkidle' );
		expect( files ).toEqual( expected );
		// One further: the last one of the window goes, the next one comes.
		await page.evaluate( () => {
			const { lightbox } = window as unknown as {
				lightbox: ReturnType<
					typeof window.ZenLightbox.createLightbox
				>;
			};
			lightbox.goTo( 2 );
		} );
		await expect( page.locator( '.is-loaded' ) ).toHaveCount(
			expected.length
		);
		await expect( page.locator( '.zenlightbox-media' ) ).toHaveCount(
			expected.length
		);
		await expect(
			page.locator( '[data-zenlightbox-index="0"] *' )
		).toHaveCount( 0 );
	} );
}

test( 'a quick run asks for few files and ends with the last', async ( {
	page,
} ) => {
	// Every file is slow, as on a phone.
	await page.route( `**${ FILES }*`, async ( route ) => {
		await new Promise( ( done ) => setTimeout( done, 150 ) );
		await route.continue().catch( () => {} );
	} );
	const items = Array.from( { length: 40 }, ( _, number ) => ( {
		src: `${ grid( 1 ).src }?${ number }`,
	} ) );
	await open( page, { items }, 0, false );
	const most = await page.evaluate( async () => {
		const { lightbox } = window as unknown as {
			lightbox: ReturnType< typeof window.ZenLightbox.createLightbox >;
		};
		let count = 0;
		for ( let index = 1; index < 40; index++ ) {
			lightbox.goTo( index );
			await new Promise( ( done ) => setTimeout( done, 10 ) );
			const { length } = document.querySelectorAll( '.zenlightbox img' );
			count = Math.max( count, length );
		}
		return count;
	} );
	expect( most ).toBeLessThanOrEqual( 3 );
	await expect( page.locator( '.is-current' ) ).toHaveClass( /is-loaded/ );
	await expect( page.locator( '.is-loaded' ) ).toHaveCount( 3 );
	await expect( image( page ) ).toHaveAttribute( 'src', /\?39$/ );
} );

test( 'a mouse drag that starts on the image changes the item', async ( {
	page,
} ) => {
	await open( page, { items: [ grid( 1 ), grid( 2 ) ] } );
	const { x, y, width, height } = ( await image( page ).boundingBox() )!;
	const from = x + width * 0.9;
	const middle = y + height / 2;
	await page.mouse.move( from, middle );
	await page.mouse.down();
	await page.mouse.move( from - width * 0.8, middle, { steps: 10 } );
	await page.mouse.up();
	await expect( image( page ) ).toHaveAttribute( 'src', /grid-2\.png$/ );
} );
