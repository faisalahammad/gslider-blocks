import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ItemRenderer, RenderedItem } from '../../src/core/media.js';
import {
	PROVIDED_METHODS,
	readModules,
	type ModuleApi,
	type StateName,
	type ZenLightboxModule,
} from '../../src/core/module.js';
import { readOptions } from '../../src/core/options.js';
import type { ChangeCause } from '../../src/core/types.js';
import { createFakeCore } from './helpers/fakeCore.js';
import { watchLeaks } from './helpers/leaks.js';
import { createProbe } from './helpers/probeModule.js';

const errors = vi.spyOn( console, 'error' );
const warnings = vi.spyOn( console, 'warn' );
let leaks: ReturnType< typeof watchLeaks >;

beforeEach( () => {
	errors.mockReset();
	warnings.mockReset();
	leaks = watchLeaks();
} );
afterEach( () => {
	leaks.restore();
	document.body.replaceChildren();
	expect( errors ).not.toHaveBeenCalled();
	expect( warnings ).not.toHaveBeenCalled();
} );

/** Expects these lines in the console, and clears them. */
function said( spy: typeof errors, ...parts: string[] ) {
	const lines = spy.mock.calls.map( ( call ) =>
		call.map( String ).join( ' ' )
	);
	expect( lines ).toHaveLength( parts.length );
	parts.forEach( ( part, index ) =>
		expect( lines[ index ] ).toContain( part )
	);
	spy.mockClear();
}
const fail = () => {
	throw new Error( 'No' );
};
const ON = { a: true, b: true, c: true };

/** Opens a core with probes named a, b and c, whose set-ups are given. */
function openWith(
	setups: Record< string, Parameters< typeof createProbe >[ 1 ] >
) {
	const log: string[] = [];
	const probes = Object.entries( setups ).map( ( [ name, options ] ) =>
		createProbe( name, { log, ...options } )
	);
	const core = createFakeCore(
		probes.map( ( { module } ) => module ),
		ON
	);
	const isOpen = core.open();
	return { core, log, isOpen, apis: probes.map( ( { apis } ) => apis ) };
}
/** Opens a core with one module. */
function openOne( setup: ( api: ModuleApi ) => void ) {
	const { core, apis } = openWith( { a: { setup } } );
	return { core, api: apis[ 0 ]![ 0 ]! };
}

