/**
 * The script of the page.
 */
import initAutoSweep from '../autoSweep';
import initScrollMove from '../scrollMove';
import { initComparison } from '../comparison';
import { startExpand } from '../expand';
import initHint from '../hint';
import { fadeLabels } from '../labels';
import { startVideos } from '../video';

const mockStop = jest.fn();
const mockStopFade = jest.fn();
jest.mock( '../comparison', () => ( {
	initComparison: jest.fn( () => () => mockStop() ),
} ) );
jest.mock( '../autoSweep', () => jest.fn() );
jest.mock( '../scrollMove', () => jest.fn() );
jest.mock( '../hint', () => jest.fn( () => () => {} ) );
jest.mock( '../labels', () => ( {
	fadeLabels: jest.fn( () => () => mockStopFade() ),
} ) );

const mockStopExpand = jest.fn();
jest.mock( '../expand', () => ( {
	startExpand: jest.fn( () => () => mockStopExpand() ),
} ) );

const mockStopVideos = jest.fn();
jest.mock( '../video', () => ( {
	startVideos: jest.fn( () => () => mockStopVideos() ),
} ) );

const load = () => jest.isolateModules( () => require( '../view' ) );

const setReadyState = ( value ) =>
	Object.defineProperty( document, 'readyState', {
		value,
		configurable: true,
	} );

const MARKUP = '<div class="gslider-before-after-wrapper"></div>';

const wrappersOf = ( mock ) =>
	mock.mock.calls.map( ( [ wrapper ] ) => wrapper );

/** Lets the observers tell what changed. */
const settle = () => new Promise( ( resolve ) => setTimeout( resolve ) );

/** Each script that a test loads watches the page. */
let observe;

beforeEach( () => {
	[
		initComparison,
		initHint,
		initAutoSweep,
		initScrollMove,
		fadeLabels,
		startExpand,
		startVideos,
		mockStop,
		mockStopFade,
		mockStopExpand,
		mockStopVideos,
	].forEach( ( mock ) => mock.mockClear() );
	document.body.innerHTML = MARKUP.repeat( 2 );
	observe = jest.spyOn( window.MutationObserver.prototype, 'observe' );
} );

afterEach( () => {
	observe.mock.contexts.forEach( ( observer ) => observer.disconnect() );
	observe.mockRestore();
	delete document.readyState;
} );

it.each( [ 'interactive', 'complete' ] )(
	'starts each comparison once when the page is %s',
	( state ) => {
		setReadyState( state );
		load();
		expect( wrappersOf( initComparison ) ).toEqual( [
			...document.body.children,
		] );
		expect( wrappersOf( fadeLabels ) ).toEqual(
			wrappersOf( initComparison )
		);
		// A tool that delays scripts tells this again, or loads the script twice.
		document.dispatchEvent( new window.Event( 'DOMContentLoaded' ) );
		load();
		expect( initComparison ).toHaveBeenCalledTimes( 2 );
	}
);

it( 'waits for a page that is still loading', () => {
	setReadyState( 'loading' );
	load();
	expect( initComparison ).not.toHaveBeenCalled();
	document.dispatchEvent( new window.Event( 'DOMContentLoaded' ) );
	expect( initComparison ).toHaveBeenCalledTimes( 2 );
} );

it( 'starts a comparison that comes later once, alone or inside other content', async () => {
	load();
	// Loaded twice: only one of the two may start it.
	load();
	initComparison.mockClear();

	document.body.insertAdjacentHTML( 'beforeend', MARKUP );
	await settle();
	expect( wrappersOf( initComparison ) ).toEqual( [
		document.body.lastElementChild,
	] );

	document.body.insertAdjacentHTML(
		'beforeend',
		`<section><p>Tab</p>${ MARKUP }</section>`
	);
	await settle();
	expect( initComparison ).toHaveBeenCalledTimes( 2 );

	document.body.append( 'text', document.createElement( 'p' ) );
	await settle();
	expect( initComparison ).toHaveBeenCalledTimes( 2 );
} );

it( 'starts a copy of a comparison that runs', async () => {
	load();
	const copy = document.body.firstElementChild.cloneNode( true );
	document.body.append( copy );
	await settle();
	expect( initComparison ).toHaveBeenCalledTimes( 3 );
	expect( initComparison ).toHaveBeenLastCalledWith( copy, undefined );
} );

it( 'stops a comparison that leaves the page, and starts it when it is back', async () => {
	load();
	const [ first ] = document.body.children;
	first.remove();
	await settle();
	expect( mockStop ).toHaveBeenCalledTimes( 1 );
	expect( mockStopFade ).toHaveBeenCalledTimes( 1 );
	expect( wrappersOf( startExpand ) ).toEqual( wrappersOf( initComparison ) );
	expect( mockStopExpand ).toHaveBeenCalledTimes( 1 );
	expect( wrappersOf( startVideos ) ).toEqual( wrappersOf( initComparison ) );
	expect( mockStopVideos ).toHaveBeenCalledTimes( 1 );

	document.body.append( first );
	await settle();
	expect( initComparison ).toHaveBeenCalledTimes( 3 );
	expect( initComparison ).toHaveBeenLastCalledWith( first, undefined );
} );

