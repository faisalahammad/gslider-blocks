/**
 * Focus: into the dialog at open and back to the page at close. No other file
 * of the package calls `focus()`.
 */
import { setAttr } from './dom.js';

/** Whether the browser can open the dialog. False, too, where there is no DOM. */
export function isSupported(): boolean {
	return (
		typeof HTMLDialogElement === 'function' &&
		typeof HTMLDialogElement.prototype.showModal === 'function'
	);
}

// The members are taken from the prototypes: a form of the page hides them
// behind its fields, and the document behind a form of that name.

function activeElement( root: Node ): Element | null {
	const { prototype } = root instanceof ShadowRoot ? ShadowRoot : Document;
	return Reflect.get( prototype, 'activeElement', root );
}

/** The element of the page that has focus. The body stands for none. */
export function focusedElement(): Element | null {
	const element = activeElement( document );
	return element instanceof HTMLBodyElement ? null : element;
}

/**
 * Whether the dialog shows a focus ring: when the opener, or what has focus, has
 * one. Safari takes a click for the keyboard and would draw it around the whole
 * window. Undefined leaves it to the browser.
 */
export function hasFocusRing( opener: Element | null ): boolean | undefined {
	try {
		return opener
			? [ opener, focusedElement() ].some(
					( element ) => element?.matches( ':focus-visible' )
			  )
			: undefined;
	} catch {
		return undefined;
	}
}

/** Whether an element has focus that came from the keyboard. */
export function hasKeyboardFocus( element: Element ): boolean {
	try {
		return element.matches( ':focus-visible' );
	} catch {
		return false;
	}
}

/** A window that the visitor leaves gives focus back later: nothing took it. */
const release = ( { currentTarget, relatedTarget }: FocusEvent ) => {
	if ( relatedTarget ) {
		setAttr( currentTarget as Element, 'tabindex', false );
	}
};

/**
 * While the child of the dialog fills the screen, Firefox gives the dialog no
 * focus, and no key would reach it. So the child takes it.
 */
function focusChild( dialog: Element ): boolean {
	const child = dialog.firstElementChild as HTMLElement | null;
	if ( ! child?.matches( ':fullscreen' ) ) {
		return false;
	}
	setAttr( child, 'tabindex', -1 );
	child.addEventListener( 'blur', release );
	const isFocused = moveFocus( child );
	if ( ! isFocused ) {
		setAttr( child, 'tabindex', false );
	}
	return isFocused;
}

/**
 * Focuses an element without scrolling. Returns whether it took focus: one that
 * is hidden, disabled, inert or gone does not. `focusVisible` says whether the
 * focus ring shows. Without it the browser decides.
 */
export function moveFocus( element: Element, focusVisible?: boolean ): boolean {
	const options: FocusOptions = { preventScroll: true };
	if ( focusVisible !== undefined ) {
		options.focusVisible = focusVisible;
	}
	try {
		// Safari does not think again about an element that has focus.
		if (
			focusVisible !== undefined &&
			element.matches( ':focus' ) &&
			element.matches( ':focus-visible' ) !== focusVisible
		) {
			HTMLElement.prototype.blur.call( element );
			// A blur handler of the page may have sent focus on. It stays there.
			if ( focusedElement() ) {
				return false;
			}
		}
		HTMLElement.prototype.focus.call( element, options );
		// The body is the active element also when nothing has focus.
		const isFocused =
			! ( element instanceof HTMLBodyElement ) &&
			activeElement( Node.prototype.getRootNode.call( element ) ) ===
				element;
		return (
			isFocused ||
			( element instanceof HTMLDialogElement && focusChild( element ) )
		);
	} catch {
		// Its document is gone, or it is no HTML element.
		return false;
	}
}

/**
 * Focuses the first of `targets` that takes it, after the dialog is gone.
 * `previous` had focus before the dialog opened, and the browser may have given
 * it back there. When focus is anywhere else, the visitor or a script of the
 * page put it there, and it stays. `focusVisible` is that of `moveFocus()`.
 */
export function returnFocus(
	targets: readonly ( Element | null | undefined )[],
	previous: Element | null,
	focusVisible?: boolean
) {
	for ( const target of targets ) {
		const current = focusedElement();
		if ( current && current !== previous ) {
			return;
		}
		if ( target && moveFocus( target, focusVisible ) ) {
			return;
		}
	}
}

/**
 * Brings focus back to the dialog when it falls out, as it does when a press on
 * the stage blurs a button: without it no key reaches the dialog. Focus that
 * went to another element stays there, and so does that of a window or a tab
 * the visitor leaves.
 */
export function holdFocus( dialog: HTMLElement, signal: AbortSignal ) {
	const check = () =>
		setTimeout( () => {
			if (
				! signal.aborted &&
				Document.prototype.hasFocus.call( document ) &&
				! focusedElement()
			) {
				moveFocus( dialog );
			}
		} );
	// Firefox and Safari send no event when the element with focus is taken
	// away. Only its own parents are watched, and only while it has focus.
	const observer = new MutationObserver( check );
	dialog.addEventListener(
		'focusin',
		( event ) => {
			const path = event.composedPath() as Node[];
			observer.disconnect();
			for ( const parent of path.slice(
				1,
				path.indexOf( dialog ) + 1
			) ) {
				observer.observe( parent, { childList: true } );
			}
		},
		{ signal }
	);
	dialog.addEventListener(
		'focusout',
		( { relatedTarget } ) => void ( relatedTarget || check() ),
		{ signal }
	);
	signal.addEventListener( 'abort', () => observer.disconnect() );
}
