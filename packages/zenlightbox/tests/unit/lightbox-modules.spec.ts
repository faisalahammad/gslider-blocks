/** Modules in a real lightbox. The contract alone is in module.spec.ts. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ModuleApi } from '../../src/core/module.js';
import { PROVIDED_METHODS } from '../../src/core/module.js';
import { caption } from '../../src/modules/caption.js';
import { counter } from '../../src/modules/counter.js';
import { thumbnails } from '../../src/modules/thumbnails.js';
import type { EngineFactory } from '../../src/engines/engine.js';
import { createLightbox } from '../../src/index.js';
import type { RenderedItem, ZenLightboxOptions } from '../../src/index.js';
import { dialogs, useDialog } from './helpers/dialog.js';
import { createFakeEngine } from './helpers/fakeEngine.js';
import { watchLeaks } from './helpers/leaks.js';
import { createProbe } from './helpers/probeModule.js';

useDialog();

const errors = vi.spyOn( console, 'error' );
const warnings = vi.spyOn( console, 'warn' );
let leaks: ReturnType< typeof watchLeaks >;

beforeEach( () => {
	errors.mockReset();
	warnings.mockReset();
	leaks = watchLeaks();
} );
afterEach( async () => {
	// The stand-in for the dialog sends `close` in a later task.
	await later();
	leaks.check();
	leaks.restore();
	expect( errors ).not.toHaveBeenCalled();
	expect( warnings ).not.toHaveBeenCalled();
	expect( dialogs() ).toEqual( [] );
	document.body.replaceChildren();
} );

const later = () => new Promise( ( done ) => setTimeout( done, 5 ) );
const list = ( names: string ) =>
	[ ...names ].map( ( name ) => ( { src: `/${ name }.jpg` } ) );
const fail = () => {
	throw new Error( 'No' );
};

type Setups = Record<
	string,
	Omit< NonNullable< Parameters< typeof createProbe >[ 1 ] >, 'log' >
>;

/** A lightbox with one probe for each name, all of them on. */
function create( setups: Setups, options: ZenLightboxOptions = {} ) {
	const log: string[] = [];
	const engine = createFakeEngine();
	const probes = Object.entries( setups ).map( ( [ name, given ] ) =>
		createProbe( name, { log, ...given } )
	);
	const on = Object.fromEntries(
		Object.keys( setups ).map( ( name ) => [ name, true ] )
	);
	const lightbox = createLightbox( {
		items: list( 'abc' ),
		engine: engine.factory,
		modules: probes.map( ( { module } ) => module ),
		...on,
		...options,
	} );
	for ( const name of [ 'open', 'close', 'destroy' ] as const ) {
		lightbox.on( name, () => void log.push( name ) );
	}
	lightbox.on( 'change', ( { detail: { index, cause } } ) => {
		log.push( `${ index } ${ cause }` );
	} );
	return { lightbox, engine, log, api: () => probes[ 0 ]!.apis.at( -1 )! };
}

describe( 'the option `modules`', () => {
	it( 'is known, and so are the keys of a module in it', () => {
		createLightbox( { modules: [] } );
		const { module } = createProbe( 'a' );
		createLightbox( { modules: [ module ], a: false, aSize: 3 } as never );
		expect( warnings ).not.toHaveBeenCalled();
		createLightbox( { a: true } as never );
		expect( warnings ).toHaveBeenCalledOnce();
		warnings.mockReset();
	} );

	it( 'sets nothing up that is off', () => {
		const { lightbox, log } = create( { a: {} }, { a: false } as never );
		lightbox.open();
		lightbox.close();
		expect( log ).toEqual( [ 'open', 'close' ] );
	} );
} );

