/**
 * The page behind stays where it is. The dialog cancels the wheel and the keys
 * that would scroll it, and the stylesheet the touches. `lockRoot()` is the
 * switch for a page where that is not enough.
 */
import { documentBody, documentRoot } from './dom.js';

const LOCK_CLASS = 'zenlightbox-scroll-lock';
const BODY_CLASS = `${ LOCK_CLASS }--body`;
const WIDTH_PROPERTY = '--zenlightbox-scrollbar-width';

/** The keys that scroll, and whether they go down or to the right. */
const SCROLL_KEYS = new Map( [
	[ ' ', true ],
	[ 'PageDown', true ],
	[ 'PageUp', false ],
	[ 'End', true ],
	[ 'Home', false ],
	[ 'ArrowDown', true ],
	[ 'ArrowUp', false ],
	[ 'ArrowRight', true ],
	[ 'ArrowLeft', false ],
] );

const isSideways = ( key: string ) =>
	key === 'ArrowLeft' || key === 'ArrowRight';

/**
 * Whether a key scrolls the page. Left and right with Alt, Ctrl or Cmd do not
 * count: they go back in the history or to another word or tab.
 */
export const isScrollKey = ( {
	key,
	altKey,
	ctrlKey,
	metaKey,
}: KeyboardEvent ) =>
	SCROLL_KEYS.has( key ) &&
	! ( isSideways( key ) && ( altKey || ctrlKey || metaKey ) );

/** Whether an element scrolls by itself and has not reached that end. */
function hasRoom( element: Element, sideways: boolean, forward: boolean ) {
	const { overflowX, overflowY, direction, display, flexDirection } =
		getComputedStyle( element );
	if ( ! /auto|scroll/.test( sideways ? overflowX : overflowY ) ) {
		return false;
	}
	const room = sideways
		? element.scrollWidth - element.clientWidth
		: element.scrollHeight - element.clientHeight;
	// Some start at the right or at the bottom and count down from 0.
	const flex = display.includes( 'flex' ) ? flexDirection : '';
	const isReversed = sideways
		? ( direction === 'rtl' ) !== ( flex === 'row-reverse' )
		: flex === 'column-reverse';
	const done = Math.abs( sideways ? element.scrollLeft : element.scrollTop );
	// The browser may stop a part of a pixel before the end.
	return forward === isReversed ? done >= 1 : done < room - 1;
}

/** Whether something between the target and the dialog can scroll that way. */
export function canScroll(
	event: Event,
	sideways: boolean,
	forward: boolean
): boolean {
	for ( const node of event.composedPath() ) {
		if ( node === event.currentTarget ) {
			break;
		}
		if ( node instanceof Element && hasRoom( node, sideways, forward ) ) {
			return true;
		}
	}
	return false;
}

/** Whether an element does something of its own with a scroll key. */
function takesKey( target: EventTarget | undefined, key: string ) {
	if ( ! ( target instanceof HTMLElement ) ) {
		return false;
	}
	const type = target instanceof HTMLInputElement ? target.type : '';
	switch ( type || target.localName ) {
		case 'button':
		case 'checkbox':
		case 'color':
		case 'file':
		case 'image':
		case 'reset':
		case 'submit':
		case 'summary':
			return key === ' ';
		case 'radio':
			return key === ' ' || key.startsWith( 'Arrow' );
		case 'range':
			return key !== ' ';
		case 'audio':
		case 'select':
		case 'textarea':
		case 'video':
			return true;
		default:
			return !! type || target.isContentEditable;
	}
}

/** For `wheel` on the dialog. The listener must not be passive. */
export function guardWheel( event: WheelEvent ) {
	const { deltaX, deltaY, ctrlKey, shiftKey } = event;
	// With Ctrl it is the zoom of the browser. One that cannot be cancelled goes
	// on with a scroll that was allowed.
	if ( ctrlKey || ! event.cancelable ) {
		return;
	}
	// Shift turns the wheel, and some browsers do not say it in the numbers.
	const sideways =
		Math.abs( deltaX ) > Math.abs( deltaY ) || ( shiftKey && ! deltaX );
	const delta = ( sideways && deltaX ) || deltaY;
	if ( ! canScroll( event, sideways, delta > 0 ) ) {
		event.preventDefault();
	}
}

/** Whether Shift and the key change the marked text of the dialog. */
function marksText( { key, shiftKey, currentTarget }: KeyboardEvent ) {
	const selection = shiftKey && key !== ' ' ? getSelection() : null;
	return (
		selection?.type === 'Range' &&
		( currentTarget as Node ).contains( selection.focusNode )
	);
}

