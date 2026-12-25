/**
 * `settle` in a real browser with the real slider: once for each move, also when
 * the stage gets another height on the way, because the next caption is longer.
 */
import type { Page } from '@playwright/test';
import type {} from '../../src/global.js';
import type { StageEngine } from '../../src/engines/engine.js';
import type { ZenLightboxInstance } from '../../src/index.js';
import { expect, test } from './helpers/base.js';

interface Lab {
	lab: { lightbox: ZenLightboxInstance; engine: StageEngine; log: string[] };
}
const COUNT = 4;

/** Every second caption is much longer than the one before. */
async function open( page: Page, options: Record< string, unknown > = {} ) {
	await page.evaluate(
		( [ count, more ] ) => {
			const { createLightbox, swiperEngine } = window.ZenLightbox;
			const log: string[] = [];
			const lab = { log } as unknown as Lab[ 'lab' ];
			lab.lightbox = createLightbox( {
				caption: true,
				slideDuration: 200,
				items: Array.from( { length: count }, ( _, index ) => ( {
					src: `/tests/fixtures/grid-${ index + 1 }.png`,
					caption: 'Some words. '.repeat( index % 2 ? 80 : 1 ),
				} ) ),
				engine: () => ( lab.engine = swiperEngine()() ),
				...more,
			} );
			lab.lightbox.on( 'change', ( { detail } ) => {
				log.push( `change ${ detail.index } ${ detail.cause }` );
			} );
			lab.lightbox.on( 'settle', ( { detail } ) => {
				const place = ( selector: string ) =>
					document.querySelector( selector )!.getBoundingClientRect()
						.x;
				const away =
					place( '.is-current' ) - place( '.zenlightbox-stage' );
				log.push(
					`settle ${ detail.index }, ${ Math.round( away ) } off`
				);
			} );
			Object.assign( window, { lab } );
			lab.lightbox.open( 0 );
		},
		[ COUNT, options ] as const
	);
	await expect( page.locator( '.is-current' ) ).toHaveClass( /is-loaded/ );
	await page.waitForTimeout( 400 );
	expect( await read( page ) ).toEqual( [] );
}

/** Empties the log and gives what was in it. */
const read = ( page: Page ) =>
	page.evaluate( () => ( window as unknown as Lab ).lab.log.splice( 0 ) );

/** Everything up to the first `settle`, and what comes late. */
async function readMove( page: Page ) {
	await expect
		.poll( () =>
			page.evaluate( () => ( window as unknown as Lab ).lab.log.join() )
		)
		.toContain( 'settle' );
	await page.waitForTimeout( 500 );
	return read( page );
}
const moved = ( index: number, cause: string ) => [
	`change ${ index } ${ cause }`,
	`settle ${ index }, 0 off`,
];

const heightOfStage = async ( page: Page ) =>
	( await page.locator( '.zenlightbox-stage' ).boundingBox() )!.height;

async function drag( page: Page, from: number, to: number ) {
	await page.mouse.move( from, 300 );
	await page.mouse.down();
	await page.mouse.move( to, 300, { steps: 10 } );
	await page.mouse.up();
}

test.beforeEach( ( { page } ) => page.goto( '/demo/index.html' ) );

for ( const loop of [ true, false ] ) {
	test.describe( loop ? 'with loop' : 'without loop', () => {
		test( 'comes once for each button, key and drag', async ( {
			page,
		} ) => {
			await open( page, { loop } );
			const before = await heightOfStage( page );
			await page.locator( '.zenlightbox-arrow--next' ).click();
			expect( await readMove( page ) ).toEqual( moved( 1, 'button' ) );
			// Or this test would prove nothing.
			expect( await heightOfStage( page ) ).toBeLessThan( before - 40 );
			await page.keyboard.press( 'ArrowRight' );
			expect( await readMove( page ) ).toEqual( moved( 2, 'key' ) );
			await drag( page, 1040, 140 );
			expect( await readMove( page ) ).toEqual( moved( 3, 'drag' ) );
			await drag( page, 140, 1040 );
			expect( await readMove( page ) ).toEqual( moved( 2, 'drag' ) );
			await page.keyboard.press( 'ArrowLeft' );
			expect( await readMove( page ) ).toEqual( moved( 1, 'key' ) );
			await page.locator( '.zenlightbox-arrow--previous' ).click();
			expect( await readMove( page ) ).toEqual( moved( 0, 'button' ) );
			// The classes of a move are gone with it.
			await expect(
				page.locator( '.is-entering, .is-leaving' )
			).toHaveCount( 0 );
		} );

		test( 'comes once when the next press is during the move', async ( {
			page,
		} ) => {
			await open( page, { loop, slideDuration: 600 } );
			const next = page.locator( '.zenlightbox-arrow--next' );
			await next.click();
			await page.waitForTimeout( 150 );
			await next.click();
			expect( await readMove( page ) ).toEqual( [
				'change 1 button',
				...moved( 2, 'button' ),
			] );
			await page.waitForTimeout( 500 );
			expect( await read( page ) ).toEqual( [] );
		} );

		test( 'comes once when the window changes during the move', async ( {
			page,
		} ) => {
			await open( page, { loop, slideDuration: 600 } );
			await page.locator( '.zenlightbox-arrow--next' ).click();
			await page.waitForTimeout( 150 );
			await page.setViewportSize( { width: 1000, height: 700 } );
			expect( await readMove( page ) ).toEqual( moved( 1, 'button' ) );
		} );

		test( 'does not come at rest', async ( { page } ) => {
			await open( page, { loop } );
			const rest = async () => {
				await page.evaluate( () =>
					( window as unknown as Lab ).lab.engine.update()
				);
				await page.setViewportSize( { width: 900, height: 700 } );
				await page.waitForTimeout( 300 );
				await page.setViewportSize( { width: 1280, height: 900 } );
				await page.waitForTimeout( 500 );
				expect( await read( page ) ).toEqual( [] );
			};
			await rest();
			await page.locator( '.zenlightbox-arrow--next' ).click();
			expect( await readMove( page ) ).toEqual( moved( 1, 'button' ) );
			await rest();
			// Not far enough for the next item, so it springs back.
			await page.mouse.move( 800, 300 );
			await page.mouse.down();
			await page.mouse.move( 600, 300, { steps: 10 } );
			await page.waitForTimeout( 350 );
			await page.mouse.up();
			await page.waitForTimeout( 500 );
			expect( await read( page ) ).toEqual( [] );
		} );
	} );
}

test( 'the slideshow goes on over captions of other heights', async ( {
	page,
} ) => {
	test.slow();
	await open( page, { slideshow: true, slideshowInterval: 2000 } );
	await page
		.getByRole( 'button', { name: 'Play slideshow', exact: true } )
		.click();
	// Once round, and one more.
	for ( const index of [ 1, 2, 3, 0, 1 ] ) {
		expect( await readMove( page ) ).toEqual( moved( index, 'slideshow' ) );
	}
	await expect( page.locator( 'dialog' ) ).toHaveClass( /is-playing/ );
} );
