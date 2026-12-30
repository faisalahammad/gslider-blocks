/**
 * Before/After Block - Front-end script.
 * Starts every comparison on the page once, also one that comes later, for
 * example in a tab that loads its content. Stops one that leaves the page.
 */

import initAutoSweep from './autoSweep';
import { startCategoryFilter } from './categoryFilter';
import { comparisonsOf, settingsOf } from './cases';
import { followComparison, startComparison } from './compareTypes';
import { startExpand } from './expand';
import { startGridRow } from './gridRow';
import initHint from './hint';
import initScrollMove from './scrollMove';
import { startVideos } from './video';

const WRAPPER = '.gslider-before-after-wrapper';

/**
 * A wrapper that runs. The mark is no attribute: a copy of the element would
 * have it too, without running. It is on the element and not in here, because a
 * page can load this script twice.
 */
type Wrapper = HTMLElement & { isComparisonStarted?: boolean };

/** The wrappers this script started, and how to stop them. */
const started = new Map< Wrapper, () => void >();

/**
 * Starts what moves the divider without a visitor.
 *
 * @param wrapper Wrapper of the block, or one case of several.
 * @return What to call when a visitor moves the divider, and when the
 *         comparison leaves the page. Nothing without a movement.
 */
const startMotion = ( wrapper: HTMLElement ) => {
	const { classList } = settingsOf( wrapper );
	if ( classList.contains( 'has-scroll-move' ) ) {
		return initScrollMove( wrapper );
	}
	if ( classList.contains( 'has-auto-sweep' ) ) {
		return initAutoSweep( wrapper );
	}
	if ( wrapper.classList.contains( 'has-hint' ) ) {
		const stop = initHint( wrapper );
		return { onUse: stop, stop };
	}
	return undefined;
};

/**
 * Marks a picture that is missing, until it arrives: a script can load it late,
 * or once more. The stylesheet then shows the other one alone.
 *
 * @param image An image of a comparison.
 */
const watchImage = ( image: HTMLImageElement ) => {
	// One that has loaded once stays, also when a larger file of it fails.
	let hasLoaded = false;
	const mark = ( isMissing: boolean ) => {
		hasLoaded = hasLoaded || ! isMissing;
		image.classList.toggle( 'is-missing', ! hasLoaded );
	};
	image.addEventListener( 'load', () => mark( false ) );
	image.addEventListener( 'error', () => mark( true ) );
	// Before this script ran. An SVG file can have loaded without a size.
	if ( image.complete && image.currentSrc ) {
		image.decode().then(
			() => mark( false ),
			() => image.complete && ! image.naturalWidth && mark( true )
		);
	}
};

const start = () => {
	document.querySelectorAll< Wrapper >( WRAPPER ).forEach( ( wrapper ) => {
		if ( wrapper.isComparisonStarted ) {
			return;
		}
		wrapper.isComparisonStarted = true;
		wrapper
			.querySelectorAll< HTMLImageElement >(
				'img.gslider-before-after-image'
			)
			.forEach( watchImage );
		const stops = comparisonsOf( wrapper ).flatMap( ( comparison ) => {
			const motion = startMotion( comparison );
			return [
				startComparison( comparison, motion?.onUse ),
				followComparison( comparison ),
				motion?.stop,
				startExpand( comparison ),
				startVideos( comparison ),
			];
		} );
		stops.push( startCategoryFilter( wrapper ), startGridRow( wrapper ) );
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
