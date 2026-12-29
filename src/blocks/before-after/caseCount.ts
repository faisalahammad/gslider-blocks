/**
 * Before/After Block - The count of a carousel, such as "01 / 04".
 */

/* eslint-disable import/no-unresolved */
import type { SwiperElement } from '@Carousel/types';

const twoDigits = ( number: number ) => String( number ).padStart( 2, '0' );

/**
 * The count as BeforeAfterRenderer::render_carousel() prints it.
 *
 * @param count How many cases there are.
 */
export const firstOf = ( count: number ) => `01 / ${ twoDigits( count ) }`;

/**
 * Keeps the count of a carousel at the case in view. Call it once Swiper runs.
 *
 * @param wrapper Wrapper of the block.
 */
export const bindCaseCount = ( wrapper: HTMLElement ) => {
	const element = wrapper.querySelector( '.gslider-before-after-count' );
	const swiper = wrapper.querySelector< SwiperElement >( '.swiper' )?.swiper;
	if ( ! element || ! swiper ) {
		return;
	}
	const show = () => {
		// A loop moves the slides: `activeIndex` is not the number of the case.
		element.textContent = ( element.textContent ?? '' ).replace(
			/^\d+/,
			twoDigits( swiper.realIndex + 1 )
		);
	};
	show();
	swiper.on( 'realIndexChange', show );
};
