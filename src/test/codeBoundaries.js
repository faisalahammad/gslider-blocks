/**
 * Keeps blocks apart, so that changing one block cannot break another.
 *
 * 1. A block never uses another block's files, in JS, SCSS or PHP.
 * 2. Shared code never uses a block's files, and never names a block.
 * 3. `src/components/` uses neither blocks nor the shared slider code.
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
 * @param {string} folder Folder, relative to the plugin root.
 * @return {string[]} File paths, relative to the plugin root.
 */
const filesIn = ( folder ) =>
	fs
		.readdirSync( path.join( ROOT, folder ), { withFileTypes: true } )
		.flatMap( ( entry ) => {
			const file = `${ folder }/${ entry.name }`;
			if ( entry.isDirectory() ) {
				return entry.name === 'test' ? [] : filesIn( file );
			}
			return /\.(js|scss|php)$/.test( entry.name ) ? [ file ] : [];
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
 * The folders under `src/` that a JS or SCSS file takes code from.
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
