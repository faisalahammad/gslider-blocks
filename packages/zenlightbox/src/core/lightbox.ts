import { createAnnouncer, positionLabel, type Announcer } from './announce.js';
import { createDismissGesture } from './dismiss.js';
import { documentBody, documentRoot } from './dom.js';
import { createEmitter, EVENT_NAMES } from './events.js';
import { renderElement } from './element.js';
import {
	focusedElement,
	hasFocusRing,
	hasKeyboardFocus,
	holdFocus,
	isSupported,
	moveFocus,
	returnFocus,
} from './focus.js';
import { normalizeItems } from './items.js';
import { createKeyboard, createMoveHandler } from './keyboard.js';
import { formatLabel, readDirection, readLanguage } from './labels.js';
import { createMedia, renderImage } from './media.js';
import {
	PROVIDED_METHODS,
	readModules,
	startModules,
	type ModuleHost,
	type ModuleSession,
	type ProvidedMethod,
} from './module.js';
import { readKeys, readOptions } from './options.js';
import { prefersReducedMotion } from './preferences.js';
import {
	guardLostKeys,
	guardMiddleButton,
	guardWheel,
	lockRoot,
} from './scroll.js';
import { afterAnimations, buildShell, fitArrows, type Shell } from './shell.js';
import {
	createStage,
	isIndex,
	moveDuration,
	type MoveTarget,
	type Stage,
} from './stage.js';
import { createToolbar } from './toolbar.js';
import { keepInView } from './visibleArea.js';
import type {
	ChangeCause,
	CloseCause,
	ZenLightboxInstance,
	ZenLightboxItem,
	ZenLightboxOptions,
} from './types.js';

/** What belongs to one open, from showModal() until the dialog is gone. */
interface Session {
	readonly dialog: HTMLDialogElement;
	readonly stage: Stage;
	readonly media: ReturnType< typeof createMedia >;
	readonly modules: ModuleSession;
	readonly shell: Shell;
	readonly announcer: Announcer;
	readonly dismiss: ReturnType< typeof createDismissGesture > | null;
	/** The element given to open(). */
	readonly opener: HTMLElement | null;
	/** What had focus before. */
	readonly previous: Element | null;
	/** Ends every listener of this open. */
	readonly controller: AbortController;
	/**
	 * `asking` while the listeners of `beforeclose` run, `closing` during the
	 * fade, `ending` while the dialog is taken away.
	 */
	state: 'open' | 'asking' | 'closing' | 'ending';
	/** Ends the wait for the running fade. */
	stopWaiting: () => void;
	/** What closes it. */
	cause?: CloseCause;
	/** Whether the list is empty from the end of this open on. */
	isEmptied: boolean;
}

const MOVE_OPTIONS = { animate: { type: 'boolean', default: true } } as const;
const MODULE_OPTIONS = {
	modules: { type: 'array', read: ( value: unknown ) => value },
} as const;
const OPEN_OPTIONS = { opener: { type: 'element', default: null } } as const;

/**
 * False when a script of the page closed the dialog, took it away or put it
 * somewhere else, which frees the page behind although the dialog is there.
 */
const isShown = ( dialog: HTMLDialogElement ) =>
	dialog.isConnected && dialog.open && dialog.matches( ':modal' );

/** Moves a number into the list. A fraction and any other value count as 0. */
const clampIndex = ( value: unknown, length: number ) =>
	typeof value === 'number' && ! ( value % 1 )
		? Math.max( 0, Math.min( value, length - 1 ) ) || 0
		: 0;

/**
 * Makes a lightbox. Never throws, whatever it gets, and touches nothing on the
 * page before open().
 */
export const createLightbox = (
	options?: ZenLightboxOptions
): ZenLightboxInstance => createCore( options ).lightbox;

