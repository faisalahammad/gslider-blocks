/**
 * Internal dependencies
 */
import getMotionControl from '@Carousel/motionControl';
import { bindQuickView } from '../quickView';

const motion = { hold: jest.fn(), release: jest.fn() };
jest.mock( '@Carousel/motionControl', () => jest.fn(), { virtual: true } );

const QUICK_VIEW = `<div class="gslider-product-carousel-quick-view-product">
	<div class="gslider-product-carousel-quick-view-gallery">
		<img class="gslider-product-carousel-quick-view-image" src="a.jpg" srcset="a.jpg 600w" alt="" />
		<div class="gslider-product-carousel-quick-view-thumbs">
			<button type="button" class="gslider-product-carousel-quick-view-thumb" aria-pressed="true" data-src="a.jpg" data-srcset="a.jpg 600w">A</button>
			<button type="button" class="gslider-product-carousel-quick-view-thumb" aria-pressed="false" data-src="b.jpg">B</button>
		</div>
	</div>
	<div class="gslider-product-carousel-quick-view-details">
		<h2 class="gslider-product-carousel-quick-view-name">Cap</h2>
		<div class="gslider-product-carousel-actions"><div class="gslider-product-carousel-quantity" hidden><input class="gslider-product-carousel-quantity-input" /></div></div>
	</div>
</div>`;

const setUp = () => {
	document.body.innerHTML = `<button id="before">Before</button>
		<div class="gslider-product-carousel-wrapper">
			<div class="swiper"></div>
			<button type="button" class="gslider-product-carousel-quick-view-button" hidden
				data-gslider-quick-view="7" data-quick-view-url="https://shop.test/wp-json/gslider/v1/product-quick-view/7"
				data-product-name="Cap" data-product-url="https://shop.test/cap/" data-close-text="Close"
				data-loading-text="Loading…" data-error-text="The product could not be loaded."
				data-open-text="Open the product page">Quick view</button>
		</div>`;
	return document.querySelector( '.gslider-product-carousel-wrapper' );
};

const flush = () => new Promise( ( resolve ) => setTimeout( resolve, 0 ) );

describe( 'Product Carousel quick view', () => {
	beforeAll( () => {
		// jsdom has no modal dialogs: open and close as the browser does.
		window.HTMLDialogElement.prototype.showModal = function () {
			this.open = true;
		};
		window.HTMLDialogElement.prototype.close = function () {
			this.open = false;
			this.dispatchEvent( new window.Event( 'close' ) );
		};
	} );

	beforeEach( () => {
		getMotionControl.mockReturnValue( motion );
		motion.hold.mockClear();
		motion.release.mockClear();
	} );

	afterEach( () => {
		delete global.fetch;
		document.body.innerHTML = '';
	} );

	it( 'opens a dialog named with the product, loads the content once and returns focus on close', async () => {
		global.fetch = jest.fn().mockResolvedValue( {
			ok: true,
			json: () => Promise.resolve( { html: QUICK_VIEW } ),
		} );
		const wrapper = setUp();
		bindQuickView( wrapper );
		const button = wrapper.querySelector( '[data-gslider-quick-view]' );
		expect( button.hidden ).toBe( false );

		// A click elsewhere in the carousel opens nothing.
		wrapper.querySelector( '.swiper' ).click();
		expect( wrapper.querySelector( 'dialog' ) ).toBeNull();

		button.focus();
		button.click();
		const dialog = wrapper.querySelector( 'dialog' );
		expect( dialog.open ).toBe( true );
		expect( dialog.getAttribute( 'aria-label' ) ).toBe( 'Cap' );
		expect( dialog.textContent ).toContain( 'Loading…' );
		expect( motion.hold ).toHaveBeenCalledWith( 'quick-view' );

		await flush();
		const body = dialog.querySelector(
			'.gslider-product-carousel-quick-view-body'
		);
		expect( body.hasAttribute( 'aria-busy' ) ).toBe( false );
		expect(
			body.querySelector( '.gslider-product-carousel-quick-view-name' )
				.textContent
		).toBe( 'Cap' );
		expect(
			body.querySelector( '.gslider-product-carousel-quantity' ).hidden
		).toBe( false );

		const [ , second ] = body.querySelectorAll(
			'.gslider-product-carousel-quick-view-thumb'
		);
		second.click();
		const image = body.querySelector(
			'.gslider-product-carousel-quick-view-image'
		);
		expect( image.getAttribute( 'src' ) ).toBe( 'b.jpg' );
		expect( image.hasAttribute( 'srcset' ) ).toBe( false );
		expect( second.getAttribute( 'aria-pressed' ) ).toBe( 'true' );

		dialog
			.querySelector( '.gslider-product-carousel-quick-view-close' )
			.click();
		expect( dialog.open ).toBe( false );
		expect( document.activeElement ).toBe( button );
		expect( motion.release ).toHaveBeenCalledWith( 'quick-view' );
		expect( body.children ).toHaveLength( 0 );

		button.click();
		await flush();
		expect( global.fetch ).toHaveBeenCalledTimes( 1 );
		expect( global.fetch.mock.calls[ 0 ][ 0 ] ).toBe(
			'https://shop.test/wp-json/gslider/v1/product-quick-view/7'
		);
	} );

	it( 'closes on a backdrop click and shows a link to the product when loading fails', async () => {
		global.fetch = jest.fn().mockResolvedValue( {
			ok: false,
			json: () => Promise.resolve( { message: 'Gone' } ),
		} );
		const wrapper = setUp();
		bindQuickView( wrapper );
		const button = wrapper.querySelector( '[data-gslider-quick-view]' );
		// The failed product from the first test is not cached: a new address.
		button.dataset.quickViewUrl += '?missing';
		button.click();
		await flush();

		const dialog = wrapper.querySelector( 'dialog' );
		const status = dialog.querySelector( '[role="status"]' );
		expect( status.textContent ).toContain(
			'The product could not be loaded.'
		);
		expect( status.querySelector( 'a' ).getAttribute( 'href' ) ).toBe(
			'https://shop.test/cap/'
		);

		dialog.dispatchEvent(
			new window.MouseEvent( 'click', { bubbles: true } )
		);
		expect( dialog.open ).toBe( false );
	} );

	it( 'keeps the buttons hidden without native dialogs', () => {
		const wrapper = setUp();
		const original = window.HTMLDialogElement;
		delete window.HTMLDialogElement;
		bindQuickView( wrapper );
		window.HTMLDialogElement = original;
		expect(
			wrapper.querySelector( '[data-gslider-quick-view]' ).hidden
		).toBe( true );
	} );
} );
