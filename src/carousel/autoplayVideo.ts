/**
 * Plays the muted, looping videos of one carousel without a click.
 *
 * A video plays only while its slide is in view, a part of the carousel is on
 * the screen, the page is visible, the visitor did not ask for reduced motion
 * and did not press pause. It is paused as soon as one of these ends.
 *
 * No control is printed here. A video that moves by itself needs a way to
 * pause it (WCAG 2.2.2), so a caller prints a button that sets `pausedClass`
 * on the wrapper, as playPause.ts does.
 *
 * Videos that a click starts are a matter of embedVideo.ts and
 * videoPlayback.ts. They look only inside their own box, and this file only at
 * `selector`, so neither stops or starts a video of the other.
 */

import type { Swiper } from 'swiper/types';
import {
	onReducedMotionChange,
	prefersReducedMotion,
} from '@Utils/animation-utils';
import { isInView } from './focusHold';
import type { SwiperElement } from './types';

/** Set once a video shows its own picture; the image under it shows before. */
const PLAYING = 'is-playing';

/**
 * No loop event is needed: Swiper moves a slide to its new place at once, and
 * a browser goes on playing the video in it.
 */
const SWIPER_EVENTS = 'slideChange transitionEnd resize';

/**
 * Whether the visitor asked the browser to save data. Only browsers built on
 * Chromium tell; in Firefox and Safari there is no `navigator.connection`.
 *
 * @return True only when the browser says so.
 */
export const prefersSaveData = () =>
	(
		window.navigator as Navigator & {
			connection?: { saveData?: boolean };
		}
	 ).connection?.saveData === true;

interface AutoplayVideoOptions {
	selector?: string;
	pausedClass?: string;
	allow?: () => boolean;
}

/**
 * Bind one carousel. Call it after the Swiper exists, and after
 * registerReducedMotionSwiper().
 *
 * @param sliderContainer     Block wrapper.
 * @param swiperEl            The `.swiper` element that moves.
 * @param options             Options.
 * @param options.selector    Selector of the videos. Their markup carries
 *                            `preload="none"`, so nothing is fetched before
 *                            the first one plays.
 * @param options.pausedClass Class of the wrapper while the visitor paused it.
 * @param options.allow       Whether videos may play at all. Call `sync()`
 *                            when the answer changes.
 * @return `sync()` decides again what plays, `destroy()` pauses the videos and
 *         removes every listener.
 */
export const initAutoplayVideos = (
	sliderContainer: HTMLElement,
	swiperEl: SwiperElement,
	{
		selector = '.gslider-autoplay-video',
		pausedClass = 'is-paused',
		allow = () => true,
	}: AutoplayVideoOptions = {}
) => {
	let bound: Swiper | null = null;
	// The observer answers right after it starts.
	let isOnScreen = ! window.IntersectionObserver;

	const sync = () => {
		// Turning reduced motion off creates the Swiper again.
		const swiper =
			swiperEl.swiper && ! swiperEl.swiper.destroyed
				? swiperEl.swiper
				: null;
		if ( swiper !== bound ) {
			bound?.off( SWIPER_EVENTS, sync );
			swiper?.on( SWIPER_EVENTS, sync );
			bound = swiper;
		}

		const reduced = prefersReducedMotion();
		const mayPlay =
			isOnScreen &&
			! reduced &&
			// The first slide's image comes before any video.
			'complete' === document.readyState &&
			'hidden' !== document.visibilityState &&
			! sliderContainer.classList.contains( pausedClass ) &&
			allow();
		const frame = swiperEl.getBoundingClientRect();

		swiperEl
			.querySelectorAll< HTMLVideoElement >( selector )
			.forEach( ( video ) => {
				const slide = video.closest< HTMLElement >( '.swiper-slide' );
				if (
					mayPlay &&
					swiper &&
					slide &&
					isInView( swiper, slide, frame )
				) {
					if ( video.paused ) {
						// Browsers start a video by itself only when it is muted,
						// and phones play it in its place only with playsInline.
						video.muted = true;
						video.playsInline = true;
						// A browser may refuse. The image stays then.
						video.play()?.catch( () => {} );
					}
				} else if ( ! video.paused ) {
					video.pause();
				}
				if ( reduced ) {
					// Not a frame the video happened to stop at.
					video.classList.remove( PLAYING );
				}
			} );
	};

	// `playing` does not bubble, but it can be caught on the way down.
	const onPlaying = ( { target }: Event ) => {
		const element = target as Element;
		// No `instanceof`: the canvas of the editor is another document, with
		// an `Element` of its own.
		if ( element.matches( selector ) ) {
			element.classList.add( PLAYING );
		}
	};

	const screenObserver =
		window.IntersectionObserver &&
		new window.IntersectionObserver( ( entries ) => {
			isOnScreen = entries[ entries.length - 1 ].isIntersecting;
			sync();
		} );
	screenObserver?.observe( swiperEl );

	const classObserver = new window.MutationObserver( sync );
	classObserver.observe( sliderContainer, { attributeFilter: [ 'class' ] } );

	swiperEl.addEventListener( 'playing', onPlaying, true );
	document.addEventListener( 'visibilitychange', sync );
	window.addEventListener( 'load', sync );
	const stopMotionListener = onReducedMotionChange( sync );

	sync();

	return {
		sync,
		destroy() {
			screenObserver?.disconnect();
			classObserver.disconnect();
			swiperEl.removeEventListener( 'playing', onPlaying, true );
			document.removeEventListener( 'visibilitychange', sync );
			window.removeEventListener( 'load', sync );
			stopMotionListener();
			bound?.off( SWIPER_EVENTS, sync );
			bound = null;
			swiperEl
				.querySelectorAll< HTMLVideoElement >( selector )
				.forEach( ( video ) => video.pause() );
		},
	};
};
