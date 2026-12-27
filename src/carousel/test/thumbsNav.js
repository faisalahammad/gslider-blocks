/**
 * Internal dependencies
 */
import { createThumbsNav } from '../thumbsNav';

/** A Swiper that keeps its settings and does what the module asks of it. */
class FakeSwiper {
	constructor( element, params = {} ) {
		this.el = element;
		this.params = params;
		this.slides = [ ...element.querySelectorAll( '.swiper-slide' ) ];
		this.realIndex = 0;
		this.listeners = {};
		this.slideTo = jest.fn( ( index ) => this.show( index ) );
		this.slideToLoop = jest.fn( ( index ) => this.show( index ) );
	}
	on( event, listener ) {
		( this.listeners[ event ] ??= [] ).push( listener );
	}
	off( event ) {
		delete this.listeners[ event ];
	}
	emit( event ) {
		( this.listeners[ event ] || [] ).forEach( ( listener ) => listener() );
	}
	show( index ) {
		this.realIndex = index;
		this.emit( 'slideChange' );
	}
}

const stripOf = ( count ) => {
	document.body.innerHTML = `<div id="main"></div><div id="strip"><div class="swiper-wrapper">${ '<button class="swiper-slide"><img alt="" /></button>'.repeat(
		count
	) }</div></div>`;
	return document.getElementById( 'strip' );
};
const mainOf = ( params ) =>
	new FakeSwiper( document.getElementById( 'main' ), params );
const thumbnails = () => [ ...document.querySelectorAll( '.swiper-slide' ) ];
const currentOnes = () =>
	thumbnails().flatMap( ( thumbnail, index ) =>
		thumbnail.getAttribute( 'aria-current' ) === 'true' ? [ index ] : []
	);

