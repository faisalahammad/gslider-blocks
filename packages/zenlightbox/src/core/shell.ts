import { CLOSE_TIMEOUT } from './constants.js';
import { createElement, readTokens, setAttr } from './dom.js';
import { focusedElement, moveFocus } from './focus.js';
import { drawIcon, type Icons } from './icons.js';
import { formatLabel } from './labels.js';
import { prefersReducedMotion } from './preferences.js';
import type { Label } from './types.js';

export interface ShellOptions {
	readonly labels: Readonly<
		Record< 'dialog' | 'close' | 'toolbar' | 'previous' | 'next', Label >
	>;
	readonly lang: string;
	readonly dir: 'ltr' | 'rtl';
	readonly className: string;
	readonly icons: Icons;
}

/** Builds the tree of the dialog. It is not in the document yet. */
export function buildShell( {
	labels,
	lang,
	dir,
	className,
	icons,
}: ShellOptions ) {
	const dialog = createElement( 'dialog', 'zenlightbox' );
	dialog.classList.add( ...readTokens( className ) );
	setAttr( dialog, 'aria-label', formatLabel( labels.dialog, {}, lang ) );
	setAttr( dialog, 'autofocus', true );
	setAttr( dialog, 'lang', lang || false );
	setAttr( dialog, 'dir', dir );

	const createButton = (
		name: 'close' | 'previous' | 'next',
		className: string
	) => {
		const button = createElement( 'button', className );
		setAttr( button, 'type', 'button' );
		setAttr(
			button,
			'aria-label',
			formatLabel( labels[ name ], {}, lang )
		);
		button.append( drawIcon( name, icons ) );
		return button;
	};
	const close = createButton( 'close', 'zenlightbox-close' );
	const [ previous, next ] = ( [ 'previous', 'next' ] as const ).map(
		( name ) =>
			createButton(
				name,
				`zenlightbox-arrow zenlightbox-arrow--${ name }`
			)
	) as [ HTMLButtonElement, HTMLButtonElement ];

	const toolbar = createElement( 'div', 'zenlightbox-toolbar' );
	setAttr( toolbar, 'role', 'group' );
	setAttr( toolbar, 'aria-label', formatLabel( labels.toolbar, {}, lang ) );

	const backdrop = createElement( 'div', 'zenlightbox-backdrop' );
	const wrapper = createElement( 'div', 'zenlightbox-wrapper' );
	// The only live region. It is there, and empty, before anything is said.
	const live = createElement( 'div', 'zenlightbox-live' );
	setAttr( live, 'aria-live', 'polite' );
	setAttr( live, 'aria-atomic', 'true' );
	wrapper.append( backdrop, close, toolbar, live );
	dialog.append( wrapper );
	return { dialog, backdrop, close, toolbar, live, previous, next };
}

export type Shell = ReturnType< typeof buildShell >;

/**
 * Fits the arrows to the list: none for one item, and without `loop` a disabled
 * one at each end. Focus moves first, or it would be lost with its arrow.
 */
export function fitArrows(
	{ dialog, toolbar, previous, next }: Shell,
	{ index, count }: { readonly index: number; readonly count: number },
	loop: boolean
) {
	const isSingle = count < 2;
	dialog.classList.toggle( 'is-single', isSingle );
	if ( isSingle ) {
		const focused = focusedElement();
		if ( focused === previous || focused === next ) {
			moveFocus( dialog );
		}
		previous.remove();
		next.remove();
		return;
	}
	if ( ! previous.parentNode ) {
		toolbar.after( previous, next );
	}
	const isEnd = ( at: number ) => ! loop && index === at;
	// First: the other arrow has to take focus.
	previous.disabled &&= isEnd( 0 );
	next.disabled &&= isEnd( count - 1 );
	for ( const [ arrow, other, at ] of [
		[ previous, next, 0 ],
		[ next, previous, count - 1 ],
	] as const ) {
		if ( isEnd( at ) && ! arrow.disabled ) {
			if ( focusedElement() === arrow && ! moveFocus( other ) ) {
				moveFocus( dialog );
			}
			arrow.disabled = true;
		}
	}
}

/** The animations inside an element that will end without help. */
function endingAnimations( element: Element ) {
	try {
		return element
			.getAnimations( { subtree: true } )
			.filter(
				( { playState, effect } ) =>
					playState === 'running' &&
					effect?.getComputedTiming().endTime !== Infinity
			);
	} catch {
		// No such method, or a page that replaced it.
		return [];
	}
}

/**
 * Calls `done` when the animations inside an element are over, after
 * CLOSE_TIMEOUT at the latest and at once when there is none, or when the
 * visitor asked for less motion. Returns what stops the wait.
 */
export function afterAnimations( element: Element, done: () => void ) {
	// A theme may have put one on a class of the dialog all the same.
	const animations = prefersReducedMotion()
		? []
		: endingAnimations( element );
	if ( ! animations.length ) {
		done();
		return () => {};
	}
	let isWaiting = true;
	const stop = () => {
		isWaiting = false;
		clearTimeout( timer );
	};
	const finish = () => {
		if ( isWaiting ) {
			stop();
			done();
		}
	};
	const timer = setTimeout( finish, CLOSE_TIMEOUT );
	// One that is cancelled rejects. That is an end too.
	Promise.allSettled( animations.map( ( { finished } ) => finished ) ).then(
		finish
	);
	return stop;
}
