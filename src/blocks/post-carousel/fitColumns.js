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
 * Whether Swiper has enough slides to loop. It needs one slide more than it
 * shows, counts an even number of centred slides as one more, and needs two
 * spare slides for the cards effect. With fewer it logs a warning on every
 * resize and reorders the slides it has.
 *
 * @param {*}       columns                 slidesPerView of the breakpoint.
 * @param {number}  slideCount              Number of slides in the carousel.
 * @param {Object}  settings                Swiper settings.
 * @param {boolean} settings.centeredSlides Whether slides are centred.
 * @param {string}  settings.effect         Transition effect.
 * @return {boolean} True when loop can be left on.
 */
export const canLoop = (
	columns,
	slideCount,
	{ centeredSlides, effect } = {}
) => {
	const count = parseFloat( columns );
	if ( Number.isNaN( count ) ) {
		return true;
	}
	let shown = Math.ceil( count );
	if ( centeredSlides && shown % 2 === 0 ) {
		shown += 1;
	}
	return slideCount >= shown + ( effect === 'cards' ? 2 : 1 );
};

/**
 * Turn loop off on the breakpoints that lack the slides for it. Rewind takes
 * its place there, so a carousel that can still slide wraps around.
 *
 * @param {Object} breakpoints Swiper breakpoints keyed by min-width.
 * @param {Object} settings    Swiper settings the breakpoints belong to.
 * @param {number} slideCount  Number of slides in the carousel.
 * @return {Object} A copy of the breakpoints with `loop` and `rewind` set.
 */
export const fitLoop = ( breakpoints, settings, slideCount ) => {
	if ( ! settings.loop ) {
		return breakpoints;
	}
	return Object.fromEntries(
		Object.entries( breakpoints || {} ).map( ( [ key, breakpoint ] ) => {
			const loop = canLoop(
				breakpoint.slidesPerView,
				slideCount,
				settings
			);
			return [ key, { ...breakpoint, loop, rewind: ! loop } ];
		} )
	);
};

/**
 * Create a Swiper whose column count follows the width of its container and
 * whose loop is on only where it has the slides for it.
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
	const slideCount = element.querySelectorAll(
		':scope > .swiper-wrapper > .swiper-slide'
	).length;
	const fit = () =>
		fitLoop(
			fitBreakpoints(
				settings.breakpoints,
				element.clientWidth,
				minCardWidth,
				fromBreakpoint
			),
			settings,
			slideCount
		);

	const swiper = new SwiperClass( element, {
		...settings,
		breakpoints: fit(),
	} );

	// Swiper applies its breakpoints right after this event. Refit them first
	// and clear the current breakpoint so a changed count is applied, with
	// Swiper creating or removing the loop itself when it needs to.
	swiper.on( 'beforeResize', () => {
		const fitted = fit();
		let changed = false;
		Object.keys( fitted ).forEach( ( key ) => {
			const current = swiper.params.breakpoints?.[ key ];
			if ( ! current ) {
				return;
			}
			[ 'slidesPerView', 'loop', 'rewind' ].forEach( ( param ) => {
				if ( current[ param ] !== fitted[ key ][ param ] ) {
					current[ param ] = fitted[ key ][ param ];
					changed = true;
				}
			} );
		} );
		if ( changed ) {
			swiper.currentBreakpoint = undefined;
		}
	} );

	return swiper;
};

export default createFittedSwiper;
