import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CORE_OPTIONS, readKeys, readOptions } from '../../src/core/options.js';
import type {
	FunctionSpec,
	Resolved,
	ResolvedOptions,
} from '../../src/core/options.js';
import type { OptionSpec } from '../../src/index.js';

const TABLE = {
	flag: { type: 'boolean', default: true },
	ratio: { type: 'number', default: 1, min: -2, max: 8 },
	count: { type: 'number', default: 3, min: 0, max: 5, whole: true },
	free: { type: 'number', default: 0 },
	text: { type: 'string', default: '', max: 5 },
	side: { type: 'enum', default: 'auto', values: [ 'auto', 'ltr', 'rtl' ] },
	target: { type: 'element', default: null },
	list: {
		type: 'object',
		read: ( value: unknown ): unknown[] =>
			Array.isArray( value ) ? [ ...value ] : [],
	},
	// Without a default.
	width: { type: 'number', min: 1, max: 100 },
	make: { type: 'function' } as FunctionSpec< ( size: number ) => string >,
} as const;

const DEFAULTS = {
	flag: true,
	ratio: 1,
	count: 3,
	free: 0,
	text: '',
	side: 'auto',
	target: null,
	list: [],
};

const warned = vi.spyOn( console, 'warn' );
beforeEach( () => void warned.mockReset() );
afterEach( () => expect( warned ).not.toHaveBeenCalled() );

/** The text of the one warning of a test. */
function takeWarning() {
	expect( warned ).toHaveBeenCalledOnce();
	const text = warned.mock.calls[ 0 ]!.join( ' ' );
	warned.mockClear();
	return text;
}

/** An own key named `__proto__`, as JSON makes it. */
const HOSTILE =
	'{ "__proto__": { "polluted": true }, "constructor": { "prototype": { "polluted": true } }, "prototype": 1 }';
const prototypeKeys = Reflect.ownKeys( Object.prototype );
function expectNoPollution() {
	expect( ( {} as { polluted?: true } ).polluted ).toBeUndefined();
	expect( Reflect.ownKeys( Object.prototype ) ).toEqual( prototypeKeys );
}

