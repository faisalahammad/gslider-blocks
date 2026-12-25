/** Holds every module to the rules of the folder, also a later one. */
import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';
import { readModules } from '../../src/core/module.js';
import * as index from '../../src/modules/index.js';

const { allModules, ...byName } = index;

it( 'is a frozen list of good modules with names of their own', () => {
	expect( Object.isFrozen( allModules ) ).toBe( true );
	// It leaves out what is no module, or has a name that is taken.
	expect( readModules( allModules ) ).toHaveLength( allModules.length );
	for ( const { name, options } of allModules ) {
		expect( Object.keys( options )[ 0 ] ).toBe( name );
	}
} );

it( 'exports each file of the folder by its name', () => {
	const files = readdirSync( resolve( 'src/modules' ) )
		.map( ( file ) => file.replace( /\.ts$/, '' ) )
		.filter( ( name ) => name !== 'index' )
		.sort();
	expect( Object.keys( byName ).sort() ).toEqual( files );
	expect( allModules.map( ( { name } ) => name ).sort() ).toEqual( files );
	for ( const module of allModules ) {
		expect( Reflect.get( byName, module.name ) ).toBe( module );
	}
} );