describe( 'readModules', () => {
	const probe = createProbe( 'a' ).module;

	it( 'gives checked copies in the order of the list', () => {
		const setup = vi.fn();
		const given = {
			name: 'zoom',
			options: {
				zoom: { type: 'boolean', default: true, extra: 1 },
				zoomStep: { type: 'number', default: 0.5, min: 0.1 },
			},
			setup,
		};
		const modules = readModules( [ probe, given ] );
		given.name = 'other';
		given.options.zoom.default = false;
		given.setup = vi.fn();
		expect( modules.map( ( { name } ) => name ) ).toEqual( [
			'a',
			'zoom',
		] );
		expect( { ...modules[ 1 ]!.options } ).toEqual( {
			zoom: { type: 'boolean', default: true },
			zoomStep: { type: 'number', default: 0.5, min: 0.1, max: Infinity },
		} );
		const api = {} as ModuleApi;
		modules[ 1 ]!.setup( api );
		expect( setup ).toHaveBeenCalledWith( api );
		expect( setup.mock.contexts[ 0 ] ).toBe( given );
		expect( Object.isFrozen( modules ) ).toBe( true );
	} );

	it( 'takes a module that is an object of a class', () => {
		class Caption {
			name = 'caption';
			options = { caption: { type: 'boolean', default: true } };
			text = 'A';
			setup() {
				return () => this.text;
			}
		}
		const [ module ] = readModules( [ new Caption() ] );
		expect( ( module!.setup( {} as ModuleApi ) as () => string )() ).toBe(
			'A'
		);
	} );

	it( 'is empty for what is no list', () => {
		const revoked = Proxy.revocable( [], {} );
		revoked.revoke();
		for ( const input of [ undefined, null, probe, 'a', revoked.proxy ] ) {
			expect( readModules( input ) ).toEqual( [] );
		}
	} );

	it( 'leaves out what is no module, with one warning', () => {
		const on = { type: 'boolean', default: true };
		const base = { name: 'x', options: { x: on }, setup: () => {} };
		const number = ( spec: object ) => ( {
			...base,
			options: { x: on, y: { type: 'number', ...spec } },
		} );
		const bad: unknown[] = [
			null,
			undefined,
			'x',
			() => {},
			{},
			{ ...base, name: 5 },
			{ ...base, setup: undefined },
			{ ...base, setup: 'x' },
			{ ...base, options: undefined },
			// It could never be turned on.
			{ ...base, options: {} },
			{ ...base, options: { y: on } },
			{ ...base, options: { x: { type: 'number', default: 1 } } },
			// A name of another form, also of one option alone.
			...[ '', 'X', '1x', 'x-y', '__proto__', 'x'.repeat( 33 ) ].map(
				( name ) => ( { ...base, name, options: { [ name ]: on } } )
			),
			{ ...base, options: { x: on, 'x y': on } },
			// No option of a module.
			{ ...base, options: { x: { type: 'boolean' } } },
			{ ...base, options: { x: on, y: null } },
			{ ...base, options: { x: on, y: { type: 'function' } } },
			number( { default: '1' } ),
			number( { default: NaN } ),
			number( { default: 5, max: 4 } ),
			number( { default: 5, min: 6 } ),
			number( { default: 5, min: NaN } ),
			Object.defineProperty( { ...base }, 'options', { get: fail } ),
			new Proxy( base, { get: fail } ),
		];
		expect( readModules( [ ...bad, probe ] ) ).toHaveLength( 1 );
		said( warnings, bad.map( ( _, index ) => index ).join( ', ' ) );
	} );

	it( 'takes a name once: of the core, or of the first module', () => {
		const second = createProbe( 'a' ).module;
		const size = createProbe( 'aSize' ).module;
		const core = createProbe( 'dir' ).module;
		const modules = readModules( [ probe, probe, second, size, core ] );
		expect( modules.map( ( { name } ) => name ) ).toEqual( [ 'a' ] );
		said( warnings, '1, 2, 3, 4' );
	} );

	it( 'changes no prototype', () => {
		const text = `{
			"__proto__": { "type": "boolean", "default": true },
			"constructor": { "type": "boolean", "default": true }
		}`;
		const entry = { name: 'constructor', setup: () => {} };
		expect(
			readModules( [ { ...entry, options: JSON.parse( text ) } ] )
		).toEqual( [] );
		said( warnings, '0' );
		const options = JSON.parse( text );
		Reflect.deleteProperty( options, '__proto__' );
		const modules = readModules( [ { ...entry, options } ] );
		expect( readOptions( {}, modules ) ).toHaveProperty(
			'constructor',
			true
		);
		expect( {} ).not.toHaveProperty( 'type' );
		expect( {}.constructor ).toBe( Object );
	} );

	it( 'makes the options of the modules known to readOptions', () => {
		const options = readOptions(
			{ a: true, aSize: 7 },
			readModules( [ probe ] )
		);
		expect( options ).toMatchObject( { a: true, aSize: 7 } );
		readOptions( { a: true, aSize: 7 }, [] );
		said( warnings, '"a", "aSize"' );
	} );
} );

