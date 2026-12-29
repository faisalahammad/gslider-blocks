/**
 * The type Fade: the before image blends into the after image. The share of the
 * before image is the same value as in a wipe, so the pointer and the keys are
 * those of a wipe. The stylesheet turns the frame and the track around: the
 * before image is alone at the start, where a wipe has the value 0.
 */

import { settingsOf } from '../cases';
import { initComparison } from '../comparison';
import followScroll from '../followScroll';
import isGliding from '../gliding';
import { POSITION, START_POSITION } from '../position';
import { holdAutoplay } from '../slider';

const FRAME = '.gslider-before-after-frame';
const RANGE = '.gslider-before-after-range';
const READOUT = '.gslider-before-after-readout';
const END = '.gslider-before-after-end';
const DRAGGING = 'is-dragging';
const HINTING = 'is-hinting';
const SWEEPING = 'is-sweeping';
const SCROLLING = 'has-scroll-move';

/** A press on the track, and what was there before it. */
interface TrackPress {
	pointerId: number;
	value: string;
	/** The position on the frame, or an empty string. */
	written: string;
	/** Lets the slider around it go on. */
	release: () => void;
}

/** This near to an end, in percent, a drag goes there. */
const SNAP = 4;

/**
 * Starts one comparison: the picture, the track and the two words.
 *
 * @param wrapper    Wrapper of the block, or one case of several.
 * @param beforeMove Called each time before the visitor moves it.
 * @return Function that stops it.
 */
export const initFade = (
	wrapper: HTMLElement,
	beforeMove?: () => void
): ( () => void ) => {
	const stopComparison = initComparison( wrapper, beforeMove );
	const frame = wrapper.querySelector< HTMLElement >( FRAME );
	const input = wrapper.querySelector< HTMLInputElement >( RANGE );
	if ( ! frame || ! input ) {
		return stopComparison;
	}

	const view = wrapper.ownerDocument.defaultView ?? window;

	/**
	 * As if the visitor had moved the thumb there.
	 *
	 * @param value Share of the before image, in percent.
	 */
	const goTo = ( value: number ) => {
		input.value = String( value );
		input.dispatchEvent(
			new view.Event( 'input', { bubbles: true, composed: true } )
		);
	};

	const snap = () => {
		const value = Number( input.value );
		if ( value <= SNAP ) {
			goTo( 0 );
		} else if ( value >= 100 - SNAP ) {
			goTo( 100 );
		}
	};

	// A drag on the picture. Its class goes with the release, which this hears
	// before the frame does, and after it.
	let wasDragging = false;
	const beforeUp = ( { target }: Event ) => {
		wasDragging =
			target !== input && wrapper.classList.contains( DRAGGING );
	};
	const afterUp = () => {
		if ( wasDragging && ! wrapper.classList.contains( DRAGGING ) ) {
			snap();
		}
		wasDragging = false;
	};

	// A drag on the track, which the browser does. The picture stays with the
	// thumb then, without a glide. The value is final with `change`: a browser
	// can set it once more after the release.
	let isPressed = false;
	let press: TrackPress | null = null;
	const letGo = () => {
		if ( press ) {
			press.release();
			press = null;
			wrapper.classList.remove( DRAGGING );
		}
	};
	const onTrackDown = ( { pointerId }: PointerEvent ) => {
		if ( press ) {
			return;
		}
		isPressed = true;
		press = {
			pointerId,
			value: input.value,
			// The hint gives the picture back to the start.
			written: wrapper.classList.contains( HINTING )
				? ''
				: frame.style.getPropertyValue( POSITION ),
			release: holdAutoplay( frame ),
		};
		wrapper.classList.add( DRAGGING );
	};
	// The release can get lost, for example to a context menu.
	const onTrackMove = ( { buttons }: PointerEvent ) => {
		if ( ! buttons ) {
			letGo();
		}
	};
	const onTrackUp = ( { pointerId }: PointerEvent ) => {
		if ( pointerId === press?.pointerId ) {
			letGo();
		}
	};
	// The browser took the finger for a page scroll, after its press had moved
	// the thumb. All is as before, as on the picture.
	const onTrackCancel = ( { pointerId }: PointerEvent ) => {
		if ( pointerId !== press?.pointerId ) {
			return;
		}
		const { value, written } = press;
		isPressed = false;
		if ( input.value !== value ) {
			goTo( Number( value ) );
			// An empty one takes the position away.
			frame.style.setProperty( POSITION, written );
		}
		letGo();
	};
	const onChange = () => {
		if ( isPressed ) {
			isPressed = false;
			snap();
		}
	};
	const onKey = () => {
		isPressed = false;
	};

	const onClick = ( { target }: Event ) => {
		const word = ( target as Element ).closest( END );
		if ( word ) {
			goTo( word.classList.contains( 'is-before' ) ? 100 : 0 );
		}
	};

	const listeners: [
		EventTarget,
		string,
		( event: PointerEvent ) => void,
		boolean,
	][] = [
		[ wrapper, 'pointerup', beforeUp, true ],
		[ wrapper, 'pointerup', afterUp, false ],
		[ wrapper, 'click', onClick, false ],
		[ input, 'pointerdown', onTrackDown, false ],
		[ input, 'pointermove', onTrackMove, false ],
		[ view, 'pointerup', onTrackUp, true ],
		[ view, 'pointercancel', onTrackCancel, true ],
		[ input, 'change', onChange, false ],
		[ input, 'keydown', onKey, false ],
	];
	listeners.forEach( ( [ target, type, listener, isCapture ] ) =>
		target.addEventListener( type, listener as EventListener, isCapture )
	);

	return () => {
		listeners.forEach( ( [ target, type, listener, isCapture ] ) =>
			target.removeEventListener(
				type,
				listener as EventListener,
				isCapture
			)
		);
		letGo();
		stopComparison();
	};
};

