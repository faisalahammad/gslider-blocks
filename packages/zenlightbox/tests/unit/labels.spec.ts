import { afterEach, describe, expect, it, vi } from 'vitest';
import {
	DEFAULT_LABELS,
	formatLabel,
	readDirection,
	readLabels,
	readLanguage,
} from '../../src/core/labels.js';
import { readOptions } from '../../src/core/options.js';
import type { ZenLightboxLabels } from '../../src/index.js';

const DEFAULTS = { close: 'Close', counter: '{current} of {total}' };
const read = ( input: unknown ) => readLabels( input, DEFAULTS );

/** The text of a counter whose label is a function of the caller. */
const count = ( counter: unknown ) =>
	formatLabel( read( { counter } ).counter, { current: 3, total: 12 }, 'en' );

const root = document.documentElement;
const fail = () => {
	throw new Error( 'No' );
};

afterEach( () => {
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	for ( const name of root.getAttributeNames() ) {
		root.removeAttribute( name );
	}
	document.body.replaceChildren();
} );

/** Puts markup on the page and gives the element `#opener` of it. */
function page( markup: string ) {
	document.body.innerHTML = markup;
	return document.getElementById( 'opener' )!;
}

describe( 'readLabels', () => {
	it( 'takes a text and a function', () => {
		const labels = read( { close: 'Fermer', counter: () => 'A' } );
		expect( labels.close ).toBe( 'Fermer' );
		expect( formatLabel( labels.counter ) ).toBe( 'A' );
		expect( read( { close: 'a'.repeat( 300 ) } ).close ).toHaveLength(
			300
		);
		for ( const close of [ '\u0628\u0633\u062a\u0646', '\u00d7', ' x ' ] ) {
			expect( read( { close } ).close ).toBe( close );
		}
	} );

	it( 'gives the default for anything else', () => {
		for ( const close of [
			'',
			'  \n\t',
			'\u00a0',
			'\u200b',
			'\ufeff \u2060\u00ad\u200e',
			'\u0000',
			'a'.repeat( 301 ),
			5,
			null,
			true,
			{},
			[ 'Fermer' ],
			Object( 'Fermer' ),
			Symbol( 'x' ),
		] ) {
			expect( { ...read( { close } ) } ).toEqual( DEFAULTS );
		}
		for ( const input of [ null, undefined, 'Fermer', 5, [], fail ] ) {
			expect( { ...read( input ) } ).toEqual( DEFAULTS );
		}
	} );

	it( 'reads own known keys only, each once', () => {
		const input = JSON.parse(
			'{ "__proto__": { "close": "Bad" }, "constructor": "Bad", "open": "Bad" }'
		);
		expect( { ...read( input ) } ).toEqual( DEFAULTS );
		expect( { ...read( Object.create( { close: 'Bad' } ) ) } ).toEqual(
			DEFAULTS
		);
		expect( { ...read( { get close() { return fail(); } } ) } ).toEqual( DEFAULTS ); // prettier-ignore

		const answers: unknown[] = [ 'Fermer', 5 ];
		const get = vi.fn( () => answers.shift() );
		const changing = Object.defineProperty( {}, 'close', { get } );
		expect( read( changing ).close ).toBe( 'Fermer' );
		expect( get ).toHaveBeenCalledOnce();
	} );

	it( 'takes nothing from a changed Object.prototype', () => {
		const names = [ 'close', 'default', 'current' ];
		for ( const name of names ) {
			Object.defineProperty( Object.prototype, name, {
				value: 'Bad',
				configurable: true,
			} );
		}
		const labels = read( {} );
		const text = formatLabel( labels.counter, { total: 2 } );
		for ( const name of names ) {
			Reflect.deleteProperty( Object.prototype, name );
		}
		expect( { ...labels } ).toEqual( DEFAULTS );
		expect( text ).toBe( '{current} of 2' );
	} );

	it( 'gives each lightbox a frozen table of its own', () => {
		expect( read( {} ) ).not.toBe( read( {} ) );
		expect( Object.isFrozen( read( {} ) ) ).toBe( true );
		expect( DEFAULTS ).toEqual( {
			close: 'Close',
			counter: '{current} of {total}',
		} );
	} );
} );

