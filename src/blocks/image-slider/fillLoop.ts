import { autoWidthOf } from '@Carousel/autoWidth';
import { readLabels } from '@Carousel/labels';
import { loopCopies, MIN_SLIDES, withLoopCopies } from '@Carousel/loopFill';
import { fillMarquee, originalSlides } from '@Carousel/marqueeFill';
import type { SwiperElement } from '@Carousel/types';
import type { A11yOptions, SwiperOptions } from 'swiper/types';
import { usesFreeDrag } from './freeDrag';
import { isLineup, LINEUP } from './lineup';
import { isMarquee } from './marquee';
import { columnsToFill, isRing, RING } from './ring';
import { hasSlowZoom } from './slowZoom';
import { isTaper, TAPER } from './taper';
import type { ImageSliderAttributes } from './types';
import { isUnfold } from './unfold';
import { isVertical } from './vertical';
import visibleSlides from './visibleSlides';

/** The class that asks for it on the page. */
export const FILL_LOOP = 'has-filled-loop';

/**
 * Whether the images can be repeated for the loop. Only in a centred row, or in
 * one with a front picture: any other one is full without a loop too. A slide
 * that plays, or that zooms while it is in the middle, cannot change places with
 * its copy. With Free Drag the row rests between two places.
 *
 * @param attributes Block attributes.
 * @return True where the setting has an effect.
 */
export const canFillLoop = ( attributes: ImageSliderAttributes ): boolean => {
	const { carouselAutoWidth, carouselEffect, centeredSlides, images } =
		attributes;
	return (
		!! attributes.infiniteLoop &&
		( !! centeredSlides ||
			isRing( attributes ) ||
			isLineup( attributes ) ||
			isTaper( attributes ) ) &&
		[ 'slide', 'coverflow', RING, LINEUP, TAPER ].includes(
			carouselEffect
		) &&
		! autoWidthOf( carouselAutoWidth ) &&
		! isVertical( attributes ) &&
		! isMarquee( attributes ) &&
		! isUnfold( attributes ) &&
		! usesFreeDrag( attributes ) &&
		! hasSlowZoom( attributes ) &&
		! images.some( ( { videoSource } ) => videoSource )
	);
};

/**
 * Whether the page repeats the images where the loop has too few.
 *
 * @param attributes Block attributes.
 */
export const fillsLoop = ( attributes: ImageSliderAttributes ): boolean =>
	attributes.fillLoop === true &&
	canFillLoop( attributes ) &&
	visibleSlides( attributes.images ).length >= MIN_SLIDES;

/**
 * Repeat the slides on the page where the loop has too few of them. Call it
 * before the settings are fitted to the number of slides.
 *
 * @param settings Swiper settings.
 * @param swiperEl The `.swiper` element.
 * @return The same object where nothing is repeated.
 */
export const withFilledLoop = < Settings extends SwiperOptions >(
	settings: Settings,
	swiperEl: SwiperElement
): Settings => {
	const track = swiperEl.querySelector( '.swiper-wrapper' );
	if ( ! track || ! swiperEl.closest( `.${ FILL_LOOP }` ) ) {
		return settings;
	}
	const slideCount = originalSlides( track ).length;
	const times = loopCopies(
		columnsToFill(
			settings.effect,
			Object.values( settings.breakpoints ?? {} ).map(
				( { slidesPerView } ) => slidesPerView
			)
		),
		slideCount
	);
	if ( ! times ) {
		return settings;
	}
	// The Swiper of another motion setting left them in the page.
	if ( track.children.length === slideCount ) {
		fillMarquee( track, times );
	}
	const filled = withLoopCopies( settings, slideCount );
	// Swiper would count the copies: "1 / 10" for the first of five.
	filled.a11y = {
		...( filled.a11y as A11yOptions | undefined ),
		slideLabelMessage: (
			readLabels( swiperEl.closest( `.${ FILL_LOOP }` )! ).slide ??
			'{{index}} / {{slidesLength}}'
		).replace( '{{slidesLength}}', String( slideCount ) ),
	};
	return filled;
};
