import { afterEach, expect, it, vi } from 'vitest';
import { createSvg } from '../../src/core/dom.js';
import { copyIcon, drawIcon, readIcons } from '../../src/core/icons.js';

const paths = ( svg: Element | null ) =>
	[ ...( svg?.children ?? [] ) ].map( ( path ) => path.getAttribute( 'd' ) );
const BUILT_IN = paths( drawIcon( 'close' ) );

/** An icon of the page, with a class and a name of its own. */
function pageIcon() {
	const svg = document.createElementNS( 'http://www.w3.org/2000/svg', 'svg' );
	svg.setAttribute( 'class', 'page-icon' );
	svg.innerHTML = '<path d="M0 0H9"/>';
	return svg;
}

afterEach( () => document.body.replaceChildren() );

it( 'draws a copy of an element and leaves it where it is', () => {
	const own = pageIcon();
	document.body.append( own );
	const before = own.outerHTML;
	const icons = readIcons( { close: own } );
	const [ first, second ] = [
		drawIcon( 'close', icons ),
		drawIcon( 'close', icons ),
	];
	expect( first ).not.toBe( second );
	expect( first ).not.toBe( own );
	expect( paths( first ) ).toEqual( [ 'M0 0H9' ] );
	expect( first.getAttribute( 'class' ) ).toBe(
		'page-icon zenlightbox-icon'
	);
	expect( first.getAttribute( 'aria-hidden' ) ).toBe( 'true' );
	expect( first.getAttribute( 'focusable' ) ).toBe( 'false' );
	expect( own.outerHTML ).toBe( before );
	expect( own.parentNode ).toBe( document.body );
} );

it( 'calls a function for each place, also one that gives the same element', () => {
	const own = pageIcon();
	const make = vi.fn( () => own );
	const icons = readIcons( { close: make } );
	expect( make ).not.toHaveBeenCalled();
	expect( drawIcon( 'close', icons ) ).not.toBe( drawIcon( 'close', icons ) );
	expect( make ).toHaveBeenCalledTimes( 2 );
} );

it( 'falls back to the drawing of the library', () => {
	const fail = () => {
		throw new Error( 'No' );
	};
	for ( const close of [
		'<svg></svg>',
		null,
		7,
		{},
		document.createElement( 'img' ),
		pageIcon().firstElementChild,
		fail,
		() => null,
		() => '<svg></svg>',
	] ) {
		expect( copyIcon( close ) ).toBeNull();
		const icons = readIcons( { close } );
		expect( paths( drawIcon( 'close', icons ) ) ).toEqual( BUILT_IN );
	}
	for ( const input of [ undefined, null, 'close', [], { other: fail } ] ) {
		expect( Object.keys( readIcons( input ) ) ).toEqual( [] );
	}
} );

it( 'takes what createSvg() builds', () => {
	const icon = () => createSvg( '0 0 10 10', [ 'M1 1' ] );
	expect( copyIcon( icon )?.getAttribute( 'viewBox' ) ).toBe( '0 0 10 10' );
} );
