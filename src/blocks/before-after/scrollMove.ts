/**
 * Before/After Block - The page scroll moves the divider. The stylesheet does
 * it where the browser can. This tells the range input, gives the divider back
 * to the scroll, and moves it where the stylesheet cannot.
 */

/* eslint-disable import/no-unresolved */
import {
	onReducedMotionChange,
	prefersReducedMotion,
} from '@Utils/animation-utils';
import { drawAt, positionOf, tellInput } from './comparison';
import { POSITION } from './position';

/**
 * Time in ms without a scroll event: the page rests. Chrome does not send
 * `scrollend` after each jump of a script.
 */
const REST = 150;

const DRAGGING = 'is-dragging';

/**
 * The position for a place on the screen, as `animation-range: contain` has it.
 *
 * @param top    Upper edge of the figure, in px from the top of the screen.
 * @param height Height of the figure.
 * @param screen Height of the screen.
 * @return Number from 100, all in view at the bottom, to 0, about to leave at the
 *         top. A figure taller than the screen goes from its top to its bottom.
 */
export const scrollPosition = (
	top: number,
	height: number,
	screen: number
) => {
	const room = screen - height;
	if ( room === 0 ) {
		return top > 0 ? 100 : 0;
	}
	const share = room > 0 ? top / room : 1 - top / room;
	return 100 * Math.min( 1, Math.max( 0, share ) );
};

/**
 * Whether the stylesheet moves the divider. It follows the nearest element that
 * can scroll, and an element that only cuts off what is too much counts as one:
 * a slider, or a section of a theme. There the divider would stand still. The
 * same goes for one that scrolls by a few pixels, as `overflow-x: hidden` alone
 * can make it.
 *
 * @param figure The figure.
 * @return False when the script has to do it.
 */
const isMovedByStyle = ( figure: HTMLElement ) => {
	if ( ! window.CSS?.supports?.( 'animation-timeline: view()' ) ) {
		return false;
	}
	const { body, documentElement: root } = document;
	const overflowOf = ( element: Element ) =>
		window.getComputedStyle( element ).overflowY;
	const isScroller = ( element: Element ): boolean =>
		/auto|scroll|hidden/.test( overflowOf( element ) ) &&
		// The one of the body belongs to the window, unless the root has its own.
		( element !== body || isScroller( root ) );
	for (
		let element = figure.parentElement;
		element && element !== root;
		element = element.parentElement
	) {
		if ( isScroller( element ) ) {
			return (
				overflowOf( element ) !== 'hidden' &&
				element.scrollHeight - element.clientHeight >=
					figure.getBoundingClientRect().height
			);
		}
	}
	return true;
};

/**
 * Starts the scroll movement of one comparison.
 *
 * @param wrapper Wrapper of the block, or one case of several.
 * @return `onUse()` for each time a visitor moves the divider, and `stop()` that
 *         removes the listeners.
 */
