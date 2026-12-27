/**
 * Internal dependencies
 */
import metadata from '../block.json';

// On a page, FrontendAssets::enqueue_image_lightbox() loads the lightbox.
describe( 'scripts of the Image Slider', () => {
	it.each( [
		[ 'editorScript', 'file:./index.js' ],
		[ 'viewScript', 'file:./view.js' ],
	] )( 'has no lightbox in %s', ( name, file ) => {
		expect( metadata[ name ] ).toEqual( [
			file,
			'gslider-blocks-swiper-script',
		] );
	} );
} );
