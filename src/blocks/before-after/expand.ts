/**
 * Before/After Block - The large view.
 * The comparison itself moves into a dialog of the browser and back, not a copy
 * of it. So the divider keeps its place, its control and its listeners.
 */

import { drawAt, positionOf } from './comparison';
import { POSITION, SECOND_POSITION } from './position';
import { focusInPlace, holdAutoplay } from './slider';

const FIGURE = '.gslider-before-after';
const FRAME = '.gslider-before-after-frame';
const EXPAND = '.gslider-before-after-expand';
/** Holds the frame and a content over it. */
const STAGE = '.gslider-before-after-stage';
const DIALOG = '.gslider-before-after-dialog';
const CLOSE = '.gslider-before-after-close';
/** Of a divider, or of the lens of a Spotlight. */
const RANGE = 'input[type="range"]';

/** Width by height of the frame, or of one of two images. The stylesheet makes the dialog fit with it. */
const RATIO = '--gslider-ba-ratio';

/** One of two images next to each other: the frame has another ratio than they. */
const SIDE_IMAGE = '.gslider-before-after-side .gslider-before-after-image';

/** The frame is higher than the window, and its style lets it scroll. */
const TALL = 'is-tall';

/** Hides the ring after a press, as for the divider, until a key is used. */
const POINTER_FOCUS = 'is-pointer-focus';

/** The visitor has zoomed in with two fingers: one finger moves the view then. */
const ZOOMED = 'is-zoomed';

/** The keys that scroll a page. */
const SCROLL_KEYS = [
	' ',
	'PageUp',
	'PageDown',
	'Home',
	'End',
	'ArrowUp',
	'ArrowDown',
	'ArrowLeft',
	'ArrowRight',
];

/** Below this change, the ratio only differs by the rounding of the browser. */
const SAME = 0.01;

/**
 * The frame and what stands above or under it for its type, such as the range
 * input of a fade: all up to the dialog, which stands before the caption. Of a
 * picture with a content over it only the frame: the content stays on the page.
 *
 * @param frame  The frame.
 * @param dialog The dialog.
 * @return The elements that move.
 */
const partsOf = ( frame: HTMLElement, dialog: HTMLElement ) => {
	if ( frame.closest( STAGE ) ) {
		return [ frame ];
	}
	const all = [ ...( dialog.parentElement?.children ?? [] ) ];
	return all.slice( 0, all.indexOf( dialog ) ) as HTMLElement[];
};

/**
 * Width by height, with and without the border of the frame. The border does not
 * grow with the picture, and the smaller number always fits into the window.
 *
 * @param frame The frame.
 * @return The ratio, 0 for a frame that is not seen.
 */
const ratioOf = ( frame: HTMLElement ) => {
	const { width, height } = frame.getBoundingClientRect();
	const innerWidth = width - frame.offsetWidth + frame.clientWidth;
	const innerHeight = height - frame.offsetHeight + frame.clientHeight;
	return height > 0 && innerHeight > 0
		? Math.min( width / height, innerWidth / innerHeight )
		: 0;
};

/**
 * Holds the place of the comparison, so that the page does not jump.
 *
 * @param frame The frame.
 * @param parts The elements that move.
 * @return An empty element of the same size.
 */
const placeholderFor = ( frame: HTMLElement, parts: HTMLElement[] ) => {
	const { width } = frame.getBoundingClientRect();
	// A part can lie on the frame, and one that is not seen has no place.
	const places = parts
		.map( ( part ) => part.getBoundingClientRect() )
		.filter( ( { height } ) => height > 0 );
	const top = Math.min( ...places.map( ( place ) => place.top ) );
	const bottom = Math.max( ...places.map( ( place ) => place.bottom ) );
	// A theme can show the whole block larger or smaller than it is.
	const scale =
		Math.abs( width - frame.offsetWidth ) < 1
			? 1
			: width / frame.offsetWidth;
	const placeholder = frame.ownerDocument.createElement( 'div' );
	placeholder.style.height = `${ ( bottom - top ) / scale }px`;
	// Where the content gives the block its width, as in a float.
	placeholder.style.width = `${ width / scale }px`;
	placeholder.style.maxWidth = '100%';
	placeholder.style.marginInline = 'auto';
	return placeholder;
};

