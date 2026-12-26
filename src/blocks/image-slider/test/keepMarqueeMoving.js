/**
 * Internal dependencies
 */
import holdWhileEditing from '../../../carousel/editorHold';
import keepMarqueeMoving from '../keepMarqueeMoving';

jest.mock( '../../../carousel/editorHold', () => jest.fn() );

let swiper;
let transitions;
let stop;

beforeEach( () => {
	jest.useFakeTimers();
	holdWhileEditing.mockClear();
	transitions = [];
	swiper = {
		autoplay: { running: true },
		animating: true,
		realIndex: 1,
		wrapperEl: { getAnimations: () => transitions },
	};
	stop = keepMarqueeMoving( swiper );
} );

afterEach( () => {
	stop();
	jest.useRealTimers();
} );

const calls = () => holdWhileEditing.mock.calls.map( ( [ , hold ] ) => hold );

describe( 'a marquee in the editor', () => {
	it( 'starts again when a step has lost its transition', () => {
		jest.advanceTimersByTime( 1000 );
		expect( calls() ).toEqual( [ true, false ] );
	} );

	it( 'is left alone while it moves, is held, or waits after a step', () => {
		transitions = [ {} ];
		jest.advanceTimersByTime( 1500 );
		transitions = [];
		swiper.autoplay.running = false;
		jest.advanceTimersByTime( 1500 );
		swiper.autoplay.running = true;
		swiper.animating = false;
		jest.advanceTimersByTime( 1500 );
		expect( calls() ).toEqual( [] );
	} );

	it( 'is left alone in the frame between two steps', () => {
		jest.advanceTimersByTime( 500 );
		swiper.realIndex = 2;
		jest.advanceTimersByTime( 500 );
		expect( calls() ).toEqual( [] );
	} );

	it( 'is not looked at after the end', () => {
		stop();
		jest.advanceTimersByTime( 1500 );
		expect( calls() ).toEqual( [] );
	} );
} );