describe( 'the life cycle', () => {
	it( 'sets up in order at each open and takes down backwards', () => {
		const { core, log } = openWith( { a: {}, b: {}, c: {} } );
		const once = [ '+a', '+b', '+c', '-c', '!c', '-b', '!b', '-a', '!a' ];
		core.close();
		expect( log ).toEqual( once );
		core.close();
		core.open();
		core.close();
		expect( log ).toEqual( [ ...once, ...once ] );
	} );

	it( 'sets up only what is on', () => {
		const { module, log } = createProbe( 'a' );
		for ( const value of [ undefined, false, 1, 'true' ] ) {
			const core = createFakeCore( [ module ], { a: value } );
			expect( core.open() ).toBe( true );
			core.close();
		}
		expect( log ).toEqual( [] );
	} );

	it( 'gives a new api each time, and the dialog while it is torn down', () => {
		const teardown = vi.fn( ( api: ModuleApi ) => {
			expect( api.elements.dialog.isConnected ).toBe( true );
			expect( api.signal.aborted ).toBe( false );
			expect( core.tree() ).toContain( 'a' );
		} );
		const { core, apis } = openWith( { a: { teardown } } );
		core.close();
		core.open();
		core.close();
		expect( teardown ).toHaveBeenCalledTimes( 2 );
		expect( apis[ 0 ]![ 0 ] ).not.toBe( apis[ 0 ]![ 1 ] );
		expect( apis[ 0 ]![ 0 ]!.signal.aborted ).toBe( true );
		expect( Object.isFrozen( apis[ 0 ]![ 0 ] ) ).toBe( true );
	} );

	it( 'leaves nothing after 20 times', () => {
		const add = ( api: ModuleApi ) => {
			api.setState( 'zoomed', true );
			api.onKey( () => false );
			api.on( 'open', () => {} );
		};
		const { core } = openWith( {
			a: { setup: add },
			b: { setup: add, teardown: fail },
			c: {
				setup( api ) {
					add( api );
					fail();
				},
			},
		} );
		for ( let run = 1; run < 20; run++ ) {
			core.close();
			core.open();
		}
		core.close();
		leaks.check();
		expect( errors ).toHaveBeenCalledTimes( 40 );
		errors.mockClear();
	} );

	it( 'serves two lightboxes with one module at once', () => {
		const { module } = createProbe( 'a' );
		const cores = [ 0, 1 ].map( () => createFakeCore( [ module ], ON ) );
		cores.forEach( ( core ) => core.open() );
		cores[ 0 ]!.close();
		expect( cores[ 1 ]!.tree() ).toContain( 'a' );
		cores[ 1 ]!.close();
		leaks.check();
	} );
} );

