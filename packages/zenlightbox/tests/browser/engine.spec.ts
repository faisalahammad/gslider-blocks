/**
 * The engine over Swiper in a real browser: swipe, drag, flick and loop, the
 * order of what it reports, and what it leaves behind.
 */
import type { Page } from '@playwright/test';
import type {} from '../../src/global.js';
import type { StageEngine } from '../../src/engines/engine.js';
import { expect, test } from './helpers/base.js';

interface Lab {
	lightbox: ReturnType< typeof window.ZenLightbox.createLightbox >;
	engine: StageEngine;
	log: string[];
}
interface Setup {
	count?: number;
	at?: number;
	loop?: boolean;
	duration?: number;
	dir?: 'ltr' | 'rtl';
}

/**
 * Opens a lightbox and writes what happens to `log`: the events of the
 * lightbox with the index, and those of a drag as the engine tells them.
 */
const open = ( page: Page, setup: Setup = {} ) =>
	page.evaluate( ( given ) => {
		const { count = 3, at = 0, loop = false, duration = 100, dir } = given;
		const lab = window as unknown as Lab;
		lab.log = [];
		const lightbox = window.ZenLightbox.createLightbox( {
			items: Array.from( { length: count }, ( _, index ) => ( {
				src: `/tests/fixtures/grid-${ ( index % 4 ) + 1 }.png`,
			} ) ),
			slideDuration: duration,
			dir: dir ?? 'ltr',
			engine: () => {
				const engine = window.ZenLightbox.swiperEngine()();
				lab.engine = engine;
				for ( const type of [ 'dragstart', 'dragend' ] as const ) {
					engine.on( type, () => {
						lab.log.push( type );
						queueMicrotask( () => lab.log.push( `(${ type })` ) );
					} );
				}
				return Object.create( engine, {
					mount: {
						value: (
							...[ stage, options ]: Parameters<
								StageEngine[ 'mount' ]
							>
						) => engine.mount( stage, { ...options, loop } ),
					},
				} );
			},
		} );
		lab.lightbox = lightbox;
		lightbox.on( 'change', ( { detail } ) => {
			lab.log.push( `change ${ detail.index } ${ detail.cause }` );
		} );
		lightbox.on( 'settle', ( { detail } ) => {
			lab.log.push( `settle ${ detail.index }` );
		} );
		lightbox.on( 'close', () => void lab.log.push( 'close' ) );
		return lightbox.open( at );
	}, setup );

/** Empties the log and gives what was in it. */
const read = ( page: Page ) =>
	page.evaluate( () => ( window as unknown as Lab ).log.splice( 0 ) );
const look = ( page: Page ) =>
	page.evaluate( () => [ ...( window as unknown as Lab ).log ] );

/** Waits for a line of the log, and some time more. */
async function until( page: Page, line: RegExp ) {
	await expect
		.poll( async () => ( await look( page ) ).join() )
		.toMatch( line );
	await page.waitForTimeout( 250 );
	return read( page );
}

const wait = ( page: Page ) => page.waitForTimeout( 400 );
const index = ( page: Page ) =>
	page.evaluate( () => ( window as unknown as Lab ).lightbox.index );

/**
 * Drags with the mouse, with the middle of the way in the middle of the stage: a
 * pointer outside the window is not reported alike. `hold` waits before the
 * button is let go. One that has to turn the page moves the track by more than
 * half of the stage: a shorter one does it only within 300 ms, and a runner may be
 * slower. The slider does not count the first step, so the steps are small.
 */
async function drag( page: Page, dx: number, { dy = 0, hold = 0 } = {} ) {
	const x = 640 - dx / 2;
	await page.mouse.move( x, 450 );
	await page.mouse.down();
	for ( let step = 0.1; step < 1.05; step += 0.1 ) {
		await page.mouse.move( x + dx * step, 450 + dy * step );
	}
	await page.waitForTimeout( hold );
	await page.mouse.up();
}

/**
 * A finger that goes along `places`. The page sends the events itself: all at
 * once, or one in each frame.
 */
