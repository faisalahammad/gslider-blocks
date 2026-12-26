/**
 * Internal dependencies
 */
import { initAutoplayVideos } from '@Carousel/autoplayVideo';
import { holdLoopingVideos, initLoopingVideos } from '../loopingVideos';

jest.mock( '@Carousel/autoplayVideo', () => ( {
	initAutoplayVideos: jest.fn(),
	prefersSaveData: jest.fn( () => false ),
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