describe( 'a module that fails', () => {
	it( 'in its set-up is taken back, and the others run', () => {
		const { core, log, isOpen } = openWith( {
			a: {},
			b: {
				setup( api ) {
					api.setState( 'zoomed', true );
					api.provide( 'zoomIn', () => true );
					api.onKey( () => true );
					fail();
				},
			},
			c: {},
		} );
		said( errors, 'the module "b" failed.' );
		expect( isOpen ).toBe( true );
		expect( core.tree() ).toEqual( [ 'stage', 'arrow', 'a', 'c', 'live' ] );
		expect( core.dialog!.className ).toBe( 'zenlightbox' );
		expect( core.session!.callProvided( 'zoomIn', [] ) ).toBe( false );
		expect( core.press( 'a' ) ).toBe( false );
		core.change();
		window.dispatchEvent( new Event( 'resize' ) );
		core.close();
		expect( log ).toEqual( [
			...[ '+a', '+b', '!b', '+c', 'change a', 'change c', 'a', 'c' ],
			...[ '-c', '!c', '-a', '!a' ],
		] );
		leaks.check();
	} );

	it( 'in its teardown is taken back all the same', () => {
		const { core, log } = openWith( {
			a: {},
			b: { teardown: fail },
			c: {},
		} );
		core.close();
		said( errors, 'the module "b" failed.' );
		expect( log.slice( 3 ) ).toEqual( [
			'-c',
			'!c',
			'-b',
			'!b',
			'-a',
			'!a',
		] );
		leaks.check();
	} );

	it( 'in a listener or a key handler stops no other', () => {
		const heard = vi.fn();
		const { core } = openWith( {
			a: {
				setup( api ) {
					api.onKey( () => true );
				},
			},
			b: {
				setup( api ) {
					api.on( 'change', fail );
					api.onKey( fail );
				},
			},
			c: { setup: ( api ) => void api.on( 'change', heard ) },
		} );
		core.change();
		said( errors, 'a "change" listener failed.' );
		expect( heard ).toHaveBeenCalledOnce();
		expect( core.press( 'a' ) ).toBe( true );
		said( errors, 'the module "b" failed.' );
		core.close();
	} );

	it( 'with a value that cannot be made a text fails alone, too', () => {
		const { core, isOpen } = openWith( {
			a: {
				setup() {
					throw Object.create( null );
				},
			},
			b: {},
		} );
		expect( isOpen ).toBe( true );
		expect( core.tree() ).toContain( 'b' );
		expect( errors ).toHaveBeenCalledOnce();
		errors.mockClear();
		core.close();
	} );

	it( 'returns something else than a function', async () => {
		for ( const answer of [ 5, {}, null ] ) {
			const module = {
				...createProbe( 'a' ).module,
				setup: () => answer,
			} as unknown as ZenLightboxModule;
			const core = createFakeCore( [ module ], ON );
			expect( core.open() ).toBe( true );
			core.close();
		}
	} );

	it( 'is told once when its set-up returns a promise', () => {
		const { module } = createProbe( 'a' );
		const core = createFakeCore(
			[
				{ ...module, setup: async () => fail },
			] as unknown as ZenLightboxModule[],
			ON
		);
		for ( let count = 0; count < 2; count++ ) {
			expect( core.open() ).toBe( true );
			core.close();
		}
		expect( warnings.mock.calls ).toEqual( [
			[ expect.stringContaining( 'returned a promise' ), 'a' ],
		] );
		warnings.mockReset();
	} );
} );

describe( 'an end that comes early', () => {
	it( 'stops the set-ups that are left, and takes down the others', () => {
		const { core, log, isOpen } = openWith( {
			a: {},
			b: { setup: ( { lightbox } ) => lightbox.destroy() },
			c: {},
		} );
		expect( isOpen ).toBe( false );
		expect( log ).toEqual( [ '+a', '+b', '-b', '!b', '-a', '!a' ] );
		expect( core.dialog ).toBeNull();
		leaks.check();
	} );

	it( 'comes from a set-up that takes the dialog away and fails', () => {
		const { log, isOpen } = openWith( {
			a: {},
			b: {
				setup( { elements } ) {
					elements.dialog.remove();
					fail();
				},
			},
			c: {},
		} );
		said( errors, 'the module "b" failed.' );
		expect( isOpen ).toBe( false );
		expect( log ).toEqual( [ '+a', '+b', '!b', '-a', '!a' ] );
		leaks.check();
	} );

	it( 'comes again from a teardown, and each runs once', () => {
		const { core, log } = openWith( {
			a: { teardown: ( { lightbox } ) => lightbox.destroy() },
			b: {
				teardown( { lightbox } ) {
					lightbox.close();
					lightbox.destroy();
				},
			},
			c: {},
		} );
		core.close();
		expect( log.slice( 3 ) ).toEqual( [
			'-c',
			'!c',
			'-b',
			'!b',
			'-a',
			'!a',
		] );
		leaks.check();
	} );

	it( 'comes from a listener', () => {
		const { core, log } = openWith( {
			a: {},
			b: {
				setup: ( api ) =>
					void api.on( 'change', () => api.lightbox.destroy() ),
			},
			c: {},
		} );
		core.change();
		// The listener of c was gone before its turn.
		expect( log ).not.toContain( 'change c' );
		expect( log.slice( -6 ) ).toEqual( [
			'-c',
			'!c',
			'-b',
			'!b',
			'-a',
			'!a',
		] );
		leaks.check();
	} );
} );