const swipe = ( page: Page, places: number[], isPaced = false ) =>
	page.evaluate(
		async ( [ along, waits ] ) => {
			const slide = document.querySelector( '.zenlightbox-slide' )!;
			const send = ( type: string, clientX: number ) =>
				slide.dispatchEvent(
					new PointerEvent( type, {
						pointerId: 7,
						pointerType: 'touch',
						isPrimary: true,
						bubbles: true,
						cancelable: true,
						composed: true,
						clientX,
						clientY: 450,
					} )
				);
			send( 'pointerdown', along[ 0 ]! );
			for ( const x of along.slice( 1 ) ) {
				// What waits for the end of a listener runs in between.
				await ( waits && new Promise( requestAnimationFrame ) );
				send( 'pointermove', x );
			}
			await null;
			send( 'pointerup', along.at( -1 )! );
		},
		[ places, isPaced ] as const
	);

/** The current slide fills the stage, and no other one lies over it. */
const isInPlace = ( page: Page ) =>
	page.evaluate( () => {
		const rect = ( node: Element ) => node.getBoundingClientRect();
		const stage = rect( document.querySelector( '.zenlightbox-stage' )! );
		const x = ( node: Element ) => Math.round( rect( node ).x - stage.x );
		const slides = [ ...document.querySelectorAll( '.zenlightbox-slide' ) ];
		return slides
			.filter( ( node ) => Math.abs( x( node ) ) < stage.width )
			.map( ( node ) => [
				node.getAttribute( 'data-zenlightbox-index' ),
				node.classList.contains( 'is-current' ),
				x( node ),
			] );
	} );

/** Every class and every attribute of the engine inside the dialogs. */
const traces = ( page: Page ) =>
	page.evaluate( () => {
		const names = new Set< string >();
		for ( const node of document.querySelectorAll( 'dialog, dialog *' ) ) {
			node.classList.forEach( ( name ) => names.add( name ) );
		}
		return [ ...names ].filter( ( name ) => /swiper/i.test( name ) );
	} );

const DRAG = [ 'dragstart', '(dragstart)', 'dragend' ];
/** A drag to an item: the `change` comes before a microtask of `dragend`. */
const dragTo = ( target: number ) => [
	...DRAG,
	`change ${ target } drag`,
	'(dragend)',
	`settle ${ target }`,
];

test.beforeEach( ( { page } ) => page.goto( '/demo/index.html' ) );

test( 'the demo serves the version that the plugin has', async ( { page } ) => {
	expect(
		await (
			await page.request.get( '/vendor/swiper/swiper-bundle.min.js' )
		)
			.text()
			.then( ( text ) => text.slice( 0, 60 ) )
	).toContain( 'Swiper 14.5.0' );
} );

test( 'a drag past half of the stage moves to the next item', async ( {
	page,
} ) => {
	expect( await open( page ) ).toBe( true );
	await drag( page, -800, { hold: 350 } );
	expect( await until( page, /settle/ ) ).toEqual( dragTo( 1 ) );
	expect( await isInPlace( page ) ).toEqual( [ [ '1', true, 0 ] ] );
	await drag( page, 800, { hold: 350 } );
	expect( await until( page, /settle/ ) ).toEqual( dragTo( 0 ) );
} );

test( 'a short drag that is held goes back', async ( { page } ) => {
	await open( page );
	await drag( page, -300, { hold: 350 } );
	await wait( page );
	expect( await read( page ) ).toEqual( [ ...DRAG, '(dragend)' ] );
	expect( await isInPlace( page ) ).toEqual( [ [ '0', true, 0 ] ] );
	// Nothing hangs: the next move ends as usual.
	await page.evaluate( () =>
		( window as unknown as Lab ).lightbox.goTo( 1 )
	);
	expect( await until( page, /settle/ ) ).toEqual( [
		'change 1 api',
		'settle 1',
	] );
} );

test( 'a flick over a short distance moves', async ( { page } ) => {
	await open( page );
	await swipe( page, [ 690, 670, 650, 630, 610, 590 ] );
	expect( await until( page, /settle/ ) ).toEqual( dragTo( 1 ) );
} );

