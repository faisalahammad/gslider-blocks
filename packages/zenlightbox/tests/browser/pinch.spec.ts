/**
 * Fingers on the image, with pointer events that the page makes itself. That
 * shows the arithmetic and that all parts are connected. It says nothing about a
 * phone, whose browser also sends touch events and has gestures of its own.
 */
import type { Page } from '@playwright/test';
import type {} from '../../src/global.js';
import type { ZenLightboxInstance } from '../../src/index.js';
import { expect, test } from './helpers/base.js';

type Lab = { lightbox: ZenLightboxInstance; changes: number };
type Place = readonly [ x: number, y: number ];

const MEDIA = '.is-current .zenlightbox-media';

const open = ( page: Page ) =>
	page.evaluate( async () => {
		const lightbox = window.ZenLightbox.createLightbox( {
			items: [ 1, 2, 3 ].map( ( number ) => ( {
				src: `/tests/fixtures/grid-${ number }.png`,
				width: 1600,
				height: 1200,
			} ) ),
			zoomMax: 8,
			loop: false,
		} );
		Object.assign( window, { lightbox, changes: 0 } );
		lightbox.on( 'change', () => {
			( window as unknown as Lab ).changes++;
		} );
		const loaded = new Promise( ( done ) => lightbox.on( 'load', done ) );
		lightbox.open();
		await loaded;
	} );

/** One event of a finger on the image. Finger 1 is the first one. */
const send = ( page: Page, type: string, finger: number, [ x, y ]: Place ) =>
	page.evaluate(
		( [ name, id, clientX, clientY ] ) => {
			const event = new PointerEvent( `pointer${ name }`, {
				pointerId: 100 + id,
				pointerType: 'touch',
				isPrimary: id === 1,
				bubbles: true,
				cancelable: true,
				composed: true,
				clientX,
				clientY,
			} );
			document
				.querySelector( '.is-current .zenlightbox-image' )!
				.dispatchEvent( event );
			return new Promise< void >( ( done ) =>
				requestAnimationFrame( () => done() )
			);
		},
		[ type, finger, x, y ] as const
	);

const box = ( page: Page ) =>
	page.locator( MEDIA ).evaluate( ( element ) => {
		const { x, y, width, height } = element.getBoundingClientRect();
		return { x, y, width, height };
	} );
const state = ( page: Page ) =>
	page.evaluate( () => {
		const { lightbox, changes } = window as unknown as Lab;
		const { classList } = document.querySelector( 'dialog' )!;
		return {
			index: lightbox.index,
			changes,
			isZoomed: classList.contains( 'is-zoomed' ),
			isZooming: classList.contains( 'is-zooming' ),
			isDragging: classList.contains( 'is-dragging' ),
		};
	} );
const AT_REST = {
	index: 0,
	changes: 0,
	isZoomed: false,
	isZooming: false,
	isDragging: false,
};

/**
 * Two fingers around a place go from one distance to another in ten steps, while
 * their middle goes along `by`.
 */
async function pinch(
	page: Page,
	[ x, y ]: Place,
	[ from, to ]: Place,
	[ dx, dy ]: Place = [ 0, 0 ]
) {
	const at = ( side: number, part: number ): Place => [
		x + dx * part + ( side * ( from + ( to - from ) * part ) ) / 2,
		y + dy * part,
	];
	await send( page, 'down', 1, at( -1, 0 ) );
	await send( page, 'down', 2, at( 1, 0 ) );
	for ( let step = 1; step <= 10; step++ ) {
		await send( page, 'move', 1, at( -1, step / 10 ) );
		await send( page, 'move', 2, at( 1, step / 10 ) );
	}
	return [ at( -1, 1 ), at( 1, 1 ) ] as const;
}

test.use( { viewport: { width: 640, height: 480 } } );
test.beforeEach( async ( { page } ) => {
	// Without it each box is one amid a transition.
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	await page.goto( '/demo/index.html' );
	await open( page );
} );

