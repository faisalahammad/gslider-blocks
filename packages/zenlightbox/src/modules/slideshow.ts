import { positionLabel } from '../core/announce.js';
import { MIN_SLIDESHOW_INTERVAL } from '../core/constants.js';
import { focusedElement, hasKeyboardFocus } from '../core/focus.js';
import { drawIcon, type Icons } from '../core/icons.js';
import type { ZenLightboxModule } from '../core/module.js';
import { mediaMatches, prefersReducedMotion } from '../core/preferences.js';

/** Why the time of an item does not run, while the slideshow plays on. */
type Hold = 'pointer' | 'drag' | 'zoom' | 'video';

/** What uses Space itself, or is a place to type. */
const OWN_SPACE =
	'button, a, summary, input, select, textarea, [contenteditable], video, audio, iframe, [tabindex="0"], .zenlightbox-no-drag';

/** Asks the prototype: a form named `hidden` hides the member of `document`. */
const isHidden = () =>
	Reflect.get( Document.prototype, 'hidden', document ) === true;

/** Whether a key is meant for something inside the dialog, or for the browser. */
function isTaken( event: KeyboardEvent ) {
	const path = event.composedPath();
	return (
		event.defaultPrevented ||
		event.altKey ||
		event.ctrlKey ||
		event.metaKey ||
		event.shiftKey ||
		// What the page has around the dialog does not count.
		path
			.slice( 0, path.indexOf( event.currentTarget! ) )
			.some(
				( node ) => node instanceof Element && node.matches( OWN_SPACE )
			)
	);
}

/** Whether a mouse is over an element. A tap leaves `:hover` behind. */
const isHovered = ( element: Element ) =>
	mediaMatches( '(hover: hover)' ) && element.matches( ':hover' );

/**
 * A button that shows one item after the other. Nothing moves before the visitor
 * presses it, or the page asks for `slideshowAutoStart`.
 */