test( 'a steep drag moves nothing and closes nothing', async ( { page } ) => {
	await open( page );
	await drag( page, -40, { dy: 300 } );
	await wait( page );
	expect( await read( page ) ).toEqual( [] );
	expect( await isInPlace( page ) ).toEqual( [ [ '0', true, 0 ] ] );
} );

test( 'a drag at the end springs back', async ( { page } ) => {
	await open( page );
	await drag( page, 600 );
	await wait( page );
	expect( await read( page ) ).toEqual( [ ...DRAG, '(dragend)' ] );
	expect( await isInPlace( page ) ).toEqual( [ [ '0', true, 0 ] ] );
} );

test( 'on a page from right to left a drag goes the other way', async ( {
	page,
} ) => {
	await open( page, { dir: 'rtl' } );
	await drag( page, 800, { hold: 350 } );
	expect( await until( page, /settle/ ) ).toEqual( dragTo( 1 ) );
	expect( await isInPlace( page ) ).toEqual( [ [ '1', true, 0 ] ] );
} );

test( 'a finger swipes', async ( { page } ) => {
	await open( page );
	await swipe( page, [ 900, 850, 720, 590, 460, 330, 200 ], true );
	const log = await until( page, /settle/ );
	expect( log.filter( ( line ) => line[ 0 ] !== '(' ) ).toEqual( [
		'dragstart',
		'dragend',
		'change 1 drag',
		'settle 1',
	] );
} );

test( 'goTo() has the cause "api", also before and after a drag', async ( {
	page,
} ) => {
	await open( page );
	const goTo = ( to: number, animate: boolean ) =>
		page.evaluate(
			( [ target, isAnimated ] ) =>
				( window as unknown as Lab ).lightbox.goTo( target, {
					animate: isAnimated,
				} ),
			[ to, animate ] as const
		);
	expect( await goTo( 2, true ) ).toBe( true );
	expect( await until( page, /settle/ ) ).toEqual( [
		'change 2 api',
		'settle 2',
	] );
	await drag( page, 800 );
	await until( page, /settle/ );
	expect( await goTo( 0, false ) ).toBe( true );
	expect( await until( page, /settle/ ) ).toEqual( [
		'change 0 api',
		'settle 0',
	] );
} );

test( 'a drag from an element with zenlightbox-no-drag moves nothing', async ( {
	page,
} ) => {
	await open( page );
	await page
		.locator( '.zenlightbox-slide' )
		.first()
		.evaluate( ( slide ) => {
			const box = document.createElement( 'div' );
			box.className = 'zenlightbox-no-drag';
			box.textContent = 'Text to select';
			box.setAttribute( 'style', 'position: absolute; inset: 0' );
			slide.append( box );
		} );
	await drag( page, -800 );
	await wait( page );
	expect( await read( page ) ).toEqual( [] );
} );

for ( const loop of [ false, true ] ) {
	test( `setDragEnabled( false ) cancels a drag that has begun, loop ${ loop }`, async ( {
		page,
	} ) => {
		await open( page, { at: 1, loop } );
		await page.evaluate( async () => {
			const { engine } = window as unknown as Lab;
			const slide = document.querySelector( '.is-current' )!;
			const send = ( type: string, clientX: number ) =>
				slide.dispatchEvent(
					new PointerEvent( type, {
						pointerId: 7,
						pointerType: 'touch',
						isPrimary: true,
						bubbles: true,
						cancelable: true,
						composed: true,
						clientX,
						clientY: 450,
					} )
				);
			send( 'pointerdown', 680 );
			for ( const x of [ 670, 660, 650, 640 ] ) {
				send( 'pointermove', x );
			}
			await null;
			engine.setDragEnabled( false );
			// The finger goes on, and comes up within 300 ms.
			send( 'pointermove', 600 );
			send( 'pointerup', 600 );
		} );
		await wait( page );
		expect( await read( page ) ).toEqual( [ ...DRAG, '(dragend)' ] );
		expect( await index( page ) ).toBe( 1 );
		expect( await isInPlace( page ) ).toEqual( [ [ '1', true, 0 ] ] );
		await expect( page.locator( 'dialog' ) ).not.toHaveClass(
			/\bis-dragging\b/
		);
		// The next drag is one again.
		await page.evaluate( () =>
			( window as unknown as Lab ).engine.setDragEnabled( true )
		);
		await drag( page, -800, { hold: 350 } );
		expect( await until( page, /settle/ ) ).toEqual( dragTo( 2 ) );
	} );
}

