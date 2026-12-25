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

/** What a key does on a page that runs from left to right. */
export const keyToAction = ( key: string ) => ACTIONS.get( key );

/** Whether a key is meant for something else than the lightbox. */
function isTaken( event: KeyboardEvent ) {
	// Shift marks text.
	const { altKey, ctrlKey, metaKey, shiftKey, currentTarget } = event;
	const path = event.composedPath();
	return (
		event.defaultPrevented ||
		altKey ||
		ctrlKey ||
		metaKey ||
		shiftKey ||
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
	( act: ( action: KeyAction ) => boolean ): KeyHandler =>
	( event ) => {
		const action = keyToAction( event.key );
		if ( ! action || isTaken( event ) || ! act( action ) ) {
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
