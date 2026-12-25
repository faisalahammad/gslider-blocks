import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import {
	createKeyboard,
	createMoveHandler,
	keyToAction,
} from '../../src/core/keyboard.js';

const dialog = document.createElement( 'div' );
const page = vi.fn();
let controller: AbortController;
let keyboard: ReturnType< typeof createKeyboard >;

beforeEach( () => {
	document.body.append( dialog );
	document.addEventListener( 'keydown', page );
	controller = new AbortController();
	keyboard = createKeyboard( dialog, controller.signal );
} );
afterEach( () => {
	controller.abort();
	document.removeEventListener( 'keydown', page );
	page.mockReset();
	dialog.replaceChildren();
} );

/** Sends a key and returns its event. */
function press(
	key: string,
	options: KeyboardEventInit = {},
	target: Element = dialog
) {
	const event = new KeyboardEvent( 'keydown', {
		key,
		bubbles: true,
		cancelable: true,
		composed: true,
		...options,
	} );
	target.dispatchEvent( event );
	return event;
}

/** Puts markup in the dialog and gives its deepest first element. */
function add( markup: string ) {
	dialog.innerHTML = markup;
	return [ ...dialog.querySelectorAll( '*' ) ].at( -1 )!;
}

it( 'knows four keys', () => {
	expect(
		[
			'ArrowLeft',
			'ArrowRight',
			'Home',
			'End',
			'ArrowUp',
			'PageDown',
			' ',
			'arrowright',
			'constructor',
		].map( ( key ) => keyToAction( key, 'ltr' ) )
	).toEqual( [
		'prev',
		'next',
		'first',
		'last',
		undefined,
		undefined,
		undefined,
		undefined,
		undefined,
	] );
} );

it( 'swaps the two arrows from right to left, and nothing else', () => {
	const keys = [ 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'ArrowUp' ];
	expect( keys.map( ( key ) => keyToAction( key, 'rtl' ) ) ).toEqual( [
		'next',
		'prev',
		'first',
		'last',
		undefined,
	] );
} );

it( 'asks the last handler first, until one takes the key', () => {
	const log: string[] = [];
	let taker = '';
	for ( const name of [ 'core', 'zoom', 'slideshow' ] ) {
		keyboard.add( () => {
			log.push( name );
			return name === taker;
		} );
	}
	expect( press( 'ArrowRight' ).defaultPrevented ).toBe( true );
	expect( log.splice( 0 ) ).toEqual( [ 'slideshow', 'zoom', 'core' ] );
	taker = 'zoom';
	// Nobody called preventDefault(), the guard included.
	expect( press( 'ArrowRight' ).defaultPrevented ).toBe( false );
	expect( log ).toEqual( [ 'slideshow', 'zoom' ] );
} );

it( 'lets no key reach the page', () => {
	keyboard.add( ( { key } ) => key === 'ArrowRight' );
	for ( const key of [ 'ArrowRight', 'a', 'PageDown' ] ) {
		press( key );
	}
	for ( const key of [ 'Tab', 'Escape' ] ) {
		expect( press( key ).defaultPrevented ).toBe( false );
	}
	expect( page ).not.toHaveBeenCalled();
	press( 'a', {}, document.body );
	expect( page ).toHaveBeenCalledOnce();
} );

it( 'stops a scroll that nobody took', () => {
	expect( press( 'PageDown' ).defaultPrevented ).toBe( true );
	const button = add( '<button></button>' );
	expect( press( ' ', {}, button ).defaultPrevented ).toBe( false );
	expect( press( 'PageDown', {}, button ).defaultPrevented ).toBe( true );
} );

it( 'cancels a key that moves, and gives the others to the guard', () => {
	const act = vi.fn( () => true );
	keyboard.add( createMoveHandler( act, 'ltr' ) );
	expect( press( 'End' ).defaultPrevented ).toBe( true );
	expect( press( 'ArrowRight' ).defaultPrevented ).toBe( true );
	expect( press( 'a' ).defaultPrevented ).toBe( false );
	expect( act.mock.calls ).toEqual( [ [ 'last' ], [ 'next' ] ] );
	act.mockReturnValue( false );
	expect( press( 'Home' ).defaultPrevented ).toBe( true );
	const range = add( '<input type="range">' );
	expect( press( 'Home', {}, range ).defaultPrevented ).toBe( false );
	expect( act ).toHaveBeenCalledTimes( 3 );
} );

it( 'leaves a key alone that is meant for something else', () => {
	const act = vi.fn( () => true );
	keyboard.add( createMoveHandler( act, 'ltr' ) );
	for ( const name of [ 'ctrlKey', 'metaKey', 'altKey', 'shiftKey' ] ) {
		press( 'ArrowRight', { [ name ]: true } );
		press( 'Home', { [ name ]: true } );
	}
	for ( const markup of [
		'<input>',
		'<input type="range">',
		'<textarea></textarea>',
		'<select></select>',
		'<video></video>',
		'<audio></audio>',
		'<div contenteditable><b></b></div>',
		'<div class="zenlightbox-no-drag"><button></button></div>',
	] ) {
		press( 'ArrowRight', {}, add( markup ) );
	}
	const event = new KeyboardEvent( 'keydown', {
		key: 'ArrowRight',
		bubbles: true,
		cancelable: true,
	} );
	event.preventDefault();
	dialog.dispatchEvent( event );
	expect( act ).not.toHaveBeenCalled();
	press( 'ArrowRight', {}, add( '<div><button></button></div>' ) );
	expect( act ).toHaveBeenCalledOnce();
} );

it( 'finds a field inside a shadow tree, and none around the dialog', () => {
	const act = vi.fn( () => true );
	keyboard.add( createMoveHandler( act, 'ltr' ) );
	const root = add( '<div></div>' ).attachShadow( { mode: 'open' } );
	root.innerHTML = '<input>';
	press( 'ArrowRight', {}, root.firstElementChild! );
	expect( act ).not.toHaveBeenCalled();
	document.body.className = 'zenlightbox-no-drag';
	press( 'ArrowRight' );
	document.body.removeAttribute( 'class' );
	expect( act ).toHaveBeenCalledOnce();
} );

it( 'ends with its signal', () => {
	const handler = vi.fn( () => true );
	keyboard.add( handler );
	controller.abort();
	expect( press( 'PageDown' ).defaultPrevented ).toBe( false );
	expect( handler ).not.toHaveBeenCalled();
	expect( page ).toHaveBeenCalledOnce();
} );
