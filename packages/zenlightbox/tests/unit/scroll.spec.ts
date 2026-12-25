import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	canScroll,
	guardKeys,
	guardLostKeys,
	guardMiddleButton,
	guardWheel,
	isScrollKey,
	lockRoot,
} from '../../src/core/scroll.js';

const root = document.documentElement;
const layer = document.createElement( 'div' );

beforeEach( () => {
	document.body.append( layer );
	layer.addEventListener( 'keydown', guardKeys );
	layer.addEventListener( 'wheel', guardWheel, { passive: false } );
} );
afterEach( () => {
	layer.replaceChildren();
	vi.restoreAllMocks();
} );

/** Whether the layer cancels an event of this element. */
function isCancelled( target: Element, event: Event ) {
	target.dispatchEvent( event );
	return event.defaultPrevented;
}
const press = (
	target: Element,
	key: string,
	options: KeyboardEventInit = {}
) =>
	isCancelled(
		target,
		new KeyboardEvent( 'keydown', {
			key,
			bubbles: true,
			cancelable: true,
			composed: true,
			...options,
		} )
	);
const turn = ( target: Element, options: WheelEventInit ) =>
	isCancelled(
		target,
		new WheelEvent( 'wheel', {
			bubbles: true,
			cancelable: true,
			...options,
		} )
	);

/** Puts markup in the layer and gives its first element. */
function add( markup: string ) {
	layer.innerHTML = markup;
	return layer.firstElementChild as HTMLElement;
}

/** An element 100 high and wide with 300 of content. */
function scroller( style: string, at = 0 ) {
	const element = add( `<div style="${ style }"><p></p></div>` );
	for ( const [ name, value ] of Object.entries( {
		clientHeight: 100,
		clientWidth: 100,
		scrollHeight: 300,
		scrollWidth: 300,
		scrollTop: at,
		scrollLeft: at,
	} ) ) {
		Object.defineProperty( element, name, { value } );
	}
	return element.firstElementChild!;
}

const UP_DOWN = [ 'PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown' ];
const KEYS = [ ' ', ...UP_DOWN, 'ArrowLeft', 'ArrowRight' ];

