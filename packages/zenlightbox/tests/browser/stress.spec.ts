/**
 * Galleries on a difficult day, on demo/stress.html: one bad source must leave
 * the rest of its gallery usable.
 */
import type { Page } from '@playwright/test';
import { expect, expectFailures, test } from './helpers/base.js';
import { recordRequests } from './helpers/requests.js';
import {
	cut,
	drop,
	fail,
	failOnce,
	hang,
	slow,
	wrongType,
} from './helpers/routes.js';

const source = ( name: string ) => `/demo/sources/${ name }`;
const grid = ( number: number ) => `/tests/fixtures/grid-${ number }.png`;

const button = ( page: Page, name: string ) =>
	page.getByRole( 'button', { name, exact: true } );
const current = ( page: Page, name: string ) =>
	page.locator( `.is-current .zenlightbox-${ name }` );
const slide = ( page: Page ) => page.locator( '.zenlightbox-slide.is-current' );

/** The events so far, or those of one item. */
const log = async ( page: Page, index?: number ) =>
	( await page.locator( '.demo-log li' ).allTextContents() ).filter(
		( line ) =>
			index === undefined || line.split( ' ' )[ 1 ] === `${ index }`
	);

/**
 * Opens a gallery of the page, whose own file gets its answer from `handler`.
 * Returns the paths of the files that were asked for since then.
 */
async function open(
	page: Page,
	name: string,
	handler?: Parameters< Page[ 'route' ] >[ 1 ]
) {
	if ( handler ) {
		await page.route( `**${ source( name ) }`, handler );
	}
	const { requests } = recordRequests( page );
	await button( page, name ).click();
	return () =>
		requests
			.filter( ( { type } ) => type === 'image' )
			.map( ( { url } ) => new URL( url ).pathname );
}

/** The arrows go to the item beside `index` and back, and the button closes. */
async function leave( page: Page, index = 0 ) {
	const [ there, back ] = index
		? [ 'Previous', 'Next' ]
		: [ 'Next', 'Previous' ];
	const beside = index ? index - 1 : 1;
	for ( const [ arrow, at ] of [
		[ there!, beside ],
		[ back!, index ],
	] as const ) {
		await button( page, arrow ).click();
		await expect
			.poll( async () =>
				( await log( page ) )
					.filter( ( line ) => line.startsWith( 'change' ) )
					.at( -1 )
			)
			.toBe( `change ${ at }` );
	}
	await button( page, 'Close' ).click();
	await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
	expect( ( await log( page ) ).at( -1 ) ).toBe( `close ${ index }` );
}

async function expectError( page: Page, reason: string ) {
	await expect( slide( page ) ).toHaveClass( /is-error/ );
	await expect( current( page, 'error-text' ) ).toHaveText(
		'This item could not be loaded.'
	);
	await expect( button( page, 'Try again' ) ).toBeVisible();
	await expect( current( page, 'loader' ) ).toHaveCount( 0 );
	expect( await log( page, 0 ) ).toEqual( [ `error 0 ${ reason }` ] );
}

async function expectImage( page: Page ) {
	await expect( slide( page ) ).toHaveClass( /is-loaded/ );
	await expect( slide( page ) ).not.toHaveClass( /is-error/ );
	await expect( current( page, 'image' ) ).toHaveCSS( 'opacity', '1' );
	expect(
		await current( page, 'image' ).evaluate(
			( image ) => ( image as HTMLImageElement ).naturalWidth
		)
	).toBeGreaterThan( 0 );
}

/** Each file once, and none outside the window: the item and the next one. */
const expectRequests = ( files: () => string[], expected: string[] ) =>
	expect.poll( files ).toEqual( expected );