test( 'two fingers zoom around what is between them', async ( { page } ) => {
	const before = await box( page );
	// A place at a quarter of the image, and it goes along with the fingers.
	const place = [
		before.x + before.width / 4,
		before.y + before.height / 4,
	] as const;
	const [ one, two ] = await pinch( page, place, [ 100, 200 ], [ 30, -10 ] );
	expect( await state( page ) ).toEqual( {
		...AT_REST,
		isZoomed: true,
		isZooming: true,
	} );
	const after = await box( page );
	expect( after.width / before.width ).toBeCloseTo( 2, 2 );
	expect( after.height / before.height ).toBeCloseTo( 2, 2 );
	const drift = Math.hypot(
		after.x + after.width / 4 - ( place[ 0 ] + 30 ),
		after.y + after.height / 4 - ( place[ 1 ] - 10 )
	);
	expect( drift ).toBeLessThan( 2 );

	// A third finger changes nothing.
	await send( page, 'down', 3, [ 320, 400 ] );
	await send( page, 'move', 3, [ 100, 300 ] );
	await send( page, 'up', 3, [ 100, 300 ] );
	expect( await box( page ) ).toEqual( after );

	// The finger that stays moves the image from where it is.
	await send( page, 'up', 2, two );
	expect( await box( page ) ).toEqual( after );
	const last = [ one[ 0 ] - 20, one[ 1 ] - 10 ] as const;
	await send( page, 'move', 1, last );
	await send( page, 'up', 1, last );
	const moved = await box( page );
	expect( moved.x ).toBeCloseTo( after.x - 20, 1 );
	expect( moved.y ).toBeCloseTo( after.y - 10, 1 );
	expect( await state( page ) ).toEqual( { ...AT_REST, isZoomed: true } );
} );

test( 'after a pinch back to fitted a drag changes the item', async ( {
	page,
} ) => {
	const before = await box( page );
	for ( const [ from, to ] of [
		[ 100, 200 ],
		[ 300, 100 ],
	] as const ) {
		const ends = await pinch( page, [ 320, 240 ], [ from, to ] );
		await send( page, 'up', 1, ends[ 0 ] );
		await send( page, 'up', 2, ends[ 1 ] );
	}
	expect( await box( page ) ).toEqual( before );
	expect( await state( page ) ).toEqual( AT_REST );
	await page.mouse.move( 540, 240 );
	await page.mouse.down();
	await page.mouse.move( 100, 240, { steps: 10 } );
	await page.mouse.up();
	await expect.poll( async () => ( await state( page ) ).index ).toBe( 1 );
} );

test( 'a finger that has begun to drag does not change the item', async ( {
	page,
} ) => {
	await send( page, 'down', 1, [ 300, 240 ] );
	for ( const x of [ 290, 280, 270, 260 ] ) {
		await send( page, 'move', 1, [ x, 240 ] );
	}
	expect( ( await state( page ) ).isDragging ).toBe( true );
	await send( page, 'down', 2, [ 460, 240 ] );
	expect( ( await state( page ) ).isDragging ).toBe( false );
	await send( page, 'move', 2, [ 660, 240 ] );
	await send( page, 'move', 1, [ 200, 240 ] );
	await send( page, 'up', 1, [ 200, 240 ] );
	await send( page, 'up', 2, [ 660, 240 ] );
	await page.waitForTimeout( 400 );
	expect( await state( page ) ).toEqual( { ...AT_REST, isZoomed: true } );
	const { x, width } = await box( page );
	expect( x ).toBeLessThan( 0 );
	expect( x + width ).toBeGreaterThan( 640 );
} );

test( 'a press of one finger leaves the lightbox open', async ( { page } ) => {
	await send( page, 'down', 1, [ 320, 240 ] );
	await send( page, 'up', 1, [ 320, 240 ] );
	await page
		.locator( '.is-current .zenlightbox-image' )
		.dispatchEvent( 'click', {
			bubbles: true,
			detail: 1,
		} );
	await page.waitForTimeout( 100 );
	await expect( page.locator( 'dialog[open]' ) ).toHaveCount( 1 );
	expect( await state( page ) ).toEqual( AT_REST );
} );

const zoomIn = ( page: Page ) =>
	page.evaluate( () => ( window as unknown as Lab ).lightbox.zoomTo( 2 ) );

