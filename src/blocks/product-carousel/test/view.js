/**
 * Internal dependencies
 */
import {
	bindProductEvents,
	bindCardLink,
	bindShare,
	bindVideos,
	COLLECTION,
} from '../view';
import { syncEmbedVideos } from '@Carousel/embedVideo';

jest.mock( '@Carousel/view', () => jest.fn(), { virtual: true } );
jest.mock( '@Carousel/entrance', () => jest.fn(), { virtual: true } );
jest.mock(
	'@Carousel/embedVideo',
	() => ( { initEmbedVideos: jest.fn(), syncEmbedVideos: jest.fn() } ),
	{ virtual: true }
);
jest.mock( '@Carousel/motionControl', () => jest.fn(), { virtual: true } );

const card = ( id ) => `
	<div class="swiper-slide">
		<article class="gslider-product-carousel-card product type-product post-${ id } instock">
			<div class="gslider-product-carousel-image">
				<a class="gslider-product-carousel-image-link" href="/product/${ id }/"><img alt="" /></a>
			</div>
			<div class="gslider-product-carousel-body">
				<h3 class="gslider-product-carousel-name"><a class="gslider-product-carousel-name-link" href="/product/${ id }/">Product ${ id }</a></h3>
				<div class="gslider-product-carousel-price"><span class="price">10.00</span></div>
			</div>
		</article>
	</div>`;

const carousel = ( cards ) => {
	document.body.innerHTML = `<div class="gslider-product-carousel-wrapper"><div class="swiper"><div class="swiper-wrapper">${ cards }</div></div></div>`;
	return document.querySelector( '.gslider-product-carousel-wrapper' );
};

const record = ( name ) => {
	const events = [];
	const listener = ( event ) => events.push( event );
	document.addEventListener( name, listener );
	return {
		events,
		stop: () => document.removeEventListener( name, listener ),
	};
};

describe( 'Product Carousel WooCommerce events', () => {
	afterEach( () => {
		document.body.innerHTML = '';
	} );

	it( 'sends the product list event once, as WooCommerce does', () => {
		const list = record( 'wc-blocks_product_list_rendered' );
		const wrapper = carousel( card( 529 ) + card( 481 ) );

		bindProductEvents( wrapper );
		bindProductEvents( wrapper );

		expect( list.events ).toHaveLength( 1 );
		const [ event ] = list.events;
		expect( event.detail ).toEqual( { collection: COLLECTION } );
		expect( event.target ).toBe( document.body );
		expect( event.bubbles ).toBe( true );
		expect( event.cancelable ).toBe( true );
		list.stop();
	} );

	it( 'sends nothing for a carousel without products', () => {
		const list = record( 'wc-blocks_product_list_rendered' );
		const viewed = record( 'wc-blocks_viewed_product' );
		const wrapper = carousel( '' );
		wrapper.insertAdjacentHTML(
			'beforeend',
			'<a class="gslider-product-carousel-name-link" href="/x/">x</a>'
		);

		bindProductEvents( wrapper );
		wrapper.querySelector( 'a' ).click();

		expect( list.events ).toHaveLength( 0 );
		expect( viewed.events ).toHaveLength( 0 );
		list.stop();
		viewed.stop();
	} );

	it( 'sends the viewed product event for the image and name links', () => {
		const viewed = record( 'wc-blocks_viewed_product' );
		const wrapper = carousel( card( 529 ) + card( 481 ) );
		bindProductEvents( wrapper );

		// Keep jsdom from navigating.
		wrapper.addEventListener( 'click', ( event ) =>
			event.preventDefault()
		);
		wrapper
			.querySelector(
				'.post-481 .gslider-product-carousel-image-link img'
			)
			.click();
		wrapper
			.querySelector( '.post-529 .gslider-product-carousel-name-link' )
			.click();

		expect( viewed.events.map( ( event ) => event.detail ) ).toEqual( [
			{ collection: COLLECTION, productId: 481 },
			{ collection: COLLECTION, productId: 529 },
		] );
		expect( viewed.events[ 0 ].target ).toBe( document.body );
		viewed.stop();
	} );

	it( 'ignores clicks outside the product links', () => {
		const viewed = record( 'wc-blocks_viewed_product' );
		const wrapper = carousel( card( 529 ) );
		bindProductEvents( wrapper );

		wrapper.querySelector( '.price' ).click();
		wrapper.querySelector( '.gslider-product-carousel-card' ).click();

		expect( viewed.events ).toHaveLength( 0 );
		viewed.stop();
	} );
} );

