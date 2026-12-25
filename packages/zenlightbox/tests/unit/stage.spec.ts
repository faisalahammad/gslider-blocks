/**
 * The stage and the moves between items, with an engine that only keeps the
 * books. What needs a layout is in tests/browser/stage.spec.ts.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EVENT_NAMES } from '../../src/core/events.js';
import { createLightbox } from '../../src/index.js';
import type { EngineFactory, ZenLightboxOptions } from '../../src/index.js';
import {
	dialogs,
	fakeAnimation,
	modal,
	runAnimations,
	stopAnimations,
	useDialog,
} from './helpers/dialog.js';
import { createFakeEngine } from './helpers/fakeEngine.js';
import { mockMedia } from './helpers/media.js';

useDialog();

const names = ( ...list: string[] ) =>
	list.map( ( name ) => ( { src: `${ name }.jpg` } ) );
const logged = vi.spyOn( console, 'error' );

beforeEach( () => void logged.mockReset() );
afterEach( () => {
	stopAnimations();
	vi.unstubAllGlobals();
	expect( logged ).not.toHaveBeenCalled();
	expect( dialogs() ).toEqual( [] );
	document.body.replaceChildren();
	expect( document.documentElement.getAttributeNames() ).toEqual( [] );
} );

/** A lightbox of three images, its engine, and its events in one line each. */
function create(
	options: ZenLightboxOptions = {},
	engineOptions?: Parameters< typeof createFakeEngine >[ 0 ]
) {
	const engine = createFakeEngine( engineOptions );
	const lightbox = createLightbox( {
		items: names( 'a', 'b', 'c' ),
		engine: engine.factory,
		...options,
	} );
	const log: string[] = [];
	for ( const name of EVENT_NAMES ) {
		lightbox.on( name, ( { detail } ) => {
			const { index, previousIndex, item, cause } = detail as {
				index?: number;
				previousIndex?: number;
				item?: { src: string };
				cause?: string;
			};
			const from =
				previousIndex === undefined ? '' : `${ previousIndex }>`;
			const file = item?.src.replace( /.*\/|\.jpg/g, '' );
			log.push(
				[ name, index === undefined ? '' : from + index, file, cause ]
					.filter( Boolean )
					.join( ' ' )
			);
		} );
	}
	return { lightbox, engine, log };
}

const find = ( selector: string ) =>
	document.querySelector< HTMLElement >( selector )!;
const slides = () => [
	...document.querySelectorAll< HTMLElement >( '.zenlightbox-slide' ),
];
/** The state of each slide: the current one is "on". */
const states = () =>
	slides().map( ( slide ) => {
		const state = [
			slide.classList.contains( 'is-current' ),
			! slide.hasAttribute( 'inert' ),
			! slide.hasAttribute( 'aria-hidden' ),
		];
		expect( new Set( state ).size ).toBe( 1 );
		return state[ 0 ] ? 'on' : 'off';
	} );
const later = () => new Promise( ( done ) => setTimeout( done, 5 ) );

