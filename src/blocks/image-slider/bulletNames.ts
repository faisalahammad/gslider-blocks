import { rowsInView } from '@Carousel/gridColumns';
import type { A11yOptions, Swiper } from 'swiper/types';

/**
 * Name each bullet after the first slide it goes to. Swiper counts the
 * bullets, so with two slides per step the second one would be "Go to slide 2"
 * and show the third.
 *
 * @param swiper Swiper instance.
 */
const nameBullets = ( swiper: Swiper ) => {
	const update = () => {
		const { params, slidesGrid, snapGrid } = swiper;
		const { paginationBulletMessage: message } = ( params.a11y ??
			{} ) as A11yOptions;
		const step = params.slidesPerGroup ?? 1;
		if ( ! message ) {
			return;
		}
		const bullets = Array.from( swiper.pagination?.bullets ?? [] );
		bullets.forEach( ( bullet, index ) => {
			// Without a loop the last step is shorter when the slides do not
			// divide evenly.
			const column =
				params.loop || step < 2
					? index * step
					: slidesGrid.findIndex(
							( position ) => position >= snapGrid[ index ] - 1
					  );
			bullet.setAttribute(
				'aria-label',
				message.replace(
					/\{\{index\}\}/,
					String( column * rowsInView( swiper ) + 1 )
				)
			);
		} );
	};
	// Swiper writes its own names on the first event, before this. Another
	// width can move the steps without it, as long as there are as many.
	swiper.on( 'paginationUpdate', update );
	swiper.on( 'slidesUpdated', update );
	update();
};

export default nameBullets;
