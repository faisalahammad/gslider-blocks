/**
 * The bundled patterns: saved content from earlier versions, as it is on live
 * sites. Motion is reduced so that autoplay does not press along.
 */
const fs = require( 'fs' );
const path = require( 'path' );
const { test, expect, Slider } = require( '../slider' );

const patterns = fs
	.readdirSync( path.resolve( __dirname, '../../../patterns' ) )
	.filter( ( file ) => file.endsWith( '.php' ) )
	.map( ( file ) => path.basename( file, '.php' ) );

for ( const pattern of patterns ) {
	test( `${ pattern } works`, async ( { page } ) => {
		await page.emulateMedia( { reducedMotion: 'reduce' } );
		await page.goto( `/pattern-${ pattern }/` );
		const slider = await new Slider( page ).ready();
		const first = await slider.view();

		expect( first ).not.toContain( '' );
		if ( ( await slider.count() ) > first.length ) {
			const moved = ( await slider.next.isVisible() )
				? await slider.press( slider.next )
				: await slider.swipe();
			expect( moved ).not.toEqual( first );
			expect( moved ).not.toContain( '' );
		}
	} );
}