test( 'a drag that is allowed amid a press begins there', async ( {
	page,
} ) => {
	await open( page );
	const places = await page.evaluate( async () => {
		const { engine } = window as unknown as Lab;
		const slide = document.querySelector( '.is-current' )!;
		const send = ( type: string, clientX: number ) =>
			slide.dispatchEvent(
				new PointerEvent( type, {
					pointerId: 7,
					pointerType: 'touch',
					isPrimary: true,
					bubbles: true,
					cancelable: true,
					composed: true,
					clientX,
					clientY: 450,
				} )
			);
		const x = () => Math.round( slide.getBoundingClientRect().x );
		engine.setDragEnabled( false );
		send( 'pointerdown', 1000 );
		send( 'pointermove', 995 );
		send( 'pointermove', 990 );
		const seen = [ x() ];
		engine.setDragEnabled( true );
		for ( let to = 980; to >= 290; to -= 10 ) {
			send( 'pointermove', to );
			await new Promise( requestAnimationFrame );
		}
		seen.push( x() );
		send( 'pointerup', 290 );
		return seen;
	} );
	expect( places[ 0 ] ).toBe( 0 );
	// 700 pixels, less the first step, which the slider does not count.
	expect( places[ 1 ] ).toBe( -690 );
	const log = await until( page, /settle/ );
	expect( log ).toContain( 'change 1 drag' );
} );

test( 'setDragEnabled( false ) stops the drag, also for a new list', async ( {
	page,
} ) => {
	await open( page );
	const set = ( isEnabled: boolean ) =>
		page.evaluate(
			( value ) =>
				( window as unknown as Lab ).engine.setDragEnabled( value ),
			isEnabled
		);
	await set( false );
	await drag( page, -800 );
	await page.evaluate( () =>
		( window as unknown as Lab ).lightbox.setItems( [
			{ src: '/tests/fixtures/grid-1.png' },
			{ src: '/tests/fixtures/grid-2.png' },
		] )
	);
	await drag( page, -800 );
	await wait( page );
	// That of the new list.
	expect( await read( page ) ).toEqual( [ 'settle 0' ] );
	await set( true );
	await drag( page, -800 );
	expect( await until( page, /settle/ ) ).toEqual( dragTo( 1 ) );
} );