describe( 'the tree', () => {
	it( 'has one slide for each item', () => {
		const lightbox = createLightbox( {
			items: [ 1, 2, 3 ].map( () => ( { type: 'vimeo', videoId: '1' } ) ),
			engine: createFakeEngine().factory,
		} );
		lightbox.open( 1 );
		const stage = find( '.zenlightbox-stage' );
		expect( stage.parentElement!.className ).toBe( 'zenlightbox-wrapper' );
		expect( stage.previousElementSibling!.className ).toBe(
			'zenlightbox-backdrop'
		);
		expect( stage.nextElementSibling!.className ).toBe(
			'zenlightbox-close'
		);
		// Without modules nothing shows an item of this type. Its error state is
		// in loading.spec.ts.
		for ( const slide of slides() ) {
			slide.replaceChildren();
			slide.classList.remove( 'is-error' );
		}
		expect( stage.outerHTML ).toBe(
			'<div class="zenlightbox-stage"><div class="zenlightbox-track">' +
				'<div class="zenlightbox-slide" data-zenlightbox-index="0" role="group" aria-label="Video 1 of 3" inert="" aria-hidden="true"></div>' +
				'<div class="zenlightbox-slide is-current" data-zenlightbox-index="1" role="group" aria-label="Video 2 of 3"></div>' +
				'<div class="zenlightbox-slide" data-zenlightbox-index="2" role="group" aria-label="Video 3 of 3" inert="" aria-hidden="true"></div>' +
				'</div></div>'
		);
		lightbox.destroy();
	} );

	it( 'is given to the engine once the dialog is shown', () => {
		const { factory, calls } = createFakeEngine();
		let isShown: unknown;
		const { lightbox, log } = create( {
			engine: () => {
				isShown = dialogs().map( ( dialog ) => modal.has( dialog ) );
				return factory();
			},
		} );
		lightbox.open( 2 );
		expect( isShown ).toEqual( [ true ] );
		expect( calls ).toEqual( [
			[
				'mount',
				find( '.zenlightbox-stage' ),
				{
					track: find( '.zenlightbox-track' ),
					slides: slides(),
					index: 2,
					loop: true,
					rtl: false,
					duration: 300,
				},
			],
		] );
		expect( log ).toEqual( [ 'beforeopen 2 c', 'open 2 c' ] );
		lightbox.destroy();
	} );

	it( 'asks for no animation once the visitor wants less motion', () => {
		const { reducedMotion } = mockMedia();
		const { lightbox, engine } = create();
		lightbox.open();
		lightbox.next();
		reducedMotion( true );
		lightbox.next();
		lightbox.goTo( 0, { animate: true } );
		expect(
			engine.calls
				.filter( ( [ name ] ) => name === 'next' || name === 'goTo' )
				.map( ( call ) => call.at( -1 ) )
		).toEqual( [
			{ animate: true },
			{ animate: false },
			{ animate: false },
		] );
		lightbox.destroy();
	} );

	it( 'follows direction, time and the wish for less motion', () => {
		const media = vi.fn( () => ( { matches: true } ) );
		for ( const [ options, isLess, expected ] of [
			[ { dir: 'rtl' }, false, { rtl: true, duration: 300 } ],
			[ { slideDuration: 0 }, false, { rtl: false, duration: 0 } ],
			[ { slideDuration: 2000 }, false, { duration: 2000 } ],
			[ { slideDuration: 2000 }, true, { duration: 0 } ],
		] as const ) {
			if ( isLess ) {
				vi.stubGlobal( 'matchMedia', media );
			}
			const { lightbox, engine } = create( options );
			lightbox.open();
			expect( engine.calls[ 0 ]![ 2 ] ).toEqual(
				expect.objectContaining( expected )
			);
			lightbox.destroy();
		}
		expect( media ).toHaveBeenCalledWith(
			'(prefers-reduced-motion: reduce)'
		);
	} );
} );

describe( 'an engine that cannot start', () => {
	it( 'is missed before `beforeopen`', () => {
		const warn = vi.spyOn( console, 'warn' ).mockReturnValue();
		for ( const engine of [ undefined, null, {}, 'swipe' ] ) {
			const { lightbox, log } = create( {
				engine: engine as unknown as EngineFactory,
			} );
			expect( lightbox.open() ).toBe( false );
			expect( log ).toEqual( [] );
		}
		warn.mockRestore();
	} );

	it( 'leaves the page as it was', () => {
		const opener = document.createElement( 'button' );
		document.body.append( opener );
		opener.focus();
		const before = document.documentElement.outerHTML;
		const disconnect = vi.spyOn( MutationObserver.prototype, 'disconnect' );
		const { factory, calls } = createFakeEngine( { failMount: true } );
		for ( const engine of [
			factory,
			() => {
				throw new Error( 'No factory' );
			},
			() => null,
			() => ( {} ),
			() => ( { mount() {} } ),
		] ) {
			logged.mockReset();
			const { lightbox, log } = create( {
				engine: engine as EngineFactory,
				scrollLock: 'root',
			} );
			expect( lightbox.open( 1, { opener } ) ).toBe( false );
			expect( logged ).toHaveBeenCalledTimes( 1 );
			expect( lightbox.isOpen ).toBe( false );
			expect( lightbox.index ).toBe( 0 );
			expect( log ).toEqual( [ 'beforeopen 1 b' ] );
			expect( document.documentElement.outerHTML ).toBe( before );
			expect( document.activeElement ).toBe( opener );
		}
		// The one that got as far as an engine is asked to clean up.
		expect( calls.map( ( [ name ] ) => name ) ).toEqual( [
			'mount',
			'destroy',
		] );
		// Two for each: of the dialog, and of its focus.
		expect( disconnect ).toHaveBeenCalledTimes( 10 );
		disconnect.mockRestore();
		logged.mockReset();
	} );

	it( 'does not stop the next try', () => {
		const { factory } = createFakeEngine();
		let isReady = false;
		const { lightbox } = create( {
			engine: () => {
				if ( ! isReady ) {
					throw new Error( 'Later' );
				}
				return factory();
			},
		} );
		expect( lightbox.open() ).toBe( false );
		logged.mockReset();
		isReady = true;
		expect( lightbox.open() ).toBe( true );
		lightbox.destroy();
	} );

	it( 'may call destroy() while it starts', () => {
		const { factory, calls } = createFakeEngine();
		const { lightbox, log } = create( {
			engine: () => {
				lightbox.destroy();
				return factory();
			},
		} );
		expect( lightbox.open() ).toBe( false );
		expect( log ).toEqual( [ 'beforeopen 0 a', 'destroy' ] );
		expect( calls.at( -1 ) ).toEqual( [ 'destroy' ] );
	} );
} );

