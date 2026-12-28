/**
 * Internal dependencies
 */
import { bindRise, prepareRise, withRunningRise } from '../rise';
import { isVertical } from '../vertical';

const onDevices = ( value ) => ( {
	Desktop: value,
	Tablet: value,
	Mobile: value,
} );

describe( 'The effect Rise', () => {
	it( 'runs as a stack of slides with moving pictures', () => {
		expect( withRunningRise( { effect: 'rise', speed: 900 } ) ).toEqual( {
			effect: 'creative',
			creativeEffect: { perspective: false },
			speed: 900,
			parallax: { enabled: true },
		} );
		const other = { effect: 'fade' };
		expect( withRunningRise( other ) ).toBe( other );
	} );

	it( 'marks the picture of every slide, and nothing else', () => {
		const slider = document.createElement( 'div' );
		slider.innerHTML =
			'<div class="gslider-image-item"><a><img></a><div class="gslider-image-tooltip"></div></div>'.repeat(
				3
			);
		const marked = () =>
			[ ...slider.querySelectorAll( '[data-swiper-parallax-y]' ) ].map(
				( { nodeName } ) => nodeName
			);
		prepareRise( slider, true );
		expect( marked() ).toEqual( [ 'A', 'A', 'A' ] );

		// The next effect of the editor starts from clean slides.
		slider.querySelector( 'a' ).style.transform = 'translate3d(0, 100%, 0)';
		prepareRise( slider, false );
		expect( marked() ).toEqual( [] );
		expect( slider.querySelector( 'a' ).style.transform ).toBe( '' );
	} );

	it.each( [
		[ 'is-effect-rise', false, 1 ],
		[ 'is-effect-rise', true, 1 ],
		[ 'is-effect-curtain', false, 0 ],
	] )(
		'tells the end of a move: %s, older Swiper: %s',
		( effect, isOlder, times ) => {
			jest.useFakeTimers();
			document.body.innerHTML = `<div class="${ effect }"><div class="swiper"><div class="swiper-wrapper"></div></div></div>`;
			const wrapperEl = document.querySelector( '.swiper-wrapper' );
			const ended = jest.fn();
			wrapperEl.addEventListener( 'transitionend', ended );
			const listeners = {};
			const swiper = {
				el: document.querySelector( '.swiper' ),
				wrapperEl,
				on: ( name, listener ) => ( listeners[ name ] = listener ),
			};
			const emit = ( name, ...args ) =>
				listeners[ name ]?.(
					...( isOlder ? [] : [ swiper ] ),
					...args
				);
			bindRise( swiper );

			emit( 'setTransition', 900 );
			jest.advanceTimersByTime( 899 );
			expect( ended ).not.toHaveBeenCalled();
			jest.advanceTimersByTime( 1 );
			expect( ended ).toHaveBeenCalledTimes( times );

			// A finger takes the picture, or the slider ends.
			emit( 'setTransition', 900 );
			emit( 'setTransition', 0 );
			jest.runAllTimers();
			expect( ended ).toHaveBeenCalledTimes( times );
			emit( 'setTransition', 900 );
			emit( 'destroy' );
			jest.runAllTimers();
			expect( ended ).toHaveBeenCalledTimes( times );
			jest.useRealTimers();
		}
	);

	it( 'does not go up and down', () => {
		expect(
			isVertical( {
				carouselDirection: 'vertical',
				carouselEffect: 'rise',
				carouselPerColumn: onDevices( 1 ),
			} )
		).toBe( false );
	} );
} );
