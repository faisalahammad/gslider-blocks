/** The three ways a page can call the library, on demo/calls.html. */
import type { Locator, Page } from '@playwright/test';
import { expect, test } from './helpers/base.js';

const dialog = ( page: Page ) => page.locator( 'dialog.zenlightbox[open]' );
const link = ( page: Page, list: string, name: string ) =>
	page.locator( list ).getByRole( 'link', { name, exact: true } );
const press = ( page: Page, name: string ) =>
	page.getByRole( 'button', { name, exact: true } ).click();

/** Presses, and checks the file and the position of what opened. */
async function open( page: Page, opener: Locator, file: string, at: string ) {
	await opener.click();
	await expect( dialog( page ) ).toBeVisible();
	await expect(
		page.locator( '.is-current img.zenlightbox-image' )
	).toHaveAttribute( 'src', new RegExp( `/${ file }$` ) );
	await expect( page.locator( '.zenlightbox-counter' ) ).toHaveText( at );
}

async function close( page: Page, opener: Locator ) {
	await page.keyboard.press( 'Escape' );
	await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
	await expect( opener ).toBeFocused();
}

test.describe( 'with the library', () => {
	test.beforeEach( ( { page } ) => page.goto( '/demo/calls.html' ) );

	test( 'links in the page open, one gallery for each group', async ( {
		page,
	} ) => {
		const second = link( page, '#gallery', 'Grid 2' );
		await open( page, second, 'grid-2.png', '2 of 3' );
		await close( page, second );

		const day = link( page, '#groups', 'Day 3' );
		await open( page, day, 'grid-3.png', '3 of 3' );
		await expect( page.locator( '.zenlightbox-caption-text' ) ).toHaveText(
			'The way home'
		);
		await close( page, day );

		const view = link( page, '#groups', 'The view' );
		await open( page, view, 'wide.png', '2 of 2' );
		await close( page, view );
	} );

	test( 'links that change are followed with no further call', async ( {
		page,
	} ) => {
		const first = link( page, '#changing', 'Image 1' );
		await open( page, first, 'grid-1.png', '1 of 2' );
		await close( page, first );

		await press( page, 'Add an image' );
		const added = link( page, '#changing', 'Image 3' );
		await open( page, added, 'grid-3.png\\?3', '3 of 3' );
		await close( page, added );

		await press( page, 'Copy the first image' );
		await expect( first ).toHaveCount( 2 );
		await open( page, first.last(), 'grid-1.png', '1 of 3' );
		await close( page, first.last() );
	} );

	test( 'links in another order are items in that order', async ( {
		page,
	} ) => {
		await press( page, 'Add an image' );
		await press( page, 'Reverse the order' );
		for ( const [ name, file, at ] of [
			[ 'Image 3', 'grid-3.png\\?3', '1 of 3' ],
			[ 'Image 1', 'grid-1.png', '3 of 3' ],
		] as const ) {
			const opener = link( page, '#changing', name );
			await open( page, opener, file, at );
			await close( page, opener );
		}
	} );

	test( 'links with attributes of the page open the right file', async ( {
		page,
	} ) => {
		const table = link( page, '#products', 'Table' );
		await open( page, table, 'grid-4.png', '2 of 2' );
		await expect( page.locator( '.zenlightbox-caption-text' ) ).toHaveText(
			'Seen from above'
		);
		await close( page, table );
	} );

	test( 'a list in code opens at the item that the page names', async ( {
		page,
	} ) => {
		const button = page.locator( '#open' );
		await open( page, button, 'grid-3.png', '3 of 3' );
		await expect( button ).toHaveAttribute( 'data-demo-opened', 'true' );
		await close( page, button );
	} );
} );

test.describe( 'without scripts', () => {
	test.use( { javaScriptEnabled: false } );

	test( 'a link opens its file', async ( { page } ) => {
		await page.goto( '/demo/calls.html' );
		await link( page, '#gallery', 'Grid 2' ).click();
		await expect( page ).toHaveURL( /\/tests\/fixtures\/grid-2\.png$/ );
	} );
} );