describe( 'formatLabel', () => {
	it( 'fills each placeholder that has a value', () => {
		const values = {
			a: 'x',
			b: 'y',
			// No names: a name is letters only.
			...{
				'': 'Bad',
				' a ': 'Bad',
				a1: 'Bad',
				a_b: 'Bad',
				'\u00e9': 'Bad',
			},
		};
		for ( const [ label, text ] of [
			[ '{a} of {b}', 'x of y' ],
			[ '{b} of {a}', 'y of x' ],
			[ '{a}{a}', 'xx' ],
			[ '{{a}}', '{x}' ],
			[ '{{a}', '{x' ],
			[ '{a', '{a' ],
			[ '{', '{' ],
			[ '{}', '{}' ],
			[ '{ a }', '{ a }' ],
			[ '{A}', '{A}' ],
			[ '{a1} {a_b} {\u00e9}', '{a1} {a_b} {\u00e9}' ],
			[ '{c}', '{c}' ],
			[
				'{constructor} {toString} {__proto__}',
				'{constructor} {toString} {__proto__}',
			],
		] ) {
			expect( formatLabel( label!, values ) ).toBe( text );
		}
		expect( formatLabel( '{a}' ) ).toBe( '{a}' );
	} );

	it( 'puts a value in as it is', () => {
		for ( const text of [ '{total}', '$&', '$1', '$$', '$`', '', '<b>' ] ) {
			expect( formatLabel( '{text}|{total}', { text, total: 2 } ) ).toBe(
				`${ text }|2`
			);
		}
	} );

	it( 'takes own values that are a text or a number', () => {
		const values = JSON.parse(
			'{ "constructor": "A", "__proto__": { "a": "Bad" }, "b": null }'
		);
		values.c = undefined;
		expect( formatLabel( '{constructor} {a} {b} {c}', values ) ).toBe(
			'A {a} {b} {c}'
		);
	} );

	it( 'is quick with braces and long values', () => {
		const text = 'a{'.repeat( 2500 );
		const start = performance.now();
		formatLabel( '{'.repeat( 300 ), { text } );
		formatLabel( '{a'.repeat( 150 ), { text } );
		expect( formatLabel( '{text}'.repeat( 50 ), { text } ) ).toHaveLength(
			250000
		);
		expect( performance.now() - start ).toBeLessThan( 200 );
	} );
} );

describe( 'numbers', () => {
	const format = ( value: number, lang?: string ) =>
		formatLabel( '{n}', { n: value }, lang );

	it( 'are written for the language', () => {
		expect( count( '{current}/{total}' ) ).toBe( '3/12' );
		expect(
			formatLabel( DEFAULTS.counter, { current: 3, total: 12 }, 'fa' )
		).toBe( '\u06f3 of \u06f1\u06f2' );
		expect( format( 12, 'bn' ) ).toBe( '\u09e7\u09e8' );
		expect( format( 1234, 'de' ) ).toBe( '1.234' );
		expect( format( 12, 'ar-u-nu-latn' ) ).toBe( '12' );
		expect( format( -0, 'en' ) ).toBe( '0' );
		expect( format( NaN, 'en' ) ).toBe( 'NaN' );
		expect( format( Infinity, 'en' ) ).toBe( '\u221e' );
	} );

	it( 'use the default of the browser for a bad tag', () => {
		const expected = new Intl.NumberFormat().format( 1234 );
		for ( const lang of [
			undefined,
			'',
			'x y',
			'en_US',
			'a'.repeat( 35 ),
		] ) {
			expect( format( 1234, lang ) ).toBe( expected );
		}
	} );

	it( 'make one formatter for one language', () => {
		format( 1, 'en' );
		const make = vi.spyOn( Intl, 'NumberFormat' );
		for ( let index = 0; index < 50; index++ ) {
			format( index, 'sv' );
		}
		expect( make ).toHaveBeenCalledOnce();
	} );

	it( 'are written plainly when Intl is missing or replaced', () => {
		for ( const [ index, NumberFormat ] of [
			undefined,
			fail,
			class {
				format = fail;
			},
			class {
				format() {
					return 5;
				}
			},
		].entries() ) {
			vi.stubGlobal( 'Intl', NumberFormat && { NumberFormat } );
			expect( format( 1234, `en-x-${ index }` ) ).toBe( '1234' );
		}
	} );
} );

