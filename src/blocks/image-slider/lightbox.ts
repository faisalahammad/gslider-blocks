/* eslint-disable import/no-unresolved */
import {
	LEGACY_GROUP_ATTRIBUTE,
	bindSliderLightbox,
	collectItems,
	getLightboxDevices,
} from '@Carousel/lightbox';
import { columnOf } from '@Carousel/gridColumns';
import { pauseAllEmbedVideos } from '@Carousel/embedVideo';
import { COPY_CLASS } from '@Carousel/marqueeFill';
import type { Device, SwiperElement } from '@Carousel/types';
import { onReducedMotionChange } from '@Utils/animation-utils';
import { syncVideoHold } from './autoplayHolds';
import { holdLoopingVideos } from './loopingVideos';
import { motionOf } from './runMarquee';

const LINK = `a[${ LEGACY_GROUP_ATTRIBUTE }]`;

const OPTIONS = {
	counter: true,
	caption: true,
	fullscreen: true,
	zoom: true,
	loop: true,
	thumbnails: true,
	slideshow: false,
	idle: true,
	// Without the scrollbar, a theme that uses 100vw changes its layout.
	scrollLock: 'contain',
};

/**
 * Where the row of thumbnails is open from the start. Elsewhere its button
 * opens it. The library keeps it closed in a low window by itself.
 */
const WIDE_WINDOW = '(min-width: 768px)';

/**
 * Whether the slide of a link shows its caption now. The link holds the
 * caption also with Show Caption off.
 *
 * @param link Lightbox link.
 * @return True when the caption can be seen in the slide.
 */
const showCaption = ( link: Element ) => {
	const box = link
		.closest( '.swiper-slide' )
		?.querySelector( '.gslider-image-slider-caption' );
	// The box of a button also shows without its text.
	const caption = box?.classList.contains( 'has-button' )
		? box.querySelector( '.gslider-image-slider-caption-text' )
		: box;
	return (
		!! caption &&
		link.ownerDocument.defaultView!.getComputedStyle( caption ).display !==
			'none'
	);
};

/**
 * Open the images and videos of a slider in ZenLightbox. Without the library
 * on the page every click stays as it is.
 *
 * @param sliderContainer  Slider wrapper.
 * @param getCurrentDevice Returns Desktop, Tablet or Mobile.
 * @return Null when the slider has no lightbox
 *                                    link or is bound already.
 */
export const bindImageLightbox = (
	sliderContainer: HTMLElement,
	getCurrentDevice: () => Device
) => {
	const swiperEl =
		sliderContainer.querySelector< SwiperElement >( '.swiper' );
	if ( ! swiperEl || ! sliderContainer.querySelector( LINK ) ) {
		return null;
	}

	/**
	 * Move the slider at once, without an animation.
	 *
	 * @param slide Number of the slide.
	 */
	const showSlide = ( slide: number ) => {
		const { swiper } = swiperEl;
		if ( swiper?.params.loop ) {
			swiper.slideToLoop( slide, 0 );
		} else {
			swiper?.slideTo( columnOf( swiper, slide ), 0 );
		}
	};
	// The slide the slider is to stand on. It can be seen behind the lightbox,
	// so it stands still until the lightbox closes.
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

	// The caller holds a slider that moves. One that reduced motion kept still
	// when the lightbox opened must not start behind it either.
	const motion = motionOf( swiperEl );
	let isOpen = false;
	onReducedMotionChange( ( reduceMotion ) => {
		if ( ! reduceMotion && isOpen && motion.hasMotion() ) {
			motion.hold( 'behind-lightbox' );
		}
	} );

	return bindSliderLightbox( sliderContainer, {
		linkSelector: LINK,
		getEntries: ( wrapper ) =>
			collectItems( wrapper, {
				linkSelector: LINK,
				embedSelector: '.gslider-embed-video',
				skipSelector: `.${ COPY_CLASS }`,
				showCaption,
			} ),
		isEnabled: () =>
			getLightboxDevices( sliderContainer ).includes(
				getCurrentDevice()
			),
		options: () => ( {
			...OPTIONS,
			thumbnailsOpen:
				sliderContainer.ownerDocument.defaultView!.matchMedia(
					WIDE_WINDOW
				).matches,
		} ),
		motion,
		onOpen: ( { slide } ) => {
			isOpen = true;
			holdLoopingVideos( sliderContainer, true );
			current = slide;
			stopFocusMove();
			// Nobody can see or stop a video behind the lightbox. The caller
			// holds the autoplay that starts here until the close.
			if ( swiperEl.swiper ) {
				pauseAllEmbedVideos( swiperEl.swiper );
				syncVideoHold( swiperEl );
			}
		},
		// Before the link gets the focus: a loop moves the slides in the page,
		// and a link that is moved loses it.
		onBeforeClose: ( { slide } ) => {
			// A change of the reduced motion setting made another Swiper.
			stopFocusMove();
			if ( slide !== current ) {
				current = slide;
				showSlide( slide );
			}
		},
		// A script of the page took the dialog away.
		onClose: ( { slide, opener } ) => {
			if ( slide !== current ) {
				current = slide;
				showSlide( slide );
				opener?.focus( { preventScroll: true } );
			}
			// The play button of a video that was started in the slider is hidden.
			// The browser may put the focus into that player, which would stop
			// the autoplay as a press on the player does.
			if ( opener?.hidden ) {
				const box = opener.parentElement!;
				box.tabIndex = -1;
				box.focus( { preventScroll: true } );
			}
			allowFocusMove();
			isOpen = false;
			holdLoopingVideos( sliderContainer, false );
			motion.release( 'behind-lightbox' );
		},
	} );
};
