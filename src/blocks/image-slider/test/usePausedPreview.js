/**
 * External dependencies
 */
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';

/**
 * Internal dependencies
 */
import usePausedPreview from '../usePausedPreview';

/** What the hook returned last. */
let preview;
let swiperRef;
let root;

const Block = ( { hasButton, isHeld } ) => {
	preview = usePausedPreview( swiperRef, hasButton, isHeld );
	return null;
};
const render = ( hasButton = true, isHeld = false ) =>
	act( () => root.render( createElement( Block, { hasButton, isHeld } ) ) );
const press = () => act( () => preview.toggle() );

const newSwiper = ( running ) => {
	const autoplay = {
		running,
		start: jest.fn( () => ( autoplay.running = true ) ),
		stop: jest.fn( () => ( autoplay.running = false ) ),
	};
	return {
		autoplay,
		params: { autoplay: {} },
		el: document.createElement( 'div' ),
	};
};

beforeEach( () => {
	global.IS_REACT_ACT_ENVIRONMENT = true;
	swiperRef = { current: newSwiper( true ) };
	root = createRoot( document.createElement( 'div' ) );
	render();
} );

afterEach( () => {
	act( () => root.unmount() );
	delete global.IS_REACT_ACT_ENVIRONMENT;
} );

describe( 'the play/pause button in the editor', () => {
	it( 'stops the preview and starts it again', () => {
		const { autoplay } = swiperRef.current;
		press();
		expect( preview.isPaused ).toBe( true );
		expect( autoplay.running ).toBe( false );
		press();
		expect( preview.isPaused ).toBe( false );
		expect( autoplay.running ).toBe( true );
	} );

	it( 'starts no slider that did not move', () => {
		swiperRef.current = newSwiper( false );
		const { autoplay } = swiperRef.current;
		press();
		expect( preview.isPaused ).toBe( true );
		press();
		expect( preview.isPaused ).toBe( false );
		expect( autoplay.stop ).not.toHaveBeenCalled();
		expect( autoplay.start ).not.toHaveBeenCalled();
	} );

	it( 'plays again when the slider is created again', () => {
		press();
		swiperRef.current = newSwiper( true );
		act( () => preview.reset() );
		expect( preview.isPaused ).toBe( false );
		press();
		expect( swiperRef.current.autoplay.running ).toBe( false );
	} );

	it( 'plays again when the button is turned off', () => {
		press();
		render( false );
		expect( preview.isPaused ).toBe( false );
		expect( swiperRef.current.autoplay.running ).toBe( true );
	} );

	it( 'works without a slider', () => {
		swiperRef.current = null;
		press();
		press();
		expect( preview.isPaused ).toBe( false );
	} );
} );

describe( 'a preview that is held while its block is selected', () => {
	const isRunning = () => swiperRef.current.autoplay.running;

	it( 'stands still and shows play, then goes on', () => {
		render( true, true );
		expect( preview.isPaused ).toBe( true );
		expect( isRunning() ).toBe( false );
		render( true, false );
		expect( preview.isPaused ).toBe( false );
		expect( isRunning() ).toBe( true );
	} );

	it( 'stays paused after the hold when it was paused before', () => {
		press();
		render( true, true );
		render( true, false );
		expect( preview.isPaused ).toBe( true );
		expect( isRunning() ).toBe( false );
		press();
		expect( isRunning() ).toBe( true );
	} );

	it( 'is held again when a changed setting creates the slider again', () => {
		render( true, true );
		press();
		expect( isRunning() ).toBe( true );
		swiperRef.current = newSwiper( true );
		act( () => preview.reset() );
		expect( preview.isPaused ).toBe( true );
		expect( isRunning() ).toBe( false );
	} );

	it( 'stays held when the button is turned off', () => {
		render( true, true );
		render( false, true );
		expect( isRunning() ).toBe( false );
	} );

	it( 'stays still after the press on Pause that selected the block', () => {
		act( () => preview.press() );
		render( true, true );
		act( () => preview.toggle( { detail: 1 } ) );
		expect( isRunning() ).toBe( false );

		act( () => preview.press() );
		act( () => preview.toggle( { detail: 1 } ) );
		expect( isRunning() ).toBe( true );
	} );

	it( 'stops a marquee after the steps it had asked for', () => {
		jest.useFakeTimers();
		const swiper = newSwiper( true );
		const wrapper = document.createElement( 'div' );
		wrapper.className = 'is-mode-marquee';
		wrapper.append( swiper.el );
		Object.assign( swiper, {
			wrapperEl: swiper.el,
			animating: false,
			realIndex: 0,
			isHorizontal: () => true,
			setTransition: jest.fn(),
			setTranslate: jest.fn(),
		} );
		window.DOMMatrix = class {
			m41 = -40;
		};
		swiperRef.current = swiper;
		// What Swiper does without a delay between two steps.
		const step = () => {
			swiper.animating = true;
			swiper.realIndex++;
		};
		window.requestAnimationFrame( () => {
			step();
			window.requestAnimationFrame( step );
		} );
		render( true, true );
		expect( preview.isPaused ).toBe( true );
		act( () => jest.advanceTimersByTime( 100 ) );
		expect( isRunning() ).toBe( false );
		expect( swiper.animating ).toBe( false );
		expect( swiper.setTranslate ).toHaveBeenLastCalledWith( -40 );

		// Let go before the stop: it goes on.
		render( true, false );
		press();
		press();
		act( () => jest.advanceTimersByTime( 100 ) );
		expect( isRunning() ).toBe( true );
		delete window.DOMMatrix;
		jest.useRealTimers();
	} );

	it( 'runs with the keyboard, whatever was pressed before', () => {
		act( () => preview.press() );
		render( true, true );
		act( () => preview.toggle( { detail: 0 } ) );
		expect( isRunning() ).toBe( true );
	} );
} );