for ( const loop of [ false, true ] ) {
	test.describe( loop ? 'with loop' : 'without loop', () => {
		test( 'opens at an item with no event', async ( { page } ) => {
			await open( page, { at: 2, loop } );
			await wait( page );
			expect( await read( page ) ).toEqual( [] );
			expect( await index( page ) ).toBe( 2 );
			expect( await isInPlace( page ) ).toEqual( [ [ '2', true, 0 ] ] );
		} );

		test( 'several quick moves have one settle', async ( { page } ) => {
			await open( page, { count: 5, loop } );
			await page.evaluate( () => {
				const { lightbox } = window as unknown as Lab;
				lightbox.goTo( 1 );
				lightbox.goTo( 3 );
				lightbox.goTo( 2 );
			} );
			expect( await until( page, /settle/ ) ).toEqual( [
				'change 1 api',
				'change 3 api',
				'change 2 api',
				'settle 2',
			] );
			expect( await isInPlace( page ) ).toEqual( [ [ '2', true, 0 ] ] );
		} );

		test( 'a move that is taken back at once settles, too', async ( {
			page,
		} ) => {
			await open( page, { loop } );
			await page.evaluate( async () => {
				const { lightbox } = window as unknown as Lab;
				const changed = new Promise( ( done ) =>
					lightbox.on( 'change', done )
				);
				lightbox.goTo( 1 );
				await changed;
				lightbox.goTo( 0 );
			} );
			expect( await until( page, /settle/ ) ).toEqual( [
				'change 1 api',
				'change 0 api',
				'settle 0',
			] );
			await page.evaluate( () =>
				( window as unknown as Lab ).lightbox.goTo( 2 )
			);
			expect( await until( page, /settle/ ) ).toEqual( [
				'change 2 api',
				'settle 2',
			] );
		} );

		test( 'settles on a page that forbids transitions', async ( {
			page,
		} ) => {
			await page.addStyleTag( {
				content: '* { transition: none !important }',
			} );
			await open( page, { loop } );
			await page.evaluate( () =>
				( window as unknown as Lab ).lightbox.goTo( 2 )
			);
			expect( await until( page, /settle/ ) ).toEqual( [
				'change 2 api',
				'settle 2',
			] );
		} );

		test( 'no class of the engine is one of a slider', async ( {
			page,
		} ) => {
			await open( page, { loop } );
			expect( await traces( page ) ).toEqual( [] );
			await page.mouse.move( 1040, 450 );
			await page.mouse.down();
			await page.mouse.move( 140, 450, { steps: 10 } );
			expect( await traces( page ) ).toEqual( [] );
			await page.mouse.up();
			await until( page, /settle/ );
			for ( let count = 0; count < 3; count++ ) {
				await page.evaluate( () =>
					( window as unknown as Lab ).engine.next( {
						animate: false,
					} )
				);
				expect( await traces( page ) ).toEqual( [] );
			}
			const left = await page.evaluate( () => {
				const stage = document.querySelector( '.zenlightbox-stage' )!;
				( window as unknown as Lab ).lightbox.destroy();
				return [ stage, ...stage.querySelectorAll( '*' ) ].map(
					( node ) =>
						[ ...node.attributes ]
							.map(
								( { name, value } ) => `${ name }=${ value }`
							)
							.filter( ( text ) => /swiper|^style/.test( text ) )
				);
			} );
			expect( left.flat() ).toEqual( [] );
			// The page has a slider of its own.
			await expect(
				page.locator( '[class*="swiper"]:not(#slider, #slider *)' )
			).toHaveCount( 0 );
		} );
	} );
}

for ( const count of [ 1, 2, 3, 6 ] ) {
	test( `loop with ${ count } goes round in the order of the items`, async ( {
		page,
	} ) => {
		const warnings: string[] = [];
		page.on( 'console', ( message ) => warnings.push( message.text() ) );
		await open( page, { count, loop: true } );
		const call = ( name: 'next' | 'prev' ) =>
			page.evaluate(
				( method ) => ( window as unknown as Lab ).engine[ method ](),
				name
			);
		const wrap = ( value: number ) => ( value + count ) % count;
		let at = 0;
		for ( const step of [ 1, 1, 1, -1, -1, -1, -1 ] ) {
			for ( const way of [ 'call', 'drag' ] ) {
				if ( way === 'call' ) {
					await call( step > 0 ? 'next' : 'prev' );
				} else {
					await drag( page, -800 * step );
				}
				if ( count === 1 ) {
					await page.waitForTimeout( 50 );
					// One item stays where it is, also under the pointer.
					expect( await read( page ) ).toEqual( [] );
					await page.waitForTimeout( 150 );
					expect( await isInPlace( page ) ).toEqual( [
						[ '0', true, 0 ],
					] );
					continue;
				}
				at = wrap( at + step );
				expect( await until( page, /settle/ ) ).toEqual(
					way === 'call'
						? [ `change ${ at } api`, `settle ${ at }` ]
						: dragTo( at )
				);
				expect( await isInPlace( page ) ).toEqual( [
					[ String( at ), true, 0 ],
				] );
			}
		}
		expect( await page.locator( '.zenlightbox-slide' ).count() ).toBe(
			count
		);
		expect( warnings ).toEqual( [] );
	} );
}

