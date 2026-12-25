/**
 * Galleries of real size, on demo/stress.html: what they cost, and that nothing
 * is left of them after close.
 */
import type { Page } from '@playwright/test';
import { expect, test } from './helpers/base.js';
import { recordRequests } from './helpers/requests.js';

/** In ms. Measured: 66 and 168 on GitHub, 27 on a Mac. The rest is for a slow runner. */
const OPEN_LIMIT = 500;
/** Measured: 27 on GitHub and on a Mac. The browser decides how far ahead it loads. */
const SMALL_LIMIT = 40;

const press = ( page: Page, name: string ) =>
	page.getByRole( 'button', { name, exact: true } ).click();
const counter = ( page: Page ) => page.locator( '.zenlightbox-counter' );
const image = ( page: Page ) =>
	page.locator( '.is-current .zenlightbox-image' );
const media = ( page: Page ) =>
	page.locator( '.zenlightbox-slide :is(img, video, iframe)' );
const lines = ( page: Page ) =>
	page.locator( '.demo-log li' ).allTextContents();

/** The files that were asked for, small ones or large ones. */
const filesOf = (
	{ requests }: ReturnType< typeof recordRequests >,
	isSmall = false
) =>
	requests
		.filter( ( { type } ) => type === 'image' )
		.map( ( { url } ) => url )
		.filter( ( url ) => url.includes( '-small.png' ) === isSmall );

/** Writes a measured number into the report of the run. */
function tell( type: string, value: number ) {
	test.info().annotations.push( { type, description: `${ value }` } );
	console.log( `measured: ${ type }: ${ value }` );
}

test.beforeEach( async ( { page } ) => {
	// Without it each move and each close is waited for.
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	await page.goto( '/demo/stress.html' );
} );

test( '1,000 items cost three images', async ( { page } ) => {
	const seen = recordRequests( page );
	await press( page, '1,000 items' );
	await expect( image( page ) ).toBeVisible();
	await expect( page.locator( '.zenlightbox-slide' ) ).toHaveCount( 1000 );
	await expect.poll( () => filesOf( seen ).length ).toBe( 3 );
	await expect( media( page ) ).toHaveCount( 3 );
	const time = await page.evaluate(
		() => ( window as unknown as { openTime: number } ).openTime
	);
	tell( 'ms to open 1,000 items', Math.round( time ) );
	expect( time ).toBeLessThan( OPEN_LIMIT );

	const next = page.getByRole( 'button', { name: 'Next', exact: true } );
	for ( let index = 1; index <= 50; index++ ) {
		await next.click();
		await expect( counter( page ) ).toHaveText( `${ index + 1 } of 1,000` );
	}
	await expect.poll( () => filesOf( seen ).length ).toBe( 53 );
	expect( new Set( filesOf( seen ) ).size ).toBe( 53 );
	expect( await media( page ).count() ).toBeLessThanOrEqual( 3 );
} );

test( 'link 500 of 1,000 opens item 500', async ( { page } ) => {
	await page.getByText( '1,000 links', { exact: true } ).click();
	await page.locator( '#many-500' ).click();
	await expect( counter( page ) ).toHaveText( '500 of 1,000' );
	await expect( image( page ) ).toHaveAttribute( 'src', /\?many-500$/ );
} );

test( '1,000 thumbnails are 61 buttons at most', async ( { page } ) => {
	const seen = recordRequests( page );
	const thumbnails = page.locator( '.zenlightbox-thumbnail' );
	await press( page, '1,000 thumbnails' );
	await expect( image( page ) ).toBeVisible();
	await page.waitForLoadState( 'networkidle' );
	tell( 'small images at open', filesOf( seen, true ).length );
	expect( await thumbnails.count() ).toBeLessThanOrEqual( 61 );
	expect( filesOf( seen, true ).length ).toBeLessThanOrEqual( SMALL_LIMIT );
	// In the middle of the list there are buttons on both sides.
	await page.evaluate( () =>
		(
			window as unknown as { lightbox: { goTo( at: number ): boolean } }
		 ).lightbox.goTo( 500 )
	);
	await expect( counter( page ) ).toHaveText( '501 of 1,000' );
	await expect( thumbnails ).toHaveCount( 61 );
} );

test( 'a list ends after 2,000 items, with one warning', async ( { page } ) => {
	const warnings: string[] = [];
	page.on( 'console', ( message ) => {
		if ( message.type() === 'warning' ) {
			warnings.push( message.text() );
		}
	} );
	await press( page, '2,001 items' );
	await expect( counter( page ) ).toHaveText( '1 of 2,000' );
	expect(
		await page.evaluate(
			() =>
				( window as unknown as { lightbox: { items: unknown[] } } )
					.lightbox.items.length
		)
	).toBe( 2000 );
	expect( warnings ).toHaveLength( 1 );
	expect( warnings[ 0 ] ).toContain( 'too long' );
} );

