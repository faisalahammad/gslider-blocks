/**
 * Internal dependencies
 */
import { applyMarquee, marqueeSpeedOf } from '../marquee';

const breakpoint = ( slidesPerView, extra ) => ( {
	slidesPerView,
	spaceBetween: 10,
	speed: 800,
	autoplay: { delay: 3000 },
	navigation: { enabled: true },
	pagination: { enabled: true },
	...extra,
} );

// A standard slider, with the columns of the PHP test of the marquee.
const standard = ( extra ) => ( {
	effect: 'fade',
	breakpoints: {
		0: breakpoint( 2 ),
		768: breakpoint( 3 ),
		1025: breakpoint( 5 ),
	},
	loop: false,
	autoplay: {
		pauseOnMouseEnter: false,
		disableOnInteraction: true,
		stopOnLastSlide: true,
	},
	allowTouchMove: true,
	navigation: { enabled: true, nextEl: '.next', prevEl: '.prev' },
	pagination: { enabled: true, el: '.dots', clickable: true },
	...extra,
} );

const marqueeBreakpoint = ( slidesPerView, speed ) => ( {
	slidesPerView,
	spaceBetween: 10,
	speed,
	autoplay: { delay: 0 },
	navigation: { enabled: false },
	pagination: { enabled: false },
} );

const speeds = ( Desktop, Tablet = Desktop, Mobile = Desktop ) => ( {
	Desktop,
	Tablet,
	Mobile,
} );

describe( 'marqueeSpeedOf', () => {
	it( 'keeps whole milliseconds, also from text', () => {
		expect(
			marqueeSpeedOf( { Desktop: 9000, Tablet: '7000', Mobile: 1500.6 } )
		).toEqual( speeds( 9000, 7000, 1501 ) );
	} );

	it( 'keeps to the limits of the control', () => {
		expect(
			marqueeSpeedOf( { Desktop: 499, Tablet: 90000, Mobile: -5 } )
		).toEqual( speeds( 500, 30000, 500 ) );
	} );

	it.each( [
		undefined,
		null,
		{},
		'fast',
		{ Desktop: 'fast', Tablet: '', Mobile: null },
		{ Desktop: NaN, Tablet: Infinity, Mobile: {} },
	] )( 'takes 6000 for %j', ( value ) => {
		expect( marqueeSpeedOf( value ) ).toEqual( speeds( 6000 ) );
	} );
} );

describe( 'applyMarquee', () => {
	it( 'gives what the PHP builder gives a marquee', () => {
		expect( applyMarquee( standard(), speeds( 9000 ) ) ).toEqual( {
			effect: 'slide',
			freeMode: { enabled: true, momentum: false },
			loop: true,
			allowTouchMove: false,
			speed: 9000,
			autoplay: {
				delay: 0,
				disableOnInteraction: false,
				pauseOnMouseEnter: false,
			},
			breakpoints: {
				0: marqueeBreakpoint( 2, 9000 ),
				768: marqueeBreakpoint( 3, 9000 ),
				1025: marqueeBreakpoint( 5, 9000 ),
			},
			navigation: { enabled: false },
			pagination: { enabled: false },
		} );
	} );

	it( 'has a speed for each device', () => {
		const { speed, breakpoints } = applyMarquee(
			standard(),
			speeds( 9000, 6000, 3000 )
		);
		expect( speed ).toBe( 9000 );
		expect( breakpoints[ 1025 ].speed ).toBe( 9000 );
		expect( breakpoints[ 768 ].speed ).toBe( 6000 );
		expect( breakpoints[ 0 ].speed ).toBe( 3000 );
	} );

	it( 'leaves everything else out of a breakpoint', () => {
		const { breakpoints } = applyMarquee(
			standard( {
				breakpoints: {
					0: breakpoint( 2, { loop: false, rewind: true } ),
					768: breakpoint( 3, { grid: { rows: 2 } } ),
					1025: breakpoint( 5, {
						slidesPerGroup: 5,
						direction: 'vertical',
					} ),
				},
			} ),
			speeds( 9000 )
		);
		expect( breakpoints ).toEqual( {
			0: marqueeBreakpoint( 2, 9000 ),
			768: marqueeBreakpoint( 3, 9000 ),
			1025: marqueeBreakpoint( 5, 9000 ),
		} );
	} );

	it( 'removes what a marquee cannot have', () => {
		const result = applyMarquee(
			standard( {
				direction: 'vertical',
				rewind: true,
				centeredSlides: true,
				grid: { rows: 2 },
				slidesPerGroup: 2,
				thumbs: { swiper: '.thumbs' },
				fadeEffect: { crossFade: true },
				autoHeight: true,
				keyboard: { enabled: true },
				mousewheel: true,
			} ),
			speeds( 9000 )
		);
		expect( result ).toEqual( applyMarquee( standard(), speeds( 9000 ) ) );
		expect( Object.keys( result ) ).not.toContain( 'direction' );
	} );

	it( 'passes every other option on', () => {
		const on = { init: () => {} };
		expect(
			applyMarquee( standard( { on, a11y: false } ), speeds( 9000 ) )
		).toMatchObject( { on, a11y: false } );
	} );

	it( 'keeps the hover pause and the direction of the autoplay', () => {
		expect(
			applyMarquee(
				standard( {
					autoplay: {
						delay: 3000,
						pauseOnMouseEnter: true,
						reverseDirection: true,
					},
				} ),
				speeds( 9000 )
			).autoplay
		).toEqual( {
			delay: 0,
			disableOnInteraction: false,
			pauseOnMouseEnter: true,
			reverseDirection: true,
		} );
	} );

	it( 'runs also when the slider has no autoplay', () => {
		const { autoplay, breakpoints } = applyMarquee(
			standard( {
				autoplay: false,
				breakpoints: { 0: breakpoint( 2, { autoplay: false } ) },
			} ),
			speeds( 9000 )
		);
		expect( autoplay ).toEqual( { delay: 0, disableOnInteraction: false } );
		expect( breakpoints[ 0 ].autoplay ).toEqual( { delay: 0 } );
	} );

	it( 'does not change its input', () => {
		const settings = standard( { rewind: true } );
		applyMarquee( settings, speeds( 9000 ) );
		expect( settings ).toEqual( standard( { rewind: true } ) );
	} );
} );