/**
 * Keeps the text on the picture and the track in step.
 *
 * @param wrapper Wrapper of the block, or one case of several.
 * @return Function that stops it.
 */
export const followFade = ( wrapper: HTMLElement ): ( () => void ) => {
	const frame = wrapper.querySelector< HTMLElement >( FRAME );
	const input = wrapper.querySelector< HTMLInputElement >( RANGE );
	if ( ! frame || ! input ) {
		return () => {};
	}

	const settings = settingsOf( wrapper );
	const view = frame.ownerDocument.defaultView ?? window;
	let nextFrame = 0;

	const shareOf = ( element: HTMLElement ) => {
		const value = parseFloat(
			view.getComputedStyle( element ).getPropertyValue( POSITION )
		);
		return Math.round( Number.isNaN( value ) ? START_POSITION : value );
	};

	const valueText = ( share: number ) =>
		( input.dataset.valueText ?? '{value}%' )
			.split( '{value}' )
			.join( String( share ) );

	/** What is drawn: one image alone, or how much of the before image. */
	const drawnText = () => {
		const share = shareOf( frame );
		const side = { 0: 'after', 100: 'before' }[ share ];
		return side
			? wrapper.querySelector( `${ END }.is-${ side }` )?.textContent ??
					''
			: valueText( share );
	};

	const draw = () => {
		view.cancelAnimationFrame( nextFrame );
		// The thumb is there at once, so the track is filled up to it at once.
		// The hint moves the picture only, and the thumb stays.
		const isHinting = wrapper.classList.contains( HINTING );
		const written = isHinting
			? ''
			: frame.style.getPropertyValue( POSITION );
		if ( written !== input.style.getPropertyValue( POSITION ) ) {
			input.style.setProperty( POSITION, written );
		}
		// The sweep and the page scroll take the thumb along. What the control
		// says stays as it is, so that no screen reader tells each step.
		const isScrolled =
			! written && settings.classList.contains( SCROLLING );
		if ( isScrolled || wrapper.classList.contains( SWEEPING ) ) {
			input.value = String( shareOf( frame ) );
		}
		// In the canvas only a selected block has a control that runs, and the
		// thumb of the others stands at the start of this device too.
		if ( ! written && ! isScrolled ) {
			const start = shareOf( wrapper );
			if ( input.value !== String( start ) ) {
				input.value = String( start );
				input.setAttribute( 'aria-valuetext', valueText( start ) );
			}
		}
		const readout = frame.querySelector( READOUT );
		if ( ! readout ) {
			return;
		}
		const text = drawnText();
		if ( readout.textContent !== text ) {
			readout.textContent = text;
		}
		if ( isGliding( frame ) ) {
			nextFrame = view.requestAnimationFrame( draw );
		}
	};

	// The frame gets a new position, or the editor other labels.
	const changes = new MutationObserver( draw );
	changes.observe( wrapper, {
		subtree: true,
		childList: true,
		characterData: true,
		attributes: true,
		attributeFilter: [ 'class', 'style', 'data-value-text' ],
	} );
	// The editor writes another start on the wrapper of all cases.
	if ( settings !== wrapper ) {
		changes.observe( settings, { attributeFilter: [ 'class', 'style' ] } );
	}
	// Another device can have another start.
	view.addEventListener( 'resize', draw );
	const ignoreScroll = followScroll( wrapper, frame, draw );
	draw();

	return () => {
		changes.disconnect();
		ignoreScroll();
		view.removeEventListener( 'resize', draw );
		view.cancelAnimationFrame( nextFrame );
	};
};
