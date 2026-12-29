/**
 * Before/After Block - The hint: the divider makes one short movement when the
 * comparison comes into view, to show that it can be moved.
 */

/* eslint-disable import/no-unresolved */
import { prefersReducedMotion } from '@Utils/animation-utils';
import { drawAt, HANDLE, positionOf, tellInput } from './comparison';
import { POSITION } from './position';
import isShown from './isShown';

/** Time in ms in view before the divider moves. */
const WAIT = 400;

/** To one side, to the other and back: points to each side, and time in ms. */
const SWING = 10;
const SWING_TIME = 1200;

/** Into the picture and back, for a divider near an end. */
const DIP = 65;
const DIP_TIME = 1400;

/** Tells the observer to report each 2% of the frame. */
const THRESHOLDS = Array.from( { length: 51 }, ( _, step ) => step / 50 );

/** What a visitor does with the comparison, before the divider moves. */
const INPUTS = [ 'pointerdown', 'keydown', 'focusin' ];

/**
 * Whether half of the frame is in view, or half of the screen is full of it.
 *
 * @param entry                    What the observer tells.
 * @param entry.boundingClientRect
 * @param entry.intersectionRect
 * @param entry.rootBounds
 * @return True when the visitor sees enough of it.
 */
const isInView = ( {
	boundingClientRect: whole,
	intersectionRect: seen,
	rootBounds,
}: IntersectionObserverEntry ) => {
	const screen = rootBounds?.height ?? window.innerHeight;
	const most = whole.width * Math.min( whole.height, screen );
	return most > 0 && seen.width * seen.height >= most / 2;
};

/**
 * Where the divider is during the hint.
 *
 * @param start Where it starts and ends, in percent.
 * @return The time the movement takes, and its position for a part of that time.
 */
const movementFrom = ( start: number ) => {
	const isNearEnd = start < SWING || start > 100 - SWING;
	const distance = start < SWING ? DIP : -DIP;
	return {
		time: isNearEnd ? DIP_TIME : SWING_TIME,
		at: ( part: number ) => {
			// Slow at both ends.
			const eased = ( 1 - Math.cos( Math.PI * part ) ) / 2;
			return isNearEnd
				? start + distance * Math.sin( Math.PI * eased )
				: start + SWING * Math.sin( 2 * Math.PI * eased );
		},
	};
};

/**
 * Plays the hint of one comparison, once, when it comes into view. The first
 * thing a visitor does with the comparison ends it for good.
 *
 * @param wrapper Wrapper of the block, or one case of several.
 * @return Function that stops the hint, for whatever moves the divider. The
 *         divider stays where it is.
 */
const initHint = ( wrapper: HTMLElement ): ( () => void ) => {
	const frame = wrapper.querySelector< HTMLElement >(
		'.gslider-before-after-frame'
	);
	const input = wrapper.querySelector< HTMLInputElement >(
		'.gslider-before-after-range'
	);
	if ( ! frame || ! input || ! ( 'IntersectionObserver' in window ) ) {
		return () => {};
	}

	let timer = 0;
	let request = 0;

	/** Nothing of the hint goes on after this. */
	const end = () => {
		observer.disconnect();
		window.clearTimeout( timer );
		window.cancelAnimationFrame( request );
		INPUTS.forEach( ( type ) =>
			wrapper.removeEventListener( type, onInput, true )
		);
		wrapper.classList.remove( 'is-hinting' );
	};

	const stop = () => {
		if ( wrapper.classList.contains( 'is-hinting' ) ) {
			// The divider rests here now. The keys go on from the input.
			tellInput( input, positionOf( frame ) );
		}
		end();
	};

	/** It plays once, also when the comparison leaves the page and comes back. */
	const markUsed = () => wrapper.classList.remove( 'has-hint' );

	const play = () => {
		markUsed();
		if ( frame.style.getPropertyValue( POSITION ) ) {
			end();
			return;
		}
		observer.disconnect();
		const { time, at } = movementFrom( positionOf( frame ) );
		let started = 0;
		const step = ( now: number ) => {
			started ||= now;
			const part = ( now - started ) / time;
			// Asked before the first movement too.
			if ( part >= 1 || prefersReducedMotion() ) {
				frame.style.removeProperty( POSITION );
				end();
				return;
			}
			drawAt( frame, at( part ) );
			request = window.requestAnimationFrame( step );
		};
		wrapper.classList.add( 'is-hinting' );
		request = window.requestAnimationFrame( step );
	};

	// Before the comparison itself hears of it, so that it finds the divider at
	// rest.
	const onInput = ( event: Event ) => {
		// A finger on the picture mostly scrolls the page. When it taps or drags,
		// the comparison stops the hint.
		if (
			event.type !== 'pointerdown' ||
			( event as PointerEvent ).pointerType === 'mouse' ||
			( event.target as Element ).closest( HANDLE )
		) {
			markUsed();
			stop();
		}
	};

	/**
	 * Plays when the frame can be seen at the beginning and at the end of a
	 * while. As long as a style hides it, this looks again and again: nothing
	 * tells when that ends.
	 *
	 * @param wasShown Whether it could be seen at the beginning.
	 */
	const wait = ( wasShown: boolean ) => {
		timer = window.setTimeout( () => {
			const isStillShown = isShown( frame );
			if ( wasShown && isStillShown ) {
				play();
			} else {
				wait( isStillShown );
			}
		}, WAIT );
	};

	const observer = new window.IntersectionObserver(
		( entries ) => {
			if ( ! isInView( entries[ entries.length - 1 ] ) ) {
				// The visitor only scrolled past. The hint waits for the next time.
				window.clearTimeout( timer );
				timer = 0;
			} else if ( ! timer ) {
				wait( isShown( frame ) );
			}
		},
		{ threshold: THRESHOLDS }
	);

	INPUTS.forEach( ( type ) =>
		wrapper.addEventListener( type, onInput, {
			capture: true,
			passive: true,
		} )
	);
	observer.observe( frame );

	return stop;
};

export default initHint;
