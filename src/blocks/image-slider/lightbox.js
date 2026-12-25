/* eslint-disable import/no-unresolved */
import {
	LEGACY_GROUP_ATTRIBUTE,
	bindSliderLightbox,
	collectItems,
	getLightboxDevices,
} from '@Carousel/lightbox';
import getMotionControl from '@Carousel/motionControl';

const LINK = `a[${ LEGACY_GROUP_ATTRIBUTE }]`;

const OPTIONS = {
	counter: true,
	caption: true,
	fullscreen: true,
	zoom: true,
	loop: true,
	thumbnails: false,
	slideshow: false,
	idle: false,
};

/**
 * Whether the slide of a link shows its caption now. The link holds the
 * caption also with Show Caption off.
 *
 * @param {Element} link Lightbox link.
 * @return {boolean} True when the caption can be seen in the slide.
 */
const showCaption = ( link ) => {
	const caption = link
		.closest( '.swiper-slide' )
		?.querySelector( '.gslider-image-slider-caption' );
	return (
		!! caption &&
		link.ownerDocument.defaultView.getComputedStyle( caption ).display !==
			'none'
	);
};

/**
 * Open the images and videos of a slider in ZenLightbox. Without the library
 * on the page every click stays as it is.
 *
 * @param {HTMLElement} sliderContainer  Slider wrapper.
 * @param {Function}    getCurrentDevice Returns Desktop, Tablet or Mobile.
 * @return {{destroy: Function}|null} Null when the slider has no lightbox
 *                                    link or is bound already.
 */
export const bindImageLightbox = ( sliderContainer, getCurrentDevice ) => {
	const swiperEl = sliderContainer.querySelector( '.swiper' );
	if ( ! swiperEl || ! sliderContainer.querySelector( LINK ) ) {
		return null;
	}

	return bindSliderLightbox( sliderContainer, {
		linkSelector: LINK,
		getEntries: ( wrapper ) =>
			collectItems( wrapper, {
				linkSelector: LINK,
				embedSelector: '.gslider-embed-video',
				showCaption,
			} ),
		isEnabled: () =>
			getLightboxDevices( sliderContainer ).includes(
				getCurrentDevice()
			),
		options: OPTIONS,
		motion: getMotionControl( swiperEl, false ),
		onChange: ( { slide } ) => {
			const { swiper } = swiperEl;
			if ( swiper?.params.loop ) {
				swiper.slideToLoop( slide, 0 );
			} else {
				swiper?.slideTo( slide, 0 );
			}
		},
	} );
};
