/**
 * Keeps blocks apart, so that changing one block cannot break another.
 *
 * 1. A block never uses another block's files, in JS, SCSS or PHP.
 * 2. Shared code never uses a block's files, and never names a block.
 * 3. `src/components/` uses neither blocks nor the shared slider code.
 * 4. The ZenLightbox package and the plugin source stay apart: neither
 *    imports the other, and the library names nothing of the plugin.
 * 5. Only `src/carousel/lightbox.ts` reads the global `ZenLightbox`.
 *
 * KNOWN_DEBT lists the places that break a rule today. Fix one, remove it
 * from the list. Never add to the list: move the code to a shared folder.
 */
const fs = require( 'fs' );
const path = require( 'path' );

const ROOT = path.resolve( __dirname, '../..' );

const KNOWN_DEBT = {
	'another block': [],
	'a block name': [],
};

/**
 * Matches the name of any block, as its folder is called, in a class name,
 * a selector, an attribute or a constant. `base` is an everyday word, so it
 * counts only as `gslider-base`.
 */
const BLOCK_NAME = new RegExp(
	[
		...fs
			.readdirSync( path.join( ROOT, 'src/blocks' ) )
			.filter( ( name ) => name !== 'test' )
			.map( ( name ) =>
				name === 'base'
					? 'gslider[-_]base'
					: name.replace( /-/g, '[-_]?' )
			),
		'postLayoutMode',
	].join( '|' ),
	'i'
);

/**
 * Lists the source files under a folder, tests left out.
 *
 * @param {string}   folder            Folder, relative to the plugin root.
 * @param {Object}   [only]            Which files to list.
 * @param {RegExp}   [only.extensions] Matches the names of the files to list.
 * @param {string[]} [only.skip]       Names of the folders to leave out.
 * @return {string[]} File paths, relative to the plugin root.
 */
const filesIn = (
	folder,
	{ extensions = /\.(js|tsx?|scss|php)$/, skip = [ 'test' ] } = {}
) =>
	fs
		.readdirSync( path.join( ROOT, folder ), { withFileTypes: true } )
		.flatMap( ( entry ) => {
			const file = `${ folder }/${ entry.name }`;
			if ( entry.isDirectory() ) {
				return skip.includes( entry.name )
					? []
					: filesIn( file, { extensions, skip } );
			}
			return extensions.test( entry.name ) ? [ file ] : [];
		} )
		.sort();

const read = ( file ) => fs.readFileSync( path.join( ROOT, file ), 'utf8' );

/**
 * Lines of code, with comment lines left out.
 *
 * @param {string} file File path.
 * @return {string[]} Code lines.
 */
const codeLines = ( file ) =>
	read( file )
		.split( '\n' )
		.filter( ( line ) => ! /^\s*(\*|\/\/|\/\*)/.test( line ) );

/**
 * The folders under `src/` that a JS, TS or SCSS file takes code from.
 *
 * @param {string} file File path under `src/`.
 * @return {string[]} Paths such as `blocks/base` or `carousel`.
 */
