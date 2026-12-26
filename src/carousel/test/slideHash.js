/**
 * Internal dependencies
 */
import { bindSlideHash, cleanSlideHash, revealHashedSlide } from '../slideHash';

/**
 * A stand-in Swiper. A loop has moved its last slide to the front.
 *
 * @param {Array}   hashes Hash of each slide, or null.
 * @param {boolean} loop   Whether it loops.
 */
const makeSwiper = ( hashes, loop = false ) => {
	const listeners = {};
	const slides = hashes.map( ( hash, index ) => {
		const slide = document.createElement( 'div' );
		if ( hash ) {
			slide.dataset.hash = hash;
		}
		slide.dataset.swiperSlideIndex = index;
		return slide;
	} );
	if ( loop ) {
		slides.unshift( slides.pop() );
	}
	const swiper = {
		slides,
		params: { loop },
		activeIndex: loop ? 1 : 0,
		on: ( event, listener ) => ( listeners[ event ] = listener ),
		emit: ( event ) => listeners[ event ]?.(),
		/**
		 * Swiper tells the change before the call returns.
		 *
		 * @param {number} index Position.
		 */
		slideTo: jest.fn( ( index ) => {
			swiper.activeIndex = index;
			swiper.emit( 'slideChange' );
		} ),
		// A loop moves in the next frame.
		slideToLoop: jest.fn( ( index ) =>
			window.requestAnimationFrame( () =>
				swiper.slideTo(
					slides.findIndex(
						( { dataset } ) =>
							dataset.swiperSlideIndex === String( index )
					)
				)
			)
		),
	};
	return swiper;
};

const HASHES = [ 'one', null, 'three', 'four' ];

let swiper;
let replaceState;

/**
 * Opens a page with a slider.
 *
 * @param {string}  hash   Hash of the address, with `#`.
 * @param {boolean} loop   Whether the slider loops.
 * @param {Array}   hashes Hash of each slide.
 */
const open = ( hash, loop, hashes = HASHES ) => {
	window.history.replaceState( { from: 'theme' }, '', `/page/?a=1${ hash }` );
	replaceState = jest.spyOn( window.history, 'replaceState' );
	swiper = makeSwiper( hashes, loop );
	bindSlideHash( swiper );
	nextFrame();
	return swiper;
};

