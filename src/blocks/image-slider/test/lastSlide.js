/**
 * The switches for the end of the slider turn each other off.
 */

/**
 * Internal dependencies
 */
import { setLoop, setRewind, setStopOnLastSlide } from '../lastSlide';

describe( 'the switches for the last slide', () => {
	it( 'turns the loop and the stop off for rewind', () => {
		expect( setRewind( true ) ).toEqual( {
			rewind: true,
			infiniteLoop: false,
			stopOnLastSlide: false,
		} );
	} );

	it( 'turns rewind off for the loop', () => {
		expect( setLoop( true ) ).toEqual( {
			infiniteLoop: true,
			rewind: false,
		} );
	} );

	it( 'turns the loop and rewind off for the stop, which needs autoplay', () => {
		expect( setStopOnLastSlide( true ) ).toEqual( {
			stopOnLastSlide: true,
			infiniteLoop: false,
			rewind: false,
			autoplay: true,
			showPlayPause: true,
		} );
	} );

	it( 'changes nothing else when a switch is turned off', () => {
		expect( setRewind( false ) ).toEqual( { rewind: false } );
		expect( setLoop( false ) ).toEqual( { infiniteLoop: false } );
		expect( setStopOnLastSlide( false ) ).toEqual( {
			stopOnLastSlide: false,
		} );
	} );
} );
