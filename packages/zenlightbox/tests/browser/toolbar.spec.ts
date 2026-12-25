/** The row of buttons, with two buttons of the page and one of a module. */
import type { Page } from '@playwright/test';
import type {} from '../../src/global.js';
import type { ButtonHandle } from '../../src/index.js';
import { expect, test } from './helpers/base.js';

const buttons = ( page: Page ) =>
	page.locator( '.zenlightbox-toolbar > .zenlightbox-button' );

test.beforeEach( ( { page } ) => page.goto( '/demo/index.html' ) );

test( 'the Tab order is the order of the list', async ( { page } ) => {
	await page.click( '#open-toolbar' );
	for ( const name of [ 'Close', 'Mark', 'Done', 'Previous' ] ) {
		await page.keyboard.press( 'Tab' );
		await expect(
			page.getByRole( 'button', { name, exact: true } )
		).toBeFocused();
	}
	const [ mark, done ] = await Promise.all( [
		buttons( page ).nth( 0 ).boundingBox(),
		buttons( page ).nth( 1 ).boundingBox(),
	] );
	expect( done!.x ).toBeGreaterThanOrEqual( mark!.x + mark!.width );
} );

test( 'a press runs the function of the page', async ( { page } ) => {
	await page.click( '#open-toolbar' );
	const mark = page.getByRole( 'button', { name: 'Mark' } );
	await expect( mark.locator( 'svg' ) ).toBeVisible();
	await mark.click();
	await expect( mark ).toHaveClass( /is-marked/ );
	await page.getByRole( 'button', { name: 'Done' } ).click();
	await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
} );

for ( const [ width, fontSize ] of [
	[ 1280, '' ],
	[ 320, '' ],
	[ 320, '200%' ],
] as const ) {
	test( `the row stays in place at ${ width } ${ fontSize }`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 700 } );
		const pageWidth = await page.evaluate( ( size ) => {
			const root = document.documentElement;
			root.style.fontSize = size;
			// The page itself may be too wide for the larger text.
			const { scrollWidth } = root;
			window.ZenLightbox.createLightbox( {
				items: [ 1, 2 ].map( ( number ) => ( {
					src: `/tests/fixtures/grid-${ number }.png`,
				} ) ),
				toolbar: [ 'One', 'Two', 'Three', 'A longer name' ].map(
					( label, index ) => ( {
						id: `b${ index }`,
						label,
						onClick: () => {},
					} )
				),
			} ).open();
			return scrollWidth;
		}, fontSize );
		await expect( buttons( page ) ).toHaveCount( 4 );
		const close = ( await page
			.locator( '.zenlightbox-close' )
			.boundingBox() )!;
		const stage = ( await page
			.locator( '.zenlightbox-stage' )
			.boundingBox() )!;
		for ( const button of await buttons( page ).all() ) {
			const box = ( await button.boundingBox() )!;
			expect( box.width ).toBeGreaterThanOrEqual( 44 );
			expect( box.height ).toBeGreaterThanOrEqual( 44 );
			expect( box.x ).toBeGreaterThanOrEqual( 0 );
			expect( box.x + box.width ).toBeLessThanOrEqual( close.x );
			expect( box.y + box.height ).toBeLessThanOrEqual( stage.y + 0.5 );
		}
		expect(
			await page.evaluate( () => {
				const wrapper = document.querySelector(
					'.zenlightbox-wrapper'
				)!;
				return [
					document.documentElement.scrollWidth,
					wrapper.scrollWidth - wrapper.clientWidth,
				];
			} )
		).toEqual( [ pageWidth, 0 ] );
	} );
}

test( 'the keys still work when the focused button is disabled', async ( {
	page,
} ) => {
	await page.evaluate( () => {
		let handle: ButtonHandle;
		window.ZenLightbox.createLightbox( {
			items: [ 1, 2 ].map( ( number ) => ( {
				src: `/tests/fixtures/grid-${ number }.png`,
			} ) ),
			modules: [
				{
					name: 'probe',
					options: { probe: { type: 'boolean', default: true } },
					setup( { addButton } ) {
						handle = addButton( {
							id: 'fullscreen',
							label: 'Once',
							onClick: () => handle.setDisabled( true ),
						} );
					},
				},
			],
		} ).open();
	} );
	const once = page.getByRole( 'button', { name: 'Once' } );
	await once.focus();
	await page.keyboard.press( 'Enter' );
	await expect( once ).toBeDisabled();
	expect(
		await page.evaluate( () => document.activeElement!.localName )
	).toBe( 'dialog' );
	await page.keyboard.press( 'ArrowRight' );
	await expect(
		page.locator( '.is-current[data-zenlightbox-index="1"]' )
	).toHaveCount( 1 );
} );
