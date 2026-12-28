/**
 * The dialog in a real browser: modal, named, closed in every way, and gone
 * afterwards. The page makes its own lightboxes from the classic script.
 */
import type { Page } from '@playwright/test';
import type {} from '../../src/global.js';
import { expect, test } from './helpers/base.js';

/** Opens a lightbox of the page and writes its events to `window.log`. */
const open = ( page: Page, options: { closeOnBackdrop?: boolean } = {} ) =>
	page.evaluate( ( given ) => {
		const lightbox = window.ZenLightbox.createLightbox( {
			items: [ 1, 2 ].map( ( number ) => ( {
				src: `/tests/fixtures/grid-${ number }.png`,
			} ) ),
			...given,
		} );
		const log: string[] = [];
		lightbox.on( 'open', () => void log.push( 'open' ) );
		lightbox.on( 'beforeclose', ( { detail } ) => {
			log.push( detail.cause );
		} );
		lightbox.on( 'close', () => void log.push( 'close' ) );
		Object.assign( window, { lightbox, log } );
		return lightbox.open();
	}, options );

/** An empty place of the stage, to the left of the image and below the arrow. */
const BESIDE = { x: 60, y: 700 };

const events = ( page: Page ) =>
	page.evaluate( () => ( window as unknown as { log: string[] } ).log );

/** Runs `close()` and says how long the dialog stayed, in ms. */
const timeClose = ( page: Page ) =>
	page.evaluate( async () => {
		const { lightbox } = window as unknown as {
			lightbox: ReturnType< typeof window.ZenLightbox.createLightbox >;
		};
		const start = performance.now();
		const closed = new Promise( ( done ) => lightbox.on( 'close', done ) );
		lightbox.close();
		await closed;
		return performance.now() - start;
	} );

test.beforeEach( ( { page } ) => page.goto( '/demo/index.html' ) );

test( 'a button of the page opens a modal dialog with a name', async ( {
	page,
} ) => {
	await page.getByRole( 'button', { name: 'Open the lightbox' } ).click();
	const dialog = page.getByRole( 'dialog', {
		name: 'Media viewer',
		exact: true,
	} );
	await expect( dialog ).toBeVisible();
	await expect( dialog ).toHaveClass( 'zenlightbox is-open' );
	expect(
		await dialog.evaluate( ( node ) => node.matches( ':modal' ) )
	).toBe( true );
	expect( await dialog.boundingBox() ).toEqual( {
		x: 0,
		y: 0,
		width: 1280,
		height: 900,
	} );
	await dialog.getByRole( 'button', { name: 'Close', exact: true } ).click();
	await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
} );

test( 'a part of the page gives its language and direction', async ( {
	page,
} ) => {
	await page.locator( '#open-rtl' ).click();
	const dialog = page.getByRole( 'dialog' );
	await expect( dialog ).toHaveAttribute( 'lang', 'ar' );
	await expect( dialog ).toHaveAttribute( 'dir', 'rtl' );
	const box = await dialog.locator( '.zenlightbox-close' ).boundingBox();
	expect( box ).toEqual( { x: 16, y: 16, width: 44, height: 44 } );
} );

test( 'each way to close has its cause', async ( { page } ) => {
	const button = page.getByRole( 'button', { name: 'Close', exact: true } );
	const ways: Record< string, () => Promise< unknown > > = {
		button: () => button.click(),
		escape: () => page.keyboard.press( 'Escape' ),
		backdrop: () => page.mouse.click( BESIDE.x, BESIDE.y ),
		api: () => timeClose( page ),
	};
	for ( const [ cause, close ] of Object.entries( ways ) ) {
		expect( await open( page ) ).toBe( true );
		await close();
		await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
		expect( await events( page ) ).toEqual( [ 'open', cause, 'close' ] );
	}
	for ( const key of [ 'Enter', 'Space' ] ) {
		await open( page );
		await button.focus();
		await page.keyboard.press( key );
		await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
		expect( await events( page ) ).toEqual( [ 'open', 'button', 'close' ] );
	}
} );

