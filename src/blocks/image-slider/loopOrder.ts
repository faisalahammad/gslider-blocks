import { activeBreakpoint } from '@Carousel/fitColumns';
import type { Swiper } from 'swiper/types';

/**
 * Put the slides back in their saved order when a resize leaves a breakpoint
 * with a loop for one without. Swiper turns loop off before it does that, and
 * then leaves the slides as the loop has moved them.
 *
 * @param swiper Swiper instance, whose breakpoints each say whether to loop.
 */
const keepLoopOrder = ( swiper: Swiper ) => {
	// Swiper applies its breakpoints right after this event.
	swiper.on( 'beforeResize', () => {
		const { params, el } = swiper;
		if (
			params.loop &&
			el.offsetWidth &&
			activeBreakpoint( params.breakpoints, window.innerWidth ).loop ===
				false
		) {
			swiper.loopDestroy();
		}
	} );
};

export default keepLoopOrder;
