/**
 * Moving with the arrows and the keys, and a slider of the page behind that
 * stays where it is. An engine may answer late or drop a call, so each test
 * waits for `index` or for `settle`.
 */
import type { Page } from '@playwright/test';
import type {} from '../../src/global.js';
import type {
	ZenLightboxInstance,
	ZenLightboxOptions,
} from '../../src/index.js';
import { expect, test } from './helpers/base.js';

type Shared = { lightbox: ZenLightboxInstance; log: string[] };

/** Opens a lightbox of three images, or of `count`. */
const open = (
	page: Page,
	options: Pick<
		ZenLightboxOptions,
		'loop' | 'dir' | 'closeOnBackdrop'
	> = {},
	count = 3
) =>
	page.evaluate(
		( [ given, length ] ) => {
			const lightbox = window.ZenLightbox.createLightbox( {
				items: Array.from( { length }, ( _, index ) => ( {
					src: `/tests/fixtures/grid-${ index + 1 }.png`,
				} ) ),
				...given,
			} );
			const log: string[] = [];
			lightbox.on( 'change', ( { detail } ) => {
				log.push( `${ detail.index } ${ detail.cause }` );
			} );
			lightbox.on( 'settle', () => void log.push( 'settle' ) );
			Object.assign( window, { lightbox, log } );
			return lightbox.open();
		},
		[ options, count ] as const
	);
/** The changes so far, and whether the last move has come to rest. */
const log = ( page: Page ) =>
	page.evaluate( () => ( window as unknown as Shared ).log );
/** Waits until the last move ends at `index` with this cause. */
const settles = ( page: Page, index: number, cause: string ) =>
	expect
		.poll( async () => ( await log( page ) ).slice( -2 ) )
		.toEqual( [ `${ index } ${ cause }`, 'settle' ] );

const next = ( page: Page ) => page.locator( '.zenlightbox-arrow--next' );
const previous = ( page: Page ) =>
	page.locator( '.zenlightbox-arrow--previous' );

test.beforeEach( ( { page } ) => page.goto( '/demo/index.html' ) );

test( 'an arrow moves by one and keeps focus', async ( { page } ) => {
	expect( await open( page ) ).toBe( true );
	await next( page ).click();
	await settles( page, 1, 'button' );
	await expect( next( page ) ).toBeFocused();
	await page.keyboard.press( 'Enter' );
	await settles( page, 2, 'button' );
	await previous( page ).click();
	await settles( page, 1, 'button' );
	await expect( previous( page ) ).toBeFocused();
} );

test( 'the four keys move, around both ends', async ( { page } ) => {
	await open( page );
	for ( const [ key, index ] of [
		[ 'ArrowRight', 1 ],
		[ 'ArrowLeft', 0 ],
		[ 'ArrowLeft', 2 ],
		[ 'ArrowRight', 0 ],
		[ 'End', 2 ],
		[ 'Home', 0 ],
	] as const ) {
		await page.keyboard.press( key );
		await settles( page, index, 'key' );
	}
} );

test( 'the arrows wrap around too', async ( { page } ) => {
	await open( page );
	await previous( page ).click();
	await settles( page, 2, 'button' );
	await next( page ).click();
	await settles( page, 0, 'button' );
} );

test( 'without `loop` it ends at the ends', async ( { page } ) => {
	await open( page, { loop: false } );
	await expect( previous( page ) ).toBeDisabled();
	await next( page ).click();
	await settles( page, 1, 'button' );
	await expect( previous( page ) ).toBeEnabled();
	await next( page ).click();
	await settles( page, 2, 'button' );
	await expect( next( page ) ).toBeDisabled();
	await expect( previous( page ) ).toBeFocused();
	const before = await log( page );
	await page.keyboard.press( 'ArrowRight' );
	await page.keyboard.press( 'ArrowLeft' );
	await settles( page, 1, 'key' );
	expect( ( await log( page ) ).length ).toBe( before.length + 2 );
} );

test( 'one item has no arrows', async ( { page } ) => {
	await open( page, {}, 1 );
	await expect( page.locator( 'dialog' ) ).toHaveClass( /is-single/ );
	await expect( page.locator( '.zenlightbox-arrow' ) ).toHaveCount( 0 );
} );

