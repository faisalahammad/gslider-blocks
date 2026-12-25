import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	createEmitter,
	EVENT_NAMES,
	readListeners,
} from '../../src/core/events.js';
import type {
	ZenLightboxEventMap,
	ZenLightboxInstance,
} from '../../src/index.js';

interface TestMap {
	alpha: { index: number; item?: { src: string } };
	beta: { active: boolean };
}
const NAMES = [ 'alpha', 'beta' ] as const;

// The emitter only hands it on.
const lightbox = {} as ZenLightboxInstance;
const create = () => createEmitter< TestMap >( NAMES, lightbox );
const logged = vi.spyOn( console, 'error' );

let emitter: ReturnType< typeof create >;
let calls: string[];
/** A listener that writes down its name. */
const note = ( name: string ) => () => void calls.push( name );

beforeEach( () => {
	emitter = create();
	calls = [];
	logged.mockReset();
} );
afterEach( () => expect( logged ).not.toHaveBeenCalled() );

/** Takes the reports of a test, so that the check after it finds none. */
function takeReports() {
	const reports = logged.mock.calls.slice();
	logged.mockClear();
	return reports;
}

describe( 'adding and removing', () => {
	it( 'calls the listeners of an event in the order they were added', () => {
		emitter.on( 'alpha', note( 'a' ) );
		emitter.on( 'beta', note( 'other event' ) );
		emitter.on( 'alpha', note( 'b' ) );
		emitter.emit( 'alpha', { index: 0 } );
		expect( calls ).toEqual( [ 'a', 'b' ] );
	} );

	it( 'keeps one of the same listener, at its first place', () => {
		const a = note( 'a' );
		emitter.on( 'alpha', a );
		emitter.on( 'alpha', note( 'b' ) );
		emitter.on( 'alpha', a );
		emitter.emit( 'alpha', { index: 0 } );
		expect( calls ).toEqual( [ 'a', 'b' ] );
	} );

	it( 'keeps one listener of two events apart', () => {
		const types: string[] = [];
		const both = ( event: { type: string } ) =>
			void types.push( event.type );
		const removeAlpha = emitter.on( 'alpha', both );
		emitter.on( 'beta', both );
		emitter.emit( 'alpha', { index: 0 } );
		removeAlpha();
		emitter.emit( 'alpha', { index: 0 } );
		emitter.emit( 'beta', { active: true } );
		expect( types ).toEqual( [ 'alpha', 'beta' ] );
	} );

	it( 'removes with the returned function, with off() and with clear()', () => {
		const b = note( 'b' );
		const remove = emitter.on( 'alpha', note( 'a' ) );
		emitter.on( 'alpha', b );
		emitter.on( 'alpha', note( 'c' ) );
		emitter.on( 'beta', note( 'd' ) );
		remove();
		remove();
		emitter.off( 'alpha', b );
		emitter.off( 'alpha', b );
		emitter.emit( 'alpha', { index: 0 } );
		expect( calls ).toEqual( [ 'c' ] );
		emitter.clear();
		emitter.emit( 'alpha', { index: 0 } );
		emitter.emit( 'beta', { active: true } );
		expect( calls ).toEqual( [ 'c' ] );
	} );

	it( 'does not remove a later registration with an old remover', () => {
		const a = note( 'a' );
		const remove = emitter.on( 'alpha', a );
		remove();
		emitter.on( 'alpha', a );
		remove();
		emitter.emit( 'alpha', { index: 0 } );
		expect( calls ).toEqual( [ 'a' ] );
	} );
} );

