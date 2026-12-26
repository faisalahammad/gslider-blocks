/**
 * The background control calls a setter for the image's URL, alt text and ID.
 * One that a block does not pass is an error when an image is chosen or removed.
 */
const fs = require( 'fs' );
const path = require( 'path' );

const SRC = path.resolve( __dirname, '..' );
const files = fs
	.readdirSync( SRC, { recursive: true } )
	.filter( ( file ) => /\.(js|tsx?)$/.test( file ) )
	.filter( ( file ) => ! file.startsWith( 'components' ) );

/** Every background control with an image: where it is, and its JSX. */
const controls = files.flatMap( ( file ) => {
	const code = fs.readFileSync( path.join( SRC, file ), 'utf8' );
	return [ ...code.matchAll( /<BackgroundControl\b[\s\S]*?\n\t*\/>/g ) ]
		.filter(
			( [ jsx ] ) => ! jsx.includes( 'isBackgroundImage={ false }' )
		)
		.map( ( { 0: jsx, index } ) => [
			`${ file }:${ code.slice( 0, index ).split( '\n' ).length }`,
			jsx,
		] );
} );

describe( 'background controls with an image', () => {
	it( 'are found', () => {
		expect( controls.length ).toBeGreaterThan( 9 );
	} );

	it.each( controls )( '%s passes every image setter', ( where, jsx ) => {
		const states = jsx.includes( 'isHover={ false }' )
			? [ 'Normal' ]
			: [ 'Normal', 'Hover' ];
		const missing = states
			.flatMap( ( state ) =>
				[ 'Url', 'Alt', 'ID' ].map(
					( name ) => `set${ state }BackgroundImage${ name }`
				)
			)
			.filter( ( name ) => ! jsx.includes( `${ name }=` ) );
		expect( missing ).toEqual( [] );
	} );
} );
