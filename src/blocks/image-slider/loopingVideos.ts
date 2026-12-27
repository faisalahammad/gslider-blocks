/* eslint-disable import/no-unresolved */
/**
 * The muted, looping videos of an Image Slider. They stand still behind the
 * open lightbox, and do not play where the author or the visitor does not want
 * the file to load.
 */
import { initAutoplayVideos, prefersSaveData } from '@Carousel/autoplayVideo';
import type { Device, SwiperElement } from '@Carousel/types';
import { putCaptionsAtTop } from '@Carousel/videoCaptions';
import { onReducedMotionChange } from '@Utils/animation-utils';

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
 * Whether the videos of a slider may load on this device, for this visitor.
 *
 * @param sliderContainer         Slider wrapper.
 * @param sliderContainer.dataset
 * @param device                  The current device.
 * @return False where only the image shows.
 */
const mayLoad = ( { dataset }: HTMLElement, device: Device ) =>
	( dataset.autoplayVideoDevices === undefined ||
		dataset.autoplayVideoDevices.split( ' ' ).includes( device ) ) &&
	( dataset.autoplayVideoSaveData === 'ignore' || ! prefersSaveData() );

/**
 * How far an arrow in the upper third reaches down, as the upper arrow of a
 * vertical slider does.
 *
 * @param sliderContainer Slider wrapper.
 * @param swiperEl        The `.swiper` element.
 * @return Percent of the height of the slider, 0 without such an arrow.
 */
const arrowDepth = (
	sliderContainer: HTMLElement,
	swiperEl: HTMLElement
): number => {
	const { top, height } = swiperEl.getBoundingClientRect();
	return Math.max(
		0,
		...[
			...sliderContainer.querySelectorAll(
				'.swiper-button-prev, .swiper-button-next'
			),
		].map( ( arrow ) => {
			const box = arrow.getBoundingClientRect();
			return box.height && box.top - top < height / 3
				? Math.ceil( ( ( box.bottom - top ) / height ) * 100 )
				: 0;
		} )
	);
};

/**
 * Play the looping videos of a slider, once for each slider. Only with the
 * play/pause button, because a visitor has to be able to stop them. Where no
 * video may load and the slides do not move either, the button is hidden.
 *
 * Call it after registerReducedMotionSwiper().
 *
 * @param sliderContainer  Slider wrapper.
 * @param swiperEl         The `.swiper` element.
 * @param getCurrentDevice Name of the current device.
 */
export const initLoopingVideos = (
	sliderContainer: HTMLElement,
	swiperEl: SwiperElement,
	getCurrentDevice: () => Device
) => {
	if (
		players.has( sliderContainer ) ||
		! hasLoopingVideo( sliderContainer ) ||
		! sliderContainer.querySelector( '.gslider-play-pause' )
	) {
		return;
	}
	if ( ! sliderContainer.matches( '.is-caption-below, .is-caption-split' ) ) {
		// The caption of the slide lies where the video prints its own.
		sliderContainer
			.querySelectorAll< HTMLTrackElement >( `${ VIDEO } track` )
			.forEach( ( track ) => {
				if (
					track
						.closest( '.swiper-slide' )
						?.querySelector( '.gslider-image-slider-caption' )
				) {
					putCaptionsAtTop( track, () =>
						arrowDepth( sliderContainer, swiperEl )
					);
				}
			} );
	}

	const player = { isHeld: false, sync: () => {} };
	players.set( sliderContainer, player );
	player.sync = initAutoplayVideos( sliderContainer, swiperEl, {
		allow: () =>
			! player.isHeld && mayLoad( sliderContainer, getCurrentDevice() ),
	} ).sync;

	const update = () => {
		const isSkipped = ! mayLoad( sliderContainer, getCurrentDevice() );
		sliderContainer.classList.toggle(
			'is-motionless',
			isSkipped && ! swiperEl.swiper?.params.autoplay
		);
		player.sync();
		if ( isSkipped ) {
			// The image, and not the frame a video stopped at.
			sliderContainer
				.querySelectorAll( VIDEO )
				.forEach( ( video ) => video.classList.remove( 'is-playing' ) );
		}
	};
	update();
	// Not the event of Swiper: a slider of fixed width has none.
	window.addEventListener( 'resize', update );
	// The Swiper is created again, with its autoplay.
	onReducedMotionChange( update );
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