describe( 'goTo', () => {
	it( 'moves, with `change` and then `settle`', () => {
		const { lightbox, engine, log } = create();
		lightbox.open();
		log.length = 0;
		expect( states() ).toEqual( [ 'on', 'off', 'off' ] );
		expect( lightbox.goTo( 2 ) ).toBe( true );
		expect( lightbox.index ).toBe( 2 );
		expect( states() ).toEqual( [ 'off', 'off', 'on' ] );
		expect( log ).toEqual( [ 'change 0>2 c api', 'settle 2 c' ] );
		expect( lightbox.goTo( 1, { animate: false } ) ).toBe( true );
		lightbox.goTo( 0, { animate: 'no' } as object );
		expect( engine.calls.slice( 1 ) ).toEqual( [
			[ 'goTo', 2, { animate: true } ],
			[ 'goTo', 1, { animate: false } ],
			[ 'goTo', 0, { animate: true } ],
		] );
		lightbox.destroy();
	} );

	it( 'refuses what is no other item', () => {
		const { lightbox, engine, log } = create();
		expect( lightbox.goTo( 1 ) ).toBe( false );
		lightbox.open( 1 );
		log.length = 0;
		for ( const index of [
			1,
			3,
			1.5,
			-1,
			NaN,
			'2',
			Infinity,
			undefined,
			null,
			2n,
			Object( 2 ),
			[ 2 ],
			Symbol( 'x' ),
		] ) {
			expect( lightbox.goTo( index as number ) ).toBe( false );
		}
		expect( engine.calls ).toHaveLength( 1 );
		lightbox.close();
		expect( lightbox.goTo( 2 ) ).toBe( false );
		lightbox.destroy();
		expect( lightbox.goTo( 2 ) ).toBe( false );
		expect( log ).toEqual( [
			'beforeclose 1 b api',
			'close 1 b',
			'destroy',
		] );
	} );

	it( 'is what open() does while it is open', () => {
		const { lightbox, log } = create();
		lightbox.open();
		log.length = 0;
		expect( lightbox.open( 2 ) ).toBe( true );
		expect( lightbox.open( 2 ) ).toBe( false );
		// It moves nothing into the list here.
		expect( lightbox.open( 9 ) ).toBe( false );
		expect( lightbox.index ).toBe( 2 );
		// Without an index nothing was asked for.
		expect( lightbox.open() ).toBe( false );
		expect( lightbox.index ).toBe( 2 );
		expect( lightbox.open( 0 ) ).toBe( true );
		expect( log ).toEqual( [
			'change 0>2 c api',
			'settle 2 c',
			'change 2>0 a api',
			'settle 0 a',
		] );
		expect( dialogs() ).toHaveLength( 1 );
		lightbox.destroy();
	} );

	it( 'waits for an engine that answers later', async () => {
		const { lightbox, log } = create( {}, { async: true } );
		lightbox.open();
		await later();
		expect( log ).toEqual( [ 'beforeopen 0 a', 'open 0 a' ] );
		log.length = 0;
		expect( lightbox.goTo( 2 ) ).toBe( true );
		expect( lightbox.index ).toBe( 0 );
		expect( states() ).toEqual( [ 'on', 'off', 'off' ] );
		expect( log ).toEqual( [] );
		await later();
		expect( lightbox.index ).toBe( 2 );
		expect( states() ).toEqual( [ 'off', 'off', 'on' ] );
		expect( log ).toEqual( [ 'change 0>2 c api', 'settle 2 c' ] );
		lightbox.destroy();
	} );

	it( 'takes a second call before the first is answered', async () => {
		const { lightbox, log } = create( {}, { async: true } );
		lightbox.open();
		log.length = 0;
		expect( lightbox.goTo( 1 ) ).toBe( true );
		expect( lightbox.goTo( 2 ) ).toBe( true );
		await later();
		expect( log ).toEqual( [
			'change 0>1 b api',
			'change 1>2 c api',
			'settle 2 c',
		] );
		lightbox.destroy();
	} );

	it( 'can be called from a `change` listener', () => {
		const { lightbox, log } = create();
		lightbox.open();
		log.length = 0;
		const off = lightbox.on( 'change', () => {
			off();
			lightbox.goTo( 2 );
		} );
		lightbox.goTo( 1 );
		// The engine settles twice. The first one belongs to the past.
		expect( log ).toEqual( [
			'change 0>1 b api',
			'change 1>2 c api',
			'settle 2 c',
		] );
		expect( states() ).toEqual( [ 'off', 'off', 'on' ] );
		lightbox.destroy();
	} );

	it( 'works from `open`, and not once it closes', () => {
		const answers: unknown[] = [];
		const { lightbox, log } = create( {
			on: {
				beforeopen: () => void answers.push( lightbox.goTo( 1 ) ),
				open: () => void answers.push( lightbox.goTo( 1 ) ),
				beforeclose: () =>
					void answers.push( lightbox.goTo( 2 ), lightbox.open( 2 ) ),
				close: () => void answers.push( lightbox.goTo( 2 ) ),
			},
		} );
		lightbox.open();
		runAnimations( fakeAnimation().animation );
		lightbox.close();
		expect( lightbox.goTo( 0 ) ).toBe( false );
		lightbox.destroy();
		expect( answers ).toEqual( [ false, true, false, false, false ] );
		expect( log.filter( ( line ) => /change/.test( line ) ) ).toEqual( [
			'change 0>1 b api',
		] );
	} );

	it( 'does not move what a getter of its options closed', () => {
		const { lightbox, engine } = create();
		lightbox.open();
		const options = {
			get animate() {
				lightbox.close();
				return true;
			},
		};
		expect( lightbox.goTo( 1, options ) ).toBe( false );
		expect( engine.calls.map( ( [ name ] ) => name ) ).toEqual( [
			'mount',
			'destroy',
		] );
	} );

	it( 'says no when the engine throws', () => {
		const { factory } = createFakeEngine();
		const { lightbox } = create( {
			engine: () => ( {
				...factory(),
				goTo() {
					throw new Error( 'Stuck' );
				},
			} ),
		} );
		lightbox.open();
		expect( lightbox.goTo( 1 ) ).toBe( false );
		expect( lightbox.index ).toBe( 0 );
		expect( logged ).toHaveBeenCalledTimes( 1 );
		logged.mockReset();
		lightbox.destroy();
	} );
} );