const initScrollMove = ( wrapper: HTMLElement ) => {
	const figure = wrapper.querySelector< HTMLElement >(
		'.gslider-before-after'
	);
	const frame = wrapper.querySelector< HTMLElement >(
		'.gslider-before-after-frame'
	);
	const input = wrapper.querySelector< HTMLInputElement >(
		'.gslider-before-after-range'
	);
	if (
		! figure ||
		! frame ||
		! input ||
		! ( 'IntersectionObserver' in window )
	) {
		return { onUse: () => {}, stop: () => {} };
	}

	let isReduced = prefersReducedMotion();
	let isInView = false;
	let isByStyle = true;
	let request = 0;
	let timer = 0;
	let releaseTimer = 0;
	let isDragging = false;
	/** A press keeps the divider in place, and has not moved it yet. */
	let isHeld = false;

	/** The visitor moved the divider: it is theirs until it leaves the screen. */
	const isTaken = () => !! frame.style.getPropertyValue( POSITION );

	const tell = () => {
		if ( ! isTaken() ) {
			tellInput( input, positionOf( figure ) );
		}
	};

	const draw = () => {
		request = 0;
		if ( isReduced ) {
			return;
		}
		const { top, height } = figure.getBoundingClientRect();
		drawAt(
			figure,
			scrollPosition( top, height, document.documentElement.clientHeight )
		);
	};

	const onScroll = () => {
		if ( ! isByStyle && ! isReduced ) {
			request ||= window.requestAnimationFrame( draw );
		}
		window.clearTimeout( timer );
		timer = window.setTimeout( tell, REST );
	};

	/** Also hears an element in the page that scrolls. */
	const listen = () => {
		const options = { capture: true, passive: true };
		window.addEventListener( 'scroll', onScroll, options );
		window.addEventListener( 'resize', onScroll, options );
	};
	const ignore = () => {
		window.removeEventListener( 'scroll', onScroll, true );
		window.removeEventListener( 'resize', onScroll, true );
		window.clearTimeout( timer );
		window.cancelAnimationFrame( request );
		request = 0;
	};

	/** Puts the divider in its place at once, or back to the start position. */
	const place = () => {
		window.cancelAnimationFrame( request );
		request = 0;
		if ( isByStyle || isReduced ) {
			figure.style.removeProperty( POSITION );
		} else {
			draw();
		}
		figure.style.animation = isByStyle ? '' : 'none';
		tell();
	};

	const observer = new window.IntersectionObserver( ( entries ) => {
		isInView = entries[ entries.length - 1 ].isIntersecting;
		ignore();
		if ( isInView ) {
			listen();
			isByStyle = isMovedByStyle( figure );
		} else if ( ! wrapper.classList.contains( DRAGGING ) ) {
			frame.style.removeProperty( POSITION );
		}
		place();
	} );

	/** The scroll has the divider again, unless the visitor moved it in view. */
	const release = () => {
		if ( isHeld || ! isInView ) {
			isHeld = false;
			frame.style.removeProperty( POSITION );
			tell();
		}
	};

	// The class goes at each end of a press, however it comes.
	const presses = new window.MutationObserver( () => {
		if ( isDragging === wrapper.classList.contains( DRAGGING ) ) {
			return;
		}
		isDragging = ! isDragging;
		window.clearTimeout( releaseTimer );
		if ( ! isDragging ) {
			// After all that the end of a press does, such as the snap of a fade.
			releaseTimer = window.setTimeout( release );
		} else if ( ! isTaken() ) {
			isHeld = true;
			drawAt( frame, positionOf( frame ) );
		}
	} );

	/**
	 * What goes with the divider, such as the labels, has to hear of the start
	 * position before the page is printed. The stylesheet alone cannot tell it.
	 */
	const onPrint = () =>
		// Wins over the animation, which goes on after that without a new start.
		figure.style.setProperty( POSITION, 'inherit', 'important' );

	const ignoreMotionChange = onReducedMotionChange( ( reduceMotion ) => {
		isReduced = reduceMotion;
		place();
	} );

	// Before the comparison hears of a key, so that it goes on from here.
	wrapper.addEventListener( 'focusin', tell );
	wrapper.addEventListener( 'keydown', tell, true );
	window.addEventListener( 'beforeprint', onPrint );
	window.addEventListener( 'afterprint', place );
	presses.observe( wrapper, { attributeFilter: [ 'class' ] } );
	observer.observe( figure );

	const stop = () => {
		ignore();
		window.clearTimeout( releaseTimer );
		window.removeEventListener( 'beforeprint', onPrint );
		window.removeEventListener( 'afterprint', place );
		presses.disconnect();
		observer.disconnect();
		ignoreMotionChange();
		wrapper.removeEventListener( 'focusin', tell );
		wrapper.removeEventListener( 'keydown', tell, true );
	};

	return {
		onUse: () => {
			isHeld = false;
		},
		stop,
	};
};

export default initScrollMove;
