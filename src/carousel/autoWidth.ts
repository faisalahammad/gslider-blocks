/**
 * Slides of natural width: every slide has the height of the slider and the
 * width its image needs. The styles are in styles/_auto-width.scss.
 */

import type { Swiper, SwiperOptions } from 'swiper/types';
import type { Device, Responsive } from './types';

const DEVICES: Device[] = [ 'Desktop', 'Tablet', 'Mobile' ];

/** Whether the slides keep their natural width, for each device. */
type AutoWidth = Responsive< boolean >;

/**
 * The devices on which the slides keep their natural width.
 *
 * @param value Stored setting.
 * @return A boolean per device, or null while no device is on.
 */
export const autoWidthOf = (
	value?: Partial< AutoWidth > | null
): AutoWidth | null => {
	const autoWidth = {
		Desktop: value?.Desktop === true,
		Tablet: value?.Tablet === true,
		Mobile: value?.Mobile === true,
	};
	return DEVICES.some( ( device ) => autoWidth[ device ] ) ? autoWidth : null;
};

/**
 * Swiper's `slidesPerView` on one device.
 *
 * @param autoWidth From autoWidthOf().
 * @param device    `Desktop`, `Tablet` or `Mobile`.
 * @param columns   Columns of the device, returned as they are when it is off.
 * @return `auto` or the columns.
 */
export const perViewFor = < Columns >(
	autoWidth: AutoWidth | null,
	device: Device,
	columns: Columns
): Columns | 'auto' => ( autoWidth?.[ device ] ? 'auto' : columns );

/**
 * Classes of the wrapper, to append to its class string.
 *
 * @param autoWidth From autoWidthOf().
 * @return A class per device that is on, each after a space.
 */
export const autoWidthClasses = ( autoWidth: AutoWidth | null ): string =>
	DEVICES.filter( ( device ) => autoWidth?.[ device ] )
		.map( ( device ) => ` is-auto-width-${ device.toLowerCase() }` )
		.join( '' );

/**
 * Whether a row of natural width is long enough to loop: the slides and the
 * gaps between them take at least twice the width of the slider. No slide is
 * wider than the slider, so one is always left over then.
 *
 * A centred row never loops. Swiper puts a number of slides on each side of the
 * active one, not a width, which leaves an empty space beside narrow slides.
 *
 * It measures the elements, so it can be asked before Swiper starts, and again
 * after a resize.
 *
 * @param swiperEl                The `.swiper` element.
 * @param settings                Swiper settings.
 * @param settings.centeredSlides Whether slides are centred.
 * @return True when the slider can loop. Also while it is not shown, when there
 *         is nothing to measure.
 */
export const hasRoomToLoop = (
	swiperEl: HTMLElement,
	{ centeredSlides }: SwiperOptions = {}
): boolean => {
	if ( centeredSlides ) {
		return false;
	}
	const track = swiperEl.querySelector( '.swiper-wrapper' );
	// Where they are laid out, which no transform of an effect changes.
	const slides = Array.from(
		( track?.children ?? [] ) as Iterable< HTMLElement >
	);
	const start = Math.min( ...slides.map( ( slide ) => slide.offsetLeft ) );
	const end = Math.max(
		...slides.map( ( slide ) => slide.offsetLeft + slide.offsetWidth )
	);
	return end - start >= 2 * swiperEl.clientWidth;
};

/**
 * The most slides of natural width that fill the slider, from any slide on.
 *
 * @param widths Widths of the slides in their order.
 * @param gap    Space between two of them.
 * @param width  Width of the slider.
 * @return Number of slides, at least one.
 */
export const mostSlidesInView = (
	widths: number[],
	gap: number,
	width: number
): number =>
	Math.max(
		1,
		...widths.map( ( _, start ) => {
			let count = 1;
			let end = widths[ start ];
			// Only a slide that starts inside the slider counts.
			while ( end + gap < width && count < widths.length ) {
				end += gap + widths[ ( start + count ) % widths.length ];
				count++;
			}
			return count;
		} )
	);

/**
 * The largest number of slides that a row of natural width shows.
 *
 * @param swiper                 Swiper instance.
 * @param swiper.params
 * @param swiper.size
 * @param swiper.slidesSizesGrid
 */
const mostInView = ( { params, size, slidesSizesGrid }: Swiper ) =>
	mostSlidesInView(
		slidesSizesGrid,
		parseFloat( String( params.spaceBetween ) ) || 0,
		size
	);

/**
 * Keep enough slides after the active one while a row of natural width loops.
 * To be called on Swiper's `beforeLoopFix` event, from its start on.
 *
 * Swiper moves slides to the other end by the number in view now. After a wide
 * slide the next ones can be narrow. Then the row ends too early, and it stops
 * on the wide slide for good. With the largest number it works as with columns.
 *
 * @param swiper Swiper instance.
 */
export const keepLoopFilled = ( swiper?: Swiper ) => {
	// An older Swiper calls it without itself, and needs none of this: its loop
	// has copies of the slides.
	if ( swiper?.params.slidesPerView !== 'auto' ) {
		return;
	}
	// Swiper asks for the number once, right after the event.
	swiper.slidesPerViewDynamic = () => {
		delete ( swiper as Partial< Swiper > ).slidesPerViewDynamic;
		return mostInView( swiper );
	};
};

/**
 * Let a dot, a thumbnail or a link reach its slide while a row of natural width
 * loops.
 *
 * Swiper moves slides behind the one it goes to when too few follow it. It
 * counts how many are needed from the slide in view now. After a wide slide that
 * is too few for a narrow one, and the row stops at its end before it gets
 * there. So the slides are moved here, as Swiper does it with columns, and it
 * finds enough of them.
 *
 * @param swiper Swiper instance.
 */
export const makeRoomForSlide = ( swiper: Swiper ) => {
	const { slideToLoop } = swiper;
	// An older Swiper moves no slides, its loop has copies of them.
	if ( ! swiper.getSlideIndexByData ) {
		return;
	}
	swiper.slideToLoop = ( index = 0, ...rest ) => {
		const { destroyed, params } = swiper;
		if ( ! destroyed && params.loop && params.slidesPerView === 'auto' ) {
			const target = swiper.getSlideIndexByData( Number( index ) );
			if ( swiper.slides.length - target < mostInView( swiper ) ) {
				swiper.loopFix( {
					direction: 'next',
					activeSlideIndex: target + 1,
					slideRealIndex: swiper.realIndex,
				} );
			}
		}
		return slideToLoop.call( swiper, index, ...rest );
	};
};
