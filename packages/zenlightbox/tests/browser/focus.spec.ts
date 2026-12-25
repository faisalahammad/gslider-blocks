/**
 * Focus in a real browser: into the dialog, inside it while it is open, and
 * back to the page.
 */
import type { Page } from '@playwright/test';
import type {} from '../../src/global.js';
import { expect, test } from './helpers/base.js';

/** The ID of the element with focus, or its first class, or its name. */
const focused = ( page: Page ) =>
	page.evaluate( () => {
		const { id, classList, localName } = document.activeElement!;
		return id || classList[ 0 ] || localName;
	} );
const dialog = ( page: Page ) => page.locator( 'dialog' );
const isOpen = ( page: Page ) =>
	expect( dialog( page ) ).toHaveClass(
		/^zenlightbox (is-single )?is-open$/
	);
const isGone = ( page: Page ) => expect( dialog( page ) ).toHaveCount( 0 );

test.describe( 'with the lightbox', () => {
	test.beforeEach( ( { page } ) => page.goto( '/demo/index.html' ) );

	test( 'it starts on the dialog and stays inside', async ( { page } ) => {
		await page.locator( '#open' ).focus();
		await page.keyboard.press( 'Enter' );
		expect( await focused( page ) ).toBe( 'zenlightbox' );
		await expect( dialog( page ) ).not.toHaveAttribute( 'tabindex' );
		await page.keyboard.press( 'Tab' );
		expect( await focused( page ) ).toBe( 'zenlightbox-close' );
		for ( const key of [ 'Tab', 'Shift+Tab' ] ) {
			for ( let count = 0; count < 20; count++ ) {
				await page.keyboard.press( key );
				expect( [
					'zenlightbox',
					'zenlightbox-close',
					'zenlightbox-arrow',
					'zenlightbox-button',
					'body',
				] ).toContain( await focused( page ) );
			}
		}
	} );

	for ( const id of [ 'open', 'image-link' ] ) {
		for ( const key of [ 'Enter', 'Space' ] ) {
			if ( id === 'image-link' && key === 'Space' ) {
				// It scrolls the page: a link does not follow it.
				continue;
			}
			test( `${ key } pressed twice or held on #${ id } leaves it open`, async ( {
				page,
			} ) => {
				await page.locator( `#${ id }` ).focus();
				await page.keyboard.press( key );
				await page.keyboard.press( key );
				await isOpen( page );
				await page.keyboard.press( 'Escape' );
				await isGone( page );
				expect( await focused( page ) ).toBe( id );
				for ( let count = 0; count < 5; count++ ) {
					await page.keyboard.down( key );
				}
				await page.keyboard.up( key );
				await isOpen( page );
			} );
		}
	}

	test( 'the page behind takes no click and no focus', async ( { page } ) => {
		const count = page.locator( '#count' );
		await count.click();
		await expect( count ).toHaveText( 'Clicked 1 times' );
		const box = ( await count.boundingBox() )!;
		await page.evaluate( () => {
			window.ZenLightbox.createLightbox( {
				items: [ { src: '/tests/fixtures/grid-1.png' } ],
				closeOnBackdrop: false,
				// The press may land on the image, once that is there.
				zoom: false,
			} ).open();
		} );
		await page.mouse.click( box.x + 5, box.y + 5 );
		await count.evaluate( ( node ) => node.focus() );
		await expect( count ).toHaveText( 'Clicked 1 times' );
		expect( await focused( page ) ).not.toBe( 'count' );
		await isOpen( page );
		await expect(
			page.locator( ':is([inert], [aria-hidden]):not(dialog *)' )
		).toHaveCount( 0 );
	} );

	test( 'it goes back to the opener without scrolling', async ( {
		page,
	} ) => {
		await page.addStyleTag( {
			content:
				'html { scroll-behavior: smooth } main { padding-bottom: 3000px }',
		} );
		await page.locator( '#open' ).focus();
		await page.keyboard.press( 'Enter' );
		await page.evaluate( () =>
			window.scrollTo( { top: 900, behavior: 'instant' } )
		);
		await page.keyboard.press( 'Escape' );
		await isGone( page );
		expect( await focused( page ) ).toBe( 'open' );
		expect( await page.evaluate( () => window.scrollY ) ).toBe( 900 );
	} );

	test( 'it goes to the fallback when the opener is gone', async ( {
		page,
	} ) => {
		await page.locator( '#open-removed' ).click();
		await expect( page.locator( '#open-removed' ) ).toHaveCount( 0 );
		await page.keyboard.press( 'Escape' );
		await isGone( page );
		expect( await focused( page ) ).toBe( 'fallback' );
	} );

	test( 'it goes to the fallback when the opener cannot take it', async ( {
		page,
	} ) => {
		const result = await page.evaluate( async () => {
			const opener = document.getElementById( 'open' )!;
			const lightbox = window.ZenLightbox.createLightbox( {
				items: [ { src: '/tests/fixtures/grid-1.png' } ],
				focusFallback: document.getElementById( 'fallback' ),
			} );
			const ids: ( string | undefined )[] = [];
			for ( const change of [
				{ style: 'display: none' },
				{ style: 'visibility: hidden' },
				{ inert: '' },
				{ disabled: '' },
			] ) {
				const [ name, value ] = Object.entries( change )[ 0 ]!;
				opener.focus();
				lightbox.open( 0, { opener } );
				opener.setAttribute( name, value );
				await new Promise< void >( ( done ) => {
					const off = lightbox.on( 'close', () => {
						off();
						done();
					} );
					lightbox.close();
				} );
				ids.push( document.activeElement?.id );
				opener.removeAttribute( name );
			}
			return ids;
		} );
		expect( result ).toEqual( Array( 4 ).fill( 'fallback' ) );
	} );

	test( 'it goes back into a shadow tree', async ( { page } ) => {
		const result = await page.evaluate( () => {
			const host = document.createElement( 'div' );
			document.body.append( host );
			const root = host.attachShadow( { mode: 'closed' } );
			const opener = document.createElement( 'button' );
			root.append( opener );
			opener.focus();
			const lightbox = window.ZenLightbox.createLightbox( {
				items: [ { src: '/tests/fixtures/grid-1.png' } ],
				focusFallback: document.getElementById( 'fallback' ),
			} );
			lightbox.open( 0, { opener } );
			lightbox.destroy();
			return root.activeElement === opener;
		} );
		expect( result ).toBe( true );
	} );

	test( 'a script that holds focus in its own layer ends in no loop', async ( {
		page,
	} ) => {
		await page.evaluate( () => {
			const layer = document.getElementById( 'fallback' )!;
			layer.focus();
			document.addEventListener( 'focusin', ( { target } ) => {
				if ( ! layer.contains( target as Node ) ) {
					layer.focus();
				}
			} );
		} );
		await page.locator( '#open' ).click();
		await isOpen( page );
		expect( await focused( page ) ).toBe( 'zenlightbox' );
		await page.keyboard.press( 'Escape' );
		await isGone( page );
		expect( await focused( page ) ).toBe( 'fallback' );
	} );
} );

test( 'without modal dialogs a link opens its file', async ( { page } ) => {
	await page.addInitScript( () => {
		Reflect.deleteProperty( HTMLDialogElement.prototype, 'showModal' );
	} );
	await page.goto( '/demo/index.html' );
	expect(
		await page.evaluate( () => window.ZenLightbox.isSupported() )
	).toBe( false );
	await page.locator( '#image-link' ).click();
	await page.waitForURL( '**/tests/fixtures/grid-1.png' );
} );
