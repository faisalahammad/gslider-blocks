/**
 * Internal dependencies
 */
import { initAutoplayVideos } from '@Carousel/autoplayVideo';
import { putCaptionsAtTop } from '@Carousel/videoCaptions';
import { holdLoopingVideos, initLoopingVideos } from '../loopingVideos';

jest.mock( '@Carousel/autoplayVideo', () => ( {
	initAutoplayVideos: jest.fn(),
	prefersSaveData: jest.fn( () => false ),
} ) );

jest.mock( '@Carousel/videoCaptions', () => ( {
	putCaptionsAtTop: jest.fn(),
} ) );

const VIDEO = '<video class="gslider-autoplay-video"></video>';
const BUTTON = '<button class="gslider-play-pause"></button>';

const init = ( html ) => {
	const wrapper = document.createElement( 'div' );
	wrapper.innerHTML = `<div class="swiper">${ html }</div>`;
	initLoopingVideos( wrapper, wrapper.firstChild, () => 'Desktop' );
	return wrapper;
};

describe( 'the looping videos of a slider', () => {
	let sync;

	beforeEach( () => {
		sync = jest.fn();
		initAutoplayVideos.mockReset().mockReturnValue( { sync } );
	} );

	it( 'are bound once, with the wrapper and its slider', () => {
		const wrapper = init( VIDEO + BUTTON );
		initLoopingVideos( wrapper, wrapper.firstChild, () => 'Desktop' );
		expect( initAutoplayVideos ).toHaveBeenCalledTimes( 1 );
		expect( initAutoplayVideos ).toHaveBeenCalledWith(
			wrapper,
			wrapper.firstChild,
			{ allow: expect.any( Function ) }
		);
	} );

	it.each( [
		[ 'the button', VIDEO ],
		[ 'a video', BUTTON ],
	] )( 'are not bound without %s', ( name, html ) => {
		init( html );
		expect( initAutoplayVideos ).not.toHaveBeenCalled();
	} );

	it( 'stand still while they are held', () => {
		const wrapper = init( VIDEO + BUTTON );
		const { allow } = initAutoplayVideos.mock.calls[ 0 ][ 2 ];
		const answers = [ allow() ];
		sync.mockImplementation( () => answers.push( allow() ) );
		holdLoopingVideos( wrapper, true );
		holdLoopingVideos( wrapper, false );
		expect( answers ).toEqual( [ true, false, true ] );
	} );

	it( 'need none to be held', () => {
		expect( () =>
			holdLoopingVideos( document.createElement( 'div' ), true )
		).not.toThrow();
	} );
} );

describe( 'the captions of a looping video', () => {
	const slide = ( text = '' ) =>
		`<div class="swiper-slide"><video class="gslider-autoplay-video"><track></video>${ text }</div>`;
	const CAPTION = '<div class="gslider-image-slider-caption"></div>';

	const moved = ( position ) => {
		putCaptionsAtTop.mockClear();
		initAutoplayVideos.mockReset().mockReturnValue( { sync: () => {} } );
		const wrapper = document.createElement( 'div' );
		wrapper.className = position;
		wrapper.innerHTML = `<div class="swiper">${
			slide( CAPTION ) + slide() + BUTTON
		}</div>`;
		initLoopingVideos( wrapper, wrapper.firstChild, () => 'Desktop' );
		const tracks = [ ...wrapper.querySelectorAll( 'track' ) ];
		return putCaptionsAtTop.mock.calls.map( ( [ track ] ) =>
			tracks.indexOf( track )
		);
	};

	it.each( [ '', 'is-caption-hover' ] )(
		'go to the top under the caption of their slide (%p)',
		( position ) => expect( moved( position ) ).toEqual( [ 0 ] )
	);

	it.each( [ 'is-caption-below', 'is-caption-split' ] )(
		'stay where they are with %s',
		( position ) => expect( moved( position ) ).toEqual( [] )
	);

	it.each( [
		[ 'the upper one of a vertical slider', 10, 56, 14 ],
		[ 'one in the middle', 180, 226, 0 ],
		[ 'one outside, above the slider', -60, -14, 0 ],
		[ 'one that is off', 0, 0, 0 ],
	] )( 'start below an arrow: %s', ( name, top, bottom, expected ) => {
		moved( '' );
		const wrapper = document.createElement( 'div' );
		wrapper.innerHTML = `<div class="swiper">${
			slide( CAPTION ) + BUTTON
		}<div class="swiper-button-prev"></div></div>`;
		const place = ( element, box ) => {
			element.getBoundingClientRect = () => ( {
				...box,
				height: box.bottom - box.top,
			} );
		};
		place( wrapper.firstChild, { top: 100, bottom: 520 } );
		place( wrapper.querySelector( '.swiper-button-prev' ), {
			top: 100 + top,
			bottom: 100 + bottom,
		} );
		putCaptionsAtTop.mockClear();
		initLoopingVideos( wrapper, wrapper.firstChild, () => 'Desktop' );
		expect( putCaptionsAtTop.mock.calls[ 0 ][ 1 ]() ).toBe( expected );
	} );
} );