it( 'leaves a comparison alone that only moves on the page', async () => {
	load();
	document.body.append( document.body.firstElementChild );
	await settle();
	expect( mockStop ).not.toHaveBeenCalled();
	expect( initComparison ).toHaveBeenCalledTimes( 2 );
} );

it( 'starts one that comes deep inside content that is there already', async () => {
	document.body.innerHTML = '<main><section></section></main>';
	load();
	document.querySelector( 'section' ).innerHTML = MARKUP;
	await settle();
	expect( initComparison ).toHaveBeenCalledTimes( 1 );
} );

it( 'goes on when the body of the page is replaced', async () => {
	load();
	const old = document.body;
	const body = document.createElement( 'body' );
	body.innerHTML = MARKUP;
	old.replaceWith( body );
	await settle();
	expect( mockStop ).toHaveBeenCalledTimes( 2 );
	expect( initComparison ).toHaveBeenLastCalledWith(
		body.firstElementChild,
		undefined
	);

	body.insertAdjacentHTML( 'beforeend', MARKUP );
	await settle();
	expect( initComparison ).toHaveBeenCalledTimes( 4 );
} );

it( 'starts the hint only where it is on, and stops it with the comparison', async () => {
	const [ first, second ] = document.body.children;
	second.classList.add( 'has-hint' );
	const stopHint = jest.fn();
	initHint.mockReturnValueOnce( stopHint );
	load();
	expect( wrappersOf( initHint ) ).toEqual( [ second ] );
	expect( initComparison.mock.calls ).toEqual( [
		[ first, undefined ],
		[ second, stopHint ],
	] );
	first.remove();
	await settle();
	expect( stopHint ).not.toHaveBeenCalled();
	second.remove();
	await settle();
	expect( stopHint ).toHaveBeenCalledTimes( 1 );
} );

it( 'starts the sweep only where it is on, without a hint, and stops it with the comparison', async () => {
	const [ first, second ] = document.body.children;
	second.classList.add( 'has-auto-sweep', 'has-hint' );
	const sweep = { onUse: () => {}, stop: jest.fn() };
	initAutoSweep.mockReturnValueOnce( sweep );
	load();
	expect( wrappersOf( initAutoSweep ) ).toEqual( [ second ] );
	expect( initHint ).not.toHaveBeenCalled();
	expect( initComparison.mock.calls ).toEqual( [
		[ first, undefined ],
		[ second, sweep.onUse ],
	] );
	second.remove();
	await settle();
	expect( sweep.stop ).toHaveBeenCalledTimes( 1 );
} );

it( 'starts the scroll movement only where it is on, instead of a sweep, and stops it', async () => {
	const [ first, second ] = document.body.children;
	second.classList.add( 'has-scroll-move', 'has-auto-sweep', 'has-hint' );
	const stop = jest.fn();
	const onUse = jest.fn();
	initScrollMove.mockReturnValueOnce( { onUse, stop } );
	load();
	expect( wrappersOf( initScrollMove ) ).toEqual( [ second ] );
	expect( initAutoSweep ).not.toHaveBeenCalled();
	expect( initHint ).not.toHaveBeenCalled();
	expect( initComparison ).toHaveBeenCalledWith( second, onUse );
	expect( first.isConnected ).toBe( true );
	second.remove();
	await settle();
	expect( stop ).toHaveBeenCalledTimes( 1 );
} );

it( 'starts each case of a list, with the settings of the block', () => {
	const list = ( classes ) =>
		`<div class="gslider-before-after-wrapper ${ classes }"><div class="gslider-before-after-cases">${ '<div class="gslider-before-after-case"></div>'.repeat(
			2
		) }</div></div>`;
	document.body.innerHTML = list( 'has-hint' ) + list( 'has-auto-sweep' );
	const cases = [
		...document.querySelectorAll( '.gslider-before-after-case' ),
	];
	load();
	expect( wrappersOf( initComparison ) ).toEqual( cases );
	expect( wrappersOf( fadeLabels ) ).toEqual( cases );
	expect( wrappersOf( startExpand ) ).toEqual( cases );
	expect( wrappersOf( initHint ) ).toEqual( cases.slice( 0, 2 ) );
	expect( wrappersOf( initAutoSweep ) ).toEqual( cases.slice( 2 ) );
	// The hint takes the class away when it has played, so each needs its own.
	expect(
		[ ...document.querySelectorAll( '.has-hint' ) ].map(
			( { className } ) => className
		)
	).toEqual( Array( 2 ).fill( 'gslider-before-after-case has-hint' ) );
} );

it( 'starts the filter of a grid once, and stops it when the block goes', async () => {
	document.body.innerHTML =
		'<div class="gslider-before-after-wrapper"><div class="gslider-before-after-filter" hidden><button data-category="a"></button></div><div class="gslider-before-after-case"></div></div>';
	const wrapper = document.body.firstElementChild;
	const [ row, element ] = wrapper.children;
	load();
	expect( row.hidden ).toBe( false );
	wrapper.remove();
	await settle();
	row.firstElementChild.click();
	expect( element.hidden ).toBe( false );
} );
