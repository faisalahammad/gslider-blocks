/** The defaults of the classic script. */
import { beforeEach, expect, it, vi } from 'vitest';
import type { ZenLightboxModule, ZenLightboxOptions } from '../../src/index.js';

const probe = vi.hoisted( () => ( {
	name: 'probe',
	options: { probe: { type: 'boolean', default: true } },
	setup: () => {},
} ) ) as unknown as ZenLightboxModule;
const create = vi.hoisted( () => vi.fn() );

vi.mock( '../../src/modules/index.js', () => ( {
	allModules: Object.freeze( [ probe ] ),
} ) );
vi.mock( '../../src/index.js', async ( load ) => ( {
	...( await load< object >() ),
	createLightbox: create,
} ) );

beforeEach( async () => {
	create.mockReset();
	await import( '../../src/global.js' );
} );

/** The options that reach the library. */
function pass( options?: unknown ): ZenLightboxOptions {
	window.ZenLightbox.createLightbox( options as ZenLightboxOptions );
	return create.mock.lastCall![ 0 ];
}

it( 'has every module, by name and in order', () => {
	const { allModules, modules } = window.ZenLightbox;
	expect( allModules ).toEqual( [ probe ] );
	expect( modules ).toEqual( { probe } );
	expect( Object.isFrozen( modules ) ).toBe( true );
	expect( Reflect.set( modules, 'caption', probe ) ).toBe( false );
	expect( modules ).toEqual( { probe } );
} );

it( 'gives all of them to a lightbox that names none', () => {
	for ( const options of [ undefined, {}, { items: [] } ] ) {
		expect( pass( options ).modules ).toBe( window.ZenLightbox.allModules );
	}
	// Not a key of its own.
	expect( pass( Object.create( { modules: [] } ) ).modules ).toHaveLength(
		1
	);
} );

it( 'keeps the list of the caller, and leaves the options as they are', () => {
	const modules: ZenLightboxModule[] = [];
	const options = Object.freeze( { modules } );
	expect( pass( options ).modules ).toBe( modules );
	const other = {};
	pass( other );
	expect( other ).toEqual( {} );
} );
