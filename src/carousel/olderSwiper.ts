/**
 * What an older Swiper needs, which a theme or another plugin can load after
 * ours. The stylesheets go by the classes that our own Swiper sets.
 */

import type { Swiper, SwiperOptions } from 'swiper/types';

/**
 * Settings for every Swiper. They are the ones our own starts with. An older one
 * would name the container `swiper-container-initialized` and
 * `swiper-container-vertical`.
 */
export const CONTAINER_CLASSES: SwiperOptions = {
	containerModifierClass: 'swiper-',
};

/**
 * Give the pagination the class of its direction. The stylesheets place the
 * bullets by it, and an older Swiper does not set it. Ours does.
 *
 * @param swiper Swiper instance.
 */
export const markPaginationDirection = ( swiper: Swiper ) => {
	const el = swiper.pagination?.el;
	const params = swiper.params.pagination;
	// Only a Swiper that sets the classes knows their names.
	if ( ! el || ! params || params.horizontalClass ) {
		return;
	}
	const mark = () => {
		const isHorizontal = swiper.isHorizontal();
		el.classList.toggle( 'swiper-pagination-horizontal', isHorizontal );
		el.classList.toggle( 'swiper-pagination-vertical', ! isHorizontal );
	};
	mark();
	swiper.on( 'changeDirection', mark );
};
