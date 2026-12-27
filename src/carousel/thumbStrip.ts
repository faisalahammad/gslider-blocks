/**
 * Active thumbnails of the Post Carousel thumbnail strip.
 *
 * Swiper Thumbs marks the thumbnails from the first post in view onwards,
 * but not the posts a looping carousel wraps round to at the end. This marks
 * the thumbnail of every post in view: one with one column, one per column
 * otherwise, and the centred post with Highlight Center Slide.
 */

import type { Swiper } from 'swiper/types';

const ACTIVE_CLASS = 'swiper-slide-thumb-active';

/**
 * Mark the thumbnails of the posts in view.
 *
 * @param main  Swiper of the carousel.
 * @param strip Swiper of the thumbnail strip.
 */
export const syncThumbStrip = (
	main: Swiper | null | undefined,
	strip: Swiper | null | undefined
) => {
	if ( ! main || ! strip || main.destroyed || strip.destroyed ) {
		return;
	}
	const count = strip.slides.length;
	if ( ! count ) {
		return;
	}
	const perView = Math.max(
		1,
		Math.floor( Number( main.params.slidesPerView ) || 1 )
	);
	const shown = main.params.centeredSlides ? 1 : Math.min( perView, count );
	const active = new Set(
		Array.from(
			{ length: shown },
			( _, i ) => ( main.realIndex + i ) % count
		)
	);
	Array.from( strip.slides ).forEach( ( slide, index ) =>
		slide.classList.toggle( ACTIVE_CLASS, active.has( index ) )
	);
};

/**
 * Keep the strip in step with the carousel from now on.
 *
 * @param main  Swiper of the carousel.
 * @param strip Swiper of the thumbnail strip.
 */
export const bindThumbStrip = (
	main: Swiper | null | undefined,
	strip: Swiper | null | undefined
) => {
	if ( ! main || ! strip ) {
		return;
	}
	const sync = () => syncThumbStrip( main, strip );
	(
		[
			'slideChange',
			'update',
			'resize',
			'breakpoint',
			'observerUpdate',
		] as const
	 ).forEach( ( event ) => main.on( event, sync ) );
	sync();
};