describe( 'readKeys', () => {
	it( 'gives every default, and no key without one', () => {
		const result = readKeys( {}, TABLE );
		expect( { ...result } ).toEqual( DEFAULTS );
		expect( Object.keys( result ) ).toEqual( Object.keys( DEFAULTS ) );
	} );

	it( 'copies good values, those at the limits included', () => {
		const target = document.createElement( 'button' );
		const make = () => '';
		const good = [
			{
				flag: false,
				ratio: 0.25,
				count: 4,
				free: -1e300,
				text: 'abcde',
				side: 'rtl',
				target,
				list: [ 1 ],
				width: 50,
				make,
			},
			{ ratio: -2, count: 0, text: '', target: null, width: 1 },
			{ ratio: 8, count: 5, width: 100 },
		];
		for ( const input of good ) {
			const dropped: string[] = [];
			const result = readKeys( input, TABLE, dropped );
			expect( { ...result } ).toEqual( { ...DEFAULTS, ...input } );
			expect( dropped ).toEqual( [] );
		}
	} );

	it( 'refuses every other value, and names the key', () => {
		const bad: Record< keyof typeof TABLE, unknown[] > = {
			flag: [ 1, 0, 'true', '', null, {}, Object( false ) ],
			ratio: [ -2.01, 8.01, NaN, Infinity, '5', true, 1n, Object( 5 ) ],
			count: [ 1.5, -1, 6, '4', [ 4 ], null, new Date( 4 ) ],
			free: [ NaN, Infinity, -Infinity, null ],
			text: [ 'abcdef', 5, null, [ 'a' ], Object( 'x' ), Symbol( 'x' ) ],
			side: [
				'AUTO',
				'',
				0,
				[ 'ltr' ],
				'__proto__',
				null,
				'constructor',
			],
			target: [
				{},
				{ nodeType: 1, focus() {} },
				'#main',
				false,
				document,
				document.createTextNode( 'x' ),
				document.createElementNS( 'http://www.w3.org/2000/svg', 'svg' ),
			],
			list: [ 'a', 1, null, true, () => [] ],
			width: [ 0, 101, NaN, '50' ],
			make: [ 'alert()', {}, null, [ () => '' ] ],
		};
		for ( const [ key, values ] of Object.entries( bad ) ) {
			for ( const value of values ) {
				const dropped: string[] = [];
				const result = readKeys( { [ key ]: value }, TABLE, dropped );
				expect( { ...result } ).toEqual( DEFAULTS );
				expect( Object.keys( result ) ).toEqual(
					Object.keys( DEFAULTS )
				);
				expect( dropped ).toEqual( [ key ] );
			}
		}
	} );

	it( 'counts undefined as missing', () => {
		const dropped: string[] = [];
		const input = Object.fromEntries(
			Object.keys( TABLE ).map( ( key ) => [ key, undefined ] )
		);
		expect( { ...readKeys( input, TABLE, dropped ) } ).toEqual( DEFAULTS );
		expect( dropped ).toEqual( [] );
	} );

	it( 'makes a new object for each default that is one', () => {
		const lists = [ {}, { list: 5 }, null ].map(
			( input ) => readKeys( input, TABLE ).list
		);
		expect( new Set( lists ).size ).toBe( 3 );
	} );

	it( 'takes own keys only and leaves every prototype alone', () => {
		for ( const input of [
			JSON.parse( HOSTILE ),
			Object.create( { flag: false } ),
			{ flag: JSON.parse( HOSTILE ) },
			{ list: JSON.parse( HOSTILE ) },
		] ) {
			const result = readKeys( input, TABLE );
			expect( { ...result } ).toEqual( DEFAULTS );
			expect( Object.getPrototypeOf( result ) ).toBeNull();
			expect( Object.isFrozen( result ) ).toBe( true );
		}
		expectNoPollution();
	} );

	it( 'takes nothing from a prototype that the page has changed', () => {
		const extra = { default: 7, read: 'x', flag: false, width: 5 };
		for ( const [ key, value ] of Object.entries( extra ) ) {
			Object.defineProperty( Object.prototype, key, {
				value,
				configurable: true,
			} );
		}
		try {
			const result = readKeys( {}, TABLE );
			expect( Object.keys( result ) ).toEqual( Object.keys( DEFAULTS ) );
			expect( result.flag ).toBe( true );
		} finally {
			for ( const key of Object.keys( extra ) ) {
				Reflect.deleteProperty( Object.prototype, key );
			}
		}
		expectNoPollution();
	} );

	it( 'reads a value once and keeps the one it checked', () => {
		const values = [ 2, 'later' ];
		const get = vi.fn( () => values.shift() );
		const input = Object.defineProperty( {}, 'ratio', { get } );
		expect( readKeys( input, TABLE ).ratio ).toBe( 2 );
		expect( get ).toHaveBeenCalledOnce();
	} );

	it( 'goes on after a key that cannot be read', () => {
		const dropped: string[] = [];
		const input = {
			get flag() {
				throw new Error( 'No' );
			},
			count: 5,
		};
		expect( { ...readKeys( input, TABLE, dropped ) } ).toEqual( {
			...DEFAULTS,
			count: 5,
		} );
		expect( dropped ).toEqual( [ 'flag' ] );
	} );

	it( 'takes objects of any class and window, and no array', () => {
		class Settings {
			count = 5;
			get flag() {
				return false;
			}
		}
		const frame = document.createElement( 'iframe' );
		document.body.append( frame );
		const foreign = frame.contentWindow as unknown as typeof globalThis;
		const other = Object.assign( new foreign.Object(), { count: 5 } );
		expect( other ).not.toBeInstanceOf( Object );
		for ( const input of [ new Settings(), other ] ) {
			expect( { ...readKeys( input, TABLE ) } ).toEqual( {
				...DEFAULTS,
				count: 5,
			} );
		}
		const array = Object.assign( [ 1 ], { count: 5 } );
		expect( { ...readKeys( array, TABLE ) } ).toEqual( DEFAULTS );

		// An element of another document can take no part in this one.
		const target = foreign.document.createElement( 'button' );
		expect( readKeys( { target }, TABLE ).target ).toBeNull();
		frame.remove();
	} );
} );

