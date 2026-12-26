/* eslint-disable import/no-unresolved */
import holdWhileEditing from '@Carousel/editorHold';
import type { Swiper } from 'swiper/types';

/**
 * Start the marquee of the editor again when its movement was lost. A step ends
 * with the CSS transition, and the browser drops that one while the canvas is
 * not drawn: when WordPress 6.6 opens a post, or while the canvas is hidden.
 *
 * @param swiper Swiper of the marquee.
 * @return Stops the check.
 */
const keepMarqueeMoving = ( swiper: Swiper ) => {
	let lostStep = -1;
	const timer = window.setInterval( () => {
		// Not while it is held, or waits under the pointer after a step.
		const isLost =
			swiper.autoplay.running &&
			swiper.animating &&
			! swiper.wrapperEl.getAnimations().length;
		// Between two steps it is for one frame as well.
		if ( isLost && lostStep === swiper.realIndex ) {
			holdWhileEditing( swiper, true );
			holdWhileEditing( swiper, false );
		}
		lostStep = isLost ? swiper.realIndex : -1;
	}, 500 );
	return () => window.clearInterval( timer );
};

export default keepMarqueeMoving;
