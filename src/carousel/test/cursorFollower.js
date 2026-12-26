/**
 * The cursor follower: nothing saved while it is off, and in the page it moves
 * the slider by half without taking clicks from links.
 */
import { renderToString } from '@wordpress/element';
import cursorFollowerAttributes from '../attributes/cursorFollowerAttributes';
import initCursorFollower from '../cursorFollower';
import renderCursorFollower, { cursorFollowerDevices } from '../CursorFollower';
import buildCursorFollowerStyles from '../styling/buildCursorFollowerStyles';

jest.mock( '@Utils/savedIcon', () => ( name ) => <i data-icon={ name } /> );

const defaults = {
	blockId: 'gslider-test',
	...Object.fromEntries(
		Object.entries( cursorFollowerAttributes ).map( ( [ name, it ] ) => [
			name,
			it.default,
		] )
	),
};
const enabled = {
	...defaults,
	enableCursorFollower: { Desktop: true, Tablet: true, Mobile: false },
};

describe( 'cursor follower saved output', () => {
	it( 'prints nothing while off', () => {
		expect( cursorFollowerDevices( defaults ) ).toBe( '' );
		expect( renderCursorFollower( defaults ) ).toBeNull();
		expect( buildCursorFollowerStyles( defaults ) ).toBe( '' );
	} );

	it( 'prints the devices and falls back where a value is empty', () => {
		expect( cursorFollowerDevices( enabled ) ).toBe( 'Desktop Tablet' );
		const image = renderToString(
			renderCursorFollower( {
				...enabled,
				cursorFollowerType: 'image',
				cursorFollowerLeftIcon: '',
			} )
		);
		expect( image ).toContain( 'data-icon="arrow-left"' );
		const text = renderToString(
			renderCursorFollower( {
				...enabled,
				cursorFollowerType: 'text',
				cursorFollowerText: '',
			} )
		);
		expect( text ).toContain( 'DRAG' );
		expect(
			buildCursorFollowerStyles( { ...enabled, cursorFollowerBg: '' } )
		).not.toContain( 'background:' );
	} );
} );

describe( 'cursor follower in the page', () => {
	let swiperElement;
	let swiper;
	let media;
	let onChange;

	const click = ( target, clientX, pointerType = 'mouse', clientY = 0 ) => {
		const down = new window.Event( 'pointerdown', { bubbles: true } );
		down.pointerType = pointerType;
		target.dispatchEvent( down );
		target.dispatchEvent(
			new window.MouseEvent( 'click', {
				bubbles: true,
				clientX,
				clientY,
			} )
		);
	};

	const init = () => {
		document.body.innerHTML = `<div data-cursor-follower="Desktop">
			<div class="swiper"><div class="swiper-wrapper">
				<div class="swiper-slide"><p>Text</p><a href="#a">Link</a></div>
			</div><div class="gslider-cursor-follower"></div></div>
		</div>`;
		swiperElement = document.querySelector( '.swiper' );
		swiperElement.getBoundingClientRect = () => ( {
			left: 0,
			top: 0,
			width: 100,
			height: 100,
		} );
		swiperElement.swiper = swiper;
		initCursorFollower( document.body.firstChild, swiperElement );
	};

	beforeEach( () => {
		media = '';
		window.innerWidth = 1200;
		window.matchMedia = ( query ) => ( {
			matches: query === media,
			addEventListener: ( type, listener ) => ( onChange = listener ),
		} );
		swiper = {
			allowClick: true,
			slidePrev: jest.fn(),
			slideNext: jest.fn(),
		};
	} );

	it( 'goes back on the left half and on the right half goes on', () => {
		init();
		const text = document.querySelector( 'p' );
		click( text, 10 );
		click( text, 90 );
		expect( swiper.slidePrev ).toHaveBeenCalledTimes( 1 );
		expect( swiper.slideNext ).toHaveBeenCalledTimes( 1 );
	} );

	it( 'mirrors the halves in right to left', () => {
		swiper.rtlTranslate = true;
		init();
		click( document.querySelector( 'p' ), 10 );
		expect( swiper.slideNext ).toHaveBeenCalledTimes( 1 );
	} );

	it( 'uses the top and bottom half of a vertical slider', () => {
		swiper.params = { direction: 'vertical' };
		init();
		click( document.querySelector( 'p' ), 90, 'mouse', 10 );
		expect( swiper.slidePrev ).toHaveBeenCalledTimes( 1 );
		click( document.querySelector( 'p' ), 10, 'mouse', 90 );
		expect( swiper.slideNext ).toHaveBeenCalledTimes( 1 );
	} );

	it( 'leaves links, touch and reduced motion alone', () => {
		init();
		click( document.querySelector( 'a' ), 10 );
		click( document.querySelector( 'p' ), 10, 'touch' );
		media = '(prefers-reduced-motion: reduce)';
		click( document.querySelector( 'p' ), 10 );
		expect( swiper.slidePrev ).not.toHaveBeenCalled();
	} );

	it( 'hides a visible bubble when reduced motion turns on', () => {
		window.requestAnimationFrame = ( callback ) => {
			callback();
			return 0;
		};
		init();
		document.elementFromPoint = () => document.querySelector( 'p' );
		const move = new window.Event( 'pointermove', { bubbles: true } );
		move.pointerType = 'mouse';
		document.querySelector( 'p' ).dispatchEvent( move );
		const active = () =>
			swiperElement.classList.contains( 'gslider-cursor-active' );
		expect( active() ).toBe( true );

		media = '(prefers-reduced-motion: reduce)';
		onChange( { matches: true } );
		expect( active() ).toBe( false );
	} );
} );
