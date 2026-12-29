/**
 * Before/After Block - Front-end script.
 * Starts every comparison on the page once.
 */

import { initComparison } from './comparison';
import { fadeLabels } from './labels';

const start = () => {
	document
		.querySelectorAll< HTMLElement >( '.gslider-before-after-wrapper' )
		.forEach( ( wrapper ) => {
			if ( wrapper.dataset.comparisonInitialized === 'true' ) {
				return;
			}
			wrapper.dataset.comparisonInitialized = 'true';
			initComparison( wrapper );
			fadeLabels( wrapper );
		} );
};

// A tool that delays scripts can load this one long after the page.
if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', start );
} else {
	start();
}
