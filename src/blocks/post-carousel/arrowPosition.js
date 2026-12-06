/**
 * Vertical position of centred navigation arrows.
 *
 * Swiper places its arrows at `--swiper-navigation-top-offset` (50% by
 * default). In the layouts that put the image at the top of the card, 50% of
 * the block is far below the image, so the arrows are placed level with the
 * image centre instead.
 */

/** Custom property Swiper's stylesheet reads the arrows' `top` from. */
export const ARROW_OFFSET_PROPERTY = '--swiper-navigation-top-offset';

/** Layouts whose card starts with the image, above the text. */
const IMAGE_ON_TOP_LAYOUTS =
	'.is-layout-classic, .is-layout-minimal, .is-layout-timeline, .is-layout-newsroom';

/**
 * Distance from the top of `ancestor` to the top of `element`, read from the
 * layout tree so a transform on a card (hover lift, entrance animation) does
 * not change it.
 *
 * @param {HTMLElement} element  Element to locate.
 * @param {HTMLElement} ancestor Positioned ancestor to measure from.
 * @return {number|null} Offset in pixels, or null when `ancestor` does not contain the element's offset chain.
 */
const offsetTopWithin = ( element, ancestor ) => {
	let top = 0;
	let node = element;
	while ( node && node !== ancestor ) {
		top += node.offsetTop;
		node = node.offsetParent;
	}
	return node === ancestor ? top : null;
};

/**
 * The `top` value that puts centred arrows level with the card image.
 *
 * @param {HTMLElement} wrapper The block wrapper.
 * @return {string} A pixel length, or an empty string to keep Swiper's 50%.
 */
export const getArrowOffset = ( wrapper ) => {
	// Images share one height only in equal-height cards, and only centred
	// arrows are positioned by this offset.
	if (
		! wrapper?.matches( IMAGE_ON_TOP_LAYOUTS ) ||
		! wrapper.classList.contains( 'center' ) ||
		! wrapper.classList.contains( 'has-equal-height' )
	) {
		return '';
	}
	const track = wrapper.querySelector(
		'.swiper:not(.gslider-newsroom-queue)'
	);
	const arrow = wrapper.querySelector(
		'.swiper-button-prev, .swiper-button-next'
	);
	const image = [
		...( track?.querySelectorAll( '.gslider-post-carousel-image' ) || [] ),
	].find( ( candidate ) => candidate.offsetHeight > 0 );
	// The arrows are positioned inside their offset parent, which is the
	// wrapper, the `.swiper`, or the arrow container, so both are measured
	// from the wrapper.
	const parent = arrow?.offsetParent;
	if ( ! parent || ! image ) {
		return '';
	}
	const imageTop = offsetTopWithin( image, wrapper );
	const parentTop =
		parent === wrapper ? 0 : offsetTopWithin( parent, wrapper );
	if ( imageTop === null || parentTop === null ) {
		return '';
	}
	// Swiper centres an arrow with a fixed negative margin that assumes its
	// default size, so the arrow's real height is taken into account.
	const marginTop =
		parseFloat(
			wrapper.ownerDocument.defaultView.getComputedStyle( arrow )
				.marginTop
		) || 0;
	const imageCentre = imageTop - parentTop + image.offsetHeight / 2;
	return `${ Math.round(
		imageCentre - marginTop - arrow.offsetHeight / 2
	) }px`;
};

/**
 * Report the arrow offset now and whenever the block resizes.
 *
 * @param {HTMLElement} wrapper  The block wrapper.
 * @param {Function}    onChange Called with the new offset when it changes.
 * @return {Function} Stops watching.
 */
export const watchArrowOffset = ( wrapper, onChange ) => {
	// The wrapper can live in the editor's canvas iframe, so use its window.
	const Observer = wrapper?.ownerDocument.defaultView?.ResizeObserver;
	if ( ! Observer ) {
		return () => {};
	}
	let current = null;
	const report = () => {
		const next = getArrowOffset( wrapper );
		if ( next !== current ) {
			current = next;
			onChange( next );
		}
	};
	const observer = new Observer( report );
	observer.observe( wrapper );
	wrapper
		.querySelectorAll( '.gslider-post-carousel-image' )
		.forEach( ( image ) => observer.observe( image ) );
	report();
	return () => observer.disconnect();
};