describe( 'changes during an emit', () => {
	it( 'does not call a listener that was removed', () => {
		const c = note( 'c' );
		emitter.on( 'alpha', () => {
			calls.push( 'a' );
			removeB();
			emitter.off( 'alpha', c );
		} );
		const removeB = emitter.on( 'alpha', note( 'b' ) );
		emitter.on( 'alpha', c );
		emitter.on( 'alpha', note( 'd' ) );
		emitter.emit( 'alpha', { index: 0 } );
		expect( calls ).toEqual( [ 'a', 'd' ] );
	} );

	it( 'calls an added listener from the next emit on', () => {
		const b = note( 'b' );
		emitter.on( 'alpha', () => void emitter.on( 'alpha', b ) );
		emitter.emit( 'alpha', { index: 0 } );
		expect( calls ).toEqual( [] );
		emitter.emit( 'alpha', { index: 0 } );
		expect( calls ).toEqual( [ 'b' ] );
	} );

	it( 'counts a listener that was removed and added again as added', () => {
		const b = note( 'b' );
		const removeA = emitter.on( 'alpha', () => {
			emitter.off( 'alpha', b );
			emitter.on( 'alpha', b );
		} );
		emitter.on( 'alpha', b );
		emitter.emit( 'alpha', { index: 0 } );
		expect( calls ).toEqual( [] );
		removeA();
		emitter.emit( 'alpha', { index: 0 } );
		expect( calls ).toEqual( [ 'b' ] );
	} );

	it( 'stops after clear()', () => {
		emitter.on( 'alpha', () => emitter.clear() );
		emitter.on( 'alpha', note( 'b' ) );
		emitter.emit( 'alpha', { index: 0 } );
		expect( calls ).toEqual( [] );
	} );

	it( 'runs a second emit of the same event to its end first', () => {
		emitter.on( 'alpha', ( { detail, preventDefault } ) => {
			calls.push( `a${ detail.index }` );
			if ( detail.index < 2 ) {
				const inner = emitter.emit(
					'alpha',
					{ index: detail.index + 1 },
					{ cancelable: true }
				);
				expect( inner.defaultPrevented ).toBe( detail.index === 1 );
			} else {
				preventDefault();
			}
		} );
		emitter.on(
			'alpha',
			( { detail } ) => void calls.push( `b${ detail.index }` )
		);
		const outer = emitter.emit(
			'alpha',
			{ index: 0 },
			{ cancelable: true }
		);
		expect( calls ).toEqual( [ 'a0', 'a1', 'a2', 'b2', 'b1', 'b0' ] );
		expect( outer.defaultPrevented ).toBe( false );
	} );
} );

describe( 'the event', () => {
	it( 'has the same shape whether it can be cancelled or not', () => {
		const plain = emitter.emit( 'alpha', { index: 3 } );
		const cancelable = emitter.emit(
			'alpha',
			{ index: 3 },
			{ cancelable: true }
		);
		const shape = {
			type: 'alpha',
			detail: { index: 3 },
			lightbox,
			defaultPrevented: false,
			preventDefault: expect.any( Function ),
		};
		expect( plain ).toEqual( { ...shape, cancelable: false } );
		expect( cancelable ).toEqual( { ...shape, cancelable: true } );
		expect( plain.lightbox ).toBe( lightbox );
	} );

	it( 'is one object, the one that emit() returns', () => {
		const seen: unknown[] = [];
		emitter.on( 'alpha', ( event ) => void seen.push( event ) );
		emitter.on( 'alpha', ( event ) => void seen.push( event ) );
		const event = emitter.emit( 'alpha', { index: 0 } );
		expect( seen[ 0 ] ).toBe( event );
		expect( seen[ 1 ] ).toBe( event );
	} );

	it( 'can be cancelled, also with preventDefault taken off it', () => {
		const seen: boolean[] = [];
		emitter.on( 'alpha', ( { preventDefault } ) => preventDefault() );
		emitter.on(
			'alpha',
			( event ) => void seen.push( event.defaultPrevented )
		);
		const event = emitter.emit(
			'alpha',
			{ index: 0 },
			{ cancelable: true }
		);
		expect( seen ).toEqual( [ true ] );
		expect( event.defaultPrevented ).toBe( true );
	} );

	it( 'cannot be cancelled when it is plain', () => {
		emitter.on( 'alpha', ( event ) => event.preventDefault() );
		expect( emitter.emit( 'alpha', { index: 0 } ).defaultPrevented ).toBe(
			false
		);
	} );

	it( 'cannot be cancelled after the emit', async () => {
		emitter.on( 'alpha', async ( event ) => {
			await null;
			event.preventDefault();
			calls.push( 'late' );
		} );
		const event = emitter.emit(
			'alpha',
			{ index: 0 },
			{ cancelable: true }
		);
		event.preventDefault();
		await vi.waitFor( () => expect( calls ).toEqual( [ 'late' ] ) );
		expect( event.defaultPrevented ).toBe( false );
	} );

	it( 'cannot be changed, and its detail on the first level only', () => {
		const item = { src: 'a.jpg' };
		const event = emitter.emit( 'alpha', { index: 0, item } );
		expect( Object.isFrozen( event ) ).toBe( true );
		expect( Object.isFrozen( event.detail ) ).toBe( true );
		expect( Object.isFrozen( item ) ).toBe( false );
	} );
} );