export const slideshow: ZenLightboxModule = Object.freeze( {
	name: 'slideshow',
	options: Object.freeze( {
		slideshow: { type: 'boolean', default: false },
		slideshowInterval: {
			type: 'number',
			default: 4000,
			min: MIN_SLIDESHOW_INTERVAL,
			max: 60000,
		},
		slideshowAutoStart: { type: 'boolean', default: false },
	} ),
	setup( {
		addButton,
		announce,
		elements: { dialog, stage },
		emit,
		engine,
		getSlide,
		label,
		lightbox,
		navigate,
		on,
		onKey,
		options,
		provide,
		setState,
		signal,
	} ) {
		let isPlaying = false;
		/** Whether a `change` waits for its `settle`. */
		let isMoving = false;
		/** Whether the slideshow made the last change, and not the visitor. */
		let isOwnMove = false;
		/** The only one. */
		let timer: ReturnType< typeof setTimeout > | undefined;
		const holds = new Set< Hold >();

		const isSingle = () => lightbox.items.length < 2;
		/** Whether nothing comes after the current item. */
		const isAtEnd = () =>
			isSingle() ||
			( ! options.loop && lightbox.index === lightbox.items.length - 1 );

		/**
		 * Starts the full interval of the current item, once it can be seen. What
		 * is missing for that calls this again when it comes.
		 */
		function count() {
			clearTimeout( timer );
			if (
				isPlaying &&
				! isMoving &&
				! holds.size &&
				! isHidden() &&
				! getSlide( lightbox.index )?.holder.classList.contains(
					'is-loading'
				)
			) {
				timer = setTimeout( () => {
					navigate( 'next', 'slideshow' );
					// An engine may drop the move. Then there is no `settle`.
					count();
				}, options.slideshowInterval as number );
			}
		}

		/** The visitor sees and hears nothing of it. The last to end counts anew. */
		function hold( reason: Hold, isOn: boolean ) {
			if ( isOn !== holds.has( reason ) ) {
				if ( isOn ) {
					holds.add( reason );
				} else {
					holds.delete( reason );
				}
				count();
			}
		}

		const describe = () => {
			const isOn = isPlaying;
			return {
				label: label( isOn ? 'pauseSlideshow' : 'playSlideshow' ),
				icon: drawIcon(
					isOn ? 'pause' : 'play',
					options.icons as Icons
				),
			};
		};
		const button = addButton( {
			id: 'slideshow',
			...describe(),
			onClick: () => void toggle(),
		} );

		/** Returns whether the state changed. */
		function toggle( force?: unknown, tell = announce ) {
			const isWanted = typeof force === 'boolean' ? force : ! isPlaying;
			if ( isWanted === isPlaying || ( isWanted && isSingle() ) ) {
				return false;
			}
			isPlaying = isWanted;
			const { label: name, icon } = describe();
			button.setLabel( name );
			button.setIcon( icon );
			setState( 'playing', isPlaying );
			tell( label( isPlaying ? 'slideshowStarted' : 'slideshowPaused' ) );
			// A mouse that did not move yet may have sent no event.
			if ( isPlaying && isHovered( stage ) ) {
				holds.add( 'pointer' );
			}
			count();
			emit( 'slideshow', { playing: isPlaying } );
			// A listener may have stopped it.
			if ( isWanted && isPlaying && isAtEnd() ) {
				navigate( 0, 'slideshow' );
			}
			return true;
		}
		/**
		 * The live region keeps the last of several quick texts. The visitor who
		 * went to the last item has to hear where that is.
		 */
		function tellEnd( text: string ) {
			const { index, items } = lightbox;
			const item = items[ index ];
			announce(
				isOwnMove || ! item
					? text
					: label( 'positionWithText', {
							position: positionLabel(
								label,
								item,
								index,
								items.length
							),
							text,
					  } )
			);
		}

		provide( 'toggleSlideshow', ( force?: unknown ) => toggle( force ) );

		on( 'change', ( { detail } ) => {
			isMoving = true;
			isOwnMove = detail.cause === 'slideshow';
			count();
		} );
		on( 'settle', () => {
			isMoving = false;
			if ( isAtEnd() ) {
				toggle( false, tellEnd );
			}
			count();
		} );
		for ( const type of [ 'load', 'error' ] as const ) {
			on( type, ( { detail } ) => {
				if ( detail.index === lightbox.index ) {
					count();
				}
			} );
		}
		on( 'open', () => {
			// At the end there is nothing to play, and the visitor chose this item.
			if (
				options.slideshowAutoStart &&
				! isAtEnd() &&
				! prefersReducedMotion()
			) {
				toggle( true );
			}
		} );

		on( 'zoom', ( { detail } ) => hold( 'zoom', detail.ratio > 1 ) );
		on( 'video', ( { detail } ) => hold( 'video', detail.playing ) );
		const stopDrag = [
			engine.on( 'dragstart', () => hold( 'drag', true ) ),
			engine.on( 'dragend', () => hold( 'drag', false ) ),
		];
		stage.addEventListener(
			'pointerenter',
			( { pointerType } ) => {
				if ( pointerType === 'mouse' ) {
					hold( 'pointer', true );
				}
			},
			{ signal }
		);
		stage.addEventListener(
			'pointerleave',
			() => hold( 'pointer', false ),
			{ signal }
		);

		/** What had focus when the visitor went to another window. */
		let left: Element | null = null;
		window.addEventListener(
			'blur',
			() => {
				left = focusedElement();
			},
			{ signal }
		);
		dialog.addEventListener(
			'focusin',
			( { target } ) => {
				const isBack = target === left;
				left = null;
				if (
					! isBack &&
					target !== dialog &&
					hasKeyboardFocus( target as Element )
				) {
					toggle( false );
				}
			},
			{ signal }
		);

		// Nobody looks at a hidden tab. The item has its full time afterwards.
		EventTarget.prototype.addEventListener.call(
			document,
			'visibilitychange',
			count,
			{ signal }
		);

		onKey( ( event ) => {
			if (
				event.key !== ' ' ||
				options.shortcuts === false ||
				isTaken( event )
			) {
				return false;
			}
			event.preventDefault();
			// Once for a key that stays down.
			if ( ! event.repeat ) {
				toggle();
			}
			return true;
		} );

		return () => {
			stopDrag.forEach( ( stop ) => stop() );
			toggle( false, () => {} );
		};
	},
} satisfies ZenLightboxModule );