/** For `keydown` on the dialog. */
export function guardKeys( event: KeyboardEvent ) {
	const { key, shiftKey } = event;
	if (
		isScrollKey( event ) &&
		! marksText( event ) &&
		! takesKey( event.composedPath()[ 0 ], key ) &&
		! canScroll(
			event,
			isSideways( key ),
			// Shift+Space goes up.
			SCROLL_KEYS.get( key ) !== ( key === ' ' && shiftKey )
		)
	) {
		event.preventDefault();
	}
}

/**
 * For `keydown` on the root. A key goes to the body when nothing has focus, as
 * after a script took it away, and never passes the dialog then.
 */
export function guardLostKeys( event: KeyboardEvent, dialog: Element ) {
	const { target } = event;
	if (
		( target === documentBody() || target === documentRoot() ) &&
		isScrollKey( event ) &&
		isOnTop( dialog )
	) {
		event.preventDefault();
	}
}

/**
 * Whether no other modal dialog lies above. The background of one covers the
 * whole window, and what it makes inert is not found at a point.
 */
function isOnTop( dialog: Element ) {
	const { innerWidth, innerHeight } = window;
	return dialog.contains(
		Document.prototype.elementFromPoint.call(
			document,
			innerWidth / 2,
			innerHeight / 2
		)
	);
}

/**
 * For `mousedown` on the dialog. The middle button starts a scroll that follows
 * the mouse, of the page when nothing here can scroll.
 */
export function guardMiddleButton( event: MouseEvent ) {
	const ways = [ true, false ];
	if (
		event.button === 1 &&
		! ways.some( ( sideways ) =>
			ways.some( ( forward ) => canScroll( event, sideways, forward ) )
		)
	) {
		event.preventDefault();
	}
}

/**
 * Whether the window takes its overflow from the body. A class on the root that
 * hides the overflow there would make the body scroll on its own then: a body as
 * high as the window would take the whole page with it, back to the top.
 */
function isBodyInCharge( root: Element, body: Element | null ) {
	if ( ! body ) {
		return false;
	}
	const styles = [ getComputedStyle( root ), getComputedStyle( body ) ];
	return (
		styles[ 0 ]!.overflow === 'visible' &&
		/auto|hidden|scroll/.test( styles[ 1 ]!.overflow ) &&
		// Any containment keeps the overflow of the body to itself.
		! styles.some(
			( { contain, containerType, contentVisibility } ) =>
				/content|layout|paint|size|strict|style/.test(
					`${ contain } ${ containerType }`
				) || /auto|hidden/.test( contentVisibility )
		)
	);
}

/** The open lightboxes that hold the root, and what frees it. */
let holders = 0;
let restore = () => {};

/** Takes the scrollbar away without moving the page. */
function hideOverflow() {
	const root = documentRoot();
	const hadClass = root.hasAttribute( 'class' );
	const hadStyle = root.hasAttribute( 'style' );
	const { width } = root.getBoundingClientRect();
	// The stylesheet keeps the place of the bar free when the property is there.
	// A page without a bar, or one that keeps the place itself, needs nothing.
	if (
		window.innerWidth > root.clientWidth &&
		getComputedStyle( root ).scrollbarGutter === 'auto'
	) {
		root.style.setProperty( WIDTH_PROPERTY, '0px' );
	}
	const isByBody = isBodyInCharge( root, documentBody() );
	root.classList.add( LOCK_CLASS, ...( isByBody ? [ BODY_CLASS ] : [] ) );
	// Safari gives the place away all the same: a padding takes it.
	const gained = root.getBoundingClientRect().width - width;
	if ( gained > 0 ) {
		root.style.setProperty( WIDTH_PROPERTY, `${ gained }px` );
	}
	return () => {
		root.classList.remove( LOCK_CLASS, BODY_CLASS );
		root.style.removeProperty( WIDTH_PROPERTY );
		if ( ! hadClass && ! root.classList.length ) {
			root.removeAttribute( 'class' );
		}
		if ( ! hadStyle && ! root.style.length ) {
			root.removeAttribute( 'style' );
		}
	};
}

/**
 * Stops the root from scrolling until every lightbox that asked for it has
 * called the function it got. A second call of that function does nothing.
 */
export function lockRoot(): () => void {
	if ( ! holders++ ) {
		restore = hideOverflow();
	}
	let isHeld = true;
	return () => {
		if ( isHeld && ! --holders ) {
			restore();
		}
		isHeld = false;
	};
}
