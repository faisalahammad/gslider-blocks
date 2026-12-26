import { createThumbsNav } from '@Carousel/thumbsNav';
import {
	onReducedMotionChange,
	prefersReducedMotion,
} from '@Utils/animation-utils';
import type { Swiper, SwiperOptions } from 'swiper/types';

type Thumbnails = ReturnType< typeof createThumbsNav >;

const strips = new WeakMap< HTMLElement, Thumbnails >();

/**
 * The thumbnail strip of a slider. It is made once and stays when the slider
 * is created again.
 *
 * @param sliderContainer Slider wrapper.
 * @param SwiperClass     Swiper constructor.
 * @return The strip, or null for a slider without one.
 */
const getThumbnails = (
	sliderContainer: HTMLElement,
	SwiperClass: new ( element: HTMLElement, options: SwiperOptions ) => Swiper
): Thumbnails => {
	const known = strips.get( sliderContainer );
	if ( known !== undefined ) {
		return known;
	}

	const strip = sliderContainer.querySelector< HTMLElement >(
		':scope > .gslider-post-thumbs'
	);
	const thumbnails =
		strip &&
		createThumbsNav(
			SwiperClass,
			strip,
			JSON.parse( strip.dataset.thumbsSettings || '{}' )
		);
	strips.set( sliderContainer, thumbnails );

	if ( thumbnails ) {
		const { params } = thumbnails.swiper;
		const { speed } = params;
		const setSpeed = ( reduceMotion: boolean ) => {
			params.speed = reduceMotion ? 0 : speed;
		};
		setSpeed( prefersReducedMotion() );
		onReducedMotionChange( setSpeed );
	}
	return thumbnails;
};

export default getThumbnails;