test( 'a click counts only where it began and ended', async ( { page } ) => {
	await open( page );
	const close = { x: 1280 - 38, y: 38 };
	for ( const [ from, to ] of [
		[ BESIDE, close ],
		[ close, BESIDE ],
	] as const ) {
		await page.mouse.move( from.x, from.y );
		await page.mouse.down();
		await page.mouse.move( to.x, to.y );
		await page.mouse.up();
	}
	await page.mouse.click( BESIDE.x, BESIDE.y, { button: 'right' } );
	await page.mouse.click( BESIDE.x, BESIDE.y, { button: 'middle' } );
	expect( await events( page ) ).toEqual( [ 'open' ] );
} );

test( 'a double click on the opener leaves it open', async ( { page } ) => {
	await page.locator( '#open' ).dblclick();
	await expect( page.getByRole( 'dialog' ) ).toHaveClass(
		'zenlightbox is-open'
	);
} );

test( 'a click on the background can be left out', async ( { page } ) => {
	await open( page, { closeOnBackdrop: false } );
	await page.mouse.click( BESIDE.x, BESIDE.y );
	expect( await events( page ) ).toEqual( [ 'open' ] );
	await page.keyboard.press( 'Escape' );
	await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
} );

/** Rules that themes have for their own dialogs, layers and buttons. */
const THEMES = {
	'a flexible dialog':
		'dialog[open] { display: flex; align-items: center; justify-content: center }',
	'a grid': 'dialog { display: grid; place-items: center }',
	'a hidden dialog':
		'dialog { opacity: 0; visibility: hidden; pointer-events: none }',
	'a dialog in the middle':
		'dialog[open] { inset: 50% auto auto 50%; transform: translate(-50%, -50%); width: 500px; min-width: 2000px }',
	'layers above all': 'div { position: relative; z-index: 99999 }',
	'no empty elements': 'div:empty { display: none }',
	'a page without a pointer': 'body { pointer-events: none }',
	'buttons of the theme':
		'button:hover, button:focus, [type=button] { position: relative; background: #f0f; color: #000; border-radius: 0; transform: scale(3) } svg path { fill: #000 }',
	'buttons of another size':
		'button { min-width: 200px; max-width: 250px; width: 100%; min-height: 80px; height: 100%; margin: 9px; padding: 30px; float: left }',
	'narrow buttons': 'button { max-width: 20px; max-height: 20px }',
	'buttons nobody sees':
		'button { opacity: 0; visibility: hidden; display: none }',
	'buttons moved about':
		'button { inset: 5px; translate: 9px; scale: 2; rotate: 9deg; clip-path: circle(3px); pointer-events: none }',
	'a line and a margin on every icon':
		'button svg { margin-right: 8px; stroke: red; stroke-width: 4px; opacity: 0.1 } path { stroke: red; opacity: 0.1; transform: scale(2) }',
	'icons of another size':
		'svg { min-width: 40px; max-width: 100%; height: auto; min-height: 40px; max-height: 10px }',
	'icons moved about':
		'svg, path { position: absolute; inset: 3px; transform: scale(2); translate: 9px; scale: 2; rotate: 9deg; display: none }',
	'boxes of a fixed width':
		'div { max-width: 600px; margin: 0 auto; padding: 20px; gap: 20px }',
};
for ( const [ name, content ] of Object.entries( THEMES ) ) {
	test( `a theme with ${ name } does not hide or move it`, async ( {
		page,
	} ) => {
		await page.addStyleTag( { content } );
		await open( page );
		const box = ( selector: string ) =>
			page.locator( `.zenlightbox${ selector }` ).boundingBox();
		const full = { x: 0, y: 0, width: 1280, height: 900 };
		await expect( page.locator( '.zenlightbox' ) ).toHaveClass(
			/is-open$/
		);
		expect( await box( '' ) ).toEqual( full );
		expect( await box( '-backdrop' ) ).toEqual( full );
		const button = page.locator( '.zenlightbox-close' );
		await button.hover();
		expect( await box( '-close' ) ).toEqual( {
			x: 1220,
			y: 16,
			width: 44,
			height: 44,
		} );
		expect(
			await button.evaluate( ( node ) => {
				const { color, backgroundColor } = getComputedStyle( node );
				const icon = node
					.querySelector( 'svg' )!
					.getBoundingClientRect();
				const shape = node.querySelector( 'path' )!;
				const drawn = shape.getBoundingClientRect();
				const { x, y } = node.getBoundingClientRect();
				const { fill, stroke, opacity } = getComputedStyle( shape );
				return {
					colors: [ color, backgroundColor, fill, stroke, opacity ],
					icon: [ icon.x - x, icon.y - y, icon.width, icon.height ],
					isSmall: drawn.width > 10 && drawn.width < 20,
				};
			} )
		).toEqual( {
			colors: [
				'rgb(255, 255, 255)',
				'rgba(255, 255, 255, 0.14)',
				'rgb(255, 255, 255)',
				'none',
				'1',
			],
			icon: [ 10, 10, 24, 24 ],
			isSmall: true,
		} );
		await expect( page.locator( '.zenlightbox-wrapper' ) ).toHaveCSS(
			'row-gap',
			'0px'
		);
		// The arrows, a mirrored one and one as it is drawn.
		for ( const [ name, x, start ] of [
			[ 'previous', 16, 'M16' ],
			[ 'next', 1220, 'M8 ' ],
		] as const ) {
			const arrow = page.locator( `.zenlightbox-arrow--${ name }` );
			const place = ( await arrow.boundingBox() )!;
			expect( place ).toEqual( {
				x,
				y: expect.any( Number ),
				width: 44,
				height: 44,
			} );
			expect( Math.abs( place.y - 428 ) ).toBeLessThan( 40 );
			expect(
				await arrow.locator( 'svg' ).evaluate( ( node ) => {
					const { width } = node.getBoundingClientRect();
					const matrix = ( node as SVGSVGElement ).getScreenCTM()!;
					const drawing = node.querySelector( 'path' )!;
					return [
						width,
						matrix.a > 0,
						drawing.getAttribute( 'd' )!.slice( 0, 3 ),
					];
				} )
			).toEqual( [ 24, true, start ] );
		}
		// The buttons that move a zoomed image: one arrow, turned.
		await expect( page.locator( '.is-current.is-loaded' ) ).toHaveCount(
			1
		);
		await page.evaluate( () =>
			(
				window as unknown as {
					lightbox: { zoomTo: ( ratio: number ) => boolean };
				}
			 ).lightbox.zoomTo( 1.4 )
		);
		for ( const [ side, x, y, turn ] of [
			[ 'up', 1196, 812, [ 1, 0 ] ],
			[ 'left', 1164, 844, [ 0, -1 ] ],
			[ 'down', 1196, 844, [ -1, 0 ] ],
			[ 'right', 1228, 844, [ 0, 1 ] ],
		] as const ) {
			const pan = page.locator( `.zenlightbox-pan-button--${ side }` );
			expect( await pan.boundingBox() ).toEqual( {
				x,
				y,
				width: 32,
				height: 32,
			} );
			expect(
				await pan.locator( 'svg' ).evaluate( ( node ) => {
					const { a, b } = ( node as SVGSVGElement ).getScreenCTM()!;
					return [ Math.round( a ) + 0, Math.round( b ) + 0 ];
				} )
			).toEqual( turn );
		}
		await button.click();
		await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
		expect( await events( page ) ).toEqual( [ 'open', 'button', 'close' ] );
	} );
}

