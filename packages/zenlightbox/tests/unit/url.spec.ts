// @vitest-environment-options { "url": "https://example.com/shop/page.html?a=1#b" }
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
	documentBase,
	safeSrcset,
	safeUrl,
	type UrlPurpose,
} from '../../src/core/url.js';
import {
	BASE,
	LISTS,
	LOCAL,
	PURPOSES,
	REFUSED,
	REFUSED_LISTS,
	WEB,
} from './helpers/addresses.js';

const allowLocal = { allowLocal: true };
const A_JPG = 'https://example.com/shop/a.jpg';

/** Every address of the table with every purpose. */
const eachCase = function* () {
	const values = [
		...REFUSED,
		...WEB.map( ( [ value ] ) => value ),
		...LOCAL.flatMap( ( { rows } ) => rows.map( ( [ value ] ) => value ) ),
	];
	for ( const value of values ) {
		for ( const purpose of PURPOSES ) {
			yield { value, purpose };
		}
	}
};

describe( 'safeUrl', () => {
	it( 'returns an address of the web as the browser reads it', () => {
		for ( const [ value, expected ] of WEB ) {
			for ( const purpose of PURPOSES ) {
				expect( safeUrl( value, purpose ), value ).toBe( expected );
				expect( safeUrl( value, purpose, allowLocal ) ).toBe(
					expected
				);
			}
		}
	} );

	it( 'refuses every other address', () => {
		for ( const value of REFUSED ) {
			for ( const purpose of PURPOSES ) {
				expect( safeUrl( value, purpose ), String( value ) ).toBeNull();
				expect(
					safeUrl( value, purpose, allowLocal ),
					String( value )
				).toBeNull();
			}
		}
	} );

	it( 'takes a local address only when told to, and by purpose', () => {
		for ( const { purposes, rows } of LOCAL ) {
			for ( const [ value, expected ] of rows ) {
				for ( const purpose of PURPOSES ) {
					expect( safeUrl( value, purpose ), value ).toBeNull();
					expect(
						safeUrl( value, purpose, { allowLocal: false } )
					).toBeNull();
					expect( safeUrl( value, purpose, allowLocal ), value ).toBe(
						purposes.includes( purpose ) ? expected : null
					);
				}
			}
		}
	} );

	it( 'returns only allowed protocols, and takes its own result again', () => {
		for ( const { value, purpose } of eachCase() ) {
			const web = safeUrl( value, purpose );
			expect( web ?? 'http:' ).toMatch( /^https?:/ );
			const local = safeUrl( value, purpose, allowLocal );
			expect( local ?? 'http:' ).toMatch(
				purpose === 'track'
					? /^https?:/
					: purpose === 'video'
					? /^(https?|blob):/
					: /^(https?:|blob:|data:image\/(png|jpeg|gif|webp|avif)[;,])/i
			);
			if ( local !== null ) {
				expect( local.length ).toBeLessThanOrEqual( 2048 );
				expect( safeUrl( local, purpose, allowLocal ) ).toBe( local );
			}
		}
	} );

	it( 'refuses a purpose it does not know', () => {
		for ( const purpose of [ 'script', '__proto__', '', undefined ] ) {
			expect( safeUrl( 'a.jpg', purpose as UrlPurpose ) ).toBeNull();
		}
	} );
} );

describe( 'safeSrcset', () => {
	it( 'writes a good list anew, the same one when it reads it again', () => {
		for ( const [ value, expected, isLocal ] of LISTS ) {
			expect( safeSrcset( value ), value ).toBe(
				isLocal ? null : expected
			);
			expect( safeSrcset( value, allowLocal ), value ).toBe( expected );
			expect( safeSrcset( expected, allowLocal ) ).toBe( expected );
		}
	} );

	it( 'refuses a list with one bad part', () => {
		for ( const value of REFUSED_LISTS ) {
			expect( safeSrcset( value ), String( value ) ).toBeNull();
			expect( safeSrcset( value, allowLocal ) ).toBeNull();
		}
	} );

	it( 'is quick with a very long text', () => {
		const size = 1e6;
		const start = performance.now();
		for ( const text of [
			','.repeat( size ),
			' '.repeat( size ),
			', '.repeat( size ),
			'a'.repeat( size ),
			`a${ ','.repeat( size ) }b`,
			`a${ ' '.repeat( size ) }b`,
			`a.jpg ${ '1'.repeat( size ) }`,
			`a.jpg 1.${ '1'.repeat( size ) }`,
			`a.jpg 1x${ ' '.repeat( size ) }b`,
			'a.jpg 1x, '.repeat( size ),
			'a,'.repeat( size ),
		] ) {
			expect( safeSrcset( text, allowLocal ) ).toBeNull();
			expect( safeUrl( text, 'image', allowLocal ) ).toBeNull();
		}
		expect( performance.now() - start ).toBeLessThan( 2000 );
	} );
} );