/** A lightbox and what only the library itself may use of it. */
export function createCore( options?: ZenLightboxOptions ) {
	const modules = readModules( readKeys( options, MODULE_OPTIONS ).modules );
	const settings = readOptions( options, modules );
	const readItems = ( given: unknown ) =>
		Object.freeze(
			normalizeItems( given, {
				allowLocal: settings.allowLocalSources,
			} ).map( ( { item } ) => item )
		);
	let items = readItems( settings.items );
	let index = 0;
	let session: Session | null = null;
	let isOpening = false;
	let isDestroyed = false;
	let isSettling = false;
	/** The open whose modules have not been told of a list from a `settle` listener. */
	let untold: Session | null = null;

	/** Takes the dialog away and tells the listeners. */
	function finish() {
		const current = session;
		if ( ! current || current.state === 'ending' ) {
			return;
		}
		// Focus moves in close(), and a script of the page may answer to that
		// with a call of a method. It finds a lightbox that is busy.
		current.state = 'ending';
		current.stopWaiting();
		const { dialog, opener, previous } = current;
		// A listener of the page may give another list from here on.
		const shown = { index, item: items[ index ]! };
		// The page behind cannot take focus. When it has it, the dialog was
		// taken away and somebody went on, or another dialog lies above.
		const focused = dialog.open ? focusedElement() : null;
		const holder = dialog.contains( focused ) ? null : focused;
		// Safari takes a swipe for the keyboard, and draws the ring on the page.
		const isPointer =
			[ 'swipe', 'backdrop', 'button' ].includes( current.cause! ) &&
			! ( focused && hasKeyboardFocus( focused ) );
		// The teardowns find the engine and the tree as they were.
		current.media.clear();
		current.modules.stop();
		current.controller.abort();
		try {
			dialog.close();
		} catch {
			// Replaced by the page. The dialog goes all the same.
		}
		dialog.remove();
		const own =
			settings.returnFocus === 'current' ? shown.item.opener : null;
		returnFocus(
			holder ? [ holder ] : [ own ?? opener, settings.focusFallback ],
			previous,
			isPointer ? false : undefined
		);
		session = null;
		if ( current.isEmptied ) {
			replaceItems( readItems( [] ) );
		}
		emitter.emit( 'close', shown );
		if ( isDestroyed ) {
			end();
		}
	}

	/** The end of the instance. The second call finds no listener. */
	function end() {
		emitter.emit( 'destroy', {} );
		emitter.clear();
	}

	/** Finishes what a script of the page has closed behind our back. */
	function catchUp() {
		if ( session && ! isShown( session.dialog ) ) {
			finish();
		}
	}

	function startClose( cause: CloseCause ) {
		const current = session;
		if ( current?.state !== 'open' ) {
			return false;
		}
		current.state = 'asking';
		const { defaultPrevented } = emitter.emit(
			'beforeclose',
			{ index, item: items[ index ]!, cause },
			{ cancelable: true }
		);
		// A listener may have destroyed the lightbox.
		if ( session !== current ) {
			return false;
		}
		if ( defaultPrevented ) {
			current.state = 'open';
			current.isEmptied = false;
			return false;
		}
		current.state = 'closing';
		current.cause = cause;
		current.stopWaiting();
		current.dialog.classList.remove( 'is-opening', 'is-open' );
		current.dialog.classList.add( 'is-closing' );
		current.stopWaiting = afterAnimations( current.dialog, finish );
		return true;
	}

	/** The one way to another item: for the methods, the arrows and the keys. */
	function moveTo(
		target: MoveTarget,
		cause: ChangeCause,
		options?: unknown
	) {
		// First: a getter of the page may close the lightbox.
		const how = readKeys( options, MOVE_OPTIONS );
		catchUp();
		if (
			session?.state !== 'open' ||
			( typeof target === 'number' &&
				( ! isIndex( target, items.length ) || target === index ) )
		) {
			return false;
		}
		// The engine has its duration from the open. The setting may be newer.
		const animate = how.animate && ! prefersReducedMotion();
		return session.stage.moveTo( target, cause, { animate } );
	}

	const goTo = ( at: unknown, options?: unknown ) =>
		typeof at === 'number' && moveTo( at, 'api', options );

	/**
	 * Takes focus out of a slide that goes away or becomes inert. Otherwise it
	 * is lost, and no key reaches the dialog.
	 */
	function leaveStage() {
		if (
			session &&
			session.state !== 'ending' &&
			session.stage.element.contains( focusedElement() )
		) {
			moveFocus( session.dialog );
		}
	}

	function tellChange( previousIndex: number, cause: ChangeCause ) {
		const item = items[ index ]!;
		// A listener may move on, or close this one and open the next.
		const announcer = session?.announcer;
		session?.dismiss?.cancel();
		// The modules hear of the list with this move, and its `settle` follows.
		untold = null;
		emitter.emit( 'change', { index, previousIndex, item, cause } );
		announcer?.tellChange( cause );
	}

	function tellSettle() {
		const before = isSettling;
		isSettling = true;
		emitter.emit( 'settle', { index, item: items[ index ]! } );
		// A module that ran before the listener still shows the old list.
		// shortcut: a module that gives a list in this call is not followed, a
		// second round when a module needs that.
		if ( ! before ) {
			if ( untold && untold === session ) {
				untold.modules.settle( { index, item: items[ index ]! } );
			}
			untold = null;
		}
		isSettling = before;
	}

	function replaceItems( list: readonly Readonly< ZenLightboxItem >[] ) {
		// A listener for `blur` may give a list of its own. It comes first.
		leaveStage();
		const previousIndex = index;
		const next = Math.max( 0, Math.min( index, list.length - 1 ) );
		if ( ! session || session.state === 'ending' ) {
			items = list;
			index = next;
			if ( session ) {
				session.isEmptied = false;
			}
			return;
		}
		// What is shown stays in the list until the dialog is gone, and for good
		// when a listener keeps the dialog open.
		session.isEmptied = ! list.length;
		if ( session.isEmptied ) {
			startClose( 'api' );
			return;
		}
		items = list;
		index = next;
		const current = session;
		current.media.beforeReplace();
		current.stage.replace( list.length, next );
		current.media.replace( list, next );
		fitArrows( current.shell, current.stage, settings.loop );
		const isChanged = next !== previousIndex;
		if ( isChanged ) {
			tellChange( previousIndex, 'api' );
		}
		// Not when a listener went on from here. And a `settle` listener that
		// gives a list each time must not call itself for ever.
		if ( session === current && items === list && index === next ) {
			if ( isChanged || ! isSettling ) {
				tellSettle();
			} else {
				untold = current;
			}
		}
	}

	/** Builds the dialog and shows it, or gives null and leaves nothing. */
	function show( opener: HTMLElement | null, at: number ): Session | null {
		const controller = new AbortController();
		const { signal } = controller;
		const previous = focusedElement();
		const hasRing = hasFocusRing( opener );
		// A set-up may give another list. That one comes after this open.
		const list = items;
		let shell: Shell | undefined;
		let started: ModuleSession | undefined;
		try {
			const dir = readDirection( settings.dir, opener );
			const lang = readLanguage( settings.lang, opener );
			const built = buildShell( {
				labels: settings.labels,
				lang,
				dir,
				className: settings.className,
				icons: settings.icons,
			} );
			shell = built;
			const { dialog, backdrop, close, toolbar, live } = built;
			const label: ModuleHost[ 'label' ] = ( key, values ) =>
				formatLabel( settings.labels[ key ], values, dialog.lang );
			const addButton = createToolbar(
				toolbar,
				settings.toolbar,
				lightbox,
				signal
			);
			const stage = createStage( {
				engine: settings.engine!,
				count: items.length,
				index: at,
				loop: settings.loop,
				rtl: dir === 'rtl',
				getName: ( position ) =>
					positionLabel(
						label,
						items[ position ]!,
						position,
						items.length
					),
				duration: moveDuration( settings.slideDuration ),
				signal,
				onChange( previousIndex, cause ) {
					// A module moved it in its set-up. open() reads the index.
					if ( ! session ) {
						return;
					}
					index = stage.index;
					media.show( index );
					leaveStage();
					fitArrows( built, stage, settings.loop );
					tellChange( previousIndex, cause );
				},
				onSettle() {
					if ( session ) {
						media.settle();
						tellSettle();
					}
				},
				onEmptyTap: () =>
					void (
						settings.closeOnBackdrop && startClose( 'backdrop' )
					),
				onDrag: ( isDragging ) =>
					void dialog.classList.toggle( 'is-dragging', isDragging ),
				onDirection( direction ) {
					const { classList } = dialog;
					classList.toggle( 'is-forward', direction === 'forward' );
					classList.toggle( 'is-backward', direction === 'backward' );
				},
			} );
			const media = createMedia( {
				preload: settings.preload,
				loop: settings.loop,
				signal,
				timeout: settings.loadTimeout,
				icons: settings.icons,
				texts: {
					loading: formatLabel( settings.labels.loading, {}, lang ),
					error: formatLabel( settings.labels.error, {}, lang ),
					retry: formatLabel( settings.labels.retry, {}, lang ),
				},
				render: ( item, holder ) =>
					item.type === 'image'
						? renderImage( item, holder, {
								referrerPolicy: settings.referrerPolicy,
								allowLocal: settings.allowLocalSources,
						  } )
						: item.type === 'element'
						? renderElement( item, holder, dialog )
						: started?.getRenderer( item.type! )?.(
								item,
								holder
						  ) ?? null,
				getHolder: stage.getSlide,
				onLoad: ( at ) =>
					void emitter.emit( 'load', {
						index: at,
						item: items[ at ]!,
					} ),
				onError( at, reason ) {
					// First: a listener may move on, which is the later news.
					announcer.tellError( at );
					emitter.emit( 'error', {
						index: at,
						item: items[ at ]!,
						reason,
					} );
				},
				onRetry: () => void moveFocus( dialog ),
			} );
			signal.addEventListener( 'abort', media.clear );
			const announcer = createAnnouncer( {
				region: live,
				label,
				signal,
				getCurrent: () => ( {
					index: stage.index,
					items,
					hasFailed: stage
						.getSlide( stage.index )
						.classList.contains( 'is-error' ),
				} ),
			} );
			const dismiss = settings.closeOnSwipeDown
				? createDismissGesture( {
						dialog,
						stage: stage.element,
						signal,
						canTake: () =>
							session?.state === 'open' &&
							! dialog.matches( '.is-zoomed, .is-dragging' ),
						holdDrag: stage.holdDrag,
						close: () => startClose( 'swipe' ),
				  } )
				: null;
			backdrop.after( stage.element );
			fitArrows( built, stage, settings.loop );
			const listen = (
				target: HTMLElement,
				type: string,
				handler: ( event: Event ) => void
			) =>
				target.addEventListener(
					type,
					( event ) => {
						// An element inside may send an event of the same name.
						if (
							event.target === target ||
							target instanceof HTMLButtonElement
						) {
							handler( event );
						}
					},
					{ signal }
				);
			const closeOnClick = ( cause: CloseCause ) => ( event: Event ) => {
				const { detail, ctrlKey } = event as MouseEvent;
				// Not for the second half of a double click on the opener, and
				// not for the click that opens the context menu on a Mac.
				if ( detail < 2 && ! ctrlKey ) {
					startClose( cause );
				}
			};
			listen( dialog, 'cancel', ( event ) => {
				event.preventDefault();
				startClose( 'escape' );
			} );
			listen( dialog, 'close', finish );
			listen( close, 'click', closeOnClick( 'button' ) );
			// The second half of a double click on the opener may land here, while
			// quick presses on an arrow all count.
			let isPressed = false;
			for ( const [ arrow, target ] of [
				[ built.previous, 'prev' ],
				[ built.next, 'next' ],
			] as const ) {
				listen( arrow, 'click', ( event ) => {
					const { detail, ctrlKey } = event as MouseEvent;
					isPressed ||= detail < 2;
					if ( isPressed && ! ctrlKey ) {
						moveTo( target, 'button' );
					}
				} );
			}
			if ( settings.closeOnBackdrop ) {
				listen( backdrop, 'click', closeOnClick( 'backdrop' ) );
			}
			// Safari scrolls the page when a drag from here passes the edge.
			listen( backdrop, 'mousedown', ( event ) =>
				event.preventDefault()
			);
			dialog.addEventListener( 'wheel', guardWheel, {
				passive: false,
				signal,
			} );
			const keyboard = createKeyboard( dialog, signal );
			keyboard.add(
				createMoveHandler( ( action ) => {
					const { count } = stage;
					const edges = { first: 0, last: count - 1 };
					return moveTo(
						action === 'first' || action === 'last'
							? edges[ action ]
							: action,
						'key'
					);
				}, dir )
			);
			dialog.addEventListener( 'mousedown', guardMiddleButton, {
				signal,
			} );
			documentRoot().addEventListener(
				'keydown',
				( event ) => guardLostKeys( event, dialog ),
				{ signal }
			);
			holdFocus( dialog, signal );
			const body = documentBody()!;
			body.append( dialog );
			keepInView( dialog, signal );
			dialog.showModal();
			// Chrome starts on the first button, where Enter would close.
			moveFocus( dialog, hasRing );
			// The page may stop it, hide every dialog, take this one away or
			// call destroy() while focus moves. A modal dialog nobody sees would
			// block the page. The question also makes the browser work out where
			// the fade starts.
			const { display, visibility } = getComputedStyle( dialog );
			if (
				isShown( dialog ) &&
				! isDestroyed &&
				display !== 'none' &&
				visibility !== 'hidden'
			) {
				if ( settings.scrollLock === 'root' ) {
					signal.addEventListener( 'abort', lockRoot() );
				}
				// A script of the page may take the dialog away, or the body.
				const observer = new MutationObserver( catchUp );
				observer.observe( dialog, { attributeFilter: [ 'open' ] } );
				observer.observe( body, { childList: true } );
				observer.observe( documentRoot(), { childList: true } );
				signal.addEventListener( 'abort', () => observer.disconnect() );
				// Now the stage has its size, also beside a scrollbar that went.
				if ( stage.mount() && ! isDestroyed ) {
					const host: ModuleHost = {
						lightbox,
						options: settings,
						elements: Object.freeze( {
							dialog,
							wrapper: stage.element.parentElement!,
							stage: stage.element,
							toolbar,
						} ),
						engine: stage.engine,
						regionEnd: live,
						isAlive: () => ! isDestroyed && isShown( dialog ),
						on: ( ...args ) => emitter.on( ...args ),
						emit: ( ...args ) => emitter.emit( ...args ),
						addButton,
						announce: announcer.announce,
						label,
						addKeyHandler: ( handler ) => keyboard.add( handler ),
						getSlide( at ) {
							const item = ( session ? items : list )[ at ];
							return item
								? {
										holder: stage.getSlide( at ),
										media: media.getElement( at ),
										item,
								  }
								: null;
						},
						navigate: moveTo,
					};
					started = startModules( modules, host );
					if ( host.isAlive() ) {
						return {
							dialog,
							stage,
							shell: built,
							media,
							modules: started,
							announcer,
							dismiss,
							opener,
							previous,
							controller,
							state: 'open',
							stopWaiting: () => {},
							isEmptied: false,
						};
					}
					started.stop();
				}
			}
			dialog.close();
		} catch {
			// The answer of open() says it.
		}
		controller.abort();
		shell?.dialog.remove();
		// The browser forgets it when the page took the dialog away.
		returnFocus( [ previous ], previous );
		return null;
	}

	/** open(), and the click that asked for it. */
	function openWith(
		at: number | undefined,
		openOptions: unknown,
		originalEvent: Event | null
	): boolean {
		if ( isOpening ) {
			return false;
		}
		if ( session?.state === 'open' && isShown( session.dialog ) ) {
			return goTo( at );
		}
		if ( session?.state === 'closing' ) {
			finish();
		}
		catchUp();
		if (
			session ||
			isDestroyed ||
			! settings.engine ||
			! items.length ||
			! isSupported() ||
			! documentBody()
		) {
			return false;
		}
		const { opener } = readKeys( openOptions, OPEN_OPTIONS );
		let next = clampIndex( at, items.length );
		let item = items[ next ]!;
		isOpening = true;
		const { defaultPrevented } = emitter.emit(
			'beforeopen',
			{ index: next, item, opener, originalEvent },
			{ cancelable: true }
		);
		// A listener may have destroyed the lightbox or given another list.
		const list = items;
		next = clampIndex( next, list.length );
		const current =
			defaultPrevented || isDestroyed || ! list.length
				? null
				: show( opener, next );
		isOpening = false;
		if ( ! current ) {
			return false;
		}
		// One that a script of the page gave while focus moved comes later.
		const given = items;
		items = list;
		session = current;
		index = current.stage.index;
		item = items[ index ]!;
		current.media.replace( items, index );
		const { dialog } = current;
		dialog.classList.add( 'is-opening' );
		current.stopWaiting = afterAnimations( dialog, () =>
			dialog.classList.replace( 'is-opening', 'is-open' )
		);
		emitter.emit( 'open', { index, item, opener } );
		if ( given !== list && items === list ) {
			replaceItems( given );
		}
		return true;
	}

	/** The methods that a module gives its behaviour. */
	const provided = Object.fromEntries(
		PROVIDED_METHODS.map( ( method ) => [
			method,
			( ...args: unknown[] ) => {
				catchUp();
				return (
					session?.state === 'open' &&
					session.modules.callProvided( method, args )
				);
			},
		] )
	) as unknown as Pick< ZenLightboxInstance, ProvidedMethod >;

	const lightbox: ZenLightboxInstance = Object.freeze( {
		get index() {
			return index;
		},
		get items() {
			return items;
		},
		get isOpen() {
			return !! session && isShown( session.dialog );
		},

		open: ( at?: number, openOptions?: { opener?: HTMLElement | null } ) =>
			openWith( at, openOptions, null ),

		close() {
			catchUp();
			return startClose( 'api' );
		},

		goTo,
		next: () => moveTo( 'next', 'api' ),
		prev: () => moveTo( 'prev', 'api' ),

		setItems( given ) {
			if ( ! isDestroyed ) {
				catchUp();
				replaceItems( readItems( given ) );
			}
		},

		update() {
			catchUp();
			session?.stage.update();
		},

		destroy() {
			if ( isDestroyed ) {
				return;
			}
			isDestroyed = true;
			if ( session ) {
				finish();
			} else {
				end();
			}
		},

		...provided,

		on: ( ...args ) => emitter.on( ...args ),
		off: ( ...args ) => emitter.off( ...args ),
	} satisfies ZenLightboxInstance );
	const emitter = createEmitter( EVENT_NAMES, lightbox );
	settings.on.forEach( ( handler, name ) => emitter.on( name, handler ) );
	return { lightbox, openWith, allowLocal: settings.allowLocalSources };
}
