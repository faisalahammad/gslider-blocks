import { focusedElement } from '../core/focus.js';
import type { ZenLightboxModule } from '../core/module.js';
import {
	forcedColorsActive,
	prefersReducedMotion,
} from '../core/preferences.js';

/** What fades. The close button, the caption and the slides never do. */
const GROUPS =
	'.zenlightbox-toolbar, .zenlightbox-arrow, .zenlightbox-thumbnails, .zenlightbox-pan';

/** The visitor asked for less motion, or for colours of their own. */
const isStill = () => prefersReducedMotion() || forcedColorsActive();

/**
 * Fades the controls when nothing happens. Only their opacity changes: they can
 * still be reached and pressed, and one with keyboard focus never fades.
 */
export const idle: ZenLightboxModule = Object.freeze( {
	name: 'idle',
	options: Object.freeze( {
		idle: { type: 'boolean', default: false },
		idleDelay: { type: 'number', default: 3000, min: 1000, max: 60000 },
	} ),
	setup( { elements: { dialog }, options, setState, signal } ) {
		let timer: ReturnType< typeof setTimeout > | undefined;
		/** From a key press until the next press of a pointer. */
		let isKeyboard = false;
		/** The group under the mouse. */
		let hovered: Element | null = null;

		/** Whether the visitor has the keyboard on a control. */
		function hasKeyboardFocus() {
			const focused = focusedElement();
			if (
				! focused ||
				focused === dialog ||
				! dialog.contains( focused )
			) {
				return false;
			}
			try {
				// A click leaves focus too, and that one does not count.
				return isKeyboard || focused.matches( ':focus-visible' );
			} catch {
				return true;
			}
		}

		function wait() {
			clearTimeout( timer );
			timer = setTimeout( () => {
				if (
					isStill() ||
					// One that was taken away sends no `pointerout`.
					hovered?.isConnected ||
					dialog.matches( '.is-dragging, .is-zooming' ) ||
					hasKeyboardFocus()
				) {
					wait();
				} else {
					setState( 'idle', true );
				}
			}, options.idleDelay as number );
		}

		function wake() {
			setState( 'idle', false );
			wait();
		}

		// Before a handler that stops the event. None is cancelled here, so a
		// press on a faded control does what it always does.
		const listen = < K extends keyof HTMLElementEventMap >(
			type: K,
			handler: ( event: HTMLElementEventMap[ K ] ) => void
		) =>
			dialog.addEventListener( type, handler, {
				capture: true,
				passive: true,
				signal,
			} );
		listen( 'keydown', () => {
			isKeyboard = true;
			wake();
		} );
		listen( 'pointerdown', () => {
			isKeyboard = false;
			wake();
		} );
		listen( 'focusin', wake );
		listen( 'pointermove', wake );
		// A finger leaves its place without a word, so only a mouse counts.
		listen( 'pointerover', ( { pointerType, target } ) => {
			if ( pointerType === 'mouse' ) {
				hovered = ( target as Element ).closest( GROUPS );
			}
		} );
		listen( 'pointerout', ( { pointerType } ) => {
			if ( pointerType === 'mouse' ) {
				hovered = null;
			}
		} );

		wait();
		return () => clearTimeout( timer );
	},
} satisfies ZenLightboxModule );
