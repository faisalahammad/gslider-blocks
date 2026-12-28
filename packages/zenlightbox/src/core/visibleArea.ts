import { documentRoot } from './dom.js';

/**
 * Keeps what is in the dialog on the part of the page that is seen. A visitor who made the
 * page larger with two fingers would see a corner of a dialog that fills the
 * window, with the close button outside, and could neither move it nor make it
 * smaller: the lightbox takes both gestures.
 */
export function keepInView( { style }: HTMLElement, signal: AbortSignal ) {
	const { visualViewport } = window;
	const place = () => {
		const { scale, offsetTop, offsetLeft, width, height } = visualViewport!;
		// It stands at the top, in the middle of the window.
		const x = offsetLeft + ( width - documentRoot().clientWidth ) / 2;
		// The keyboard of a phone changes the height too, at a scale of 1.
		const write = ( name: string, value: string ) =>
			style.setProperty( name, scale > 1 ? value : '' );
		write( '--zenlightbox-view-offset', `${ x }px ${ offsetTop }px` );
		write( '--zenlightbox-view-width', `${ width }px` );
		write( '--zenlightbox-view-height', `${ height }px` );
	};
	if ( visualViewport ) {
		place();
		visualViewport.addEventListener( 'resize', place, { signal } );
		visualViewport.addEventListener( 'scroll', place, { signal } );
	}
}
