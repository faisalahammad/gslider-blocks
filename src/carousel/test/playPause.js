/**
 * The play/pause button at the end of an autoplay that stops there.
 */
import getMotionControl from '../motionControl';
import initPlayPause from '../playPause';

let mediaChange;

beforeEach( () => {
	window.matchMedia = () => ( {
		matches: false,
		addEventListener: ( name, callback ) => {
			mediaChange = callback;
		},
	} );
} );

const makeSwiper = ( { params, ...rest } = {} ) => {
	const listeners = {};
	const swiper = {
		autoplay: { running: true, start: jest.fn(), stop: jest.fn() },
		params: { autoplay: { stopOnLastSlide: true }, ...params },
		slides: [ 1, 2, 3 ],
		isBeginning: false,
		isEnd: false,
		slideTo: jest.fn(),
		on: ( name, callback ) => {
			listeners[ name ] = callback;
		},
		emit: ( name, ...args ) => listeners[ name ]?.( swiper, ...args ),
		listeners,
		...rest,
	};
	return swiper;
};

const bind = ( swiper, options = { showsEnd: true } ) => {
	document.body.innerHTML =
		'<div class="wrapper"><div class="swiper"><button class="gslider-play-pause" aria-label="Pause" data-label-pause="Pause" data-label-play="Play"></button></div></div>';
	const wrapper = document.querySelector( '.wrapper' );
	const swiperEl = document.querySelector( '.swiper' );
	swiperEl.swiper = swiper;
	initPlayPause( wrapper, options );
	const button = document.querySelector( 'button' );
	return {
		button,
		swiperEl,
		state: () => [
			button.getAttribute( 'aria-label' ),
			wrapper.classList.contains( 'is-paused' ),
		],
	};
};

const PLAYS = [ 'Pause', false ];
const STANDS = [ 'Play', true ];

const reachEnd = ( swiper, edge = 'isEnd' ) => {
	swiper[ edge ] = true;
	swiper.emit( 'autoplayTimeLeft', 500 );
	swiper.emit( 'autoplayTimeLeft', -10 );
};

describe( 'initPlayPause at the last slide', () => {
	it( 'offers to play when the time of the last slide is over', () => {
		const swiper = makeSwiper();
		const { state } = bind( swiper );
		swiper.emit( 'autoplayTimeLeft', -10 );
		expect( state() ).toEqual( PLAYS );

		swiper.isEnd = true;
		swiper.emit( 'autoplayTimeLeft', 500 );
		expect( state() ).toEqual( PLAYS );

		swiper.emit( 'autoplayTimeLeft', -10 );
		expect( state() ).toEqual( STANDS );
	} );

	it( 'starts again from the first slide with one press', () => {
		const swiper = makeSwiper();
		const { button, state } = bind( swiper );
		reachEnd( swiper );
		button.click();
		expect( swiper.autoplay.start ).toHaveBeenCalledTimes( 1 );
		expect( swiper.slideTo ).toHaveBeenCalledWith( 0 );
		expect( state() ).toEqual( PLAYS );
	} );

	it( 'starts from the other side in reverse', () => {
		const swiper = makeSwiper( {
			params: {
				autoplay: { stopOnLastSlide: true, reverseDirection: true },
			},
		} );
		const { button, state } = bind( swiper );
		reachEnd( swiper );
		expect( state() ).toEqual( PLAYS );
		swiper.isEnd = false;
		reachEnd( swiper, 'isBeginning' );
		expect( state() ).toEqual( STANDS );
		button.click();
		expect( swiper.slideTo ).toHaveBeenCalledWith( 2 );
	} );

	it( 'starts from the first slide when the visitor paused on the last', () => {
		const swiper = makeSwiper();
		const { button } = bind( swiper );
		swiper.isEnd = true;
		button.click();
		expect( swiper.slideTo ).not.toHaveBeenCalled();
		button.click();
		expect( swiper.slideTo ).toHaveBeenCalledWith( 0 );
	} );

	it( 'goes on from a slide in the middle', () => {
		const swiper = makeSwiper();
		const { button } = bind( swiper );
		button.click();
		button.click();
		expect( swiper.autoplay.start ).toHaveBeenCalledTimes( 1 );
		expect( swiper.slideTo ).not.toHaveBeenCalled();
	} );

	it( 'offers to pause when the visitor goes back, which moves on', () => {
		const swiper = makeSwiper();
		const { state } = bind( swiper );
		reachEnd( swiper );
		swiper.isEnd = false;
		swiper.emit( 'fromEdge' );
		expect( state() ).toEqual( PLAYS );
	} );

	it( 'stays paused when the visitor goes back after a press', () => {
		const swiper = makeSwiper();
		const { button, state } = bind( swiper );
		swiper.isEnd = true;
		button.click();
		swiper.isEnd = false;
		swiper.emit( 'fromEdge' );
		expect( state() ).toEqual( STANDS );
	} );

	it.each( [ 'focus', 'offscreen', 'lightbox', 'video' ] )(
		'does not change for a wait: %s',
		( reason ) => {
			const swiper = makeSwiper();
			const { state, swiperEl } = bind( swiper );
			const motion = getMotionControl( swiperEl, false );
			swiper.isEnd = true;
			motion.hold( reason );
			expect( state() ).toEqual( PLAYS );
			motion.release( reason );
			expect( state() ).toEqual( PLAYS );

			swiper.emit( 'autoplayTimeLeft', -10 );
			motion.hold( reason );
			motion.release( reason );
			expect( state() ).toEqual( STANDS );
		}
	);

	it.each( [
		[ 'a loop', { params: { loop: true } } ],
		[ 'rewind', { params: { rewind: true } } ],
		[ 'no stop at the end', { params: { autoplay: {} } } ],
		[ 'all slides in view', { isBeginning: true } ],
	] )( 'does not change with %s', ( name, options ) => {
		const base = makeSwiper();
		const swiper = makeSwiper( {
			...options,
			params: { ...base.params, ...options.params },
		} );
		const { button, state } = bind( swiper );
		reachEnd( swiper );
		expect( state() ).toEqual( PLAYS );
		button.click();
		button.click();
		expect( swiper.slideTo ).not.toHaveBeenCalled();
	} );

	it( 'follows the new Swiper after reduced motion', () => {
		const swiper = makeSwiper();
		const { button, state, swiperEl } = bind( swiper );
		reachEnd( swiper );
		mediaChange( { matches: true } );
		expect( button.hidden ).toBe( true );
		expect( state() ).toEqual( PLAYS );

		const next = makeSwiper();
		swiperEl.swiper = next;
		mediaChange( { matches: false } );
		expect( button.hidden ).toBe( false );
		reachEnd( next );
		expect( state() ).toEqual( STANDS );
		button.click();
		expect( next.slideTo ).toHaveBeenCalledWith( 0 );
	} );

	it( 'listens to nothing unless the block asks for it', () => {
		const swiper = makeSwiper();
		const { button, state } = bind( swiper, {} );
		expect( swiper.listeners ).toEqual( {} );
		swiper.isEnd = true;
		button.click();
		button.click();
		expect( state() ).toEqual( PLAYS );
		expect( swiper.autoplay.start ).toHaveBeenCalledTimes( 1 );
		expect( swiper.slideTo ).not.toHaveBeenCalled();
	} );
} );
