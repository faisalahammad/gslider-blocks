// @vitest-environment-options { "url": "https://example.com/shop/page.html" }
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { MockInstance } from 'vitest';
import { EVENT_NAMES } from '../../src/core/events.js';
import { createLightbox, isSupported } from '../../src/index.js';
import type {
	ZenLightboxInstance,
	ZenLightboxItem,
	ZenLightboxOptions,
} from '../../src/index.js';
import {
	dialogs,
	fakeAnimation,
	modal,
	pressEscape,
	runAnimations,
	stopAnimations,
	useDialog,
} from './helpers/dialog.js';
import { createFakeEngine } from './helpers/fakeEngine.js';
import { mockMedia } from './helpers/media.js';

useDialog();

const items = [ { src: 'a.jpg' }, { src: 'b.jpg' }, { src: 'c.jpg' } ];
const logged = vi.spyOn( console, 'error' );

beforeEach( () => void logged.mockReset() );
afterEach( () => {
	stopAnimations();
	expect( logged ).not.toHaveBeenCalled();
	for ( const name of Object.keys( document ) ) {
		Reflect.deleteProperty( document, name );
	}
	document.body.replaceChildren();
	for ( const element of [ document.documentElement, document.body ] ) {
		expect( element.getAttributeNames() ).toEqual( [] );
	}
} );

/** A lightbox of three images, and the names of its events in order. */
function create( options: ZenLightboxOptions = {} ) {
	const { factory: engine } = createFakeEngine();
	const lightbox = createLightbox( { items, engine, ...options } );
	const log: string[] = [];
	for ( const name of EVENT_NAMES ) {
		lightbox.on( name, () => void log.push( name ) );
	}
	return { lightbox, log };
}

/** The one dialog in the page and what is in it. */
function parts() {
	expect( dialogs() ).toHaveLength( 1 );
	const dialog = dialogs()[ 0 ]!;
	return {
		dialog,
		button: dialog.querySelector< HTMLElement >( '.zenlightbox-close' )!,
		backdrop: dialog.querySelector< HTMLElement >(
			'.zenlightbox-backdrop'
		)!,
	};
}

const later = () => new Promise( ( done ) => setTimeout( done, 5 ) );
const click = ( element: Element, detail = 1 ) =>
	element.dispatchEvent(
		new MouseEvent( 'click', { bubbles: true, detail } )
	);

describe( 'createLightbox', () => {
	it( 'touches nothing before open()', () => {
		const listen = vi.spyOn( EventTarget.prototype, 'addEventListener' );
		const build = vi.spyOn( Document.prototype, 'createElement' );
		const { lightbox } = create();
		expect( listen ).not.toHaveBeenCalled();
		expect( build ).not.toHaveBeenCalled();
		expect( lightbox.index ).toBe( 0 );
		expect( lightbox.isOpen ).toBe( false );
		expect( lightbox.items.map( ( { type } ) => type ) ).toEqual(
			Array( 3 ).fill( 'image' )
		);
		expect( Object.isFrozen( lightbox.items ) ).toBe( true );
		expect( Object.isFrozen( lightbox ) ).toBe( true );
		vi.restoreAllMocks();
		logged.mockReset();
	} );

	it( 'takes anything as options', () => {
		const warn = vi.spyOn( console, 'warn' ).mockReturnValue();
		for ( const options of [
			undefined,
			null,
			5,
			'#gallery',
			[],
			() => {},
			{ items: 5, on: 5, labels: 5, dir: 5 },
		] ) {
			const lightbox = createLightbox( options as ZenLightboxOptions );
			expect( lightbox.items ).toEqual( [] );
			expect( lightbox.open() ).toBe( false );
			expect( lightbox.close() ).toBe( false );
			lightbox.destroy();
		}
		warn.mockRestore();
	} );
} );