describe( 'the engine', () => {
	it( 'tells a drag from a call', async () => {
		const { lightbox, engine, log } = create( {}, { async: true } );
		lightbox.open();
		log.length = 0;
		engine.drag( true );
		expect( dialogs()[ 0 ]!.className ).toBe(
			'zenlightbox is-open is-dragging'
		);
		engine.drag( false );
		engine.userChange( 1 );
		expect( dialogs()[ 0 ]!.className ).toBe(
			'zenlightbox is-open is-forward'
		);
		expect( log ).toEqual( [ 'change 0>1 b drag' ] );
		await later();
		// While a call waits for its answer, too.
		lightbox.goTo( 0 );
		engine.userChange( 2 );
		await later();
		expect( log ).toEqual( [
			'change 0>1 b drag',
			'settle 1 b',
			'change 1>2 c drag',
			'change 2>0 a api',
			'settle 0 a',
		] );
		lightbox.destroy();
	} );

	it( 'is not followed when it breaks the rules', () => {
		const { lightbox, engine, log } = create();
		lightbox.open( 1 );
		log.length = 0;
		const byUser = true;
		const previousIndex = 0;
		// What belongs to no move, and what is no item.
		engine.emit( 'settle', { index: 1 } );
		for ( const index of [ 1, -1, 3, 0.5, NaN ] ) {
			engine.emit( 'change', { index, previousIndex, byUser } );
		}
		expect( log ).toEqual( [] );
		expect( lightbox.index ).toBe( 1 );
		// A move that nobody asked for.
		engine.emit( 'change', { index: 0, previousIndex: 1, byUser: false } );
		expect( log.splice( 0 ) ).toEqual( [ 'change 1>0 a api' ] );
		engine.emit( 'settle', { index: 0 } );
		log.length = 0;
		// A snap-back.
		engine.drag( true );
		engine.drag( false );
		engine.emit( 'settle', { index: 1 } );
		expect( log ).toEqual( [] );
		lightbox.destroy();
	} );

	it( 'is destroyed once, with every way to end', () => {
		for ( const end of [ 'close', 'destroy' ] as const ) {
			const { lightbox, engine } = create();
			lightbox.open();
			lightbox[ end ]();
			lightbox.destroy();
			expect( engine.calls.slice( 1 ) ).toEqual( [ [ 'destroy' ] ] );
		}
		const { lightbox, engine } = create();
		lightbox.open();
		dialogs()[ 0 ]!.remove();
		expect( lightbox.goTo( 1 ) ).toBe( false );
		expect( engine.calls.slice( 1 ) ).toEqual( [ [ 'destroy' ] ] );
		// Each open has an engine of its own.
		lightbox.open();
		lightbox.destroy();
		expect( engine.calls.map( ( [ name ] ) => name ) ).toEqual( [
			'mount',
			'destroy',
			'mount',
			'destroy',
		] );
	} );

	it( 'is not heard after the end', async () => {
		const { lightbox, engine, log } = create( {}, { async: true } );
		lightbox.open();
		lightbox.goTo( 2 );
		lightbox.destroy();
		log.length = 0;
		engine.userChange( 1 );
		engine.drag( true );
		engine.tap( null );
		await later();
		expect( log ).toEqual( [] );
		expect( lightbox.index ).toBe( 0 );
	} );

	it( 'does not change what `close` tells while it is destroyed', () => {
		const { factory } = createFakeEngine();
		const { lightbox, log } = create( {
			engine: () => ( {
				...factory(),
				destroy: () => lightbox.setItems( names( 'd' ) ),
			} ),
		} );
		lightbox.open( 2 );
		lightbox.close();
		expect( log.at( -1 ) ).toBe( 'close 2 c' );
		expect( lightbox.items ).toHaveLength( 1 );
	} );

	it( 'may be destroyed or closed inside `change`', () => {
		for ( const end of [ 'destroy', 'close' ] as const ) {
			const { lightbox, engine, log } = create( {
				on: { change: ( event ) => void event.lightbox[ end ]() },
			} );
			lightbox.open();
			log.length = 0;
			expect( lightbox.goTo( 1 ) ).toBe( true );
			// The engine goes on with the `settle` of that move.
			expect( log.join() ).not.toContain( 'settle' );
			expect( log ).toContain( 'close 1 b' );
			expect( lightbox.index ).toBe( 1 );
			expect( dialogs() ).toEqual( [] );
			expect( engine.calls.map( ( [ name ] ) => name ) ).toEqual( [
				'mount',
				'goTo',
				'destroy',
			] );
			lightbox.destroy();
		}
	} );

	it( 'does not stop the close when it throws', () => {
		const { factory } = createFakeEngine();
		const { lightbox, log } = create( {
			engine: () => ( {
				...factory(),
				destroy() {
					throw new Error( 'Stuck' );
				},
			} ),
		} );
		lightbox.open();
		expect( lightbox.close() ).toBe( true );
		expect( log.at( -1 ) ).toBe( 'close 0 a' );
		expect( logged ).toHaveBeenCalledTimes( 1 );
		logged.mockReset();
	} );

	it( 'may answer during the fade out', async () => {
		const opener = document.createElement( 'button' );
		document.body.append( opener );
		const { lightbox, log } = create(
			{
				items: [ { src: 'a.jpg' }, { src: 'b.jpg', opener } ],
				returnFocus: 'current',
			},
			{ async: true }
		);
		lightbox.open();
		lightbox.goTo( 1 );
		const fade = fakeAnimation();
		runAnimations( fade.animation );
		log.length = 0;
		lightbox.close();
		await later();
		fade.finish();
		await later();
		expect( log ).toEqual( [
			'beforeclose 0 a api',
			'change 0>1 b api',
			'settle 1 b',
			'close 1 b',
		] );
		expect( document.activeElement ).toBe( opener );
	} );
} );

