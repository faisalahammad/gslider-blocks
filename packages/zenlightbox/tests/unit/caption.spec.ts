import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	createLightbox,
	type ZenLightboxItem,
	type ZenLightboxOptions,
} from '../../src/index.js';
import { caption as captionModule } from '../../src/modules/caption.js';
import { dialogs, useDialog } from './helpers/dialog.js';
import { createFakeEngine } from './helpers/fakeEngine.js';
import { watchLeaks } from './helpers/leaks.js';

useDialog();

const errors = vi.spyOn( console, 'error' );
const warnings = vi.spyOn( console, 'warn' );
let leaks: ReturnType< typeof watchLeaks >;

/** jsdom has no layout: the test says how high the text is. */
const BOX_HEIGHT = 100;
let textHeight = 0;
let heights: { mockRestore(): void }[] = [];
/** The observers that run, each with what it calls. */
const observers = new Set< () => void >();
class FakeObserver {
	constructor( private readonly call: () => void ) {}
	observe() {
		observers.add( this.call );
	}
	disconnect() {
		observers.delete( this.call );
	}
}
function resize( height: number ) {
	textHeight = height;
	observers.forEach( ( call ) => call() );
}

beforeEach( () => {
	errors.mockReset();
	warnings.mockReset();
	textHeight = 20;
	vi.stubGlobal( 'ResizeObserver', FakeObserver );
	const { prototype } = Element;
	heights = [
		vi
			.spyOn( prototype, 'clientHeight', 'get' )
			.mockReturnValue( BOX_HEIGHT ),
		vi
			.spyOn( prototype, 'scrollHeight', 'get' )
			.mockImplementation( () => Math.max( BOX_HEIGHT, textHeight ) ),
	];
	leaks = watchLeaks();
} );
afterEach( async () => {
	// jsdom looks after a change of focus once more, in its next frame.
	await new Promise( ( done ) => setTimeout( done, 40 ) );
	leaks.check();
	leaks.restore();
	expect( observers.size ).toBe( 0 );
	expect( dialogs() ).toEqual( [] );
	vi.unstubAllGlobals();
	heights.forEach( ( spy ) => spy.mockRestore() );
	expect( errors ).not.toHaveBeenCalled();
	expect( warnings ).not.toHaveBeenCalled();
} );

const box = () =>
	document.querySelector< HTMLElement >( '.zenlightbox-caption' )!;
const content = () => box().firstElementChild!;
const hasCaption = () => dialogs()[ 0 ]!.classList.contains( 'has-caption' );
const items = (
	...captions: ZenLightboxItem[ 'caption' ][]
): ZenLightboxItem[] =>
	captions.map( ( caption, at ) => ( { src: `/${ at }.jpg`, caption } ) );

/** jsdom gives focus to a dialog only when it has a tab index. */
const takeFocus = () => void ( dialogs()[ 0 ]!.tabIndex = -1 );

function create( list: ZenLightboxItem[], options: object = {} ) {
	return createLightbox( {
		items: list,
		engine: createFakeEngine().factory,
		modules: [ captionModule ],
		...options,
	} as ZenLightboxOptions );
}

describe( 'a text', () => {
	it( 'is shown and follows the item', () => {
		const lightbox = create( items( 'One\nTwo', undefined, 'Three', ' ' ) );
		lightbox.open();
		expect( box().outerHTML ).toBe(
			'<div class="zenlightbox-caption zenlightbox-no-drag">' +
				'<div class="zenlightbox-caption-text">One\nTwo</div></div>'
		);
		expect( box().nextElementSibling!.className ).toBe(
			'zenlightbox-live'
		);
		expect( hasCaption() ).toBe( true );
		const seen = [ 1, 2, 3 ].map( ( index ) => {
			lightbox.goTo( index );
			return [ content().textContent, hasCaption() ];
		} );
		expect( seen ).toEqual( [
			[ '', false ],
			[ 'Three', true ],
			[ '', false ],
		] );
		lightbox.destroy();
	} );

	it( 'is never markup', () => {
		const text = '<b>x</b><img src=x onerror=alert(1)>&amp;';
		const lightbox = create( items( text ) );
		lightbox.open();
		expect( content().childElementCount ).toBe( 0 );
		expect( content().childNodes ).toHaveLength( 1 );
		expect( content().textContent ).toBe( text );
		lightbox.destroy();
	} );

	it( 'does not take the place of a missing `alt`, or the other way', () => {
		const lightbox = create( [
			{ src: '/a.jpg', caption: 'A' },
			{ src: '/b.jpg', alt: 'B' },
		] );
		lightbox.open();
		expect( document.querySelector( 'img' )!.alt ).toBe( '' );
		lightbox.goTo( 1 );
		expect( hasCaption() ).toBe( false );
		expect(
			document.querySelectorAll( '[aria-describedby]' )
		).toHaveLength( 0 );
		lightbox.destroy();
	} );

	it( 'follows a new list, and stays when it is the same', () => {
		const lightbox = create( items( 'A', 'B' ) );
		lightbox.open();
		const node = content().firstChild;
		lightbox.setItems( items( 'A', 'B', 'C' ) );
		expect( content().firstChild ).toBe( node );
		lightbox.setItems( items( 'D' ) );
		expect( content().textContent ).toBe( 'D' );
		lightbox.destroy();
	} );

	it( 'is the one of the item that a listener moves on to', () => {
		const lightbox = create( items( 'A', 'B', 'C' ) );
		lightbox.on( 'change', ( { detail } ) => {
			if ( detail.index === 1 ) {
				lightbox.goTo( 2 );
			}
		} );
		lightbox.open();
		lightbox.goTo( 1 );
		expect( content().textContent ).toBe( 'C' );
		lightbox.destroy();
	} );
} );

