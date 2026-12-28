/** Holds every module to the rules of the folder, also a later one. */
import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';
import { readModules } from '../../src/core/module.js';
import type { ZenLightboxOptions } from '../../src/index.js';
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

// The type check holds this list to the type: no key too few, none too many.
const PUBLIC_OPTIONS: Record< keyof ZenLightboxOptions, true > = {
	items: true,
	engine: true,
	loop: true,
	modules: true,
	counter: true,
	caption: true,
	fullscreen: true,
	thumbnails: true,
	thumbnailsOpen: true,
	slideshow: true,
	slideshowInterval: true,
	slideshowAutoStart: true,
	idle: true,
	idleDelay: true,
	zoom: true,
	zoomStep: true,
	zoomMax: true,
	zoomClick: true,
	zoomWheel: true,
	zoomDoubleTap: true,
	video: true,
	embed: true,
	slideDuration: true,
	preload: true,
	loadTimeout: true,
	referrerPolicy: true,
	allowLocalSources: true,
	labels: true,
	lang: true,
	dir: true,
	className: true,
	toolbar: true,
	icons: true,
	shortcuts: true,
	closeOnBackdrop: true,
	closeOnSwipeDown: true,
	scrollLock: true,
	returnFocus: true,
	focusFallback: true,
	on: true,
};

it( 'has every option in the public type', () => {
	const names = allModules.flatMap( ( { options } ) =>
		Object.keys( options )
	);
	expect(
		names.filter( ( name ) => ! Object.hasOwn( PUBLIC_OPTIONS, name ) )
	).toEqual( [] );
} );