describe( 'a tap', () => {
	const button = () => {
		const child = document.createElement( 'button' );
		slides()[ 0 ]!.append( child );
		return child;
	};

	it( 'beside the item closes', () => {
		for ( const selector of [ 'stage', 'track', 'slide' ] ) {
			const { lightbox, engine, log } = create();
			lightbox.open();
			log.length = 0;
			engine.tap( button() );
			engine.tap( null );
			engine.tap( document );
			expect( log ).toEqual( [] );
			engine.tap( find( `.zenlightbox-${ selector }` ) );
			expect( log ).toEqual( [
				'beforeclose 0 a backdrop',
				'close 0 a',
			] );
		}
	} );

	it( 'does nothing with `closeOnBackdrop: false`', () => {
		const { lightbox, engine } = create( { closeOnBackdrop: false } );
		lightbox.open();
		engine.tap( find( '.zenlightbox-stage' ) );
		expect( lightbox.isOpen ).toBe( true );
		lightbox.destroy();
	} );

	it( 'keeps the page from scrolling, but not a control from its focus', () => {
		const { lightbox } = create();
		lightbox.open();
		const child = button();
		for ( const [ target, isStopped ] of [
			[ find( '.zenlightbox-stage' ), true ],
			[ slides()[ 0 ]!, true ],
			[ child, false ],
		] as const ) {
			const event = new MouseEvent( 'mousedown', {
				bubbles: true,
				cancelable: true,
			} );
			target.dispatchEvent( event );
			expect( event.defaultPrevented ).toBe( isStopped );
		}
		lightbox.destroy();
	} );
} );

