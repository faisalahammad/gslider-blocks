/**
 * When the controls fade, and what holds them. tests/browser/idle.spec.ts shows
 * what a visitor sees of it.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createLightbox, type ZenLightboxOptions } from '../../src/index.js';
import { idle } from '../../src/modules/idle.js';
import { dialogs, useDialog } from './helpers/dialog.js';
import { createFakeEngine } from './helpers/fakeEngine.js';
import { watchLeaks } from './helpers/leaks.js';
import { mockMedia } from './helpers/media.js';

useDialog();

const DELAY = 3000;
const focusable = 'button.zenlightbox-arrow--next';
let leaks: ReturnType< typeof watchLeaks >;
let lightbox: ReturnType< typeof createLightbox >;
/** What `:focus-visible` says, as jsdom has no last input. */
let isFocusVisible: () => boolean;

beforeEach( () => {
	vi.useFakeTimers();
	leaks = watchLeaks();
	isFocusVisible = () => false;
	const { matches } = Element.prototype;
	vi.spyOn( Element.prototype, 'matches' ).mockImplementation( function (
		this: Element,
		selector
	) {
		return selector === ':focus-visible'
			? isFocusVisible()
			: matches.call( this, selector );
	} );
} );
afterEach( () => {
	lightbox.destroy();
	vi.advanceTimersByTime( 100 );
	leaks.check();
	leaks.restore();
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
	vi.useRealTimers();
	document.body.replaceChildren();
} );

const dialog = () => dialogs()[ 0 ]!;
const find = ( selector: string ) =>
	dialog().querySelector< HTMLElement >( selector )!;
const isIdle = () => dialog().classList.contains( 'is-idle' );
const pass = ( time = DELAY ) => vi.advanceTimersByTime( time );

function open( options: object = {} ) {
	lightbox = createLightbox( {
		items: [ { src: '/a.jpg' }, { src: '/b.jpg' }, { src: '/c.jpg' } ],
		engine: createFakeEngine().factory,
		modules: [ idle ],
		idle: true,
		toolbar: [ { id: 'mark', label: 'Mark', onClick() {} } ],
		...options,
	} as ZenLightboxOptions );
	lightbox.open();
}

function point( target: Element, type: string, pointerType = 'mouse' ) {
	const event = new MouseEvent( type, { bubbles: true, cancelable: true } );
	Object.defineProperty( event, 'pointerType', { value: pointerType } );
	target.dispatchEvent( event );
	return event;
}
const press = ( target: Element, key = 'a' ) =>
	target.dispatchEvent(
		new KeyboardEvent( 'keydown', { key, bubbles: true } )
	);

it( 'fades after the delay and not before', () => {
	open();
	pass( DELAY - 1 );
	expect( isIdle() ).toBe( false );
	pass( 1 );
	expect( isIdle() ).toBe( true );
} );

it( 'is off without the option', () => {
	open( { idle: false } );
	pass( 100000 );
	expect( isIdle() ).toBe( false );
} );

it.each( [
	[ 1000, 1000 ],
	[ 60000, 60000 ],
	[ 10, DELAY ],
	[ 60001, DELAY ],
	[ '1000', DELAY ],
] )( 'takes the delay %s as %d', ( idleDelay, wanted ) => {
	const warned = vi.spyOn( console, 'warn' ).mockReturnValue();
	open( { idleDelay } );
	expect( warned ).toHaveBeenCalledTimes( idleDelay === wanted ? 0 : 1 );
	pass( wanted - 1 );
	expect( isIdle() ).toBe( false );
	pass( 1 );
	expect( isIdle() ).toBe( true );
} );

it.each( [
	[ 'a key', () => press( dialog() ) ],
	[
		'focus',
		() =>
			find( focusable ).dispatchEvent(
				new FocusEvent( 'focusin', { bubbles: true } )
			),
	],
	[ 'a move', () => point( find( '.zenlightbox-stage' ), 'pointermove' ) ],
	[ 'a press', () => point( dialog(), 'pointerdown', 'touch' ) ],
] )( 'comes back with %s, and counts from there', ( _, act ) => {
	open();
	pass();
	act();
	expect( isIdle() ).toBe( false );
	pass( DELAY - 1 );
	act();
	pass( DELAY - 1 );
	expect( isIdle() ).toBe( false );
	pass( 1 );
	expect( isIdle() ).toBe( true );
} );

