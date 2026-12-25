/**
 * Slow and broken images in a real browser: the indicator, the error state and
 * another try.
 */
import type { Page } from '@playwright/test';
import type {} from '../../src/global.js';
import { expect, expectFailures, test } from './helpers/base.js';

const file = ( number: number ) => `/tests/fixtures/grid-${ number }.png`;
const FIRST = file( 1 );

/** Opens three images and writes their events to `log`. */
const open = (
	page: Page,
	options: {
		loadTimeout?: number;
		labels?: { error: string; retry: string };
	} = {}
) =>
	page.evaluate(
		( [ given, sources ] ) => {
			const log: string[] = [];
			const lightbox = window.ZenLightbox.createLightbox( {
				items: sources.map( ( src ) => ( { src } ) ),
				preload: 0,
				...given,
			} );
			Object.assign( window, { lightbox, log } );
			lightbox.on( 'change', ( { detail } ) => {
				log.push( `change ${ detail.index } ${ detail.cause }` );
			} );
			lightbox.on( 'load', ( { detail } ) => {
				log.push( `load ${ detail.index }` );
			} );
			lightbox.on( 'error', ( { detail } ) => {
				log.push( `error ${ detail.index } ${ detail.reason }` );
			} );
			return lightbox.open();
		},
		[ options, [ 1, 2, 3 ].map( file ) ] as const
	);
const log = ( page: Page ) =>
	page.evaluate( () => ( window as unknown as { log: string[] } ).log );
const current = ( page: Page, name: string ) =>
	page.locator( `.is-current .zenlightbox-${ name }` );
const retry = ( page: Page ) =>
	page.getByRole( 'button', { name: 'Try again' } );

/** Refuses the first `times` requests for the first file. Counts them all. */
async function refuse( page: Page, times = Infinity ) {
	expectFailures( FIRST );
	const requests: string[] = [];
	await page.route( `**${ FIRST }`, ( route ) => {
		requests.push( route.request().url() );
		return requests.length > times ? route.continue() : route.abort();
	} );
	return requests;
}

test.beforeEach( ( { page } ) => page.goto( '/demo/index.html' ) );

test( 'a slow image shows the indicator first', async ( { page } ) => {
	await page.route( `**${ FIRST }`, async ( route ) => {
		await new Promise( ( done ) => setTimeout( done, 1000 ) );
		await route.continue();
	} );
	await open( page );
	const loader = page.getByRole( 'img', { name: 'Loading' } );
	await expect( loader ).toBeVisible();
	const { x, y, width, height } = ( await current( page, 'loader' ).evaluate(
		( node ) => {
			// The box without its turn.
			const { offsetLeft, offsetTop, offsetWidth, offsetHeight } =
				node as HTMLElement;
			const stage = node.closest( '.zenlightbox-slide' )!;
			return {
				x: offsetLeft + offsetWidth / 2 - stage.clientWidth / 2,
				y: offsetTop + offsetHeight / 2 - stage.clientHeight / 2,
				width: offsetWidth,
				height: offsetHeight,
			};
		}
	) )!;
	expect( [ width, height ] ).toEqual( [ 32, 32 ] );
	expect( Math.abs( x ) ).toBeLessThanOrEqual( 1 );
	expect( Math.abs( y ) ).toBeLessThanOrEqual( 1 );
	await expect( current( page, 'image' ) ).toHaveCSS( 'opacity', '1' );
	await expect( loader ).toHaveCount( 0 );
	expect( await log( page ) ).toEqual( [ 'load 0' ] );
} );

test( 'a press asks for the file once more', async ( { page } ) => {
	const requests = await refuse( page, 1 );
	await open( page );
	await expect( current( page, 'error-text' ) ).toHaveText(
		'This item could not be loaded.'
	);
	await retry( page ).click();
	await expect( current( page, 'image' ) ).toHaveCSS( 'opacity', '1' );
	await expect( current( page, 'error' ) ).toHaveCount( 0 );
	expect( await log( page ) ).toEqual( [ 'error 0 network', 'load 0' ] );
	expect( requests ).toHaveLength( 2 );
	expect( requests[ 0 ] ).toBe( requests[ 1 ] );
} );

