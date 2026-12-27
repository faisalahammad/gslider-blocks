import type { Swiper } from 'swiper/types';

/**
 * Put the slides back in their saved order when a breakpoint with a loop is left
 * for one without. Swiper turns loop off before it does that, and then leaves
 * the slides as the loop has moved them.
 *
 * It follows the breakpoint, not the resize: any update of the slider can apply
 * the breakpoint of the new width first.
 *
 * @param swiper Swiper instance, whose breakpoints each say whether to loop.
 */
const keepLoopOrder = ( swiper: Swiper ) => {
	swiper.on( 'breakpoint', () => {
		const { params, slides } = swiper;
		// A loop numbers its slides, and takes the numbers away when it ends.
		if (
			! params.loop &&
			slides.some( ( slide ) =>
				slide.hasAttribute( 'data-swiper-slide-index' )
			)
		) {
			params.loop = true;
			swiper.loopDestroy();
			params.loop = false;
		}
	} );
};

export default keepLoopOrder;
