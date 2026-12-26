/* eslint-disable import/no-unresolved */
/**
 * The marquee on the page.
 *
 * It is saved as a standard slider. The class on the wrapper asks for the
 * marquee, and every visitor who did not ask for reduced motion gets it.
 */
import { dropSwiperHoverPause } from '@Carousel/hoverHold';
import { readLabels } from '@Carousel/labels';
import { applyMarquee, marqueeSpeedOf } from '@Carousel/marquee';
import { fillMarquee } from '@Carousel/marqueeFill';
import getMotionControl from '@Carousel/motionControl';
import type { SwiperElement } from '@Carousel/types';
import {
	onReducedMotionChange,
	prefersReducedMotion,
	type SwiperConstructor,
} from '@Utils/animation-utils';
import type { A11yOptions, SwiperOptions } from 'swiper/types';
import { fillsMarquee, mostInView } from './marquee';

const MARQUEE = 'is-mode-marquee';

/** Takes the copies out of a marquee that has some. */
const takeOut = new WeakMap< HTMLElement, () => void >();

const columnsOf = ( { breakpoints }: SwiperOptions ) =>
	Object.values( breakpoints ?? {} ).map(
		( { slidesPerView } ) => slidesPerView
	);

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
 * Leave a marquee the slider it was saved as when its row cannot be long enough.
 * Call it once, before the Swiper starts.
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
		! fillsMarquee( columnsOf( settings ), slideCount )
	) {
		sliderContainer.classList.remove( MARQUEE );
	}
};

/**
 * Turn the settings of a slider into those of its marquee, while motion is
 * allowed, and repeat its slides where there are too few. Call it right before
 * the Swiper is created.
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
	const track = sliderContainer.querySelector( '.swiper-wrapper' )!;
	takeOut.get( sliderContainer )?.();
	const slideCount = track.children.length;
	takeOut.set(
		sliderContainer,
		fillMarquee( track, mostInView( columnsOf( settings ) ) )
	);
	const [ Desktop, Tablet, Mobile ] = (
		sliderContainer.dataset.marqueeSpeed ?? ''
	).split( ' ' );
	const marquee = applyMarquee(
		settings,
		marqueeSpeedOf( { Desktop, Tablet, Mobile } )
	) as Settings;
	dropSwiperHoverPause( marquee, sliderContainer );
	if ( track.children.length > slideCount ) {
		// Swiper would count the copies: "1 / 10" for the first of five.
		marquee.a11y = {
			...( marquee.a11y as A11yOptions | undefined ),
			slideLabelMessage: (
				readLabels( sliderContainer ).slide ??
				'{{index}} / {{slidesLength}}'
			).replace( '{{slidesLength}}', String( slideCount ) ),
		};
	}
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
		const { realIndex } = swiper;
		swiper.destroy( true, true );
		takeOut.get( sliderContainer )?.();
		takeOut.delete( sliderContainer );
		// A copy stands for the slide it was made of.
		const slide =
			realIndex %
			swiperEl.querySelector( '.swiper-wrapper' )!.children.length;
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
