/**
 * Before/After Block - Draws again while the page scroll moves the comparison.
 * The stylesheet does that with the setting "Move With Scroll", and nothing else
 * tells a script.
 */

import { settingsOf } from './cases';

/**
 * Calls a function once per frame of a page scroll, as long as the comparison is
 * in view. Does nothing where the scroll does not move it.
 *
 * @param wrapper Wrapper of the block, or one case of several.
 * @param frame   The frame.
 * @param draw    Draws what goes along.
 * @return Function that removes the listeners.
 */
const followScroll = (
	wrapper: HTMLElement,
	frame: HTMLElement,
	draw: () => void
): ( () => void ) => {
	if ( ! settingsOf( wrapper ).classList.contains( 'has-scroll-move' ) ) {
		return () => {};
	}

	// The canvas of the editor is a page of its own.
	const view = frame.ownerDocument.defaultView ?? window;
	let request = 0;
	const onScroll = () => {
		view.cancelAnimationFrame( request );
		request = view.requestAnimationFrame( draw );
	};
	const options = { capture: true, passive: true };
	const listen = () => view.addEventListener( 'scroll', onScroll, options );
	const ignore = () => {
		view.removeEventListener( 'scroll', onScroll, options );
		view.cancelAnimationFrame( request );
	};

	if ( ! ( 'IntersectionObserver' in window ) ) {
		listen();
		return ignore;
	}
	const inView = new window.IntersectionObserver( ( entries ) => {
		ignore();
		if ( entries[ entries.length - 1 ].isIntersecting ) {
			listen();
			draw();
		}
	} );
	inView.observe( frame );
	return () => {
		inView.disconnect();
		ignore();
	};
};

export default followScroll;
