import type { Swiper } from 'swiper/types';

const indexOf = ( slide: HTMLElement ) =>
	Number( slide.dataset.swiperSlideIndex );

/**
 * The slide under the pointer. A copy is inert, so events pass through it.
 *
 * @param swiper Swiper of the marquee.
 * @param x      Place of the pointer in the canvas.
 * @return Its number in the row, or -1.
 */
export const slideAt = ( swiper: Swiper, x: number ) => {
	const slide = swiper.slides.find( ( element ) => {
		const { left, right } = element.getBoundingClientRect();
		return x >= left && x < right;
	} );
	return slide ? indexOf( slide ) : -1;
};

/**
 * Put a slide in the place of its copy, in a marquee of the editor that stands
 * still. The row looks the same after it, and the slide has the buttons that
 * its copy does not have.
 *
 * It starts the row at another slide, as Swiper does at each step of a loop.
 *
 * @param swiper   Swiper of the marquee.
 * @param copy     Number of the copy in the row.
 * @param original Number of its slide.
 */
const showOriginal = ( swiper: Swiper, copy: number, original: number ) => {
	const { slides, slidesGrid, wrapperEl } = swiper;
	// Swiper mirrors its position in a right-to-left page.
	const offset = -swiper.translate * ( swiper.rtlTranslate ? -1 : 1 );
	const first = Math.max(
		0,
		slidesGrid.filter( ( place ) => place <= offset + 1 ).length - 1
	);
	const hiddenPart = offset - slidesGrid[ first ];
	const start =
		( indexOf( slides[ first ] ) - copy + original + slides.length ) %
		slides.length;

	const { ownerDocument } = wrapperEl;
	const focused = ownerDocument.activeElement as HTMLElement | null;
	const row = [ ...slides ].sort(
		( a, b ) =>
			( ( indexOf( a ) - start + slides.length ) % slides.length ) -
			( ( indexOf( b ) - start + slides.length ) % slides.length )
	);
	wrapperEl.append( ...row );
	swiper.update();
	swiper.slideTo( 0, 0, false, true );
	swiper.setTranslate( -hiddenPart );

	// A button that is moved in the page loses the focus. Swiper would go to
	// the slide that gets it.
	if (
		focused &&
		focused !== ownerDocument.activeElement &&
		wrapperEl.contains( focused )
	) {
		const a11y = swiper.params.a11y as { scrollOnFocus?: boolean };
		a11y.scrollOnFocus = false;
		focused.focus( { preventScroll: true } );
		a11y.scrollOnFocus = true;
	}
};

export default showOriginal;
