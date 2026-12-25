import { drawIcon, type Icons } from '../core/icons.js';
import type { ZenLightboxModule } from '../core/module.js';

/** Asks the prototype: a form named like the member hides the one of `document`. */
const read = ( name: 'fullscreenElement' | 'fullscreenEnabled' ): unknown =>
	Reflect.get( Document.prototype, name, document );

/**
 * A button that fills the screen with the lightbox. The browser refuses that for
 * a `<dialog>`, so its only child goes. There is no button where the browser has
 * no fullscreen for elements, as on an iPhone.
 */
export const fullscreen: ZenLightboxModule = Object.freeze( {
	name: 'fullscreen',
	options: Object.freeze( {
		fullscreen: { type: 'boolean', default: true },
	} ),
	setup( {
		addButton,
		elements: { wrapper },
		emit,
		label,
		on,
		onKey,
		options,
		provide,
		setState,
		signal,
	} ) {
		if (
			read( 'fullscreenEnabled' ) !== true ||
			typeof wrapper.requestFullscreen !== 'function'
		) {
			return;
		}
		/** What the button and the listeners were told last. */
		let isActive = false;
		/** Whether the key that left fullscreen may still be down. */
		let isEscapeHeld = false;

		// Not when a video in here or something else of the page is.
		const isFullscreen = () => read( 'fullscreenElement' ) === wrapper;

		/** Returns whether it asked. The browser answers later, and may refuse. */
		function toggle( force?: unknown ) {
			const isOn = isFullscreen();
			const isWanted = typeof force === 'boolean' ? force : ! isOn;
			if ( isWanted === isOn ) {
				return false;
			}
			try {
				const answer = isWanted
					? wrapper.requestFullscreen()
					: Document.prototype.exitFullscreen.call( document );
				// Refused: all stays as it is.
				Promise.resolve( answer ).catch( () => {} );
				return true;
			} catch {
				return false;
			}
		}

		const describe = () => {
			const name = isActive ? 'exitFullscreen' : 'enterFullscreen';
			return {
				label: label( name ),
				icon: drawIcon( name, options.icons as Icons ),
			};
		};
		const button = addButton( {
			id: 'fullscreen',
			...describe(),
			onClick: () => void toggle(),
		} );
		provide( 'toggleFullscreen', toggle );

		// The visitor may leave it with a key or a gesture of the system.
		// Asked of the prototype for the same reason as `read`.
		EventTarget.prototype.addEventListener.call(
			document,
			'fullscreenchange',
			() => {
				// Also after that of a video in here: the key may be down.
				isEscapeHeld = ! read( 'fullscreenElement' );
				if ( isFullscreen() === isActive ) {
					return;
				}
				isActive = ! isActive;
				const { label: name, icon } = describe();
				button.setLabel( name );
				button.setIcon( icon );
				setState( 'fullscreen', isActive );
				emit( 'fullscreen', { active: isActive } );
			},
			{ signal }
		);

		// One press of Escape does one thing. The browser leaves fullscreen with
		// it and tells the dialog nothing. One that does both, or only asks the
		// dialog, leaves fullscreen here and keeps the lightbox open.
		on( 'beforeclose', ( event ) => {
			if ( event.detail.cause === 'escape' && isFullscreen() ) {
				event.preventDefault();
				toggle( false );
			}
		} );
		// And a key that stays down must not close what the press left open.
		onKey( ( event ) => {
			if ( event.key !== 'Escape' ) {
				return false;
			}
			isEscapeHeld &&= event.repeat;
			if ( isEscapeHeld ) {
				event.preventDefault();
			}
			return isEscapeHeld;
		} );

		return () => {
			if ( isActive ) {
				emit( 'fullscreen', { active: false } );
			}
			toggle( false );
		};
	},
} satisfies ZenLightboxModule );
