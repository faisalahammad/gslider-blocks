/**
 * Before/After Block - The sweep: the divider travels between two positions by
 * itself, until something holds it. It goes on when the last hold has ended.
 */

/* eslint-disable import/no-unresolved */
import {
	onReducedMotionChange,
	prefersReducedMotion,
} from '@Utils/animation-utils';
import { hasKeyboardFocus } from '@Carousel/focusHold';
import { settingsOf } from './cases';
import { drawAt, positionOf, tellInput } from './comparison';
import isShown from './isShown';
import { POSITION } from './position';

/** Seconds from one end to the other. The settings can write another time. */
const TIME = '--gslider-ba-sweep-time';
const DEFAULT_TIME = 4;

/** Time in ms after a visitor moved the divider, until it travels again. */
const REST = 4000;

/** Time in ms in which the divider gets up to its speed. */
const WARM_UP = 600;

/** Time in ms of the way to the path, and back to the start position. */
const GLIDE = 700;

/** Time in ms after which all is still when there is no pause button. */
const LIMIT = 5000;

/** The longest step in ms, for a browser that skipped some frames. */
const LONGEST_STEP = 100;

/** Time in ms between two looks whether a style hides the frame. */
const LOOK = 400;

/** This part of the frame has to be in view. */
const IN_VIEW = 0.01;

const SWEEPING = 'is-sweeping';
const PAUSED = 'is-paused';
const DRAGGING = 'is-dragging';

/** The end of a press, however it comes. */
const RELEASES = [ 'pointerup', 'pointercancel', 'lostpointercapture' ];

interface Glide {
	start: number;
	end: number;
	passed: number;
}

/**
 * Starts the sweep of one comparison.
 *
 * @param wrapper Wrapper of the block, or one case of several.
 * @return `onUse()` for each time a visitor moves the divider, and `stop()` that
 *         ends the sweep and removes the listeners.
 */
