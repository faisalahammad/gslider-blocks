import { guardKeys } from './scroll.js';

/**
 * Gets a `keydown` of the dialog and returns whether it takes the key. One that
 * acts calls `preventDefault()`; one that leaves the key to a control of the
 * browser returns true and calls nothing.
 */
export type KeyHandler = ( event: KeyboardEvent ) => boolean;

export type KeyAction = 'prev' | 'next' | 'first' | 'last';

const ACTIONS = new Map< string, KeyAction >( [
	[ 'ArrowLeft', 'prev' ],
	[ 'ArrowRight', 'next' ],
	[ 'Home', 'first' ],
	[ 'End', 'last' ],
] );

/** What uses the arrows, Home and End itself. */
const OWN_KEYS =
	'input, textarea, select, [contenteditable], video, audio, .zenlightbox-no-drag';

/** From right to left the next item is on the other side of the screen. */
const MIRRORED = new Map( [
	[ 'ArrowLeft', 'ArrowRight' ],
	[ 'ArrowRight', 'ArrowLeft' ],
] );

/** What a key does in a dialog of this direction. */
export const keyToAction = ( key: string, direction: 'ltr' | 'rtl' ) =>
	ACTIONS.get( ( direction === 'rtl' && MIRRORED.get( key ) ) || key );

/**
 * Whether a key is meant for something else than the lightbox. Shift is left to
 * the caller: with an arrow it marks text, and many keyboards need it for `+`.
 */
export function isTaken( event: KeyboardEvent ) {
	const { altKey, ctrlKey, metaKey, currentTarget } = event;
	const path = event.composedPath();
	return (
		event.defaultPrevented ||
		altKey ||
		ctrlKey ||
		metaKey ||
		path
			.slice( 0, path.indexOf( currentTarget! ) )
			.some(
				( node ) => node instanceof Element && node.matches( OWN_KEYS )
			)
	);
}

/**
 * The keys that change the item. `act` returns whether it did. A key that does
 * nothing goes on to the guard, or it would scroll the page.
 */
export const createMoveHandler =
	(
		act: ( action: KeyAction ) => boolean,
		direction: 'ltr' | 'rtl'
	): KeyHandler =>
	( event ) => {
		const action = keyToAction( event.key, direction );
		if (
			! action ||
			event.shiftKey ||
			isTaken( event ) ||
			! act( action )
		) {
			return false;
		}
		event.preventDefault();
		return true;
	};

/**
 * The one `keydown` listener of the dialog. No key goes on to the page, where a
 * slider may listen on the document. Escape and Tab still work: the browser
 * does not wait for the event to arrive there.
 */
export function createKeyboard( dialog: HTMLElement, signal: AbortSignal ) {
	const handlers: KeyHandler[] = [];
	dialog.addEventListener(
		'keydown',
		( event ) => {
			event.stopPropagation();
			if ( ! handlers.some( ( handler ) => handler( event ) ) ) {
				guardKeys( event );
			}
		},
		{ signal }
	);
	return {
		/** One that is added later runs first. The first true ends the chain. */
		add( handler: KeyHandler ) {
			handlers.unshift( handler );
		},
	};
}
