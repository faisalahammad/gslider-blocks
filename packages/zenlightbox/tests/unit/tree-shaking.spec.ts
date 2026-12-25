// @vitest-environment node
import { execFileSync } from 'node:child_process';
import {
	cpSync,
	mkdirSync,
	mkdtempSync,
	readdirSync,
	realpathSync,
	rmSync,
	symlinkSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, parse } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { MODULE_MARKERS } from '../../scripts/check-build.mjs';
import * as main from '../../src/index.js';
import * as engine from '../../src/engines/swiper.js';
import * as modules from '../../src/modules/index.js';

const ROOT = fileURLToPath( new URL( '../../', import.meta.url ) );

/** A page with the package installed, built by its own script. */
let page: string;

beforeAll( () => {
	page = realpathSync( mkdtempSync( join( tmpdir(), 'zenlightbox-' ) ) );
	const copy = join( page, 'node_modules/zenlightbox' );
	mkdirSync( copy, { recursive: true } );
	for ( const name of [
		'package.json',
		'tsconfig.json',
		'scripts',
		'src',
	] ) {
		cpSync( join( ROOT, name ), join( copy, name ), { recursive: true } );
	}
	symlinkSync(
		join( ROOT, 'node_modules' ),
		join( copy, 'node_modules' ),
		'dir'
	);
	execFileSync( process.execPath, [ join( copy, 'scripts/build.mjs' ) ] );
}, 60_000 );

afterAll( () => rmSync( page, { recursive: true, force: true } ) );

/** The markers of the modules that a page gets with one name. */
async function markersWith( name: string, path: string ) {
	const { outputFiles } = await build( {
		stdin: {
			contents: `import { ${ name } } from '${ path }'; console.log( ${ name } );`,
			resolveDir: page,
		},
		bundle: true,
		minify: true,
		write: false,
		format: 'esm',
		logLevel: 'error',
	} );
	const { text } = outputFiles[ 0 ]!;
	return MODULE_MARKERS.filter( ( marker ) => text.includes( marker ) );
}

/** The marker of a module, and what else its own code names. */
const markersOf = ( name: string ) =>
	MODULE_MARKERS.filter(
		( marker ) =>
			marker.toLowerCase().includes( name ) ||
			// It keeps the controls while the pointer is over the row.
			( name === 'idle' && marker === 'zenlightbox-thumbnails' )
	);

const NAMES = Object.keys( modules ).filter(
	( name ) => name !== 'allModules'
);

describe( 'a page that imports one name', () => {
	it( 'gets every module with the list of all', async () => {
		expect(
			await markersWith( 'allModules', 'zenlightbox/modules' )
		).toEqual( MODULE_MARKERS );
	} );

	it.each( NAMES )( 'gets no other module with %s', async ( name ) => {
		expect( markersOf( name ) ).not.toEqual( [] );
		for ( const path of [ '', `/${ name }` ] ) {
			expect(
				await markersWith( name, `zenlightbox/modules${ path }` ),
				`zenlightbox/modules${ path }`
			).toEqual( markersOf( name ) );
		}
	} );

	it( 'has a case for each file of the folder', () => {
		expect( [ ...NAMES, 'index' ].sort() ).toEqual(
			readdirSync( join( ROOT, 'src/modules' ) )
				.map( ( file ) => parse( file ).name )
				.sort()
		);
	} );

	it.each( [
		...Object.keys( main ).map( ( name ) => [ name, 'zenlightbox' ] ),
		...Object.keys( engine ).map( ( name ) => [
			name,
			'zenlightbox/engines/swiper',
		] ),
	] as [ string, string ][] )(
		'gets no module with %s of %s',
		async ( name, path ) => {
			expect( await markersWith( name, path ) ).toEqual( [] );
		}
	);
} );
