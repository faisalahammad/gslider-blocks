/* eslint-disable import/no-unresolved */
/**
 * The marquee on the page.
 *
 * It is saved as a standard slider. The class on the wrapper asks for the
 * marquee, and every visitor who did not ask for reduced motion gets it.
 */
import { dropSwiperHoverPause } from '@Carousel/hoverHold';
import { applyMarquee, marqueeSpeedOf } from '@Carousel/marquee';
import getMotionControl from '@Carousel/motionControl';
import type { SwiperElement } from '@Carousel/types';
import {
	onReducedMotionChange,
	prefersReducedMotion,
	type SwiperConstructor,
} from '@Utils/animation-utils';
import type { SwiperOptions } from 'swiper/types';
import { fillsMarquee } from './marquee';

const MARQUEE = 'is-mode-marquee';

/**
 * Whether a slider is a marquee, also while reduced motion keeps it still.
 *
 * @param sliderContainer Slider wrapper.
 * @return True for a marquee.
 */
export const isMarqueeSlider = ( sliderContainer: Element | null ) =>
	!! sliderContainer?.classList.contains( MARQUEE );

/**
 * The motion control of a slider. The first call for an element decides how its
 * slider stops, so every call of this block comes through here.
 *
 * @param swiperEl The `.swiper` element.
 * @return Motion control.
 */
export const motionOf = ( swiperEl: SwiperElement ) =>
	getMotionControl(
		swiperEl,
		isMarqueeSlider( swiperEl.closest( '.gslider-image-slider-wrapper' ) )
	);

/**
 * Leave a marquee the slider it was saved as when it has too few slides: at the
 * end of the row there would be a hole. Call it once, before the Swiper starts.
 *
 * @param sliderContainer Slider wrapper.
 * @param settings        Saved Swiper settings.
 * @param slideCount      Number of slides.
 */
export const checkMarquee = (
	sliderContainer: HTMLElement,
	settings: SwiperOptions,
	slideCount: number
) => {
	if (
		isMarqueeSlider( sliderContainer ) &&
		! fillsMarquee(
			Object.values( settings.breakpoints ?? {} ).map(
				( { slidesPerView } ) => slidesPerView
			),
			slideCount
		)
	) {
		sliderContainer.classList.remove( MARQUEE );
	}
};

/**
 * Turn the settings of a slider into those of its marquee, while motion is
 * allowed.
 *
 * @param settings        Swiper settings.
 * @param sliderContainer Slider wrapper.
 * @return The same object where no marquee runs.
 */
export const withRunningMarquee = < Settings extends SwiperOptions >(
	settings: Settings,
	sliderContainer: HTMLElement
): Settings => {
	if ( ! isMarqueeSlider( sliderContainer ) || prefersReducedMotion() ) {
		return settings;
	}
	const [ Desktop, Tablet, Mobile ] = (
		sliderContainer.dataset.marqueeSpeed ?? ''
	).split( ' ' );
	const marquee = applyMarquee(
		settings,
		marqueeSpeedOf( { Desktop, Tablet, Mobile } )
	) as Settings;
	dropSwiperHoverPause( marquee, sliderContainer );
	return marquee;
};

/**
 * Give a visitor who turns reduced motion on the standard slider. The shared
 * code only stops the running one, which would leave a row without arrows, dots
 * and swipe. Call it right after registerReducedMotionSwiper(), which brings
 * the marquee back, and before the code that looks for the new Swiper.
 *
 * @param sliderContainer Slider wrapper.
 * @param swiperEl        The `.swiper` element.
 * @param SwiperClass     Constructor for the saved settings.
 */
export const stopMarqueeForReducedMotion = (
	sliderContainer: HTMLElement,
	swiperEl: SwiperElement,
	SwiperClass: SwiperConstructor
) => {
	if ( ! isMarqueeSlider( sliderContainer ) ) {
		return;
	}
	onReducedMotionChange( ( reduceMotion ) => {
		const { swiper } = swiperEl;
		if ( ! reduceMotion || ! swiper || swiper.destroyed ) {
			return;
		}
		// The holds stopped a row that is gone.
		motionOf( swiperEl ).reset();
		const slide = swiper.realIndex;
		swiper.destroy( true, true );
		// Swiper leaves them behind. They hide arrows and dots inside it.
		swiperEl.classList.remove(
			'swiper-navigation-disabled',
			'swiper-pagination-disabled'
		);
		const standard = new SwiperClass(
			swiperEl,
			JSON.parse( sliderContainer.dataset.swiperSettings! )
		);
		if ( standard.params.loop ) {
			standard.slideToLoop( slide, 0, false );
		} else {
			standard.slideTo( slide, 0, false );
		}
	} );
};
