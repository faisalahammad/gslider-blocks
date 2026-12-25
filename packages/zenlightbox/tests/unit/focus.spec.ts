import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { holdFocus, moveFocus } from '../../src/core/focus.js';

// Firefox and Safari send no `focusout` for an element that is taken away, and
// neither does jsdom. The first test makes sure of it.
const later = () => new Promise( ( done ) => setTimeout( done, 5 ) );
const add = ( parent: Element, name = 'button' ) =>
	parent.appendChild( document.createElement( name ) );
let dialog: HTMLElement;
let box: HTMLElement;
let button: HTMLElement;
let end: AbortController;
let hasWindow: boolean;
const events: string[] = [];

beforeEach( () => {
	hasWindow = true;
	vi.spyOn( Document.prototype, 'hasFocus' ).mockImplementation(
		() => hasWindow
	);
	dialog = add( document.body, 'div' );
	dialog.tabIndex = -1;
	box = add( dialog, 'div' );
	button = add( box );
	end = new AbortController();
	holdFocus( dialog, end.signal );
	button.focus();
	events.length = 0;
	dialog.addEventListener( 'focusout', () => events.push( 'focusout' ) );
} );
afterEach( () => {
	end.abort();
	document.body.replaceChildren();
	vi.restoreAllMocks();
} );

it.each( [
	[ 'the element with focus', () => button.remove() ],
	[ 'a box around it', () => box.remove() ],
	[ 'all of the dialog', () => dialog.replaceChildren() ],
] )(
	'takes focus back when %s goes away without an event',
	async ( _, lose ) => {
		lose();
		expect( document.activeElement ).toBe( document.body );
		await later();
		expect( events ).toEqual( [] );
		expect( document.activeElement ).toBe( dialog );
	}
);

it( 'follows focus to the next element', async () => {
	const other = add( add( dialog, 'div' ) );
	other.focus();
	other.parentElement!.remove();
	await later();
	expect( document.activeElement ).toBe( dialog );
} );

it( 'leaves focus that went somewhere else', async () => {
	const field = add( document.body, 'input' );
	button.remove();
	field.focus();
	await later();
	expect( document.activeElement ).toBe( field );
} );

it( 'leaves focus on an element beside the one that goes', async () => {
	add( box ).remove();
	await later();
	expect( document.activeElement ).toBe( button );
} );

it( 'does nothing while the window has no focus, or after the end', async () => {
	const focus = vi.spyOn( dialog, 'focus' );
	hasWindow = false;
	button.remove();
	await later();
	expect( document.activeElement ).toBe( document.body );
	hasWindow = true;
	const next = add( box );
	next.focus();
	end.abort();
	next.remove();
	await later();
	expect( document.activeElement ).toBe( document.body );
	expect( focus ).not.toHaveBeenCalled();
} );

describe( 'a dialog that refuses focus, as in the fullscreen of Firefox', () => {
	let child: HTMLElement;
	let isFull: boolean;

	beforeEach( () => {
		isFull = true;
		button.blur();
		// jsdom gives a dialog without a tabindex no focus either.
		dialog = add( document.body, 'dialog' );
		dialog.setAttribute( 'open', '' );
		child = add( dialog, 'div' );
		// jsdom does not know the selector.
		vi.spyOn( child, 'matches' ).mockImplementation(
			( selector: string ) => selector === ':fullscreen' && isFull
		);
	} );

	it( 'gives it to its child until something else takes it', () => {
		expect( moveFocus( dialog ) ).toBe( true );
		expect( document.activeElement ).toBe( child );
		// The visitor goes to another window and comes back.
		child.dispatchEvent( new FocusEvent( 'blur' ) );
		expect( child.getAttribute( 'tabindex' ) ).toBe( '-1' );
		moveFocus( add( child ) );
		expect( child.hasAttribute( 'tabindex' ) ).toBe( false );
	} );

	it( 'leaves nothing on a child that refuses it too', () => {
		vi.spyOn( HTMLElement.prototype, 'focus' ).mockReturnValue();
		expect( moveFocus( dialog ) ).toBe( false );
		expect( child.hasAttribute( 'tabindex' ) ).toBe( false );
	} );

	it( 'keeps it when it takes focus', () => {
		dialog.tabIndex = -1;
		expect( moveFocus( dialog ) ).toBe( true );
		expect( document.activeElement ).toBe( dialog );
		expect( child.hasAttribute( 'tabindex' ) ).toBe( false );
	} );

	it( 'gives its child none outside of fullscreen', () => {
		isFull = false;
		expect( moveFocus( dialog ) ).toBe( false );
		expect( child.hasAttribute( 'tabindex' ) ).toBe( false );
	} );
} );