test( 'a dialog that the page moves counts as closed', async ( { page } ) => {
	await open( page );
	const isOpen = await page.evaluate( () => {
		const { lightbox } = window as unknown as {
			lightbox: { isOpen: boolean; open: () => boolean };
		};
		const wrapper = document.createElement( 'div' );
		wrapper.append( ...document.body.childNodes );
		document.body.append( wrapper );
		return [ lightbox.isOpen, lightbox.open(), lightbox.isOpen ];
	} );
	expect( isOpen ).toEqual( [ false, true, true ] );
	await page.keyboard.press( 'Escape' );
	await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
	expect( await events( page ) ).toEqual( [
		'open',
		'close',
		'open',
		'escape',
		'close',
	] );
} );

test.describe( 'the fade', () => {
	test( 'ends before the dialog goes', async ( { page } ) => {
		await open( page );
		await expect( page.locator( '.is-open' ) ).toBeVisible();
		const time = await timeClose( page );
		expect( time ).toBeGreaterThan( 200 );
		expect( time ).toBeLessThan( 900 );
	} );

	test( 'turns round when the lightbox closes early', async ( { page } ) => {
		await open( page );
		await page.waitForFunction(
			() => {
				const wrapper = document.querySelector(
					'.zenlightbox-wrapper'
				);
				const { opacity } = getComputedStyle( wrapper! );
				return Number( opacity ) > 0.3;
			},
			null,
			{ polling: 'raf' }
		);
		const opacity = await page.evaluate( () => {
			const wrapper = document.querySelector( '.zenlightbox-wrapper' )!;
			(
				window as unknown as { lightbox: { close(): boolean } }
			 ).lightbox.close();
			return Number( getComputedStyle( wrapper ).opacity );
		} );
		expect( opacity ).toBeGreaterThan( 0.2 );
		await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
	} );

	test( 'begins from nothing', async ( { page } ) => {
		await open( page );
		expect(
			await page.evaluate( () => {
				const lightbox = window.ZenLightbox.createLightbox( {
					items: [ { src: '/tests/fixtures/grid-1.png' } ],
				} );
				lightbox.open();
				const wrappers = document.querySelectorAll(
					'.zenlightbox-wrapper'
				);
				return Number( getComputedStyle( wrappers[ 1 ]! ).opacity );
			} )
		).toBeLessThan( 0.2 );
	} );

	test( 'is not held back by an endless animation', async ( { page } ) => {
		await open( page );
		await expect( page.locator( '.is-open' ) ).toBeVisible();
		await page.locator( '.zenlightbox-close' ).evaluate( ( node ) => {
			node.animate( [ { opacity: 0.5 }, { opacity: 1 } ], {
				duration: 400,
				iterations: Infinity,
			} );
		} );
		expect( await timeClose( page ) ).toBeLessThan( 900 );
	} );

	test( 'ends within the limit on a page with slow transitions', async ( {
		page,
	} ) => {
		await page.addStyleTag( {
			content: '* { transition: all 10s !important; }',
		} );
		await open( page );
		await expect( page.locator( '.is-open' ) ).toBeVisible();
		const time = await timeClose( page );
		expect( time ).toBeGreaterThan( 900 );
		expect( time ).toBeLessThan( 1500 );
	} );

	test( 'is left out with reduced motion', async ( { page } ) => {
		await page.emulateMedia( { reducedMotion: 'reduce' } );
		await open( page );
		expect( await timeClose( page ) ).toBeLessThan( 100 );
	} );

	test( 'is left out without the stylesheet', async ( { page } ) => {
		await page
			.locator( 'link[href*="zenlightbox"]' )
			.evaluate( ( node ) => node.remove() );
		await open( page );
		expect( await timeClose( page ) ).toBeLessThan( 100 );
	} );
} );

test( '200 rounds leave the page as it was', async ( { page } ) => {
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	const [ before, after ] = await page.evaluate( () => {
		const state = () => ( {
			nodes: document.querySelectorAll( '*' ).length,
			html: document.documentElement
				.cloneNode()
				.isEqualNode( document.createElement( 'html' ) ),
			body: document.body.getAttributeNames(),
			opener: document.getElementById( 'open' )?.getAttributeNames(),
		} );
		const lightbox = window.ZenLightbox.createLightbox( {
			items: [ { src: '/tests/fixtures/grid-1.png' } ],
		} );
		const start = state();
		for ( let count = 0; count < 200; count++ ) {
			if ( ! lightbox.open() || ! lightbox.close() ) {
				throw new Error( `Round ${ count }` );
			}
		}
		return [ start, state() ];
	} );
	expect( after ).toEqual( before );
} );
