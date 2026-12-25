/** Elements that a script of the page gives. Sizes are in the browser spec. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createLightbox } from '../../src/index.js';
import type { ZenLightboxOptions } from '../../src/index.js';
import { allModules } from '../../src/modules/index.js';
import { dialogs, pressEscape, useDialog } from './helpers/dialog.js';
import { createFakeEngine } from './helpers/fakeEngine.js';
import { watchLeaks } from './helpers/leaks.js';

useDialog();

const logged = [ vi.spyOn( console, 'error' ), vi.spyOn( console, 'warn' ) ];
let leaks: ReturnType< typeof watchLeaks >;

beforeEach( () => {
	logged.forEach( ( spy ) => spy.mockReset() );
	leaks = watchLeaks();
} );
afterEach( async () => {
	await later();
	leaks.check();
	leaks.restore();
	vi.unstubAllGlobals();
	logged.forEach( ( spy ) => expect( spy ).not.toHaveBeenCalled() );
	expect( dialogs() ).toEqual( [] );
	document.body.replaceChildren();
} );

/** jsdom has a timer of its own for a moment after focus(). */
const later = () => new Promise( ( done ) => setTimeout( done, 30 ) );
const boxes = () => [
	...document.querySelectorAll< HTMLElement >( '.zenlightbox-element' ),
];
const error = () => document.querySelector( '.is-current.is-error' );

/** A form whose fields hide the members of the element. */
function createCard() {
	const card = document.createElement( 'form' );
	card.className = 'card';
	card.style.color = 'red';
	for ( const name of [ 'contains', 'parentNode', 'remove', 'text' ] ) {
		const field = document.createElement( 'input' );
		field.name = name;
		card.append( field );
	}
	return card;
}

/** An open lightbox and its events. */
function open(
	items: ZenLightboxOptions[ 'items' ],
	options: ZenLightboxOptions = {}
) {
	const engine = createFakeEngine();
	const lightbox = createLightbox( {
		items,
		engine: engine.factory,
		...options,
	} );
	const log: string[] = [];
	lightbox.on( 'load', ( { detail } ) => {
		log.push( `load ${ detail.index }` );
	} );
	lightbox.on( 'error', ( { detail } ) => {
		log.push( `${ detail.reason } ${ detail.index }` );
	} );
	lightbox.open();
	// The dialog of jsdom takes no focus by itself.
	dialogs().at( -1 )!.tabIndex = -1;
	return { lightbox, engine, log };
}
const IMAGE = { src: '/a.jpg' };

describe( 'the element', () => {
	it( 'is shown itself, at once', async () => {
		const card = createCard();
		const { lightbox, log } = open( [ { element: card } ] );
		const [ box ] = boxes();
		expect( [ ...box!.childNodes ] ).toEqual( [ card ] );
		expect( box!.firstChild ).toBe( card );
		expect( box!.className ).toBe(
			'zenlightbox-element zenlightbox-no-drag'
		);
		expect( box!.parentElement!.className ).toBe( 'zenlightbox-media' );
		await later();
		expect( log ).toEqual( [ 'load 0' ] );
		expect( document.querySelector( '.zenlightbox-loader' ) ).toBeNull();
		lightbox.destroy();
	} );

	it( 'is the same after ten visits', () => {
		const card = createCard();
		const before = card.outerHTML;
		const fields = [ ...card.children ];
		const clicked = vi.fn();
		card.addEventListener( 'click', clicked );
		const add = vi.spyOn( card, 'addEventListener' );
		const { lightbox } = open( [ { element: card }, IMAGE ], {
			preload: 0,
		} );
		for ( let visit = 0; visit < 10; visit++ ) {
			expect( boxes()[ 0 ]!.firstChild ).toBe( card );
			lightbox.goTo( 1 );
			expect( boxes() ).toEqual( [] );
			expect( card.isConnected ).toBe( false );
			lightbox.goTo( 0 );
		}
		lightbox.destroy();
		expect( card.outerHTML ).toBe( before );
		expect( [ ...card.children ] ).toEqual( fields );
		expect( add ).not.toHaveBeenCalled();
		card.click();
		expect( clicked ).toHaveBeenCalledOnce();
		card.removeEventListener( 'click', clicked );
	} );

	it.each( [ 'close', 'destroy' ] as const )(
		'has no parent after %s()',
		( method ) => {
			const card = createCard();
			const { lightbox } = open( [ { element: card } ] );
			lightbox[ method ]();
			expect( card.getRootNode() ).toBe( card );
			lightbox.destroy();
		}
	);

	it( 'stays where a script has put it', () => {
		const card = createCard();
		const { lightbox } = open( [ { element: card }, IMAGE ], {
			preload: 0,
		} );
		document.body.append( card );
		lightbox.goTo( 1 );
		expect( document.body.lastChild ).toBe( card );
		lightbox.destroy();
		expect( document.body.lastChild ).toBe( card );
	} );

	it( 'is in the lightbox that showed it last', () => {
		const card = createCard();
		const first = open( [ { element: card } ] );
		const second = open( [ { element: card } ] );
		first.lightbox.destroy();
		expect( boxes()[ 0 ]!.firstChild ).toBe( card );
		second.lightbox.destroy();
	} );

	it( 'is another item when a new list has another one', () => {
		const [ a, b ] = [ createCard(), createCard() ];
		const { lightbox } = open( [ { element: a } ] );
		const [ box ] = boxes();
		lightbox.setItems( [ { element: a }, IMAGE ] );
		expect( boxes() ).toEqual( [ box ] );
		lightbox.setItems( [ { element: b } ] );
		expect( boxes()[ 0 ]!.firstChild ).toBe( b );
		expect( a.isConnected ).toBe( false );
		lightbox.destroy();
	} );

	it( 'has the error state for the second of the same', async () => {
		const card = createCard();
		const { lightbox, log } = open( [
			{ element: card },
			{ element: card },
		] );
		lightbox.goTo( 1 );
		await later();
		expect( error() ).not.toBeNull();
		expect( boxes()[ 0 ]!.firstChild ).toBe( card );
		expect( log ).toContain( 'invalid 1' );
		lightbox.destroy();
	} );

	it( 'has the error state when the dialog is in it', async () => {
		const { lightbox, log } = open( [ { element: document.body } ] );
		await later();
		expect( error() ).not.toBeNull();
		expect(
			document.querySelector( '.zenlightbox-error-retry' )
		).toBeNull();
		expect( log ).toEqual( [ 'invalid 0' ] );
		lightbox.destroy();
	} );
} );

