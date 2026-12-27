/**
 * The doors of the Unfold layout, with a stand-in for Swiper.
 */

/**
 * Internal dependencies
 */
import { bindUnfold, withRunningUnfold } from '../runUnfold';
import { olderSwiperList } from '../../../test/helpers/olderSwiperList';

const settings = {
	speed: 500,
	breakpoints: {
		0: { spaceBetween: 0 },
		768: { spaceBetween: 10 },
		1025: { spaceBetween: 20 },
	},
};

let wrapper;
let swiper;
let slides;

/**
 * A slider with a link in each slide.
 *
 * @param {number}  count    Number of slides.
 * @param {string}  mode     Class of the wrapper.
 * @param {boolean} hasNames Whether the slides have a caption.
 * @param {boolean} isOlder  Whether an older Swiper runs it.
 */
const build = (
	count = 4,
	mode = 'is-mode-unfold',
	hasNames = true,
	isOlder = false
) => {
	document.body.innerHTML = `<div class="gslider-image-slider-wrapper ${ mode }" style="--gslider-unfold-doors: 3"><div class="swiper"><div class="swiper-wrapper">${ Array.from(
		{ length: count },
		( _, index ) =>
			`<div class="swiper-slide"><div class="gslider-image-slider-content-wrapper"><a href="#a"><img alt="Alt ${ index }"></a></div>${
				hasNames
					? `<span class="gslider-image-slider-door-name">Name ${ index }</span>`
					: ''
			}</div>`
	).join( '' ) }</div></div></div>`;
	wrapper = document.body.firstElementChild;
	slides = [ ...wrapper.querySelectorAll( '.swiper-slide' ) ];
	const listeners = {};
	const emit = ( name, ...args ) =>
		( listeners[ name ] ?? [] ).forEach( ( listener ) =>
			listener( ...( isOlder ? [] : [ swiper ] ), ...args )
		);
	swiper = {
		el: wrapper.querySelector( '.swiper' ),
		wrapperEl: wrapper.querySelector( '.swiper-wrapper' ),
		slides: isOlder ? olderSwiperList( slides ) : slides,
		progress: 0,
		activeIndex: 0,
		allowClick: true,
		on: ( name, listener ) => ( listeners[ name ] ??= [] ).push( listener ),
		emit,
		slideTo: jest.fn( ( index ) => {
			emit( 'setTransition', 500 );
			swiper.progress = index / ( count - 1 );
			swiper.activeIndex = index;
			emit( 'activeIndexChange' );
			emit( 'setTranslate' );
		} ),
	};
	bindUnfold( swiper );
};

const buttonOf = ( index ) =>
	slides[ index ].querySelector( '.gslider-image-slider-door' );
const boxOf = ( index ) =>
	slides[ index ].querySelector( '.gslider-image-slider-content-wrapper' );
const read = ( name ) =>
	slides.map( ( { style } ) =>
		Number( style.getPropertyValue( `--gslider-door-${ name }` ) )
	);
const openDoors = () =>
	slides.flatMap( ( slide, index ) =>
		buttonOf( index ).hidden && ! boxOf( index ).hasAttribute( 'inert' )
			? [ index ]
			: []
	);

beforeEach( () => {
	jest.useFakeTimers();
	build();
} );

afterEach( () => {
	jest.useRealTimers();
} );

describe( 'the settings', () => {
	it( 'keep the row in its place and leave the swipe to the phone', () => {
		const result = withRunningUnfold( settings, wrapper );
		expect( result.virtualTranslate ).toBe( true );
		expect( result.breakpoints ).toEqual( {
			0: { spaceBetween: 0, allowTouchMove: false },
			768: { spaceBetween: 10, allowTouchMove: true },
			1025: { spaceBetween: 20, allowTouchMove: true },
		} );
	} );

	it( 'keep the swipe off where it is off', () => {
		const { breakpoints } = withRunningUnfold(
			{ ...settings, allowTouchMove: false },
			wrapper
		);
		expect( breakpoints[ 1025 ].allowTouchMove ).toBe( false );
	} );

	it( 'are the same object for any other slider', () => {
		build( 3, 'is-mode-marquee' );
		expect( withRunningUnfold( settings, wrapper ) ).toBe( settings );
		expect( buttonOf( 1 ) ).toBeNull();
	} );
} );

