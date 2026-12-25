/** Zoom in a real browser: where the image is, and how far it goes. */
import type { Page } from '@playwright/test';
import type {} from '../../src/global.js';
import type { ImageItem, ZenLightboxInstance } from '../../src/index.js';
import { expect, test } from './helpers/base.js';

const FILES = '/tests/fixtures/';
const items = [ 1, 2, 3 ].map( ( number ) => ( {
	src: `${ FILES }grid-${ number }.png`,
	width: 1600,
	height: 1200,
} ) );

type Lightbox = { lightbox: ZenLightboxInstance };
type Items = Omit< ImageItem, 'opener' >[];

/** Opens the first item and waits for its image. */
const open = ( page: Page, list: Items = items ) =>
	page.evaluate( async ( given ) => {
		const lightbox = window.ZenLightbox.createLightbox( {
			items: given,
			zoomMax: 8,
		} );
		Object.assign( window, { lightbox } );
		const loaded = new Promise( ( done ) => {
			lightbox.on( 'load', done );
		} );
		lightbox.open();
		await loaded;
	}, list );

const zoomTo = (
	page: Page,
	ratio: number,
	point?: { x: number; y: number }
) =>
	page.evaluate(
		( [ to, at ] ) =>
			( window as unknown as Lightbox ).lightbox.zoomTo( to, at ),
		[ ratio, point ] as const
	);

/** The box of an element, to a hundredth of a pixel. */
const box = ( page: Page, selector: string ) =>
	page
		.locator( selector )
		.first()
		.evaluate( ( element ) => {
			const { x, y, width, height } = element.getBoundingClientRect();
			return { x, y, width, height };
		} );
const MEDIA = '.is-current .zenlightbox-media';
const STAGE = '.zenlightbox-stage';

// A file of 1600 pixels has more than twice as many as this shows.
test.use( { viewport: { width: 640, height: 480 } } );
test.beforeEach( async ( { page } ) => {
	// Without it each box is one amid a transition.
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	await page.goto( '/demo/index.html' );
} );

test( 'doubles the image around its centre', async ( { page } ) => {
	await open( page );
	const before = await box( page, MEDIA );
	expect( await zoomTo( page, 2 ) ).toBe( true );
	const after = await box( page, MEDIA );
	expect( after.width ).toBeCloseTo( before.width * 2, 1 );
	expect( after.height ).toBeCloseTo( before.height * 2, 1 );
	expect( after.x + after.width / 2 ).toBeCloseTo(
		before.x + before.width / 2,
		1
	);
	expect( after.y + after.height / 2 ).toBeCloseTo(
		before.y + before.height / 2,
		1
	);
	await expect( page.locator( 'dialog' ) ).toHaveClass( /\bis-zoomed\b/ );
} );

test( 'stops where one pixel of the file is one of the screen', async ( {
	page,
} ) => {
	await open( page );
	const before = await box( page, MEDIA );
	expect( await zoomTo( page, 99 ) ).toBe( true );
	const scale = await page.evaluate( () => Math.min( devicePixelRatio, 2 ) );
	const width = Math.min( 1600 / scale, before.width * 8 );
	expect( ( await box( page, MEDIA ) ).width ).toBeCloseTo( width, 0 );
} );

test( 'leaves no empty band at the edge of the stage', async ( { page } ) => {
	await open( page );
	const stage = await box( page, STAGE );
	await zoomTo( page, 2, { x: stage.x, y: stage.y } );
	const image = await box( page, MEDIA );
	expect( image.x ).toBeLessThanOrEqual( stage.x + 0.1 );
	expect( image.y ).toBeLessThanOrEqual( stage.y + 0.1 );
	expect( image.x + image.width ).toBeGreaterThanOrEqual(
		stage.x + stage.width - 0.1
	);
	expect( image.y + image.height ).toBeGreaterThanOrEqual(
		stage.y + stage.height - 0.1
	);
} );

test( 'a small image does not zoom', async ( { page } ) => {
	await open( page, [ { src: `${ FILES }grid-1-small.png` } ] );
	const before = await box( page, MEDIA );
	expect( await zoomTo( page, 2 ) ).toBe( false );
	expect( await box( page, MEDIA ) ).toEqual( before );
} );

test( 'goTo() and a resize go back to the fitted image', async ( { page } ) => {
	await open( page );
	const zoomed = page.locator( 'dialog.is-zoomed' );
	await zoomTo( page, 2 );
	await expect( zoomed ).toHaveCount( 1 );
	await page.evaluate( () =>
		( window as unknown as Lightbox ).lightbox.goTo( 1 )
	);
	await expect( zoomed ).toHaveCount( 0 );
	await expect( page.locator( '.is-current.is-loaded' ) ).toHaveCount( 1 );
	expect( await zoomTo( page, 2 ) ).toBe( true );
	await expect( zoomed ).toHaveCount( 1 );
	await page.setViewportSize( { width: 600, height: 400 } );
	await expect( zoomed ).toHaveCount( 0 );
} );

test( 'writes custom properties only', async ( { page } ) => {
	await open( page );
	const names = () =>
		page
			.locator( MEDIA )
			.evaluate( ( element ) =>
				[ ...( element as HTMLElement ).style ].sort()
			);
	const own = [ '--zenlightbox-media-ratio', '--zenlightbox-media-width' ];
	expect( await names() ).toEqual( own );
	await zoomTo( page, 2 );
	expect( await names() ).toEqual( [
		...own,
		'--zenlightbox-zoom-scale',
		'--zenlightbox-zoom-x',
		'--zenlightbox-zoom-y',
	] );
	await zoomTo( page, 1 );
	expect( await names() ).toEqual( own );
	await expect( page.locator( MEDIA ) ).toHaveCSS( 'transform', 'none' );
} );

const FILE = `${ FILES }grid-1.png`;

/** What the browser says the width is, and the width at the limit. */
async function readWidths( page: Page, item: Items[ number ] ) {
	await open( page, [ item ] );
	const width = await page
		.locator( '.is-current .zenlightbox-image' )
		.evaluate( ( image ) => ( image as HTMLImageElement ).naturalWidth );
	await zoomTo( page, 99 );
	return [ width, Math.round( ( await box( page, MEDIA ) ).width ) ];
}

// The browser divides the width of the file by the density it gives it.
test( 'zooms to all pixels of a file with a width in its srcset', async ( {
	page,
} ) => {
	const item = { src: FILE, srcset: `${ FILE } 1600w`, sizes: '400px' };
	expect( await readWidths( page, item ) ).toEqual( [ 400, 1600 ] );
} );

test.describe( 'on a screen with two pixels for each', () => {
	test.use( { deviceScaleFactor: 2 } );

	test( 'zooms to all pixels of a file with a density in its srcset', async ( {
		page,
	} ) => {
		const item = { src: `${ FILES }grid-2.png`, srcset: `${ FILE } 2x` };
		expect( await readWidths( page, item ) ).toEqual( [ 800, 800 ] );
	} );
} );