describe( 'the keys', () => {
	it( 'knows those that scroll', () => {
		const is = ( key: string, options: KeyboardEventInit = {} ) =>
			isScrollKey( new KeyboardEvent( 'keydown', { key, ...options } ) );
		expect( KEYS.every( ( key ) => is( key ) ) ).toBe( true );
		for ( const key of [ 'a', 'Enter', 'Tab', 'Escape', 'toString' ] ) {
			expect( is( key ) ).toBe( false );
		}
		// The history on Windows and on a Mac, and the tabs or words.
		for ( const name of [ 'altKey', 'metaKey', 'ctrlKey' ] ) {
			expect( is( 'ArrowLeft', { [ name ]: true } ) ).toBe( false );
			expect( is( 'ArrowRight', { [ name ]: true } ) ).toBe( false );
			// These scroll by a page or to the end on a Mac.
			expect( is( 'ArrowDown', { [ name ]: true } ) ).toBe( true );
			expect( is( 'Home', { [ name ]: true } ) ).toBe( true );
		}
		expect( is( 'ArrowRight', { shiftKey: true } ) ).toBe( true );
	} );

	// What each element does by itself with a key: that is left to it.
	const ARROWS = KEYS.filter( ( key ) => key.startsWith( 'Arrow' ) );
	const TABLE: [ string, readonly string[] ][] = [
		[ '<div></div>', [] ],
		[ '<a href="#a"></a>', [] ],
		[ '<div role="button" tabindex="0"></div>', [] ],
		[ '<button></button>', [ ' ' ] ],
		[ '<summary></summary>', [ ' ' ] ],
		[ '<input type="button">', [ ' ' ] ],
		[ '<input type="submit">', [ ' ' ] ],
		[ '<input type="reset">', [ ' ' ] ],
		[ '<input type="image">', [ ' ' ] ],
		[ '<input type="file">', [ ' ' ] ],
		[ '<input type="color">', [ ' ' ] ],
		[ '<input type="checkbox">', [ ' ' ] ],
		[ '<input type="radio">', [ ' ', ...ARROWS ] ],
		[ '<input type="range">', KEYS.slice( 1 ) ],
		[ '<input>', KEYS ],
		[ '<input type="unknown">', KEYS ],
		[ '<input type="number">', KEYS ],
		[ '<select></select>', KEYS ],
		[ '<textarea></textarea>', KEYS ],
		[ '<video></video>', KEYS ],
		[ '<audio></audio>', KEYS ],
	];
	it.each( TABLE )( 'leaves to %s what it takes itself', ( markup, own ) => {
		const target = add( markup );
		expect( KEYS.filter( ( key ) => ! press( target, key ) ) ).toEqual(
			own
		);
	} );

	it( 'leaves editable content alone', () => {
		const target = add( '<div></div>' );
		// The DOM of this run does not know it.
		Object.defineProperty( target, 'isContentEditable', { value: true } );
		expect( KEYS.some( ( key ) => press( target, key ) ) ).toBe( false );
	} );

	it( 'looks at the element in a shadow tree', () => {
		const host = add( '<div></div>' );
		const input = document.createElement( 'input' );
		host.attachShadow( { mode: 'open' } ).append( input );
		expect( press( input, 'End' ) ).toBe( false );
		expect( press( host, 'End' ) ).toBe( true );
	} );

	it( 'leaves every other key alone', () => {
		for ( const key of [ 'a', 'Tab', 'Escape', 'Enter', 'F5' ] ) {
			expect( press( layer, key ) ).toBe( false );
		}
		expect( press( layer, 'ArrowLeft', { altKey: true } ) ).toBe( false );
	} );

	it( 'leaves a key to an element that can still scroll that way', () => {
		const left = ( at: number, options?: KeyboardEventInit ) => {
			const target = scroller( 'overflow: auto', at );
			return KEYS.filter( ( key ) => ! press( target, key, options ) );
		};
		expect( left( 0 ) ).toEqual( [
			' ',
			'PageDown',
			'End',
			'ArrowDown',
			'ArrowRight',
		] );
		expect( left( 200 ) ).toEqual( [
			'PageUp',
			'Home',
			'ArrowUp',
			'ArrowLeft',
		] );
		expect( left( 100 ) ).toEqual( KEYS );
		expect( left( 0, { shiftKey: true } ) ).not.toContain( ' ' );
		expect( left( 200, { shiftKey: true } ) ).toContain( ' ' );
	} );
} );

describe( 'a key while nothing has focus', () => {
	const lost = ( event: Event ) =>
		guardLostKeys( event as KeyboardEvent, layer );
	let top: Element | null;
	beforeEach( () => {
		top = layer;
		root.addEventListener( 'keydown', lost );
		Document.prototype.elementFromPoint = () => top;
	} );
	afterEach( () => {
		root.removeEventListener( 'keydown', lost );
		Reflect.deleteProperty( Document.prototype, 'elementFromPoint' );
	} );

	it( 'does not scroll the page', () => {
		top = add( '<p></p>' );
		for ( const target of [ document.body, root ] ) {
			expect( KEYS.every( ( key ) => press( target, key ) ) ).toBe(
				true
			);
			expect( press( target, 'a' ) ).toBe( false );
			expect( press( target, 'ArrowLeft', { altKey: true } ) ).toBe(
				false
			);
		}
	} );

	it( 'is left to every element and to a dialog above', () => {
		const field = document.createElement( 'input' );
		document.body.append( field );
		expect( KEYS.some( ( key ) => press( field, key ) ) ).toBe( false );
		for ( const other of [ field, document.body, null ] ) {
			top = other;
			expect( press( document.body, 'End' ) ).toBe( false );
		}
		field.remove();
	} );

	it( 'finds the body of a page that hides it', () => {
		for ( const name of [ 'body', 'elementFromPoint' ] ) {
			Object.defineProperty( document, name, {
				configurable: true,
				value: document.createElement( 'form' ),
			} );
			expect( press( document.body, 'End' ) ).toBe( name !== 'body' );
			expect( press( document.querySelector( 'body' )!, 'End' ) ).toBe(
				true
			);
			Reflect.deleteProperty( document, name );
		}
	} );
} );

