/**
 * Internal dependencies
 */
import { readCartIds, loadInCart } from '../inCart';

const SETTINGS = {
	source: 'in_cart',
	url: 'https://shop.test/wp-json/gslider/v1/product-cards',
	cart: 'https://shop.test/wp-json/wc/store/v1/cart',
	settings: '{"limit":4}',
	signature: 'sig',
	limit: 4,
	exclude: 0,
};

const setUp = () => {
	document.body.innerHTML = `<div class="gslider-product-carousel-wrapper" hidden data-client-products='${ JSON.stringify(
		SETTINGS
	) }'><div class="swiper"><div class="swiper-wrapper"></div></div></div>`;
	return document.querySelector( '.gslider-product-carousel-wrapper' );
};

const reply = ( body, ok = true ) => ( {
	ok,
	json: () => Promise.resolve( body ),
} );

/**
 * A fetch that answers the cart with the given items and the cards route
 * with one slide per ID it was sent.
 *
 * @param {Function} items Returns the cart items for this call.
 * @return {Function} Mock fetch.
 */
const mockFetch = ( items ) =>
	jest.fn( ( url, options = {} ) => {
		if ( url === SETTINGS.cart ) {
			return Promise.resolve( reply( { items: items() } ) );
		}
		const ids = JSON.parse( options.body ).ids;
		return Promise.resolve(
			reply( {
				count: ids.length,
				html: ids
					.map( ( id ) => `<div class="swiper-slide">${ id }</div>` )
					.join( '' ),
			} )
		);
	} );

describe( 'Product Carousel in the cart', () => {
	beforeEach( () => jest.useFakeTimers() );

	afterEach( () => {
		jest.useRealTimers();
		delete global.fetch;
		document.body.innerHTML = '';
	} );

	it( 'reads the cart items in order, once each', () => {
		expect(
			readCartIds( {
				items: [ { id: 31 }, { id: '12' }, { id: 31 }, { id: 0 }, {} ],
			} )
		).toEqual( [ 31, 12 ] );
		expect( readCartIds( null ) ).toEqual( [] );
	} );

	it( 'fills the carousel from the cart and follows it when it changes', async () => {
		let items = [ { id: 31 }, { id: 12 } ];
		global.fetch = mockFetch( () => items );
		setUp();
		const started = [];
		await loadInCart(
			document.querySelector( '.gslider-product-carousel-wrapper' ),
			( wrapper ) => started.push( wrapper )
		);

		let wrapper = document.querySelector(
			'.gslider-product-carousel-wrapper'
		);
		expect( wrapper.hidden ).toBe( false );
		expect( wrapper.textContent ).toBe( '3112' );
		expect( global.fetch.mock.calls[ 0 ][ 1 ].credentials ).toBe(
			'same-origin'
		);
		expect( global.fetch.mock.calls[ 1 ][ 1 ].credentials ).toBe( 'omit' );
		expect( started ).toHaveLength( 1 );

		// An add from any carousel on the page.
		items = [ { id: 31 }, { id: 12 }, { id: 7 } ];
		document.body.dispatchEvent(
			new window.Event( 'wc-blocks_added_to_cart' )
		);
		jest.advanceTimersByTime( 300 );
		await Promise.resolve();
		await new Promise( jest.requireActual( 'timers' ).setImmediate );

		wrapper = document.querySelector( '.gslider-product-carousel-wrapper' );
		expect( wrapper.textContent ).toBe( '31127' );
		expect(
			document.querySelectorAll( '.gslider-product-carousel-wrapper' )
		).toHaveLength( 1 );
		expect( started ).toHaveLength( 2 );

		// The cart emptied in the Cart block.
		items = [];
		document.body.dispatchEvent(
			new window.Event( 'wc-blocks_removed_from_cart' )
		);
		jest.advanceTimersByTime( 300 );
		await new Promise( jest.requireActual( 'timers' ).setImmediate );

		wrapper = document.querySelector( '.gslider-product-carousel-wrapper' );
		expect( wrapper.hidden ).toBe( true );
		expect( wrapper.querySelector( '.swiper-slide' ) ).toBeNull();
		expect( started ).toHaveLength( 2 );
	} );

	it( 'stays hidden when the cart cannot be read', async () => {
		global.fetch = jest.fn().mockRejectedValue( new Error( 'offline' ) );
		setUp();
		const onReady = jest.fn();
		await loadInCart(
			document.querySelector( '.gslider-product-carousel-wrapper' ),
			onReady
		);
		expect(
			document.querySelector( '.gslider-product-carousel-wrapper' ).hidden
		).toBe( true );
		expect( onReady ).not.toHaveBeenCalled();
	} );
} );