describe( 'readOptions', () => {
	/** All but `engine`, which is left out when nobody gave one. */
	const SURE = Object.keys( CORE_OPTIONS ).filter(
		( name ) => name !== 'engine'
	);
	const zoom = {
		options: {
			zoom: { type: 'boolean', default: true },
			zoomMax: { type: 'number', default: 4, min: 1, max: 8 },
		},
	} as const;
	const read = ( input: unknown, modules: { options: Specs }[] = [] ) =>
		readOptions( input, modules ) as unknown as Record< string, unknown >;
	type Specs = Record< string, OptionSpec >;

	it( 'never throws and gives all defaults for what is no plain object', () => {
		const revoked = Proxy.revocable( {}, {} );
		revoked.revoke();
		for ( const input of [
			undefined,
			null,
			42,
			'x',
			[],
			[ { on: {} } ],
			() => {},
			revoked.proxy,
		] ) {
			const result = readOptions( input, [] );
			expect( [ ...result.on ] ).toEqual( [] );
			expect( Object.keys( result ) ).toEqual( SURE );
			expect( Object.isFrozen( result ) ).toBe( true );
			expect( Object.getPrototypeOf( result ) ).toBeNull();
		}
	} );

	it( 'has a default that passes its own check for every core option', () => {
		const { ...defaults } = readOptions( {}, [] );
		const dropped: string[] = [];
		readKeys( defaults, CORE_OPTIONS, dropped );
		expect( dropped ).toEqual( [] );
	} );

	it( 'gives two lightboxes no object in common', () => {
		expect( readOptions( {}, [] ).on ).not.toBe( readOptions( {}, [] ).on );
	} );

	it( 'knows the keys of a module only when it is there', () => {
		const input = { zoom: false, zoomMax: 2 };
		expect( read( input, [ zoom ] ) ).toMatchObject( input );
		expect( read( input ) ).not.toHaveProperty( 'zoom' );
		expect( takeWarning() ).toContain( '"zoom", "zoomMax"' );
		expect( read( { zoomMax: 9 }, [ zoom ] ) ).toMatchObject( {
			zoom: true,
			zoomMax: 4,
		} );
		expect( takeWarning() ).toContain( '"zoomMax"' );
	} );

	it( 'ignores a module key that is taken', () => {
		const on: Specs = { on: { type: 'boolean', default: true } };
		expect( read( {}, [ { options: on } ] ).on ).toBeInstanceOf( Map );
		expect( takeWarning() ).toContain( '"on"' );

		const second: Specs = { zoom: { type: 'boolean', default: false } };
		expect( read( {}, [ zoom, { options: second } ] ).zoom ).toBe( true );
		expect( takeWarning() ).toContain( '"zoom"' );
	} );

	it( 'takes no prototype from a module or from the input', () => {
		const options = JSON.parse(
			'{ "__proto__": { "type": "boolean", "default": true }, "constructor": { "type": "boolean", "default": true } }'
		);
		const result = read( JSON.parse( HOSTILE ), [ { options } ] );
		expect( Object.getPrototypeOf( result ) ).toBeNull();
		expect( Object.keys( result ).sort() ).toEqual(
			[ ...SURE, 'constructor' ].sort()
		);
		expect( takeWarning() ).toContain( '"constructor", "__proto__"' );
		expectNoPollution();
	} );

	it( 'says nothing about an unknown name inside "on"', () => {
		readOptions( { on: { opened: () => {}, open: 'alert()' } }, [] );
	} );

	it( 'warns once about a refused value and unknown keys', () => {
		readOptions( { on: 'x', a: 1, b: undefined }, [] );
		expect( takeWarning() ).toMatch( /: "on", "a", "b"$/ );
	} );

	it( 'prints ten names at most, each cut and on one line', () => {
		const names = Array.from(
			{ length: 20 },
			( _, index ) => `k${ index }`
		);
		readOptions(
			Object.fromEntries( names.map( ( name ) => [ name, 1 ] ) ),
			[]
		);
		expect( takeWarning().match( /"k\d+"/g ) ).toEqual(
			names.slice( 0, 10 ).map( ( name ) => `"${ name }"` )
		);

		const module = {
			options: Object.fromEntries(
				names.map( ( name ) => [
					name,
					{ type: 'boolean', default: true } as const,
				] )
			),
		};
		readOptions(
			Object.fromEntries( names.map( ( name ) => [ name, 1 ] ) ),
			[ module ]
		);
		expect( takeWarning().match( /"k\d+"/g ) ).toHaveLength( 10 );

		const long = 'x'.repeat( 500 );
		readOptions( { [ long ]: 1, 'a\nb %s "c"': 1 }, [] );
		expect( warned.mock.calls[ 0 ]![ 0 ] ).not.toContain( '%' );
		expect( takeWarning() ).toMatch( /: "x{40}", "a\\nb %s \\"c\\""$/ );
	} );

	it( 'reads no value of an unknown key', () => {
		const get = vi.fn();
		readOptions(
			Object.defineProperty( {}, 'a', { get, enumerable: true } ),
			[]
		);
		expect( takeWarning() ).toContain( '"a"' );
		expect( get ).not.toHaveBeenCalled();
	} );

	it( 'survives a proxy and a console that throw', () => {
		const fail = () => {
			throw new Error( 'No' );
		};
		readOptions( new Proxy( {}, { ownKeys: fail } ), [] );
		readOptions( new Proxy( {}, { getOwnPropertyDescriptor: fail } ), [] );
		// One of the first ten names.
		expect( takeWarning() ).toContain( '"items"' );
		warned.mockImplementation( fail );
		readOptions( { a: 1 }, [] );
		takeWarning();
	} );
} );