describe( 'focus and keys', () => {
	it.each( [ 'goTo', 'setItems' ] as const )(
		'gives focus inside to the dialog at %s()',
		( method ) => {
			const card = createCard();
			const { lightbox } = open( [ { element: card }, IMAGE ], {
				preload: 0,
			} );
			const field = card.children[ 3 ] as HTMLElement;
			field.focus();
			expect( document.activeElement ).toBe( field );
			if ( method === 'goTo' ) {
				lightbox.goTo( 1 );
			} else {
				lightbox.setItems( [ IMAGE ] );
			}
			expect( document.activeElement ).toBe( dialogs()[ 0 ] );
			lightbox.destroy();
		}
	);

	it( 'leaves the keys to a field, but not Escape', async () => {
		const card = createCard();
		const editable = document.createElement( 'div' );
		editable.setAttribute( 'contenteditable', '' );
		// jsdom does not know it.
		Object.defineProperty( editable, 'isContentEditable', { value: true } );
		card.append( editable );
		const all = Object.fromEntries(
			allModules.map( ( { name } ) => [ name, true ] )
		);
		// jsdom has neither, and a module may need them.
		Object.assign( Element.prototype, { scrollTo() {} } );
		vi.stubGlobal(
			'ResizeObserver',
			class {
				observe() {}
				disconnect() {}
			}
		);
		const { lightbox } = open( [ IMAGE, { element: card }, IMAGE ], {
			modules: allModules,
			...all,
		} );
		lightbox.goTo( 1 );
		for ( const target of [ card.children[ 3 ]!, editable ] ) {
			for ( const key of [ 'ArrowLeft', 'ArrowRight', ' ', '+', '0' ] ) {
				const event = new KeyboardEvent( 'keydown', {
					key,
					bubbles: true,
					cancelable: true,
				} );
				target.dispatchEvent( event );
				expect( event.defaultPrevented, key ).toBe( false );
				expect( lightbox.index, key ).toBe( 1 );
			}
		}
		pressEscape( dialogs()[ 0 ]! );
		await later();
		expect( lightbox.isOpen ).toBe( false );
		lightbox.destroy();
		Reflect.deleteProperty( Element.prototype, 'scrollTo' );
	} );

	it( 'does not close the lightbox with a click', () => {
		const card = createCard();
		const { lightbox, engine } = open( [ { element: card } ] );
		for ( const target of [ card, boxes()[ 0 ]! ] ) {
			engine.tap( target );
			expect( lightbox.isOpen ).toBe( true );
		}
		lightbox.destroy();
	} );

	it( 'is a stop for the keyboard only while it scrolls', () => {
		let check = () => {};
		const seen: unknown[] = [];
		const disconnect = vi.fn();
		vi.stubGlobal(
			'ResizeObserver',
			class {
				constructor( callback: () => void ) {
					check = callback;
				}
				observe = ( element: unknown ) => void seen.push( element );
				disconnect = disconnect;
			}
		);
		const card = createCard();
		const { lightbox } = open( [ { element: card, alt: 'A card' } ], {
			engine: createFakeEngine().factory,
		} );
		const [ box ] = boxes();
		const attributes = () =>
			[ 'tabindex', 'role', 'aria-label' ].map( ( name ) =>
				box!.getAttribute( name )
			);
		expect( seen ).toContain( box );
		expect( seen ).toContain( card );
		check();
		expect( attributes() ).toEqual( [ null, null, null ] );
		Object.defineProperty( box, 'scrollHeight', {
			configurable: true,
			value: 500,
		} );
		check();
		expect( attributes() ).toEqual( [ '0', 'group', 'A card' ] );
		box!.focus();
		Object.defineProperty( box, 'scrollHeight', { value: 0 } );
		check();
		expect( attributes() ).toEqual( [ null, null, null ] );
		expect( document.activeElement ).toBe( dialogs()[ 0 ] );
		disconnect.mockClear();
		lightbox.destroy();
		// The one of the stage and this one.
		expect( disconnect ).toHaveBeenCalledTimes( 2 );
	} );
} );