for ( const dir of [ 'ltr', 'rtl' ] as const ) {
	test( `the arrows have room on a small screen, ${ dir }`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width: 320, height: 480 } );
		await open( page, { dir } );
		const boxes = [];
		for ( const arrow of [ previous( page ), next( page ) ] ) {
			const box = ( await arrow.boundingBox() )!;
			expect( box.width ).toBeGreaterThanOrEqual( 44 );
			expect( box.height ).toBeGreaterThanOrEqual( 44 );
			expect( box.y ).toBeGreaterThan( 60 );
			expect( box.y + box.height ).toBeLessThanOrEqual( 480 );
			boxes.push( box.x );
		}
		expect( boxes ).toEqual( dir === 'ltr' ? [ 16, 260 ] : [ 260, 16 ] );
	} );
}

test( 'ten quick presses end on an item', async ( { page } ) => {
	await open( page );
	for ( let count = 0; count < 10; count++ ) {
		await page.keyboard.press( 'ArrowRight' );
	}
	await expect
		.poll( async () => ( await log( page ) ).at( -1 ) )
		.toBe( 'settle' );
	const { index, shown } = await page.evaluate( () => ( {
		index: ( window as unknown as Shared ).lightbox.index,
		shown: document
			.querySelector( '.zenlightbox-slide.is-current' )!
			.getAttribute( 'data-zenlightbox-index' ),
	} ) );
	expect( shown ).toBe( String( index ) );
	const box = page.locator( '.zenlightbox-slide.is-current' );
	await expect.poll( async () => ( await box.boundingBox() )?.x ).toBe( 0 );
} );

test.describe( 'a slider behind the dialog', () => {
	/** The index of the slider of the page. */
	const outer = ( page: Page ) =>
		page
			.locator( '#slider' )
			.evaluate(
				( node ) =>
					( node as unknown as { swiper: { realIndex: number } } )
						.swiper.realIndex
			);

	test.beforeEach( async ( { page } ) => {
		await page.locator( '#slider' ).scrollIntoViewIfNeeded();
		// It hears the keys: without that the tests below prove nothing.
		await page.keyboard.press( 'ArrowRight' );
		await expect.poll( () => outer( page ) ).toBe( 1 );
	} );

	test( 'stays where it is', async ( { page } ) => {
		await open( page );
		await page.keyboard.press( 'ArrowRight' );
		await settles( page, 1, 'key' );
		await page.keyboard.press( 'ArrowRight' );
		await settles( page, 2, 'key' );
		await page.keyboard.press( 'PageDown' );
		expect( await outer( page ) ).toBe( 1 );
	} );

	test( 'opens the item of its link', async ( { page } ) => {
		await page.locator( '#slider a' ).nth( 1 ).click();
		const slide = page.locator( '.zenlightbox-slide.is-current' );
		await expect( slide ).toHaveAttribute( 'data-zenlightbox-index', '1' );
		await page.keyboard.press( 'ArrowRight' );
		await expect(
			page.locator( '[data-zenlightbox-index="2"]' )
		).toHaveClass( /is-current/ );
		expect( await outer( page ) ).toBe( 1 );
	} );

	test( 'stays there after a drag in the lightbox', async ( { page } ) => {
		await open( page, { closeOnBackdrop: false } );
		await next( page ).click();
		await settles( page, 1, 'button' );
		// Over more than half of the stage, so a slow one turns the page too.
		await page.mouse.move( 1040, 300 );
		await page.mouse.down();
		await page.mouse.move( 140, 300, { steps: 10 } );
		await page.mouse.up();
		await settles( page, 2, 'drag' );
		const isInside = () =>
			page.evaluate(
				() => !! document.activeElement!.closest( 'dialog' )
			);
		await expect.poll( isInside ).toBe( true );
		await page.keyboard.press( 'ArrowRight' );
		await settles( page, 0, 'key' );
		expect( await outer( page ) ).toBe( 1 );
	} );

	test( 'stays there when a button loses focus', async ( { page } ) => {
		await open( page );
		await next( page ).click();
		await settles( page, 1, 'button' );
		await next( page ).evaluate( ( node ) => node.blur() );
		await expect( page.locator( 'dialog' ) ).toBeFocused();
		await page.keyboard.press( 'ArrowRight' );
		await settles( page, 2, 'key' );
		expect( await outer( page ) ).toBe( 1 );
	} );
} );