describe( 'on a page that is in the way', () => {
	afterEach( () => {
		vi.restoreAllMocks();
		vi.unstubAllGlobals();
		Reflect.deleteProperty( document, 'baseURI' );
		Reflect.deleteProperty( Object.prototype, 'allowLocal' );
	} );
	const stubBase = ( base: unknown ) =>
		vi
			.spyOn( Node.prototype, 'baseURI', 'get' )
			.mockReturnValue( base as string );

	it( 'reads the base address of the document', () => {
		expect( document.baseURI ).toBe( BASE );
		expect( documentBase() ).toBe( BASE );
		const element = document.createElement( 'base' );
		element.href = '/other/';
		document.head.append( element );
		expect( safeUrl( 'a.jpg', 'image' ) ).toBe(
			'https://example.com/other/a.jpg'
		);
		element.remove();
	} );

	it( 'is not misled by an element named baseURI', () => {
		const form = document.createElement( 'form' );
		form.action = 'https://evil.example/';
		Object.defineProperty( document, 'baseURI', {
			value: form,
			configurable: true,
		} );
		expect( document.baseURI ).toBe( form );
		expect( safeUrl( 'a.jpg', 'image' ) ).toBe( A_JPG );
	} );

	it( 'leaves out the user name and password of the page', () => {
		stubBase( 'https://user:password@example.com/shop/' );
		expect( safeUrl( 'a.jpg', 'image' ) ).toBe( A_JPG );
		expect( safeSrcset( 'a.jpg 2x' ) ).toBe( `${ A_JPG } 2x` );
		expect(
			safeUrl( 'https://user:password@example.com/a.jpg', 'image' )
		).toBeNull();
	} );

	it( 'returns null when a function of the browser is broken', () => {
		const broken = () => {
			throw new Error( 'No' );
		};
		vi.spyOn( String.prototype, 'trim' ).mockImplementation( broken );
		const url = safeUrl( A_JPG, 'image' );
		vi.restoreAllMocks();
		vi.spyOn( String.prototype, 'replace' ).mockImplementation( broken );
		const list = safeSrcset( `${ A_JPG } 1x` );
		vi.restoreAllMocks();
		vi.spyOn( RegExp.prototype, 'exec' ).mockReturnValue( null );
		const second = safeSrcset( `${ A_JPG } 1x` );
		vi.restoreAllMocks();
		expect( [ url, list, second ] ).toEqual( [ null, null, null ] );
	} );

	it( 'resolves nothing against a base that is no web address', () => {
		stubBase( 'file:///C:/page.html' );
		expect( safeUrl( 'a.jpg', 'image', allowLocal ) ).toBeNull();
		expect( safeUrl( A_JPG, 'image' ) ).toBe( A_JPG );
		stubBase( 'about:blank' );
		expect( safeUrl( 'a.jpg', 'image' ) ).toBeNull();
	} );

	it( 'returns null when there is no base address', () => {
		for ( const base of [ undefined, null, 42, {}, [ BASE ], '' ] ) {
			stubBase( base );
			expect( safeUrl( A_JPG, 'image' ) ).toBeNull();
			expect( safeSrcset( `${ A_JPG } 1x` ) ).toBeNull();
		}
		vi.spyOn( Node.prototype, 'baseURI', 'get' ).mockImplementation( () => {
			throw new Error( 'No' );
		} );
		expect( safeUrl( A_JPG, 'image' ) ).toBeNull();
		vi.stubGlobal( 'Node', undefined );
		expect( safeUrl( A_JPG, 'image' ) ).toBeNull();
	} );

	it( 'takes allowLocal from the options only, and only when true', () => {
		const address = 'blob:null/0f0e';
		Object.defineProperty( Object.prototype, 'allowLocal', {
			value: true,
			configurable: true,
		} );
		expect( safeUrl( address, 'image' ) ).toBeNull();
		expect( safeUrl( address, 'image', {} ) ).toBeNull();
		expect( safeSrcset( address, {} ) ).toBeNull();
		for ( const value of [ 'true', 1, {} ] ) {
			const options = { allowLocal: value as true };
			expect( safeUrl( address, 'image', options ) ).toBeNull();
		}
	} );

	it( 'returns null when URL is replaced', () => {
		for ( const value of [
			undefined,
			'text',
			() => ( {} ),
			class {},
			class {
				get protocol() {
					throw new Error( 'No' );
				}
			},
		] ) {
			vi.stubGlobal( 'URL', value );
			expect( safeUrl( A_JPG, 'image', allowLocal ) ).toBeNull();
		}
	} );
} );