describe( 'open', () => {
	it( 'builds the tree in the body', () => {
		const { lightbox } = create( {
			labels: { dialog: 'Bilder', close: () => 'Schlie\u00dfen' },
		} );
		document.documentElement.lang = 'de';
		expect( lightbox.open() ).toBe( true );
		document.documentElement.removeAttribute( 'lang' );
		const { dialog, button, backdrop } = parts();
		expect( dialog.parentNode ).toBe( document.body );
		expect( dialog.open ).toBe( true );
		expect(
			Object.fromEntries(
				dialog
					.getAttributeNames()
					.map( ( name ) => [ name, dialog.getAttribute( name ) ] )
			)
		).toEqual( {
			class: 'zenlightbox is-open',
			'aria-label': 'Bilder',
			autofocus: '',
			lang: 'de',
			dir: 'ltr',
			open: '',
		} );
		expect( dialog.children ).toHaveLength( 1 );
		const wrapper = dialog.firstElementChild!;
		expect( wrapper.className ).toBe( 'zenlightbox-wrapper' );
		expect( [ ...wrapper.children ] ).toEqual( [
			backdrop,
			wrapper.querySelector( '.zenlightbox-stage' ),
			wrapper.querySelector( '.zenlightbox-toolbar' ),
			button,
			wrapper.querySelector( '.zenlightbox-arrow--previous' ),
			wrapper.querySelector( '.zenlightbox-arrow--next' ),
			wrapper.querySelector( '.zenlightbox-live' ),
		] );
		expect( button.getAttribute( 'type' ) ).toBe( 'button' );
		expect( button.getAttribute( 'aria-label' ) ).toBe( 'Schlie\u00dfen' );
		expect( button.children ).toHaveLength( 1 );
		expect( document.body.querySelector( '[style], [id]' ) ).toBeNull();
		lightbox.destroy();
	} );

	it( 'moves the index into the list', () => {
		const { lightbox } = create();
		for ( const [ given, index ] of [
			[ undefined, 0 ],
			[ 1, 1 ],
			[ 2, 2 ],
			[ 3, 2 ],
			[ 2 ** 31, 2 ],
			[ Infinity, 2 ],
			[ -1, 0 ],
			[ -Infinity, 0 ],
			[ NaN, 0 ],
			[ 1.5, 0 ],
			[ '1', 0 ],
			[ null, 0 ],
			[ { opener: document.body }, 0 ],
			[ Object( 1 ), 0 ],
			[ Symbol( 'x' ), 0 ],
			[ 1n, 0 ],
		] ) {
			expect( lightbox.open( given as number ) ).toBe( true );
			expect( lightbox.index ).toBe( index );
			lightbox.close();
			expect( lightbox.index ).toBe( index );
		}
	} );

	it( 'tells the item and the opener', () => {
		const details: unknown[] = [];
		const { lightbox } = create( {
			on: {
				beforeopen: ( { detail } ) => details.push( detail ),
				open: ( { detail } ) => details.push( detail ),
				beforeclose: ( { detail } ) => details.push( detail ),
				close: ( { detail } ) => details.push( detail ),
				destroy: ( { detail } ) => details.push( detail ),
			},
		} );
		const opener = document.createElement( 'a' );
		lightbox.open( 1, { opener } );
		lightbox.destroy();
		const item = lightbox.items[ 1 ];
		expect( details ).toEqual( [
			{ index: 1, item, opener, originalEvent: null },
			{ index: 1, item, opener },
			{ index: 1, item },
			{},
		] );
	} );

	it( 'counts an opener that is no HTML element as null', () => {
		const opener = vi.fn();
		const { lightbox } = create( {
			on: { open: ( { detail } ) => opener( detail.opener ) },
		} );
		for ( const options of [
			null,
			5,
			{ opener: '#a' },
			{ opener: {} },
			{ opener: document },
			{
				get opener() {
					throw new Error( 'No' );
				},
			},
		] ) {
			lightbox.open( 0, options as object );
			expect( opener ).toHaveBeenLastCalledWith( null );
			lightbox.close();
		}
		expect( opener ).toHaveBeenCalledTimes( 6 );
	} );

	it( 'takes language and direction of the opener', () => {
		document.body.innerHTML =
			'<div lang="ar" dir="rtl"><a id="a"></a></div>';
		const { lightbox } = create();
		lightbox.open( 0, { opener: document.getElementById( 'a' ) } );
		expect( parts().dialog.lang ).toBe( 'ar' );
		expect( parts().dialog.dir ).toBe( 'rtl' );
		lightbox.close();
		lightbox.open();
		expect( parts().dialog.hasAttribute( 'lang' ) ).toBe( false );
		expect( parts().dialog.dir ).toBe( 'ltr' );
		lightbox.close();
	} );

	it( 'does nothing without an item, a dialog or a body', () => {
		const none = create( { items: [] } );
		expect( none.lightbox.open() ).toBe( false );

		const { lightbox, log } = create();
		const { showModal } = HTMLDialogElement.prototype;
		Reflect.deleteProperty( HTMLDialogElement.prototype, 'showModal' );
		expect( lightbox.open() ).toBe( false );
		HTMLDialogElement.prototype.showModal = showModal;

		vi.stubGlobal( 'HTMLDialogElement', undefined );
		expect( lightbox.open() ).toBe( false );
		vi.unstubAllGlobals();

		const { body } = document;
		body.remove();
		expect( lightbox.open() ).toBe( false );
		document.documentElement.append( body );
		expect( [ ...none.log, ...log ] ).toEqual( [] );
	} );

	it( 'leaves nothing when the dialog does not show', () => {
		const { lightbox, log } = create();
		const proto = HTMLDialogElement.prototype;
		const { showModal } = proto;
		const abort = vi.spyOn( AbortController.prototype, 'abort' );
		const style = document.createElement( 'style' );
		document.head.append( style );
		for ( const prepare of [
			() => {
				proto.showModal = () => {
					throw new Error( 'No' );
				};
			},
			// A listener of the page for "beforetoggle" can stop it.
			() => {
				proto.showModal = () => {};
				style.textContent = 'dialog { display: block }';
			},
			() => {
				proto.showModal = showModal;
				style.textContent = 'dialog { display: none !important }';
			},
			() => {
				style.textContent = 'dialog { visibility: hidden !important }';
			},
		] ) {
			prepare();
			expect( lightbox.open() ).toBe( false );
			expect( lightbox.isOpen ).toBe( false );
			expect( dialogs() ).toEqual( [] );
		}
		style.remove();
		// It ends the listeners of the open that failed.
		expect( abort ).toHaveBeenCalledTimes( 4 );
		abort.mockRestore();
		expect( log ).toEqual( Array( 4 ).fill( 'beforeopen' ) );
		expect( lightbox.open() ).toBe( true );
		lightbox.destroy();
	} );

	it( 'builds nothing when a listener cancels it or destroys', () => {
		const build = vi.spyOn( Document.prototype, 'createElement' );
		const cancelled = create( {
			on: { beforeopen: ( event ) => event.preventDefault() },
		} );
		expect( cancelled.lightbox.open( 2 ) ).toBe( false );
		expect( cancelled.lightbox.index ).toBe( 0 );
		expect( cancelled.log ).toEqual( [ 'beforeopen' ] );
		const destroyed = create( {
			on: { beforeopen: ( event ) => event.lightbox.destroy() },
		} );
		expect( destroyed.lightbox.open() ).toBe( false );
		expect( build ).not.toHaveBeenCalled();
		build.mockRestore();
	} );

	it( 'follows the options', () => {
		const src = 'data:image/png,x';
		expect( create( { items: [ { src } ] } ).lightbox.items[ 0 ] ).toEqual(
			expect.objectContaining( { src: '' } )
		);
		const { lightbox } = create( {
			items: [ { src } ],
			allowLocalSources: true,
			lang: 'ar',
			dir: 'rtl',
		} );
		expect( lightbox.items[ 0 ] ).toEqual(
			expect.objectContaining( { src } )
		);
		lightbox.open();
		expect( parts().dialog.lang ).toBe( 'ar' );
		expect( parts().dialog.dir ).toBe( 'rtl' );
		lightbox.close();
	} );

	it( 'opens into the real body', () => {
		const form = document.createElement( 'form' );
		for ( const name of [ 'body', 'createElement', 'documentElement' ] ) {
			Object.defineProperty( document, name, {
				value: form,
				configurable: true,
				enumerable: true,
			} );
		}
		const { lightbox } = create();
		expect( lightbox.open() ).toBe( true );
		expect( parts().dialog.parentNode ).toBe(
			document.querySelector( 'body' )
		);
		lightbox.destroy();
	} );

	it( 'survives a changed Object.prototype', () => {
		const names = [
			'items',
			'opener',
			'closeOnBackdrop',
			'dialog',
			'once',
		];
		for ( const name of names ) {
			Object.defineProperty( Object.prototype, name, {
				value: false,
				configurable: true,
				writable: true,
			} );
		}
		const { lightbox, log } = create();
		const didOpen = lightbox.open();
		const { dialog, backdrop } = parts();
		const label = dialog.getAttribute( 'aria-label' );
		click( backdrop );
		for ( const name of names ) {
			Reflect.deleteProperty( Object.prototype, name );
		}
		expect( didOpen ).toBe( true );
		expect( label ).toBe( 'Media viewer' );
		expect( log ).toEqual( [
			'beforeopen',
			'open',
			'beforeclose',
			'close',
		] );
	} );
} );

