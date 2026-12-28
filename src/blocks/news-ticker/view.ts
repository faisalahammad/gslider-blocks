/* global Swiper */
/**
 * News Ticker Block - Front-end script.
 * Starts every ticker on the page from the settings PHP printed on it.
 */

import initNewsTicker from './ticker';

document.addEventListener( 'DOMContentLoaded', () => {
	document
		.querySelectorAll< HTMLElement >( '.gslider-news-ticker-wrapper' )
		.forEach( ( wrapper ) => {
			if ( wrapper.dataset.tickerInitialized === 'true' ) {
				return;
			}
			wrapper.dataset.tickerInitialized = 'true';

			let settings = {};
			try {
				settings = JSON.parse( wrapper.dataset.tickerSettings || '{}' );
			} catch ( error ) {
				settings = {};
			}

			if ( typeof Swiper !== 'undefined' ) {
				initNewsTicker( Swiper, wrapper, settings );
			}
		} );
} );
