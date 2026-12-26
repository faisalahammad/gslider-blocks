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
import { pauseAllEmbedVideos, syncEmbedVideos } from '@Carousel/embedVideo';
import { hasKeyboardFocus } from '@Carousel/focusHold';
import type { SwiperElement } from '@Carousel/types';
import type { Swiper } from 'swiper/types';
import { announceFocus } from './keyboard';
import { isMarqueeSlider, motionOf } from './runMarquee';

const REASON = 'video';

/**
 * Hold the autoplay for as long as a started video stops it.
 *
 * @param swiperEl The `.swiper` element.
 */
export const syncVideoHold = ( swiperEl: SwiperElement ) => {
	const motion = motionOf( swiperEl );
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
 * something else holds it at that moment, until a video file ends. Call it after
 * initEmbedVideos(), so its listeners run first.
 *
 * @param scope Selector of the block wrapper.
 */
export const initVideoHolds = ( scope: string ) => {
	const hold = ( player: Element ) => {
		const swiperEl = player?.closest< SwiperElement >( '.swiper' );
		if ( ! swiperEl ) {
			return;
		}
		if ( motionOf( swiperEl ).hasMotion() ) {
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

	const fileOf = ( { target }: Event ) =>
		target instanceof HTMLVideoElement &&
		target.matches( `${ scope } .gslider-embed-video video` )
			? target
			: null;

	// These events do not bubble, but the document sees them on their way down.
	document.addEventListener(
		'play',
		( event ) => {
			const video = fileOf( event );
			// Played again with its own controls. A video that left the view
			// meanwhile is paused by now.
			if ( video && ! video.paused ) {
				hold( video );
			}
		},
		true
	);
	document.addEventListener(
		'ended',
		( event ) => {
			const video = fileOf( event );
			const swiperEl = video?.closest< SwiperElement >( '.swiper' );
			if ( ! swiperEl?.dataset.embedAutoplayStopped ) {
				return;
			}
			delete swiperEl.dataset.embedAutoplayStopped;
			// A player that was started with the mouse may be used with the
			// keyboard by now, which sends no event.
			announceFocus( swiperEl.closest< HTMLElement >( scope )! );
			// Or the space bar would play it when its slide is out of view.
			if ( ! hasKeyboardFocus( video ) ) {
				video!.blur();
			}
			syncVideoHold( swiperEl );
		},
		true
	);
};

/**
 * Let the play button move a marquee on after a video. The video stopped the
 * row while it is in view, and without arrows it never leaves the view: the
 * button pauses it. Call it before initPlayPause() binds the button.
 *
 * @param sliderContainer Slider wrapper.
 * @param swiperEl        The `.swiper` element.
 */
export const pauseVideosOnPlay = (
	sliderContainer: HTMLElement,
	swiperEl: SwiperElement
) => {
	if ( ! isMarqueeSlider( sliderContainer ) ) {
		return;
	}
	sliderContainer.addEventListener(
		'click',
		( { target } ) => {
			if (
				( target as Element ).closest( '.gslider-play-pause' ) &&
				sliderContainer.classList.contains( 'is-paused' ) &&
				swiperEl.swiper
			) {
				pauseAllEmbedVideos( swiperEl.swiper );
				syncVideoHold( swiperEl );
			}
		},
		// The button itself starts the row.
		true
	);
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
		const isHeld = motionOf( el ).hasMotion();
		autoplay.running = true;

		if ( isHeld ) {
			autoplay.stop();
		} else if ( isHovered && swiper.params.autoplay?.pauseOnMouseEnter ) {
			( autoplay.pause as ( internal: boolean ) => void )( true );
		}
	} );
};

/**
 * Let the autoplay go on after a free drag.
 *
 * A drag clears its timer, and the slide change that follows sets a new one.
 * With Free Drag there may be none: after a flick against the end of the row,
 * or when the finger stops before it lifts. The mouse wheel moves the row freely
 * too.
 *
 * @param swiper Swiper instance, after guardAutoplay().
 */
export const keepAutoplayAfterDrag = ( swiper: Swiper ) => {
	const { autoplay } = swiper;
	const goOn = () => {
		if ( ! swiper.destroyed && autoplay.running ) {
			autoplay.paused = false;
			// guardAutoplay() pauses it again under the mouse.
			autoplay.start();
		}
	};
	// Swiper waits for the end of a movement, and with a loop it refuses every
	// further step until then.
	const endMovement = () => {
		if ( swiper.animating ) {
			swiper.wrapperEl.dispatchEvent( new Event( 'transitionend' ) );
		}
	};
	swiper.on( 'scroll', () => {
		// The wheel cuts a slide change off.
		endMovement();
		goOn();
	} );

	let hasMoved = false;
	swiper.on( 'touchStart', () => {
		hasMoved = false;
	} );
	swiper.on( 'sliderFirstMove', () => {
		hasMoved = true;
	} );
	swiper.on( 'touchEnd', () => {
		if ( ! hasMoved ) {
			return;
		}
		// Swiper ends the drag after this event.
		setTimeout( () => {
			if ( swiper.destroyed ) {
				return;
			}
			// A flick at the end of the row: there is nowhere to glide.
			if ( Math.abs( swiper.getTranslate() - swiper.translate ) < 1 ) {
				endMovement();
			}
			if ( swiper.animating ) {
				swiper.once( 'transitionEnd', goOn );
			} else {
				goOn();
			}
		} );
	} );
};