describe( 'close', () => {
	it( 'has a cause for each way', () => {
		const causes: string[] = [];
		const { lightbox, log } = create( {
			on: {
				beforeclose: ( { detail } ) => void causes.push( detail.cause ),
			},
		} );
		for ( const close of [
			() => lightbox.close(),
			() => click( parts().button ),
			// A key on the button gives a click without a count.
			() => parts().button.click(),
			() => click( parts().button.querySelector( 'path' )! ),
			() => click( parts().backdrop ),
			() => pressEscape( parts().dialog ),
		] ) {
			lightbox.open();
			log.length = 0;
			close();
			expect( log ).toEqual( [ 'beforeclose', 'close' ] );
			expect( dialogs() ).toEqual( [] );
			expect( lightbox.isOpen ).toBe( false );
		}
		expect( causes ).toEqual( [
			'api',
			'button',
			'button',
			'button',
			'backdrop',
			'escape',
		] );
	} );

	it( 'does not follow other clicks and other events', () => {
		const { lightbox, log } = create();
		lightbox.open();
		const { dialog, button, backdrop } = parts();
		click( dialog );
		click( dialog.firstElementChild! );
		// The second half of a double click on the opener.
		click( backdrop, 2 );
		click( button, 2 );
		// The context menu on a Mac.
		for ( const element of [ backdrop, button ] ) {
			element.dispatchEvent(
				new MouseEvent( 'click', { bubbles: true, ctrlKey: true } )
			);
		}
		// A file field inside sends a "cancel" that goes up to the dialog.
		const field = button.parentNode!.appendChild(
			document.createElement( 'input' )
		);
		for ( const type of [ 'cancel', 'close' ] ) {
			field.dispatchEvent( new Event( type, { bubbles: true } ) );
		}
		expect( log ).toEqual( [ 'beforeopen', 'open' ] );
		lightbox.destroy();

		const other = create( { closeOnBackdrop: false } );
		other.lightbox.open();
		click( parts().backdrop );
		expect( other.lightbox.isOpen ).toBe( true );
		click( parts().button );
		expect( other.lightbox.isOpen ).toBe( false );
	} );

	it( 'can be cancelled, but not when the browser closes', async () => {
		const { lightbox, log } = create( {
			on: { beforeclose: ( event ) => event.preventDefault() },
		} );
		lightbox.open();
		const { dialog, button } = parts();
		expect( lightbox.close() ).toBe( false );
		click( button );
		expect( pressEscape( dialog ).defaultPrevented ).toBe( true );
		expect( lightbox.isOpen ).toBe( true );
		expect( dialog.className ).toBe( 'zenlightbox is-open' );
		log.length = 0;

		pressEscape( dialog, false );
		await later();
		expect( log ).toEqual( [ 'beforeclose', 'close' ] );
		expect( dialogs() ).toEqual( [] );
	} );

	it( 'follows a dialog that a script of the page closes', async () => {
		const { lightbox, log } = create();
		lightbox.open();
		parts().dialog.close();
		expect( lightbox.isOpen ).toBe( false );
		await later();
		expect( log ).toEqual( [ 'beforeopen', 'open', 'close' ] );
		expect( dialogs() ).toEqual( [] );
	} );

	it( 'counts a dialog that was moved in the page as closed', () => {
		const { lightbox, log } = create();
		lightbox.open();
		modal.delete( dialogs()[ 0 ]! );
		expect( lightbox.isOpen ).toBe( false );
		expect( lightbox.open( 1 ) ).toBe( true );
		expect( lightbox.isOpen ).toBe( true );
		expect( dialogs() ).toHaveLength( 1 );
		expect( log ).toEqual( [
			'beforeopen',
			'open',
			'close',
			'beforeopen',
			'open',
		] );
		lightbox.destroy();
	} );

	it( 'notices what a script of the page does to the dialog', async () => {
		const opener = document.createElement( 'button' );
		// So that a new body that takes the button changes nothing in the old one.
		const holder = document.createElement( 'div' );
		const takes: ( ( dialog: HTMLDialogElement ) => void )[] = [
			( dialog ) => dialog.remove(),
			( dialog ) => dialog.close(),
			( dialog ) => dialog.removeAttribute( 'open' ),
			( dialog ) => {
				modal.delete( dialog );
				const wrapper = document.createElement( 'div' );
				wrapper.append( ...document.body.childNodes );
				document.body.append( wrapper );
			},
			( dialog ) => {
				modal.delete( dialog );
				const body = document.createElement( 'body' );
				body.append( opener );
				document.body.replaceWith( body );
			},
		];
		for ( const take of takes ) {
			holder.append( opener );
			document.body.append( holder );
			const { lightbox, log } = create( { scrollLock: 'root' } );
			lightbox.open( 0, { opener } );
			expect( document.documentElement.className ).toBe(
				'zenlightbox-scroll-lock'
			);
			take( parts().dialog );
			// Before any other task of the page.
			await Promise.resolve();
			expect( log ).toEqual( [ 'beforeopen', 'open', 'close' ] );
			expect( dialogs() ).toEqual( [] );
			expect( document.documentElement.className ).toBe( '' );
			expect( document.activeElement ).toBe( opener );
			await later();
			expect( log ).toHaveLength( 3 );
		}
	} );

	it( 'stops watching the page when it is closed', () => {
		const stop = vi.spyOn( MutationObserver.prototype, 'disconnect' );
		const { lightbox } = create();
		lightbox.open();
		expect( stop ).not.toHaveBeenCalled();
		lightbox.destroy();
		// The one for the dialog, and the one for its focus.
		expect( stop ).toHaveBeenCalledTimes( 2 );
		stop.mockRestore();
	} );

	it( 'does not mind what else changes in the page', async () => {
		const { lightbox, log } = create();
		lightbox.open();
		document.body.append( document.createElement( 'p' ) );
		await later();
		expect( log ).toEqual( [ 'beforeopen', 'open' ] );
		lightbox.destroy();
	} );

	it( 'catches up when a script of the page took the dialog away', () => {
		const cases: [ keyof ZenLightboxInstance, unknown, string[] ][] = [
			[ 'open', true, [ 'close', 'beforeopen', 'open' ] ],
			[ 'close', false, [ 'close' ] ],
			[ 'destroy', undefined, [ 'close', 'destroy' ] ],
		];
		for ( const take of [ 'remove', 'close' ] as const ) {
			for ( const [ method, answer, events ] of cases ) {
				const { lightbox, log } = create();
				lightbox.open();
				parts().dialog[ take ]();
				expect( lightbox.isOpen ).toBe( false );
				log.length = 0;
				expect( ( lightbox[ method ] as () => unknown )() ).toBe(
					answer
				);
				expect( log ).toEqual( events );
				lightbox.destroy();
				expect( dialogs() ).toEqual( [] );
			}
		}
	} );
} );

