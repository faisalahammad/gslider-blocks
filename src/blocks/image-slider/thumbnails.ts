import { createThumbsNav } from '@Carousel/thumbsNav';
import {
	onReducedMotionChange,
	prefersReducedMotion,
} from '@Utils/animation-utils';
import type { Swiper, SwiperOptions } from 'swiper/types';

type Thumbnails = ReturnType< typeof createThumbsNav >;
type StripSettings = Pick< SwiperOptions, 'breakpoints' | 'direction' >;

/**
 * Add the direction the strip starts with. Swiper has it from the breakpoint
 * too late: by then it knows how to move on a right-to-left page.
 *
 * @param settings Saved settings of the strip.
 * @return The settings.
 */
const withDirection = ( settings: StripSettings ): StripSettings => ( {
	...settings,
	direction: Object.entries( settings.breakpoints ?? {} )
		.filter( ( [ minWidth ] ) => window.innerWidth >= Number( minWidth ) )
		.pop()?.[ 1 ].direction,
} );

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
			withDirection( JSON.parse( strip.dataset.thumbsSettings || '{}' ) )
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
