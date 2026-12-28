/** The controls that fade: what is seen, and that nobody loses a control. */
import type { Page } from '@playwright/test';
import type {} from '../../src/global.js';
import type { ZenLightboxInstance } from '../../src/index.js';
import { expect, test } from './helpers/base.js';

const DELAY = 3000;
type Shared = { lightbox: ZenLightboxInstance };

const dialog = ( page: Page ) => page.locator( 'dialog.zenlightbox' );
const toolbar = ( page: Page ) => page.locator( '.zenlightbox-toolbar' );
const next = ( page: Page ) => page.locator( '.zenlightbox-arrow--next' );
const mark = ( page: Page ) => page.getByRole( 'button', { name: 'Mark' } );
const index = ( page: Page ) =>
	page.evaluate( () => ( window as unknown as Shared ).lightbox.index );

test.beforeEach( async ( { page } ) => {
	await page.clock.install();
	await page.goto( '/demo/index.html' );
	// From code, so that the mouse has no place in the window yet.
	await page.evaluate( () => {
		const lightbox = window.ZenLightbox.createLightbox( {
			items: [ 1, 2, 3, 4 ].map( ( number ) => ( {
				src: `/tests/fixtures/grid-${ number }.png`,
				caption: `Caption ${ number }`,
			} ) ),
			toolbar: [ { id: 'mark', label: 'Mark', onClick() {} } ],
			idle: true,
		} );
		Object.assign( window, { lightbox } );
		lightbox.open();
	} );
	await expect( dialog( page ) ).toHaveClass( /is-open/ );
} );

/** Waits until the controls have faded. */
async function fade( page: Page ) {
	await page.clock.runFor( DELAY );
	await expect( dialog( page ) ).toHaveClass( /is-idle/ );
	// Not 0, or a tap on a control only wakes them on an iPhone.
	await expect( toolbar( page ) ).toHaveCSS( 'opacity', '0.01' );
	await expect( next( page ) ).toHaveCSS( 'opacity', '0.01' );
}

test( 'fades the controls, and a mouse move brings them back', async ( {
	page,
} ) => {
	await fade( page );
	for ( const name of [ 'close', 'caption', 'stage', 'wrapper' ] ) {
		await expect( page.locator( `.zenlightbox-${ name }` ) ).toHaveCSS(
			'opacity',
			'1'
		);
	}
	await page.mouse.move( 640, 300 );
	await expect( toolbar( page ) ).toHaveCSS( 'opacity', '1' );
	await expect( next( page ) ).toHaveCSS( 'opacity', '1' );
} );

test.describe( 'with a finger', () => {
	test.use( { hasTouch: true } );

	test( 'a tap on a faded arrow moves on by one', async ( { page } ) => {
		await fade( page );
		const { x, y, width, height } = ( await next( page ).boundingBox() )!;
		await page.touchscreen.tap( x + width / 2, y + height / 2 );
		await expect.poll( () => index( page ) ).toBe( 1 );
		await expect( next( page ) ).toHaveCSS( 'opacity', '1' );
	} );
} );

test( 'a faded control is still a button and a Tab stop', async ( {
	page,
} ) => {
	const buttons = () =>
		dialog( page )
			.getByRole( 'button' )
			.evaluateAll( ( list ) =>
				list.map( ( button ) => button.getAttribute( 'aria-label' ) )
			);
	/** What Tab reaches. A key wakes them, so the class is put back each time. */
	const stops = async ( isFaded: boolean ) => {
		const found = new Set< string >();
		await dialog( page ).focus();
		for ( let count = 0; count < 12; count++ ) {
			await dialog( page ).evaluate(
				( element, is ) => element.classList.toggle( 'is-idle', is ),
				isFaded
			);
			await page.keyboard.press( 'Tab' );
			found.add(
				await page.evaluate(
					() =>
						document.activeElement?.getAttribute( 'aria-label' ) ??
						''
				)
			);
		}
		return [ ...found ].sort();
	};
	const visible = await buttons();
	const reached = await stops( false );
	expect( visible ).toEqual(
		expect.arrayContaining( [ 'Mark', 'Previous', 'Next', 'Close' ] )
	);
	expect( reached ).toEqual( expect.arrayContaining( visible ) );
	expect( await stops( true ) ).toEqual( reached );
	await dialog( page ).focus();
	await fade( page );
	expect( await buttons() ).toEqual( visible );
} );

test( 'a control with keyboard focus stays', async ( { page } ) => {
	for ( let count = 0; count < 8; count++ ) {
		if (
			await mark( page ).evaluate(
				( button ) => button === document.activeElement
			)
		) {
			break;
		}
		await page.keyboard.press( 'Tab' );
	}
	await expect( mark( page ) ).toBeFocused();
	await page.clock.runFor( 3 * DELAY );
	await expect( toolbar( page ) ).toHaveCSS( 'opacity', '1' );
	await expect( mark( page ) ).toHaveCSS( 'outline-style', 'solid' );
	await expect( dialog( page ) ).not.toHaveClass( /is-idle/ );
} );

test( 'a click is no keyboard, a key after it is', async ( { page } ) => {
	await next( page ).click();
	// Off the arrow, which would hold it too.
	await page.mouse.move( 640, 300 );
	await expect( next( page ) ).toBeFocused();
	await fade( page );
	await page.keyboard.press( 'Enter' );
	await expect.poll( () => index( page ) ).toBe( 2 );
	await page.clock.runFor( 3 * DELAY );
	await expect( next( page ) ).toHaveCSS( 'opacity', '1' );
	await expect( dialog( page ) ).not.toHaveClass( /is-idle/ );
} );

test( 'a mouse on a control holds them', async ( { page } ) => {
	await next( page ).hover();
	await page.clock.runFor( 3 * DELAY );
	await expect( dialog( page ) ).not.toHaveClass( /is-idle/ );
	await page.mouse.move( 640, 300 );
	await fade( page );
} );

for ( const media of [
	{ reducedMotion: 'reduce' },
	{ forcedColors: 'active' },
] as const ) {
	test( `nothing fades with ${ JSON.stringify( media ) }`, async ( {
		page,
	} ) => {
		await page.emulateMedia( media );
		await page.clock.runFor( 3 * DELAY );
		await expect( dialog( page ) ).not.toHaveClass( /is-idle/ );
		// The stylesheet has a guard of its own.
		await dialog( page ).evaluate( ( element ) =>
			element.classList.add( 'is-idle' )
		);
		await expect( toolbar( page ) ).toHaveCSS( 'opacity', '1' );
		await expect( next( page ) ).toHaveCSS( 'opacity', '1' );
	} );
}

test( 'a theme can dim them only', async ( { page } ) => {
	await page.addStyleTag( {
		content: '.zenlightbox { --zenlightbox-idle-opacity: 0.3 }',
	} );
	await page.clock.runFor( DELAY );
	await expect( toolbar( page ) ).toHaveCSS( 'opacity', '0.3' );
	await expect( next( page ) ).toHaveCSS( 'opacity', '0.3' );
} );
