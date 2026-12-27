/**
 * Fills a centred row whose loop has too few slides.
 *
 * Such a row shows slides at both sides of the active one, so with five slides
 * in four columns there is nothing left to go around. The whole set of slides
 * is repeated. The numbers of the slides, the dots and the address go by the
 * slides themselves, and the slides in view are the originals where there is one
 * to take: the copies are for the eye only.
 */

import { canLoop } from './fitColumns';
import type { PaginationOptions, Swiper, SwiperOptions } from 'swiper/types';

/** With two slides the same one would stand at both sides. */
export const MIN_SLIDES = 3;

/** Enough for three slides in twelve columns, the most the settings offer. */
const MAX_COPIES = 6;

/** A slide with its place in the row as it is without the loop. */
interface Slide extends HTMLElement {
	swiperSlideIndex?: number;
}

/**
 * How many times the whole set of slides has to be repeated.
 *
 * @param columns    Slides in view on each device.
 * @param slideCount Number of slides.
 * @return 0 when the loop has enough slides, or cannot get enough.
 */
export const loopCopies = (
	columns: ( string | number | undefined )[],
	slideCount: number
): number => {
	if ( slideCount < MIN_SLIDES ) {
		return 0;
	}
	if (
		columns.every( ( column ) =>
			canLoop( column as number, slideCount, { centeredSlides: true } )
		)
	) {
		return 0;
	}
	// What Swiper asks for before it moves slides from one end to the other: an
	// odd number in view, and half of that number again.
	const most = Math.max(
		...columns.map( ( column ) =>
			Math.ceil( parseFloat( String( column ) ) )
		)
	);
	const inView = most + ( most % 2 === 0 ? 1 : 0 );
	const copies =
		Math.ceil( ( inView + Math.ceil( inView / 2 ) ) / slideCount ) - 1;
	return copies > MAX_COPIES ? 0 : copies;
};

/**
 * Put the originals where the visitor looks. A slide and its copy look the
 * same, so they can change places at rest. Then the slide in the middle, and
 * each other one in view, is one that a screen reader and the Tab key find.
 *
 * @param swiper     Swiper instance.
 * @param slideCount Number of slides without the copies.
 */
const bringOriginals = ( swiper: Swiper, slideCount: number ) => {
	const slides = [ ...swiper.slides ] as Slide[];
	// Swiper also moves once when it has put the slides back in their order, to
	// end a loop. That order has to stay.
	if ( ! slides[ 0 ]?.hasAttribute( 'data-swiper-slide-index' ) ) {
		return;
	}
	const nearest = slides
		.map( ( _, place ) => place )
		.sort(
			( a, b ) =>
				Math.abs( a - swiper.activeIndex ) -
				Math.abs( b - swiper.activeIndex )
		);
	// An element that is moved in the page loses the focus.
	const { ownerDocument } = swiper.el;
	const focused = ownerDocument.activeElement as HTMLElement | null;
	let isChanged = false;
	for ( let index = 0; index < slideCount; index++ ) {
		const original = slides.find(
			( { swiperSlideIndex } ) => swiperSlideIndex === index
		);
		const other =
			slides[
				nearest.find(
					( place ) =>
						slides[ place ].swiperSlideIndex! % slideCount === index
				)!
			];
		if ( original && other !== original ) {
			const mark = other.ownerDocument.createComment( '' );
			other.replaceWith( mark );
			original.replaceWith( other );
			mark.replaceWith( original );
			isChanged = true;
		}
	}
	if ( isChanged ) {
		swiper.recalcSlides();
		swiper.updateSlidesOffset();
		// Also places the slides of an effect. Swiper keeps its position mirrored
		// in a right-to-left page, and takes it as it is.
		swiper.setTranslate(
			swiper.translate * ( swiper.rtlTranslate ? -1 : 1 )
		);
		swiper.updateSlidesClasses();
		if (
			focused !== ownerDocument.activeElement &&
			swiper.el.contains( focused )
		) {
			// Swiper would go to the slide that gets it.
			const a11y = swiper.params.a11y as { scrollOnFocus?: boolean };
			const { scrollOnFocus } = a11y;
			a11y.scrollOnFocus = false;
			focused!.focus( { preventScroll: true } );
			a11y.scrollOnFocus = scrollOnFocus;
		}
	}
};

/**
 * Tell Swiper the places of the slides anew, for an editor that has moved, added
 * or removed some. Call it before the Swiper is destroyed, which puts them in
 * this order.
 *
 * @param swiper  Swiper instance with settings from withLoopCopies().
 * @param placeOf Returns the place of a slide, counted with the copies.
 */
export const setPlaces = (
	swiper: Swiper,
	placeOf: ( slide: HTMLElement ) => number
) =>
	swiper.slidesEl
		.querySelectorAll< Slide >( ':scope > .swiper-slide' )
		.forEach( ( slide ) => {
			slide.swiperSlideIndex = placeOf( slide );
		} );

/**
 * Settings for a row that has copies of its slides. Call it before the Swiper is
 * created. The copies stand after the slides.
 *
 * @param settings   Swiper settings.
 * @param slideCount Number of slides without the copies.
 * @return A copy of the settings.
 */
export const withLoopCopies = < Settings extends SwiperOptions >(
	settings: Settings,
	slideCount: number
): Settings => {
	const pagination = settings.pagination as PaginationOptions | undefined;
	return {
		...settings,
		...( pagination && {
			pagination: {
				...pagination,
				renderBullet: ( index: number, className: string ) =>
					index < slideCount
						? `<span class="${ className }"></span>`
						: '',
				formatFractionTotal: () => slideCount,
			},
		} ),
		on: {
			...settings.on,
			beforeInit: ( swiper: Swiper ) => {
				const slides = [
					...swiper.slidesEl.querySelectorAll< Slide >(
						':scope > .swiper-slide'
					),
				];
				// Swiper puts the slides back by this number, before it looks at
				// the attribute.
				slides.forEach( ( slide, place ) => {
					slide.swiperSlideIndex = place;
				} );
				// The original and not the first of its copies.
				swiper.getSlideIndexByData = ( index: number ) =>
					( swiper.slides as Slide[] ).findIndex(
						( { swiperSlideIndex } ) => swiperSlideIndex === index
					);
			},
			// Swiper has just counted all slides here.
			beforeLoopFix: ( swiper: Swiper ) =>
				( swiper.slides as Slide[] ).forEach( ( slide ) =>
					slide.setAttribute(
						'data-swiper-slide-index',
						String( slide.swiperSlideIndex! % slideCount )
					)
				),
			afterInit: ( swiper: Swiper ) =>
				bringOriginals( swiper, slideCount ),
			transitionEnd: ( swiper: Swiper ) =>
				bringOriginals( swiper, slideCount ),
			paginationUpdate: ( swiper: Swiper, element: HTMLElement ) => {
				const fill = element.querySelector< HTMLElement >(
					'.swiper-pagination-progressbar-fill'
				);
				if ( fill ) {
					fill.style.transform = `translate3d(0,0,0) scaleX(${
						( swiper.realIndex + 1 ) / slideCount
					}) scaleY(1)`;
				}
			},
			destroy: ( swiper: Swiper ) =>
				( swiper.slides as Slide[] ).forEach( ( slide ) => {
					delete slide.swiperSlideIndex;
				} ),
		},
	};
};
