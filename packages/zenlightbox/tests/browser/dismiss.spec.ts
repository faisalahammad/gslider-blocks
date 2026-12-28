/**
 * One finger pulls the item down, with pointer events that the page makes itself.
 * That shows the logic, and says nothing about the gestures of a phone itself.
 */
import type { Page } from '@playwright/test';
import type {} from '../../src/global.js';
import type { ZenLightboxInstance } from '../../src/index.js';
import { expect, test } from './helpers/base.js';
import { opened } from './helpers/layout.js';
import { VIEWPORTS } from './helpers/viewports.js';

type Lab = { lightbox: ZenLightboxInstance; log: string[]; keep: boolean };
type Place = readonly [ x: number, y: number ];

const IMAGE = '.is-current .zenlightbox-image';
const LONG = 'A long caption. '.repeat( 60 );

const open = async ( page: Page, options = {} ) => {
	await page.evaluate(
		async ( [ given, caption ] ) => {
			const lightbox = window.ZenLightbox.createLightbox( {
				items: [ 1, 2, 3 ].map( ( number ) => ( {
					src: `/tests/fixtures/grid-${ number }.png`,
					width: 1600,
					height: 1200,
					caption,
				} ) ),
				closeOnSwipeDown: true,
				...given,
			} );
			const lab = { lightbox, log: [] as string[], keep: false };
			Object.assign( window, lab );
			lightbox.on( 'change', () => void lab.log.push( 'change' ) );
			lightbox.on( 'beforeclose', ( event ) => {
				lab.log.push( event.detail.cause );
				if ( ( window as unknown as Lab ).keep ) {
					event.preventDefault();
				}
			} );
			const loaded = new Promise( ( done ) =>
				lightbox.on( 'load', done )
			);
			lightbox.open();
			await loaded;
		},
		[ options, LONG ] as const
	);
	await opened( page );
};

const send = (
	page: Page,
	type: string,
	[ x, y ]: Place,
	{ finger = 1, target = IMAGE, pointerType = 'touch' } = {}
) =>
	page.evaluate(
		( [ name, clientX, clientY, id, selector, kind ] ) => {
			document.querySelector( selector )!.dispatchEvent(
				new PointerEvent( `pointer${ name }`, {
					pointerId: 100 + id,
					pointerType: kind,
					isPrimary: id === 1,
					bubbles: true,
					cancelable: true,
					composed: true,
					buttons: name === 'up' ? 0 : 1,
					clientX,
					clientY,
				} )
			);
			return new Promise< void >( ( done ) =>
				requestAnimationFrame( () => done() )
			);
		},
		[ type, x, y, finger, target, pointerType ] as const
	);

/** Down and ten steps, and the finger stays on the glass. */
async function pull( page: Page, [ dx, dy ]: Place, more = {} ) {
	await send( page, 'down', [ 180, 370 ], more );
	for ( let step = 1; step <= 10; step++ ) {
		await send(
			page,
			'move',
			[ 180 + ( dx * step ) / 10, 370 + ( dy * step ) / 10 ],
			more
		);
	}
	return [ 180 + dx, 370 + dy ] as const;
}

const state = ( page: Page ) =>
	page.evaluate( ( selector ) => {
		const { lightbox, log } = window as unknown as Lab;
		const dialog = document.querySelector( 'dialog' );
		const { style } = dialog ?? {};
		return {
			index: lightbox.index,
			log: log.join( ' ' ),
			isPulled: dialog?.classList.contains( 'is-dismissing' ) ?? false,
			offset:
				style?.getPropertyValue( '--zenlightbox-dismiss-offset' ) ?? '',
			top: Math.round(
				document.querySelector( selector )?.getBoundingClientRect()
					.top ?? 0
			),
		};
	}, IMAGE );

const dialog = ( page: Page ) => page.locator( 'dialog.zenlightbox' );

test.use( { ...VIEWPORTS.phone } );
test.beforeEach( async ( { page } ) => {
	// Without it each place is one amid a transition.
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	await page.goto( '/demo/index.html' );
} );

test( 'a long pull closes, and the picture goes with the finger', async ( {
	page,
} ) => {
	await open( page );
	const before = await state( page );
	const end = await pull( page, [ 20, 260 ] );
	expect( await state( page ) ).toEqual( {
		...before,
		isPulled: true,
		offset: '260px',
		top: before.top + 260,
	} );
	const opacity = await page
		.locator( '.zenlightbox-backdrop' )
		.evaluate( ( node ) => Number( getComputedStyle( node ).opacity ) );
	expect( opacity ).toBeGreaterThan( 0 );
	expect( opacity ).toBeLessThan( 0.9 );
	await send( page, 'up', end );
	await expect( dialog( page ) ).toHaveCount( 0 );
	expect( ( await state( page ) ).log ).toBe( 'swipe' );
} );