for ( const dir of [ 'ltr', 'rtl' ] as const ) {
	test( `goTo() moves toward the item, ${ dir }`, async ( { page } ) => {
		for ( const [ steps, from, target ] of [
			// Around the start, around the end, and from end to end.
			[ -1, 3, 2 ],
			[ -1, 3, 0 ],
			[ 5, 1, 2 ],
			[ 0, 0, 3 ],
		] as const ) {
			await open( page, { count: 4, loop: true, duration: 200, dir } );
			for ( let step = 0; step < Math.abs( steps ); step++ ) {
				await page.evaluate( ( isBack ) => {
					const { engine } = window as unknown as Lab;
					engine[ isBack ? 'prev' : 'next' ]();
				}, steps < 0 );
				await until( page, /settle/ );
			}
			expect( await index( page ) ).toBe( from );
			// The first place beside the middle where the old item is seen.
			const moved = await page.evaluate(
				async ( [ old, next ] ) => {
					const { lightbox } = window as unknown as Lab;
					const slide = document.querySelector(
						`[data-zenlightbox-index="${ old }"]`
					)!;
					const places: number[] = [];
					const settled = new Promise( ( done ) =>
						lightbox.on( 'settle', done )
					);
					let isDone = false;
					void settled.then( () => ( isDone = true ) );
					lightbox.goTo( next );
					while ( ! isDone ) {
						await new Promise( requestAnimationFrame );
						places.push( slide.getBoundingClientRect().x );
					}
					return places.find( ( x ) => Math.abs( x ) > 3 )!;
				},
				[ from, target ] as const
			);
			const isLeft = target > from === ( dir === 'ltr' );
			expect( moved < 0, `${ from } to ${ target }` ).toBe( isLeft );
			await until( page, /settle/ );
			expect( await index( page ) ).toBe( target );
			expect( await isInPlace( page ) ).toEqual( [
				[ String( target ), true, 0 ],
			] );
			await page.evaluate( () =>
				( window as unknown as Lab ).lightbox.destroy()
			);
		}
	} );
}

test( 'five quick next() calls end on one item', async ( { page } ) => {
	await open( page, { count: 4, at: 3, loop: true, duration: 300 } );
	await page.evaluate( async () => {
		for ( let count = 0; count < 5; count++ ) {
			( window as unknown as Lab ).engine.next();
			await new Promise( ( done ) => setTimeout( done, 30 ) );
		}
	} );
	const log = await until( page, /settle/ );
	const moves = log.slice( 0, -1 );
	expect( moves.length ).toBeGreaterThanOrEqual( 1 );
	expect( moves.length ).toBeLessThanOrEqual( 5 );
	test.info().annotations.push( {
		type: 'moves',
		description: String( moves.length ),
	} );
	expect( log ).toEqual( [
		...moves.map( ( _, count ) => `change ${ ( 4 + count ) % 4 } api` ),
		`settle ${ ( 3 + moves.length ) % 4 }`,
	] );
	expect( await index( page ) ).toBe( ( 3 + moves.length ) % 4 );
	expect( await isInPlace( page ) ).toHaveLength( 1 );
} );

test( 'a page with the stylesheet of the slider changes nothing', async ( {
	page,
} ) => {
	const style = () =>
		page.evaluate( () => {
			const read = ( name: string ) =>
				getComputedStyle(
					document.querySelector( `.zenlightbox-${ name }` )!
				);
			return [
				read( 'stage' ).touchAction,
				read( 'stage' ).overflowX,
				read( 'track' ).transitionProperty,
				read( 'slide' ).width,
			];
		} );
	const expected = [ 'none', 'clip', 'transform', '1280px' ];
	await open( page );
	expect( await style() ).toEqual( expected );
	await page.addStyleTag( { url: '/vendor/swiper/swiper-bundle.min.css' } );
	expect( await style() ).toEqual( expected );
} );

test( 'a move ends when less motion is asked for while it is open', async ( {
	page,
} ) => {
	await open( page, { duration: 300 } );
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	expect(
		await page
			.locator( '.zenlightbox-track' )
			.evaluate( ( node ) => getComputedStyle( node ).transitionProperty )
	).not.toBe( 'none' );
	await page.evaluate( () =>
		( window as unknown as Lab ).lightbox.goTo( 1 )
	);
	expect( await until( page, /settle/ ) ).toEqual( [
		'change 1 api',
		'settle 1',
	] );
} );

