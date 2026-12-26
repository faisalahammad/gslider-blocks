/**
 * The line that fills while the current slide waits for the next one.
 *
 * It follows the time Swiper has left, so it stands still when autoplay does,
 * and starts again with the full delay.
 */

import type { Swiper } from 'swiper/types';

/**
 * Bind the line of one carousel. Call it for every new Swiper.
 *
 * @param swiper Swiper instance.
 * @param fill   The `.gslider-autoplay-progress-fill`.
 * @return Function that removes the listener.
 */
const bindAutoplayProgress = ( swiper: Swiper, fill: HTMLElement ) => {
	// The part of the time that is left. It goes below 0 on the last slide of
	// an autoplay that stops there.
	const follow = ( _swiper: Swiper, _time: number, left: number ) => {
		const done = Math.min( 1, Math.max( 0, 1 - left ) );
		fill.style.transform = `scaleX(${ done })`;
	};

	// It fills in the reading direction.
	fill.style.transformOrigin =
		getComputedStyle( fill ).direction === 'rtl' ? 'right' : 'left';

	// A new Swiper starts with an empty line.
	fill.style.transform = '';
	swiper.on( 'autoplayTimeLeft', follow );
	return () => swiper.off( 'autoplayTimeLeft', follow );
};

export default bindAutoplayProgress;