describe( 'Product Carousel whole-card link', () => {
	afterEach( () => {
		document.body.innerHTML = '';
	} );

	const setup = ( withName = true, withClass = true ) => {
		const wrapper = carousel(
			card( 529 ).replace( withName ? '' : /<h3[\s\S]*?<\/h3>/, '' ) +
				'<button class="extra">x</button>'
		);
		if ( withClass ) {
			wrapper.classList.add( 'has-card-link' );
		}
		const price = wrapper.querySelector(
			'.gslider-product-carousel-price'
		);
		const clicks = [];
		wrapper.querySelectorAll( 'a' ).forEach( ( link ) =>
			link.addEventListener( 'click', ( event ) => {
				event.preventDefault();
				clicks.push( link.className );
			} )
		);
		bindCardLink( wrapper );
		return { wrapper, price, clicks };
	};

	it( 'opens the product through the name link from empty card space', () => {
		const { price, clicks } = setup();
		price.click();
		expect( clicks ).toEqual( [ 'gslider-product-carousel-name-link' ] );
	} );

	it( 'uses the image link when the card has no name', () => {
		const { price, clicks } = setup( false );
		price.click();
		expect( clicks ).toEqual( [ 'gslider-product-carousel-image-link' ] );
	} );

	it( 'leaves links and buttons their own click', () => {
		const { wrapper, clicks } = setup();
		wrapper.querySelector( '.gslider-product-carousel-name-link' ).click();
		expect( clicks ).toEqual( [ 'gslider-product-carousel-name-link' ] );
	} );

	it( 'does nothing without the option, and binds once', () => {
		const { price, clicks } = setup( true, false );
		price.click();
		expect( clicks ).toEqual( [] );

		const on = setup();
		bindCardLink( on.wrapper );
		on.price.click();
		expect( on.clicks ).toHaveLength( 1 );
	} );
} );

/* global navigator */
describe( 'Product Carousel share button', () => {
	const shareMarkup = `<div class="gslider-product-carousel-wrapper"><div class="gslider-product-carousel-share"><button type="button" class="gslider-product-carousel-share-button" hidden data-share-url="https://example.org/p/" data-share-title="Tee" data-copied-text="Link copied">Share</button><span class="gslider-product-carousel-share-status" role="status"></span></div></div>`;
	const original = { share: navigator.share, clipboard: navigator.clipboard };

	afterEach( () => {
		document.body.innerHTML = '';
		Object.defineProperty( navigator, 'share', {
			value: original.share,
			configurable: true,
		} );
		Object.defineProperty( navigator, 'clipboard', {
			value: original.clipboard,
			configurable: true,
		} );
	} );

	const setup = () => {
		document.body.innerHTML = shareMarkup;
		const wrapper = document.querySelector(
			'.gslider-product-carousel-wrapper'
		);
		bindShare( wrapper );
		return {
			button: wrapper.querySelector( 'button' ),
			status: wrapper.querySelector( '[role="status"]' ),
		};
	};

	it( 'stays hidden without a share sheet or a clipboard', () => {
		Object.defineProperty( navigator, 'share', {
			value: undefined,
			configurable: true,
		} );
		Object.defineProperty( navigator, 'clipboard', {
			value: undefined,
			configurable: true,
		} );
		expect( setup().button.hidden ).toBe( true );
	} );

	it( 'opens the share sheet with the title and link', () => {
		const share = jest.fn( () => Promise.resolve() );
		Object.defineProperty( navigator, 'share', {
			value: share,
			configurable: true,
		} );
		const { button } = setup();
		expect( button.hidden ).toBe( false );
		button.click();
		expect( share ).toHaveBeenCalledWith( {
			title: 'Tee',
			url: 'https://example.org/p/',
		} );
	} );

	it( 'copies the link and says so when there is no share sheet', async () => {
		const writeText = jest.fn( () => Promise.resolve() );
		Object.defineProperty( navigator, 'share', {
			value: undefined,
			configurable: true,
		} );
		Object.defineProperty( navigator, 'clipboard', {
			value: { writeText },
			configurable: true,
		} );
		const { button, status } = setup();
		button.click();
		await Promise.resolve();
		expect( writeText ).toHaveBeenCalledWith( 'https://example.org/p/' );
		expect( status.textContent ).toBe( 'Link copied' );
	} );
} );

describe( 'Product Carousel videos', () => {
	it( 'are given the Swiper, which an older one does not pass itself', () => {
		const wrapper = carousel(
			'<div class="swiper-slide"><div class="gslider-embed-video"></div></div>'
		);
		const listeners = {};
		const swiper = {
			on: ( event, listener ) => ( listeners[ event ] = listener ),
		};
		wrapper.querySelector( '.swiper' ).swiper = swiper;
		bindVideos( wrapper );
		[ 'slideChange', 'resize' ].forEach( ( event ) => {
			syncEmbedVideos.mockClear();
			listeners[ event ]();
			expect( syncEmbedVideos.mock.calls ).toEqual( [ [ swiper ] ] );
		} );
	} );
} );
