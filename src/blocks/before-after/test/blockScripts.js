/**
 * External dependencies
 */
import { readFileSync } from 'fs';
import path from 'path';

/**
 * Internal dependencies
 */
import metadata from '../block.json';

// On a page, CarouselAssets.php loads Swiper for the carousel of cases.
describe( 'scripts and styles of the block', () => {
	it( 'has Swiper in the editor only', () => {
		expect( metadata ).toMatchObject( {
			editorScript: [ 'file:./index.js', 'gslider-blocks-swiper-script' ],
			editorStyle: [ 'file:./index.css', 'gslider-blocks-swiper-style' ],
			viewScript: 'file:./view.js',
			style: 'file:./style-index.css',
		} );
	} );

	it( 'starts carousels in a script of their own', () => {
		const imports = ( file ) =>
			readFileSync( path.join( __dirname, '..', file ), 'utf8' ).includes(
				"from '@Carousel/view'"
			);
		expect( imports( 'carousel.ts' ) ).toBe( true );
		expect( imports( 'view.ts' ) ).toBe( false );
	} );
} );
