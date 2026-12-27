import { bindCornerPress, keepNextInCorner } from '../cornerTransition';

/**
 * A slider with a stand-in for Swiper that keeps the row and the classes.
 *
 * @param {number} count   Number of slides.
 * @param {number} active  Place of the active one.
 * @param {Object} options Parameters that differ.
 * @param {string} style   Name of the transition.
 * @return {Object} The wrapper, Swiper and what was opened.
 */
const slider = ( count, active, options = {}, style = 'corner' ) => {
	document.body.innerHTML = `<div class="wrap" data-transition-style="${ style }"><div class="swiper"><div class="swiper-wrapper">${ Array.from(
		{ length: count },
		( _, i ) =>
			`<div class="swiper-slide" id="s${ i }"><a href="#open${ i }">x</a></div>`
	).join( '' ) }</div></div></div>`;
	const wrapper = document.querySelector( '.wrap' );
	const el = wrapper.querySelector( '.swiper' );
	const listeners = {};
	const swiper = {
		el,
		wrapperEl: el.firstElementChild,
		params: { effect: 'creative', loop: true, ...options },
		touchEventsData: {},
		allowClick: true,
		allowTouchMove: true,
		activeIndex: active,
		slideNext: jest.fn(),
		recalcSlides: () => {
			swiper.slides = [ ...swiper.wrapperEl.children ];
		},
		updateSlidesOffset: jest.fn(),
		slideTo: jest.fn( ( index ) => {
			swiper.activeIndex = index;
			swiper.slides.forEach( ( slide, i ) => {
				slide.classList.toggle( 'swiper-slide-active', i === index );
				// As Swiper does in a loop.
				slide.classList.toggle(
					'swiper-slide-next',
					i === ( index + 1 ) % swiper.slides.length
				);
			} );
		} ),
		on: ( event, listener ) => {
			listeners[ event ] = listener;
		},
	};
	el.swiper = swiper;
	swiper.recalcSlides();
	swiper.slideTo( active );
	swiper.slideTo.mockClear();
	const opened = jest.fn();
	return { wrapper, swiper, listeners, opened };
};

const order = ( { slides } ) => slides.map( ( { id } ) => id ).join( ' ' );

describe( 'bindCornerPress', () => {
	const press = ( { wrapper, opened }, slide, type = 'click' ) => {
		const unbind = bindCornerPress( wrapper );
		wrapper.addEventListener( 'click', opened, true );
		wrapper.addEventListener( 'auxclick', opened, true );
		const event = new window.MouseEvent( type, {
			bubbles: true,
			cancelable: true,
		} );
		document.querySelector( `#s${ slide } a` ).dispatchEvent( event );
		return { event, unbind };
	};

	it( 'goes to the small picture and opens nothing', () => {
		const test = slider( 3, 0 );
		const { event } = press( test, 1 );
		expect( test.swiper.slideNext ).toHaveBeenCalledTimes( 1 );
		expect( test.opened ).not.toHaveBeenCalled();
		expect( event.defaultPrevented ).toBe( true );
	} );

	it( 'opens nothing with the middle button either', () => {
		const test = slider( 3, 0 );
		const { event } = press( test, 1, 'auxclick' );
		expect( test.swiper.slideNext ).not.toHaveBeenCalled();
		expect( event.defaultPrevented ).toBe( true );
	} );

	it( 'takes no drag for a press', () => {
		const test = slider( 3, 0 );
		test.swiper.allowClick = false;
		press( test, 1 );
		expect( test.swiper.slideNext ).not.toHaveBeenCalled();
		expect( test.opened ).not.toHaveBeenCalled();
	} );

	it.each( [
		[ 'the large picture', [ 3, 0 ], 0 ],
		[ 'the first picture at the end of the row', [ 3, 2 ], 0 ],
		[ 'another transition', [ 3, 0, {}, 'push' ], 1 ],
		[ 'a slider that slides', [ 3, 0, { effect: 'slide' } ], 1 ],
	] )( 'leaves %s alone', ( name, settings, slide ) => {
		const test = slider( ...settings );
		const { event } = press( test, slide );
		expect( test.swiper.slideNext ).not.toHaveBeenCalled();
		expect( test.opened ).toHaveBeenCalled();
		expect( event.defaultPrevented ).toBe( false );
	} );

	it( 'can be unbound', () => {
		const test = slider( 3, 0 );
		press( test, 1 ).unbind();
		document.querySelector( '#s1 a' ).click();
		expect( test.swiper.slideNext ).toHaveBeenCalledTimes( 1 );
	} );
} );

describe( 'keepNextInCorner', () => {
	it.each( [
		[ 2, 0, 's0 s1' ],
		[ 2, 1, 's1 s0' ],
		[ 3, 0, 's0 s1 s2' ],
		[ 3, 1, 's1 s2 s0' ],
		[ 3, 2, 's2 s0 s1' ],
		[ 5, 2, 's0 s1 s2 s3 s4' ],
		[ 5, 3, 's1 s2 s3 s4 s0' ],
		[ 5, 4, 's2 s3 s4 s0 s1' ],
	] )( 'with %i slides and number %i active', ( count, active, row ) => {
		const { swiper } = slider( count, active );
		keepNextInCorner( swiper );
		expect( order( swiper ) ).toBe( row );
		expect( swiper.slides[ swiper.activeIndex ].id ).toBe( `s${ active }` );
	} );

	it.each( [
		[ 'without a loop', { loop: false }, 'corner' ],
		[ 'with another transition', {}, 'tilt' ],
		[ 'in a slider that slides', { effect: 'slide' }, 'corner' ],
	] )( 'moves nothing %s', ( name, options, style ) => {
		const { swiper } = slider( 3, 2, options, style );
		keepNextInCorner( swiper );
		expect( order( swiper ) ).toBe( 's0 s1 s2' );
	} );

	it( 'moves nothing while Swiper does or a finger holds the slide', () => {
		const { swiper, listeners } = slider( 3, 0 );
		keepNextInCorner( swiper );
		swiper.slideTo( 2 );
		listeners.beforeLoopFix();
		listeners.transitionEnd();
		expect( order( swiper ) ).toBe( 's0 s1 s2' );
		listeners.loopFix();
		swiper.touchEventsData.isTouched = true;
		listeners.transitionEnd();
		expect( order( swiper ) ).toBe( 's0 s1 s2' );
		swiper.touchEventsData.isTouched = false;
		listeners.transitionEnd();
		expect( order( swiper ) ).toBe( 's2 s0 s1' );
	} );

	it( 'goes on where a slider cannot be dragged, as in the canvas', () => {
		const { swiper, listeners } = slider( 3, 0 );
		keepNextInCorner( swiper );
		swiper.allowTouchMove = false;
		swiper.touchEventsData.isTouched = true;
		swiper.slideTo( 2 );
		listeners.transitionEnd();
		expect( order( swiper ) ).toBe( 's2 s0 s1' );
	} );

	it( 'moves nothing in an older Swiper, whose loop has copies', () => {
		const { swiper } = slider( 3, 2 );
		delete swiper.recalcSlides;
		expect( () => keepNextInCorner( swiper ) ).not.toThrow();
		expect( order( swiper ) ).toBe( 's0 s1 s2' );
	} );
} );