/**
 * Read by the type check, which fails when an expected error is missing. The
 * function never runs.
 */
export function types( options: ResolvedOptions ) {
	const values: Resolved< typeof TABLE > = readKeys( {}, TABLE );
	const flag: boolean = values.flag;
	const count: number = values.count;
	const text: string = values.text;
	const side: 'auto' | 'ltr' | 'rtl' = values.side;
	const target: HTMLElement | null = values.target;
	const list: unknown[] = values.list;
	const size: string | undefined = values.make?.( 1 );
	options.on.forEach( ( handler ) => handler );

	// @ts-expect-error A boolean.
	const wrongFlag: string = values.flag;
	// @ts-expect-error A value that is not in the list.
	const wrongSide: 'left' = values.side;
	// @ts-expect-error Can be null.
	const wrongTarget: HTMLElement = values.target;
	// @ts-expect-error Has no default, so it can be missing.
	const wrongWidth: number = values.width;
	// @ts-expect-error Has no default, so it can be missing.
	values.make( 1 );
	// @ts-expect-error The function takes a number.
	values.make?.( 'a' );
	// @ts-expect-error The result is read-only.
	values.count = 2;
	// @ts-expect-error No such key.
	const wrongKey = values.counts;
	// @ts-expect-error No such option.
	const wrongOption = options.loops;
	// @ts-expect-error No such kind.
	readKeys( {}, { a: { type: 'date' } } );
	// @ts-expect-error The default has another type.
	readKeys( {}, { a: { type: 'number', default: '1' } } );
	// @ts-expect-error A string needs a largest length.
	readKeys( {}, { a: { type: 'string', default: '' } } );
	// @ts-expect-error A module option needs a default.
	const noDefault: OptionSpec = { type: 'boolean' };
	// @ts-expect-error The default has another type.
	const wrongDefault: OptionSpec = { type: 'boolean', default: 1 };
	// @ts-expect-error A module declares booleans and numbers only.
	const wrongKind: OptionSpec = { type: 'string', default: '', max: 5 };

	return [
		[ flag, count, text, side, target, list, size ],
		[ wrongFlag, wrongSide, wrongTarget, wrongWidth, wrongKey ],
		[ wrongOption, noDefault, wrongDefault, wrongKind ],
	];
}