/** Presses the mouse and goes along the places. Nothing glides: no motion. */
async function drag( page: Page, places: Place[] ) {
	const [ first, ...rest ] = places;
	await page.mouse.move( ...first! );
	await page.mouse.down();
	for ( const place of rest ) {
		await page.mouse.move( ...place, { steps: 8 } );
	}
	// The last move is written in the next frame.
	await page.waitForTimeout( 50 );
}

test( 'a finger moves the zoomed image as far as it goes', async ( {
	page,
} ) => {
	await zoomIn( page );
	const before = await box( page );
	await send( page, 'down', 1, [ 400, 300 ] );
	for ( let step = 1; step <= 10; step++ ) {
		await send( page, 'move', 1, [ 400 - step * 10, 300 - step * 5 ] );
	}
	const after = await box( page );
	expect( after.x ).toBeCloseTo( before.x - 100, 1 );
	expect( after.y ).toBeCloseTo( before.y - 50, 1 );
	await send( page, 'move', 1, [ -900, 250 ] );
	await send( page, 'up', 1, [ -900, 250 ] );
	const right = await page
		.locator( '.zenlightbox-stage' )
		.evaluate( ( element ) => element.getBoundingClientRect().right );
	const end = await box( page );
	expect( end.x + end.width ).toBeCloseTo( right, 0 );
	expect( await state( page ) ).toEqual( { ...AT_REST, isZoomed: true } );
} );

test( 'a mouse moves the zoomed image and does not toggle', async ( {
	page,
} ) => {
	await zoomIn( page );
	const before = await box( page );
	await drag( page, [
		[ 400, 300 ],
		[ 300, 250 ],
	] );
	const after = await box( page );
	expect( after.x ).toBeCloseTo( before.x - 100, 1 );
	expect( after.y ).toBeCloseTo( before.y - 50, 1 );
	await page.mouse.up();
	// Back to where the press began: no click on the image or beside it.
	await drag( page, [
		[ 300, 250 ],
		[ 400, 300 ],
		[ 300, 250 ],
	] );
	await page.mouse.up();
	await page.waitForTimeout( 100 );
	await expect( page.locator( 'dialog[open]' ) ).toHaveCount( 1 );
	expect( await box( page ) ).toEqual( after );
	expect( await state( page ) ).toEqual( { ...AT_REST, isZoomed: true } );
} );

/** Moves the zoomed image to the left as far as it goes. */
async function toEdge( page: Page ) {
	await zoomIn( page );
	await drag( page, [
		[ 600, 240 ],
		[ 10, 240 ],
	] );
	await page.mouse.up();
	expect( await state( page ) ).toEqual( { ...AT_REST, isZoomed: true } );
}

for ( const [ name, ...place ] of [
	[ 'straight', 499, 240 ],
	[ 'one pixel up', 500, 239 ],
	[ 'one pixel back', 501, 240 ],
] as const ) {
	test( `a drag at the edge that begins ${ name } brings the next item`, async ( {
		page,
	} ) => {
		await toEdge( page );
		// More than half of the stage, so that no time counts.
		await drag( page, [ [ 500, 240 ], place, [ 60, 240 ] ] );
		await page.mouse.up();
		await expect
			.poll( () => state( page ) )
			.toEqual( { ...AT_REST, index: 1, changes: 1 } );
		// And the track is free for the next one.
		await page.waitForTimeout( 100 );
		await drag( page, [
			[ 500, 240 ],
			[ 60, 240 ],
		] );
		await page.mouse.up();
		await expect
			.poll( async () => ( await state( page ) ).index )
			.toBe( 2 );
	} );
}

test( 'a pull at the edge that is taken back leaves the image zoomed', async ( {
	page,
} ) => {
	await toEdge( page );
	const before = await box( page );
	await drag( page, [
		[ 500, 240 ],
		[ 400, 240 ],
	] );
	expect( ( await state( page ) ).isDragging ).toBe( true );
	// Longer than a flick.
	await page.waitForTimeout( 350 );
	await page.mouse.up();
	await page.waitForTimeout( 100 );
	expect( await box( page ) ).toEqual( before );
	expect( await state( page ) ).toEqual( { ...AT_REST, isZoomed: true } );
	// The image has the pointer again.
	await drag( page, [
		[ 300, 240 ],
		[ 350, 240 ],
	] );
	await page.mouse.up();
	expect( ( await box( page ) ).x ).toBeCloseTo( before.x + 50, 1 );
} );

