/**
 * Vertical position of centred navigation arrows.
 *
 * Swiper places its arrows at `--swiper-navigation-top-offset` (50% by
 * default). In the Minimal, Timeline and Newsroom layouts, which put the image
 * at the top of the card, 50% of the block is far below the image, so the
 * arrows are placed level with the image centre instead. The Classic layout
 * (Classic Card preset) keeps them in the middle of the card.
 */

/** Custom property Swiper's stylesheet reads the arrows' `top` from. */
export const ARROW_OFFSET_PROPERTY = '--swiper-navigation-top-offset';

/** Layouts whose centred arrows line up with the image at the top of the card. */
const IMAGE_ON_TOP_LAYOUTS =
	'.is-layout-minimal, .is-layout-timeline, .is-layout-newsroom';

/**
 * Distance from the top of `ancestor` to the top of `element`, read from the
 * layout tree so a transform on a card (hover lift, entrance animation) does
 * not change it.
 *
 * @param element  Element to locate.
 * @param ancestor Positioned ancestor to measure from.
 * @return Offset in pixels, or null when `ancestor` does not contain the element's offset chain.
 */
const offsetTopWithin = ( element: HTMLElement, ancestor: HTMLElement ) => {
	let top = 0;
	let node: HTMLElement | null = element;
	while ( node && node !== ancestor ) {
		top += node.offsetTop;
		node = node.offsetParent as HTMLElement | null;
		// offsetTop starts at the offset parent's padding edge, so the border
		// of every offset parent passed on the way has to be added.
		if ( node && node !== ancestor ) {
			top += node.clientTop;
		}
	}
	return node === ancestor ? top : null;
};

/**
 * The `top` value that puts centred arrows level with the card image.
 *
 * @param wrapper       The block wrapper.
 * @param imageSelector Selector of the card image. Without one
 *                      the arrows keep Swiper's 50%.
 * @return A pixel length, or an empty string to keep Swiper's 50%.
 */
export const getArrowOffset = (
	wrapper: HTMLElement | null,
	imageSelector?: string
) => {
	// Images share one height only in equal-height cards, and only centred
	// arrows are positioned by this offset.
	// A vertical carousel puts its centred arrows above and below the slides.
	if (
		! imageSelector ||
		! wrapper?.matches( IMAGE_ON_TOP_LAYOUTS ) ||
		wrapper.classList.contains( 'is-direction-vertical' ) ||
		! wrapper.classList.contains( 'center' ) ||
		! wrapper.classList.contains( 'has-equal-height' )
	) {
		return '';
	}
	const track = wrapper.querySelector(
		'.swiper:not(.gslider-newsroom-queue)'
	);
	const arrow = wrapper.querySelector< HTMLElement >(
		'.swiper-button-prev, .swiper-button-next'
	);
	const images = [
		...( track?.querySelectorAll< HTMLElement >( imageSelector ) || [] ),
	].filter( ( candidate ) => candidate.offsetHeight > 0 );
	// The arrows are positioned inside their offset parent, which is the
	// wrapper, the `.swiper`, or the arrow container, so both are measured
	// from the wrapper.
	const parent = arrow?.offsetParent as HTMLElement | null | undefined;
	if ( ! parent || ! images.length ) {
		return '';
	}
	const centres = images.map( ( image ) => {
		const top = offsetTopWithin( image, wrapper );
		return top === null ? null : top + image.offsetHeight / 2;
	} );
	// The arrows' `top` counts from the padding edge of their offset parent.
	const parentOffset =
		parent === wrapper ? 0 : offsetTopWithin( parent, wrapper );
	// One offset serves every card, so the images have to share a centre. A
	// content order with the title above the image gives each card its own.
	if (
		parentOffset === null ||
		centres.includes( null ) ||
		Math.max( ...( centres as number[] ) ) -
			Math.min( ...( centres as number[] ) ) >
			1
	) {
		return '';
	}
	const parentTop = parent === wrapper ? 0 : parentOffset + parent.clientTop;
	// The block stylesheet hangs a centred arrow on its `top` by its middle.
	return `${ Math.round( centres[ 0 ]! - parentTop ) }px`;
};

/**
 * Report the arrow offset now and whenever something it depends on changes:
 * the size of the block or of an image, and the wrapper's classes (equal
 * height, arrow position and layout are classes).
 *
 * @param wrapper       The block wrapper.
 * @param imageSelector Selector of the card image. Without one
 *                      nothing is watched or reported.
 * @param onChange      Called with the current offset; it may repeat.
 * @return Stops watching.
 */
export const watchArrowOffset = (
	wrapper: HTMLElement | null,
	imageSelector: string | undefined,
	onChange: ( offset: string ) => void
) => {
	// The wrapper can live in the editor's canvas iframe, so use its window.
	const view = wrapper?.ownerDocument.defaultView;
	if ( ! imageSelector || ! view?.ResizeObserver ) {
		return () => {};
	}
	// No cache here: the editor also sets the offset from its own effect, and
	// a remembered value would hide a change back to it.
	const report = () => onChange( getArrowOffset( wrapper, imageSelector ) );
	const sizeObserver = new view.ResizeObserver( report );
	sizeObserver.observe( wrapper! );
	wrapper!
		.querySelectorAll( imageSelector )
		.forEach( ( image ) => sizeObserver.observe( image ) );
	const classObserver = view.MutationObserver
		? new view.MutationObserver( report )
		: null;
	classObserver?.observe( wrapper!, {
		attributes: true,
		attributeFilter: [ 'class' ],
	} );
	report();
	return () => {
		sizeObserver.disconnect();
		classObserver?.disconnect();
	};
};
