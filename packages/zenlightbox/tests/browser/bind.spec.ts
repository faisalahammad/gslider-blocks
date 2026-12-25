/** Links of a page that open the lightbox through bindGallery(). */
import type { Page } from '@playwright/test';
import type {} from '../../src/global.js';
import { expect, test } from './helpers/base.js';

const dialog = ( page: Page ) => page.locator( 'dialog' );
const FILE = /\/grid-1\.png$/;

test.beforeEach( ( { page } ) => page.goto( '/demo/index.html' ) );

test( 'a click opens, and the page stays', async ( { page } ) => {
	const { href } = new URL( page.url() );
	await page.locator( '#image-link' ).click();
	await expect( dialog( page ) ).toBeVisible();
	expect( page.url() ).toBe( href );
} );

test( 'Enter opens, and focus is back on the link', async ( { page } ) => {
	const link = page.locator( '#slider a' ).first();
	await link.focus();
	await page.keyboard.press( 'Enter' );
	await expect( dialog( page ) ).toBeVisible();
	await page.keyboard.press( 'Escape' );
	await expect( dialog( page ) ).toHaveCount( 0 );
	await expect( link ).toBeFocused();
} );

test( 'a click with Ctrl or Cmd is left to the browser', async ( { page } ) => {
	const prevented = await page.locator( '#image-link' ).evaluate( ( node ) =>
		[ 'ctrlKey', 'metaKey' ].map( ( key ) => {
			const event = new MouseEvent( 'click', {
				bubbles: true,
				cancelable: true,
				[ key ]: true,
			} );
			let isPrevented = true;
			window.addEventListener(
				'click',
				() => {
					isPrevented = event.defaultPrevented;
					// No second tab for this test.
					event.preventDefault();
				},
				{ once: true }
			);
			node.dispatchEvent( event );
			return isPrevented;
		} )
	);
	expect( prevented ).toEqual( [ false, false ] );
	await expect( dialog( page ) ).toHaveCount( 0 );
} );

test( 'a link outside opens its file', async ( { page } ) => {
	await page.evaluate( () => {
		const link = document.createElement( 'a' );
		link.id = 'outside';
		link.href = '/tests/fixtures/grid-1.png';
		link.textContent = 'Outside';
		document.querySelector( 'h1' )!.after( link );
	} );
	await page.locator( '#outside' ).click();
	await expect( page ).toHaveURL( FILE );
} );

test( 'a link that comes later is in the gallery', async ( { page } ) => {
	await page.evaluate( () => {
		const root = document.createElement( 'div' );
		root.id = 'later';
		root.setAttribute( 'data-zenlightbox', '' );
		document.querySelector( 'h1' )!.after( root );
		const binding = window.ZenLightbox.bindGallery( root );
		Object.assign( window, { binding } );
		for ( const number of [ 1, 2, 1 ] ) {
			const link = document.createElement( 'a' );
			link.href = `/tests/fixtures/grid-${ number }.png`;
			link.textContent = `Grid ${ number } `;
			root.append( link );
		}
	} );
	const links = page.locator( '#later a' );
	await links.last().click();
	// The third is a copy of the first.
	await expect( page.locator( '.zenlightbox-slide' ) ).toHaveCount( 2 );
	await page.keyboard.press( 'Escape' );
	await expect( dialog( page ) ).toHaveCount( 0 );
	await expect( links.last() ).toBeFocused();
	await page.evaluate( () =>
		(
			window as unknown as { binding: { destroy: () => void } }
		 ).binding.destroy()
	);
	await links.first().click();
	await expect( page ).toHaveURL( FILE );
} );
