/**
 * The dots under a grid that is one row on a phone. That the row scrolls, and
 * where, is in tests/e2e.
 */
import { startGridRow } from '../gridRow';

let mockIsReduced;
jest.mock( '@Utils/animation-utils', () => ( {
	prefersReducedMotion: () => mockIsReduced,
} ) );

let wrapper;
let row;
let stop;
let observer;
let resizing;
const cases = () => [ ...row.children ];
const dots = () => [ ...wrapper.querySelectorAll( 'button' ) ];
const group = () => wrapper.querySelector( '.gslider-before-after-row-dots' );
const current = () =>
	dots().map( ( dot ) => dot.getAttribute( 'aria-current' ) );
const settle = () => new Promise( ( resolve ) => setTimeout( resolve ) );

const add = ( { classes = 'is-grid-row', withDots = true } = {} ) => {
	wrapper = document.createElement( 'div' );
	wrapper.className = classes;
	wrapper.innerHTML = `<div class="gslider-before-after-cases">${ '<div></div>'.repeat(
		3
	) }</div>${
		withDots
			? `<div class="gslider-before-after-row-dots" hidden><button aria-current="true"></button><button></button><button></button></div>`
			: ''
	}`;
	row = wrapper.firstElementChild;
	// The row is 300px wide and starts at 10px. A case has 264px and a gap of 20px.
	const box = ( left, width ) => () => ( { left, right: left + width } );
	row.getBoundingClientRect = box( 10, 300 );
	cases().forEach( ( element, index ) => {
		element.getBoundingClientRect = box( 10 + index * 284, 264 );
	} );
	row.scrollLeft = 5;
	row.style.display = 'flex';
	row.scrollTo = jest.fn();
	document.body.replaceChildren( wrapper );
	stop = startGridRow( wrapper );
};

beforeEach( () => {
	mockIsReduced = false;
	window.IntersectionObserver = jest.fn( ( callback, options ) => {
		observer = {
			tell: callback,
			options,
			observe: jest.fn(),
			disconnect: jest.fn(),
		};
		return observer;
	} );
	window.ResizeObserver = jest.fn( ( tell ) => {
		resizing = { tell, observe: jest.fn(), disconnect: jest.fn() };
		return resizing;
	} );
	add();
} );

afterEach( () => {
	stop?.();
	delete window.IntersectionObserver;
	delete window.ResizeObserver;
} );

it( 'shows the dots, and nothing without a row', () => {
	expect( group().hidden ).toBe( false );
	add( { classes: 'is-cases-grid' } );
	expect( stop ).toBeUndefined();
	expect( group().hidden ).toBe( true );
	expect( () => add( { withDots: false } ) ).not.toThrow();
} );

it.each( [
	[ 'smooth', false ],
	[ 'instant', true ],
] )( 'scrolls to the case of a dot: %s', ( behavior, isReduced ) => {
	mockIsReduced = isReduced;
	dots()[ 2 ].click();
	expect( row.scrollTo.mock.calls ).toEqual( [
		[ { left: 573, behavior } ],
	] );
} );

it( 'measures from the right where people read from there', () => {
	row.style.direction = 'rtl';
	cases()[ 1 ].getBoundingClientRect = () => ( { left: -238, right: 26 } );
	dots()[ 1 ].click();
	expect( row.scrollTo.mock.calls[ 0 ][ 0 ].left ).toBe( -279 );
} );

it.each( [
	[ 'the keyboard', true, 1 ],
	[ 'a press', false, 0 ],
] )( 'follows the focus of %s: %s', ( _, isVisible, times ) => {
	const target = cases()[ 1 ];
	target.tabIndex = 0;
	target.matches = ( selector ) => selector === ':focus-visible' && isVisible;
	target.focus();
	expect( row.scrollTo ).toHaveBeenCalledTimes( times );
} );

it( 'marks the dot of the case in view', () => {
	expect( observer.options.root ).toBe( row );
	expect( observer.observe ).toHaveBeenCalledTimes( 3 );
	const [ first, second ] = cases();
	observer.tell( [
		{ target: first, intersectionRatio: 0.2 },
		{ target: second, intersectionRatio: 0.7 },
	] );
	expect( current() ).toEqual( [ null, 'true', null ] );
	// On the way nothing is most in view.
	observer.tell( [ { target: second, intersectionRatio: 0.5 } ] );
	expect( current() ).toEqual( [ null, 'true', null ] );
} );

it( 'is at the case it had when a grid is a row again', async () => {
	const resize = ( width, display ) => {
		Object.defineProperty( row, 'clientWidth', {
			value: width,
			configurable: true,
		} );
		row.style.display = display;
		resizing.tell();
	};
	const [ first, , third ] = cases();
	observer.tell( [ { target: third, intersectionRatio: 1 } ] );
	observer.observe.mockClear();
	observer.disconnect.mockClear();
	resize( 700, 'grid' );
	// Every case is in view there, so none is watched.
	expect( observer.disconnect ).toHaveBeenCalledTimes( 1 );
	expect( observer.observe ).not.toHaveBeenCalled();
	expect( row.scrollTo ).not.toHaveBeenCalled();
	resize( 300, 'flex' );
	expect( observer.observe ).toHaveBeenCalledTimes( 3 );
	expect( row.scrollTo.mock.calls ).toEqual( [
		[ { left: 573, behavior: 'instant' } ],
	] );
	// The browser passes another case on the way: it goes back all the same.
	observer.tell( [ { target: first, intersectionRatio: 1 } ] );
	await new Promise( ( resolve ) => setTimeout( resolve, 100 ) );
	expect( row.scrollTo.mock.calls[ 1 ] ).toEqual(
		row.scrollTo.mock.calls[ 0 ]
	);
	// Only higher: a swipe goes on.
	resizing.tell();
	expect( row.scrollTo ).toHaveBeenCalledTimes( 2 );
} );

it( 'has no dot for a hidden case, and starts again after a change', async () => {
	cases()[ 1 ].hidden = true;
	await settle();
	expect( dots().map( ( { hidden } ) => hidden ) ).toEqual( [
		false,
		true,
		false,
	] );
	expect( group().hidden ).toBe( false );
	expect( row.scrollTo.mock.calls ).toEqual( [
		[ { left: 5, behavior: 'instant' } ],
	] );
	cases()[ 0 ].hidden = true;
	await settle();
	expect( group().hidden ).toBe( true );
	// The first one that is left.
	expect( current() ).toEqual( [ null, null, 'true' ] );
	cases().forEach( ( element ) => {
		element.hidden = false;
	} );
	await settle();
	expect( group().hidden ).toBe( false );
	expect( dots().some( ( { hidden } ) => hidden ) ).toBe( false );
} );

it( 'stops', async () => {
	stop();
	dots()[ 2 ].click();
	cases()[ 1 ].hidden = true;
	await settle();
	expect( row.scrollTo ).not.toHaveBeenCalled();
	expect( observer.disconnect ).toHaveBeenCalled();
	expect( resizing.disconnect ).toHaveBeenCalled();
} );
