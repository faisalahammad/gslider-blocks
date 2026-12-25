import { createElement, setAttr } from './dom.js';
import { focusedElement, moveFocus } from './focus.js';
import type { RenderedItem } from './media.js';
import type { ElementItem } from './types.js';

/**
 * Shows an element that a script of the page built. It is moved, never copied or
 * changed, and gets no listener. `dialog` takes the focus that is inside when
 * the element goes.
 */
export function renderElement(
	{ element: given, alt }: Readonly< ElementItem >,
	holder: HTMLElement,
	dialog: HTMLElement
): RenderedItem {
	const element = createElement( 'div', 'zenlightbox-media' );
	// A drag that starts here marks text and moves no item.
	const box = createElement(
		'div',
		'zenlightbox-element zenlightbox-no-drag'
	);
	element.append( box );
	// A form hides this member behind a field of its name.
	if ( Node.prototype.contains.call( given, holder ) ) {
		return {
			element,
			ready: Promise.reject( 'invalid' ),
			destroy: () => element.remove(),
		};
	}

	/** Only a box that scrolls is a stop for the keyboard. */
	function checkOverflow() {
		// A part of a pixel is rounded up in one of them.
		const isScrolling = box.scrollHeight > box.clientHeight + 1;
		if ( ! isScrolling && focusedElement() === box ) {
			moveFocus( dialog );
		}
		setAttr( box, 'tabindex', isScrolling ? 0 : false );
		setAttr( box, 'role', isScrolling ? 'group' : false );
		setAttr( box, 'aria-label', ( isScrolling && alt ) || false );
	}

	box.append( given );
	let observer: ResizeObserver | undefined;
	if ( typeof ResizeObserver === 'function' ) {
		observer = new ResizeObserver( checkOverflow );
		observer.observe( box );
		observer.observe( given );
	}

	return {
		element,
		ready: Promise.resolve(),
		destroy() {
			observer?.disconnect();
			if ( box.contains( focusedElement() ) ) {
				moveFocus( dialog );
			}
			// A script may have taken it somewhere else. It stays there.
			box.replaceChildren();
			element.remove();
		},
	};
}
