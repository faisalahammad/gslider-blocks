/**
 * Column fitting for the Post Carousel.
 *
 * Swiper breakpoints follow the viewport, which keeps them in step with the
 * Desktop / Tablet / Mobile styles. The block itself is often narrower than
 * the viewport (a content column, a Columns block, a sidebar), so the column
 * count is capped by what the container can hold.
 */

/** Narrowest a card may get before a column is dropped, in pixels. */
const MIN_CARD_WIDTH = 200;

/** The Horizontal layout puts the image beside the text and needs more. */
const MIN_HORIZONTAL_CARD_WIDTH = 380;

/**
 * First breakpoint that is fitted. Below it the container is the viewport,
 * so the Mobile column setting is used as it is.
 */
export const TABLET_BREAKPOINT = 768;

/**
 * Cap a column count by the number of cards the container can hold.
 *
 * @param {*}      columns        Requested slidesPerView.
 * @param {number} gap            Space between cards in pixels.
 * @param {number} containerWidth Width of the Swiper container in pixels.
 * @param {number} minCardWidth   Narrowest allowed card in pixels.
 * @return {*} The fitted column count, or the input when it is not a count above one.
 */
export const fitColumns = ( columns, gap, containerWidth, minCardWidth ) => {
	if ( typeof columns !== 'number' || columns <= 1 || ! containerWidth ) {
		return columns;
	}
	const space = Number( gap ) || 0;
	const fits = Math.floor(
		( containerWidth + space ) / ( minCardWidth + space )
	);
	return Math.min( columns, Math.max( 1, fits ) );
};

/**
 * Fit the column count of every breakpoint from `fromBreakpoint` up.
 *
 * @param {Object} breakpoints    Swiper breakpoints keyed by min-width.
 * @param {number} containerWidth Width of the Swiper container in pixels.
 * @param {number} minCardWidth   Narrowest allowed card in pixels.
 * @param {number} fromBreakpoint First breakpoint key to fit.
 * @return {Object} A copy of the breakpoints with fitted column counts.
 */
export const fitBreakpoints = (
	breakpoints,
	containerWidth,
	minCardWidth,
	fromBreakpoint
) =>
	Object.fromEntries(
		Object.entries( breakpoints || {} ).map( ( [ key, breakpoint ] ) => [
			key,
			Number( key ) >= fromBreakpoint
				? {
						...breakpoint,
						slidesPerView: fitColumns(
							breakpoint.slidesPerView,
							breakpoint.spaceBetween,
							containerWidth,
							minCardWidth
						),
				  }
				: breakpoint,
		] )
	);

/**
 * Create a Swiper whose column count follows the width of its container.
 *
 * @param {Function}    SwiperClass    Swiper constructor.
 * @param {HTMLElement} element        The `.swiper` container.
 * @param {Object}      settings       Swiper settings with viewport breakpoints.
 * @param {number}      fromBreakpoint First breakpoint key to fit.
 * @return {Object} The Swiper instance.
 */
const createFittedSwiper = (
	SwiperClass,
	element,
	settings,
	fromBreakpoint = TABLET_BREAKPOINT
) => {
	const minCardWidth = element.closest( '.is-layout-horizontal' )
		? MIN_HORIZONTAL_CARD_WIDTH
		: MIN_CARD_WIDTH;
	const fit = () =>
		fitBreakpoints(
			settings.breakpoints,
			element.clientWidth,
			minCardWidth,
			fromBreakpoint
		);

	const swiper = new SwiperClass( element, {
		...settings,
		breakpoints: fit(),
	} );

	// Swiper applies its breakpoints right after this event. Refit them first
	// and clear the current breakpoint so a changed count is applied, with
	// Swiper rebuilding the loop itself when it needs to.
	swiper.on( 'beforeResize', () => {
		const fitted = fit();
		let changed = false;
		Object.keys( fitted ).forEach( ( key ) => {
			const current = swiper.params.breakpoints?.[ key ];
			if (
				current &&
				current.slidesPerView !== fitted[ key ].slidesPerView
			) {
				current.slidesPerView = fitted[ key ].slidesPerView;
				changed = true;
			}
		} );
		if ( changed ) {
			swiper.currentBreakpoint = undefined;
		}
	} );

	return swiper;
};

export default createFittedSwiper;
