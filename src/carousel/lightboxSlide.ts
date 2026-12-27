/**
 * What a slider and its open lightbox have to do with each other, for every
 * block that opens ZenLightbox through lightbox.ts.
 *
 * The slider can be seen around the lightbox, so it stands still until the
 * lightbox closes. Then it moves, once and without an animation, to the slide
 * of the item shown last.
 */

import { columnOf } from './gridColumns';
import type { SwiperElement } from './types';

/** The same for every slider. */
export const LIGHTBOX_OPTIONS = {
	caption: true,
	loop: true,
	idle: true,
	// Without the scrollbar, a theme that uses 100vw changes its layout.
	scrollLock: 'contain',
};

/** What the lightbox shows in a block without settings for it. */
const DEFAULT_CHOICES = {
	counter: true,
	thumbnails: true,
	zoom: true,
	fullscreen: true,
	slideshow: false,
};

/**
 * Where the row of thumbnails is open from the start. Elsewhere its button
 * opens it. The library keeps it closed in a low window by itself.
 */
const WIDE_WINDOW = '(min-width: 768px)';

/**
 * Whether the row of thumbnails is open from the start.
 *
 * @param element Element of the page.
 * @return True in a wide window.
 */
export const hasOpenThumbnails = ( element: Element ) =>
	element.ownerDocument.defaultView!.matchMedia( WIDE_WINDOW ).matches;

/**
 * The options of a block without settings for its lightbox.
 *
 * @param element Element of the page.
 * @return Options of the library.
 */
export const defaultLightboxOptions = ( element: Element ) => ( {
	...LIGHTBOX_OPTIONS,
	...DEFAULT_CHOICES,
	thumbnailsOpen: hasOpenThumbnails( element ),
} );

/**
 * Keeps the slider on its slide while the lightbox is open.
 *
 * @param swiperEl The `.swiper` element.
 * @return `{ open, stopFocusMove, moveTo, release }`.
 */
export const keepSlide = ( swiperEl: SwiperElement ) => {
	// The slide the slider is to stand on.
	let current: number | null = null;

	// Swiper moves to the slide of a link that gets the focus, also when that
	// slide is in view next to others. Not for the focus of the lightbox.
	let allowFocusMove = () => {};
	const stopFocusMove = () => {
		allowFocusMove();
		const a11y = swiperEl.swiper?.params.a11y;
		if ( a11y?.scrollOnFocus ) {
			a11y.scrollOnFocus = false;
			allowFocusMove = () => {
				a11y.scrollOnFocus = true;
				allowFocusMove = () => {};
			};
		}
	};

	return {
		/**
		 * The lightbox opened.
		 *
		 * @param slide Number of the slide it opened from.
		 */
		open( slide: number ) {
			current = slide;
			stopFocusMove();
		},

		/** Again, for a Swiper that was made after the lightbox opened. */
		stopFocusMove,

		/**
		 * Move the slider at once, without an animation.
		 *
		 * @param slide Number of the slide.
		 * @return False when the slider is to stand there already.
		 */
		moveTo( slide: number ) {
			if ( slide === current ) {
				return false;
			}
			current = slide;
			const { swiper } = swiperEl;
			if ( swiper?.params.loop ) {
				swiper.slideToLoop( slide, 0 );
			} else {
				swiper?.slideTo( columnOf( swiper, slide ), 0 );
			}
			return true;
		},

		/** The lightbox closed: the focus moves the slider again. */
		release: () => allowFocusMove(),
	};
};