describe( 'the api', () => {
	const div = ( name: string ) => {
		const element = document.createElement( 'div' );
		element.className = `zenlightbox-${ name }`;
		return element;
	};

	it( 'does nothing after the teardown', () => {
		const { core, api } = openOne( () => {} );
		const heard = vi.fn();
		core.emitter.on( 'change', heard );
		core.close();
		core.open();
		const before = core.tree();
		api.addRegion( 'caption', div( 'late' ) );
		api.setState( 'zoomed', true );
		api.onKey( () => true );
		api.provide( 'zoomIn', () => true );
		api.registerType( 'video', { render: fail } );
		api.on( 'change', heard )();
		const event = api.emit( 'change', {
			index: 0,
			previousIndex: 1,
			item: { src: '' },
			cause: 'api',
		} );
		expect( event ).toMatchObject( {
			type: 'change',
			detail: { index: 0 },
		} );
		expect( api.getSlide( 0 ) ).toBeNull();
		expect( api.navigate( 1, 'api' ) ).toBe( false );
		expect( api.label( 'close' ) ).toBe( 'close' );

		expect( heard ).not.toHaveBeenCalled();
		expect( core.navigate ).not.toHaveBeenCalled();
		expect( core.tree() ).toEqual( before );
		expect( core.dialog!.className ).toBe( 'zenlightbox' );
		expect( core.press( 'a' ) ).toBe( false );
		expect( core.session!.callProvided( 'zoomIn', [] ) ).toBe( false );
		expect( core.session!.getRenderer( 'video' ) ).toBeUndefined();
		core.close();
	} );

	it( 'puts regions in a fixed order, equal ones as they came', () => {
		const add =
			( ...names: [ 'overlay' | 'caption' | 'thumbnails', string ][] ) =>
			( api: ModuleApi ) =>
				names.forEach( ( [ region, name ] ) =>
					api.addRegion( region, div( name ) )
				);
		const { core } = openWith( {
			a: { setup: add( [ 'thumbnails', 't1' ], [ 'caption', 'c1' ] ) },
			b: { setup: add( [ 'caption', 'c2' ], [ 'overlay', 'o1' ] ) },
			c: { setup: add( [ 'thumbnails', 't2' ] ) },
		} );
		expect( core.tree() ).toEqual( [
			...[ 'stage', 'arrow', 'a', 'b', 'o1', 'c' ],
			...[ 'c1', 'c2', 't1', 't2', 'live' ],
		] );
		core.close();
	} );

	it( 'places a region although another was taken away', () => {
		const { core, api } = openOne( ( { addRegion, elements } ) => {
			const lost = div( 'lost' );
			addRegion( 'thumbnails', lost );
			lost.remove();
			addRegion( 'caption', div( 'c' ) );
			const moved = div( 'moved' );
			addRegion( 'thumbnails', moved );
			elements.stage.append( moved );
			addRegion( 'caption', div( 'd' ) );
			// The same element once more only moves it.
			const again = div( 'again' );
			addRegion( 'thumbnails', again );
			addRegion( 'overlay', again );
			elements.wrapper.lastElementChild!.remove();
			addRegion( 'thumbnails', div( 'end' ) );
		} );
		expect( core.tree().slice( 2 ) ).toEqual( [
			...[ 'a', 'again', 'c', 'd', 'end' ],
		] );
		api.addRegion( 'other' as 'caption', div( 'x' ) );
		expect( core.tree() ).not.toContain( 'x' );
		core.close();
		leaks.check();
	} );

	it( 'keeps a state as long as one module holds it', () => {
		const { core, apis } = openWith( { a: {}, b: {} } );
		const [ a, b ] = apis.map( ( [ api ] ) => api! );
		const has = ( name: string ) => core.dialog!.classList.contains( name );
		a!.setState( 'zoomed', true );
		b!.setState( 'zoomed', true );
		b!.setState( 'zoomed', true );
		a!.setState( 'zoomed', false );
		expect( has( 'is-zoomed' ) ).toBe( true );
		b!.setState( 'zoomed', false );
		expect( has( 'is-zoomed' ) ).toBe( false );
		for ( const [ name, className ] of [
			[ 'idle', 'is-idle' ],
			[ 'playing', 'is-playing' ],
			[ 'fullscreen', 'is-fullscreen' ],
			[ 'caption', 'has-caption' ],
			[ 'thumbnails', 'has-thumbnails' ],
		] as const ) {
			a!.setState( name, true );
			expect( has( className ) ).toBe( true );
		}
		a!.setState( 'constructor' as StateName, true );
		expect( core.dialog!.classList ).toHaveLength( 6 );
		core.close();
	} );

	it( 'asks the last key handler first, and stops at true', () => {
		const asked: string[] = [];
		const handler = ( name: string, answer: unknown ) => () => {
			asked.push( name );
			return answer as boolean;
		};
		const { core } = openWith( {
			a: { setup: ( api ) => api.onKey( handler( 'a', true ) ) },
			b: { setup: ( api ) => api.onKey( handler( 'b', 'yes' ) ) },
			c: { setup: ( api ) => api.onKey( undefined as never ) },
		} );
		expect( core.press( 'x' ) ).toBe( true );
		// Only true is an answer.
		expect( asked ).toEqual( [ 'b', 'a' ] );
		core.close();
	} );

	it( 'keeps the listeners of two modules and the page apart', () => {
		const heard = vi.fn();
		const { core, apis } = openWith( { a: {}, b: {} } );
		const stop = core.emitter.on( 'change', heard );
		const [ off ] = apis.map( ( [ api ] ) => api!.on( 'change', heard ) );
		core.change();
		expect( heard ).toHaveBeenCalledTimes( 3 );
		off!();
		off!();
		core.change();
		expect( heard ).toHaveBeenCalledTimes( 5 );
		core.close();
		core.change();
		expect( heard ).toHaveBeenCalledTimes( 6 );
		stop();
	} );

	it( 'does not freeze the object of a module that emits it', () => {
		const { core, api } = openOne( () => {} );
		const detail = { index: 0, item: { src: '' } };
		const heard = vi.fn();
		core.emitter.on( 'settle', heard );
		api.emit( 'settle', detail );
		expect( heard ).toHaveBeenCalledOnce();
		expect( Object.isFrozen( detail ) ).toBe( false );
		core.close();
	} );

	it( 'provides a method, which answers with true or false', () => {
		const zoomTo = vi.fn( ( ratio: number ) => ratio > 1 );
		const { core } = openWith( {
			a: {
				setup( { provide } ) {
					provide( 'zoomTo', zoomTo );
					provide( 'zoomIn', fail );
					provide( 'zoomOut', ( () => 'yes' ) as never );
					provide( 'toString' as 'zoomIn', () => true );
				},
			},
			b: { setup: ( { provide } ) => provide( 'zoomTo', () => true ) },
		} );
		said( warnings, 'the module "b" cannot take what another has: zoomTo' );
		const call = core.session!.callProvided;
		expect( call( 'zoomTo', [ 2, { x: 1, y: 1 } ] ) ).toBe( true );
		expect( zoomTo ).toHaveBeenCalledWith( 2, { x: 1, y: 1 } );
		expect( call( 'zoomTo', [ 1 ] ) ).toBe( false );
		expect( call( 'zoomIn', [] ) ).toBe( false );
		said( errors, 'the module "a" failed.' );
		expect( call( 'zoomOut', [] ) ).toBe( false );
		expect( call( 'toString' as 'zoomIn', [] ) ).toBe( false );
		core.close();
		for ( const method of PROVIDED_METHODS ) {
			expect( call( method, [ 2 ] ) ).toBe( false );
		}
	} );

	it( 'moves with the cause it was given', () => {
		const { core, api } = openOne( () => {} );
		expect( api.navigate( 2, 'thumbnail' ) ).toBe( true );
		api.navigate( 'next', 'slideshow', { animate: false } );
		api.navigate( 'prev', 'other' as ChangeCause, { animate: 1 } as never );
		expect( core.navigate.mock.calls ).toEqual( [
			[ 2, 'thumbnail', { animate: true } ],
			[ 'next', 'slideshow', { animate: false } ],
			[ 'prev', 'api', { animate: true } ],
		] );
		expect( api.navigate( 'last' as 'next', 'api' ) ).toBe( false );
		expect( api.navigate( undefined as never, 'api' ) ).toBe( false );
		core.navigate.mockReturnValueOnce( false );
		expect( api.navigate( 99, 'api' ) ).toBe( false );
		core.close();
	} );
} );

