/**
 * Internal dependencies
 */
import attributes from '../attributes';
import metadata from '../block.json';
import save from '../save';
import {
	registerForTest,
	serializedBlock,
} from '../../../test/helpers/savedContent';

const wrapperWith = ( settings ) => {
	const element = document.createElement( 'div' );
	element.innerHTML = serializedBlock( metadata.name, {
		blockId: 'gslider-1',
		...settings,
	} );
	return element.firstElementChild;
};

describe( 'Testimonial preloader', () => {
	beforeAll( () => registerForTest( { metadata, attributes, save } ) );

	it( 'saves nothing extra while the setting is off', () => {
		expect( serializedBlock( metadata.name, {} ) ).not.toContain(
			'preloader'
		);
	} );

	it( 'saves a hidden spinner while the setting is on', () => {
		const wrapper = wrapperWith( { enablePreloader: true } );

		expect( wrapper.classList ).toContain( 'has-preloader' );
		expect(
			wrapper
				.querySelector( ':scope > .swiper ~ .gslider-preloader' )
				.getAttribute( 'aria-hidden' )
		).toBe( 'true' );
	} );

	it( 'shows the slides when Swiper cannot start', () => {
		const wrapper = wrapperWith( { enablePreloader: true } );
		document.body.replaceChildren( wrapper );
		window.Swiper = jest.fn( () => {
			throw new Error( 'broken' );
		} );
		const log = jest.spyOn( console, 'error' ).mockImplementation();

		require( '../view' );
		document.dispatchEvent( new window.Event( 'DOMContentLoaded' ) );

		expect( window.Swiper ).toHaveBeenCalled();
		expect( wrapper.classList ).not.toContain( 'has-preloader' );
		log.mockRestore();
	} );
} );