it( 'takes nothing from a press on a faded control', () => {
	open();
	pass();
	const next = find( focusable );
	expect( point( next, 'pointerdown', 'touch' ).defaultPrevented ).toBe(
		false
	);
	next.click();
	expect( lightbox.index ).toBe( 1 );
	expect( isIdle() ).toBe( false );
} );

describe( 'keyboard focus on a control', () => {
	it( 'holds them, until it leaves', () => {
		open();
		isFocusVisible = () => true;
		find( focusable ).focus();
		pass( 10 * DELAY );
		expect( isIdle() ).toBe( false );
		find( focusable ).blur();
		pass();
		expect( isIdle() ).toBe( true );
	} );

	it( 'does not hold them after a click', () => {
		open();
		point( find( focusable ), 'pointerdown' );
		find( focusable ).focus();
		pass();
		expect( isIdle() ).toBe( true );
	} );

	it( 'holds them after a key, until a press', () => {
		open();
		find( focusable ).focus();
		press( find( focusable ), 'Enter' );
		pass( 10 * DELAY );
		expect( isIdle() ).toBe( false );
		point( dialog(), 'pointerdown' );
		pass();
		expect( isIdle() ).toBe( true );
	} );

	it( 'counts where the browser does not know the selector', () => {
		open();
		isFocusVisible = () => {
			throw new SyntaxError( 'No' );
		};
		find( focusable ).focus();
		pass( 10 * DELAY );
		expect( isIdle() ).toBe( false );
	} );

	it( 'is not that of the dialog, or of the page', () => {
		open();
		isFocusVisible = () => true;
		dialog().tabIndex = -1;
		dialog().focus();
		press( dialog() );
		expect( document.activeElement ).toBe( dialog() );
		pass();
		expect( isIdle() ).toBe( true );
	} );
} );

describe( 'a mouse', () => {
	it( 'holds them while it is over one, and a finger does not', () => {
		open();
		point( find( '.zenlightbox-toolbar button' ), 'pointerover' );
		pass( 10 * DELAY );
		expect( isIdle() ).toBe( false );
		point( find( '.zenlightbox-toolbar button' ), 'pointerout', 'touch' );
		pass( DELAY );
		expect( isIdle() ).toBe( false );
		point( find( '.zenlightbox-toolbar button' ), 'pointerout' );
		pass( DELAY );
		expect( isIdle() ).toBe( true );
		point( find( '.zenlightbox-toolbar' ), 'pointermove', 'touch' );
		point( find( '.zenlightbox-toolbar' ), 'pointerover', 'touch' );
		pass();
		expect( isIdle() ).toBe( true );
	} );

	it.each( [ '.zenlightbox-close', '.zenlightbox-stage' ] )(
		'does not over %s',
		( selector ) => {
			open();
			point( find( selector ), 'pointerover' );
			pass();
			expect( isIdle() ).toBe( true );
		}
	);

	it( 'does not when what was under it is gone', () => {
		open();
		point( find( focusable ), 'pointerover' );
		// The arrows go with a list of one item.
		lightbox.setItems( [ { src: '/a.jpg' } ] );
		pass( 2 * DELAY );
		expect( isIdle() ).toBe( true );
	} );
} );

it.each( [ 'is-dragging', 'is-zooming' ] )( '%s holds them', ( name ) => {
	open();
	dialog().classList.add( name );
	pass( 10 * DELAY );
	expect( isIdle() ).toBe( false );
	dialog().classList.remove( name );
	pass();
	expect( isIdle() ).toBe( true );
} );

it.each( [ 'reducedMotion', 'forcedColors' ] as const )(
	'never fades with %s, also when it is set while open',
	( setting ) => {
		const media = mockMedia();
		media[ setting ]( true );
		open();
		pass( 10 * DELAY );
		expect( isIdle() ).toBe( false );
		media[ setting ]( false );
		pass();
		expect( isIdle() ).toBe( true );
		dialog().dispatchEvent( new Event( 'pointermove' ) );
		media[ setting ]( true );
		pass( 10 * DELAY );
		expect( isIdle() ).toBe( false );
	}
);

it( 'starts afresh at every open', () => {
	open();
	pass();
	lightbox.close();
	pass( 1000 );
	expect( dialogs() ).toEqual( [] );
	leaks.check();
	lightbox.open();
	expect( isIdle() ).toBe( false );
	pass();
	expect( isIdle() ).toBe( true );
} );
