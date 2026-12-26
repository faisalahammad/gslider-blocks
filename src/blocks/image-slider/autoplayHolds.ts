/* eslint-disable import/no-unresolved */
/**
 * Lets the reasons to hold the autoplay of a slider work together.
 *
 * Keyboard focus, the lightbox and the like hold it through the shared motion
 * control, which starts it when the last hold ends. Two things do not go
 * through it: a video that plays, and the pointer on a slider with Pause on
 * Hover. Without this, a video would lose its slide when the focus leaves,
 * and a slide change would start a slider that has the focus.
 */
import { syncEmbedVideos } from '@Carousel/embedVideo';
import getMotionControl from '@Carousel/motionControl';
import type { SwiperElement } from '@Carousel/types';
import type { Swiper } from 'swiper/types';

const REASON = 'video';

/**
 * Hold the autoplay for as long as a started video stops it.
 *
 * @param swiperEl The `.swiper` element.
 */
export const syncVideoHold = ( swiperEl: SwiperElement ) => {
	const motion = getMotionControl( swiperEl, false );
	if ( swiperEl.dataset.embedAutoplayStopped ) {
		motion.hold( REASON );
	} else {
		motion.release( REASON );
	}
};

/**
 * Pause the videos that left the view, and end their hold.
 *
 * @param swiper Swiper instance.
 */
export const syncVideos = ( swiper: Swiper ) => {
	syncEmbedVideos( swiper );
	syncVideoHold( swiper.el );
};

/**
 * Hold the autoplay for videos started inside one kind of wrapper, also when
 * something else holds it at that moment. Call it after initEmbedVideos(), so
 * its listeners run first.
 *
 * @param scope Selector of the block wrapper.
 */
export const initVideoHolds = ( scope: string ) => {
	const hold = ( player: Element ) => {
		const swiperEl = player?.closest< SwiperElement >( '.swiper' );
		if ( ! swiperEl ) {
			return;
		}
		if ( getMotionControl( swiperEl, false ).hasMotion() ) {
			swiperEl.dataset.embedAutoplayStopped = 'true';
		}
		syncVideoHold( swiperEl );
	};

	document.addEventListener( 'click', ( { target } ) => {
		const button = ( target as Element ).closest< HTMLElement >(
			`${ scope } .gslider-embed-video-play`
		);
		// Hidden once the player is there.
		if ( button?.hidden ) {
			hold( button );
		}
	} );
	window.addEventListener( 'blur', () => {
		setTimeout( () => {
			const { activeElement } = document;
			if (
				activeElement?.matches(
					`${ scope } .gslider-embed-video iframe`
				)
			) {
				hold( activeElement );
			}
		} );
	} );
};

/**
 * Keep the autoplay still when it is started while something holds it.
 *
 * @param swiper Swiper instance.
 */
export const guardAutoplay = ( swiper: Swiper ) => {
	const { autoplay, el } = swiper;
	let isHovered = false;

	// As Swiper does: a finger has no hover.
	el.addEventListener( 'pointerenter', ( { pointerType } ) => {
		isHovered = pointerType === 'mouse';
	} );
	el.addEventListener( 'pointerleave', () => {
		isHovered = false;
	} );

	swiper.on( 'autoplayStart', () => {
		if ( ! el.dataset.embedAutoplayStopped ) {
			syncVideoHold( el );
		}

		// Without its own motion, only a hold counts.
		autoplay.running = false;
		const isHeld = getMotionControl( el, false ).hasMotion();
		autoplay.running = true;

		if ( isHeld ) {
			autoplay.stop();
		} else if ( isHovered && swiper.params.autoplay?.pauseOnMouseEnter ) {
			( autoplay.pause as ( internal: boolean ) => void )( true );
		}
	} );
};
