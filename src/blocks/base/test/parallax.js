/**
 * WordPress dependencies
 */
import { renderToString } from '@wordpress/element';

/**
 * Internal dependencies
 */
import attributes from '../attributes';
import Save from '../save';

jest.mock( '@wordpress/block-editor', () => ( {
	useBlockProps: { save: ( props ) => props },
	RichText: { Content: () => null },
} ) );

const DEFAULTS = Object.fromEntries(
	Object.entries( attributes ).map( ( [ key, value ] ) => [
		key,
		value.default,
	] )
);

const DESKTOP = { Desktop: true, Tablet: false, Mobile: false };

const render = ( overrides ) => {
	const html = renderToString(
		Save( { attributes: { ...DEFAULTS, ...overrides } } )
	);
	const root = document.createElement( 'div' );
	root.innerHTML = html;
	return {
		html,
		settings: JSON.parse( root.firstChild.dataset.swiperSettings ),
		speedOf: ( selector ) =>
			root
				.querySelector( selector )
				?.getAttribute( 'data-swiper-parallax' ),
	};
};

describe( 'base slider parallax', () => {
	it( 'writes nothing when off', () => {
		expect( render( {} ).html ).not.toContain( 'parallax' );
	} );

	it( 'writes nothing for a carousel', () => {
		const { html } = render( {
			sliderType: 'carousel',
			enableParallax: DESKTOP,
		} );
		expect( html ).not.toContain( 'parallax' );
	} );

	it( 'marks the layers and turns it on per device', () => {
		const { settings, speedOf } = render( { enableParallax: DESKTOP } );

		expect( settings.parallax ).toEqual( { enabled: true } );
		expect( settings.breakpoints[ 0 ].parallax ).toEqual( {
			enabled: false,
		} );
		expect( settings.breakpoints[ 1025 ].parallax ).toEqual( {
			enabled: true,
		} );
		expect( speedOf( '.gslider-content-wrapper' ) ).toBe( '20%' );
		expect( speedOf( '.gslider-title-wrapper' ) ).toBe( '-200' );
		expect( speedOf( '.gslider-description-wrapper' ) ).toBe( '-400' );
		expect( speedOf( '.gslider-btn-wrapper' ) ).toBe( '-400' );
	} );

	it( 'falls back when a speed is emptied', () => {
		const { speedOf } = render( {
			enableParallax: DESKTOP,
			parallaxBackgroundRatio: '',
			parallaxTitleSpeed: '',
			parallaxContentSpeed: '0',
		} );

		expect( speedOf( '.gslider-content-wrapper' ) ).toBe( '20%' );
		expect( speedOf( '.gslider-title-wrapper' ) ).toBe( '-200' );
		expect( speedOf( '.gslider-btn-wrapper' ) ).toBe( '0' );
	} );
} );
