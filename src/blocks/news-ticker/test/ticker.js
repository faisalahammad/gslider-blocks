/**
 * Internal dependencies
 */
import initNewsTicker from '../ticker';
import { olderSwiperList } from '../../../test/helpers/olderSwiperList';

beforeEach( () => {
	document.body.innerHTML = `<div class="gslider-news-ticker-wrapper"><div class="gslider-news-ticker-track">${ '<div class="swiper-slide"><a class="gslider-news-ticker-link" href="#a">a</a></div>'.repeat(
		3
	) }</div><button class="gslider-news-ticker-toggle" data-label-pause="Pause" data-label-play="Play"></button></div>`;
	window.matchMedia = () => ( {
		matches: false,
		addEventListener: () => {},
		removeEventListener: () => {},
	} );
} );

afterEach( () => {
	delete window.matchMedia;
} );

describe( 'initNewsTicker', () => {
	it.each( [
		[ 'our Swiper', ( slides ) => slides ],
		[ 'an older Swiper', olderSwiperList ],
	] )( 'lets Tab reach only the headline in view, with %s', ( _, list ) => {
		const slides = [ ...document.querySelectorAll( '.swiper-slide' ) ];
		const listeners = {};
		const swiper = {
			slides: list( slides ),
			activeIndex: 0,
			params: {},
			on: ( event, listener ) => ( listeners[ event ] = listener ),
		};
		initNewsTicker(
			function () {
				return swiper;
			},
			document.querySelector( '.gslider-news-ticker-wrapper' ),
			{ speed: 300 }
		);
		const tabs = () =>
			slides.map( ( slide ) =>
				slide.firstElementChild.getAttribute( 'tabindex' )
			);
		expect( tabs() ).toEqual( [ null, '-1', '-1' ] );
		swiper.activeIndex = 1;
		listeners.slideChange();
		expect( tabs() ).toEqual( [ '-1', null, '-1' ] );
		// What follows the first pass over the slides was bound too.
		document.querySelector( 'button' ).click();
		expect(
			document.querySelector( 'button' ).getAttribute( 'aria-label' )
		).toBe( 'Play' );
	} );

	it.each( [
		[ 'our Swiper', 'resume' ],
		[ 'an older Swiper', 'run' ],
	] )( 'goes on when the focus leaves a headline, with %s', ( _, goOn ) => {
		const autoplay = {
			running: true,
			pause: jest.fn( () => ( autoplay.paused = true ) ),
			[ goOn ]: jest.fn(),
		};
		initNewsTicker(
			function () {
				return { slides: [], params: {}, autoplay, on: () => {} };
			},
			document.querySelector( '.gslider-news-ticker-wrapper' ),
			{ speed: 300 }
		);
		const link = document.querySelector( 'a' );
		link.dispatchEvent(
			new window.FocusEvent( 'focusin', { bubbles: true } )
		);
		expect( autoplay.pause ).toHaveBeenCalledTimes( 1 );
		link.dispatchEvent(
			new window.FocusEvent( 'focusout', { bubbles: true } )
		);
		expect( autoplay[ goOn ] ).toHaveBeenCalledTimes( 1 );
	} );
} );