test( 'a short pull goes back, and is no tap', async ( { page } ) => {
	await open( page );
	const before = await state( page );
	const end = await pull( page, [ 0, 60 ] );
	// It stood still, so that this is no flick.
	await page.waitForTimeout( 150 );
	await send( page, 'move', end );
	await send( page, 'up', end );
	await page.locator( '.is-current' ).evaluate( ( slide ) =>
		slide.dispatchEvent(
			new PointerEvent( 'click', {
				bubbles: true,
				detail: 1,
				pointerType: 'touch',
			} )
		)
	);
	expect( await state( page ) ).toEqual( before );
	await expect( dialog( page ) ).toBeVisible();
	// The track follows the next finger.
	await send( page, 'up', await pull( page, [ -160, 0 ] ) );
	await expect
		.poll( async () => ( await state( page ) ).index )
		.toBe( 1 );
} );

test( 'a drag to the side or up is not taken', async ( { page } ) => {
	await open( page );
	const before = await state( page );
	const up = await pull( page, [ 0, -200 ] );
	expect( await state( page ) ).toEqual( before );
	await send( page, 'up', up );
	const side = await pull( page, [ -160, 60 ] );
	expect( ( await state( page ) ).isPulled ).toBe( false );
	await send( page, 'up', side );
	await expect
		.poll( async () => ( await state( page ) ).log )
		.toBe( 'change' );
} );

test( 'a second finger, a cancel and another item give it back', async ( {
	page,
} ) => {
	await open( page );
	const before = await state( page );
	const end = await pull( page, [ 0, 200 ] );
	await send( page, 'down', [ 80, 300 ], { finger: 2 } );
	expect( await state( page ) ).toEqual( before );
	await send( page, 'up', [ 80, 300 ], { finger: 2 } );
	await send( page, 'up', end );
	expect( await state( page ) ).toEqual( before );
	await send( page, 'cancel', await pull( page, [ 0, 300 ] ) );
	expect( await state( page ) ).toEqual( before );
	const last = await pull( page, [ 0, 300 ] );
	await page.evaluate( () =>
		( window as unknown as Lab ).lightbox.goTo( 1, { animate: false } )
	);
	await expect
		.poll( () => state( page ) )
		.toEqual( { ...before, index: 1, log: 'change' } );
	await send( page, 'up', last );
	await expect( dialog( page ) ).toBeVisible();
} );

test( 'a zoomed picture, a caption and a mouse pull nothing', async ( {
	page,
} ) => {
	await open( page );
	const before = await state( page );
	for ( const more of [
		{ target: '.zenlightbox-caption' },
		{ target: '.zenlightbox-arrow--next' },
		{ pointerType: 'mouse' },
	] ) {
		await send( page, 'up', await pull( page, [ 0, 300 ], more ), more );
		expect( await state( page ) ).toEqual( before );
	}
	await page.evaluate( () =>
		( window as unknown as Lab ).lightbox.zoomIn()
	);
	const end = await pull( page, [ 0, 40 ] );
	const zoomed = await state( page );
	expect( zoomed.isPulled ).toBe( false );
	expect( zoomed.offset ).toBe( '' );
	await send( page, 'up', end );
	await expect( dialog( page ) ).toBeVisible();
} );

test( 'a listener can keep it open', async ( { page } ) => {
	await open( page );
	const before = await state( page );
	await page.evaluate( () => Object.assign( window, { keep: true } ) );
	await send( page, 'up', await pull( page, [ 0, 300 ] ) );
	expect( await state( page ) ).toEqual( { ...before, log: 'swipe' } );
	await expect( dialog( page ) ).toBeVisible();
} );

test( 'one item can be pulled too', async ( { page } ) => {
	await open( page, { items: [ { src: '/tests/fixtures/grid-1.png' } ] } );
	await send( page, 'up', await pull( page, [ 0, 300 ] ) );
	await expect( dialog( page ) ).toHaveCount( 0 );
} );

test( 'nothing moves without the option', async ( { page } ) => {
	await open( page, { closeOnSwipeDown: false } );
	const before = await state( page );
	const end = await pull( page, [ 0, 300 ] );
	expect( await state( page ) ).toEqual( before );
	await send( page, 'up', end );
	await expect( dialog( page ) ).toBeVisible();
} );