const address = () => window.location.href.replace( /^.*\/page\//, '' );

/** What waits for the next frame. */
let frames;
const nextFrame = () => frames.splice( 0 ).forEach( ( run ) => run() );

beforeEach( () => {
	frames = [];
	jest.spyOn( window, 'requestAnimationFrame' ).mockImplementation( ( run ) =>
		frames.push( run )
	);
	jest.spyOn( window.history, 'pushState' );
} );

afterEach( () => {
	swiper?.emit( 'destroy' );
	jest.restoreAllMocks();
	window.history.replaceState( null, '', '/' );
} );

describe( 'cleaning a slide hash', () => {
	it.each( [
		[ '#My Photo 4!', 'my-photo-4' ],
		[ '--a__b--', 'a-b' ],
		[ 'my-photo-4', 'my-photo-4' ],
		[ '#!', '' ],
		[ '', '' ],
		[ undefined, '' ],
	] )( '%p becomes %p', ( value, expected ) => {
		expect( cleanSlideHash( value ) ).toBe( expected );
	} );
} );

describe( 'bindSlideHash', () => {
	it( 'opens the slide in the address, and leaves the address alone', () => {
		open( '#three' );
		expect( swiper.slideTo ).toHaveBeenCalledTimes( 1 );
		expect( swiper.slideTo ).toHaveBeenCalledWith( 2, 0 );
		expect( swiper.slideToLoop ).not.toHaveBeenCalled();
		expect( replaceState ).not.toHaveBeenCalled();
	} );

	it( 'counts columns with rows', () => {
		window.history.replaceState( null, '', '/page/#four' );
		swiper = makeSwiper( [ 'one', 'two', 'three', 'four' ] );
		swiper.params.grid = { rows: 2 };
		bindSlideHash( swiper );
		nextFrame();
		expect( swiper.slideTo ).toHaveBeenCalledWith( 1, 0 );
		expect( address() ).toBe( '#four' );
		swiper.slideTo( 0 );
		expect( address() ).toBe( '#one' );
		swiper.slideTo( 1 );
		expect( address() ).toBe( '#three' );
	} );

	it( 'opens it by its own number in a loop', () => {
		open( '#three', true );
		expect( swiper.slideToLoop ).toHaveBeenCalledWith( 2, 0 );
	} );

	it.each( [
		[ 'with', true ],
		[ 'without', false ],
	] )(
		'keeps the address %s a loop when another slide is active',
		( name, loop ) => {
			swiper = makeSwiper( HASHES, loop );
			window.history.replaceState( null, '', '/page/#four' );
			swiper.slideTo.mockImplementation( () => {
				swiper.activeIndex = 2;
				swiper.emit( 'slideChange' );
			} );
			bindSlideHash( swiper );
			nextFrame();
			expect( swiper.slideTo ).toHaveBeenCalledTimes( 1 );
			expect( address() ).toBe( '#four' );
			swiper.activeIndex = loop ? 1 : 0;
			swiper.emit( 'slideChange' );
			expect( address() ).toBe( '#one' );
		}
	);

	it.each( [ '', '#heading', '#null', '#Three' ] )(
		'moves nothing for the hash %p',
		( hash ) => {
			open( hash );
			expect( swiper.slideTo ).not.toHaveBeenCalled();
			expect( replaceState ).not.toHaveBeenCalled();
		}
	);

	it( 'writes the hash of the new slide once', () => {
		open( '' );
		swiper.activeIndex = 2;
		swiper.emit( 'slideChange' );
		swiper.emit( 'slideChange' );
		expect( replaceState ).toHaveBeenCalledTimes( 1 );
		expect( address() ).toBe( '?a=1#three' );
		expect( window.history.state ).toEqual( { from: 'theme' } );
		expect( window.history.pushState ).not.toHaveBeenCalled();
	} );

	it( 'removes only its own hash at a slide without one', () => {
		open( '#three' );
		swiper.activeIndex = 1;
		swiper.emit( 'slideChange' );
		expect( address() ).toBe( '?a=1' );

		window.history.replaceState( null, '', '#heading' );
		swiper.emit( 'slideChange' );
		expect( address() ).toBe( '?a=1#heading' );
	} );

	it( 'follows a link to one of its slides, until it is destroyed', () => {
		open( '' );
		const go = ( hash ) => {
			window.history.replaceState( null, '', hash );
			window.dispatchEvent( new window.Event( 'hashchange' ) );
		};
		go( '#four' );
		expect( swiper.slideTo ).toHaveBeenLastCalledWith( 3, undefined );
		go( '#heading' );
		expect( swiper.slideTo ).toHaveBeenCalledTimes( 1 );
		swiper.emit( 'destroy' );
		go( '#one' );
		expect( swiper.slideTo ).toHaveBeenCalledTimes( 1 );
		expect( window.history.pushState ).not.toHaveBeenCalled();
	} );
} );

describe( 'revealHashedSlide', () => {
	const reveal = ( hash, { type = 'navigate', isReduced = false } = {} ) => {
		window.matchMedia = () => ( { matches: isReduced } );
		window.performance.getEntriesByType = () => [ { type } ];
		window.history.replaceState( null, '', `/page/${ hash }` );
		const container = document.createElement( 'div' );
		container.scrollIntoView = jest.fn();
		revealHashedSlide( makeSwiper( HASHES ), container );
		return container.scrollIntoView.mock.calls;
	};

	it( 'scrolls once to a slider whose slide is in the address', () => {
		expect( reveal( '#three' ) ).toEqual( [
			[ { block: 'center', behavior: 'smooth' } ],
		] );
		expect( reveal( '#three', { isReduced: true } ) ).toEqual( [
			[ { block: 'center', behavior: 'instant' } ],
		] );
	} );

	it( 'does not scroll for another hash, a reload or the way back', () => {
		expect( reveal( '' ) ).toEqual( [] );
		expect( reveal( '#heading' ) ).toEqual( [] );
		expect( reveal( '#three', { type: 'reload' } ) ).toEqual( [] );
		expect( reveal( '#three', { type: 'back_forward' } ) ).toEqual( [] );
	} );
} );
