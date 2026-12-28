/* eslint-disable import/no-unresolved */
import {
	LEGACY_GROUP_ATTRIBUTE,
	bindSliderLightbox,
	collectItems,
	getLightboxDevices,
} from '@Carousel/lightbox';
import {
	LIGHTBOX_OPTIONS,
	hasOpenThumbnails,
	keepSlide,
} from '@Carousel/lightboxSlide';
import { pauseAllEmbedVideos } from '@Carousel/embedVideo';
import { COPY_CLASS } from '@Carousel/marqueeFill';
import type { Device, SwiperElement } from '@Carousel/types';
import { onReducedMotionChange } from '@Utils/animation-utils';
import { syncVideoHold } from './autoplayHolds';
import { readLightboxOptions } from './lightboxOptions';
import { holdLoopingVideos } from './loopingVideos';
import { motionOf } from './runMarquee';

const LINK = `a[${ LEGACY_GROUP_ATTRIBUTE }]`;

/**
 * Whether the slide of a link shows its caption now. The link holds the
 * caption also with Show Caption off.
 *
 * @param link Lightbox link.
 * @return True when the caption can be seen in the slide.
 */
const isCaptionShown = ( link: Element ) => {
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

	const keeper = keepSlide( swiperEl );

	// The caller holds a slider that moves. One that reduced motion kept still
	// when the lightbox opened must not start behind it either.
	const motion = motionOf( swiperEl );
	let isOpen = false;
	onReducedMotionChange( ( reduceMotion ) => {
		if ( ! reduceMotion && isOpen && motion.hasMotion() ) {
			motion.hold( 'behind-lightbox' );
		}
	} );

	/** What the author chose for the current device. */
	const choices = () =>
		readLightboxOptions(
			sliderContainer.dataset.lightboxOptions,
			getCurrentDevice()
		);

	return bindSliderLightbox( sliderContainer, {
		linkSelector: LINK,
		getEntries: ( wrapper ) => {
			const { caption } = choices();
			return collectItems( wrapper, {
				linkSelector: LINK,
				embedSelector: '.gslider-embed-video',
				skipSelector: `.${ COPY_CLASS }`,
				showCaption: ( link ) =>
					caption ? caption === 'show' : isCaptionShown( link ),
			} );
		},
		isEnabled: () =>
			getLightboxDevices( sliderContainer ).includes(
				getCurrentDevice()
			),
		options: () => {
			// The captions are in the items.
			const { caption, ...switches } = choices();
			return {
				...LIGHTBOX_OPTIONS,
				closeOnSwipeDown: true,
				...switches,
				thumbnailsOpen: hasOpenThumbnails( sliderContainer ),
			};
		},
		motion,
		onOpen: ( { slide } ) => {
			isOpen = true;
			holdLoopingVideos( sliderContainer, true );
			keeper.open( slide );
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
			keeper.stopFocusMove();
			keeper.moveTo( slide );
		},
		// A script of the page took the dialog away.
		onClose: ( { slide, opener } ) => {
			if ( keeper.moveTo( slide ) ) {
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
			keeper.release();
			isOpen = false;
			holdLoopingVideos( sliderContainer, false );
			motion.release( 'behind-lightbox' );
		},
	} );
};