const sourcesOf = ( file ) => {
	const found = [];
	const pattern =
		/(?:\bfrom|\bimport|\brequire|@use|@import|@forward)\s*\(?\s*['"]([^'"]+)['"]/g;
	const code = codeLines( file ).join( '\n' );
	for ( const [ , target ] of code.matchAll( pattern ) ) {
		const alias = target.match( /^@(Blocks|Carousel|Components)\/(.*)/ );
		let resolved = null;
		if ( alias ) {
			resolved = `${ alias[ 1 ].toLowerCase() }/${ alias[ 2 ] }`;
		} else if ( target.startsWith( '.' ) ) {
			resolved = path.posix
				.normalize( `${ path.posix.dirname( file ) }/${ target }` )
				.replace( /^src\//, '' );
		}
		if ( resolved ) {
			const parts = resolved.split( '/' );
			found.push(
				parts[ 0 ] === 'blocks'
					? parts.slice( 0, 2 ).join( '/' )
					: parts[ 0 ]
			);
		}
	}
	return found;
};

/**
 * The blocks whose PHP classes a PHP file names, also through a grouped
 * `use` or an alias of the whole `Blocks` namespace.
 *
 * @param {string} file File path.
 * @return {string[]} Block namespaces, such as `PostCarousel`.
 */
const phpBlocksOf = ( file ) => {
	const code = codeLines( file ).join( '\n' );
	const found = [];
	for ( const [ , name ] of code.matchAll(
		/GSlider\\+Blocks\\+([A-Za-z]+)/g
	) ) {
		found.push( name );
	}
	for ( const [ , group ] of code.matchAll(
		/GSlider\\+Blocks\\+\{([^}]*)\}/g
	) ) {
		group
			.split( ',' )
			.forEach( ( item ) =>
				found.push( item.trim().split( '\\' )[ 0 ] )
			);
	}
	if ( /use\s+\\?GSlider\\+Blocks\s*(?:as\s+\w+\s*)?;/.test( code ) ) {
		found.push( 'the whole Blocks namespace' );
	}
	return [ ...new Set( found ) ];
};

const without = ( files, debt ) =>
	files.filter( ( file ) => ! KNOWN_DEBT[ debt ].includes( file ) );

const PACKAGE = 'packages/zenlightbox';

/** A comment or a string. `/// <reference` is kept: it is an import. */
const COMMENT_OR_STRING =
	/\/\*[\s\S]*?\*\/|(?<!\/)\/\/(?!\/\s*<reference).*|'(?:\\[\s\S]|[^'\\\n])*'|"(?:\\[\s\S]|[^"\\\n])*"|`(?:\\[\s\S]|[^`\\])*`/g;

/**
 * The raw import targets and all quoted strings of a JS, TS or CSS file.
 * Every string is taken out first, so that an import in a comment or in a
 * text does not count.
 *
 * @param {string} file File path.
 * @param {string} text Content of the file.
 * @return {{imports: string[], strings: string[]}} Targets and strings.
 */