describe( 'the doors', () => {
	it( 'start with the first one open', () => {
		expect( read( 'open' ) ).toEqual( [ 1, 0, 0, 0 ] );
		expect( read( 'shown' ) ).toEqual( [ 1, 1, 1, 0 ] );
		expect( slides[ 3 ].style.visibility ).toBe( 'hidden' );
		expect( openDoors() ).toEqual( [ 0 ] );
	} );

	it( 'follow a drag', () => {
		swiper.progress = 1.4 / 3;
		swiper.emit( 'setTranslate' );
		expect( read( 'open' ) ).toEqual( [ 0, 0.6, 0.4, 0 ] );
		expect( read( 'shown' ) ).toEqual( [ 0.6, 1, 1, 0.4 ] );
	} );

	it( 'open with an older Swiper, which also hears the end of a step', () => {
		build( 4, 'is-mode-unfold', true, true );
		const onEnd = jest.fn();
		swiper.wrapperEl.addEventListener( 'transitionend', onEnd );
		buttonOf( 1 ).click();
		expect( openDoors() ).toEqual( [ 1 ] );
		expect(
			swiper.wrapperEl.style.getPropertyValue( '--gslider-door-time' )
		).toBe( '500ms' );
		jest.advanceTimersByTime( 500 );
		expect( onEnd ).toHaveBeenCalledTimes( 1 );
	} );

	it( 'are buttons with a name', () => {
		expect( buttonOf( 1 ).getAttribute( 'role' ) ).toBe( 'button' );
		expect( buttonOf( 1 ).tabIndex ).toBe( 0 );
		expect( buttonOf( 1 ).getAttribute( 'aria-expanded' ) ).toBe( 'false' );
		expect( buttonOf( 1 ).getAttribute( 'aria-label' ) ).toBe( 'Name 1' );
		build( 4, 'is-mode-unfold', false );
		expect( buttonOf( 1 ).getAttribute( 'aria-label' ) ).toBe( 'Alt 1' );
		slides.forEach( ( slide ) => slide.querySelector( 'img' ).remove() );
		swiper.emit( 'destroy' );
		bindUnfold( swiper );
		expect( buttonOf( 1 ).getAttribute( 'aria-label' ) ).toBe( '2 / 4' );
	} );

	it( 'open with a press, and not at the end of a drag', () => {
		buttonOf( 2 ).click();
		expect( openDoors() ).toEqual( [ 2 ] );
		swiper.allowClick = false;
		buttonOf( 1 ).click();
		expect( openDoors() ).toEqual( [ 2 ] );
	} );

	it.each( [ 'Enter', ' ' ] )( 'open with the key %j', ( key ) => {
		buttonOf( 1 ).focus();
		expect( openDoors() ).toEqual( [ 0 ] );
		const event = new window.KeyboardEvent( 'keydown', {
			key,
			bubbles: true,
			cancelable: true,
		} );
		buttonOf( 1 ).dispatchEvent( event );
		expect( event.defaultPrevented ).toBe( true );
		expect( openDoors() ).toEqual( [ 1 ] );
		expect( document.activeElement ).toBe( slides[ 1 ] );
	} );

	it( 'keep the focus on another door', () => {
		buttonOf( 2 ).focus();
		swiper.slideTo( 1 );
		expect( document.activeElement ).toBe( buttonOf( 2 ) );
	} );

	it( 'keep the focus in the row when its door leaves', () => {
		build( 6 );
		bindUnfold( swiper );
		buttonOf( 1 ).focus();
		swiper.slideTo( 5 );
		expect( read( 'shown' )[ 1 ] ).toBe( 0 );
		expect( document.activeElement ).toBe( slides[ 5 ] );
	} );

	it( 'leave the focus of a press in the editor to the block', () => {
		wrapper.tabIndex = 0;
		// Not focus that came from the keyboard.
		const { Element } = window;
		const { matches } = Element.prototype;
		jest.spyOn( Element.prototype, 'matches' ).mockImplementation(
			function ( selector ) {
				return (
					selector !== ':focus-visible' &&
					matches.call( this, selector )
				);
			}
		);
		buttonOf( 1 ).focus();
		buttonOf( 1 ).click();
		expect( document.activeElement ).toBe( wrapper );
		jest.restoreAllMocks();
	} );

	it( 'hide the focus of a button from Swiper, which would open it', () => {
		const heard = jest.fn();
		swiper.el.addEventListener( 'focus', heard, true );
		buttonOf( 1 ).focus();
		expect( heard ).not.toHaveBeenCalled();
		boxOf( 0 ).querySelector( 'a' ).focus();
		expect( heard ).toHaveBeenCalledTimes( 1 );
	} );
} );