describe( 'the middle button', () => {
	const push = ( target: Element, button: number ) =>
		isCancelled(
			target,
			new MouseEvent( 'mousedown', {
				bubbles: true,
				cancelable: true,
				button,
			} )
		);
	beforeEach( () =>
		layer.addEventListener( 'mousedown', guardMiddleButton )
	);

	it( 'does not start a scroll of the page', () => {
		const target = add( '<button></button>' );
		expect( push( target, 1 ) ).toBe( true );
		expect( push( layer, 1 ) ).toBe( true );
		expect( push( target, 0 ) ).toBe( false );
		expect( push( target, 2 ) ).toBe( false );
	} );

	it( 'is left to an element that can scroll in any direction', () => {
		for ( const at of [ 0, 100, 200 ] ) {
			for ( const style of [
				'overflow: auto',
				'overflow-x: auto; overflow-y: hidden',
				'overflow-x: hidden; overflow-y: auto',
			] ) {
				expect( push( scroller( style, at ), 1 ) ).toBe( false );
			}
		}
		expect( push( scroller( 'overflow: hidden', 100 ), 1 ) ).toBe( true );
	} );
} );

describe( 'the wheel', () => {
	it( 'is cancelled where nothing can scroll', () => {
		const target = add( '<p></p>' );
		for ( const options of [
			{ deltaY: 100 },
			{ deltaY: -100 },
			{ deltaX: 100 },
			{},
			{ deltaY: 3, deltaMode: WheelEvent.DOM_DELTA_LINE },
			{ deltaY: 1, deltaMode: WheelEvent.DOM_DELTA_PAGE },
		] ) {
			expect( turn( target, options ) ).toBe( true );
			expect( turn( layer, options ) ).toBe( true );
		}
	} );

	it( 'leaves the zoom of the browser alone', () => {
		expect( turn( layer, { deltaY: 100, ctrlKey: true } ) ).toBe( false );
	} );

	it( 'does not try to cancel what cannot be cancelled', () => {
		const event = new WheelEvent( 'wheel', { deltaY: 100, bubbles: true } );
		const prevent = vi.spyOn( event, 'preventDefault' );
		layer.dispatchEvent( event );
		expect( prevent ).not.toHaveBeenCalled();
	} );

	it( 'is left to an element that can still scroll that way', () => {
		const ways = {
			down: { deltaY: 100, deltaX: 5 },
			up: { deltaY: -100, deltaX: 5 },
			right: { deltaX: 100, deltaY: -5 },
			left: { deltaX: -100, deltaY: 5 },
			turned: { deltaY: 100, shiftKey: true },
		};
		const left = ( style: string, at: number ) => {
			const target = scroller( style, at );
			return Object.entries( ways )
				.filter( ( [ , options ] ) => ! turn( target, options ) )
				.map( ( [ name ] ) => name );
		};
		const down = [ 'down', 'right', 'turned' ];
		const up = [ 'up', 'left' ];
		expect( left( 'overflow: auto', 0 ) ).toEqual( down );
		expect( left( 'overflow: scroll', 199.5 ) ).toEqual( up );
		expect( left( 'overflow: auto', 0.5 ) ).toEqual( down );
		expect( left( 'overflow-y: auto; overflow-x: hidden', 100 ) ).toEqual( [
			'down',
			'up',
		] );
		expect( left( 'overflow-x: auto; overflow-y: hidden', 100 ) ).toEqual( [
			'right',
			'left',
			'turned',
		] );
		for ( const value of [ 'visible', 'hidden', 'clip' ] ) {
			expect( left( `overflow: ${ value }`, 100 ) ).toEqual( [] );
		}
		// These begin at 0 on the other side and count down.
		expect( left( 'overflow: auto; direction: rtl', 0 ) ).toEqual( [
			'down',
			'left',
		] );
		expect( left( 'overflow: auto; direction: rtl', -200 ) ).toEqual( [
			'up',
			'right',
			'turned',
		] );
		const reverse = 'overflow: auto; display: flex; flex-direction:';
		expect( left( `${ reverse } column-reverse`, 0 ) ).toEqual( [
			'up',
			'right',
			'turned',
		] );
		expect( left( `${ reverse } row-reverse`, 0 ) ).toEqual( [
			'down',
			'left',
		] );
	} );

	it( 'does not ask the layer itself', () => {
		const event = new WheelEvent( 'wheel', { bubbles: true } );
		const style = vi.spyOn( window, 'getComputedStyle' );
		let answer;
		layer.addEventListener(
			'wheel',
			( given ) => void ( answer = canScroll( given, false, true ) ),
			{ once: true }
		);
		layer.dispatchEvent( event );
		expect( answer ).toBe( false );
		expect( style ).not.toHaveBeenCalled();
	} );
} );