const targetsOf = ( file, text = read( file ) ) => {
	const strings = [];
	const code = (
		file.endsWith( '.css' )
			? text.replace( /\burl\(\s*([^\s'")]+)\s*\)/g, 'url("$1")' )
			: text
	).replace( COMMENT_OR_STRING, ( token ) =>
		token.startsWith( '/' )
			? ' '
			: `"${ strings.push( token.slice( 1, -1 ) ) - 1 }"`
	);
	const pattern =
		/(?:\bfrom|\b(?:import|require)\s*\(?|@import\s+url\(|<reference\s+(?:path|types)=)\s*"(\d+)"/g;
	return {
		imports: [ ...code.matchAll( pattern ) ].map(
			( [ , index ] ) => strings[ index ]
		),
		strings,
	};
};

/**
 * Tells whether code reads `ZenLightbox` as a property: after a dot, in
 * brackets or in a destructuring. Comments go out first, and so does the text
 * of every string that is not the name itself; code in a template stays.
 *
 * @param {string} text JS or TS code.
 * @return {boolean} True when the code reads the property.
 */
const usesLightboxGlobal = ( text ) => {
	const code = text.replace( COMMENT_OR_STRING, ( token ) => {
		if ( token.startsWith( '/' ) ) {
			return ' ';
		}
		if ( token.slice( 1, -1 ) === 'ZenLightbox' ) {
			return '"ZenLightbox"';
		}
		return token.startsWith( '`' )
			? `"" ${ ( token.match( /\$\{[^}]*\}/g ) || [] ).join( ' ' ) }`
			: '""';
	} );
	return [
		/\.\s*ZenLightbox\b/,
		// An array after a keyword is no access: `return [ 'ZenLightbox' ]`.
		/(?:[\w$)\]]|\?\.)(?<!\b(?:return|case|of|in))\s*\[\s*"ZenLightbox"\s*\]/,
		// A pattern is followed by `=`; an object, a type and an import are not.
		/\{(?:(?:[^{}]|\{[^{}]*\})*,)?\s*"?ZenLightbox"?(?=\s*[:,}=])(?:[^{}]|\{[^{}]*\})*\}(?:\s*:[^=;]+)?\s*=(?![=>])/,
	].some( ( pattern ) => pattern.test( code ) );
};

const isRelative = ( target ) => /^\.\.?(\/|$)/.test( target );

/**
 * Tells whether a relative target lies outside a folder of the package.
 *
 * @param {string} file     The file that holds the target.
 * @param {string} target   Relative path.
 * @param {string} [folder] The folder to stay in.
 * @return {boolean} True when the target is outside.
 */
const leavesPackage = ( file, target, folder = PACKAGE ) =>
	! `${ path.posix.join( path.posix.dirname( file ), target ) }/`.startsWith(
		`${ folder }/`
	);

describe( 'code boundaries', () => {
	const blockFiles = filesIn( 'src/blocks' );
	const blockPhp = filesIn( 'includes/Blocks' );
	const sharedJs = [
		...filesIn( 'src/carousel' ),
		...filesIn( 'src/utils' ),
		...filesIn( 'src/constants' ),
		...filesIn( 'src/store' ),
	];
	const sharedPhp = [
		...filesIn( 'includes/Carousel' ),
		...filesIn( 'includes/Query' ),
	];

	const usesAnotherBlock = [
		...blockFiles.filter( ( file ) => {
			const own = file.split( '/' ).slice( 1, 3 ).join( '/' );
			return sourcesOf( file ).some(
				( source ) => source.startsWith( 'blocks/' ) && source !== own
			);
		} ),
		...blockPhp.filter( ( file ) =>
			phpBlocksOf( file ).some(
				( block ) => block !== file.split( '/' )[ 2 ]
			)
		),
	];

	const namesABlock = [
		...filesIn( 'src/carousel' ),
		...filesIn( 'includes/Carousel' ),
	].filter( ( file ) =>
		codeLines( file ).some( ( line ) => BLOCK_NAME.test( line ) )
	);

	it( 'a block never uses another block', () => {
		expect( without( usesAnotherBlock, 'another block' ) ).toEqual( [] );
	} );

	it( 'shared code never uses a block', () => {
		expect(
			sharedJs.filter( ( file ) =>
				sourcesOf( file ).some( ( source ) =>
					source.startsWith( 'blocks/' )
				)
			)
		).toEqual( [] );
		expect(
			sharedPhp.filter( ( file ) => phpBlocksOf( file ).length > 0 )
		).toEqual( [] );
	} );

	it( 'shared slider code never names a block', () => {
		expect( without( namesABlock, 'a block name' ) ).toEqual( [] );
	} );

	it( 'components use neither blocks nor the shared slider code', () => {
		expect(
			filesIn( 'src/components' ).filter( ( file ) =>
				sourcesOf( file ).some(
					( source ) =>
						source.startsWith( 'blocks/' ) || source === 'carousel'
				)
			)
		).toEqual( [] );
	} );

	it( 'the pattern finds the lightbox global in each form', () => {
		[
			'window.ZenLightbox;',
			'const library = view?.ZenLightbox;',
			'window\n\t.ZenLightbox.createLightbox();',
			"window[ 'ZenLightbox' ];",
			'view?.[ "ZenLightbox" ];',
			'const { ZenLightbox } = window;',
			'const { ZenLightbox: library } = window;',
			'const { ZenLightbox = null } = window;',
			'const {\n\tSwiper,\n\tZenLightbox,\n} = window;',
			"const url = 'https://a.b'; window.ZenLightbox;",
			"window [ 'ZenLightbox' ];",
			"window\n[ 'ZenLightbox' ];",
			"window /* the page */ [ 'ZenLightbox' ];",
			"const { 'ZenLightbox': library } = window;",
			'const { ZenLightbox = {}, Swiper } = window;',
			'const { ZenLightbox }: Window = window;',
			'/* library */ window.ZenLightbox;',
			'const text = `${ window.ZenLightbox }`;',
		].forEach( ( code ) =>
			expect( [ code, usesLightboxGlobal( code ) ] ).toEqual( [
				code,
				true,
			] )
		);
		[
			'// window.ZenLightbox',
			'/* const { ZenLightbox } = window; */',
			"/**\n * window[ 'ZenLightbox' ]\n */",
			'open(); // Not through window.ZenLightbox.',
			"import a from './ZenLightbox';",
			"import a from '../vendor/ZenLightbox/index';",
			"const names = [ 'ZenLightbox' ];",
			'window.ZenLightboxOptions;',
			'const library = getLightboxLibrary( window );',
			'/*\nwindow.ZenLightbox\n*/',
			"import library from './vendor.ZenLightbox';",
			"const message = 'window.ZenLightbox';",
			'const message = `window.ZenLightbox`;',
			"return [ 'ZenLightbox' ];",
			'const options = { ZenLightbox: createLibrary };',
			'type Page = { ZenLightbox: Library };',
			"import { ZenLightbox, open } from './vendor';",
		].forEach( ( code ) =>
			expect( [ code, usesLightboxGlobal( code ) ] ).toEqual( [
				code,
				false,
			] )
		);
	} );

	it( 'only the shared lightbox code reads the lightbox global', () => {
		expect(
			filesIn( 'src', {
				extensions: /\.([cm]?[jt]s|[jt]sx)$/,
			} ).filter( ( file ) => usesLightboxGlobal( read( file ) ) )
		).toEqual( [ 'src/carousel/lightbox.ts' ] );
	} );

	it( 'the list of known debt holds only what is still broken', () => {
		expect(
			KNOWN_DEBT[ 'another block' ].filter(
				( file ) => ! usesAnotherBlock.includes( file )
			)
		).toEqual( [] );
		expect(
			KNOWN_DEBT[ 'a block name' ].filter(
				( file ) => ! namesABlock.includes( file )
			)
		).toEqual( [] );
	} );
} );

describe( 'boundary of the ZenLightbox package', () => {
	const packageFiles = filesIn( PACKAGE, {
		extensions: /\.(ts|mjs|js|css)$/,
		// Dependencies, the build and the output of test runs.
		skip: read( `${ PACKAGE }/.gitignore` )
			.split( '\n' )
			.filter( Boolean )
			.map( ( line ) => path.posix.basename( line ) ),
	} );
	const libraryFiles = packageFiles.filter( ( file ) =>
		file.startsWith( `${ PACKAGE }/src/` )
	);

	it( 'the helpers find every import and where it leads', () => {
		const imports = ( text, file = 'a.ts' ) =>
			targetsOf( file, text ).imports;
		[
			"import 'x';",
			'import "x";',
			"import a, { b } from 'x';",
			"import {\n\ta,\n\tb,\n} from 'x';",
			"import type { A } from 'x';",
			"import a = require( 'x' );",
			"export * from 'x';",
			"export type { A } from 'x';",
			"const a = await import( /* why */ 'x' );",
			'const a = await import( `x` );',
			"type A = import( 'x' ).A;",
			"/* why */ import 'x';",
			'/// <reference types="x" />',
		].forEach( ( text ) =>
			expect( [ text, imports( text ) ] ).toEqual( [ text, [ 'x' ] ] )
		);
		[
			"@import 'x';",
			'@import "x" layer( a );',
			"@import url( 'x' );",
			'@import url("x");',
			'@import url(x);',
		].forEach( ( text ) =>
			expect( [ text, imports( text, 'a.css' ) ] ).toEqual( [
				text,
				[ 'x' ],
			] )
		);
		[
			"// import 'x';",
			"/**\n * import 'x';\n */",
			'const a = "import \'x\'";',
			'const a = `not from "${ b }"`;',
			"Array.from( 'x' );",
		].forEach( ( text ) =>
			expect( [ text, imports( text ) ] ).toEqual( [ text, [] ] )
		);

		const code = `${ PACKAGE }/src/core/a.ts`;
		const script = `${ PACKAGE }/scripts/build.mjs`;
		[
			[ code, './b', false ],
			[ code, '../../package.json', false ],
			[ code, '../../../../src/carousel/x', true ],
			[ code, '../../..', true ],
			[ code, '../../../mcp-server/x', true ],
			[ code, '../../../zenlightbox-other/x', true ],
			[ script, '..', false ],
			[ script, '../..', true ],
		].forEach( ( [ file, target, leaves ] ) =>
			expect( [ file, target, leavesPackage( file, target ) ] ).toEqual( [
				file,
				target,
				leaves,
			] )
		);
	} );

	it( 'the package uses nothing of the plugin', () => {
		const aliases = Object.keys(
			JSON.parse( read( 'jsconfig.json' ) ).compilerOptions.paths
		).map( ( alias ) => alias.replace( /\*$/, '' ) );
		const isOfPlugin = ( target ) =>
			[ '@wordpress/', ...aliases ].some( ( start ) =>
				target.startsWith( start )
			);
		// Scripts and config files read files by path, stylesheets by url().
		const readsPaths = ( file ) =>
			/^scripts\/|^[^/]+$|\.config\.\w+$|\.css$/.test(
				path.posix.relative( PACKAGE, file )
			);

		expect( libraryFiles ).not.toEqual( [] );
		expect(
			packageFiles.flatMap( ( file ) => {
				const { imports, strings } = targetsOf( file );
				const isLibrary = libraryFiles.includes( file );
				const wrong = [
					...imports.filter( ( target ) =>
						isRelative( target )
							? leavesPackage(
									file,
									target,
									isLibrary ? `${ PACKAGE }/src` : PACKAGE
							  )
							: isLibrary || isOfPlugin( target )
					),
					...( readsPaths( file ) ? strings : [] ).filter(
						( target ) =>
							isRelative( target ) &&
							leavesPackage( file, target )
					),
				];
				return [ ...new Set( wrong ) ].map(
					( target ) => `${ file }: ${ target }`
				);
			} )
		).toEqual( [] );
	} );

	it( 'the plugin source does not import the package', () => {
		const own = path.relative( ROOT, __filename );
		const source = [
			...filesIn( 'src', { extensions: /./, skip: [] } ),
			'webpack.config.js',
			'webpack.config.admin.js',
			'jsconfig.json',
			'tsconfig.json',
		].filter( ( file ) => file !== own );
		expect(
			source.filter(
				( file ) =>
					read( file ).includes( PACKAGE ) ||
					targetsOf( file ).imports.some( ( target ) =>
						/^zenlightbox(\/|$)/.test( target )
					)
			)
		).toEqual( [] );
		expect(
			filesIn( 'includes', { extensions: /\.php$/, skip: [] } ).filter(
				( file ) => read( file ).includes( PACKAGE )
			)
		).toEqual( [] );
	} );

	it( 'the library names nothing of the plugin', () => {
		const name = new RegExp(
			`${ BLOCK_NAME.source }|gslider|fslightbox`,
			'i'
		);
		expect(
			libraryFiles.flatMap( ( file ) =>
				read( file )
					.split( '\n' )
					.flatMap( ( line, index ) =>
						name.test( line )
							? [ `${ file }:${ index + 1 }: ${ line.trim() }` ]
							: []
					)
			)
		).toEqual( [] );
	} );
} );
