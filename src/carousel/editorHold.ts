/**
 * Holds a moving Post Carousel still in the editor while its block is
 * selected.
 *
 * Autoplay and the marquee keep running in the editor so the preview shows
 * how the carousel behaves, but a slide that moves away while an editor
 * changes its settings is hard to follow. While the block is selected the
 * carousel stops where it is, and its play/pause button shows play; pressing
 * it runs the preview again. When the block is deselected it runs again.
 * The front end is not affected.
 */

import type { Swiper } from 'swiper/types';

/**
 * Stops or restarts the autoplay (or marquee) of an editor carousel.
 *
 * @param swiper Swiper instance of the editor preview.
 * @param hold   True to stop it, false to let it run.
 */
const holdWhileEditing = ( swiper: Swiper | null, hold: boolean ) => {
	if ( ! swiper || swiper.destroyed || ! swiper.params?.autoplay ) {
		return;
	}

	if ( ! hold ) {
		// A hover pause may have left this set, which would block the start.
		swiper.autoplay.paused = false;
		if ( ! swiper.autoplay.running ) {
			swiper.autoplay.start();
		}
		return;
	}

	if ( ! swiper.autoplay.running ) {
		return;
	}
	swiper.autoplay.stop();

	// The marquee is a long linear transition; stop it where it is now.
	if ( swiper.el.closest( '.is-mode-marquee' ) ) {
		const view = swiper.wrapperEl.ownerDocument.defaultView!;
		const { m41, m42 } = new view.DOMMatrix(
			view.getComputedStyle( swiper.wrapperEl ).transform
		);
		const sign = swiper.isHorizontal() && swiper.rtlTranslate ? -1 : 1;
		swiper.setTransition( 0 );
		swiper.setTranslate( ( swiper.isHorizontal() ? m41 : m42 ) * sign );
		// The stopped transition sends no transitionend.
		swiper.animating = false;
	}
};

export default holdWhileEditing;