describe( 'the life of a module', () => {
	it( 'is one open, between the engine and `open`', () => {
		const { lightbox, log, engine } = create( {
			a: {
				setup( { elements, getSlide } ) {
					expect( engine.calls ).toHaveLength( 1 );
					expect( elements.dialog.open ).toBe( true );
					expect( getSlide( 1 ) ).toMatchObject( { media: null } );
					expect( getSlide( 3 ) ).toBeNull();
				},
				teardown( { elements } ) {
					expect( elements.stage.isConnected ).toBe( true );
					expect( engine.calls.at( -1 ) ).not.toEqual( [
						'destroy',
					] );
				},
			},
			b: {},
		} );
		const round = [ '+a', '+b', 'open', '-b', '!b', '-a', '!a', 'close' ];
		lightbox.open();
		lightbox.close();
		expect( log ).toEqual( round );
		engine.calls.length = 0;
		lightbox.open();
		lightbox.destroy();
		expect( log ).toEqual( [ ...round, ...round, 'destroy' ] );
	} );

	it( 'leaves nothing after twenty rounds, also when it fails', () => {
		const { lightbox } = create( {
			a: { setup: fail },
			b: { teardown: fail },
			c: {},
		} );
		for ( let count = 0; count < 20; count++ ) {
			expect( lightbox.open() ).toBe( true );
			expect( lightbox.close() ).toBe( true );
		}
		expect( errors ).toHaveBeenCalledTimes( 40 );
		errors.mockReset();
	} );

	it( 'ends with a set-up that destroys the lightbox', () => {
		const { lightbox, log } = create( {
			a: {},
			b: { setup: ( api ) => api.lightbox.destroy() },
			c: {},
		} );
		expect( lightbox.open() ).toBe( false );
		expect( log ).toEqual( [
			'+a',
			'+b',
			'destroy',
			'-b',
			'!b',
			'-a',
			'!a',
		] );
	} );

	it( 'ends when the page takes the dialog away', () => {
		const { lightbox, log } = create( { a: {} } );
		lightbox.open();
		dialogs()[ 0 ]!.remove();
		expect( lightbox.zoomIn() ).toBe( false );
		expect( log ).toEqual( [ '+a', 'open', '-a', '!a', 'close' ] );
	} );

	it( 'may call every method in its set-up', () => {
		const { lightbox, log } = create( {
			a: {
				setup( { lightbox: own, navigate } ) {
					expect( own.isOpen ).toBe( false );
					expect( own.open( 2 ) ).toBe( false );
					expect( own.goTo( 2 ) ).toBe( false );
					expect( own.close() ).toBe( false );
					expect( own.zoomIn() ).toBe( false );
					expect( navigate( 2, 'api' ) ).toBe( false );
					own.setItems( list( 'x' ) );
				},
			},
		} );
		expect( lightbox.open( 1 ) ).toBe( true );
		expect( lightbox.items ).toHaveLength( 1 );
		expect( log ).toEqual( [ '+a', 'open', '0 api', 'change a' ] );
		lightbox.destroy();
	} );

	it( 'may move the engine in its set-up', () => {
		const { lightbox, log } = create( {
			a: { setup: ( { engine } ) => engine.goTo( 2 ) },
		} );
		lightbox.open();
		expect( lightbox.index ).toBe( 2 );
		expect( log ).toEqual( [ '+a', 'open' ] );
		const slide = document.querySelector( '.is-current' )!;
		expect( slide.querySelector( 'img' )!.src ).toMatch( /c\.jpg$/ );
		lightbox.destroy();
	} );
} );

