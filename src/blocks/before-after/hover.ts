/**
 * Before/After Block - The divider follows the mouse, without a press.
 * A finger and a pen never do this: they drag and tap, as without it.
 */

import { settingsOf } from './cases';

/** Time in ms the mouse has to be gone before the divider goes back. */
const RETURN_WAIT = 500;

/** Time in ms of the way back. The stylesheet has the same. */
const RETURN_TIME = 700;

/** Time in ms after the mouse came in, while the divider follows slower. */
const ENTRY = 250;

/** Time constants of the way to the mouse, in ms: at first, and after that. */
const ENTRY_PACE = 140;
const PACE = 70;

/** This near to the mouse, in percent, the divider is there. */
const NEAR = 0.05;

const HOVER = 'is-move-hover';
const HOVER_RETURN = 'is-hover-return';
const FOLLOWING = 'is-following';
const RETURNING = 'is-returning';

interface Parts {
	wrapper: HTMLElement;
	input: HTMLInputElement;
	/** The window that shows the comparison. */
	view: Window;
	currentValue: () => number;
	/** The position that belongs to the place of the mouse. */
	valueAt: ( event: PointerEvent ) => number;
	moveTo: ( value: number ) => void;
	/** Gives the divider back to the start position of the device. */
	goToStart: () => void;
	/** Not a link, a button or a text that stands in the frame. */
	isPicture: ( target: Element ) => boolean;
}

/**
 * Lets the divider of one comparison follow the mouse, while the wrapper of
 * its block has the class for it.
 *
 * @param parts              Parts of the comparison and what it can do.
 * @param parts.wrapper      Wrapper of the block, or one case of several.
 * @param parts.input        The range input.
 * @param parts.view         The window that shows the comparison.
 * @param parts.currentValue Tells the position that is seen now.
 * @param parts.valueAt      Tells the position for a place of the mouse.
 * @param parts.moveTo       Moves the divider.
 * @param parts.goToStart    Gives the divider back to the start position.
 * @param parts.isPicture    Whether an element belongs to the comparison itself.
 * @return `follow()` for a mouse that moves without a press, `leave()` for one
 *         that leaves the frame, `pause()` for a press that may move the
 *         divider, `resume()` when it did not, and `stop()` when something
 *         else than a hover did.
 */
const followMouse = ( {
	wrapper,
	input,
	view,
	currentValue,
	valueAt,
	moveTo,
	goToStart,
	isPicture,
}: Parts ) => {
	const settings = settingsOf( wrapper );
	let request = 0;
	let timer = 0;
	let isFollowing = false;
	/** Whether the mouse was the last to move the divider. */
	let isByMouse = false;
	/** Whether the mouse has left and the divider has not gone back yet. */
	let isGone = false;
	let target = 0;
	let value = 0;
	let entered = 0;
	let last = 0;

	const hasReducedMotion = () =>
		view.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;

	/** The divider stays where it is seen now. */
	const rest = () => {
		view.cancelAnimationFrame( request );
		view.clearTimeout( timer );
		request = 0;
		timer = 0;
		if ( wrapper.classList.contains( RETURNING ) ) {
			moveTo( currentValue() );
		}
		// Nothing is written on a page that has no hover.
		if ( isFollowing || wrapper.classList.contains( RETURNING ) ) {
			wrapper.classList.remove( FOLLOWING, RETURNING );
		}
		isFollowing = false;
	};

	const step = ( now: number ) => {
		const pace = now - entered < ENTRY ? ENTRY_PACE : PACE;
		// A frame has the time of its start, which can be before the mouse event
		// that asked for it.
		const passed = Math.max( 0, now - last );
		value += ( target - value ) * ( 1 - Math.exp( -passed / pace ) );
		last = now;
		const isThere = Math.abs( target - value ) < NEAR;
		if ( isThere ) {
			value = target;
		}
		moveTo( value );
		request = isThere ? 0 : view.requestAnimationFrame( step );
	};

	const follow = ( event: PointerEvent ) => {
		if (
			event.pointerType !== 'mouse' ||
			event.buttons ||
			! settings.classList.contains( HOVER )
		) {
			return;
		}
		if ( ! isPicture( event.target as Element ) ) {
			rest();
			return;
		}

		target = valueAt( event );
		isByMouse = true;
		isGone = false;
		if ( ! isFollowing ) {
			rest();
			value = currentValue();
			entered = view.performance.now();
			isFollowing = true;
			wrapper.classList.add( FOLLOWING );
		}
		if ( hasReducedMotion() ) {
			value = target;
			moveTo( value );
		} else if ( ! request ) {
			last = view.performance.now();
			request = view.requestAnimationFrame( step );
		}
	};

	const goBack = () => {
		timer = 0;
		// The keys go on from where the divider is. A press gives the input the
		// focus too, that is no use of the keyboard.
		if (
			input.matches( ':focus-visible' ) &&
			! wrapper.classList.contains( 'is-pointer-focus' )
		) {
			return;
		}
		wrapper.classList.add( RETURNING );
		goToStart();
		timer = view.setTimeout( () => {
			timer = 0;
			isGone = false;
			wrapper.classList.remove( RETURNING );
		}, RETURN_TIME );
	};

	const waitToGoBack = () => {
		if (
			isGone &&
			! timer &&
			settings.classList.contains( HOVER ) &&
			settings.classList.contains( HOVER_RETURN )
		) {
			timer = view.setTimeout( goBack, RETURN_WAIT );
		}
	};

	const leave = ( event: PointerEvent, isPressed: boolean ) => {
		if ( event.pointerType !== 'mouse' ) {
			return;
		}
		isGone = isByMouse;
		// A finger holds the divider: the end of its press decides.
		if ( isPressed ) {
			return;
		}
		rest();
		waitToGoBack();
	};

	return {
		follow,
		leave,
		pause: rest,
		resume: waitToGoBack,
		stop: ( isMouse = false ) => {
			rest();
			isGone = false;
			isByMouse = isMouse;
		},
	};
};

export default followMouse;