describe( 'setItems', () => {
	const files = ( { items }: { items: readonly unknown[] } ) =>
		( items as { src: string }[] ).map( ( { src } ) =>
			src.replace( /.*\/|\.jpg/g, '' )
		);

	it( 'keeps the index when it exists', () => {
		const { lightbox, engine, log } = create();
		lightbox.open( 1 );
		const old = slides();
		log.length = 0;
		lightbox.setItems( names( 'd', 'e', 'f', 'g' ) );
		expect( files( lightbox ) ).toEqual( [ 'd', 'e', 'f', 'g' ] );
		expect( Object.isFrozen( lightbox.items ) ).toBe( true );
		expect( lightbox.index ).toBe( 1 );
		expect( log.splice( 0 ) ).toEqual( [ 'settle 1 e' ] );
		expect( states() ).toEqual( [ 'off', 'on', 'off', 'off' ] );
		expect( slides().filter( ( slide ) => old.includes( slide ) ) ).toEqual(
			[]
		);
		expect( engine.calls.slice( 1 ) ).toEqual( [
			[ 'update', { slides: slides(), index: 1 } ],
		] );
		expect( lightbox.goTo( 3 ) ).toBe( true );
		expect( log ).toEqual( [ 'change 1>3 g api', 'settle 3 g' ] );
		lightbox.destroy();
	} );

	it( 'shows the last item of a shorter list', () => {
		const { lightbox, engine, log } = create();
		lightbox.open( 2 );
		log.length = 0;
		lightbox.setItems( names( 'd', 'e' ) );
		expect( lightbox.index ).toBe( 1 );
		expect( log ).toEqual( [ 'change 2>1 e api', 'settle 1 e' ] );
		expect( states() ).toEqual( [ 'off', 'on' ] );
		expect( engine.calls.at( -1 ) ).toEqual( [
			'update',
			{ slides: slides(), index: 1 },
		] );
		lightbox.destroy();
	} );

	it( 'does not hear what the engine says about the old list', async () => {
		const { factory, calls, emit } = createFakeEngine();
		const { lightbox, log } = create( {
			engine: () => {
				const engine = factory();
				return {
					...engine,
					// Not by the rules: new slides give no event.
					update( options ) {
						engine.update( options );
						emit( 'change', {
							index: 0,
							previousIndex: 1,
							byUser: false,
						} );
						emit( 'settle', { index: 0 } );
					},
				};
			},
		} );
		lightbox.open( 1 );
		log.length = 0;
		lightbox.setItems( names( 'd', 'e' ) );
		expect( log ).toEqual( [ 'settle 1 e' ] );
		expect( calls.at( -1 )![ 0 ] ).toBe( 'update' );
		lightbox.destroy();
	} );

	it( 'ends a drag and a move that waits', async () => {
		const { lightbox, engine, log } = create( {}, { async: true } );
		lightbox.open();
		lightbox.goTo( 2 );
		engine.drag( true );
		log.length = 0;
		lightbox.setItems( names( 'd', 'e', 'f' ) );
		expect( dialogs()[ 0 ]!.className ).toBe( 'zenlightbox is-open' );
		await later();
		// The move gets no `settle` of its own any more.
		expect( log ).toEqual( [ 'settle 0 d' ] );
		expect( lightbox.index ).toBe( 0 );
		lightbox.destroy();
	} );

	it( 'gives one `settle` to a gallery that loads more', async () => {
		for ( const async of [ false, true ] ) {
			for ( const event of [ 'change', 'settle' ] as const ) {
				const { lightbox, log } = create( {}, { async } );
				lightbox.on( event, ( { detail } ) => {
					const { length } = lightbox.items;
					// The second time there is nothing more to load.
					if ( detail.index === length - 1 ) {
						lightbox.setItems( names( 'a', 'b', 'c' ) );
					}
				} );
				lightbox.open();
				log.length = 0;
				lightbox.goTo( 2 );
				await later();
				expect( log ).toEqual( [ 'change 0>2 c api', 'settle 2 c' ] );
				lightbox.destroy();
			}
		}
	} );

	it( 'settles a `change` that a `settle` listener causes', () => {
		const { lightbox, log } = create();
		lightbox.open();
		lightbox.on( 'settle', () => lightbox.setItems( names( 'd', 'e' ) ) );
		log.length = 0;
		lightbox.goTo( 2 );
		expect( log ).toEqual( [
			'change 0>2 c api',
			'settle 2 c',
			'change 2>1 e api',
			'settle 1 e',
		] );
		lightbox.destroy();
	} );

	it( 'closes for an empty list', () => {
		const { lightbox, log } = create();
		lightbox.open( 1 );
		log.length = 0;
		const seen: unknown[] = [];
		lightbox.on( 'beforeclose', () => void seen.push( files( lightbox ) ) );
		lightbox.on( 'close', () => void seen.push( files( lightbox ) ) );
		lightbox.setItems( [] );
		expect( log ).toEqual( [ 'beforeclose 1 b api', 'close 1 b' ] );
		expect( seen ).toEqual( [ [ 'a', 'b', 'c' ], [] ] );
		expect( lightbox.items ).toEqual( [] );
		expect( lightbox.index ).toBe( 0 );
		expect( lightbox.open() ).toBe( false );
		lightbox.setItems( names( 'd' ) );
		expect( lightbox.open() ).toBe( true );
		lightbox.destroy();
	} );

	it( 'keeps the old list when a listener keeps the lightbox open', () => {
		const { lightbox, engine } = create();
		lightbox.open( 1 );
		const off = lightbox.on( 'beforeclose', ( event ) =>
			event.preventDefault()
		);
		lightbox.setItems( [] );
		expect( lightbox.isOpen ).toBe( true );
		expect( files( lightbox ) ).toEqual( [ 'a', 'b', 'c' ] );
		expect( engine.calls ).toHaveLength( 1 );
		off();
		lightbox.close();
		expect( files( lightbox ) ).toEqual( [ 'a', 'b', 'c' ] );
		lightbox.destroy();
	} );

	it( 'can change its mind during the fade out', async () => {
		const { lightbox, log } = create();
		lightbox.open( 2 );
		const fade = fakeAnimation();
		runAnimations( fade.animation );
		log.length = 0;
		lightbox.setItems( [] );
		expect( files( lightbox ) ).toEqual( [ 'a', 'b', 'c' ] );
		lightbox.setItems( names( 'd', 'e' ) );
		fade.finish();
		await later();
		expect( log ).toEqual( [
			'beforeclose 2 c api',
			'change 2>1 e api',
			'settle 1 e',
			'close 1 e',
		] );
		expect( files( lightbox ) ).toEqual( [ 'd', 'e' ] );
	} );

	it( 'notices a dialog that a script of the page took away', () => {
		const { lightbox, log } = create();
		lightbox.open( 2 );
		dialogs()[ 0 ]!.remove();
		log.length = 0;
		lightbox.setItems( names( 'd' ) );
		expect( log ).toEqual( [ 'close 2 c' ] );
		expect( files( lightbox ) ).toEqual( [ 'd' ] );
		expect( lightbox.index ).toBe( 0 );
	} );

	it( 'keeps a list that comes while the emptied dialog goes', () => {
		const opener = document.createElement( 'button' );
		document.body.append( opener );
		const { lightbox } = create( {
			items: [ ...names( 'a', 'b' ), { src: 'c.jpg', opener } ],
			returnFocus: 'current',
		} );
		lightbox.open( 2 );
		const { close } = HTMLDialogElement.prototype;
		HTMLDialogElement.prototype.close = function () {
			HTMLDialogElement.prototype.close = close;
			close.call( this );
			lightbox.setItems( names( 'd' ) );
		};
		lightbox.setItems( [] );
		expect( lightbox.isOpen ).toBe( false );
		expect( files( lightbox ) ).toEqual( [ 'd' ] );
		// That of the item shown last.
		expect( document.activeElement ).toBe( opener );
	} );

	it( 'moves the index into the list while closed', () => {
		const { lightbox, log } = create();
		lightbox.setItems( names( 'd', 'e', 'f' ) );
		lightbox.open( 2 );
		lightbox.close();
		log.length = 0;
		lightbox.setItems( names( 'g', 'h' ) );
		expect( lightbox.index ).toBe( 1 );
		lightbox.setItems( [] );
		expect( lightbox.index ).toBe( 0 );
		expect( log ).toEqual( [] );
		expect( dialogs() ).toEqual( [] );
		lightbox.destroy();
		lightbox.setItems( names( 'i' ) );
		expect( lightbox.items ).toEqual( [] );
	} );

	it( 'counts what is no list as an empty one', () => {
		for ( const given of [ undefined, null, 5, 'abc', { length: 2 } ] ) {
			const { lightbox } = create();
			lightbox.setItems( given as [] );
			expect( lightbox.items ).toEqual( [] );
		}
		const { lightbox } = create();
		lightbox.setItems( [ null, { src: 'javascript:x' } ] as never );
		expect(
			lightbox.items.map( ( item ) => 'src' in item && item.src )
		).toEqual( [ '', '' ] );
	} );

	it( 'works in every listener', () => {
		const run = (
			name: ( typeof EVENT_NAMES )[ number ],
			list: string[]
		) => {
			const { lightbox, log } = create();
			const off = lightbox.on( name, () => {
				off();
				lightbox.setItems( names( ...list ) );
			} );
			const didOpen = lightbox.open( 2 );
			lightbox.goTo( 0 );
			lightbox.close();
			lightbox.destroy();
			return [ didOpen, log.join( ', ' ) ];
		};
		// Before the dialog is built the new list counts.
		expect( run( 'beforeopen', [ 'd', 'e' ] ) ).toEqual( [
			true,
			'beforeopen 2 c, open 1 e, change 1>0 d api, settle 0 d, beforeclose 0 d api, close 0 d, destroy',
		] );
		expect( run( 'beforeopen', [] ) ).toEqual( [
			false,
			'beforeopen 2 c, destroy',
		] );
		expect( run( 'open', [ 'd', 'e' ] ) ).toEqual( [
			true,
			'beforeopen 2 c, open 2 c, change 2>1 e api, settle 1 e, change 1>0 d api, settle 0 d, beforeclose 0 d api, close 0 d, destroy',
		] );
		expect( run( 'open', [] ) ).toEqual( [
			true,
			'beforeopen 2 c, open 2 c, beforeclose 2 c api, close 2 c, destroy',
		] );
		expect( run( 'change', [ 'd' ] ) ).toEqual( [
			true,
			'beforeopen 2 c, open 2 c, change 2>0 a api, settle 0 d, beforeclose 0 d api, close 0 d, destroy',
		] );
		expect( run( 'beforeclose', [ 'd' ] ) ).toEqual( [
			true,
			'beforeopen 2 c, open 2 c, change 2>0 a api, settle 0 a, beforeclose 0 a api, settle 0 d, close 0 d, destroy',
		] );
		expect( run( 'beforeclose', [] ) ).toEqual( [
			true,
			'beforeopen 2 c, open 2 c, change 2>0 a api, settle 0 a, beforeclose 0 a api, close 0 a, destroy',
		] );
		expect( run( 'close', [ 'd' ] ) ).toEqual( [
			true,
			'beforeopen 2 c, open 2 c, change 2>0 a api, settle 0 a, beforeclose 0 a api, close 0 a, destroy',
		] );
	} );

	it( 'is safe while focus moves in and out of the dialog', () => {
		const proto = HTMLDialogElement.prototype;
		const { showModal, close } = proto;
		for ( const list of [ [ 'd' ], [] ] ) {
			for ( const moment of [ 'showModal', 'close' ] as const ) {
				const { lightbox, log } = create();
				const original = moment === 'close' ? close : showModal;
				proto[ moment ] = function () {
					proto[ moment ] = original;
					original.call( this );
					lightbox.setItems( names( ...list ) );
				};
				expect( lightbox.open( 2 ) ).toBe( true );
				lightbox.close();
				expect( files( lightbox ) ).toEqual( list );
				expect( lightbox.index ).toBe( 0 );
				const isLater = moment === 'showModal' && list.length > 0;
				expect( log ).toEqual( [
					'beforeopen 2 c',
					'open 2 c',
					...( isLater
						? [
								'change 2>0 d api',
								'settle 0 d',
								'beforeclose 0 d api',
								'close 0 d',
						  ]
						: [ 'beforeclose 2 c api', 'close 2 c' ] ),
				] );
				lightbox.destroy();
			}
		}
	} );
} );

