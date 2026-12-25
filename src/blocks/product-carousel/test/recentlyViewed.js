/**
 * Internal dependencies
 */
import {
	readHistory,
	loadRecentlyViewed,
	STORAGE_KEY,
} from '../recentlyViewed';

const setUp = ( { fallback = false } = {} ) => {
	document.body.innerHTML = `<div class="gslider-product-carousel-wrapper" ${
		fallback ? '' : 'hidden'
	} data-client-products='${ JSON.stringify( {
		url: 'https://shop.test/wp-json/gslider/v1/product-cards',
		settings: '{"limit":4}',
		signature: 'sig',
		limit: 4,
		exclude: 7,
	} ) }'><div class="swiper"><div class="swiper-wrapper">${
		fallback ? '<div class="swiper-slide">Fallback</div>' : ''
	}</div></div></div>`;
	return document.querySelector( '.gslider-product-carousel-wrapper' );
};

describe( 'Product Carousel recently viewed', () => {
	afterEach( () => {
		delete global.fetch;
		window.localStorage.clear();
		document.body.innerHTML = '';
	} );

	it( 'reads positive, unique IDs and survives bad storage', () => {
		window.localStorage.setItem(
			STORAGE_KEY,
			JSON.stringify( [ 5, '3', 5, -1, 'x', 2.5, 9 ] )
		);
		expect( readHistory( window.localStorage ) ).toEqual( [ 5, 3, 9 ] );
		window.localStorage.setItem( STORAGE_KEY, '{not json' );
		expect( readHistory( window.localStorage ) ).toEqual( [] );
		expect(
			readHistory( {
				getItem: () => {
					throw new Error( 'blocked' );
				},
			} )
		).toEqual( [] );
	} );

	it( 'fills the carousel with the remembered products, without the page product, and starts it', async () => {
		window.localStorage.setItem(
			STORAGE_KEY,
			JSON.stringify( [ 7, 12, 4 ] )
		);
		global.fetch = jest.fn().mockResolvedValue( {
			ok: true,
			json: () =>
				Promise.resolve( {
					count: 2,
					html: '<div class="swiper-slide">12</div><div class="swiper-slide">4</div>',
				} ),
		} );
		const wrapper = setUp();
		const onReady = jest.fn();
		await loadRecentlyViewed( wrapper, onReady );

		const [ url, options ] = global.fetch.mock.calls[ 0 ];
		expect( url ).toBe(
			'https://shop.test/wp-json/gslider/v1/product-cards'
		);
		expect( options.method ).toBe( 'POST' );
		expect( options.credentials ).toBe( 'omit' );
		expect( JSON.parse( options.body ) ).toEqual( {
			settings: '{"limit":4}',
			signature: 'sig',
			ids: [ 12, 4 ],
		} );
		expect( wrapper.querySelectorAll( '.swiper-slide' ) ).toHaveLength( 2 );
		expect( wrapper.hidden ).toBe( false );
		expect( onReady ).toHaveBeenCalledWith( wrapper );
	} );

	it( 'stays hidden with no history and no fallback, and asks nothing', async () => {
		global.fetch = jest.fn();
		const wrapper = setUp();
		const onReady = jest.fn();
		await loadRecentlyViewed( wrapper, onReady );
		expect( global.fetch ).not.toHaveBeenCalled();
		expect( wrapper.hidden ).toBe( true );
		expect( onReady ).not.toHaveBeenCalled();
	} );

	it( 'keeps the fallback products when the request fails', async () => {
		window.localStorage.setItem( STORAGE_KEY, JSON.stringify( [ 12 ] ) );
		global.fetch = jest.fn().mockRejectedValue( new Error( 'offline' ) );
		const wrapper = setUp( { fallback: true } );
		const onReady = jest.fn();
		await loadRecentlyViewed( wrapper, onReady );
		expect( wrapper.textContent ).toContain( 'Fallback' );
		expect( onReady ).toHaveBeenCalled();
	} );
} );