describe( 'the fades', () => {
	beforeEach( () => void vi.useFakeTimers() );
	afterEach( () => {
		// The events of the stand-in.
		vi.advanceTimersByTime( 1 );
		expect( vi.getTimerCount() ).toBe( 0 );
		vi.useRealTimers();
	} );
	const settle = () => vi.advanceTimersByTimeAsync( 0 );

	it( 'end before the state changes', async () => {
		const { lightbox, log } = create();
		const opening = fakeAnimation();
		const ask = runAnimations( opening.animation );
		lightbox.open();
		const { dialog } = parts();
		expect( ask ).toHaveBeenCalledWith( { subtree: true } );
		expect( dialog.className ).toBe( 'zenlightbox is-opening' );
		expect( log ).toEqual( [ 'beforeopen', 'open' ] );
		opening.finish();
		await settle();
		expect( dialog.className ).toBe( 'zenlightbox is-open' );

		const closing = fakeAnimation();
		runAnimations( closing.animation );
		expect( lightbox.close() ).toBe( true );
		expect( dialog.className ).toBe( 'zenlightbox is-closing' );
		expect( lightbox.isOpen ).toBe( true );
		expect( lightbox.close() ).toBe( false );
		expect( pressEscape( dialog ).defaultPrevented ).toBe( true );
		expect( log ).toEqual( [ 'beforeopen', 'open', 'beforeclose' ] );
		// One that is cancelled is over too.
		closing.cancel();
		await settle();
		expect( log.at( -1 ) ).toBe( 'close' );
		expect( dialogs() ).toEqual( [] );
	} );

	it( 'are not waited for with less motion', () => {
		const { lightbox, log } = create();
		const { reducedMotion } = mockMedia();
		runAnimations( fakeAnimation().animation );
		reducedMotion( true );
		lightbox.open();
		const { dialog } = parts();
		expect( dialog.className ).toBe( 'zenlightbox is-open' );
		lightbox.close();
		expect( log.at( -1 ) ).toBe( 'close' );
		// The answer of the moment counts.
		reducedMotion( false );
		lightbox.open();
		expect( parts().dialog.className ).toBe( 'zenlightbox is-opening' );
		lightbox.destroy();
		vi.unstubAllGlobals();
	} );

	it( 'are left when the lightbox closes in the middle', async () => {
		const { lightbox } = create();
		const opening = fakeAnimation();
		const closing = fakeAnimation();
		runAnimations( opening.animation );
		lightbox.open();
		const { dialog } = parts();
		runAnimations( closing.animation );
		lightbox.close();
		opening.finish();
		await settle();
		expect( dialog.className ).toBe( 'zenlightbox is-closing' );
		closing.finish();
		await settle();
		expect( dialogs() ).toEqual( [] );
	} );

	it( 'take no longer than the limit', async () => {
		const { lightbox, log } = create();
		runAnimations( fakeAnimation().animation );
		lightbox.open();
		const { dialog } = parts();
		await vi.advanceTimersByTimeAsync( 999 );
		expect( dialog.className ).toBe( 'zenlightbox is-opening' );
		await vi.advanceTimersByTimeAsync( 1 );
		expect( dialog.className ).toBe( 'zenlightbox is-open' );
		lightbox.close();
		await vi.advanceTimersByTimeAsync( 999 );
		expect( log ).not.toContain( 'close' );
		await vi.advanceTimersByTimeAsync( 1 );
		expect( log ).toContain( 'close' );
	} );

	it( 'do not wait for what never ends', () => {
		const { lightbox } = create();
		const all = [
			fakeAnimation( { endTime: Infinity } ),
			fakeAnimation( { playState: 'paused' } ),
			fakeAnimation( { playState: 'finished' } ),
		].map( ( { animation } ) => animation );
		runAnimations( ...all );
		lightbox.open();
		expect( parts().dialog.className ).toBe( 'zenlightbox is-open' );
		lightbox.close();
		expect( dialogs() ).toEqual( [] );
		runAnimations().mockImplementation( () => {
			throw new Error( 'No' );
		} );
		lightbox.open();
		lightbox.close();
		expect( dialogs() ).toEqual( [] );
	} );

	it( 'are cut short by open() and destroy()', async () => {
		const { lightbox, log } = create();
		const old = fakeAnimation();
		runAnimations( old.animation );
		lightbox.open();
		const first = parts().dialog;
		lightbox.close();
		log.length = 0;
		expect( lightbox.open( 1 ) ).toBe( true );
		expect( parts().dialog ).not.toBe( first );
		expect( log ).toEqual( [ 'close', 'beforeopen', 'open' ] );
		// The end of the first fade does not reach the second dialog.
		runAnimations( fakeAnimation().animation );
		lightbox.close();
		old.finish();
		await settle();
		expect( lightbox.isOpen ).toBe( true );
		log.length = 0;
		lightbox.destroy();
		expect( log ).toEqual( [ 'close', 'destroy' ] );
		expect( dialogs() ).toEqual( [] );
		await vi.advanceTimersByTimeAsync( 2000 );
		expect( log ).toHaveLength( 2 );
	} );

	it( 'end when the browser closes the dialog', async () => {
		const { lightbox, log } = create();
		runAnimations( fakeAnimation().animation );
		lightbox.open();
		const { dialog } = parts();
		pressEscape( dialog );
		pressEscape( dialog, false );
		expect( log ).not.toContain( 'close' );
		await settle();
		expect( log ).toEqual( [
			'beforeopen',
			'open',
			'beforeclose',
			'close',
		] );
		expect( dialogs() ).toEqual( [] );
	} );
} );