describe( 'focus inside a slide', () => {
	/** Focuses a button in the current slide. */
	const enter = () => {
		// The dialog of jsdom does not take focus by itself.
		dialogs()[ 0 ]!.tabIndex = -1;
		const button = document.createElement( 'button' );
		find( '.zenlightbox-slide.is-current' ).append( button );
		button.focus();
		expect( document.activeElement ).toBe( button );
		return button;
	};

	it( 'goes to the dialog before the slide is left', () => {
		const { lightbox } = create();
		lightbox.open();
		const [ dialog ] = dialogs();
		const seen: unknown[] = [];
		lightbox.on(
			'change',
			() => void seen.push( document.activeElement === dialog )
		);
		enter();
		lightbox.goTo( 1 );
		enter();
		lightbox.setItems( names( 'd' ) );
		expect( seen ).toEqual( [ true, true ] );
		enter();
		lightbox.setItems( names( 'e', 'f' ) );
		expect( document.activeElement ).toBe( dialog );
		// A control of the dialog keeps it.
		const close = find( '.zenlightbox-close' );
		close.focus();
		lightbox.goTo( 1 );
		lightbox.setItems( names( 'g' ) );
		expect( document.activeElement ).toBe( close );
		lightbox.destroy();
	} );

	it( 'may give a list of its own while it goes', () => {
		const { lightbox } = create();
		lightbox.open();
		enter().addEventListener( 'blur', () =>
			lightbox.setItems( names( 'd', 'e' ) )
		);
		lightbox.setItems( names( 'f', 'g', 'h', 'i' ) );
		expect( lightbox.items ).toHaveLength( 4 );
		expect( states() ).toEqual( [ 'on', 'off', 'off', 'off' ] );
		lightbox.destroy();
	} );
} );

it( 'names no engine in the core', () => {
	const src = resolve( import.meta.dirname, '../../src' );
	const files = [
		resolve( src, 'engines/engine.ts' ),
		...readdirSync( resolve( src, 'core' ) ).map( ( file ) =>
			resolve( src, 'core', file )
		),
	];
	expect( files.length ).toBeGreaterThan( 10 );
	for ( const file of files ) {
		expect( readFileSync( file, 'utf8' ), file ).not.toMatch( /swiper/i );
	}
} );