test( 'a caption of 100,000 characters scrolls', async ( { page } ) => {
	await press( page, 'A long caption' );
	const text = page.locator( '.zenlightbox-caption-text' );
	await expect( text ).toContainText( 'A long story.' );
	expect( ( await text.textContent() )!.length ).toBeLessThanOrEqual( 5000 );
	// A person with a keyboard has to reach it to scroll it.
	const scroller = page.locator( '.zenlightbox-caption' );
	await expect( scroller ).toHaveAttribute( 'tabindex', '0' );
	await expect( scroller ).toHaveAttribute( 'aria-label', 'Caption' );
	expect(
		await scroller.evaluate( ( node ) => {
			node.scrollTop = 200;
			return [ node.scrollTop, node.scrollHeight > node.clientHeight ];
		} )
	).toEqual( [ 200, true ] );
	await expect( image( page ) ).toBeVisible();
	expect( ( await image( page ).boundingBox() )!.height ).toBeGreaterThan(
		0
	);
} );

test( 'an image like a photo stays within the limit of the zoom', async ( {
	page,
} ) => {
	await press( page, 'The large image' );
	const slide = page.locator( '.zenlightbox-slide.is-current' );
	await expect( slide ).toHaveClass( /is-loaded/ );
	const stage = ( await page.locator( '.zenlightbox-stage' ).boundingBox() )!;
	const box = page.locator( '.is-current .zenlightbox-media' );
	const fitted = ( await box.boundingBox() )!;
	expect( fitted.width ).toBeLessThanOrEqual( stage.width );
	expect( fitted.height ).toBeLessThanOrEqual( stage.height );
	const countNodes = () => page.locator( 'dialog *' ).count();
	const nodes = await countNodes();
	await page.evaluate( () =>
		(
			window as unknown as { lightbox: { zoomTo( to: number ): boolean } }
		 ).lightbox.zoomTo( 99 )
	);
	const ratio = Number(
		( await lines( page ) )
			.filter( ( line ) => line.startsWith( 'zoom' ) )
			.at( -1 )
			?.split( ' ' )[ 1 ]
	);
	expect( ratio ).toBeGreaterThan( 1 );
	expect( ratio ).toBeLessThanOrEqual( 4 );
	const zoomed = ( await box.boundingBox() )!;
	expect( zoomed.width / fitted.width ).toBeCloseTo( ratio, 1 );
	expect( await countNodes() ).toBe( nodes );
	await expect( page.locator( 'canvas' ) ).toHaveCount( 0 );
	await page.keyboard.press( 'Escape' );
	await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
	await expect( page.locator( 'img[src*="large"]' ) ).toHaveCount( 0 );
} );

/** What the lightbox may leave on the page: nothing. */
const readPage = ( page: Page ) =>
	page.evaluate( () => ( {
		dialogs: document.querySelectorAll( '.zenlightbox' ).length,
		children: document.body.childElementCount,
		root: document.documentElement.outerHTML.replace( />[^]*/, '>' ),
		body: document.body.outerHTML.replace( />[^]*/, '>' ),
	} ) );

test( 'the page is as before after 50 rounds', async ( { page } ) => {
	const before = await readPage( page );
	expect( before.dialogs ).toBe( 0 );
	for ( const [ name, times ] of [
		[ 'Once', 1 ],
		[ '49 times', 49 ],
	] as const ) {
		await press( page, name );
		await expect
			.poll( () => lines( page ), { timeout: 25_000 } )
			.toEqual( [ `closed ${ times }, moved ${ times * 3 }` ] );
		expect( await readPage( page ) ).toEqual( before );
	}
} );

test( 'no node and no listener is left after 50 rounds', async ( {
	page,
	browserName,
} ) => {
	test.skip(
		browserName !== 'chromium',
		'the counters need a DevTools session'
	);
	const session = await page.context().newCDPSession( page );
	await session.send( 'Performance.enable' );
	/** Collects, and tells whether the dialog of the last round is gone. */
	async function dialogIsGone() {
		await session.send( 'HeapProfiler.collectGarbage' );
		return page.evaluate(
			() =>
				(
					window as unknown as { lastDialog: WeakRef< Element > }
				 ).lastDialog.deref() === undefined
		);
	}
	/** Plays a round, waits until it is collected and gives the counts. */
	async function round( name: string, times: number ) {
		await page.evaluate(
			( text ) =>
				[ ...document.querySelectorAll( 'button' ) ]
					.find( ( { textContent } ) => textContent === text )!
					.click(),
			name
		);
		await page.waitForFunction(
			( text ) =>
				document.querySelector( '.demo-log' )!.textContent === text,
			`closed ${ times }, moved ${ times * 3 }`,
			{ timeout: 25_000 }
		);
		// One collection may come before the last task of the browser has ended.
		await expect.poll( dialogIsGone ).toBe( true );
		const { metrics } = await session.send( 'Performance.getMetrics' );
		const get = ( key: string ) =>
			metrics.find( ( metric ) => metric.name === key )!.value;
		return { nodes: get( 'Nodes' ), listeners: get( 'JSEventListeners' ) };
	}
	const first = await round( 'Once', 1 );
	const last = await round( '49 times', 49 );
	tell( 'nodes after 1 round', first.nodes );
	tell( 'nodes after 50 rounds', last.nodes );
	tell( 'listeners after 1 round', first.listeners );
	tell( 'listeners after 50 rounds', last.listeners );
	expect( last.nodes ).toBeLessThanOrEqual( first.nodes );
	expect( last.listeners ).toBeLessThanOrEqual( first.listeners );
} );
