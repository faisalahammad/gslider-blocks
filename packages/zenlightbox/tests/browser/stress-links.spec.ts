/**
 * Links that change while the lightbox is open, on demo/stress.html. The open
 * gallery has copies of its items, so it goes on as it was, and at the end focus
 * goes to a place that is still there.
 */
import type { Page } from '@playwright/test';
import { expect, test } from './helpers/base.js';

const dialog = ( page: Page ) => page.locator( 'dialog' );
const counter = ( page: Page ) => page.locator( '.zenlightbox-counter' );
const button = ( page: Page, name: string ) =>
	page.getByRole( 'button', { name, exact: true } );
const log = ( page: Page ) => page.locator( '.demo-log li' ).allTextContents();

/** Presses the button of a change, opens the first link and waits for both. */
async function openAndChange( page: Page, name: string, dialogs = 1 ) {
	await button( page, `Change ${ name }` ).click();
	await page.locator( `#${ name }-1` ).click();
	await expect
		.poll( () => log( page ) )
		.toContain( `changed, dialogs ${ dialogs }` );
	expect( ( await log( page ) )[ 0 ] ).toBe( 'open 0' );
}

/** The gallery is the one that was opened: four items in their old order. */
async function expectOldList( page: Page, name: string ) {
	await expect( counter( page ) ).toHaveText( '1 of 4' );
	for ( const number of [ 1, 2, 3, 4 ] ) {
		if ( number > 1 ) {
			await button( page, 'Next' ).click();
		}
		await expect( counter( page ) ).toHaveText( `${ number } of 4` );
		await expect(
			page.locator( '.is-current .zenlightbox-image' )
		).toHaveAttribute(
			'src',
			new RegExp( `/grid-${ number }\\.png\\?${ name }-${ number }$` )
		);
	}
}

/** Closes and gives the ID of what has focus in the event `close`. */
async function close(
	page: Page,
	how = () => button( page, 'Close' ).click()
) {
	await how();
	await expect( dialog( page ) ).toHaveCount( 0 );
	const lines = await log( page );
	expect( lines.filter( ( line ) => /^close /.test( line ) ) ).toHaveLength(
		1
	);
	return lines.find( ( line ) => line.startsWith( 'focus ' ) )?.slice( 6 );
}

test.beforeEach( ( { page } ) => page.goto( '/demo/stress.html' ) );

test( 'focus goes to the fallback when the link is removed', async ( {
	page,
} ) => {
	await openAndChange( page, 'removed' );
	expect( await close( page ) ).toBe( 'removed-title' );
	await expect( page.locator( '#removed-title' ) ).toBeFocused();

	// Without one the browser decides, and nothing is thrown.
	await openAndChange( page, 'removed-alone' );
	await close( page );
} );

test( 'focus goes to a link that was moved', async ( { page } ) => {
	await openAndChange( page, 'moved' );
	await expect( page.locator( '#moved a' ).last() ).toHaveId( 'moved-1' );
	expect( await close( page ) ).toBe( 'moved-1' );
	await expect( page.locator( '#moved a' ).last() ).toBeFocused();
} );

test( 'links that are sorted and added wait for the next click', async ( {
	page,
} ) => {
	await openAndChange( page, 'reordered' );
	await expectOldList( page, 'reordered' );
	await close( page );
	await page.locator( '#reordered-5' ).click();
	await expect( counter( page ) ).toHaveText( '5 of 7' );
	await button( page, 'Previous' ).click();
	await expect(
		page.locator( '.is-current .zenlightbox-image' )
	).toHaveAttribute( 'src', /\?reordered-1$/ );
} );

test( 'copies in place of the links change nothing', async ( { page } ) => {
	// Marks the links of now: a copy does not have the mark.
	await page
		.locator( '#copied a' )
		.evaluateAll( ( links ) =>
			links.forEach( ( link ) => Object.assign( link, { isOld: true } ) )
		);
	await openAndChange( page, 'copied' );
	expect(
		await page
			.locator( '#copied a' )
			.evaluateAll( ( links ) =>
				links.map( ( link ) => 'isOld' in link )
			)
	).toEqual( [ false, false, false, false ] );
	await expectOldList( page, 'copied' );
	expect( await close( page ) ).toBe( 'copied-title' );
	// The next click finds the copies.
	await page.locator( '#copied-2' ).click();
	await expect( counter( page ) ).toHaveText( '2 of 4' );
} );

for ( const [ what, name ] of [
	[ 'emptied', 'emptied' ],
	[ 'removed from the page', 'detached' ],
] as const ) {
	test( `moves and closes when the container is ${ what }`, async ( {
		page,
	} ) => {
		for ( const how of [
			() => button( page, 'Close' ).click(),
			() => page.keyboard.press( 'Escape' ),
			// Beside the image, under the row of buttons.
			() => page.mouse.click( 30, 700 ),
		] ) {
			await page.goto( '/demo/stress.html' );
			await openAndChange( page, name );
			await expect( page.locator( `#${ name } a` ) ).toHaveCount( 0 );
			await expectOldList( page, name );
			expect( await close( page, how ) ).toBe( `${ name }-title` );
			await expect( page.locator( '.zenlightbox' ) ).toHaveCount( 0 );
		}
	} );
}

test( 'a shorter list during a move shows its last item', async ( {
	page,
} ) => {
	await openAndChange( page, 'shortened' );
	await expect( counter( page ) ).toHaveText( '2 of 2' );
	await expect(
		page.locator( '.is-current .zenlightbox-image' )
	).toHaveAttribute( 'src', /\?shortened-2$/ );
	// Longer than the move that was under way.
	await page.waitForTimeout( 2500 );
	const lines = await log( page );
	expect( lines ).toContain( 'changed, dialogs 1' );
	// `change` may come after goTo() has returned, so that line has no place.
	expect(
		lines.filter( ( line ) => ! line.startsWith( 'changed' ) )
	).toEqual( [ 'open 0', 'change 3', 'moving 3', 'change 1', 'shortened' ] );
	await expect( counter( page ) ).toHaveText( '2 of 2' );
	expect( await close( page ) ).toBe( 'shortened-1' );
} );

test( 'an empty list closes', async ( { page } ) => {
	await openAndChange( page, 'cleared' );
	expect( await close( page, async () => {} ) ).toBe( 'cleared-1' );
	expect( await log( page ) ).toEqual( [
		'open 0',
		'changed, dialogs 1',
		'close 0',
		'focus cleared-1',
	] );
} );

test( 'destroy() takes the dialog away at once, and links are links', async ( {
	page,
} ) => {
	// No dialog in the same moment: it did not wait for a fade.
	await openAndChange( page, 'destroyed', 0 );
	expect( await close( page, async () => {} ) ).toBe( 'destroyed-1' );
	await page.locator( '#destroyed-2' ).click();
	await expect( page ).toHaveURL( /\/grid-2\.png\?destroyed-2$/ );
} );
