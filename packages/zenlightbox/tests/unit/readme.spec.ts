// @vitest-environment node
/**
 * The reference tables of the readme against the source, which owns the names
 * and the defaults. The other cells are written by hand.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import postcss from 'postcss';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { EVENT_NAMES } from '../../src/core/events.js';
import { DEFAULT_LABELS } from '../../src/core/labels.js';
import { CORE_OPTIONS } from '../../src/core/options.js';
import { allModules } from '../../src/modules/index.js';

const SOURCE = new URL( '../../src/', import.meta.url );
const readme = readFileSync(
	new URL( '../../README.md', import.meta.url ),
	'utf8'
);

/** The rows between the two markers of `name`, without the head of the table. */
function readTable( markdown: string, name: string ) {
	const start = `<!-- reference:${ name } -->`;
	const end = `<!-- /reference:${ name } -->`;
	const [ , inside, ...rest ] = markdown.split( start );
	if ( inside === undefined || rest.length || ! inside.includes( end ) ) {
		throw new Error( `The readme needs one table "${ name }".` );
	}
	return inside
		.slice( 0, inside.indexOf( end ) )
		.split( '\n' )
		.filter( ( line ) => line.startsWith( '|' ) )
		.slice( 2 )
		.map( ( line ) =>
			line
				// A bar inside a cell has a backslash before it.
				.split( /(?<!\\)\|/ )
				.slice( 1, -1 )
				.map( ( cell ) => cell.trim().replaceAll( '\\|', '|' ) )
		);
}

const unquote = ( cell = '' ) => /^`(.+)`$/.exec( cell )?.[ 1 ] ?? cell;
const namesOf = ( rows: readonly string[][] ) =>
	rows.map( ( [ name ] ) => unquote( name ) );

/** What only one side has. A name that is documented twice is extra. */
function compareNames(
	documented: readonly string[],
	actual: readonly string[]
) {
	return {
		missing: actual.filter( ( name ) => ! documented.includes( name ) ),
		extra: documented.filter(
			( name, index ) =>
				! actual.includes( name ) ||
				documented.indexOf( name ) !== index
		),
	};
}
const NONE = { missing: [], extra: [] };

/** One column of the rows whose name is in `wanted`, by name. */
const pickColumn = (
	rows: readonly string[][],
	column: number,
	wanted: object
) =>
	Object.fromEntries(
		rows
			.map( ( row ) => [ unquote( row[ 0 ] ), row[ column ] ] as const )
			.filter( ( [ name ] ) => Object.hasOwn( wanted, name ) )
	);

describe( 'the helpers', () => {
	const table = [
		'| `outside` | |',
		'<!-- reference:a -->',
		'',
		'| Name | Type |',
		'| :--- | :--- |',
		'| `one` | `1 \\| 2` |',
		'| `two` | |',
		'<!-- /reference:a -->',
	].join( '\n' );

	it( 'read the rows between two markers', () => {
		expect( readTable( table, 'a' ) ).toEqual( [
			[ '`one`', '`1 | 2`' ],
			[ '`two`', '' ],
		] );
		expect( namesOf( readTable( table, 'a' ) ) ).toEqual( [
			'one',
			'two',
		] );
	} );

	it( 'refuse a table that is not there, has no end or comes twice', () => {
		for ( const markdown of [
			'',
			table.replace( '<!-- /reference:a -->', '' ),
			table + table,
		] ) {
			expect( () => readTable( markdown, 'a' ) ).toThrow( '"a"' );
		}
	} );

	it( 'tell names that are missing, extra or there twice', () => {
		expect( compareNames( [ 'a', 'b' ], [ 'b', 'a' ] ) ).toEqual( NONE );
		expect( compareNames( [ 'a', 'a', 'c' ], [ 'a', 'b' ] ) ).toEqual( {
			missing: [ 'b' ],
			extra: [ 'a', 'c' ],
		} );
	} );
} );