/**
 * Lets the browser take larger files, until the comparison is back.
 *
 * @param frame The frame.
 * @param ratio Width by height of the frame.
 * @return Function that puts the old values back.
 */
const askForLargeFiles = ( frame: HTMLElement, ratio: number ) => {
	const view = frame.ownerDocument.defaultView ?? window;
	const images = [
		...frame.querySelectorAll< HTMLImageElement >( 'img[srcset]' ),
	].map( ( image ) => {
		const sizes = image.getAttribute( 'sizes' );
		// An image that fills a narrower frame is wider than it.
		const isCut = view.getComputedStyle( image ).objectFit === 'cover';
		const wider =
			isCut && ratio && image.naturalHeight
				? image.naturalWidth / image.naturalHeight / ratio
				: 1;
		image.setAttribute(
			'sizes',
			`${ Math.max( 100, Math.round( 100 * wider ) ) }vw`
		);
		return { image, sizes };
	} );
	return () =>
		images.forEach( ( { image, sizes } ) => {
			if ( sizes === null ) {
				image.removeAttribute( 'sizes' );
			} else {
				image.setAttribute( 'sizes', sizes );
			}
		} );
};

/**
 * Keeps the dividers where they are. Without a visitor a position comes from the
 * page: the scroll moves it, and another width can have another start.
 *
 * @param frame The frame.
 * @return Function that gives each back, unless the visitor has moved it.
 */
const holdPosition = ( frame: HTMLElement ) => {
	// Three images have two dividers. For the other types the second value is
	// one that nothing reads.
	const releases = [ POSITION, SECOND_POSITION ]
		.filter( ( name ) => ! frame.style.getPropertyValue( name ) )
		.map( ( name ) => {
			drawAt( frame, positionOf( frame, name ), name );
			const held = frame.style.getPropertyValue( name );
			return () => {
				if ( frame.style.getPropertyValue( name ) === held ) {
					frame.style.removeProperty( name );
				}
			};
		} );
	return () => releases.forEach( ( release ) => release() );
};

/**
 * Brings the page back to where it was: with a zoom, the fingers and the wheel
 * can scroll it too. The comparison counts and not the scroll, which can have
 * changed for a good reason, such as an image that arrived above.
 *
 * @param frame The frame, or what holds its place.
 * @return Function that scrolls the page, for when the frame is back in it.
 */
const holdPlace = ( frame: HTMLElement ) => {
	const view = frame.ownerDocument.defaultView ?? window;
	const { scrollX } = view;
	const { top } = frame.getBoundingClientRect();
	return () => {
		// One that was taken off the page has no place.
		if ( ! frame.getClientRects().length ) {
			return;
		}
		const x = scrollX - view.scrollX;
		const y = frame.getBoundingClientRect().top - top;
		if ( Math.abs( x ) >= 1 || Math.abs( y ) >= 1 ) {
			// Also on a page that scrolls smoothly.
			view.scrollBy( { left: x, top: y, behavior: 'instant' } );
		}
	};
};

/**
 * How far a key scrolls a frame that is higher than the window.
 *
 * @param event          The key.
 * @param event.key
 * @param event.shiftKey
 * @param frame          The frame.
 * @return Distance in px, 0 for a key to the side.
 */
const scrollOf = ( { key, shiftKey }: KeyboardEvent, frame: HTMLElement ) => {
	const page = frame.clientHeight * 0.85;
	const distances: Record< string, number > = {
		' ': shiftKey ? -page : page,
		PageUp: -page,
		PageDown: page,
		Home: -frame.scrollHeight,
		End: frame.scrollHeight,
		ArrowUp: -40,
		ArrowDown: 40,
	};
	return distances[ key ] ?? 0;
};

/**
 * Keeps the page behind the dialog still. Nothing is written on the page: without
 * its scroll bar it would shift, and a slider takes a changed attribute of an
 * element around it for an update, and can go to another slide. The stylesheet
 * does the same for a finger. A zoomed picture can be moved: the browser does it
 * with the same wheel and the same finger.
 *
 * @param dialog The dialog.
 * @param frame  The frame, which can scroll itself when it is too high.
 * @return Function that lets the page scroll again.
 */