test( 'a flick glides on and stops', async ( { page } ) => {
	await page.emulateMedia( { reducedMotion: 'no-preference' } );
	await zoomIn( page );
	await page.waitForTimeout( 500 );
	const before = await box( page );
	// In one task: a slow runner makes no flick of several calls.
	await page.evaluate( async () => {
		const image = document.querySelector(
			'.is-current .zenlightbox-image'
		)!;
		const send = ( type: string, clientX: number ) =>
			image.dispatchEvent(
				new PointerEvent( `pointer${ type }`, {
					pointerId: 101,
					pointerType: 'touch',
					isPrimary: true,
					bubbles: true,
					clientX,
					clientY: 240,
				} )
			);
		send( 'down', 400 );
		for ( const x of [ 380, 350, 320 ] ) {
			await new Promise( requestAnimationFrame );
			send( 'move', x );
		}
		send( 'up', 320 );
	} );
	await expect
		.poll( async () => ( await state( page ) ).isZooming )
		.toBe( false );
	expect( ( await box( page ) ).x ).toBeLessThan( before.x - 90 );
	expect( await state( page ) ).toEqual( { ...AT_REST, isZoomed: true } );
} );

/** Two taps, with a pause between them and a finger that is not still. */
async function tapTwice( page: Page, place: Place, wait = 60, moved = 0 ) {
	await page.evaluate(
		async ( [ x, y, pause, by ] ) => {
			const image = document.querySelector(
				'.is-current .zenlightbox-image'
			)!;
			const send = ( type: string, clientX: number ) =>
				image.dispatchEvent(
					new PointerEvent( `pointer${ type }`, {
						pointerId: 101,
						pointerType: 'touch',
						isPrimary: true,
						bubbles: true,
						cancelable: true,
						composed: true,
						clientX,
						clientY: y,
					} )
				);
			for ( const delay of [ pause, 0 ] ) {
				send( 'down', x );
				if ( by ) {
					send( 'move', x + by );
				}
				send( 'up', x + by );
				await new Promise( ( done ) => setTimeout( done, delay ) );
			}
		},
		[ ...place, wait, moved ] as const
	);
}

test( 'a double tap zooms to its place, and back', async ( { page } ) => {
	const before = await box( page );
	const place = [
		before.x + before.width * 0.3,
		before.y + before.height * 0.7,
	] as const;
	await tapTwice( page, place, 400 );
	expect( await box( page ) ).toEqual( before );
	await tapTwice( page, place );
	const after = await box( page );
	expect( after.width / before.width ).toBeCloseTo( 2, 2 );
	expect(
		Math.hypot(
			after.x + after.width * 0.3 - place[ 0 ],
			after.y + after.height * 0.7 - place[ 1 ]
		)
	).toBeLessThan( 2 );
	expect( await state( page ) ).toEqual( { ...AT_REST, isZoomed: true } );
	// The tap event of the slider does not come after such a move.
	await tapTwice( page, place, 60, 3 );
	expect( await box( page ) ).toEqual( before );
	expect( await state( page ) ).toEqual( AT_REST );
} );

test( 'a tap on an arrow does not wait for a second one', async ( {
	page,
} ) => {
	const isNext = await page
		.locator( '.zenlightbox-arrow--next' )
		.first()
		.evaluate( ( arrow ) => {
			for ( const type of [ 'pointerdown', 'pointerup' ] ) {
				arrow.dispatchEvent(
					new PointerEvent( type, {
						pointerType: 'touch',
						isPrimary: true,
						bubbles: true,
					} )
				);
			}
			( arrow as HTMLElement ).click();
			return new Promise( ( done ) =>
				requestAnimationFrame( () =>
					done( ( window as unknown as Lab ).lightbox.index === 1 )
				)
			);
		} );
	expect( isNext ).toBe( true );
} );
