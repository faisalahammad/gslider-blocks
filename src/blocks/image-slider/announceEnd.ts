/**
 * Tell Swiper that a move has ended which its row does not make. It waits for
 * the event of the row, and so does the autoplay.
 *
 * @param wrapperEl The row of the slides.
 * @param duration  Time of the move in milliseconds.
 * @return Takes it back, for a new move.
 */
const announceEnd = ( wrapperEl: HTMLElement, duration: number ) => {
	const view = wrapperEl.ownerDocument.defaultView!;
	if ( ! ( duration > 0 ) ) {
		return () => {};
	}
	const timer = view.setTimeout(
		() =>
			wrapperEl.dispatchEvent(
				new view.CustomEvent( 'transitionend', {
					bubbles: true,
					cancelable: true,
				} )
			),
		duration
	);
	return () => view.clearTimeout( timer );
};

export default announceEnd;