const holdPage = ( dialog: HTMLElement, frame: HTMLElement ) => {
	const view = dialog.ownerDocument.defaultView ?? window;
	const zoom = view.visualViewport;
	const onZoom = () =>
		dialog.classList.toggle( ZOOMED, ( zoom?.scale ?? 1 ) > 1.01 );
	const onWheel = ( event: WheelEvent ) => {
		const { classList } = dialog;
		const isUsed =
			classList.contains( ZOOMED ) ||
			( classList.contains( TALL ) &&
				frame.contains( event.target as Node ) );
		// With Ctrl it is a zoom, as is a pinch on a touchpad.
		if ( ! event.ctrlKey && ! isUsed ) {
			event.preventDefault();
		}
	};
	const onKey = ( event: KeyboardEvent ) => {
		const target = event.target as HTMLElement;
		const isInside = dialog.contains( target );
		// The range input has a use for these keys, and a button for the space.
		const isUsed =
			isInside && target.matches( event.key === ' ' ? 'button' : RANGE );
		// With Alt or Command an arrow goes back to the page before.
		const isShortcut = event.altKey || event.metaKey;
		if ( SCROLL_KEYS.includes( event.key ) && ! isUsed && ! isShortcut ) {
			event.preventDefault();
			// From the Close button too, which stands beside the frame.
			if ( dialog.classList.contains( TALL ) ) {
				frame.scrollTop += scrollOf( event, frame );
			}
			// After a press on the picture the focus is on the page, and a slider
			// there would move.
			if ( ! isInside ) {
				event.stopPropagation();
			}
		}
	};
	// Not on the dialog: Chromium asks it for nothing over the backdrop.
	const early = { capture: true, passive: false };
	view.addEventListener( 'wheel', onWheel, early );
	view.addEventListener( 'keydown', onKey, true );
	zoom?.addEventListener( 'resize', onZoom );
	onZoom();
	return () => {
		zoom?.removeEventListener( 'resize', onZoom );
		dialog.classList.remove( ZOOMED );
		view.removeEventListener( 'wheel', onWheel, early );
		view.removeEventListener( 'keydown', onKey, true );
	};
};

/**
 * Starts the button of one comparison.
 *
 * @param wrapper Wrapper of the block, or one case of several.
 * @param button  The button in the frame.
 * @return Function that closes the large view and removes the listeners.
 */
