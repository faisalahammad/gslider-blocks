/**
 * The count of a carousel follows the case in view.
 */

/**
 * Internal dependencies
 */
import { bindCaseCount, firstOf } from '../caseCount';

/**
 * A carousel with a count and as much of Swiper as the count uses.
 *
 * @param {number} count     How many cases it has.
 * @param {number} realIndex The case in view.
 * @return {Object} The wrapper, its text, and what goes to a case.
 */
const addCarousel = ( count, realIndex = 0 ) => {
	const wrapper = document.createElement( 'div' );
	wrapper.innerHTML = `<div class="swiper"></div><span class="gslider-before-after-count">${ firstOf(
		count
	) }</span>`;
	const listeners = {};
	const swiper = {
		realIndex,
		on: ( name, listener ) => ( listeners[ name ] = listener ),
	};
	wrapper.firstElementChild.swiper = swiper;
	return {
		wrapper,
		text: () => wrapper.textContent,
		// A loop moves the slides, so that the active one keeps its place.
		goTo: ( index ) => {
			Object.assign( swiper, { realIndex: index, activeIndex: 1 } );
			listeners.realIndexChange();
		},
	};
};

it( 'has two digits at least', () => {
	expect( [ 4, 12, 120 ].map( firstOf ) ).toEqual( [
		'01 / 04',
		'01 / 12',
		'01 / 120',
	] );
} );

it( 'starts with the case in view and follows it, also around the end', () => {
	const { wrapper, text, goTo } = addCarousel( 12, 2 );
	expect( text() ).toBe( '01 / 12' );
	bindCaseCount( wrapper );
	expect( text() ).toBe( '03 / 12' );
	goTo( 11 );
	expect( text() ).toBe( '12 / 12' );
	goTo( 0 );
	expect( text() ).toBe( '01 / 12' );
} );

it( 'counts each carousel for itself', () => {
	const first = addCarousel( 4 );
	const second = addCarousel( 7 );
	bindCaseCount( first.wrapper );
	bindCaseCount( second.wrapper );
	second.goTo( 4 );
	expect( [ first.text(), second.text() ] ).toEqual( [
		'01 / 04',
		'05 / 07',
	] );
} );

it( 'leaves a carousel without a count, or without Swiper, as it is', () => {
	const { wrapper } = addCarousel( 4 );
	wrapper.lastElementChild.remove();
	const { innerHTML } = wrapper;
	bindCaseCount( wrapper );
	expect( wrapper.innerHTML ).toBe( innerHTML );
	const { wrapper: still, text } = addCarousel( 4, 2 );
	delete still.firstElementChild.swiper;
	bindCaseCount( still );
	expect( text() ).toBe( '01 / 04' );
} );
