// @vitest-environment node
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

const SCRIPT = fileURLToPath(
	new URL( '../../scripts/size.mjs', import.meta.url )
);
const FILE = 'dist/a.min.js';
// Noise does not get smaller, so the numbers have a comma.
const CONTENT = randomBytes( 2000 );
const SIZE = gzipSync( CONTENT, { level: 9 } ).length;

const format = ( bytes: number ) => bytes.toLocaleString( 'en-US' );

let root: string;

beforeEach( () => {
	root = mkdtempSync( join( tmpdir(), 'zenlightbox-size-' ) );
	mkdirSync( join( root, 'dist' ) );
	writeFileSync( join( root, FILE ), CONTENT );
} );

afterEach( () => {
	rmSync( root, { recursive: true } );
} );

/** Runs the script on the folder, with this manifest. */
const run = ( manifest: object ) => {
	writeFileSync( join( root, 'package.json' ), JSON.stringify( manifest ) );
	const { status, stdout, stderr } = spawnSync(
		process.execPath,
		[ SCRIPT, '--root', root ],
		{ encoding: 'utf8' }
	);
	expect( stderr ).toBe( '' );
	return { status, stdout };
};

describe( 'the size check', () => {
	it( 'passes a file that is as large as its limit', () => {
		const { status, stdout } = run( { sizeBudget: { [ FILE ]: SIZE } } );
		expect( stdout ).not.toContain( '::error::' );
		expect( status ).toBe( 0 );
	} );

	it( 'prints size, limit and what is left', () => {
		const { status, stdout } = run( {
			sizeBudget: { [ FILE ]: SIZE + 1500 },
		} );
		expect( stdout.split( '\n' )[ 1 ].split( / +/ ) ).toEqual( [
			FILE,
			format( SIZE ),
			format( SIZE + 1500 ),
			'1,500',
		] );
		expect( status ).toBe( 0 );
	} );

	it( 'fails a file that is one byte over', () => {
		const { status, stdout } = run( {
			sizeBudget: { [ FILE ]: SIZE - 1 },
		} );
		expect( stdout ).toContain(
			`::error::${ FILE } is ${ format(
				SIZE
			) } bytes in gzip, 1 over the limit of ${ format( SIZE - 1 ) }.`
		);
		expect( status ).toBe( 1 );
	} );

	it( 'fails when a file is missing, and still measures the next one', () => {
		const { status, stdout } = run( {
			sizeBudget: { 'dist/b.min.js': 5000, [ FILE ]: SIZE - 1 },
		} );
		expect( stdout ).toContain( '::error::dist/b.min.js is missing.' );
		expect( stdout ).toContain( `::error::${ FILE } is ` );
		expect( status ).toBe( 1 );
	} );

	it.each( [ '12', 0, -1, 1.5, null ] )(
		'fails with a limit of %j',
		( limit ) => {
			const { status, stdout } = run( {
				sizeBudget: { [ FILE ]: limit },
			} );
			expect( stdout ).toContain( `::error::The limit of ${ FILE } ` );
			expect( status ).toBe( 1 );
		}
	);

	it.each( [
		[ 'no field', {} ],
		[ 'an empty field', { sizeBudget: {} } ],
		[ 'a number for all files', { sizeBudget: 5000 } ],
	] )( 'fails with %s', ( _, manifest ) => {
		const { status, stdout } = run( manifest );
		expect( stdout ).toContain( '::error::package.json has no sizeBudget' );
		expect( status ).toBe( 1 );
	} );
} );