const initExpand = ( wrapper: HTMLElement, button: HTMLElement ) => {
	const frame = button.closest< HTMLElement >( FRAME );
	const dialog = button
		.closest( FIGURE )
		?.querySelector< HTMLDialogElement >( DIALOG );
	const close = dialog?.querySelector< HTMLElement >( CLOSE );
	// An old browser has no dialog: the button stays hidden.
	if ( ! frame || ! dialog?.showModal || ! close ) {
		return () => {};
	}

	const view = frame.ownerDocument.defaultView ?? window;
	/** Brings everything back. Only while the dialog is open. */
	let putBack: ( () => void ) | null = null;

	// Another device can have another ratio, and an image can arrive late.
	let ratio = 0;
	const picture = frame.querySelector< HTMLElement >( SIDE_IMAGE ) ?? frame;
	const tellRatio = () => {
		const now = ratioOf( picture );
		if ( now && Math.abs( now / ratio - 1 ) > SAME ) {
			ratio = now;
			dialog.style.setProperty( RATIO, String( +now.toFixed( 4 ) ) );
		}
		dialog.classList.toggle(
			TALL,
			frame.scrollHeight > frame.clientHeight &&
				view.getComputedStyle( frame ).overflowY === 'auto'
		);
	};

	const open = ( { detail }: MouseEvent ) => {
		if ( putBack ) {
			return;
		}
		const parts = partsOf( frame, dialog );
		const placeholder = placeholderFor( frame, parts );
		ratio = 0;
		tellRatio();

		const releases = [
			holdPosition( frame ),
			holdAutoplay( frame ),
			holdPage( dialog, frame ),
			holdPlace( frame ),
		];
		const sizes = new view.ResizeObserver( tellRatio );
		sizes.observe( frame );
		putBack = () => {
			putBack = null;
			dialog.classList.remove( TALL );
			sizes.disconnect();
			placeholder.replaceWith( ...parts );
			releases.forEach( ( release ) => release() );
		};

		parts[ 0 ].before( placeholder );
		const putPageBack = holdPlace( placeholder );
		dialog.prepend( ...parts );
		dialog.showModal();
		// In a query container, Safari first lays the placeholder out without a
		// height, which scrolls a page near its end.
		putPageBack();
		// Under a content, or wide on the page, the frame has another ratio than
		// in here.
		tellRatio();
		releases.push( askForLargeFiles( frame, ratio ) );

		const input = dialog.querySelector< HTMLElement >( RANGE );
		( input ?? close ).focus( { preventScroll: true } );
		// A key has no `detail`.
		if ( input && detail ) {
			wrapper.classList.add( POINTER_FOCUS );
		}
	};

	const shut = () => {
		if ( ! putBack ) {
			return;
		}
		dialog.close();
		putBack();
		focusInPlace( button );
	};

	// Closed by something else. The event comes late: the dialog can be open
	// again by then.
	const onClosed = () => {
		if ( ! dialog.open ) {
			shut();
		}
	};

	// Before the browser closes it, so that the page is never seen without its
	// comparison.
	const onCancel = ( event: Event ) => {
		if ( event.target === dialog ) {
			event.preventDefault();
			shut();
		}
	};

	/**
	 * The dialog is as large as the comparison: the rest is the backdrop.
	 *
	 * @param event         A press or a click.
	 * @param event.clientX
	 * @param event.clientY
	 * @return Whether it is beside the comparison.
	 */
	const isOutside = ( { clientX, clientY }: MouseEvent ) => {
		const { left, right, top, bottom } = dialog.getBoundingClientRect();
		return (
			clientX < left ||
			clientX > right ||
			clientY < top ||
			clientY > bottom
		);
	};
	// The click that ends a drag of the divider can be outside too.
	let isPressOutside = false;
	const onDown = ( event: PointerEvent ) => {
		isPressOutside = isOutside( event );
	};
	const onClick = ( event: MouseEvent ) => {
		if ( event.target === dialog && isPressOutside && isOutside( event ) ) {
			shut();
		}
	};

	// The slide around it is the parent of the dialog too. Its slider would move
	// with a key or the wheel.
	const keep = ( event: Event ) => event.stopPropagation();

	const listeners: [ HTMLElement, string, ( event: any ) => void ][] = [
		[ button, 'click', open ],
		[ close, 'click', shut ],
		[ dialog, 'cancel', onCancel ],
		[ dialog, 'close', onClosed ],
		[ dialog, 'pointerdown', onDown ],
		[ dialog, 'click', onClick ],
		[ dialog, 'keydown', keep ],
	];
	listeners.forEach( ( [ target, type, listener ] ) =>
		target.addEventListener( type, listener )
	);
	dialog.addEventListener( 'wheel', keep, { passive: true } );
	// On paper it would cover the page.
	view.addEventListener( 'beforeprint', shut );
	button.hidden = false;

	return () => {
		listeners.forEach( ( [ target, type, listener ] ) =>
			target.removeEventListener( type, listener )
		);
		dialog.removeEventListener( 'wheel', keep );
		view.removeEventListener( 'beforeprint', shut );
		button.hidden = true;
		if ( putBack ) {
			dialog.close();
			putBack();
		}
	};
};

/**
 * Starts the large view of every comparison that has a button for it.
 *
 * @param wrapper Wrapper of the block, or one case of several.
 * @return Function that stops it.
 */
export const startExpand = ( wrapper: HTMLElement ): ( () => void ) => {
	const stops = [ ...wrapper.querySelectorAll< HTMLElement >( EXPAND ) ].map(
		( button ) => initExpand( wrapper, button )
	);
	return () => stops.forEach( ( stop ) => stop() );
};
