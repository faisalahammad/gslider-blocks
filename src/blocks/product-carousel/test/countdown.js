/**
 * Internal dependencies
 */
import { splitTime, bindCountdowns } from '../countdown';

describe( 'Product Carousel sale countdown', () => {
	afterEach( () => {
		document.body.innerHTML = '';
		jest.useRealTimers();
	} );

	const markup = ( end, style = 'is-inline' ) => {
		document.body.innerHTML = `<div class="gslider-product-carousel-wrapper"><div class="gslider-product-carousel-countdown ${ style }" data-sale-end="${ end }" data-units='{"d":"days","h":"hours","m":"minutes","s":"seconds"}'><span class="gslider-product-carousel-countdown-text">Sale ends soon</span><span class="gslider-product-carousel-countdown-timer" aria-hidden="true" hidden></span></div></div>`;
		return document.querySelector( '.gslider-product-carousel-wrapper' );
	};

	it( 'splits a time span into days, hours, minutes and seconds', () => {
		expect(
			splitTime( ( 2 * 86400 + 3 * 3600 + 4 * 60 + 5 ) * 1000 )
		).toEqual( { d: 2, h: 3, m: 4, s: 5 } );
		expect( splitTime( -5 ) ).toEqual( { d: 0, h: 0, m: 0, s: 0 } );
	} );

	it( 'counts down from the absolute end, keeping the text for screen readers', () => {
		jest.useFakeTimers();
		const now = Date.parse( '2026-12-13T10:00:00Z' );
		let clock = now;
		const wrapper = markup( '2026-12-14T12:30:05Z' );
		bindCountdowns( wrapper, () => clock );
		const timer = wrapper.querySelector(
			'.gslider-product-carousel-countdown-timer'
		);
		expect( timer.hidden ).toBe( false );
		expect( timer.getAttribute( 'aria-hidden' ) ).toBe( 'true' );
		expect( timer.textContent ).toBe( '1 days 02:30:05' );
		expect(
			wrapper
				.querySelector( '.gslider-product-carousel-countdown-text' )
				.classList.contains( 'screen-reader-text' )
		).toBe( true );
		clock += 1000;
		jest.advanceTimersByTime( 1000 );
		expect( timer.textContent ).toBe( '1 days 02:30:04' );
	} );

	it( 'shows boxes when boxed', () => {
		const wrapper = markup( '2026-12-13T10:01:30Z', 'is-boxed' );
		bindCountdowns( wrapper, () => Date.parse( '2026-12-13T10:00:00Z' ) );
		const parts = [
			...wrapper.querySelectorAll(
				'.gslider-product-carousel-countdown-part'
			),
		].map( ( part ) => part.textContent );
		expect( parts ).toEqual( [
			'0days',
			'00hours',
			'01minutes',
			'30seconds',
		] );
	} );

	it( 'hides when the sale is over, also when the cached end has passed', () => {
		const wrapper = markup( '2026-12-13T09:00:00Z' );
		bindCountdowns( wrapper, () => Date.parse( '2026-12-13T10:00:00Z' ) );
		expect(
			wrapper.querySelector( '.gslider-product-carousel-countdown' )
				.hidden
		).toBe( true );
	} );
} );
