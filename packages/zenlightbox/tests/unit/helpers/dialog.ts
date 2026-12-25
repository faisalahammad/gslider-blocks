/**
 * A stand-in for the parts of `<dialog>` that jsdom may lack. It sets the
 * attribute and sends the events, and it proves the bookkeeping of the library
 * only: no top layer, no inert page, and of the focus only that it leaves the
 * page. tests/browser/ has those.
 */
import { afterEach, beforeEach, vi } from 'vitest';

const proto = HTMLDialogElement.prototype;
const names = [ 'open', 'showModal', 'close', 'matches' ] as const;

/** The dialogs of the top layer. A test takes one out as a move in the page does. */
export const modal = new WeakSet< Element >();

/** Puts the stand-in in place for each test of the file. */
export function useDialog() {
	const original = names.map(
		( name ) =>
			[ name, Object.getOwnPropertyDescriptor( proto, name ) ] as const
	);
	beforeEach( () => {
		Object.defineProperties( proto, {
			open: {
				configurable: true,
				get( this: HTMLElement ) {
					return this.hasAttribute( 'open' );
				},
			},
			showModal: {
				configurable: true,
				writable: true,
				value( this: HTMLDialogElement ) {
					if ( ! this.isConnected || this.open ) {
						throw new DOMException( 'No', 'InvalidStateError' );
					}
					this.setAttribute( 'open', '' );
					modal.add( this );
					( document.activeElement as HTMLElement ).blur();
				},
			},
			close: {
				configurable: true,
				writable: true,
				value( this: HTMLDialogElement ) {
					if ( this.open ) {
						this.removeAttribute( 'open' );
						modal.delete( this );
						// The browser sends it in a later task.
						setTimeout( () =>
							this.dispatchEvent( new Event( 'close' ) )
						);
					}
				},
			},
			matches: {
				configurable: true,
				writable: true,
				value( this: HTMLDialogElement, selector: string ) {
					return selector === ':modal'
						? modal.has( this )
						: Element.prototype.matches.call( this, selector );
				},
			},
		} );
	} );
	afterEach( () => {
		for ( const [ name, descriptor ] of original ) {
			if ( descriptor ) {
				Object.defineProperty( proto, name, descriptor );
			} else {
				Reflect.deleteProperty( proto, name );
			}
		}
	} );
}

/** The dialogs of the library that are in the page. */
export const dialogs = () => [
	...document.querySelectorAll< HTMLDialogElement >( 'dialog.zenlightbox' ),
];

/** What Escape does: a request that the page may prevent, then the close. */
export function pressEscape( dialog: HTMLDialogElement, cancelable = true ) {
	const event = new Event( 'cancel', { cancelable } );
	dialog.dispatchEvent( event );
	if ( ! event.defaultPrevented ) {
		dialog.close();
	}
	return event;
}

/** An animation that ends when the test says so. */
export function fakeAnimation( {
	endTime = 250,
	playState = 'running',
}: { endTime?: number; playState?: AnimationPlayState } = {} ) {
	let finish = () => {};
	let cancel = () => {};
	const finished = new Promise< void >( ( resolve, reject ) => {
		finish = resolve;
		cancel = () => reject( new DOMException( 'No', 'AbortError' ) );
	} );
	return {
		animation: {
			playState,
			effect: { getComputedTiming: () => ( { endTime } ) },
			finished,
		} as unknown as Animation,
		finish,
		cancel,
	};
}

/** Lets every element report these animations. */
export function runAnimations( ...animations: Animation[] ) {
	const getAnimations = vi.fn( () => animations );
	Object.defineProperty( Element.prototype, 'getAnimations', {
		configurable: true,
		value: getAnimations,
	} );
	return getAnimations;
}
export const stopAnimations = () =>
	Reflect.deleteProperty( Element.prototype, 'getAnimations' );
