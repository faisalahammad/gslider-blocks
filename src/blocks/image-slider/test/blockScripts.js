/**
 * Internal dependencies
 */
import metadata from '../block.json';

const LIGHTBOX = 'gslider-blocks-fslightbox-script';

// On a page, FrontendAssets::enqueue_image_lightbox() loads the lightbox.
describe( 'scripts of the Image Slider', () => {
	it( 'loads the lightbox in the editor', () => {
		expect( metadata.editorScript ).toContain( LIGHTBOX );
	} );

	it( 'does not load the lightbox with every slider on a page', () => {
		expect( metadata.viewScript ).toEqual( [
			'file:./view.js',
			'gslider-blocks-swiper-script',
		] );
	} );
} );
