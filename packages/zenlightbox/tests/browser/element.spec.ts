/**
 * An element of the page as an item, on the demo page: its focus, its keys and
 * its size.
 */
import type { Page } from '@playwright/test';
import type {} from '../../src/global.js';
import { expect, test } from './helpers/base.js';

const opener = ( page: Page ) => page.locator( '#open-element' );
const card = ( page: Page ) => page.locator( 'dialog .demo-card' );
const field = ( page: Page ) => card( page ).locator( 'input' );
const slide = ( page: Page, index: number ) =>
	page.locator( `.is-current[data-zenlightbox-index="${ index }"]` );

test.beforeEach( ( { page } ) => page.goto( '/demo/index.html' ) );

test( 'the field is reached first and keeps its keys', async ( { page } ) => {
	await opener( page ).click();
	await expect( card( page ) ).toBeVisible();
	await page.keyboard.press( 'Tab' );
	await expect( field( page ) ).toBeFocused();
	await page.keyboard.type( 'a b' );
	for ( const key of [ 'ArrowLeft', 'ArrowLeft', 'ArrowRight' ] ) {
		await page.keyboard.press( key );
	}
	await page.keyboard.type( '+0' );
	await expect( field( page ) ).toHaveValue( 'a +0b' );
	await expect( slide( page, 1 ) ).toHaveCount( 1 );
	await page.keyboard.press( 'Escape' );
	await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
	await expect( opener( page ) ).toBeFocused();
	await expect( page.locator( '.demo-card' ) ).toHaveCount( 0 );
	// The same one again, with what was typed.
	await opener( page ).click();
	await expect( field( page ) ).toHaveValue( 'a +0b' );
} );

test( 'with focus on the dialog a key leaves the element', async ( {
	page,
} ) => {
	await opener( page ).click();
	await expect( card( page ) ).toBeVisible();
	await page.keyboard.press( 'ArrowRight' );
	await expect( slide( page, 2 ) ).toHaveCount( 1 );
} );

test( 'a drag marks text, and a click closes nothing', async ( { page } ) => {
	await opener( page ).click();
	const text = card( page ).locator( 'p' );
	await text.click();
	const { x, y, height } = ( await text.boundingBox() )!;
	await page.mouse.move( x + 2, y + height / 2 );
	await page.mouse.down();
	await page.mouse.move( x + 200, y + height / 2, { steps: 5 } );
	await page.mouse.up();
	expect(
		await page.evaluate( () => String( window.getSelection() ).length )
	).toBeGreaterThan( 5 );
	await expect( slide( page, 1 ) ).toHaveCount( 1 );
	await page.getByRole( 'button', { name: 'Next' } ).click();
	await expect( slide( page, 2 ) ).toHaveCount( 1 );
} );

test( 'a tall one scrolls, also with the keyboard', async ( {
	page,
	browserName,
} ) => {
	await page.setViewportSize( { width: 390, height: 600 } );
	await page.evaluate( () => {
		// The field hides a member of the form.
		const element = document.createElement( 'form' );
		element.style.cssText = 'width: 200px; height: 3000px';
		const input = document.createElement( 'input' );
		input.type = 'hidden';
		input.name = 'contains';
		element.append( 'Tall', input );
		window.ZenLightbox.createLightbox( {
			items: [ { element, alt: 'A tall card' } ],
		} ).open();
	} );
	const box = page.getByRole( 'group', { name: 'A tall card' } );
	const { width, height } = ( await box.boundingBox() )!;
	expect( width ).toBeLessThanOrEqual( 358 );
	expect( height ).toBeLessThanOrEqual( 568 );
	await page.keyboard.press( 'Tab' );
	await expect( box ).toBeFocused();
	await page.keyboard.press( 'PageDown' );
	await expect
		.poll( () => box.evaluate( ( node ) => node.scrollTop ) )
		.toBeGreaterThan( 100 );
	// Chrome drops a turn of the wheel in the frame that ends a scroll with a key,
	// in any dialog that listens to the wheel.
	const atEnd = box.evaluate(
		( node ) =>
			new Promise< void >( ( done ) => {
				node.addEventListener( 'scrollend', () => {
					if ( node.scrollTop > 2000 ) {
						done();
					}
				} );
			} )
	);
	await page.keyboard.press( 'End' );
	await atEnd;
	// The wheel is for the zoom of images only.
	await box.hover();
	const top = () => box.evaluate( ( node ) => node.scrollTop );
	if ( browserName === 'firefox' ) {
		// One turn moves a box by a page at most there.
		await expect
			.poll( async () => {
				await page.mouse.wheel( 0, -5000 );
				return top();
			} )
			.toBe( 0 );
	} else {
		await page.mouse.wheel( 0, -5000 );
		await expect.poll( top ).toBe( 0 );
	}
} );

test( 'no attribute makes an element of the page an item', async ( {
	page,
} ) => {
	const before = await page.evaluate( () => {
		const root = document.createElement( 'div' );
		root.id = 'attribute';
		root.setAttribute( 'data-zenlightbox', '' );
		const card = document.createElement( 'p' );
		card.id = 'card';
		card.textContent = 'Stays here';
		const link = document.createElement( 'a' );
		link.href = '#card';
		link.textContent = 'Card';
		link.setAttribute( 'data-zenlightbox-type', 'element' );
		link.setAttribute( 'data-zenlightbox-element', '#card' );
		root.append( card, link );
		document.querySelector( 'h1' )!.after( root );
		window.ZenLightbox.bindGallery( root );
		return root.outerHTML;
	} );
	await page.locator( '#attribute a' ).click();
	await expect( page.locator( '.is-current.is-error' ) ).toHaveCount( 1 );
	await expect( page.locator( '.zenlightbox-element' ) ).toHaveCount( 0 );
	expect(
		await page
			.locator( '#attribute' )
			.evaluate( ( node ) => node.outerHTML )
	).toBe( before );
} );
