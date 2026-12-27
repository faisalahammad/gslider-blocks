/* eslint-disable import/no-unresolved */
/**
 * The marquee on the page.
 *
 * It is saved as a standard slider. The class on the wrapper asks for the
 * marquee, and every visitor who did not ask for reduced motion gets it.
 */
import { keepLoopFilled, makeRoomForSlide } from '@Carousel/autoWidth';
import { activeBreakpoint } from '@Carousel/fitColumns';
import { dropSwiperHoverPause } from '@Carousel/hoverHold';
import { readLabels } from '@Carousel/labels';
import { applyMarquee, marqueeSpeedOf } from '@Carousel/marquee';
import { fillMarquee, originalSlides } from '@Carousel/marqueeFill';
import { keepMarqueePace } from '@Carousel/marqueePace';
import getMotionControl from '@Carousel/motionControl';
import type { SwiperElement } from '@Carousel/types';
import {
	onReducedMotionChange,
	prefersReducedMotion,
	type SwiperConstructor,
} from '@Utils/animation-utils';
import type { A11yOptions, Swiper, SwiperOptions } from 'swiper/types';
import { fillsMarquee, marqueeCopies, widthOf } from './marquee';

const MARQUEE = 'is-mode-marquee';

/** Takes the copies out of a marquee that has some. */
const takeOut = new WeakMap< HTMLElement, () => void >();

const columnsOf = ( { breakpoints }: SwiperOptions ) =>
	Object.values( breakpoints ?? {} ).map(
		( { slidesPerView } ) => slidesPerView
	);

const trackOf = ( sliderContainer: HTMLElement ) =>
	sliderContainer.querySelector( '.swiper-wrapper' )!;

/**
 * Measure the row, also before Swiper starts.
 *
 * @param sliderContainer      Slider wrapper.
 * @param settings             Swiper settings.
 * @param settings.breakpoints
 * @return Nothing where the slides stand in columns now, or while the slider is
 *         not shown.
 */
const sizeOf = (
	sliderContainer: HTMLElement,
	{ breakpoints }: SwiperOptions
) => {
	const track = trackOf( sliderContainer );
	const slider = track.parentElement!.clientWidth;
	return slider &&
		activeBreakpoint( breakpoints, window.innerWidth ).slidesPerView ===
			'auto'
		? { row: widthOf( originalSlides( track ) ), slider }
		: undefined;
};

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
		! fillsMarquee(
			columnsOf( settings ),
			slideCount,
			sizeOf( sliderContainer, settings )
		)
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
	const track = trackOf( sliderContainer );
	const columns = columnsOf( settings );
	takeOut.get( sliderContainer )?.();
	const slideCount = track.children.length;
	takeOut.set(
		sliderContainer,
		fillMarquee(
			track,
			marqueeCopies(
				columns,
				slideCount,
				sizeOf( sliderContainer, settings )
			)
		)
	);
	const [ Desktop, Tablet, Mobile ] = (
		sliderContainer.dataset.marqueeSpeed ?? ''
	).split( ' ' );
	const marquee = applyMarquee(
		settings,
		marqueeSpeedOf( { Desktop, Tablet, Mobile } )
	) as Settings;
	dropSwiperHoverPause( marquee, sliderContainer );
	const hasNaturalWidth = columns.includes( 'auto' );
	if ( hasNaturalWidth ) {
		marquee.on = { ...marquee.on, beforeLoopFix: keepLoopFilled };
	}
	// A row of natural width can get copies later.
	if ( hasNaturalWidth || track.children.length > slideCount ) {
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
 * Keep the row of a marquee long enough and its speed even. A row of natural
 * width gets more copies when the slider becomes wider, or when an image whose
 * shape was not known turns out to be narrow. Call it right after the Swiper is
 * created. It does nothing for a slider that is no running marquee.
 *
 * @param swiper          Swiper instance.
 * @param sliderContainer Slider wrapper.
 */
export const keepMarqueeEven = (
	swiper: Swiper,
	sliderContainer: HTMLElement
) => {
	if ( ! takeOut.has( sliderContainer ) ) {
		return;
	}
	keepMarqueePace( swiper );
	const columns = columnsOf( swiper.params );
	if ( ! columns.includes( 'auto' ) ) {
		return;
	}
	makeRoomForSlide( swiper );

	const track = trackOf( sliderContainer );
	const fill = () => {
		if ( swiper.destroyed ) {
			return;
		}
		const slideCount = originalSlides( track ).length;
		const missing =
			marqueeCopies(
				columns,
				slideCount,
				sizeOf( sliderContainer, swiper.params )
			) +
			1 -
			track.children.length / slideCount;
		if ( missing < 1 ) {
			return;
		}
		const { realIndex } = swiper;
		const removeOthers = takeOut.get( sliderContainer )!;
		// Puts the slides back in their order, and the new ones go to the end.
		swiper.loopDestroy();
		const remove = fillMarquee( track, missing );
		takeOut.set( sliderContainer, () => {
			remove();
			removeOthers();
		} );
		// An older Swiper does it in updateSlides().
		swiper.recalcSlides?.();
		swiper.updateSlides();
		swiper.loopCreate( realIndex );
		swiper.slideToLoop( realIndex, 0, false );
	};
	// Both after Swiper measured the slides itself.
	swiper.on( 'resize', fill );
	swiper.el.addEventListener( 'load', fill, true );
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