describe( 'a renderer', () => {
	const item = { type: 'video', src: 'a.mp4' } as const;
	const holder = document.createElement( 'div' );
	const render = (
		changes: Partial< RenderedItem > = {}
	): ItemRenderer => ( {
		render: () => ( {
			element: document.createElement( 'video' ),
			ready: Promise.resolve(),
			destroy: () => {},
			...changes,
		} ),
	} );

	it( 'shows a type until its module goes, the first one only', () => {
		const first = render();
		const { core } = openWith( {
			a: { setup: ( api ) => api.registerType( 'video', first ) },
			b: { setup: ( api ) => api.registerType( 'video', render() ) },
		} );
		said( warnings, 'the module "b" cannot take what another has: video' );
		const spy = vi.spyOn( first, 'render' );
		const session = core.session!;
		const shown = session.getRenderer( 'video' )!( item, holder );
		expect( spy ).toHaveBeenCalledWith( item, holder );
		expect( shown!.element ).toBeInstanceOf( HTMLVideoElement );
		expect( session.getRenderer( 'youtube' ) ).toBeUndefined();
		core.close();
		expect( session.getRenderer( 'video' ) ).toBeUndefined();
	} );

	it( 'gives null when it fails or returns no element', () => {
		for ( const renderer of [
			{ render: fail },
			{ render: () => undefined },
			render( { element: '<video>' as never } ),
			{},
			null,
		] ) {
			const { core } = openOne( ( api ) =>
				api.registerType( 'video', renderer as ItemRenderer )
			);
			expect(
				core.session!.getRenderer( 'video' )!( item, holder )
			).toBe( null );
			said( errors, 'the module "a" failed.' );
			core.close();
		}
	} );

	it( 'may fail later, and is destroyed once', () => {
		const destroy = vi.fn( fail );
		const { core } = openOne( ( api ) =>
			api.registerType(
				'video',
				render( {
					activate: fail,
					deactivate: fail,
					beforeMove: fail,
					destroy,
				} )
			)
		);
		const shown = core.session!.getRenderer( 'video' )!( item, holder )!;
		shown.activate!();
		shown.deactivate!();
		shown.beforeMove!();
		shown.destroy();
		shown.destroy();
		expect( destroy ).toHaveBeenCalledOnce();
		said( errors, ...Array( 4 ).fill( 'the module "a" failed.' ) );
		core.close();
	} );

	it( 'has its items destroyed before the teardown', () => {
		const order: string[] = [];
		const { core } = openWith( {
			a: {
				setup: ( api ) =>
					api.registerType(
						'video',
						render( { destroy: () => order.push( 'item' ) } )
					),
				teardown: () => order.push( 'teardown' ),
			},
		} );
		core.session!.getRenderer( 'video' )!( item, holder );
		core.close();
		expect( order ).toEqual( [ 'item', 'teardown' ] );
	} );

	it( 'passes on why an item cannot be shown', async () => {
		const { core } = openOne( ( api ) =>
			api.registerType(
				'video',
				render( { ready: Promise.reject( 'network' ) } )
			)
		);
		const shown = core.session!.getRenderer( 'video' )!( item, holder )!;
		await expect( shown.ready ).rejects.toBe( 'network' );
		core.close();
	} );
} );
