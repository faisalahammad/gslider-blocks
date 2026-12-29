/**
 * The divider moves only in a selected block, so the click that selects a
 * block cannot move it. No listener stays when the block is left or removed.
 */

/**
 * External dependencies
 */
import { act, createElement, useRef } from 'react';
import { createRoot } from 'react-dom/client';

/**
 * Internal dependencies
 */
import Comparison from '../components/Comparison';
import useTryDivider from '../useTryDivider';

const items = [ { beforeUrl: 'a.jpg', afterUrl: 'b.jpg' } ];

const Block = ( { isSelected, start = '' } ) => {
	const ref = useRef( null );
	useTryDivider( ref, isSelected, start );
	return createElement(
		'div',
		{ ref, draggable: true },
		createElement( Comparison, { attributes: { items } } )
	);
};

let root;
let container;
let bound;
const { addEventListener, removeEventListener } = window.EventTarget.prototype;

const render = ( isSelected, start ) =>
	act( () => root.render( createElement( Block, { isSelected, start } ) ) );

/** Listeners on the block and in it. React binds its own to the container. */
const count = () => bound.length;

beforeEach( () => {
	global.IS_REACT_ACT_ENVIRONMENT = true;
	container = document.body.appendChild( document.createElement( 'div' ) );
	root = createRoot( container );
	bound = [];
	const isInBlock = ( target ) =>
		target !== container &&
		target instanceof window.Node &&
		( container.contains( target ) || ! target.isConnected ) &&
		target.closest?.( '[draggable="true"]' );
	window.EventTarget.prototype.addEventListener = function ( ...args ) {
		if ( isInBlock( this ) ) {
			bound.push( [ this, args[ 0 ], args[ 1 ] ] );
		}
		return addEventListener.apply( this, args );
	};
	window.EventTarget.prototype.removeEventListener = function ( ...args ) {
		bound = bound.filter(
			( [ target, type, listener ] ) =>
				target !== this || type !== args[ 0 ] || listener !== args[ 1 ]
		);
		return removeEventListener.apply( this, args );
	};
} );

afterEach( () => {
	window.EventTarget.prototype.addEventListener = addEventListener;
	window.EventTarget.prototype.removeEventListener = removeEventListener;
	container.remove();
	delete global.IS_REACT_ACT_ENVIRONMENT;
} );

it( 'binds nothing before the block is selected', () => {
	render( false );
	const idle = count();
	render( true );
	expect( count() ).toBeGreaterThan( idle + 1 );
	act( () => root.unmount() );
} );

it( 'removes every listener when the block is left, and when it is removed', () => {
	render( false );
	const idle = count();
	render( true );
	render( false );
	expect( count() ).toBe( idle );

	render( true );
	act( () => root.unmount() );
	expect(
		bound.filter( ( [ , type ] ) => type !== 'error' && type !== 'load' )
	).toEqual( [] );
} );

it( 'keeps the editor from dragging the block with the divider', () => {
	const startDrag = () => {
		const seen = jest.fn();
		const block = container.firstElementChild;
		block.addEventListener( 'dragstart', seen );
		const event = new window.Event( 'dragstart', {
			bubbles: true,
			cancelable: true,
		} );
		block.dispatchEvent( event );
		block.removeEventListener( 'dragstart', seen );
		return [ seen.mock.calls.length, event.defaultPrevented ];
	};
	render( false );
	expect( startDrag() ).toEqual( [ 1, false ] );
	render( true );
	expect( startDrag() ).toEqual( [ 0, true ] );
	act( () => root.unmount() );
} );

it( 'keeps the click that ends a drag from the block, and no other click', () => {
	render( true );
	const block = container.firstElementChild;
	const frame = block.querySelector( '.gslider-before-after-frame' );
	const seen = jest.fn();
	block.addEventListener( 'click', seen );
	const fire = ( type, clientX, more ) => {
		const event = new window.MouseEvent( type, {
			bubbles: true,
			clientX,
			buttons: 1,
			detail: 1,
			...more,
		} );
		frame.dispatchEvent( event );
	};
	const press = ( ...places ) => {
		seen.mockClear();
		fire( 'pointerdown', places[ 0 ] );
		places.forEach( ( place ) => fire( 'pointermove', place ) );
		fire( 'click', places.at( -1 ) );
		return seen.mock.calls.length;
	};
	expect( press( 10 ) ).toBe( 1 );
	expect( press( 10, 11 ) ).toBe( 1 );
	expect( press( 10, 40 ) ).toBe( 0 );
	// A drag can end where it began.
	expect( press( 10, 40, 10 ) ).toBe( 0 );
	expect( press( 10 ) ).toBe( 1 );
	// A drag that ends outside has no click. A key press after it counts.
	fire( 'pointerdown', 10 );
	fire( 'pointermove', 40 );
	seen.mockClear();
	fire( 'click', 0, { detail: 0 } );
	expect( seen ).toHaveBeenCalledTimes( 1 );
	block.removeEventListener( 'click', seen );
	act( () => root.unmount() );
} );

it( 'goes to a new start position, also after the author moved the divider', () => {
	const position = '--gslider-ba-position';
	render( true, '50' );
	const { style } = container.querySelector( '.gslider-before-after-frame' );
	style.setProperty( position, '80%' );
	render( false, '50' );
	render( true, '50' );
	expect( style.getPropertyValue( position ) ).toBe( '80%' );
	render( true, '30' );
	expect( style.getPropertyValue( position ) ).toBe( '' );
	// Back at the first value, after another try.
	style.setProperty( position, '80%' );
	render( true, '50' );
	expect( style.getPropertyValue( position ) ).toBe( '' );
	style.setProperty( position, '80%' );
	render( true, '50' );
	expect( style.getPropertyValue( position ) ).toBe( '80%' );
	act( () => root.unmount() );
} );

it( 'tells the input a new start position', () => {
	let start = '50%';
	const { getComputedStyle } = window;
	const spy = jest
		.spyOn( window, 'getComputedStyle' )
		.mockImplementation( ( element ) => ( {
			direction: getComputedStyle( element ).direction,
			getPropertyValue: ( name ) =>
				name === '--gslider-ba-position' ? start : '',
		} ) );
	render( true, '50' );
	const input = container.querySelector( 'input' );
	expect( input.value ).toBe( '50' );
	start = '30%';
	render( true, '30' );
	expect( input.value ).toBe( '30' );
	expect( input.getAttribute( 'aria-valuetext' ) ).toBe( '30% before' );
	act( () => root.unmount() );
	spy.mockRestore();
} );