describe( 'the lock of the root', () => {
	const NAME = 'zenlightbox-scroll-lock';
	const WIDTH = '--zenlightbox-scrollbar-width';
	const width = () => root.style.getPropertyValue( WIDTH );

	/**
	 * A window of 1000 with a scrollbar. The root becomes `grown` wider under
	 * the class.
	 */
	function useBar( { bar = 15, grown = 0, gutter = 'auto' } = {} ) {
		vi.stubGlobal( 'innerWidth', 1000 );
		vi.spyOn( root, 'clientWidth', 'get' ).mockReturnValue( 1000 - bar );
		vi.spyOn( root, 'getBoundingClientRect' ).mockImplementation(
			() =>
				( {
					width:
						1000 -
						bar +
						( root.classList.contains( NAME ) ? grown : 0 ),
				} ) as DOMRect
		);
		vi.spyOn( window, 'getComputedStyle' ).mockReturnValue( {
			scrollbarGutter: gutter,
		} as unknown as CSSStyleDeclaration );
	}
	afterEach( () => {
		vi.unstubAllGlobals();
		expect( root.getAttributeNames() ).toEqual( [] );
	} );

	it( 'keeps the place of the scrollbar', () => {
		useBar();
		let free = lockRoot();
		expect( root.classList.contains( NAME ) ).toBe( true );
		// The gutter holds it.
		expect( width() ).toBe( '0px' );
		free();
		useBar( { grown: 18.75 } );
		free = lockRoot();
		expect( width() ).toBe( '18.75px' );
		free();
	} );

	it( 'keeps no place where there is no scrollbar', () => {
		for ( const page of [ { bar: 0 }, { gutter: 'stable' } ] ) {
			useBar( page );
			const free = lockRoot();
			expect( root.classList.contains( NAME ) ).toBe( true );
			expect( root.hasAttribute( 'style' ) ).toBe( false );
			free();
		}
	} );

	it( 'hides the overflow of the body where the window takes it', () => {
		const style = {
			overflow: 'visible',
			contain: 'none',
			containerType: 'normal',
			contentVisibility: 'visible',
		};
		const names = ( ofRoot: object, ofBody: object ) => {
			vi.spyOn( window, 'getComputedStyle' ).mockImplementation(
				( element ) =>
					( {
						...style,
						...( element === root ? ofRoot : ofBody ),
					} ) as CSSStyleDeclaration
			);
			const free = lockRoot();
			const { className } = root;
			free();
			return className;
		};
		for ( const overflow of [
			'auto',
			'scroll',
			'hidden',
			'hidden auto',
		] ) {
			expect( names( {}, { overflow } ) ).toBe(
				`${ NAME } ${ NAME }--body`
			);
			for ( const other of [
				{ overflow: 'hidden auto' },
				{ overflow: 'clip visible' },
				{ contain: 'layout' },
				{ containerType: 'inline-size' },
				{ contentVisibility: 'auto' },
			] ) {
				expect( names( other, { overflow } ) ).toBe( NAME );
			}
			for ( const other of [
				{ contain: 'style' },
				{ contain: 'strict' },
				{ containerType: 'size' },
				{ contentVisibility: 'auto' },
			] ) {
				expect( names( {}, { overflow, ...other } ) ).toBe( NAME );
			}
		}
		for ( const overflow of [ 'visible', 'clip', 'clip visible' ] ) {
			expect( names( {}, { overflow } ) ).toBe( NAME );
		}
	} );

	it( 'ends with the last one', () => {
		useBar();
		for ( const order of [
			[ 0, 1 ],
			[ 1, 0 ],
		] ) {
			const frees = [ lockRoot(), lockRoot() ];
			frees[ order[ 0 ]! ]!();
			// A second call does not count for the other one.
			frees[ order[ 0 ]! ]!();
			expect( root.classList.contains( NAME ) ).toBe( true );
			frees[ order[ 1 ]! ]!();
			expect( root.getAttributeNames() ).toEqual( [] );
		}
	} );

	it( 'leaves the attributes as they were and does not scroll', () => {
		const calls = [
			vi.spyOn( window, 'scrollTo' ).mockReturnValue(),
			vi.spyOn( window, 'scroll' ).mockReturnValue(),
			vi.spyOn( window, 'scrollBy' ).mockReturnValue(),
		];
		useBar( { grown: 15 } );
		for ( const before of [
			{ class: 'js dark', style: 'color: red;' },
			{ class: '', style: '' },
			{ class: 'js' },
			{ style: '--a: 1px;' },
		] ) {
			for ( const [ name, value ] of Object.entries( before ) ) {
				root.setAttribute( name, value );
			}
			const markup = root.cloneNode();
			lockRoot()();
			expect( root.cloneNode().isEqualNode( markup ) ).toBe( true );
			root.removeAttribute( 'class' );
			root.removeAttribute( 'style' );
		}
		for ( const call of calls ) {
			expect( call ).not.toHaveBeenCalled();
		}
	} );

	it( 'keeps what the page changed meanwhile', () => {
		useBar();
		const free = lockRoot();
		root.classList.add( 'menu' );
		root.style.setProperty( 'color', 'red' );
		free();
		expect( root.className ).toBe( 'menu' );
		expect( root.getAttribute( 'style' ) ).toBe( 'color: red;' );
		root.removeAttribute( 'class' );
		root.removeAttribute( 'style' );
	} );

	it( 'finds the root on a page that hides it', () => {
		Object.defineProperty( document, 'documentElement', {
			configurable: true,
			value: document.createElement( 'form' ),
		} );
		useBar();
		const free = lockRoot();
		expect( root.className ).toBe( NAME );
		free();
		Reflect.deleteProperty( document, 'documentElement' );
	} );
} );

it( 'leaves the keys that change the marked text to the browser', () => {
	const text = add( '<p>Some text</p>' );
	const range = document.createRange();
	range.selectNodeContents( text );
	const selection = getSelection()!;
	selection.addRange( range );
	expect( press( layer, 'ArrowRight', { shiftKey: true } ) ).toBe( false );
	expect( press( layer, 'ArrowRight' ) ).toBe( true );
	expect( press( layer, ' ', { shiftKey: true } ) ).toBe( true );
	selection.collapseToStart();
	expect( press( layer, 'ArrowRight', { shiftKey: true } ) ).toBe( true );
	selection.removeAllRanges();
	expect( press( layer, 'ArrowRight', { shiftKey: true } ) ).toBe( true );
} );