describe( 'an element of the page', () => {
	it( 'is lent for as long as its item is shown', () => {
		const element = document.createElement( 'p' );
		element.innerHTML = 'By <a href="/a" class="b">C</a>';
		const before = element.outerHTML;
		document.body.append( element );
		const lightbox = create( items( element, 'Text' ) );
		lightbox.open();
		expect( content().firstChild ).toBe( element );
		expect( hasCaption() ).toBe( true );
		lightbox.goTo( 1 );
		expect( element.parentNode ).toBeNull();
		expect( content().textContent ).toBe( 'Text' );
		lightbox.goTo( 0 );
		expect( content().firstChild ).toBe( element );
		lightbox.close();
		expect( element.parentNode ).toBeNull();
		expect( element.outerHTML ).toBe( before );
	} );

	it( 'leaves focus in the dialog when it goes', () => {
		const element = document.createElement( 'p' );
		element.innerHTML = '<button type="button">C</button>';
		const lightbox = create( items( element, 'Text' ) );
		lightbox.open();
		takeFocus();
		element.querySelector( 'button' )!.focus();
		lightbox.goTo( 1 );
		expect( document.activeElement ).toBe( dialogs()[ 0 ] );
		lightbox.destroy();
	} );
} );

describe( 'a caption that scrolls', () => {
	const names = [ 'tabindex', 'role', 'aria-label' ];
	const read = () => names.map( ( name ) => box().getAttribute( name ) );
	const SCROLLING = [ '0', 'group', 'Caption' ];
	const STILL = [ null, null, null ];

	it( 'is a stop for the keyboard, with a name', () => {
		const lightbox = create( items( 'A', 'B', undefined ) );
		lightbox.open();
		expect( read() ).toEqual( STILL );
		resize( BOX_HEIGHT + 1 );
		expect( read() ).toEqual( STILL );
		resize( 300 );
		expect( read() ).toEqual( SCROLLING );
		resize( 20 );
		expect( read() ).toEqual( STILL );

		textHeight = 300;
		lightbox.goTo( 1 );
		expect( read() ).toEqual( SCROLLING );
		box().scrollTop = 50;
		box().focus();
		lightbox.goTo( 0 );
		expect( box().scrollTop ).toBe( 0 );
		expect( document.activeElement ).toBe( box() );
		lightbox.destroy();
	} );

	it( 'gives focus to the dialog before it stops to scroll', () => {
		const lightbox = create( items( 'A', undefined ) );
		textHeight = 300;
		lightbox.open();
		takeFocus();
		box().focus();
		resize( 20 );
		expect( document.activeElement ).toBe( dialogs()[ 0 ] );

		resize( 300 );
		box().focus();
		textHeight = 0;
		lightbox.goTo( 1 );
		expect( document.activeElement ).toBe( dialogs()[ 0 ] );
		expect( read() ).toEqual( STILL );
		lightbox.destroy();
	} );
} );

describe( 'the option `caption`', () => {
	it( 'turns it off', () => {
		const lightbox = create( items( 'A' ), { caption: false } );
		lightbox.open();
		expect( box() ).toBeNull();
		expect( hasCaption() ).toBe( false );
		lightbox.destroy();
	} );

	it( 'is unknown without the module', () => {
		const lightbox = create( items( 'A' ), { modules: [], caption: true } );
		expect( warnings ).toHaveBeenCalledOnce();
		expect( warnings.mock.calls[ 0 ]!.join( ' ' ) ).toContain( 'caption' );
		warnings.mockReset();
		lightbox.open();
		expect( box() ).toBeNull();
		lightbox.destroy();
	} );
} );

it( 'keeps the arrows, Home and End to itself', () => {
	const lightbox = create( items( 'a', 'b', 'c' ) );
	lightbox.open();
	lightbox.goTo( 1 );
	const press = ( target: Element, key: string, shiftKey = false ) =>
		target.dispatchEvent(
			new KeyboardEvent( 'keydown', {
				key,
				shiftKey,
				bubbles: true,
				cancelable: true,
				composed: true,
			} )
		);
	for ( const target of [ box(), content() ] ) {
		for ( const key of [ 'ArrowLeft', 'ArrowRight', 'Home', 'End' ] ) {
			press( target, key );
			press( target, key, true );
			expect( lightbox.index, key ).toBe( 1 );
		}
	}
	press( dialogs()[ 0 ]!, 'ArrowRight' );
	expect( lightbox.index ).toBe( 2 );
	lightbox.destroy();
} );