describe( 'the api', () => {
	it( 'moves with the cause it is given', () => {
		const { lightbox, log, api } = create( { a: {} } );
		lightbox.open();
		log.length = 0;
		expect( api().navigate( 2, 'thumbnail' ) ).toBe( true );
		expect( api().navigate( 2, 'thumbnail' ) ).toBe( false );
		expect( api().navigate( 9, 'thumbnail' ) ).toBe( false );
		expect( log ).toEqual( [ '2 thumbnail', 'change a' ] );
		lightbox.destroy();
	} );

	it( 'goes round with `next` and `prev`, as the arrows do', () => {
		const { lightbox, log, api } = create( { a: {} } );
		lightbox.open( 2 );
		log.length = 0;
		expect( api().navigate( 'next', 'slideshow' ) ).toBe( true );
		expect( api().navigate( 'prev', 'thumbnail' ) ).toBe( true );
		expect( log.filter( ( line ) => /^\d/.test( line ) ) ).toEqual( [
			'0 slideshow',
			'2 thumbnail',
		] );
		lightbox.destroy();

		const flat = create( { a: {} }, { loop: false } );
		flat.lightbox.open( 2 );
		flat.log.length = 0;
		expect( flat.api().navigate( 'next', 'slideshow' ) ).toBe( false );
		expect( flat.log ).toEqual( [] );
		expect( flat.api().navigate( 'prev', 'slideshow' ) ).toBe( true );
		expect( flat.lightbox.index ).toBe( 1 );
		flat.lightbox.destroy();
	} );

	it( 'provides a method, while the lightbox is open', () => {
		const { lightbox } = create( {
			a: {
				setup: ( { provide } ) =>
					provide( 'zoomTo', ( ratio: number ) => ratio > 1 ),
			},
		} );
		const answers = () =>
			PROVIDED_METHODS.filter( ( name ) =>
				( lightbox[ name ] as ( value: number ) => boolean )( 2 )
			);
		expect( answers() ).toEqual( [] );
		lightbox.open();
		expect( answers() ).toEqual( [ 'zoomTo' ] );
		expect( lightbox.zoomTo( 1 ) ).toBe( false );
		lightbox.close();
		expect( answers() ).toEqual( [] );
		lightbox.destroy();
		expect( answers() ).toEqual( [] );
	} );

	it( 'takes a key before the core', () => {
		const taken: string[] = [];
		const { lightbox } = create( {
			a: {
				setup: ( { onKey } ) =>
					onKey( ( { key } ) => {
						taken.push( key );
						return key !== 'PageDown';
					} ),
			},
		} );
		lightbox.open();
		const isCancelled = [ ' ', 'ArrowRight', 'PageDown' ].map( ( key ) => {
			const event = new KeyboardEvent( 'keydown', {
				key,
				bubbles: true,
				cancelable: true,
			} );
			dialogs()[ 0 ]!.dispatchEvent( event );
			return event.defaultPrevented;
		} );
		expect( taken ).toEqual( [ ' ', 'ArrowRight', 'PageDown' ] );
		// One that is taken moves no item, and one that is not is the core's.
		expect( isCancelled ).toEqual( [ false, false, true ] );
		expect( lightbox.index ).toBe( 0 );
		lightbox.destroy();
	} );

	it( 'gives the element of an item that is there', () => {
		const { lightbox, api } = create( { a: {} } );
		lightbox.open( 1 );
		const { getSlide } = api();
		expect( getSlide( 1 )!.media!.className ).toBe( 'zenlightbox-media' );
		expect( getSlide( 1 )!.item ).toBe( lightbox.items[ 1 ] );
		expect( getSlide( 0 )!.media ).toBeNull();
		lightbox.destroy();
		expect( getSlide( 1 ) ).toBeNull();
	} );

	it( 'shows a type of its own, until it goes', async () => {
		const seen: string[] = [];
		const render = (): RenderedItem => ( {
			element: document.createElement( 'video' ),
			ready: Promise.resolve(),
			activate: () => void seen.push( 'on' ),
			deactivate: () => void seen.push( 'off' ),
			destroy: () => void seen.push( 'gone' ),
		} );
		const { lightbox } = create(
			{
				a: {
					setup: ( { registerType }: ModuleApi ) =>
						registerType( 'vimeo', { render } ),
				},
			},
			{ items: [ { type: 'vimeo', videoId: '1' }, ...list( 'b' ) ] }
		);
		const loads: number[] = [];
		lightbox.on(
			'load',
			( { detail } ) => void loads.push( detail.index )
		);
		lightbox.open();
		expect( document.querySelector( '.is-current > video' ) ).toBeTruthy();
		await later();
		expect( loads ).toEqual( [ 0 ] );
		lightbox.goTo( 1 );
		lightbox.goTo( 0 );
		expect( seen ).toEqual( [ 'on', 'off', 'on' ] );
		lightbox.close();
		expect( seen.slice( 3 ) ).toEqual( [ 'gone' ] );
		lightbox.destroy();
	} );

	it( 'tells the item of another try that it is the current one', async () => {
		const seen: string[] = [];
		// Neither of the first two is a reason of the library.
		const answers = [ undefined, new Error( 'No' ), 'unsupported' ];
		const { lightbox } = create(
			{
				a: {
					setup: ( { registerType }: ModuleApi ) =>
						registerType( 'vimeo', {
							render: () => ( {
								element: document.createElement( 'video' ),
								ready: Promise.reject( answers.shift() ),
								activate: () => void seen.push( 'on' ),
								deactivate: () => void seen.push( 'off' ),
								destroy: () => void seen.push( 'gone' ),
							} ),
						} ),
				},
			},
			{ items: [ { type: 'vimeo', videoId: '1' }, ...list( 'b' ) ] }
		);
		lightbox.on(
			'error',
			( { detail } ) => void seen.push( detail.reason )
		);
		lightbox.open();
		for ( let press = 0; press < 2; press++ ) {
			await later();
			document
				.querySelector< HTMLElement >( '.zenlightbox-error-retry' )!
				.click();
		}
		await later();
		const once = [ 'on', 'gone' ];
		expect( seen ).toEqual( [
			...[ ...once, 'network' ],
			...[ ...once, 'network' ],
			...[ ...once, 'unsupported' ],
		] );
		lightbox.goTo( 1 );
		expect( seen ).toHaveLength( 9 );
		lightbox.destroy();
	} );
} );