describe( 'a listener that fails', () => {
	const thrown = [
		new Error( 'Broken' ),
		null,
		undefined,
		'%s text %o',
		0,
		Symbol( 'x' ),
		Object.create( null ),
		{
			toString() {
				throw new Error( 'No text' );
			},
		},
	];

	it( 'is reported once, whatever it throws, and the next one runs', () => {
		for ( const value of thrown ) {
			emitter = create();
			calls = [];
			emitter.on( 'alpha', ( event ) => {
				event.preventDefault();
				throw value;
			} );
			emitter.on( 'alpha', note( 'next' ) );
			const event = emitter.emit(
				'alpha',
				{ index: 0 },
				{ cancelable: true }
			);
			expect( calls ).toEqual( [ 'next' ] );
			expect( event.defaultPrevented ).toBe( true );
			const reports = takeReports();
			expect( reports ).toHaveLength( 1 );
			expect( reports[ 0 ] ).toHaveLength( 2 );
			expect( reports[ 0 ]?.[ 0 ] ).toContain( '"alpha"' );
			expect( reports[ 0 ]?.[ 1 ] ).toBe( value );
		}
	} );

	it( 'stops nothing when the console fails too', () => {
		logged.mockImplementation( () => {
			throw new Error( 'No console' );
		} );
		emitter.on( 'alpha', () => {
			throw new Error( 'Broken' );
		} );
		emitter.on( 'alpha', note( 'next' ) );
		emitter.emit( 'alpha', { index: 0 } );
		expect( calls ).toEqual( [ 'next' ] );
		expect( takeReports() ).toHaveLength( 1 );
	} );

	it( 'is told when it changes the event', () => {
		emitter.on( 'alpha', ( { detail } ) => {
			( detail as { index: number } ).index = 9;
		} );
		expect( emitter.emit( 'alpha', { index: 0 } ).detail.index ).toBe( 0 );
		expect( takeReports()[ 0 ]?.[ 1 ] ).toBeInstanceOf( TypeError );
	} );

	it( 'leaves a returned promise alone', () => {
		const touched = vi.fn();
		const promise = new Proxy( {}, { get: touched, has: touched } );
		emitter.on( 'alpha', () => promise );
		emitter.emit( 'alpha', { index: 0 } );
		expect( touched ).not.toHaveBeenCalled();
	} );
} );

describe( 'names and handlers from outside', () => {
	it.each( [
		'__proto__',
		'constructor',
		'toString',
		'alhpa',
		'',
		null,
		{},
	] )( 'stores nothing for the name %o', ( name ) => {
		const type = name as 'alpha';
		const handler = note( 'x' );
		const remove = emitter.on( type, handler );
		emitter.emit( type, { index: 0 } );
		emitter.off( type, handler );
		remove();
		expect( calls ).toEqual( [] );
	} );

	it( 'ignores a handler that is no function', () => {
		for ( const value of [
			null,
			undefined,
			'alert()',
			{},
			[ () => {} ],
		] ) {
			const handler = value as unknown as () => void;
			const remove = emitter.on( 'alpha', handler );
			// A stored one would be called here, and reported.
			emitter.emit( 'alpha', { index: 0 } );
			remove();
			emitter.off( 'alpha', handler );
		}
	} );

	it( 'never turns a handler or a name into text', () => {
		const toString = vi.fn( () => {
			throw new Error( 'No text' );
		} );
		const handler = Object.assign( note( 'a' ), { toString } );
		emitter.on( { toString } as unknown as 'alpha', handler );
		emitter.on( 'alpha', handler );
		emitter.emit( 'alpha', { index: 0 } );
		emitter.off( 'alpha', handler );
		expect( calls ).toEqual( [ 'a' ] );
		expect( toString ).not.toHaveBeenCalled();
	} );
} );