describe( 'destroy', () => {
	it( 'closes, tells it once and ends every method', () => {
		const { lightbox, log } = create();
		lightbox.open();
		log.length = 0;
		lightbox.destroy();
		lightbox.destroy();
		expect( log ).toEqual( [ 'close', 'destroy' ] );
		expect( dialogs() ).toEqual( [] );
		expect( lightbox.open() ).toBe( false );
		expect( lightbox.close() ).toBe( false );
		expect( lightbox.isOpen ).toBe( false );
		expect( lightbox.items ).toHaveLength( 3 );
		expect( log ).toHaveLength( 2 );

		const closed = create();
		closed.lightbox.destroy();
		expect( closed.log ).toEqual( [ 'destroy' ] );
	} );
} );

describe( 'a call from a listener', () => {
	type Name = ( typeof EVENT_NAMES )[ number ];
	type Method = 'open' | 'close' | 'destroy';

	/** Opens, closes and destroys, with one call from the first `name`. */
	function run( name: Name, method: Method ) {
		const { lightbox, log } = create();
		const answers: unknown[] = [];
		const off = lightbox.on( name, () => {
			off();
			log.push( `${ method }()` );
			answers.push( lightbox[ method ]() );
		} );
		// Added after it: what a later listener of the same event is told.
		lightbox.on( name, () => void log.push( `${ name } 2` ) );
		for ( const call of [ 'open', 'close', 'destroy' ] as const ) {
			answers.push( lightbox[ call ]() );
		}
		expect( dialogs() ).toEqual( [] );
		return [ log.join( ' ' ), ...answers ];
	}

	const REST = 'beforeclose close destroy';

	it( 'before the dialog opens', () => {
		const first = 'beforeopen';
		for ( const method of [ 'open', 'close' ] as const ) {
			expect( run( first, method ) ).toEqual( [
				`${ first } ${ method }() ${ first } 2 open ${ REST }`,
				false,
				true,
				true,
				undefined,
			] );
		}
		expect( run( first, 'destroy' ) ).toEqual( [
			`${ first } destroy() destroy`,
			undefined,
			false,
			false,
			undefined,
		] );
	} );

	it( 'when it is open', () => {
		const first = 'beforeopen open';
		expect( run( 'open', 'open' ) ).toEqual( [
			`${ first } open() open 2 ${ REST }`,
			false,
			true,
			true,
			undefined,
		] );
		expect( run( 'open', 'close' ) ).toEqual( [
			`${ first } close() beforeclose close open 2 destroy`,
			true,
			true,
			false,
			undefined,
		] );
		expect( run( 'open', 'destroy' ) ).toEqual( [
			`${ first } destroy() close destroy`,
			undefined,
			true,
			false,
			undefined,
		] );
	} );

	it( 'before it closes', () => {
		const first = 'beforeopen open beforeclose';
		for ( const method of [ 'open', 'close' ] as const ) {
			expect( run( 'beforeclose', method ) ).toEqual( [
				`${ first } ${ method }() beforeclose 2 close destroy`,
				true,
				false,
				true,
				undefined,
			] );
		}
		expect( run( 'beforeclose', 'destroy' ) ).toEqual( [
			`${ first } destroy() close destroy`,
			true,
			undefined,
			false,
			undefined,
		] );
	} );

	it( 'when it is closed', () => {
		const first = 'beforeopen open beforeclose close';
		expect( run( 'close', 'open' ) ).toEqual( [
			`${ first } open() beforeopen open close 2 close close 2 destroy`,
			true,
			true,
			true,
			undefined,
		] );
		expect( run( 'close', 'close' ) ).toEqual( [
			`${ first } close() close 2 destroy`,
			true,
			false,
			true,
			undefined,
		] );
		expect( run( 'close', 'destroy' ) ).toEqual( [
			`${ first } destroy() destroy`,
			true,
			undefined,
			true,
			undefined,
		] );
	} );

	it( 'at the end', () => {
		const first = 'beforeopen open beforeclose close destroy';
		for ( const method of [ 'open', 'close', 'destroy' ] as const ) {
			expect( run( 'destroy', method ) ).toEqual( [
				`${ first } ${ method }() destroy 2`,
				true,
				true,
				method === 'destroy' ? undefined : false,
				undefined,
			] );
		}
	} );

	it( 'of `close`, while open() or destroy() ends the fade', () => {
		runAnimations( fakeAnimation().animation );
		const { lightbox, log } = create();
		lightbox.open();
		lightbox.close();
		log.length = 0;
		const off = lightbox.on( 'close', () => {
			off();
			expect( lightbox.open( 2 ) ).toBe( true );
		} );
		// The listener was first.
		expect( lightbox.open( 1 ) ).toBe( false );
		expect( lightbox.index ).toBe( 2 );
		expect( log ).toEqual( [ 'close', 'beforeopen', 'open' ] );
		lightbox.on( 'close', () => {
			expect( lightbox.open() ).toBe( false );
		} );
		lightbox.destroy();
		expect( dialogs() ).toEqual( [] );
	} );
} );

it( 'is safe while focus moves in and out of the dialog', () => {
	// The browser sends focus events inside showModal() and close().
	const proto = HTMLDialogElement.prototype;
	const { showModal, close } = proto;
	for ( const method of [ 'open', 'close', 'destroy' ] as const ) {
		for ( const moment of [ 'showModal', 'close' ] as const ) {
			const { lightbox, log } = create();
			const answers: unknown[] = [];
			const original = moment === 'close' ? close : showModal;
			proto[ moment ] = function () {
				proto[ moment ] = original;
				original.call( this );
				answers.push( lightbox[ method ]() );
			};
			const isGone = method === 'destroy';
			expect( lightbox.open() ).toBe(
				! ( isGone && moment === 'showModal' )
			);
			lightbox.close();
			lightbox.destroy();
			expect( answers ).toEqual( [ isGone ? undefined : false ] );
			expect( log ).toEqual(
				isGone && moment === 'showModal'
					? [ 'beforeopen', 'destroy' ]
					: [
							'beforeopen',
							'open',
							'beforeclose',
							'close',
							'destroy',
					  ]
			);
			expect( dialogs() ).toEqual( [] );
		}
	}
} );

