import { createElement, setAttr, setText } from '../core/dom.js';
import { focusedElement, moveFocus } from '../core/focus.js';
import { captionText } from '../core/items.js';
import type { ZenLightboxModule } from '../core/module.js';

/**
 * Shows the caption of the current item under the stage: a text, or the element
 * that a script of the page gave.
 */
export const caption: ZenLightboxModule = Object.freeze( {
	name: 'caption',
	options: Object.freeze( {
		caption: { type: 'boolean', default: true },
	} ),
	setup( {
		addRegion,
		elements: { dialog },
		label,
		lightbox,
		on,
		setState,
	} ) {
		// A drag that starts here marks text and moves no item.
		const box = createElement(
			'div',
			'zenlightbox-caption zenlightbox-no-drag'
		);
		const content = createElement( 'div', 'zenlightbox-caption-text' );
		box.append( content );
		let shown: string | HTMLElement = '';

		/** Only a box that scrolls is a stop for the keyboard, with a name. */
		function checkOverflow() {
			// A part of a pixel is rounded up in one of them.
			const isScrolling = box.scrollHeight > box.clientHeight + 1;
			if ( ! isScrolling && focusedElement() === box ) {
				moveFocus( dialog );
			}
			setAttr( box, 'tabindex', isScrolling ? 0 : false );
			setAttr( box, 'role', isScrolling ? 'group' : false );
			setAttr( box, 'aria-label', isScrolling && label( 'caption' ) );
		}

		function draw() {
			const item = lightbox.items[ lightbox.index ];
			const next =
				item?.caption instanceof HTMLElement
					? item.caption
					: captionText( item );
			// The same text stays: the visitor may have marked a part of it.
			if ( next === shown ) {
				return;
			}
			// Focus on what goes would be lost, and with it every key.
			const focused = focusedElement();
			if (
				next ? content.contains( focused ) : box.contains( focused )
			) {
				moveFocus( dialog );
			}
			shown = next;
			if ( typeof next === 'string' ) {
				setText( content, next );
			} else {
				content.replaceChildren( next );
			}
			setState( 'caption', !! next );
			checkOverflow();
		}

		// The box changes with the window, the content with a font or an image.
		const observer = new ResizeObserver( checkOverflow );
		observer.observe( box );
		observer.observe( content );
		addRegion( 'caption', box );
		on( 'open', draw );
		on( 'change', () => {
			draw();
			box.scrollTop = 0;
		} );
		on( 'settle', draw );
		return () => {
			observer.disconnect();
			// An element of the page goes back as it came.
			content.replaceChildren();
		};
	},
} satisfies ZenLightboxModule );