test( 'focus stays in the dialog after the press', async ( { page } ) => {
	await refuse( page );
	await open( page );
	await expect( retry( page ) ).toBeVisible();
	// In the order of the page: the item is before the Close button.
	await page.keyboard.press( 'Tab' );
	await expect( retry( page ) ).toBeFocused();
	await page.keyboard.press( 'Enter' );
	await expect
		.poll( () => log( page ) )
		.toEqual( [ 'error 0 network', 'error 0 network' ] );
	await expect( page.locator( 'dialog' ) ).toBeFocused();
	await page.keyboard.press( 'Tab' );
	expect(
		await page.evaluate( () => {
			const { activeElement } = document;
			return (
				activeElement?.tagName === 'BUTTON' &&
				!! activeElement.closest( 'dialog' )
			);
		} )
	).toBe( true );
} );

test( 'a file that never comes ends in the error state', async ( { page } ) => {
	// No answer at all. The library stops the request.
	await page.route( `**${ FIRST }`, () => {} );
	await open( page, { loadTimeout: 1000 } );
	await expect( current( page, 'loader' ) ).toBeVisible();
	await expect( retry( page ) ).toBeVisible();
	await expect( current( page, 'loader' ) ).toHaveCount( 0 );
	expect( await log( page ) ).toEqual( [ 'error 0 timeout' ] );
	await page.unrouteAll( { behavior: 'ignoreErrors' } );
} );

for ( const way of [ 'drag', 'api' ] as const ) {
	test( `the error state can be left, ${ way }`, async ( { page } ) => {
		await refuse( page );
		await open( page );
		const text = ( await current( page, 'error-text' ).boundingBox() )!;
		if ( way === 'drag' ) {
			// A press on the message closes nothing, and a drag from it moves.
			await current( page, 'error-text' ).click();
			// Over more than half of the stage, so a slow one moves too.
			await page.mouse.move( text.x + text.width - 5, text.y + 5 );
			await page.mouse.down();
			await page.mouse.move( 5, text.y + 5, { steps: 20 } );
			await page.mouse.up();
		} else {
			await page.evaluate( () =>
				(
					window as unknown as {
						lightbox: { goTo( index: number ): boolean };
					}
				 ).lightbox.goTo( 1 )
			);
		}
		await expect
			.poll( () => log( page ) )
			.toEqual( [ 'error 0 network', `change 1 ${ way }`, 'load 1' ] );
	} );
}

test( 'the button is large and round at its ends, also in a theme', async ( {
	page,
} ) => {
	await refuse( page );
	await page.addStyleTag( {
		content:
			'button { min-width: 0; height: 20px; min-height: 0; padding: 0; border-radius: 0; display: none } p { margin: 40px; color: red } svg { width: 5px }',
	} );
	await open( page );
	const box = ( await retry( page ).boundingBox() )!;
	expect( box.height ).toBeGreaterThanOrEqual( 44 );
	expect( box.width ).toBeGreaterThan( box.height );
	await expect( retry( page ) ).toHaveCSS( 'border-radius', '22px' );
	await expect( retry( page ) ).toHaveCSS(
		'border-color',
		'rgba(255, 255, 255, 0.5)'
	);
	await expect( current( page, 'error-text' ) ).toHaveCSS( 'margin', '0px' );
	await expect( current( page, 'error-text' ) ).toHaveCSS(
		'color',
		'rgb(255, 255, 255)'
	);
} );

test( 'a long message stays inside a small window', async ( { page } ) => {
	await page.setViewportSize( { width: 320, height: 480 } );
	await refuse( page );
	await open( page, {
		labels: {
			error: 'Donaudampfschifffahrtsgesellschaftskapitän '.repeat( 3 ),
			retry: 'Noch einmal versuchen, dieses Bild zu laden',
		},
	} );
	const block = current( page, 'error' );
	await expect( block ).toBeVisible();
	const { x, y, width, height } = ( await block.boundingBox() )!;
	expect( x ).toBeGreaterThanOrEqual( 16 );
	expect( x + width ).toBeLessThanOrEqual( 304 );
	expect( y ).toBeGreaterThanOrEqual( 0 );
	expect( y + height ).toBeLessThanOrEqual( 480 );
	expect(
		await block.evaluate( ( node ) =>
			[ ...node.children ].every( ( child ) => {
				const { left, right } = child.getBoundingClientRect();
				return left >= 16 && right <= 304;
			} )
		)
	).toBe( true );
} );