describe( 'focus on close', () => {
	const names = [ 'opener', 'item', 'fallback', 'field' ] as const;
	let focus: MockInstance< HTMLElement[ 'focus' ] >;
	let page: Record< ( typeof names )[ number ], HTMLButtonElement >;

	beforeEach( () => {
		page = Object.fromEntries(
			names.map( ( name ) => {
				const button = document.createElement( 'button' );
				document.body.append( button );
				return [ name, button ];
			} )
		) as typeof page;
		focus = vi.spyOn( HTMLElement.prototype, 'focus' );
	} );
	afterEach( () => {
		focus.mock.calls.forEach( ( [ options ], index ) => {
			// Only the dialog is told whether its focus ring shows.
			const { localName } = focus.mock.contexts[ index ] as Element;
			expect( options ).toEqual( {
				preventScroll: true,
				...( localName === 'dialog' && {
					focusVisible: options?.focusVisible,
				} ),
			} );
		} );
		focus.mockRestore();
	} );

	/** Opens and closes, and gives the name of what has focus then. */
	function run(
		options: ZenLightboxOptions,
		opener: HTMLElement | null = page.opener,
		whileOpen = () => {}
	) {
		const { lightbox } = create( options );
		let atClose: Element | null = null;
		lightbox.on( 'close', () => void ( atClose = document.activeElement ) );
		lightbox.open( 0, { opener } );
		whileOpen();
		lightbox.close();
		expect( document.activeElement ).toBe( atClose );
		return names.find( ( name ) => page[ name ] === atClose );
	}
	const withOpener = ( opener?: HTMLElement ) => ( {
		returnFocus: 'current' as const,
		items: [ { src: 'a.jpg', ...( opener && { opener } ) } ],
	} );

	it( 'goes to the opener', () => {
		expect( run( {} ) ).toBe( 'opener' );
		// It had focus before, too.
		expect( run( { focusFallback: page.fallback } ) ).toBe( 'opener' );
		expect( run( { items: withOpener( page.item ).items } ) ).toBe(
			'opener'
		);
	} );

	it( 'goes to the element of the item shown last', () => {
		expect( run( withOpener( page.item ) ) ).toBe( 'item' );
		expect( run( withOpener() ) ).toBe( 'opener' );
		page.item.remove();
		expect( run( withOpener( page.item ) ) ).toBeUndefined();
		const focusFallback = page.fallback;
		expect( run( { ...withOpener( page.item ), focusFallback } ) ).toBe(
			'fallback'
		);
	} );

	it( 'goes to the fallback when the opener does not take it', () => {
		const options = { focusFallback: page.fallback };
		expect( run( options, null ) ).toBe( 'fallback' );
		expect( run( options, document.body ) ).toBe( 'fallback' );
		expect( run( options, document.createElement( 'button' ) ) ).toBe(
			'fallback'
		);
		page.opener.disabled = true;
		expect( run( options ) ).toBe( 'fallback' );
		page.fallback.remove();
		expect( run( options ) ).toBeUndefined();
	} );

	it( 'is left to the browser without an element', () => {
		const wrong = { focus: () => expect.unreachable() } as never;
		expect( run( {}, null ) ).toBeUndefined();
		const warned = vi.spyOn( console, 'warn' ).mockReturnValue();
		expect( run( { focusFallback: wrong }, wrong ) ).toBeUndefined();
		expect( warned ).toHaveBeenCalledOnce();
		warned.mockRestore();
		// Only the dialog, once for each open.
		expect( focus.mock.contexts ).toEqual( [
			expect.any( HTMLDialogElement ),
			expect.any( HTMLDialogElement ),
		] );
	} );

	it( 'follows destroy() too', () => {
		const { lightbox } = create();
		const seen: ( Element | null )[] = [];
		for ( const name of [ 'close', 'destroy' ] as const ) {
			lightbox.on( name, () => void seen.push( document.activeElement ) );
		}
		lightbox.open( 0, { opener: page.opener } );
		lightbox.destroy();
		expect( seen ).toEqual( [ page.opener, page.opener ] );
	} );

	it( 'knows an opener in a shadow tree', () => {
		for ( const mode of [ 'open', 'closed' ] as const ) {
			const host = document.createElement( 'div' );
			document.body.append( host );
			const root = host.attachShadow( { mode } );
			const opener = document.createElement( 'button' );
			root.append( opener );
			run( { focusFallback: page.fallback }, opener );
			expect( document.activeElement ).toBe( host );
			expect( root.activeElement ).toBe( opener );
			host.remove();
		}
	} );

	it( 'survives fields that hide the members', () => {
		const form = document.createElement( 'form' );
		form.tabIndex = -1;
		for ( const name of [ 'focus', 'getRootNode' ] ) {
			Object.defineProperty( form, name, { value: null } );
		}
		document.body.append( form );
		// It had focus before, so only the check can tell that it took it.
		HTMLElement.prototype.focus.call( form, { preventScroll: true } );
		run( { focusFallback: page.fallback }, form );
		expect( document.activeElement ).toBe( form );
		form.blur();
		Object.defineProperty( document, 'activeElement', {
			configurable: true,
			value: page.field,
		} );
		const { lightbox } = create( { focusFallback: page.fallback } );
		lightbox.open( 0, { opener: form } );
		lightbox.close();
		Reflect.deleteProperty( document, 'activeElement' );
		expect( document.activeElement ).toBe( form );
	} );

	it( 'does not take it from where somebody put it', async () => {
		const options = { focusFallback: page.fallback };
		// A handler of the opener sends it on.
		page.opener.onfocus = () => page.field.focus( { preventScroll: true } );
		expect( run( options ) ).toBe( 'field' );
		page.opener.onfocus = null;
		// Moved between the close of the browser and its event.
		page.opener.focus( { preventScroll: true } );
		const { lightbox } = create();
		lightbox.open( 0, { opener: page.opener } );
		parts().dialog.close();
		page.field.focus( { preventScroll: true } );
		await later();
		expect( lightbox.isOpen ).toBe( false );
		expect( document.activeElement ).toBe( page.field );
	} );

	it( 'does not take the way back of the browser for a choice', async () => {
		page.item.focus( { preventScroll: true } );
		const { lightbox } = create();
		lightbox.open( 0, { opener: page.opener } );
		parts().dialog.close();
		page.item.focus( { preventScroll: true } );
		await later();
		expect( document.activeElement ).toBe( page.opener );
	} );

	it( 'does not take it after the page took the dialog away', () => {
		const proto = HTMLDialogElement.prototype;
		const { close } = proto;
		for ( const name of [ 'opener', 'field' ] as const ) {
			page.item.focus( { preventScroll: true } );
			// The browser sends focus back when the library closes the dialog.
			proto.close = function () {
				close.call( this );
				page.item.focus( { preventScroll: true } );
			};
			const whileOpen = () => {
				dialogs()[ 0 ]!.remove();
				if ( name === 'field' ) {
					page.field.focus( { preventScroll: true } );
				}
			};
			expect( run( {}, page.opener, whileOpen ) ).toBe( name );
			proto.close = close;
		}
	} );
} );