test( 'focus comes back when a drag blurs a button', async ( { page } ) => {
	await open( page );
	await page.locator( '.zenlightbox-close' ).focus();
	await drag( page, -800 );
	await until( page, /settle/ );
	expect(
		await page.evaluate( () => document.activeElement!.className )
	).toContain( 'zenlightbox' );
	const before = await page.evaluate( () => window.scrollY );
	await page.keyboard.press( 'PageDown' );
	await wait( page );
	expect( await page.evaluate( () => window.scrollY ) ).toBe( before );
	await page.keyboard.press( 'Escape' );
	await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
} );

test( 'a press is a tap, and a drag is none', async ( { page } ) => {
	await open( page );
	await page.evaluate( () => {
		const { engine, log } = window as unknown as Lab;
		engine.on( 'tap', ( { target, x, y, pointerType } ) => {
			const { tagName } = target as Element;
			log.push( `tap ${ tagName } ${ x } ${ y } ${ pointerType }` );
		} );
		const button = document.createElement( 'button' );
		button.textContent = 'Inside';
		button.setAttribute(
			'style',
			'position: absolute; inset: 200px 100px 200px 1060px; width: auto'
		);
		document.querySelector( '.zenlightbox-slide' )!.append( button );
	} );
	await page.mouse.click( 1100, 450 );
	expect( await read( page ) ).toEqual( [ 'tap BUTTON 1100 450 mouse' ] );
	await page.mouse.click( 1100, 450, { button: 'right' } );
	// From the button, which may have focus now, and off it: the slider follows
	// the pointer only once it has left a button with focus. What is left has to
	// be more than half the stage, or a drag that takes its time goes back.
	await drag( page, -1000, { hold: 400 } );
	expect( await until( page, /settle/ ) ).toEqual( dragTo( 1 ) );
	// The slide itself.
	await page.mouse.click( 100, 700 );
	await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
	expect( await read( page ) ).toEqual( [
		'tap DIV 100 700 mouse',
		'close',
	] );
} );

test( 'a click beside the image closes while a move runs', async ( {
	page,
} ) => {
	for ( const delay of [ 0, 100, 200 ] ) {
		// To the last item: no slide lies behind the one that leaves.
		await open( page, { count: 4, at: 2, loop: true, duration: 300 } );
		await page.getByRole( 'button', { name: 'Next', exact: true } ).click();
		await page.waitForTimeout( delay );
		await page.mouse.click( 30, 700 );
		await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
	}
} );

for ( const loop of [ false, true ] ) {
	test( `a move right after a new size of the stage stays, loop ${ loop }`, async ( {
		page,
	} ) => {
		await open( page, { loop } );
		// The frame after the size is told, behind what the slider does in it.
		await page.locator( '.zenlightbox-stage' ).evaluate(
			( stage: HTMLElement ) =>
				new Promise< void >( ( done ) => {
					const { clientWidth } = stage;
					new ResizeObserver( () => {
						if ( stage.clientWidth !== clientWidth ) {
							requestAnimationFrame( () => {
								const { engine } = window as unknown as Lab;
								engine.next();
								done();
							} );
						}
					} ).observe( stage );
					stage.style.inlineSize = '1000px';
				} )
		);
		expect( await until( page, /settle/ ) ).toEqual( [
			'change 1 api',
			'settle 1',
		] );
		expect( await index( page ) ).toBe( 1 );
		expect( await isInPlace( page ) ).toEqual( [ [ '1', true, 0 ] ] );
	} );
}

test( 'a drag that the browser cancels ends', async ( { page } ) => {
	await open( page );
	const stageOf = page.locator( '.zenlightbox-stage' );
	// Each browser has a number of its own for the mouse.
	await stageOf.evaluate( ( stage ) =>
		stage.addEventListener(
			'pointerdown',
			( event ) => {
				const { pointerId } = event as PointerEvent;
				Object.assign( window, { pointerId } );
			},
			{ capture: true }
		)
	);
	await page.mouse.move( 1040, 450 );
	await page.mouse.down();
	await page.mouse.move( 140, 450, { steps: 10 } );
	await expect( page.locator( '.is-dragging' ) ).toHaveCount( 1 );
	await stageOf.evaluate( ( stage ) => {
		const { pointerId } = window as unknown as { pointerId: number };
		stage.dispatchEvent(
			new PointerEvent( 'pointercancel', {
				pointerId,
				pointerType: 'mouse',
				bubbles: true,
			} )
		);
	} );
	expect( await until( page, /settle/ ) ).toEqual( dragTo( 1 ) );
	await expect( page.locator( '.is-dragging' ) ).toHaveCount( 0 );
	// It follows the pointer no more.
	await page.mouse.move( 900, 450, { steps: 4 } );
	await page.mouse.up();
	await wait( page );
	expect( await read( page ) ).toEqual( [] );
	expect( await isInPlace( page ) ).toEqual( [ [ '1', true, 0 ] ] );
} );