describe( 'a list given in a `settle` listener', () => {
	const titled = ( names: string ) =>
		list( names ).map( ( item ) => ( { ...item, caption: item.src } ) );
	const text = ( selector: string ) =>
		document.querySelector( selector )?.textContent;

	// jsdom has neither.
	beforeEach( () => {
		Object.assign( Element.prototype, { scrollTo() {} } );
		vi.stubGlobal(
			'ResizeObserver',
			class {
				observe() {}
				disconnect() {}
			}
		);
	} );
	afterEach( () => {
		Reflect.deleteProperty( Element.prototype, 'scrollTo' );
		vi.unstubAllGlobals();
	} );

	function show() {
		const lightbox = createLightbox( {
			items: list( 'ab' ),
			engine: createFakeEngine().factory,
			modules: [ counter, caption, thumbnails ],
			caption: true,
			thumbnails: true,
		} );
		const seen: string[] = [];
		for ( const name of [ 'change', 'settle' ] as const ) {
			lightbox.on( name, () => void seen.push( name ) );
		}
		return { lightbox, seen };
	}

	it.each( [ 'before', 'after' ] )(
		'reaches every module, listener added %s open()',
		( when ) => {
			const { lightbox, seen } = show();
			let give = () => lightbox.setItems( titled( 'cde' ) );
			if ( when === 'before' ) {
				lightbox.on( 'settle', () => give() );
			}
			lightbox.open();
			if ( when === 'after' ) {
				lightbox.on( 'settle', () => give() );
			}
			seen.length = 0;
			lightbox.goTo( 1 );
			expect( text( '.zenlightbox-counter' ) ).toBe( '2 of 3' );
			expect( text( '.zenlightbox-caption' ) ).toContain( '/d.jpg' );
			expect(
				document.querySelectorAll( '.zenlightbox-thumbnail' )
			).toHaveLength( 3 );
			const { classList } = dialogs()[ 0 ]!;
			expect( classList.contains( 'has-caption-row' ) ).toBe( true );
			// No public event of its own for the modules.
			expect( seen ).toEqual( [ 'change', 'settle' ] );

			// And back to a list without a caption.
			give = () => lightbox.setItems( list( 'fgh' ) );
			lightbox.goTo( 2 );
			expect( text( '.zenlightbox-caption' ) ).toBeFalsy();
			expect( classList.contains( 'has-caption-row' ) ).toBe( false );
			lightbox.destroy();
		}
	);

	it( 'does not reach a session that the listener opened', async () => {
		let calls = 0;
		const { lightbox } = create( {
			a: { setup: ( api ) => void api.on( 'settle', () => calls++ ) },
		} );
		lightbox.open();
		const off = lightbox.on( 'settle', () => {
			off();
			lightbox.setItems( list( 'de' ) );
			lightbox.close();
			lightbox.open();
			calls = 0;
		} );
		lightbox.goTo( 1 );
		await later();
		expect( calls ).toBe( 0 );
		lightbox.destroy();
	} );

	it( 'reaches the modules of a session that the listener opened before', async () => {
		const { lightbox } = show();
		lightbox.open();
		const off = lightbox.on( 'settle', () => {
			off();
			lightbox.close();
			lightbox.open( 1 );
			lightbox.setItems( titled( 'cde' ) );
		} );
		lightbox.goTo( 1 );
		await later();
		expect( text( '.zenlightbox-counter' ) ).toBe( '2 of 3' );
		expect( text( '.zenlightbox-caption' ) ).toContain( '/d.jpg' );
		lightbox.destroy();
	} );

	it( 'does not end a move that the listener started after it', async () => {
		const factory: EngineFactory = ( ...args ) => {
			const engine = createFakeEngine().factory( ...args );
			const on = engine.on.bind( engine );
			// The `change` comes at once, the `settle` in a later task.
			return Object.assign( engine, {
				on: ( ( type, handler ) =>
					on( type, ( detail ) => {
						if ( type === 'settle' ) {
							setTimeout( () => handler( detail ) );
						} else {
							handler( detail );
						}
					} ) ) as typeof engine.on,
			} );
		};
		const seen: string[] = [];
		const { lightbox } = create(
			{
				a: {
					setup( api ) {
						api.on( 'change', () => void seen.push( 'change' ) );
						api.on( 'settle', () => void seen.push( 'settle' ) );
					},
				},
			},
			{ engine: factory }
		);
		lightbox.open();
		await later();
		const off = lightbox.on( 'settle', () => {
			off();
			lightbox.setItems( list( 'def' ) );
			lightbox.goTo( 2 );
		} );
		seen.length = 0;
		lightbox.goTo( 1 );
		await later();
		await later();
		expect( seen ).toEqual( [ 'change', 'settle', 'change', 'settle' ] );
		lightbox.destroy();
	} );

	it( 'ends for a listener and a module that always give one', () => {
		let calls = 0;
		const { lightbox, log } = create( {
			a: {
				setup( api ) {
					api.on( 'settle', () => {
						calls++;
						api.lightbox.setItems( list( 'de' ) );
					} );
				},
			},
		} );
		lightbox.open();
		lightbox.on( 'settle', () => lightbox.setItems( list( 'fg' ) ) );
		log.length = 0;
		lightbox.goTo( 1 );
		expect( calls ).toBeLessThan( 4 );
		lightbox.destroy();
	} );
} );