describe( 'a label function', () => {
	it( 'gets the values as frozen texts', () => {
		const label = vi.fn(
			( { current, total } ) => `${ total }/${ current }`
		);
		expect( count( label ) ).toBe( '12/3' );
		const values = label.mock.calls[ 0 ]![ 0 ];
		expect( { ...values } ).toEqual( { current: '3', total: '12' } );
		expect( Object.isFrozen( values ) ).toBe( true );
		// Its answer is no template.
		expect( count( () => '{total}' ) ).toBe( '{total}' );
	} );

	it( 'gives the default when it has no text for a control', () => {
		for ( const label of [
			fail,
			class {},
			async () => 'A',
			( values: Record< string, string > ) => ( values.current = 'Bad' ),
			...[
				undefined,
				null,
				5,
				'',
				' ',
				'\u200b',
				Object( 'A' ),
				'a'.repeat( 5301 ),
				'a'.repeat( 1e7 ),
			].map( ( answer ) => () => answer ),
		] ) {
			expect( count( label ) ).toBe( '3 of 12' );
		}
		expect( count( () => 'a'.repeat( 5300 ) ) ).toHaveLength( 5300 );
	} );
} );

describe( 'readLanguage', () => {
	it( 'takes the option, the closest attribute, then the root', () => {
		const opener = page(
			'<div lang="ar"><p lang="fr-CA"><a id="opener"></a></p></div>'
		);
		root.lang = 'de';
		expect( readLanguage( 'bn', opener ) ).toBe( 'bn' );
		expect( readLanguage( '', opener ) ).toBe( 'fr-CA' );
		opener.lang = 'sv';
		expect( readLanguage( '', opener ) ).toBe( 'sv' );
		for ( const none of [
			undefined,
			null,
			document.createElement( 'a' ),
		] ) {
			expect( readLanguage( '', none ) ).toBe( 'de' );
		}
		root.removeAttribute( 'lang' );
		expect( readLanguage( '' ) ).toBe( '' );
	} );

	it( 'takes an attribute above an opener outside the document', () => {
		const parent = document.createElement( 'div' );
		parent.lang = 'fr';
		root.lang = 'de';
		expect(
			readLanguage(
				'',
				parent.appendChild( document.createElement( 'a' ) )
			)
		).toBe( 'fr' );
	} );

	it( 'counts a text that is no language tag as empty', () => {
		const opener = page( '<p lang="fr"><a id="opener"></a></p>' );
		root.lang = 'de';
		for ( const bad of [
			'',
			' sv ',
			'x y',
			'en_US',
			'en-',
			'"><b>',
			'\u0441\u0432',
			'a'.repeat( 9 ),
			'en-abcdefgh-abcdefgh-abcdefgh-abcdefg',
		] ) {
			expect( readLanguage( bad, opener ) ).toBe( 'fr' );
			opener.lang = bad;
			// The closest attribute counts, not the closest good one.
			expect( readLanguage( '', opener ) ).toBe( '' );
			opener.removeAttribute( 'lang' );
		}
		const longest = 'en-abcdefgh-abcdefgh-abcdefgh-abcde';
		expect( longest ).toHaveLength( 35 );
		expect( readLanguage( longest ) ).toBe( longest );
		expect( readLanguage( `${ longest }f` ) ).toBe( 'de' );
		for ( const good of [ 'ar-u-nu-latn', 'es-419', 'zh-Hant-TW' ] ) {
			expect( readLanguage( good ) ).toBe( good );
		}
	} );

	it( 'goes on above a shadow tree', () => {
		const host = page( '<p lang="fr"><b id="opener"></b></p>' );
		root.lang = 'de';
		for ( const mode of [ 'open', 'closed' ] as const ) {
			const outer = host.appendChild( document.createElement( 'div' ) );
			const inner = outer
				.attachShadow( { mode } )
				.appendChild( document.createElement( 'div' ) );
			const opener = inner
				.attachShadow( { mode } )
				.appendChild( document.createElement( 'a' ) );
			expect( readLanguage( '', opener ) ).toBe( 'fr' );
			inner.lang = 'sv';
			expect( readLanguage( '', opener ) ).toBe( 'sv' );
		}
	} );

	it( 'ends on a page whose names hide those of the browser', () => {
		const opener = page( '<form name="host"><a id="opener"></a></form>' );
		root.lang = 'de';
		expect( readLanguage( '', opener ) ).toBe( 'de' );
		// The top of a tree that is no shadow tree, and it has a host.
		const link = document.createElement( 'a' );
		link.href = 'https://example.com/';
		expect( readLanguage( '', link ) ).toBe( 'de' );

		const inner = page(
			'<form lang="fr"><input name="getAttribute"><a id="opener"></a></form>'
		);
		expect( () => readLanguage( '', inner ) ).not.toThrow();
	} );
} );