it( 'has several lightboxes open at once', () => {
	const lower = create();
	const upper = create();
	lower.lightbox.open();
	upper.lightbox.open();
	expect( dialogs() ).toHaveLength( 2 );
	lower.lightbox.destroy();
	expect( dialogs() ).toHaveLength( 1 );
	expect( upper.lightbox.isOpen ).toBe( true );
	click( parts().button );
	expect( upper.log ).toEqual( [
		'beforeopen',
		'open',
		'beforeclose',
		'close',
	] );
	expect( lower.log ).toEqual( [ 'beforeopen', 'open', 'close', 'destroy' ] );
} );

it( 'locks the root only when asked, and frees it in each case', () => {
	const { classList } = document.documentElement;
	const isLocked = () => classList.contains( 'zenlightbox-scroll-lock' );
	const plain = create();
	plain.lightbox.open();
	expect( isLocked() ).toBe( false );
	plain.lightbox.destroy();

	const options = { scrollLock: 'root' } as const;
	const first = create( options );
	const second = create( options );
	first.lightbox.open();
	second.lightbox.open();
	first.lightbox.destroy();
	expect( isLocked() ).toBe( true );
	second.lightbox.close();
	expect( isLocked() ).toBe( false );
	// It is free when the listeners of `close` run.
	second.lightbox.on( 'close', () => expect( isLocked() ).toBe( false ) );
	second.lightbox.open();
	second.lightbox.close();

	const { prototype } = HTMLDialogElement;
	const { showModal } = prototype;
	prototype.showModal = () => {};
	expect( second.lightbox.open() ).toBe( false );
	expect( isLocked() ).toBe( false );
	prototype.showModal = showModal;
} );

it.each( [
	[ 'takes it away', ( dialog: Element ) => dialog.remove() ],
	[
		'puts it somewhere else',
		( dialog: Element ) => {
			modal.delete( dialog );
			const box = document.createElement( 'div' );
			document.body.append( box );
			box.append( dialog );
		},
	],
	[
		'hides it',
		( dialog: Element ) => dialog.setAttribute( 'style', 'display: none' ),
	],
] )( 'does not open when the page %s while focus moves', ( _, act ) => {
	const opener = document.createElement( 'button' );
	document.body.append( opener );
	opener.focus( { preventScroll: true } );
	const { focus } = HTMLElement.prototype;
	const { lightbox, log } = create( { scrollLock: 'root' } );
	const spy = vi
		.spyOn( HTMLElement.prototype, 'focus' )
		.mockImplementation( function ( this: HTMLElement, options ) {
			focus.call( this, options );
			if ( this.localName === 'dialog' ) {
				act( this );
			}
		} );
	expect( lightbox.open( 0, { opener } ) ).toBe( false );
	spy.mockRestore();
	expect( lightbox.isOpen ).toBe( false );
	expect( log ).toEqual( [ 'beforeopen' ] );
	expect( dialogs() ).toHaveLength( 0 );
	expect( document.documentElement.getAttributeNames() ).toEqual( [] );
	expect( document.activeElement ).toBe( opener );
	// The next one opens as ever.
	expect( lightbox.open() ).toBe( true );
	lightbox.destroy();
} );

it( 'shows a focus ring on the dialog when the opener had one', () => {
	const preventScroll = true;
	const focus = vi.spyOn( HTMLElement.prototype, 'focus' );
	const opener = document.createElement( 'button' );
	const other = document.createElement( 'button' );
	document.body.append( opener, other );
	/** What the dialog is told, when these elements match these selectors. */
	const told = (
		answers: [ of: Element, selector: string ][] | null,
		given: HTMLElement | null = opener
	) => {
		const matches = vi
			.spyOn( Element.prototype, 'matches' )
			.mockImplementation( function ( this: Element, selector ) {
				if ( ! answers ) {
					throw new DOMException( 'No', 'SyntaxError' );
				}
				return answers.some(
					( [ of, name ] ) => of === this && name === selector
				);
			} );
		const { lightbox } = create();
		focus.mockClear();
		lightbox.open( 0, { opener: given } );
		matches.mockRestore();
		const at = focus.mock.contexts.indexOf( parts().dialog );
		const options = { ...focus.mock.calls[ at ]![ 0 ] };
		lightbox.destroy();
		expect( options.preventScroll ).toBe( true );
		return 'focusVisible' in options ? options.focusVisible : 'browser';
	};
	const RING = ':focus-visible';
	const FOCUS = ':focus-within';
	expect(
		told( [
			[ opener, RING ],
			[ opener, FOCUS ],
		] )
	).toBe( true );
	// A click, whether or not it gave the opener focus.
	expect( told( [ [ opener, FOCUS ] ] ) ).toBe( false );
	expect( told( [] ) ).toBe( false );
	other.focus( { preventScroll } );
	expect( told( [ [ other, FOCUS ] ] ) ).toBe( false );
	// The close before gave it to the opener.
	other.focus( { preventScroll } );
	expect( told( [ [ other, RING ] ] ) ).toBe( true );
	// Nobody can say.
	expect( told( [ [ other, RING ] ], null ) ).toBe( 'browser' );
	expect( told( null ) ).toBe( 'browser' );
	focus.mockRestore();
} );

it( 'takes the ring away that the browser gave the dialog', () => {
	const opener = document.createElement( 'button' );
	document.body.append( opener );
	const calls: string[] = [];
	const { focus, blur } = HTMLElement.prototype;
	let hasRing = true;
	for ( const [ name, method ] of Object.entries( { focus, blur } ) ) {
		vi.spyOn( HTMLElement.prototype, name as 'focus' ).mockImplementation(
			function ( this: HTMLElement, options ) {
				if ( this.localName === 'dialog' ) {
					calls.push( name );
				}
				method.call( this, options );
			}
		);
	}
	const matches = vi
		.spyOn( Element.prototype, 'matches' )
		.mockImplementation( function ( this: Element ) {
			return this !== opener && hasRing;
		} );
	const run = () => {
		calls.length = 0;
		const { lightbox } = create();
		lightbox.open( 0, { opener } );
		lightbox.destroy();
		return [ ...calls ];
	};
	expect( run() ).toEqual( [ 'blur', 'focus' ] );
	hasRing = false;
	expect( run() ).toEqual( [ 'focus' ] );
	matches.mockRestore();
	vi.mocked( HTMLElement.prototype.focus ).mockRestore();
	vi.mocked( HTMLElement.prototype.blur ).mockRestore();
} );

