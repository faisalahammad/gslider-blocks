/* eslint-disable import/no-unresolved */
/**
 * The muted, looping videos of an Image Slider. They stand still behind the
 * open lightbox.
 */
import { initAutoplayVideos } from '@Carousel/autoplayVideo';
import type { SwiperElement } from '@Carousel/types';

const VIDEO = '.gslider-autoplay-video';

const players = new WeakMap<
	HTMLElement,
	{ isHeld: boolean; sync: () => void }
>();

/**
 * Whether a slider has such a video.
 *
 * @param sliderContainer Slider wrapper.
 * @return True with at least one.
 */
export const hasLoopingVideo = ( sliderContainer: HTMLElement ) =>
	!! sliderContainer.querySelector( VIDEO );

/**
 * Play the looping videos of a slider, once for each slider. Only with the
 * play/pause button, because a visitor has to be able to stop them.
 *
 * @param sliderContainer Slider wrapper.
 * @param swiperEl        The `.swiper` element.
 */
export const initLoopingVideos = (
	sliderContainer: HTMLElement,
	swiperEl: SwiperElement
) => {
	if (
		players.has( sliderContainer ) ||
		! hasLoopingVideo( sliderContainer ) ||
		! sliderContainer.querySelector( '.gslider-play-pause' )
	) {
		return;
	}
	const player = { isHeld: false, sync: () => {} };
	players.set( sliderContainer, player );
	player.sync = initAutoplayVideos( sliderContainer, swiperEl, {
		allow: () => ! player.isHeld,
	} ).sync;
};

/**
 * Stop the looping videos of a slider, or let them go on.
 *
 * @param sliderContainer Slider wrapper.
 * @param isHeld          Whether something lies over the slider.
 */
export const holdLoopingVideos = (
	sliderContainer: HTMLElement,
	isHeld: boolean
) => {
	const player = players.get( sliderContainer );
	if ( player ) {
		player.isHeld = isHeld;
		player.sync();
	}
};
