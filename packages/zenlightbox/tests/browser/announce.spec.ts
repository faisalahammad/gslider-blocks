/** What a visitor sees and hears about the position. */
import type { Page } from '@playwright/test';
import type {} from '../../src/global.js';
import { expect, expectFailures, test } from './helpers/base.js';

/** Opens four images and writes down every text of the live region. */
const open = ( page: Page ) =>
	page.evaluate( () => {
		const lightbox = window.ZenLightbox.createLightbox( {
			items: [ 1, 2, 3, 4 ].map( ( number ) => ( {
				src: `/tests/fixtures/grid-${ number }.png`,
				alt: `Grid ${ number }`,
			} ) ),
		} );
		lightbox.open();
		const writes: string[] = [];
		const region = document.querySelector( '.zenlightbox-live' )!;
		new MutationObserver( () =>
			writes.push( region.textContent! )
		).observe( region, { childList: true, characterData: true } );
		Object.assign( window, { lightbox, writes } );
	} );

type Opened = Window & {
	lightbox: ReturnType< typeof window.ZenLightbox.createLightbox >;
	writes: string[];
};
const read = ( page: Page ) =>
	page.evaluate( () => {
		const { lightbox, writes } = window as unknown as Opened;
		return { index: lightbox.index, writes };
	} );
const counter = ( page: Page ) => page.locator( '.zenlightbox-counter' );

test.beforeEach( ( { page } ) => page.goto( '/demo/index.html' ) );

test( 'says one sentence for several quick moves', async ( { page } ) => {
	await open( page );
	await expect( counter( page ) ).toHaveText( '1 of 4' );
	// Longer than the delay: nothing is said at open.
	await page.waitForTimeout( 400 );
	expect( ( await read( page ) ).writes ).toEqual( [] );
	await Promise.all(
		Array.from( { length: 3 }, () => page.keyboard.press( 'ArrowRight' ) )
	);
	await expect( page.locator( '.zenlightbox-live' ) ).not.toBeEmpty();
	await page.waitForTimeout( 400 );
	const { index, writes } = await read( page );
	expect( index ).toBeGreaterThan( 0 );
	expect( writes ).toEqual( [
		`Image ${ index + 1 } of 4: Grid ${ index + 1 }`,
	] );
	await expect( counter( page ) ).toHaveText( `${ index + 1 } of 4` );
} );

test( 'has one live region, which nobody sees', async ( { page } ) => {
	await open( page );
	const dialog = page.getByRole( 'dialog' );
	await expect(
		dialog.locator(
			'[aria-live], [role="alert"], [role="status"], [role="log"]'
		)
	).toHaveCount( 1 );
	const region = dialog.locator( '.zenlightbox-live' );
	const box = ( await region.boundingBox() )!;
	expect( [ box.width, box.height ] ).toEqual( [ 1, 1 ] );
	await expect( region ).toHaveCSS( 'clip-path', 'inset(50%)' );
	await expect(
		dialog.getByRole( 'group', { name: 'Image 1 of 4' } )
	).toHaveCount( 1 );
	await expect( counter( page ) ).toHaveAttribute( 'aria-hidden', 'true' );
} );

test( 'puts the counter level with the close button', async ( { page } ) => {
	await open( page );
	const middle = async ( selector: string ) => {
		const box = ( await page.locator( selector ).boundingBox() )!;
		return box.y + box.height / 2;
	};
	expect( await middle( '.zenlightbox-counter' ) ).toBeCloseTo(
		await middle( '.zenlightbox-close' ),
		0
	);
} );

test( 'leaves nothing after the close', async ( { page } ) => {
	await open( page );
	await page.keyboard.press( 'Escape' );
	await expect( page.locator( '.zenlightbox' ) ).toHaveCount( 0 );
	await expect( counter( page ) ).toHaveCount( 0 );
} );

test( 'says that the current item failed', async ( { page } ) => {
	const address = '/tests/fixtures/grid-1.png';
	expectFailures( address );
	await page.route( `**${ address }`, ( route ) => route.abort() );
	await open( page );
	await expect( page.locator( '.zenlightbox-live' ) ).toHaveText(
		'Image 1 of 4: This item could not be loaded.'
	);
	expect( ( await read( page ) ).writes ).toHaveLength( 1 );
} );
