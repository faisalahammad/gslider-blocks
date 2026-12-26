/**
 * Columns of a slider with rows. Swiper counts the columns there, in slideTo()
 * and `activeIndex`, and not the slides.
 */

import type { SwiperOptions } from 'swiper/types';

/** A Swiper instance, or the settings of a breakpoint as its `params`. */
type WithParams = { params?: Pick< SwiperOptions, 'grid' > };

/**
 * Rows the slider shows now.
 *
 * @param swiper        Swiper instance.
 * @param swiper.params
 * @return One without rows.
 */
export const rowsInView = ( { params }: WithParams ): number =>
	Math.max( 1, Number( params?.grid?.rows ) || 1 );

/**
 * The number to give slideTo() for a slide. The columns are filled one after
 * the other, from the top.
 *
 * @param swiper Swiper instance.
 * @param slide  Position of the slide.
 * @return Position of its column, or of the slide without rows.
 */
export const columnOf = ( swiper: WithParams, slide: number ): number =>
	Math.floor( slide / rowsInView( swiper ) );