describe( 'readListeners', () => {
	const read = ( input: unknown ) => [
		...readListeners< TestMap >( input, NAMES ),
	];
	const handler = () => {};

	it( 'takes the functions under known names, for on()', () => {
		const found = readListeners< TestMap >(
			{ beta: note( 'b' ), gamma: handler, alpha: note( 'a' ) },
			NAMES
		);
		expect( [ ...found.keys() ] ).toEqual( [ 'alpha', 'beta' ] );
		found.forEach( ( value, type ) => emitter.on( type, value ) );
		emitter.emit( 'beta', { active: true } );
		expect( calls ).toEqual( [ 'b' ] );
	} );

	it( 'takes nothing that is no function', () => {
		for ( const value of [ 'alert()', {}, [ handler ], null, 1, true ] ) {
			expect( read( { alpha: value } ) ).toEqual( [] );
		}
	} );

	it( 'takes nothing from a prototype, and changes none', () => {
		expect( read( Object.create( { alpha: handler } ) ) ).toEqual( [] );
		expect(
			read( JSON.parse( '{ "__proto__": { "x": 1, "alpha": 1 } }' ) )
		).toEqual( [] );
		expect( ( {} as { x?: number } ).x ).toBeUndefined();
	} );

	it( 'gives no listener for what holds none', () => {
		const withKey = Object.assign( () => {}, { alpha: handler } );
		for ( const input of [
			null,
			undefined,
			[],
			[ handler ],
			'alpha',
			42,
		] ) {
			expect( read( input ) ).toEqual( [] );
		}
		expect( read( withKey ) ).toEqual( [] );
	} );

	it( 'reads a getter once, and leaves out one that throws', () => {
		const get = vi.fn( () => handler );
		const input = Object.defineProperty(
			{
				get alpha() {
					throw new Error( 'No' );
				},
			},
			'beta',
			{ get }
		);
		expect( read( input ) ).toEqual( [ [ 'beta', handler ] ] );
		expect( get ).toHaveBeenCalledOnce();
	} );

	it( 'asks a proxy for the known names only', () => {
		const asked: PropertyKey[] = [];
		const input = new Proxy(
			{ alpha: handler, gamma: handler },
			{
				ownKeys() {
					throw new Error( 'No loop' );
				},
				getOwnPropertyDescriptor( target, key ) {
					asked.push( key );
					return Reflect.getOwnPropertyDescriptor( target, key );
				},
			}
		);
		expect( read( input ) ).toEqual( [ [ 'alpha', handler ] ] );
		expect( asked ).toEqual( [ 'alpha', 'beta' ] );

		const { proxy, revoke } = Proxy.revocable( { alpha: handler }, {} );
		revoke();
		expect( read( proxy ) ).toEqual( [] );
	} );

	it( 'reads the names of the library by default', () => {
		expect( [ ...readListeners( { alpha: handler } ) ] ).toEqual( [] );
	} );
} );

/**
 * Read by the type check, which fails when an expected error is missing. The
 * function never runs.
 */
export function types() {
	// Each name of the map is in the list, and the reverse is in the source.
	type Missing = Exclude<
		keyof ZenLightboxEventMap,
		( typeof EVENT_NAMES )[ number ]
	>;
	const isComplete: [ Missing ] extends [ never ] ? true : false = true;
	const instance: Pick< ZenLightboxInstance, 'on' | 'off' > = createEmitter(
		EVENT_NAMES,
		lightbox
	);

	emitter.on( 'alpha', ( { type, detail } ) => {
		const name: 'alpha' = type;
		const index: number = detail.index;
		// @ts-expect-error The detail is that of the event "beta".
		const active = detail.active;
		// @ts-expect-error The detail is read-only.
		detail.index = 1;
		return [ name, index, active ];
	} );
	emitter.on( 'alpha', ( event ) => {
		// @ts-expect-error The event is read-only.
		event.defaultPrevented = true;
	} );
	// @ts-expect-error No such event.
	emitter.on( 'alhpa', () => {} );
	// @ts-expect-error No such event.
	emitter.off( 'gamma', () => {} );
	// @ts-expect-error No function.
	emitter.on( 'alpha', 'alert()' );
	// @ts-expect-error The listener wants another detail.
	emitter.on( 'alpha', ( event: { detail: { active: boolean } } ) => event );
	// @ts-expect-error The detail of another event.
	emitter.emit( 'alpha', { active: true } );
	// @ts-expect-error A detail with a wrong type.
	emitter.emit( 'alpha', { index: '1' } );
	// @ts-expect-error No detail.
	emitter.emit( 'beta' );
	// @ts-expect-error The library has no such event.
	instance.on( 'alpha', () => {} );
	// @ts-expect-error A list with a name that the map does not have.
	createEmitter< TestMap >( [ 'alpha', 'gamma' ], lightbox );
	return isComplete;
}
