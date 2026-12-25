/**
 * Open, move and close as a visitor does it, in three engines and at three
 * widths. It looks at the page and not at what the library reports.
 */
import type { Page, TestInfo } from '@playwright/test';
import { expect, test } from './helpers/base.js';
import { VIEWPORTS } from './helpers/viewports.js';

const LINKS = '#gallery a';
const COUNT = 4;

const dialog = ( page: Page ) => page.locator( 'dialog.zenlightbox' );
const stage = ( page: Page ) => page.locator( '.zenlightbox-stage' );
const image = ( page: Page ) =>
	page.locator( '.is-current .zenlightbox-image' );

// No screen that runs Safari has one pixel for each. The other specs do.
test.use( {
	deviceScaleFactor: async ( { browserName, deviceScaleFactor }, use ) =>
		use( browserName === 'webkit' ? 2 : deviceScaleFactor ),
} );

/** What must be the same before, during and after. */
const readPage = ( page: Page ) =>
	page.evaluate( () => [
		window.scrollY,
		document.documentElement.clientWidth,
	] );

/** The image is in the stage, with less than a pixel for rounding. */
async function expectInside( page: Page ) {
	await expect( async () => {
		const outer = ( await stage( page ).boundingBox() )!;
		const inner = ( await image( page ).boundingBox() )!;
		expect( inner.width ).toBeGreaterThan( 50 );
		expect( inner.height ).toBeGreaterThan( 50 );
		expect( inner.x ).toBeGreaterThan( outer.x - 1 );
		expect( inner.y ).toBeGreaterThan( outer.y - 1 );
		expect( inner.x + inner.width ).toBeLessThan(
			outer.x + outer.width + 1
		);
		expect( inner.y + inner.height ).toBeLessThan(
			outer.y + outer.height + 1
		);
	} ).toPass( { timeout: 5000 } );
}

/** The counter and the image say the same item, counted from 1. */
async function expectItem( page: Page, number: number ) {
	await expect( page.locator( '.zenlightbox-counter' ) ).toHaveText(
		`${ number } of ${ COUNT }`
	);
	await expect( image( page ) ).toHaveCount( 1 );
	await expect( image( page ) ).toHaveAttribute(
		'src',
		new RegExp( `/grid-${ number }\\.png(\\?|$)` )
	);
	await expect( page.locator( '.is-current.is-loaded' ) ).toHaveCount( 1 );
}

async function expectOpen( page: Page, number: number ) {
	await expect(
		page.getByRole( 'dialog', { name: 'Media viewer' } )
	).toBeVisible();
	await expect( dialog( page ) ).toHaveClass( /(^| )is-open( |$)/ );
	expect(
		await dialog( page ).evaluate( ( node ) => node.matches( ':modal' ) )
	).toBe( true );
	await expect( dialog( page ) ).toBeFocused();
	await expectItem( page, number );
	await expectInside( page );
}

/** Drags by more than half of the stage, so that the time does not matter. */
async function drag( page: Page, isTouch: boolean, toward: 'next' | 'prev' ) {
	const { x, y, width, height } = ( await stage( page ).boundingBox() )!;
	const ends = [ x + width * 0.85, x + width * 0.15 ];
	const [ from, to ] = toward === 'next' ? ends : ends.reverse();
	// Above the arrows, which lie in the middle.
	const line = y + height * 0.3;
	if ( ! isTouch ) {
		await page.mouse.move( from!, line );
		await page.mouse.down();
		await page.mouse.move( to!, line, { steps: 10 } );
		await page.mouse.up();
		return;
	}
	// Playwright's touch screen can only tap. These are events of a script, the
	// same ones in each engine.
	await page.evaluate(
		async ( [ start, end, top ] ) => {
			const target = document.elementFromPoint( start, top )!;
			const send = ( type: string, clientX: number ) =>
				target.dispatchEvent(
					new PointerEvent( type, {
						pointerId: 7,
						pointerType: 'touch',
						isPrimary: true,
						bubbles: true,
						cancelable: true,
						composed: true,
						clientX,
						clientY: top,
					} )
				);
			send( 'pointerdown', start );
			for ( let part = 1; part <= 10; part++ ) {
				await new Promise( requestAnimationFrame );
				send( 'pointermove', start + ( ( end - start ) * part ) / 10 );
			}
			send( 'pointerup', end );
		},
		[ from!, to!, line ] as const
	);
}

/** Adds a picture of the open dialog to the output, for a reviewer. */
const attach = async ( page: Page, info: TestInfo, name: string ) =>
	info.attach( `${ info.project.name } ${ name }`, {
		body: await page.screenshot(),
		contentType: 'image/png',
	} );