describe( 'the options', () => {
	type Spec = {
		type: string;
		default?: unknown;
		min?: number;
		max?: number;
		values?: readonly string[];
	};
	const specs: [ string, Spec ][] = [
		CORE_OPTIONS,
		...allModules.map( ( { options } ) => options ),
	].flatMap( ( table ) => Object.entries( table ) );
	const rows = readTable( readme, 'options' );

	it( 'are those of the core and of every module', () => {
		expect(
			compareNames(
				namesOf( rows ),
				specs.map( ( [ name ] ) => name )
			)
		).toEqual( NONE );
	} );

	it( 'have the defaults of the source', () => {
		const defaults = Object.fromEntries(
			specs
				.filter( ( [ , { type } ] ) =>
					[ 'boolean', 'number', 'string', 'enum' ].includes( type )
				)
				.map( ( [ name, { default: value } ] ) => [
					name,
					`\`${
						typeof value === 'string' ? `'${ value }'` : value
					}\``,
				] )
		);
		expect( pickColumn( rows, 2, defaults ) ).toEqual( defaults );
	} );

	it( 'have the range or the fixed values of the source', () => {
		const ranges = Object.fromEntries(
			specs
				.filter( ( [ , { type } ] ) => type === 'number' )
				.map( ( [ name, { min, max } ] ) => [
					name,
					`${ min } to ${ max }`,
				] )
		);
		expect( pickColumn( rows, 3, ranges ) ).toEqual( ranges );
		const values = Object.fromEntries(
			specs.flatMap( ( [ name, spec ] ) =>
				spec.values
					? [
							[
								name,
								`\`${ spec.values
									.map( ( value ) => `'${ value }'` )
									.join( ' | ' ) }\``,
							],
					  ]
					: []
			)
		);
		expect( pickColumn( rows, 1, values ) ).toEqual( values );
	} );
} );

it( 'the methods and properties are those of the type ZenLightboxInstance', () => {
	const file = fileURLToPath( new URL( 'index.ts', SOURCE ) );
	const program = ts.createProgram( [ file ], {
		module: ts.ModuleKind.NodeNext,
		moduleResolution: ts.ModuleResolutionKind.NodeNext,
		// Names need no types of the browser, and those are slow to read.
		noLib: true,
		types: [],
	} );
	const checker = program.getTypeChecker();
	const entry = checker.getSymbolAtLocation(
		program.getSourceFile( file )!
	)!;
	const instance = checker
		.getExportsOfModule( entry )
		.find( ( { name } ) => name === 'ZenLightboxInstance' )!;
	const members = checker
		.getDeclaredTypeOfSymbol( checker.getAliasedSymbol( instance ) )
		.getProperties()
		.map( ( { name } ) => name );
	expect( members ).toContain( 'open' );
	expect(
		compareNames( namesOf( readTable( readme, 'methods' ) ), members )
	).toEqual( NONE );
}, 30_000 );

it( 'the events are those that are sent', () => {
	expect(
		compareNames( namesOf( readTable( readme, 'events' ) ), EVENT_NAMES )
	).toEqual( NONE );
} );

describe( 'the labels', () => {
	const rows = readTable( readme, 'labels' );

	it( 'are those of the library', () => {
		expect(
			compareNames( namesOf( rows ), Object.keys( DEFAULT_LABELS ) )
		).toEqual( NONE );
	} );

	it( 'have the English texts and their placeholders', () => {
		const texts: Record< string, string > = {};
		const placeholders: Record< string, string > = {};
		for ( const [ name, text ] of Object.entries( DEFAULT_LABELS ) ) {
			texts[ name ] = `\`${ text }\``;
			placeholders[ name ] = ( text.match( /\{[a-z]+\}/gi ) ?? [] )
				.map( ( found ) => `\`${ found }\`` )
				.join( ', ' );
		}
		expect( pickColumn( rows, 1, texts ) ).toEqual( texts );
		expect( pickColumn( rows, 2, texts ) ).toEqual( placeholders );
	} );
} );

