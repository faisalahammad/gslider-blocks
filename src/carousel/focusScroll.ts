/**
 * Keep the focused slide in view when the browser scrolls the slider.
 *
 * When focus moves to a link in a slide that is out of view, the browser
 * scrolls the `.swiper` element to it, and Swiper moves the slides there too.
 * Swiper takes the browser's scroll back when it gets the focus event. Safari
 * scrolls after that event, so in a loop both moves add up and the slide ends
 * outside the slider.
 */

/**
 * Length of the part of a line that lies inside a frame.
 *
 * @param start      Start of the line.
 * @param end        End of the line.
 * @param frameStart Start of the frame.
 * @param frameEnd   End of the frame.
 * @return Length inside the frame, 0 or less when it is outside.
 */
const lengthInside = (
	start: number,
	end: number,
	frameStart: number,
	frameEnd: number
): number => Math.min( end, frameEnd ) - Math.max( start, frameStart );

/**
 * Take back the scroll of a slider on each axis where the focused element
 * shows just as much, or more, without it.
 *
 * @param slider The `.swiper` element.
 */
const takeBackScroll = ( slider: HTMLElement ): void => {
	const { scrollLeft, scrollTop } = slider;
	const focused = slider.ownerDocument.activeElement;
	if (
		( ! scrollLeft && ! scrollTop ) ||
		! focused ||
		focused === slider ||
		! slider.contains( focused )
	) {
		return;
	}

	const box = focused.getBoundingClientRect();
	const frame = slider.getBoundingClientRect();
	const isScrollNeeded = (
		start: number,
		end: number,
		scroll: number,
		frameStart: number,
		frameEnd: number
	) =>
		lengthInside( start, end, frameStart, frameEnd ) >
		lengthInside( start + scroll, end + scroll, frameStart, frameEnd ) + 1;

	if (
		scrollLeft &&
		! isScrollNeeded(
			box.left,
			box.right,
			scrollLeft,
			frame.left,
			frame.right
		)
	) {
		slider.scrollLeft = 0;
	}
	if (
		scrollTop &&
		! isScrollNeeded(
			box.top,
			box.bottom,
			scrollTop,
			frame.top,
			frame.bottom
		)
	) {
		slider.scrollTop = 0;
	}
};

/**
 * Look at the scroll in the next two frames. After the focus event Swiper
 * needs one frame to move to the slide, and two in a loop.
 *
 * @param event Event of the `.swiper` element, or of an element inside it.
 */
const onChange = ( event: Event ): void => {
	const slider = event.currentTarget as HTMLElement;
	window.requestAnimationFrame( () => {
		takeBackScroll( slider );
		window.requestAnimationFrame( () => takeBackScroll( slider ) );
	} );
};

/**
 * Keep the slide with the keyboard focus in view. Safe to call again for the
 * same slider: the browser adds the same listener only once.
 *
 * @param slider The `.swiper` element.
 */
export const keepFocusedSlideInView = ( slider: HTMLElement ): void => {
	slider.addEventListener( 'scroll', onChange, { passive: true } );
	// The browser sends no scroll event when it scrolls back to where it was.
	slider.addEventListener( 'focusin', onChange );
	// Focus that arrives while the slides move: they are in place only now.
	slider.addEventListener( 'transitionend', onChange );
};
