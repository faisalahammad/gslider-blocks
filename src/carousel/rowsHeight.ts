/**
 * Keeps the height of a slider with rows right, for a block whose own view
 * script creates the Swiper.
 */

import type { Swiper } from 'swiper/types';
import { fitRowsHeight } from './fitColumns';

/**
 * Give a slider the height of its rows now, and again when the width, the
 * window, the fonts or an image change the height of the slides. Call it for
 * every new Swiper with rows on any device, also for one that is created again
 * on the same element.
 *
 * @param element The `.swiper` container.
 * @param swiper  Swiper instance.
 */
export const keepRowsHeight = ( element: HTMLElement, swiper: Swiper ) => {
	const fit = () => {
		if ( ! swiper.destroyed && fitRowsHeight( element, swiper ) ) {
			swiper.update();
		}
	};
	const view = element.ownerDocument.defaultView!;

	fit();
	swiper.on( 'resize', fit );
	// Swiper watches its own width. Slides can be as tall as a part of the window.
	view.addEventListener( 'resize', fit );
	swiper.on( 'destroy', () => view.removeEventListener( 'resize', fit ) );
	view.document.fonts?.ready.then( fit );
	element.querySelectorAll( 'img' ).forEach( ( image ) => {
		if ( ! image.complete ) {
			image.addEventListener( 'load', fit, { once: true } );
		}
	} );
};