describe( 'the custom properties', () => {
	const NAME = /--zenlightbox-[\w-]*\w/g;
	const list = ( ending: string ) =>
		readdirSync( SOURCE, { encoding: 'utf8', recursive: true } )
			.filter( ( name ) => name.endsWith( ending ) )
			.map( ( name ) => readFileSync( new URL( name, SOURCE ), 'utf8' ) );

	/** Every name in a stylesheet, and the value of those that have one. */
	const used = new Set< string >();
	const declared: Record< string, string > = {};
	for ( const css of list( '.css' ) ) {
		const root = postcss.parse( css );
		root.walkComments( ( comment ) => void comment.remove() );
		for ( const [ name ] of root.toString().matchAll( NAME ) ) {
			used.add( name );
		}
		root.walkDecls( /^--zenlightbox-/, ( { prop, value } ) => {
			declared[ prop ] ??= value;
		} );
	}

	/** The names in the texts of the script, and none in a comment. */
	const byScript = new Set< string >();
	for ( const code of list( '.ts' ) ) {
		const visit = ( node: ts.Node ) => {
			if (
				ts.isStringLiteralLike( node ) ||
				ts.isTemplateLiteralToken( node )
			) {
				for ( const [ name ] of node.text.matchAll( NAME ) ) {
					byScript.add( name );
				}
			}
			ts.forEachChild( node, visit );
		};
		visit( ts.createSourceFile( 'a.ts', code, ts.ScriptTarget.ES2022 ) );
	}

	const themes = Object.fromEntries(
		Object.entries( declared )
			.filter( ( [ name ] ) => ! byScript.has( name ) )
			.map( ( [ name, value ] ) => [ name, `\`${ value }\`` ] )
	);

	it( 'for a theme are those with a value in a stylesheet', () => {
		const rows = readTable( readme, 'properties' );
		expect(
			compareNames( namesOf( rows ), Object.keys( themes ) )
		).toEqual( NONE );
		expect( pickColumn( rows, 1, themes ) ).toEqual( themes );
	} );

	it( 'of the script are those that its code names', () => {
		expect(
			compareNames( namesOf( readTable( readme, 'script-properties' ) ), [
				...byScript,
			] )
		).toEqual( NONE );
	} );

	it( 'each have a value or are set by the script', () => {
		expect(
			[ ...used ].filter(
				( name ) => ! declared[ name ] && ! byScript.has( name )
			)
		).toEqual( [] );
	} );
} );

describe( 'the examples of demo/calls.html', () => {
	const FILES = { 'calls.html': 'calls.html', 'calls.js': 'assets/calls.js' };
	const trim = ( text: string ) =>
		text
			.split( '\n' )
			.map( ( line ) => line.trim() )
			.join( '\n' )
			.trim();

	/** The text of each region, by `FILE#NAME` and without its indentation. */
	const regions = Object.fromEntries(
		Object.entries( FILES ).flatMap( ( [ file, path ] ) =>
			[
				...readFileSync(
					new URL( `../../demo/${ path }`, import.meta.url ),
					'utf8'
				).matchAll( /^.*#region (\w+).*\n([^]*?)^.*#endregion.*$/gm ),
			].map( ( [ , name, text ] ) => [
				`${ file }#${ name }`,
				trim( text! ),
			] )
		)
	);
	const examples = [
		...readme.matchAll( /<!-- demo:(\S+) -->\s*```\w+\n([^]*?)```/g ),
	].map( ( [ , name, text ] ) => [ name!, trim( text! ) ] as const );

	it( 'are in the readme, each one once', () => {
		expect( Object.keys( regions ) ).not.toEqual( [] );
		expect(
			compareNames(
				examples.map( ( [ name ] ) => name ),
				Object.keys( regions )
			)
		).toEqual( NONE );
		// A marker without a block after it.
		expect( readme.match( /<!-- demo:/g ) ).toHaveLength( examples.length );
	} );

	it( 'have the text of the page', () => {
		expect( Object.fromEntries( examples ) ).toEqual( regions );
	} );
} );
