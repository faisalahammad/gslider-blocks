/**
 * Enter and Space on the arrows of a slider that rewinds.
 */

/**
 * Internal dependencies
 */
import rewindByKeyboard from '../rewindKeys';

let swiper;
let next;
let prev;

const press = ( element, key ) =>
	element.dispatchEvent(
		new window.KeyboardEvent( 'keydown', { key, bubbles: true } )
	);

beforeEach( () => {
	document.body.innerHTML =
		'<div id="root"><div class="swiper"><span class="swiper-notification"></span></div><div id="prev"></div><div id="next"></div></div>';
	next = document.getElementById( 'next' );
	prev = document.getElementById( 'prev' );
	swiper = {
		el: document.querySelector( '.swiper' ),
		params: {
			rewind: true,
			a11y: { firstSlideMessage: 'First', lastSlideMessage: 'Last' },
		},
		navigation: { nextEl: next, prevEl: prev },
		isBeginning: false,
		isEnd: false,
		slideNext: jest.fn(),
		slidePrev: jest.fn(),
	};
	rewindByKeyboard( swiper, document.getElementById( 'root' ) );
} );

it( 'goes around at both ends and says where it is', () => {
	const said = document.querySelector( '.swiper-notification' );
	swiper.isEnd = true;
	press( next, 'Enter' );
	expect( swiper.slideNext ).toHaveBeenCalledTimes( 1 );
	expect( said.textContent ).toBe( 'First' );

	swiper.isEnd = false;
	swiper.isBeginning = true;
	press( prev, ' ' );
	expect( swiper.slidePrev ).toHaveBeenCalledTimes( 1 );
	expect( said.textContent ).toBe( 'Last' );
} );

it( 'does not move twice when Swiper reaches the end with the same key', () => {
	next.addEventListener( 'keydown', () => ( swiper.isEnd = true ) );
	press( next, 'Enter' );
	expect( swiper.slideNext ).not.toHaveBeenCalled();
} );

it( 'leaves the other keys, the other arrow and a slider without rewind alone', () => {
	swiper.isEnd = true;
	press( next, 'Tab' );
	press( prev, 'Enter' );
	swiper.params.rewind = false;
	press( next, 'Enter' );
	swiper.params.rewind = true;
	swiper.destroyed = true;
	press( next, 'Enter' );
	expect( swiper.slideNext ).not.toHaveBeenCalled();
	expect( swiper.slidePrev ).not.toHaveBeenCalled();
} );
