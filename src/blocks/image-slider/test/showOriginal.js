/**
 * Internal dependencies
 */
import showOriginal, { slideAt } from '../showOriginal';

// Two slides and their copies, 100 px wide, two and a half in view.
const swiperAt = ( order, translate, rtlTranslate = false ) => {
	document.body.innerHTML = `<div>${ order
		.map(
			( index ) =>
				`<div data-swiper-slide-index="${ index }"><button></button></div>`
		)
		.join( '' ) }</div>`;
	const wrapperEl = document.body.firstChild;
	const swiper = {
		wrapperEl,
		slides: [ ...wrapperEl.children ],
		slidesGrid: order.map( ( index, place ) => place * 100 ),
		translate,
		rtlTranslate,
		params: { a11y: { scrollOnFocus: true } },
		update: jest.fn(),
		slideTo: jest.fn(),
		setTranslate: jest.fn(),
	};
	swiper.slides.forEach( ( slide, place ) => {
		slide.getBoundingClientRect = () => ( {
			left: place * 100 + translate,
			right: place * 100 + 100 + translate,
		} );
	} );
	return swiper;
};
const order = ( { wrapperEl } ) =>
	[ ...wrapperEl.children ].map( ( { dataset } ) =>
		Number( dataset.swiperSlideIndex )
	);

it( 'tells the slide under the pointer', () => {
	const swiper = swiperAt( [ 2, 3, 0, 1 ], -130 );
	expect( slideAt( swiper, 10 ) ).toBe( 3 );
	expect( slideAt( swiper, 80 ) ).toBe( 0 );
	expect( slideAt( swiper, 900 ) ).toBe( -1 );
} );

it( 'puts the slide in the place of its copy', () => {
	// In view: the rest of 3, then 0 and 1. The pointer is on 3, a copy of 1.
	const swiper = swiperAt( [ 2, 3, 0, 1 ], -130 );
	showOriginal( swiper, 3, 1 );
	expect( order( swiper ) ).toEqual( [ 1, 2, 3, 0 ] );
	expect( swiper.slideTo ).toHaveBeenCalledWith( 0, 0, false, true );
	expect( swiper.setTranslate ).toHaveBeenCalledWith( -30 );
} );

it( 'does so in a right-to-left page', () => {
	const swiper = swiperAt( [ 0, 1, 2, 3 ], 230, true );
	showOriginal( swiper, 2, 0 );
	expect( order( swiper ) ).toEqual( [ 0, 1, 2, 3 ] );
	expect( swiper.setTranslate ).toHaveBeenCalledWith( -30 );
} );

it( 'keeps the focus on a button of a slide', () => {
	const swiper = swiperAt( [ 0, 1, 2, 3 ], -100 );
	const button = swiper.slides[ 0 ].firstChild;
	button.focus();
	const { a11y } = swiper.params;
	let scrolls;
	button.addEventListener( 'focus', () => ( scrolls = a11y.scrollOnFocus ) );
	showOriginal( swiper, 2, 0 );
	expect( order( swiper ) ).toEqual( [ 3, 0, 1, 2 ] );
	expect( document.activeElement ).toBe( button );
	expect( scrolls ).not.toBe( true );
	expect( a11y.scrollOnFocus ).toBe( true );
} );
