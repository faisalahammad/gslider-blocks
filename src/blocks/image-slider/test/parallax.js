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

const render = ( settings ) => {
	const element = document.createElement( 'div' );
	element.innerHTML = serializedBlock( metadata.name, {
		images: [ { id: 1, url: 'https://example.com/1.jpg', caption: 'One' } ],
		showCaption: { Desktop: true },
		...settings,
	} );
	const wrapper = element.firstElementChild;
	const speedOf = ( selector ) =>
		wrapper
			.querySelector( selector )
			.getAttribute( 'data-swiper-parallax' );
	return {
		html: element.innerHTML,
		settings: JSON.parse( wrapper.dataset.swiperSettings ),
		image: () => speedOf( '.gslider-image-item img' ),
		caption: () => speedOf( '.gslider-image-slider-caption' ),
	};
};

describe( 'Image Slider parallax', () => {
	beforeAll( () => registerForTest( { metadata, attributes, save } ) );

	it( 'writes nothing when off or with another effect', () => {
		expect( render( {} ).html ).not.toContain( 'parallax' );
		expect(
			render( { enableParallax: true, carouselEffect: 'fade' } ).html
		).not.toContain( 'parallax' );
	} );

	it( 'marks both layers and turns it on where one slide shows', () => {
		const { settings, image, caption } = render( {
			enableParallax: true,
			carouselPerColumn: { Desktop: 3, Tablet: 1, Mobile: 1 },
		} );

		expect( settings.parallax ).toEqual( { enabled: true } );
		expect( settings.breakpoints[ 1025 ].parallax.enabled ).toBe( false );
		expect( settings.breakpoints[ 768 ].parallax.enabled ).toBe( true );
		expect( image() ).toBe( '20%' );
		expect( caption() ).toBe( '-300' );
	} );

	it( 'stays off on a device with more than one row', () => {
		const { settings } = render( {
			enableParallax: true,
			carouselPerColumn: { Desktop: 1, Tablet: 1, Mobile: 1 },
			carouselRows: { Desktop: 2, Tablet: 1, Mobile: 1 },
		} );

		expect( settings.breakpoints[ 1025 ].parallax.enabled ).toBe( false );
		expect( settings.breakpoints[ 768 ].parallax.enabled ).toBe( true );
	} );

	it( 'leaves the image to the slow zoom', () => {
		const { image, caption } = render( {
			enableParallax: true,
			kenBurnsEffect: 'in',
			parallaxCaptionSpeed: '-100',
		} );

		expect( image() ).toBeNull();
		expect( caption() ).toBe( '-100' );
	} );
} );
