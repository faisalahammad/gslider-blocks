/**
 * External dependencies
 */
const fs = require( 'fs' );
const os = require( 'os' );
const path = require( 'path' );

/**
 * Internal dependencies
 */
import { expectFrozenFile } from './helpers/frozenFile';

describe( 'expectFrozenFile', () => {
	const ci = process.env.CI;
	let folder;
	let file;

	beforeEach( () => {
		delete process.env.CI;
		folder = fs.mkdtempSync( path.join( os.tmpdir(), 'frozen-file-' ) );
		file = path.join( folder, 'case.txt' );
	} );

	afterEach( () => {
		fs.rmSync( folder, { recursive: true } );
		if ( ci === undefined ) {
			delete process.env.CI;
		} else {
			process.env.CI = ci;
		}
	} );

	it( 'passes when the file holds the same text', () => {
		fs.writeFileSync( file, '.a { color: red; }' );
		expect( () =>
			expectFrozenFile( file, '.a { color: red; }' )
		).not.toThrow();
	} );

	it.each( [
		[ 'another character', '.a { color: rad; }', 13 ],
		[ 'a longer text', '.a { color: red; } ', 18 ],
		[ 'a shorter text', '.a { color: red;', 16 ],
		[ 'an empty text', '', 0 ],
	] )( 'fails for %s and leaves the file as it is', ( name, text, at ) => {
		fs.writeFileSync( file, '.a { color: red; }' );
		expect( () => expectFrozenFile( file, text ) ).toThrow(
			`case.txt differs from character ${ at } on.`
		);
		expect( fs.readFileSync( file, 'utf8' ) ).toBe( '.a { color: red; }' );
	} );

	it( 'shows both texts around the first difference', () => {
		fs.writeFileSync( file, 'width: 1px;' );
		expect( () => expectFrozenFile( file, 'width: 2px;' ) ).toThrow(
			'Frozen: "width: 1px;"\nNow:    "width: 2px;"'
		);
	} );

	it( 'writes a missing file, and its folder', () => {
		const missing = path.join( folder, 'style', 'new.txt' );
		expectFrozenFile( missing, 'text' );
		expect( fs.readFileSync( missing, 'utf8' ) ).toBe( 'text' );
	} );

	it( 'fails for a missing file in CI and does not write it', () => {
		process.env.CI = 'true';
		expect( () => expectFrozenFile( file, 'text' ) ).toThrow(
			'is missing'
		);
		expect( fs.existsSync( file ) ).toBe( false );
	} );
} );