const initAutoSweep = ( wrapper: HTMLElement ) => {
	const frame = wrapper.querySelector< HTMLElement >(
		'.gslider-before-after-frame'
	);
	const input = wrapper.querySelector< HTMLInputElement >(
		'.gslider-before-after-range'
	);
	if ( ! frame || ! input ) {
		return { onUse: () => {}, stop: () => {} };
	}
	const button = frame.querySelector< HTMLButtonElement >(
		'.gslider-play-pause'
	);
	// The control can stand under the picture: a mouse there holds it too.
	const area = frame.contains( input ) ? frame : frame.parentElement ?? frame;
	const { sweepFrom, sweepTo } = settingsOf( wrapper ).dataset;
	const from = Number( sweepFrom );
	const to = Number( sweepTo );
	const middle = ( from + to ) / 2;
	const reach = ( to - from ) / 2;

	// What holds the divider.
	let isReduced = prefersReducedMotion();
	// A comparison can leave the page and come back.
	let isPaused = wrapper.classList.contains( PAUSED );
	let isInView = ! ( 'IntersectionObserver' in window );
	let isHovered = false;
	/** Whether the visitor pressed play and the mouse is still where it was. */
	let isHoverFree = false;
	let isResting = false;
	/** Whether the visitor pressed play and the focus is still where it was. */
	let isFocusFree = false;

	let request = 0;
	let timer = 0;
	let lookTimer = 0;
	/** Time of the last look. */
	let looked = 0;
	/** Time of the last frame, 0 for the first one after a hold. */
	let last = 0;
	/** Time in ms since the last hold. */
	let warm = 0;
	/** Time in ms of the whole movement so far. */
	let spent = 0;
	/** Place on the way there and back: 0 is the lower end, pi the higher. */
	let phase = 0;
	let isRising = true;
	let time = DEFAULT_TIME * 1000;
	let glide: Glide | null = null;
	let isGoingBack = false;

	const readTime = () => {
		const seconds = parseFloat(
			window.getComputedStyle( wrapper ).getPropertyValue( TIME )
		);
		time = ( seconds > 0 ? seconds : DEFAULT_TIME ) * 1000;
	};

	/**
	 * Goes on along the path from a position on it, in the same direction.
	 *
	 * @param position Number from 0 to 100.
	 */
	const joinPath = ( position: number ) => {
		const share = ( middle - position ) / reach;
		const up = Math.acos( Math.min( 1, Math.max( -1, share ) ) );
		phase = isRising ? up : 2 * Math.PI - up;
	};

	const step = ( now: number ) => {
		const passed = last ? Math.min( now - last, LONGEST_STEP ) : 0;
		last = now;
		if ( now - looked >= LOOK ) {
			looked = now;
			sync();
			if ( ! request ) {
				return;
			}
		}
		spent += passed;
		if ( ! button && ! isGoingBack && spent >= LIMIT - GLIDE ) {
			isGoingBack = true;
			glide = {
				start: positionOf( frame ),
				end: positionOf( wrapper ),
				passed: 0,
			};
		}

		if ( glide ) {
			glide.passed += passed;
			const { start, end } = glide;
			const part = Math.min( 1, glide.passed / GLIDE );
			// Slow at both ends.
			const eased = ( 1 - Math.cos( Math.PI * part ) ) / 2;
			drawAt( frame, start + ( end - start ) * eased );
			if ( part === 1 ) {
				if ( isGoingBack ) {
					frame.style.removeProperty( POSITION );
					stop();
					return;
				}
				glide = null;
				joinPath( end );
			}
		} else {
			warm += passed;
			phase +=
				( ( Math.PI * passed ) / time ) * Math.min( 1, warm / WARM_UP );
			isRising = Math.sin( phase ) >= 0;
			drawAt( frame, middle - reach * Math.cos( phase ) );
		}
		request = window.requestAnimationFrame( step );
	};

	const go = () => {
		const start = positionOf( frame );
		const end = isGoingBack
			? positionOf( wrapper )
			: Math.min( to, Math.max( from, start ) );
		glide =
			isGoingBack || Math.abs( end - start ) > 0.5
				? { start, end, passed: 0 }
				: null;
		joinPath( end );
		readTime();
		last = 0;
		warm = 0;
		wrapper.classList.add( SWEEPING );
		request = window.requestAnimationFrame( step );
	};

	/** The divider stays where it is, and the control says where. */
	const hold = () => {
		if ( request ) {
			window.cancelAnimationFrame( request );
			request = 0;
			wrapper.classList.remove( SWEEPING );
			tellInput( input, positionOf( frame ) );
		}
	};

	/** A press on the picture gives the input the focus too: that is no key. */
	const hasKeys = () => {
		const { activeElement } = document;
		return (
			! isFocusFree &&
			wrapper.contains( activeElement ) &&
			hasKeyboardFocus( activeElement ) &&
			! (
				activeElement === input &&
				wrapper.classList.contains( 'is-pointer-focus' )
			)
		);
	};

	const sync = () => {
		window.clearTimeout( lookTimer );
		if (
			isReduced ||
			isPaused ||
			// The large view: the visitor looks at the details there. The focus
			// goes into it and out of it, which calls this.
			frame.closest( 'dialog' ) ||
			! isInView ||
			document.hidden ||
			( isHovered && ! isHoverFree ) ||
			isResting ||
			hasKeys()
		) {
			hold();
		} else if (
			// A finger can hold the control without moving it.
			wrapper.classList.contains( DRAGGING ) ||
			! isShown( frame )
		) {
			hold();
			// Nothing tells when that ends.
			lookTimer = window.setTimeout( sync, LOOK );
		} else if ( ! request ) {
			go();
		}
	};

	const rest = () => {
		isResting = true;
		window.clearTimeout( timer );
		timer = window.setTimeout( () => {
			// A finger can hold the handle without moving it.
			if ( wrapper.classList.contains( DRAGGING ) ) {
				rest();
				return;
			}
			isResting = false;
			sync();
		}, REST );
	};

	const onUse = () => {
		if ( button ) {
			isHoverFree = false;
			rest();
			hold();
		} else {
			stop();
		}
	};

	/** The rest counts from the end of a press, not from its last movement. */
	const onRelease = () => {
		if ( isResting ) {
			rest();
		}
	};

	const onEnter = ( event: PointerEvent ) => {
		if ( event.pointerType === 'mouse' ) {
			isHovered = true;
			sync();
		}
	};
	const onLeave = ( event: PointerEvent ) => {
		if ( event.pointerType === 'mouse' ) {
			isHovered = false;
			isHoverFree = false;
			sync();
		}
	};

	/**
	 * From the button to the picture: that holds it as ever.
	 * @param event
	 */
	const onLeaveButton = ( event: PointerEvent ) => {
		if ( event.pointerType === 'mouse' ) {
			isHoverFree = false;
			sync();
		}
	};

	/**
	 * After a press the focus stays in the control, and the divider travels on.
	 * The control has to know where it is before it hears the key.
	 */
	const onKey = () => {
		if ( input.ownerDocument.activeElement === input ) {
			hold();
		}
	};

	const onFocus = () => {
		isFocusFree = false;
		// The large view moves the picture away from under the mouse, and back.
		// No event tells that the mouse has left it then.
		isHovered = isHovered && area.matches( ':hover' );
		sync();
	};

	const render = () => {
		wrapper.classList.toggle( PAUSED, isPaused );
		button?.setAttribute(
			'aria-label',
			( isPaused
				? button.dataset.labelPlay
				: button.dataset.labelPause ) ?? ''
		);
	};

	const onPress = () => {
		isPaused = ! isPaused;
		if ( ! isPaused ) {
			// The mouse is over the button now, or the focus is on it. The
			// visitor wants to see the divider move all the same.
			isHoverFree = true;
			isFocusFree = true;
			isResting = false;
			window.clearTimeout( timer );
		}
		render();
		sync();
	};

	const observer =
		'IntersectionObserver' in window
			? new window.IntersectionObserver(
					( entries ) => {
						const { isIntersecting, intersectionRatio } =
							entries[ entries.length - 1 ];
						// A slide beside the visible one touches the slider: it
						// counts as in view with a part of 0.
						isInView =
							isIntersecting && intersectionRatio >= IN_VIEW;
						sync();
					},
					{ threshold: [ 0, IN_VIEW ] }
			  )
			: null;

	const ignoreMotionChange = onReducedMotionChange( ( reduceMotion ) => {
		isReduced = reduceMotion;
		if ( button ) {
			button.hidden = isReduced;
		}
		sync();
	} );

	const stop = () => {
		hold();
		window.clearTimeout( timer );
		window.clearTimeout( lookTimer );
		observer?.disconnect();
		ignoreMotionChange();
		area.removeEventListener( 'pointerenter', onEnter );
		area.removeEventListener( 'pointerleave', onLeave );
		wrapper.removeEventListener( 'pointerdown', sync );
		RELEASES.forEach( ( type ) =>
			wrapper.removeEventListener( type, onRelease )
		);
		wrapper.removeEventListener( 'keydown', onKey, true );
		wrapper.removeEventListener( 'keydown', sync );
		wrapper.removeEventListener( 'focusin', onFocus );
		wrapper.removeEventListener( 'focusout', sync );
		document.removeEventListener( 'visibilitychange', sync );
		window.removeEventListener( 'resize', readTime );
		button?.removeEventListener( 'click', onPress );
		button?.removeEventListener( 'pointerleave', onLeaveButton );
	};

	area.addEventListener( 'pointerenter', onEnter );
	area.addEventListener( 'pointerleave', onLeave );
	wrapper.addEventListener( 'pointerdown', sync );
	RELEASES.forEach( ( type ) => wrapper.addEventListener( type, onRelease ) );
	wrapper.addEventListener( 'keydown', onKey, true );
	// The comparison hears a key first, and forgets the press before it.
	wrapper.addEventListener( 'keydown', sync );
	wrapper.addEventListener( 'focusin', onFocus );
	wrapper.addEventListener( 'focusout', sync );
	document.addEventListener( 'visibilitychange', sync );
	// Another width can have another time.
	window.addEventListener( 'resize', readTime, { passive: true } );
	button?.addEventListener( 'click', onPress );
	button?.addEventListener( 'pointerleave', onLeaveButton );

	if ( button ) {
		button.hidden = isReduced;
	}
	render();
	observer?.observe( frame );
	sync();

	return { onUse, stop };
};

export default initAutoSweep;
