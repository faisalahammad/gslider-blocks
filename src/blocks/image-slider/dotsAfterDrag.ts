import type { Swiper } from 'swiper/types';

/**
 * Let a dot go to its own slide when the row rests between two slides.
 *
 * With a loop Swiper goes one step for the dot beside the active one, and with
 * Free Drag the step back ends on the slide the row already shows a part of. It
 * leaves out the active dot, also when its slide is cut.
 *
 * @param swiper Swiper instance. Its own click handler comes first.
 */
const goToDotAfterDrag = ( swiper: Swiper ) => {
	const { params, pagination } = swiper;
	if ( ! params.loop || ! pagination?.el ) {
		return;
	}
	pagination.el.addEventListener( 'click', ( { target } ) => {
		const index = Array.from( pagination.bullets ?? [] ).findIndex(
			( bullet ) => target instanceof Node && bullet.contains( target )
		);
		if ( index >= 0 && ! swiper.destroyed ) {
			swiper.slideToLoop( index * ( params.slidesPerGroup ?? 1 ) );
		}
	} );
};

export default goToDotAfterDrag;
