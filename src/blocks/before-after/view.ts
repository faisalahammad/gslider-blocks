/**
 * Before/After Block - Front-end script.
 * Starts every comparison on the page once, also one that comes later, for
 * example in a tab that loads its content. Stops one that leaves the page.
 */

import { initComparison } from './comparison';
import initHint from './hint';
import { fadeLabels } from './labels';

const WRAPPER = '.gslider-before-after-wrapper';

/**
 * A wrapper that runs. The mark is no attribute: a copy of the element would
 * have it too, without running. It is on the element and not in here, because a
 * page can load this script twice.
 */
type Wrapper = HTMLElement & { isComparisonStarted?: boolean };

/** The wrappers this script started, and how to stop them. */
const started = new Map< Wrapper, () => void >();

const start = () => {
	document.querySelectorAll< Wrapper >( WRAPPER ).forEach( ( wrapper ) => {
		if ( wrapper.isComparisonStarted ) {
			return;
		}
		wrapper.isComparisonStarted = true;
		const stopHint = wrapper.classList.contains( 'has-hint' )
			? initHint( wrapper )
			: undefined;
		const stops = [
			initComparison( wrapper, stopHint ),
			fadeLabels( wrapper ),
			stopHint,
		];
		started.set( wrapper, () => stops.forEach( ( stop ) => stop?.() ) );
	} );
};

const stopRemoved = () => {
	started.forEach( ( stop, wrapper ) => {
		// A slider can move a slide to another place: it still is on the page.
		if ( ! wrapper.isConnected ) {
			stop();
			started.delete( wrapper );
			wrapper.isComparisonStarted = false;
		}
	} );
};

const hasWrapper = ( node: Node ) =>
	node instanceof Element &&
	( node.matches( WRAPPER ) || !! node.querySelector( WRAPPER ) );

/** On the root: a page that changes without a load can replace the body. */
const watch = () => {
	start();
	new MutationObserver( ( records ) => {
		if ( records.some( ( { removedNodes } ) => removedNodes.length ) ) {
			stopRemoved();
		}
		if (
			records.some( ( { addedNodes } ) =>
				[ ...addedNodes ].some( hasWrapper )
			)
		) {
			start();
		}
	} ).observe( document.documentElement, { childList: true, subtree: true } );
};

// A tool that delays scripts can load this one long after the page.
if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', watch );
} else {
	watch();
}
