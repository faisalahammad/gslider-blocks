/**
 * Plays the background video of the active slide and pauses the others.
 *
 * Each video has a pause button (WCAG 2.2.2). With reduced motion nothing
 * starts on its own, so the poster stays until the visitor presses play.
 */

import type { Swiper } from 'swiper/types';
import {
	prefersReducedMotion,
	onReducedMotionChange,
} from '@Utils/animation-utils';
import initFocusHold from './focusHold';
import { readLabels } from './labels';
import type { SwiperElement } from './types';

/**
 * Bind the background videos of one slider.
 *
 * @param sliderContainer Block wrapper.
 * @param swiper          Swiper instance of this slider.
 */
const initVideoBackgrounds = (
	sliderContainer: HTMLElement,
	swiper: Swiper
) => {
	const videos = Array.from(
		swiper.el.querySelectorAll< HTMLVideoElement >( '.gslider-video-bg' )
	);
	if ( ! videos.length ) {
		return;
	}

	const labels = readLabels( sliderContainer );
	const getToggle = ( video: HTMLVideoElement ) =>
		video.parentElement!.querySelector< HTMLButtonElement >(
			':scope > .gslider-video-toggle'
		);
	const isActive = ( video: HTMLVideoElement ) =>
		video.closest( '.swiper-slide' ) ===
		swiper.slides[ swiper.activeIndex ];

	const updateToggle = ( video: HTMLVideoElement ) => {
		const button = getToggle( video );
		if ( ! button ) {
			return;
		}
		const isPlaying = ! video.paused && ! video.ended;
		button.hidden = ! isActive( video );
		button.dataset.state = isPlaying ? 'playing' : 'paused';
		button.setAttribute(
			'aria-label',
			isPlaying
				? labels.pauseVideo || 'Pause video'
				: labels.playVideo || 'Play video'
		);
	};

	// The browser can block play(), then the button keeps offering it.
	const play = ( video: HTMLVideoElement ) => {
		const update = () => updateToggle( video );
		video.play()?.then( update, update );
	};

	const sync = () => {
		videos.forEach( ( video ) => {
			const choice = video.dataset.playback;
			const allowed =
				choice === 'playing' ||
				( choice !== 'paused' && ! prefersReducedMotion() );

			if ( isActive( video ) && allowed ) {
				// A finished video without loop stays stopped while in view.
				if ( ! video.ended ) {
					play( video );
				}
			} else {
				video.pause();
				if ( video.ended && ! isActive( video ) ) {
					video.currentTime = 0;
				}
			}
			updateToggle( video );
		} );
	};

	videos.forEach( ( video ) => {
		[ 'play', 'pause', 'ended' ].forEach( ( type ) =>
			video.addEventListener( type, () => updateToggle( video ) )
		);
		getToggle( video )?.addEventListener( 'click', () => {
			if ( video.paused || video.ended ) {
				video.dataset.playback = 'playing';
				play( video );
			} else {
				video.dataset.playback = 'paused';
				video.pause();
			}
			updateToggle( video );
		} );
	} );

	// Autoplay holds while the keyboard is inside, so the button stays put.
	initFocusHold( sliderContainer, swiper.el as SwiperElement );

	sync();
	swiper.on( 'slideChange slideChangeTransitionEnd', sync );
	onReducedMotionChange( sync );
};

export default initVideoBackgrounds;
