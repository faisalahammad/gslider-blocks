/**
 * Fullscreen in a real browser. Escape is not in here: the browser itself takes
 * that key, and one sent by the test does not pass there.
 */
import type { Page } from '@playwright/test';
import type {} from '../../src/global.js';
import { expect, test } from './helpers/base.js';

const button = ( page: Page, name: string ) =>
	page.getByRole( 'button', { name, exact: true } );
/** The class of the element that fills the screen. */
const filled = ( page: Page ) =>
	page.evaluate( () => document.fullscreenElement?.className ?? null );

test.beforeEach( async ( { page } ) => {
	await page.goto( '/demo/index.html' );
} );

test( 'fills the screen and comes back', async ( { page } ) => {
	await page.click( '#open' );
	await button( page, 'Enter fullscreen' ).click();
	await expect( button( page, 'Exit fullscreen' ) ).toBeFocused();
	expect( await filled( page ) ).toBe( 'zenlightbox-wrapper' );
	await expect( page.locator( 'dialog' ) ).toHaveClass( /is-fullscreen/ );
	// What the visitor sees and presses there is the lightbox.
	const isOnTop = await page
		.locator( '.zenlightbox-close' )
		.evaluate( ( node ) => {
			const { x, y, width, height } = node.getBoundingClientRect();
			return node.contains(
				document.elementFromPoint( x + width / 2, y + height / 2 )
			);
		} );
	expect( isOnTop ).toBe( true );
	await button( page, 'Exit fullscreen' ).click();
	await expect( button( page, 'Enter fullscreen' ) ).toBeFocused();
	expect( await filled( page ) ).toBeNull();
	await expect( page.locator( 'dialog' ) ).toBeVisible();
} );

test( 'follows a fullscreen that is left from outside', async ( { page } ) => {
	await page.click( '#open' );
	await button( page, 'Enter fullscreen' ).click();
	await expect( button( page, 'Exit fullscreen' ) ).toBeVisible();
	await page.evaluate( () => document.exitFullscreen() );
	await expect( button( page, 'Enter fullscreen' ) ).toBeVisible();
	await expect( page.locator( 'dialog' ) ).not.toHaveClass( /is-fullscreen/ );
} );

test( 'leaves fullscreen when it closes', async ( { page } ) => {
	await page.click( '#open' );
	await button( page, 'Enter fullscreen' ).click();
	await expect( button( page, 'Exit fullscreen' ) ).toBeVisible();
	await page.click( '.zenlightbox-close' );
	await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
	await expect.poll( () => filled( page ) ).toBeNull();
	await expect( page.locator( '#open' ) ).toBeFocused();
} );

test( 'has no button where the browser has no fullscreen', async ( {
	page,
} ) => {
	await page.evaluate( () =>
		Object.defineProperty( Document.prototype, 'fullscreenEnabled', {
			get: () => false,
		} )
	);
	await page.click( '#open' );
	await expect( page.locator( '.zenlightbox-close' ) ).toBeVisible();
	await expect(
		page.locator( '[data-zenlightbox-button="fullscreen"]' )
	).toHaveCount( 0 );
} );

test( 'the keys work after a press on the image', async ( { page } ) => {
	await page.evaluate( () => {
		window.ZenLightbox.createLightbox( {
			items: [ 1, 2 ].map( ( number ) => ( {
				src: `/tests/fixtures/grid-${ number }.png`,
			} ) ),
			fullscreen: true,
			zoom: false,
		} ).open();
	} );
	await button( page, 'Enter fullscreen' ).click();
	await expect( button( page, 'Exit fullscreen' ) ).toBeVisible();
	// It takes focus from the button, and Firefox gives the dialog none here.
	await page.mouse.click( 640, 400 );
	await expect( page.locator( ':focus' ) ).toHaveClass( /zenlightbox/ );
	await expect( button( page, 'Exit fullscreen' ) ).not.toBeFocused();
	await page.keyboard.press( 'ArrowRight' );
	await expect(
		page.locator( '.zenlightbox-slide.is-current' )
	).toHaveAttribute( 'data-zenlightbox-index', '1' );
	expect( await filled( page ) ).toBe( 'zenlightbox-wrapper' );
} );