test.describe( 'with the time of the page', () => {
	test.beforeEach( ( { page } ) => page.goto( '/demo/stress.html' ) );

	test( 'no answer ends in an error after the timeout', async ( {
		page,
	} ) => {
		const files = await open( page, 'never.png', hang() );
		await expect( current( page, 'loader' ) ).toBeVisible();
		await expectError( page, 'timeout' );
		await expectRequests( files, [ source( 'never.png' ), grid( 2 ) ] );
		await leave( page );
	} );

	for ( const [ what, name, reason, handler ] of [
		[ 'no answer for a video', 'never.mp4', 'timeout', hang() ],
		[ 'a missing video', 'missing.mp4', 'network', fail( 404 ) ],
		[ 'a video whose connection breaks', 'dropped.mp4', 'network', drop() ],
	] as const ) {
		test( `${ what } gives the error state`, async ( { page } ) => {
			expectFailures( source( name ) );
			await open( page, name, handler );
			await expectError( page, reason );
			await leave( page );
		} );
	}

	test( 'a missing thumbnail leaves its button its name', async ( {
		page,
	} ) => {
		const name = 'thumb.png';
		expectFailures( source( name ) );
		const files = await open( page, name, fail( 404 ) );
		await expectImage( page );
		await expect.poll( files ).toContain( source( name ) );
		const thumbnail = button( page, 'Image 1 of 3: Grid 1' );
		await expect( thumbnail ).toBeVisible();
		await expect( thumbnail.locator( 'img' ) ).toHaveCount( 0 );
		expect( await log( page, 0 ) ).toEqual( [ 'load 0' ] );
		await leave( page );
	} );

	test( 'a slow file is shown when it comes', async ( { page } ) => {
		const files = await open( page, 'slow.png', slow( 3000 ) );
		const loader = current( page, 'loader' );
		await expect( loader ).toBeVisible();
		// It must not speak each time that a file takes a moment.
		expect(
			await loader.evaluate(
				( node ) =>
					node.closest( '[role="status"], [aria-live]' ) === null
			)
		).toBe( true );
		// The neighbours wait for it.
		expect( files() ).toEqual( [ source( 'slow.png' ) ] );
		await expectImage( page );
		await expect( loader ).toHaveCount( 0 );
		expect( await log( page, 0 ) ).toEqual( [ 'load 0' ] );
		await expectRequests( files, [ source( 'slow.png' ), grid( 2 ) ] );
		await leave( page );
	} );

	for ( const [ what, name, handler ] of [
		[ 'a missing file', 'missing.png', fail( 404 ) ],
		[ 'a broken connection', 'dropped.png', drop() ],
	] as const ) {
		test( `${ what } gives the error state`, async ( { page } ) => {
			expectFailures( source( name ) );
			// The region comes with the dialog.
			await page.evaluate( () => {
				const spoken: string[] = [];
				Object.assign( window, { spoken } );
				new MutationObserver( () => {
					const text =
						document.querySelector( '[aria-live]' )?.textContent;
					if ( text && text !== spoken.at( -1 ) ) {
						spoken.push( text );
					}
				} ).observe( document.body, {
					childList: true,
					characterData: true,
					subtree: true,
				} );
			} );
			const files = await open( page, name, handler );
			await expectError( page, 'network' );
			await expectRequests( files, [ source( name ), grid( 2 ) ] );
			// Longer than the pause before a text is said.
			await page.waitForTimeout( 400 );
			expect(
				await page.evaluate(
					() => ( window as unknown as { spoken: string[] } ).spoken
				)
			).toEqual( [ 'Image 1 of 3: This item could not be loaded.' ] );
			await page.keyboard.press( 'Tab' );
			await expect( button( page, 'Try again' ) ).toBeFocused();
			await leave( page );
		} );
	}

	test( 'a web page in place of the image is not shown', async ( {
		page,
	} ) => {
		const files = await open( page, 'page.png', wrongType() );
		await expectError( page, 'network' );
		await expect( page.locator( '#foreign' ) ).toHaveCount( 0 );
		expect( await page.evaluate( () => 'foreign' in window ) ).toBe(
			false
		);
		await expectRequests( files, [ source( 'page.png' ), grid( 2 ) ] );
		await leave( page );
	} );

	test( 'half an image does not load for ever', async ( { page } ) => {
		const files = await open( page, 'cut.png', cut( 'grid-1.png' ) );
		// A browser may show the half that came.
		await expect( slide( page ) ).toHaveClass( /is-(loaded|error)/ );
		await expect( slide( page ) ).not.toHaveClass( /is-loading/ );
		expect( ( await log( page, 0 ) ).join() ).toMatch(
			/^(load 0|error 0 (network|timeout))$/
		);
		await expectRequests( files, [ source( 'cut.png' ), grid( 2 ) ] );
		await leave( page );
	} );

	test( 'another try shows a file that failed once', async ( { page } ) => {
		const name = 'once.png';
		expectFailures( source( name ) );
		const files = await open( page, name, failOnce( 'grid-1.png' ) );
		await expectError( page, 'network' );
		await expectRequests( files, [ source( name ), grid( 2 ) ] );
		await button( page, 'Try again' ).click();
		await expectImage( page );
		expect( await log( page, 0 ) ).toEqual( [
			'error 0 network',
			'load 0',
		] );
		await expectRequests( files, [
			source( name ),
			grid( 2 ),
			source( name ),
		] );
		await leave( page );
	} );

	test( 'a neighbour without an answer holds up nobody', async ( {
		page,
	} ) => {
		const files = await open( page, 'second.png', hang() );
		await expectImage( page );
		await expectRequests( files, [ grid( 1 ), source( 'second.png' ) ] );
		expect(
			await page.evaluate( () =>
				(
					window as unknown as {
						lightbox: { goTo( index: number ): boolean };
					}
				 ).lightbox.goTo( 2 )
			)
		).toBe( true );
		await expect
			.poll( () => log( page ) )
			.toEqual( [ 'load 0', 'change 2', 'load 2' ] );
		await expectImage( page );
		await expectRequests( files, [
			grid( 1 ),
			source( 'second.png' ),
			grid( 3 ),
		] );
		await leave( page, 2 );
	} );

	test( 'refused addresses keep their place and are not asked for', async ( {
		page,
	} ) => {
		const files = await open( page, 'refused' );
		await expectImage( page );
		for ( const index of [ 1, 2, 3, 4 ] ) {
			await button( page, 'Next' ).click();
			await expect
				.poll( () => log( page, index ) )
				.toContain( `change ${ index }` );
			await expect( page.locator( '.zenlightbox-counter' ) ).toHaveText(
				`${ index + 1 } of 5`
			);
			if ( index % 2 ) {
				await expect( slide( page ) ).toHaveClass( /is-error/ );
				// The same address cannot end in another way.
				await expect( button( page, 'Try again' ) ).toHaveCount( 0 );
				expect( await log( page, index ) ).toContain(
					`error ${ index } invalid`
				);
			} else {
				await expectImage( page );
			}
		}
		await expectRequests( files, [ grid( 1 ), grid( 2 ), grid( 3 ) ] );
		await leave( page, 4 );
	} );
} );

test.describe( 'with a clock of the test', () => {
	test.beforeEach( async ( { page } ) => {
		await page.clock.install( { time: 0 } );
		await page.goto( '/demo/stress.html' );
		await page.clock.pauseAt( 60_000 );
	} );

	test( 'the timeout is 20 seconds without the option', async ( {
		page,
	} ) => {
		await open( page, 'default.png', hang() );
		await page.clock.fastForward( 19_000 );
		// The indicator has a timer too: the clock does move them.
		await expect( current( page, 'loader' ) ).toBeVisible();
		expect( await log( page ) ).toEqual( [] );
		await page.clock.fastForward( 1000 );
		await expectError( page, 'timeout' );
		await page.clock.resume();
		await leave( page );
	} );

	test( 'nothing is told after a close during a load', async ( { page } ) => {
		const files = await open( page, 'never.png', hang() );
		await page.clock.fastForward( 500 );
		await expect( current( page, 'loader' ) ).toBeVisible();
		await button( page, 'Close' ).click();
		await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
		await page.clock.fastForward( 2000 );
		expect( await log( page ) ).toEqual( [ 'close 0' ] );
		expect( files() ).toEqual( [ source( 'never.png' ) ] );
	} );
} );