it( 'puts the classes of a site on the dialog', () => {
	const classes = ( className: unknown ) => {
		const { lightbox } = create( { className } as ZenLightboxOptions );
		lightbox.open();
		const { className: found } = parts().dialog;
		lightbox.destroy();
		logged.mockClear();
		return found;
	};
	const none = classes( '' );
	expect( none ).toBe( 'zenlightbox is-open' );
	const given = ( className: unknown ) =>
		classes( className ).replace( /^zenlightbox | ?is-open$/g, '' );
	expect( given( 'brand dark' ) ).toBe( 'brand dark' );
	expect( given( '\n _a \t B-2__c  brand brand ' ) ).toBe(
		'_a B-2__c brand'
	);
	expect( given( 'a'.repeat( 500 ) ) ).toHaveLength( 500 );
	expect( given( 'isle hashtag zen-lightbox' ) ).toBe(
		'isle hashtag zen-lightbox'
	);
	for ( const value of [
		'1x a<b x;y -a é "a" a.b',
		'is-closing Is-Open HAS-caption zenlightbox zenlightbox-close ZenLightbox--a',
		'a'.repeat( 501 ),
		5,
		null,
		[ 'brand' ],
		{ toString: () => 'brand' },
	] ) {
		expect( classes( value ) ).toBe( none );
	}
} );

it( 'keeps the wheel and the keys in the dialog', () => {
	const { lightbox } = create();
	lightbox.open();
	const { button, backdrop, dialog } = parts();
	const send = ( target: Element, event: Event ) => {
		target.dispatchEvent( event );
		return event.defaultPrevented;
	};
	const options = { bubbles: true, cancelable: true };
	const press = ( target: Element, key: string ) =>
		send( target, new KeyboardEvent( 'keydown', { key, ...options } ) );
	expect( press( dialog, ' ' ) ).toBe( true );
	expect( press( button, 'PageDown' ) ).toBe( true );
	expect( press( button, ' ' ) ).toBe( false );
	const wheel = new WheelEvent( 'wheel', { deltaY: 9, ...options } );
	expect( send( backdrop, wheel ) ).toBe( true );
	// A drag that begins on the background.
	const down = () => new MouseEvent( 'mousedown', options );
	expect( send( backdrop, down() ) ).toBe( true );
	expect( send( button, down() ) ).toBe( false );
	// The middle button starts a scroll that follows the mouse.
	const middle = () =>
		new MouseEvent( 'mousedown', { button: 1, ...options } );
	expect( send( button, middle() ) ).toBe( true );
	expect( send( document.body, middle() ) ).toBe( false );
	// A key while nothing has focus.
	const { prototype } = Document;
	prototype.elementFromPoint = () => backdrop;
	expect( press( document.body, 'PageDown' ) ).toBe( true );
	lightbox.destroy();
	expect( press( document.body, 'PageDown' ) ).toBe( false );
	Reflect.deleteProperty( prototype, 'elementFromPoint' );
} );

it( 'ends every listener with the dialog', () => {
	const signals: AbortSignal[] = [];
	const add = EventTarget.prototype.addEventListener;
	const listen = vi
		.spyOn( EventTarget.prototype, 'addEventListener' )
		.mockImplementation( function (
			this: EventTarget,
			...args: Parameters< typeof add >
		) {
			// Outside the dialog only the root, for a key without focus.
			expect(
				this === document.documentElement ||
					( dialogs()[ 0 ]?.contains( this as Node ) ?? true )
			).toBe( true );
			signals.push(
				( args[ 2 ] as AddEventListenerOptions ).signal as AbortSignal
			);
			add.apply( this, args );
		} );
	const { lightbox } = create();
	for ( let count = 0; count < 3; count++ ) {
		lightbox.open();
		expect( signals ).toHaveLength( 17 * ( count + 1 ) );
		lightbox.close();
		expect( signals.every( ( { aborted } ) => aborted ) ).toBe( true );
	}
	listen.mockRestore();
} );

it( 'needs a browser with modal dialogs', () => {
	expect( isSupported() ).toBe( true );
	const proto = HTMLDialogElement.prototype;
	const { showModal } = proto;
	Reflect.deleteProperty( proto, 'showModal' );
	const nodes = document.querySelectorAll( '*' ).length;
	const { lightbox, log } = create();
	expect( isSupported() ).toBe( false );
	expect( lightbox.open() ).toBe( false );
	expect( log ).toEqual( [] );
	expect( document.querySelectorAll( '*' ) ).toHaveLength( nodes );
	proto.showModal = showModal;
	vi.stubGlobal( 'HTMLDialogElement', undefined );
	expect( isSupported() ).toBe( false );
	expect( lightbox.open() ).toBe( false );
	vi.unstubAllGlobals();
} );

/** Read by the type check. The function never runs. */
export function types( lightbox: ZenLightboxInstance ) {
	const options: ZenLightboxOptions = {
		items: [ { src: 'a.jpg' } ],
		labels: { close: 'Fermer' },
		closeOnBackdrop: false,
		className: 'brand',
		scrollLock: 'root',
		returnFocus: 'current',
		focusFallback: document.querySelector< HTMLElement >( 'main' ),
		on: {
			beforeclose: ( event ) => {
				const cause:
					| 'api'
					| 'button'
					| 'escape'
					| 'backdrop'
					| 'swipe' = event.detail.cause;
				return cause;
			},
			destroy: ( event ) => event.detail,
		},
	};
	const list: readonly Readonly< ZenLightboxItem >[] = lightbox.items;
	// @ts-expect-error Read-only.
	lightbox.index = 1;
	// @ts-expect-error No such option.
	createLightbox( { ...options, item: list } );
	// @ts-expect-error A string with spaces.
	createLightbox( { className: [ 'brand' ] } );
	// @ts-expect-error No such choice.
	createLightbox( { returnFocus: 'fallback' } );
	// @ts-expect-error No such choice.
	createLightbox( { scrollLock: 'body' } );
	// @ts-expect-error No such label.
	createLightbox( { labels: { open: 'A' } } );
	// @ts-expect-error No such event.
	createLightbox( { on: { closed: () => {} } } );
	// @ts-expect-error A number comes first.
	lightbox.open( { opener: null } );
}