for ( const loop of [ false, true ] ) {
	test( `a listener may end it amid a move, loop ${ loop }`, async ( {
		page,
	} ) => {
		for ( const [ event, method ] of [
			[ 'change', 'destroy' ],
			[ 'change', 'close' ],
			[ 'settle', 'destroy' ],
		] as const ) {
			for ( const way of [ 'call', 'drag' ] ) {
				await open( page, { loop } );
				await page.evaluate(
					( [ name, end ] ) => {
						const { lightbox } = window as unknown as Lab;
						lightbox.on( name, () => void lightbox[ end ]() );
					},
					[ event, method ] as const
				);
				if ( way === 'call' ) {
					await page.evaluate( () =>
						( window as unknown as Lab ).lightbox.goTo( 1 )
					);
				} else {
					await drag( page, -800 );
				}
				await until( page, /close/ );
				await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
			}
		}
		// A new list amid a move.
		await open( page, { loop } );
		await page.evaluate( () => {
			const { lightbox } = window as unknown as Lab;
			const off = lightbox.on( 'change', () => {
				off();
				lightbox.setItems( [
					{ src: '/tests/fixtures/grid-1.png' },
					{ src: '/tests/fixtures/grid-2.png' },
				] );
			} );
		} );
		await drag( page, -800 );
		await wait( page );
		expect( await index( page ) ).toBe( 1 );
		expect( await isInPlace( page ) ).toEqual( [ [ '1', true, 0 ] ] );
		// In loop mode the slider puts the old ones back as it goes.
		await expect( page.locator( '.zenlightbox-slide' ) ).toHaveCount( 2 );
	} );
}

test( 'leaves no listener outside the dialog', async ( { page } ) => {
	await page.evaluate( () => {
		const counts: Record< string, number > = {};
		Object.assign( window, { counts } );
		for ( const [ target, name ] of [
			[ document, 'document' ],
			[ window, 'window' ],
		] as const ) {
			const add = target.addEventListener;
			const remove = target.removeEventListener;
			target.addEventListener = function (
				type: string,
				handler: EventListener,
				options?: AddEventListenerOptions
			) {
				const key = `${ name } ${ type }`;
				counts[ key ] = ( counts[ key ] ?? 0 ) + 1;
				options?.signal?.addEventListener( 'abort', () => {
					counts[ key ]!--;
				} );
				add.call( target, type, handler, options );
			};
			target.removeEventListener = function (
				type: string,
				handler: EventListener,
				options?: EventListenerOptions
			) {
				counts[ `${ name } ${ type }` ]!--;
				remove.call( target, type, handler, options );
			};
		}
	} );
	await open( page );
	const counts = () =>
		page.evaluate( () =>
			Object.entries(
				( window as unknown as { counts: Record< string, number > } )
					.counts
			).filter( ( [ , count ] ) => count )
		);
	expect( ( await counts() ).length ).toBeGreaterThan( 5 );
	await drag( page, -800 );
	await until( page, /settle/ );
	await page.evaluate( () =>
		( window as unknown as Lab ).lightbox.destroy()
	);
	expect( await counts() ).toEqual( [] );
} );

test( 'works from the ES modules', async ( { page } ) => {
	await page.goto( '/demo/module.html' );
	await page.locator( '#open' ).click();
	await drag( page, -800 );
	await expect( page.locator( '.is-current' ) ).toHaveAttribute(
		'data-zenlightbox-index',
		'1'
	);
} );
