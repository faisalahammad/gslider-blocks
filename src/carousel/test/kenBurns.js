/**
 * Internal dependencies
 */
import bindKenBurns from '../kenBurns';
import { olderSwiperList } from '../../test/helpers/olderSwiperList';

const ACTIVE = 'is-ken-burns-active';

const makeSwiper = ( params = {} ) => {
	const listeners = {};
	const slides = [ 0, 1, 2 ].map( () => document.createElement( 'div' ) );

	return {
		slides,
		activeIndex: 0,
		animating: false,
		destroyed: false,
		params: { slidesPerView: 1, ...params },
		touchEventsData: { isTouched: false },
		listeners,
		on: jest.fn( ( event, listener ) => {
			listeners[ event ] = [ ...( listeners[ event ] ?? [] ), listener ];
		} ),
		off: jest.fn( ( event, listener ) => {
			listeners[ event ] = listeners[ event ].filter(
				( bound ) => bound !== listener
			);
		} ),
		emit( event ) {
			( listeners[ event ] ?? [] ).forEach( ( listener ) => listener() );
		},
		goTo( index ) {
			this.activeIndex = index;
			this.emit( 'slideChange' );
		},
	};
};

const zooming = ( { slides } ) =>
	slides.flatMap( ( slide, index ) =>
		slide.classList.contains( ACTIVE ) ? [ index ] : []
	);

describe( 'bindKenBurns', () => {
	it( 'marks the active slide and removes a class left by an earlier Swiper', () => {
		const swiper = makeSwiper();
		swiper.slides[ 2 ].classList.add( ACTIVE );
		bindKenBurns( swiper );
		expect( zooming( swiper ) ).toEqual( [ 0 ] );
	} );

	it.each( [
		'slideChangeTransitionEnd',
		'slideResetTransitionEnd',
		'transitionEnd',
	] )( 'keeps the class on the leaving slide until %s', ( event ) => {
		const swiper = makeSwiper();
		bindKenBurns( swiper );
		swiper.goTo( 1 );
		expect( zooming( swiper ) ).toEqual( [ 0, 1 ] );
		swiper.emit( event );
		expect( zooming( swiper ) ).toEqual( [ 1 ] );
	} );

	it.each( [
		[ 'goes back slowly in a slide that stays in view', true, 1 ],
		[ 'just stops in a slide that is out of view', false, 0 ],
	] )( '%s', ( name, isVisible, count ) => {
		const swiper = makeSwiper();
		const [ slide ] = swiper.slides;
		const image = document.createElement( 'img' );
		image.style.transform = 'scale(1.1)';
		image.animate = jest.fn();
		slide.append( image );
		slide.classList.toggle( 'swiper-slide-visible', isVisible );
		slide.getAnimations = () => [
			{ animationName: 'gslider-ken-burns', effect: { target: image } },
			{ animationName: 'other', effect: { target: slide } },
		];
		bindKenBurns( swiper );
		swiper.goTo( 1 );
		swiper.emit( 'slideChangeTransitionEnd' );
		expect( zooming( swiper ) ).toEqual( [ 1 ] );
		expect( image.animate ).toHaveBeenCalledTimes( count );
	} );

	it( 'keeps both while a visitor holds the slides in the middle of a transition', () => {
		const swiper = makeSwiper();
		bindKenBurns( swiper );
		swiper.goTo( 1 );
		swiper.touchEventsData.isTouched = true;
		swiper.emit( 'slideChangeTransitionEnd' );
		expect( zooming( swiper ) ).toEqual( [ 0, 1 ] );
	} );

	it( 'cleans up after a drag that is let go with the slides in place', async () => {
		const swiper = makeSwiper();
		bindKenBurns( swiper );
		swiper.touchEventsData.isTouched = true;
		swiper.goTo( 1 );
		swiper.emit( 'touchEnd' );
		swiper.touchEventsData.isTouched = false;
		await Promise.resolve();
		expect( zooming( swiper ) ).toEqual( [ 1 ] );
	} );

	it( 'waits for the transition that letting go starts', async () => {
		const swiper = makeSwiper();
		bindKenBurns( swiper );
		swiper.goTo( 1 );
		swiper.emit( 'touchEnd' );
		swiper.animating = true;
		await Promise.resolve();
		expect( zooming( swiper ) ).toEqual( [ 0, 1 ] );
	} );

	it.each( [ 2, 3, 'auto' ] )(
		'marks no slide with %s slides per view',
		( slidesPerView ) => {
			const swiper = makeSwiper( { slidesPerView } );
			bindKenBurns( swiper );
			swiper.goTo( 1 );
			expect( zooming( swiper ) ).toEqual( [] );
		}
	);

	it( 'marks no slide with rows', () => {
		const swiper = makeSwiper( { grid: { rows: 2 } } );
		bindKenBurns( swiper );
		expect( zooming( swiper ) ).toEqual( [] );
		swiper.params.grid.rows = 1;
		swiper.emit( 'breakpoint' );
		expect( zooming( swiper ) ).toEqual( [ 0 ] );
	} );

	it( 'still zooms when the next slide peeks in', () => {
		const swiper = makeSwiper( { slidesPerView: 1.2 } );
		bindKenBurns( swiper );
		expect( zooming( swiper ) ).toEqual( [ 0 ] );
	} );

	it.each( [ 'breakpoint', 'resize' ] )(
		'follows the number of slides on %s',
		( event ) => {
			const swiper = makeSwiper( { slidesPerView: 2 } );
			bindKenBurns( swiper );
			swiper.params.slidesPerView = 1;
			swiper.emit( event );
			expect( zooming( swiper ) ).toEqual( [ 0 ] );
			swiper.params.slidesPerView = 2;
			swiper.emit( event );
			expect( zooming( swiper ) ).toEqual( [] );
		}
	);

	it( 'takes another class and another limit', () => {
		const swiper = makeSwiper( { slidesPerView: 2 } );
		bindKenBurns( swiper, { activeClass: 'zooms', maxSlidesPerView: 3 } );
		expect( swiper.slides[ 0 ].className ).toBe( 'zooms' );
	} );

	it( 'removes the class and every listener', () => {
		const swiper = makeSwiper();
		const unbind = bindKenBurns( swiper );
		swiper.goTo( 1 );
		unbind();
		expect( zooming( swiper ) ).toEqual( [] );
		expect( Object.values( swiper.listeners ).flat() ).toEqual( [] );
	} );

	it( 'removes the class after Swiper is destroyed', () => {
		const swiper = makeSwiper();
		const { slides } = swiper;
		const unbind = bindKenBurns( swiper );
		swiper.destroyed = true;
		swiper.slides = undefined;
		unbind();
		expect( zooming( { slides } ) ).toEqual( [] );
	} );

	it( 'marks the active slide of an older Swiper', () => {
		const swiper = makeSwiper();
		const { slides } = swiper;
		swiper.slides = olderSwiperList( slides );
		bindKenBurns( swiper );
		swiper.goTo( 1 );
		expect( slides[ 1 ].classList.contains( ACTIVE ) ).toBe( true );
	} );
} );