for ( const [ name, { viewport, hasTouch } ] of Object.entries( VIEWPORTS ) ) {
	test.describe( name, () => {
		test.use( { viewport, hasTouch } );

		test( 'open, move and close', async ( { page }, info ) => {
			// Many steps in one go. A machine without a screen card is slow.
			test.setTimeout( 90_000 );
			await page.goto( '/demo/index.html' );
			const links = page.locator( LINKS );
			await expect( links ).toHaveCount( COUNT );
			const third = links.nth( 2 );
			const fromCode = page.locator( '#open' );
			let before: number[] = [];

			/** Puts an element in the middle, and keeps how the page lies. */
			async function show( selector: string ) {
				await page.locator( selector ).evaluate( ( node ) => {
					// The page needs room above and below to scroll there.
					document.querySelector( 'main' )!.style.paddingBlock =
						'150vh';
					node.scrollIntoView( { block: 'center' } );
				} );
				before = await readPage( page );
				expect( before[ 0 ] ).toBeGreaterThan( 100 );
			}
			async function expectClosed( opener: typeof third ) {
				await expect( dialog( page ) ).toHaveCount( 0 );
				await expect( opener ).toBeFocused();
				expect( await readPage( page ) ).toEqual( before );
			}
			const press = ( key: string ) => page.keyboard.press( key );
			const button = ( label: string ) =>
				page.getByRole( 'button', { name: label, exact: true } );

			await test.step( 'a click opens, the button closes', async () => {
				await show( '#gallery' );
				await third.click();
				await expectOpen( page, 3 );
				expect( await readPage( page ) ).toEqual( before );
				await attach( page, info, name );
				await button( 'Close' ).click();
				await expectClosed( third );
			} );

			await test.step( 'Enter opens, Escape closes', async () => {
				await third.focus();
				await press( 'Enter' );
				await expectOpen( page, 3 );
				expect( await readPage( page ) ).toEqual( before );
				await press( 'Escape' );
				await expectClosed( third );
			} );

			await test.step( 'code opens, a click beside closes', async () => {
				await show( '#open' );
				await fromCode.click();
				await expectOpen( page, 1 );
				expect( await readPage( page ) ).toEqual( before );
				const box = ( await stage( page ).boundingBox() )!;
				// In the space around the item, which is never less than this.
				await page.mouse.click( box.x + box.width / 2, box.y + 6 );
				await expectClosed( fromCode );
			} );

			await test.step( 'every way to another item', async () => {
				await show( '#gallery' );
				await third.click();
				await expectOpen( page, 3 );
				for ( const [ move, number ] of [
					[ () => button( 'Next' ).click(), 4 ],
					[ () => button( 'Previous' ).click(), 3 ],
					[ () => press( 'ArrowRight' ), 4 ],
					[ () => press( 'ArrowLeft' ), 3 ],
					[ () => press( 'Home' ), 1 ],
					[ () => press( 'End' ), 4 ],
					// Round the end, and back.
					[ () => press( 'ArrowRight' ), 1 ],
					[ () => press( 'ArrowLeft' ), 4 ],
					[ () => drag( page, hasTouch, 'prev' ), 3 ],
					[ () => drag( page, hasTouch, 'next' ), 4 ],
				] as const ) {
					await move();
					await expectItem( page, number );
					await expectInside( page );
				}
				if ( hasTouch ) {
					const box = ( await button( 'Next' ).boundingBox() )!;
					await page.touchscreen.tap(
						box.x + box.width / 2,
						box.y + box.height / 2
					);
					await expectItem( page, 1 );
					// A tap is followed by a click: together they are one move.
					await page.waitForTimeout( 500 );
					await expectItem( page, 1 );
				}
			} );

			if ( name === 'phone' ) {
				await test.step( 'turned, the image still fits', async () => {
					await page.setViewportSize( { width: 740, height: 360 } );
					await expect
						.poll( async () =>
							Math.round(
								( await stage( page ).boundingBox() )!.width
							)
						)
						.toBe( 740 );
					await expectInside( page );
					await page.setViewportSize( viewport );
				} );
			}

			await test.step( 'code closes', async () => {
				await show( '#gallery' );
				// Nobody can press it behind the dialog, but a script can.
				await page
					.locator( '#close' )
					.evaluate( ( node: HTMLElement ) => node.click() );
				await expectClosed( third );
			} );
		} );
	} );
}

test( 'the page with ES modules opens and closes', async ( { page } ) => {
	await page.goto( '/demo/module.html' );
	const opener = page.locator( '#open' );
	await opener.click();
	await expectOpen( page, 1 );
	await page.keyboard.press( 'Escape' );
	await expect( dialog( page ) ).toHaveCount( 0 );
	await expect( opener ).toBeFocused();
} );
