/** The caption in a real layout: its place, how it scrolls and what it shows. */
import type { Page } from '@playwright/test';
import type {} from '../../src/global.js';
import { expect, test } from './helpers/base.js';

const LONG = 'A sentence that is one of many in a long text. '.repeat( 40 );

/** Opens three images with these captions. */
const open = ( page: Page, ...captions: string[] ) =>
	page.evaluate( ( texts ) => {
		const lightbox = window.ZenLightbox.createLightbox( {
			items: texts.map( ( caption, at ) => ( {
				src: `/tests/fixtures/grid-${ at + 1 }.png`,
				caption,
			} ) ),
		} );
		Object.assign( window, { lightbox } );
		lightbox.open();
	}, captions );

const caption = ( page: Page ) => page.locator( '.zenlightbox-caption' );
const index = ( page: Page ) =>
	page.evaluate(
		() =>
			(
				window as unknown as {
					lightbox: ReturnType<
						typeof window.ZenLightbox.createLightbox
					>;
				}
			 ).lightbox.index
	);
const scrollTop = ( page: Page ) =>
	caption( page ).evaluate( ( node ) => node.scrollTop );

test.beforeEach( ( { page } ) => page.goto( '/demo/index.html' ) );

for ( const width of [ 1280, 320 ] ) {
	test( `lies under the image, ${ width } px`, async ( { page } ) => {
		await page.setViewportSize( { width, height: 640 } );
		await open( page, LONG, 'Short', '' );
		const image = page.locator( '.is-current .zenlightbox-image' );
		await expect( page.locator( '.is-current' ) ).toHaveClass(
			/is-loaded/
		);
		const box = ( await caption( page ).boundingBox() )!;
		const { y, height } = ( await image.boundingBox() )!;
		expect( y + height ).toBeLessThanOrEqual( box.y );
		expect( box.x ).toBe( 0 );
		expect( box.width ).toBe( width );
		expect( box.height ).toBeCloseTo( 640 * 0.3, 0 );
		expect( box.y + box.height ).toBeCloseTo( 640, 0 );
	} );
}

test( 'scrolls by wheel and keys, and the page stays', async ( { page } ) => {
	await page.evaluate( () => window.scrollTo( 0, 200 ) );
	await open( page, LONG, 'Short', '' );
	const box = page.getByRole( 'group', { name: 'Caption' } );
	await box.hover();
	await page.mouse.wheel( 0, 60 );
	await expect.poll( () => scrollTop( page ) ).toBeGreaterThan( 0 );
	// Past the end the page would go on.
	for ( let count = 0; count < 20; count++ ) {
		await page.mouse.wheel( 0, 400 );
	}

	await box.focus();
	await page.keyboard.press( 'Home' );
	await expect.poll( () => scrollTop( page ) ).toBe( 0 );
	await page.keyboard.press( 'End' );
	await expect
		.poll( () =>
			box.evaluate(
				( { scrollHeight, clientHeight, scrollTop: top } ) =>
					scrollHeight - clientHeight - top
			)
		)
		.toBeLessThan( 2 );
	await page.keyboard.press( 'End' );
	await page.keyboard.press( 'ArrowRight' );
	expect( await index( page ) ).toBe( 0 );
	expect( await page.evaluate( () => window.scrollY ) ).toBe( 200 );
} );

test( 'is no stop for the keyboard when it is short', async ( { page } ) => {
	await open( page, 'Short', LONG );
	await expect( caption( page ) ).toBeVisible();
	await expect( caption( page ) ).not.toHaveAttribute( 'tabindex' );
	await expect( caption( page ) ).not.toHaveAttribute( 'role' );
	// A narrower window makes a longer text.
	await page.setViewportSize( { width: 320, height: 60 } );
	await expect( caption( page ) ).toHaveAttribute( 'tabindex', '0' );
} );

test( 'marks its text when it is dragged', async ( { page } ) => {
	await open( page, 'Some words that a visitor wants to copy', 'B' );
	const box = ( await page
		.locator( '.zenlightbox-caption-text' )
		.boundingBox() )!;
	const y = box.y + box.height / 2;
	await page.mouse.move( box.x + box.width - 5, y );
	await page.mouse.down();
	await page.mouse.move( box.x + 5, y, { steps: 8 } );
	await page.mouse.up();
	expect( await index( page ) ).toBe( 0 );
	expect( await page.evaluate( () => String( getSelection() ) ) ).toContain(
		'words that'
	);
} );

test( 'shows markup as text and takes no room without one', async ( {
	page,
} ) => {
	const text = '<b>Bold</b> <img src=x onerror=alert(1)>';
	await open( page, text, '' );
	await expect( caption( page ) ).toHaveText( text );
	await expect( caption( page ).locator( 'b, img' ) ).toHaveCount( 0 );
	await page.evaluate( () =>
		(
			window as unknown as {
				lightbox: ReturnType<
					typeof window.ZenLightbox.createLightbox
				>;
			}
		 ).lightbox.goTo( 1 )
	);
	await expect( caption( page ) ).toBeHidden();
	await expect( page.locator( 'dialog' ) ).not.toHaveClass( /has-caption/ );
} );

test( 'gives an element of the page back', async ( { page } ) => {
	const seen = await page.evaluate( async () => {
		const element = document.createElement( 'p' );
		element.innerHTML = 'Photo by <a href="#a">A</a>';
		const before = element.outerHTML;
		const lightbox = window.ZenLightbox.createLightbox( {
			items: [ { src: '/tests/fixtures/grid-1.png', caption: element } ],
		} );
		lightbox.open();
		const isShown = !! element.closest( '.zenlightbox-caption' );
		const closed = new Promise( ( done ) => lightbox.on( 'close', done ) );
		lightbox.close();
		await closed;
		return [ isShown, element.isConnected, element.outerHTML === before ];
	} );
	expect( seen ).toEqual( [ true, false, true ] );
} );

test.describe( 'with a finger', () => {
	test.use( {
		viewport: { width: 375, height: 667 },
		hasTouch: true,
		isMobile: true,
	} );

	test( 'scrolls 600 characters, and the page stays', async ( {
		page,
		browserName,
	} ) => {
		test.skip( browserName !== 'chromium', 'a finger needs DevTools' );
		await page.evaluate( () => window.scrollTo( 0, 200 ) );
		await open( page, LONG.slice( 0, 600 ), 'Short', '' );
		const { x, y, width, height } =
			( await caption( page ).boundingBox() )!;
		const client = await page.context().newCDPSession( page );
		/** Twice: the second one starts at the end of the text. */
		for ( let count = 0; count < 2; count++ ) {
			for ( let step = 0; step <= 10; step++ ) {
				await client.send( 'Input.dispatchTouchEvent', {
					type: step ? 'touchMove' : 'touchStart',
					touchPoints: [
						{
							x: x + width / 2,
							y:
								y +
								height -
								20 -
								( step * ( height - 40 ) ) / 10,
						},
					],
				} );
			}
			await client.send( 'Input.dispatchTouchEvent', {
				type: 'touchEnd',
				touchPoints: [],
			} );
			await expect.poll( () => scrollTop( page ) ).toBeGreaterThan( 20 );
		}
		expect( await index( page ) ).toBe( 0 );
		expect( await page.evaluate( () => window.scrollY ) ).toBe( 200 );
	} );
} );