describe( 'readDirection', () => {
	it( 'takes the option before the page', () => {
		const opener = page( '<p dir="rtl"><a id="opener"></a></p>' );
		expect( readDirection( 'ltr', opener ) ).toBe( 'ltr' );
		expect( readDirection( 'rtl' ) ).toBe( 'rtl' );
	} );

	it( 'takes the computed one of the opener, or of the root', () => {
		const opener = page( '<p dir="rtl"><a id="opener"></a></p>' );
		expect( readDirection( 'auto', opener ) ).toBe( 'rtl' );
		opener.style.direction = 'ltr';
		root.dir = 'rtl';
		expect( readDirection( 'auto', opener ) ).toBe( 'ltr' );
		opener.remove();
		for ( const none of [ undefined, null, opener ] ) {
			root.dir = 'rtl';
			expect( readDirection( 'auto', none ) ).toBe( 'rtl' );
			root.dir = 'ltr';
			expect( readDirection( 'auto', none ) ).toBe( 'ltr' );
		}
	} );

	it( 'is left to right when there is no style to ask', () => {
		for ( const style of [ fail, () => null, () => ( {} ) ] ) {
			vi.stubGlobal( 'getComputedStyle', style );
			expect( readDirection( 'auto' ) ).toBe( 'ltr' );
		}
	} );
} );

it( 'needs no root element', () => {
	for ( const element of [
		null,
		document.createElementNS( 'http://www.w3.org/2000/svg', 'svg' ),
	] ) {
		vi.spyOn( document, 'documentElement', 'get' ).mockReturnValue(
			element as unknown as HTMLElement
		);
		expect( readLanguage( '' ) ).toBe( '' );
		expect( readDirection( 'auto' ) ).toBe( 'ltr' );
	}
} );

it( 'holds defaults that can name a control', () => {
	// Holds for every key that later features add.
	const labels: Record< string, string > = DEFAULT_LABELS;
	expect( { ...readLabels( labels ) } ).toEqual( labels );
	for ( const text of Object.values( labels ) ) {
		expect( text.replace( /\{[a-z]+\}/gi, '' ) ).not.toMatch( /[{}]/ );
	}
} );

it( 'has the three options', () => {
	const labels = { ...DEFAULT_LABELS };
	const warn = vi.spyOn( console, 'warn' ).mockReturnValue();
	const texts = ( input: unknown ) => {
		const options = readOptions( input, [] );
		const { lang, dir } = options;
		return { labels: { ...options.labels }, lang, dir };
	};
	expect( texts( {} ) ).toEqual( { labels, lang: '', dir: 'auto' } );
	expect( texts( { labels: { x: 'A' }, lang: 'ar', dir: 'rtl' } ) ).toEqual( {
		labels,
		lang: 'ar',
		dir: 'rtl',
	} );
	expect( warn ).not.toHaveBeenCalled();
	expect(
		texts( { labels: 'A', lang: 'a'.repeat( 36 ), dir: 'RTL' } )
	).toEqual( texts( {} ) );
	expect( warn ).toHaveBeenCalledOnce();
	expect( warn.mock.calls[ 0 ]!.join( ' ' ) ).toMatch(
		/: "labels", "lang", "dir"$/
	);
} );

/**
 * Read by the type check, which fails when an expected error is missing. The
 * function never runs.
 */
export function types( labels: Partial< ZenLightboxLabels > ) {
	const { close } = readLabels( labels, DEFAULTS );
	formatLabel( close, { current: 1, text: 'A' }, 'en' );
	// @ts-expect-error A text or a number.
	formatLabel( close, { current: null } );
	// @ts-expect-error No such default.
	readLabels( labels, DEFAULTS ).open; // eslint-disable-line @typescript-eslint/no-unused-expressions
	// @ts-expect-error A text or a function.
	formatLabel( 5 );
	// @ts-expect-error One of three.
	readDirection( 'RTL' );
}
