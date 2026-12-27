/*
 * The stylesheets that load only for the sliders that use them
 * (includes/Blocks/ImageSlider/SliderStyles.php). A rule that does not ask for
 * the class its file loads for would work on some pages only.
 *
 * @jest-environment node
 */

/**
 * External dependencies
 */
import { readdirSync, readFileSync } from 'fs';
import { join, resolve } from 'path';
import { compile } from 'sass';
// eslint-disable-next-line import/no-extraneous-dependencies
import parser from 'postcss-selector-parser';

const STYLES = resolve( __dirname, '../styles' );
const PHP = readFileSync(
	resolve(
		__dirname,
		'../../../../includes/Blocks/ImageSlider/SliderStyles.php'
	),
	'utf8'
);
const FEATURES = PHP.match( /const FEATURES = array\(([^)]*)\)/ )[ 1 ]
	.match( /'[^']+'/g )
	.map( ( name ) => name.slice( 1, -1 ) );

/**
 * The selectors of a file, each one once.
 *
 * @param {string} file Name of the file.
 * @return {Object[]} Parsed selectors.
 */
const selectorsOf = ( file ) => {
	const { css } = compile( join( STYLES, file ), {
		silenceDeprecations: [ 'if-function' ],
	} );
	const found = new Map();
	const rules = css
		.replace( /\/\*[\s\S]*?\*\//g, '' )
		// A brace in a quoted value begins no rule.
		.replace( /'[^'\n]*'|"[^"\n]*"/g, ( value ) =>
			value.replace( /[{};]/g, '_' )
		)
		// Not the steps of an animation, and no rule that is empty.
		.matchAll( /(?<=^|[{};])\s*([^@{};\s\d][^{};]*)\{(?!\s*\})/g );
	for ( const [ , list ] of rules ) {
		parser( ( root ) =>
			root.each( ( selector ) =>
				found.set( String( selector ).trim(), selector )
			)
		).processSync( list );
	}
	return [ ...found.values() ];
};

/**
 * Whether a selector matches only with one of the classes on the page.
 *
 * @param {Object}   node     Selector.
 * @param {Function} isWanted Whether a class is one of them.
 * @return {boolean} True when it asks for one.
 */
const asksFor = ( node, isWanted ) =>
	node.nodes.some( ( part ) => {
		if ( part.type === 'class' ) {
			return isWanted( part.value );
		}
		return (
			part.type === 'pseudo' &&
			[ ':is', ':where', ':has' ].includes( part.value ) &&
			part.nodes.every( ( branch ) => asksFor( branch, isWanted ) )
		);
	} );

const strangers = ( file, isWanted ) =>
	selectorsOf( file )
		.filter( ( selector ) => ! asksFor( selector, isWanted ) )
		.map( String );

it( 'asks for a class of the list in each rule of the features', () => {
	expect( FEATURES.length ).toBeGreaterThan( 5 );
	expect(
		strangers( 'features.scss', ( name ) =>
			FEATURES.some( ( start ) => name.startsWith( start ) )
		)
	).toEqual( [] );
} );

it( 'lists no class that the features do not need', () => {
	const names = selectorsOf( 'features.scss' ).map( String );
	expect(
		FEATURES.filter(
			( start ) => ! names.some( ( name ) => name.includes( start ) )
		)
	).toEqual( [] );
} );

it.each( readdirSync( STYLES ).filter( ( file ) => /^_preset-/.test( file ) ) )(
	'asks for the class of the preset in each rule of %s',
	( file ) => {
		// Empty without `@include styles;` at the end of the file.
		expect( selectorsOf( file ) ).not.toHaveLength( 0 );
		const wanted = `is-${ file.replace( /^_|\.scss$/g, '' ) }`;
		expect( strangers( file, ( name ) => name === wanted ) ).toEqual( [] );
	}
);