describe( 'the end of a move', () => {
	const ends = () => {
		const heard = jest.fn();
		swiper.wrapperEl.addEventListener( 'transitionend', heard );
		return heard;
	};

	it( 'is told once, after the speed', () => {
		const heard = ends();
		swiper.emit( 'setTransition', 500 );
		expect(
			swiper.wrapperEl.style.getPropertyValue( '--gslider-door-time' )
		).toBe( '500ms' );
		jest.advanceTimersByTime( 499 );
		expect( heard ).not.toHaveBeenCalled();
		jest.advanceTimersByTime( 5000 );
		expect( heard ).toHaveBeenCalledTimes( 1 );
	} );

	it( 'gives the doors another size at each step, so all start anew', () => {
		const step = ( speed ) => {
			swiper.emit( 'setTransition', speed );
			return swiper.wrapperEl.style.getPropertyValue(
				'--gslider-door-nudge'
			);
		};
		const sizes = [ step( 500 ), step( 500 ), step( 500 ) ];
		// Not the size of the last step, nor the one before it.
		expect( new Set( sizes ).size ).toBe( 3 );
		expect( step( 0 ) ).toBe( sizes[ 2 ] );
	} );

	it( 'is told for the last of two moves only', () => {
		const heard = ends();
		swiper.emit( 'setTransition', 500 );
		jest.advanceTimersByTime( 300 );
		swiper.emit( 'setTransition', 500 );
		jest.advanceTimersByTime( 5000 );
		expect( heard ).toHaveBeenCalledTimes( 1 );
	} );

	it( 'is not told without a move, or after the slider is gone', () => {
		const heard = ends();
		swiper.emit( 'setTransition', 0 );
		swiper.emit( 'setTransition', 500 );
		swiper.emit( 'destroy' );
		jest.advanceTimersByTime( 5000 );
		expect( heard ).not.toHaveBeenCalled();
	} );
} );

it( 'leaves the slides as they were', () => {
	swiper.slideTo( 2 );
	swiper.emit( 'destroy' );
	expect(
		wrapper.querySelectorAll( '.gslider-image-slider-door, [inert]' )
	).toHaveLength( 0 );
	slides.forEach( ( { style } ) => expect( style ).toHaveLength( 0 ) );
} );

it( 'counts no more doors than there are slides', () => {
	build( 2 );
	expect( read( 'shown' ) ).toEqual( [ 1, 1 ] );
	expect(
		swiper.wrapperEl.style.getPropertyValue( '--gslider-door-count' )
	).toBe( '2' );
	build( 1 );
	expect( read( 'open' ) ).toEqual( [ 1 ] );
} );

it( 'does nothing without a slide, as where all of them are hidden', () => {
	expect( () => build( 0 ) ).not.toThrow();
	expect( swiper.wrapperEl.hasAttribute( 'aria-live' ) ).toBe( false );
} );