describe( 'createThumbsNav', () => {
	it( 'gives null without two thumbnails', () => {
		expect( createThumbsNav( FakeSwiper, null ) ).toBeNull();
		expect( createThumbsNav( FakeSwiper, stripOf( 0 ) ) ).toBeNull();
		expect( createThumbsNav( FakeSwiper, stripOf( 1 ) ) ).toBeNull();
	} );

	it( 'hands the strip its settings', () => {
		const breakpoints = { 768: { spaceBetween: 12 } };
		const { swiper } = createThumbsNav( FakeSwiper, stripOf( 3 ), {
			spaceBetween: 8,
			breakpoints,
			direction: 'vertical',
		} );
		expect( swiper.params ).toEqual( {
			// The default of our own Swiper.
			containerModifierClass: 'swiper-',
			slidesPerView: 'auto',
			direction: 'vertical',
			spaceBetween: 8,
			breakpoints,
			watchSlidesProgress: true,
			centerInsufficientSlides: true,
			// The thumbnails keep their own role and name.
			a11y: {
				slideRole: '',
				slideLabelMessage: '',
				wrapperLiveRegion: false,
			},
		} );
		expect(
			createThumbsNav( FakeSwiper, stripOf( 2 ) ).swiper.params.direction
		).toBe( 'horizontal' );
	} );

	it( 'starts a column at the top and lets the page scroll at its ends', () => {
		const { swiper } = createThumbsNav( FakeSwiper, stripOf( 3 ), {
			breakpoints: {
				0: { spaceBetween: 8, direction: 'horizontal' },
				768: { spaceBetween: 10, direction: 'vertical' },
			},
		} );
		expect( swiper.params.breakpoints ).toEqual( {
			0: {
				spaceBetween: 8,
				direction: 'horizontal',
				centerInsufficientSlides: true,
				touchReleaseOnEdges: false,
			},
			768: {
				spaceBetween: 10,
				direction: 'vertical',
				centerInsufficientSlides: false,
				touchReleaseOnEdges: true,
			},
		} );
	} );

	it( 'marks one thumbnail as the current one', () => {
		const nav = createThumbsNav( FakeSwiper, stripOf( 4 ) );
		const main = mainOf( { slidesPerView: 2, loop: true } );
		nav.attach( main );
		expect( currentOnes() ).toEqual( [ 0 ] );
		main.show( 3 );
		expect( currentOnes() ).toEqual( [ 3 ] );
		// The loop shows the last and the first slide.
		expect(
			thumbnails().map( ( thumbnail ) =>
				thumbnail.classList.contains( 'swiper-slide-thumb-active' )
			)
		).toEqual( [ true, false, false, true ] );
		main.show( 0 );
		expect( currentOnes() ).toEqual( [ 0 ] );
	} );

	it.each( [
		[ 'slideToLoop', true ],
		[ 'slideTo', false ],
	] )( 'moves the slider once with %s', ( method, loop ) => {
		const nav = createThumbsNav( FakeSwiper, stripOf( 4 ) );
		const main = mainOf( { loop } );
		nav.attach( main );
		thumbnails()[ 2 ].querySelector( 'img' ).click();
		expect( main[ method ].mock.calls ).toEqual( [ [ 2 ] ] );
		// It is there already.
		thumbnails()[ 2 ].click();
		expect(
			main.slideTo.mock.calls.length + main.slideToLoop.mock.calls.length
		).toBe( 1 );
		expect( currentOnes() ).toEqual( [ 2 ] );
	} );

	it( 'does nothing for a click beside the thumbnails or after a drag', () => {
		const strip = stripOf( 3 );
		const nav = createThumbsNav( FakeSwiper, strip );
		const main = mainOf();
		nav.attach( main );
		strip.click();
		// Swiper listens first, on the same element.
		strip.addEventListener( 'click', ( event ) => event.preventDefault(), {
			capture: true,
		} );
		thumbnails()[ 2 ].dispatchEvent(
			new window.MouseEvent( 'click', {
				bubbles: true,
				cancelable: true,
			} )
		);
		expect( main.slideTo ).not.toHaveBeenCalled();
	} );

	it( 'goes to the new place of a thumbnail that was moved', () => {
		const nav = createThumbsNav( FakeSwiper, stripOf( 3 ) );
		const main = mainOf();
		nav.attach( main );
		const last = thumbnails()[ 2 ];
		last.parentElement.prepend( last );
		main.show( 2 );
		expect( currentOnes() ).toEqual( [ 2 ] );
		last.click();
		expect( main.slideTo.mock.calls ).toEqual( [ [ 0 ] ] );
	} );

	it( 'follows a slider that is created again', () => {
		const nav = createThumbsNav( FakeSwiper, stripOf( 3 ) );
		const first = mainOf();
		// As Swiper does for each slider with a strip.
		const throws = jest.fn();
		nav.swiper.on( 'tap', throws );
		nav.attach( first );
		first.destroyed = true;
		const second = mainOf();
		second.realIndex = 1;
		nav.attach( second );
		nav.attach( second );
		expect( currentOnes() ).toEqual( [ 1 ] );
		first.show( 0 );
		expect( currentOnes() ).toEqual( [ 1 ] );

		nav.swiper.emit( 'tap' );
		expect( throws ).not.toHaveBeenCalled();
		thumbnails()[ 2 ].click();
		expect( first.slideTo ).not.toHaveBeenCalled();
		expect( second.slideTo.mock.calls ).toEqual( [ [ 2 ] ] );
	} );

	it( 'throws nothing after a Swiper is destroyed', () => {
		const nav = createThumbsNav( FakeSwiper, stripOf( 3 ) );
		thumbnails()[ 1 ].click();
		const main = mainOf();
		nav.attach( main );
		// Swiper deletes what a destroyed one held.
		main.destroyed = true;
		delete main.params;
		thumbnails()[ 1 ].click();
		main.emit( 'update' );
		nav.swiper.destroyed = true;
		nav.attach( mainOf() );
		thumbnails()[ 1 ].click();
		expect( currentOnes() ).toEqual( [ 0 ] );
		expect( main.slideTo ).not.toHaveBeenCalled();
	} );
} );
