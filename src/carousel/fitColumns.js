/**
 * Column fitting for the Post Carousel.
 *
 * Swiper breakpoints follow the viewport, which keeps them in step with the
 * Desktop / Tablet / Mobile styles. The block itself is often narrower than
 * the viewport (a content column, a Columns block, a sidebar), so the column
 * count is capped by what the container can hold.
 */

/** Narrowest a card may get before a column is dropped, in pixels. */
export const MIN_CARD_WIDTH = 200;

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
 * Keep a breakpoint's step within the whole slides it shows, so a press never
 * skips a slide after the columns were fitted to a narrow container. A
 * breakpoint without a step is returned as it is.
 *
 * @param {Object} breakpoint Swiper breakpoint settings.
 * @return {Object} The breakpoint, its `slidesPerGroup` capped.
 */
export const fitGroup = ( breakpoint ) => {
	if ( ! breakpoint || typeof breakpoint.slidesPerGroup !== 'number' ) {
		return breakpoint;
	}
	const whole = Math.max(
		1,
		Math.floor( parseFloat( breakpoint.slidesPerView ) || 1 )
	);
	return {
		...breakpoint,
		slidesPerGroup: Math.max(
			1,
			Math.min( breakpoint.slidesPerGroup, whole )
		),
	};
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
				? fitGroup( {
						...breakpoint,
						slidesPerView: fitColumns(
							breakpoint.slidesPerView,
							breakpoint.spaceBetween,
							containerWidth,
							minCardWidth
						),
				  } )
				: breakpoint,
		] )
	);

/**
 * Whether Swiper has enough slides to loop. It needs one slide more than it
 * shows, counts an even number of centred slides as one more, and needs two
 * spare slides for the cards effect. With fewer it logs a warning on every
 * resize and reorders the slides it has.
 *
 * The slides must also divide evenly by the step. Swiper fills an uneven last
 * group with blank slides, which show as missing cards.
 *
 * @param {*}       columns                 slidesPerView of the breakpoint.
 * @param {number}  slideCount              Number of slides in the carousel.
 * @param {Object}  settings                Swiper settings.
 * @param {boolean} settings.centeredSlides Whether slides are centred.
 * @param {string}  settings.effect         Transition effect.
 * @param {number}  settings.slidesPerGroup Slides one step moves.
 * @return {boolean} True when loop can be left on.
 */
export const canLoop = (
	columns,
	slideCount,
	{ centeredSlides, effect, slidesPerGroup } = {}
) => {
	const count = parseFloat( columns );
	if ( Number.isNaN( count ) ) {
		return true;
	}
	let shown = Math.ceil( count );
	if ( centeredSlides && shown % 2 === 0 ) {
		shown += 1;
	}
	const step = slidesPerGroup || 1;
	const spare = Math.max( effect === 'cards' ? 2 : 1, step );
	return slideCount >= shown + spare && slideCount % step === 0;
};

/**
 * Turn loop off on the breakpoints whose slides do not allow it. Rewind takes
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
			const loop = canLoop( breakpoint.slidesPerView, slideCount, {
				...settings,
				slidesPerGroup: breakpoint.slidesPerGroup,
			} );
			return [ key, { ...breakpoint, loop, rewind: ! loop } ];
		} )
	);
};

/**
 * Let a swipe go around only from the page it started on. Swiper checks for
 * the end when the finger lifts, so with rewind a long swipe towards the last
 * page reaches the end and jumps to the first page past it.
 *
 * Rewind itself stays on: without it Swiper disables the arrow of the last
 * page, and does not enable it again once rewind is back.
 *
 * @param {Object} swiper The Swiper instance.
 */
export const keepSwipeInOrder = ( swiper ) => {
	let started = {};
	swiper.on( 'touchStart', () => {
		started = { atEnd: swiper.isEnd, atBeginning: swiper.isBeginning };
	} );
	// Swiper emits this before it picks the slide to go to, and works both out
	// again on the way there.
	swiper.on( 'touchEnd', () => {
		if ( swiper.params.rewind ) {
			swiper.isEnd = swiper.isEnd && started.atEnd;
			swiper.isBeginning = swiper.isBeginning && started.atBeginning;
		}
	} );
};

/**
 * Breakpoint settings Swiper applies at a viewport width.
 *
 * @param {Object} breakpoints Swiper breakpoints keyed by min-width.
 * @param {number} width       Viewport width in pixels.
 * @return {Object} Settings of the widest breakpoint that applies, or `{}`.
 */
export const activeBreakpoint = ( breakpoints, width ) => {
	const keys = Object.keys( breakpoints || {} )
		.map( Number )
		.filter( ( key ) => key <= width )
		.sort( ( a, b ) => b - a );
	return keys.length ? breakpoints[ keys[ 0 ] ] : {};
};

/**
 * Height of a vertical carousel that shows `perView` slides of a given
 * height: the slides plus the gaps between them.
 *
 * @param {number} slideHeight Height of the tallest slide in pixels.
 * @param {*}      perView     slidesPerView, a whole or decimal count.
 * @param {number} gap         Space between slides in pixels.
 * @return {number} Container height in pixels, rounded up.
 */
export const verticalHeight = ( slideHeight, perView, gap ) => {
	const count = Math.max( 1, parseFloat( perView ) || 1 );
	return Math.ceil(
		count * slideHeight + ( count - 1 ) * ( Number( gap ) || 0 )
	);
};

/**
 * Height of the tallest slide while measuring classes are on the container.
 * `is-measuring` lifts the height Swiper gave each slide, so each slide takes
 * its natural height; `is-measuring-text` also shrinks the stacked images to
 * their minimum.
 *
 * @param {HTMLElement} element    The `.swiper` container.
 * @param {string[]}    classNames Measuring classes to add.
 * @return {number} Height of the tallest slide in pixels.
 */
const tallestSlide = ( element, classNames ) => {
	// `is-sizing` turns transitions off, so a card's minimum height changes
	// at once instead of being read at the start of its transition.
	element.classList.add( 'is-sizing', ...classNames );
	const tallest = Math.max(
		0,
		...Array.from(
			element.querySelectorAll(
				':scope > .swiper-wrapper > .swiper-slide'
			),
			( slide ) => slide.offsetHeight
		)
	);
	element.classList.remove( ...classNames );
	// Apply the change back while transitions are still off.
	element.getBoundingClientRect();
	element.classList.remove( 'is-sizing' );
	return tallest;
};

/**
 * Give a vertical carousel a height that never cuts a card.
 *
 * Without a height in the block settings the container is sized for
 * `slidesPerView` of the tallest card. A height chosen in the settings
 * arrives as the `--gslider-vertical-height` custom property and the
 * stylesheet applies it; the images shrink to fit it. It is raised only when
 * it cannot hold the text of the cards with their images at their smallest.
 *
 * @param {HTMLElement} element  The `.swiper` container.
 * @param {Object}      settings Settings of the breakpoint that applies.
 */
const fitVerticalHeight = ( element, settings ) => {
	const view = element.ownerDocument.defaultView;
	// The block wrapper sets the property; the container inherits it.
	const hasSetHeight = view
		.getComputedStyle( element )
		.getPropertyValue( '--gslider-vertical-height' )
		.trim();
	const needed = ( classNames ) => {
		const tallest = tallestSlide( element, classNames );
		return tallest > 0
			? verticalHeight(
					tallest,
					settings.slidesPerView,
					settings.spaceBetween
			  )
			: 0;
	};

	if ( ! hasSetHeight ) {
		const height = needed( [ 'is-measuring' ] );
		if ( height > 0 ) {
			element.style.height = `${ height }px`;
		}
		return;
	}

	element.style.removeProperty( 'height' );
	const least = needed( [ 'is-measuring', 'is-measuring-text' ] );
	if ( element.offsetHeight < least ) {
		element.style.height = `${ least }px`;
	}
};

/**
 * Give a carousel with rows (Swiper's grid) the height of its rows: Swiper
 * divides the container height between them, so each row is as tall as the
 * tallest card at the current column width. One row leaves the height to the
 * cards.
 *
 * @param {HTMLElement} element The `.swiper` container.
 * @param {Object}      swiper  Swiper instance, sized for the current width.
 * @return {boolean} Whether the height changed.
 */
export const fitRowsHeight = ( element, swiper ) => {
	const rows = parseInt( swiper.params.grid?.rows, 10 ) || 1;
	const before = element.style.height;
	if ( rows < 2 ) {
		element.style.removeProperty( 'height' );
	} else {
		const tallest = tallestSlide( element, [ 'is-measuring' ] );
		if ( tallest > 0 ) {
			element.style.height = `${ verticalHeight(
				tallest,
				rows,
				swiper.params.spaceBetween
			) }px`;
		}
	}
	return element.style.height !== before;
};

/**
 * Create a Swiper whose column count follows the width of its container and
 * whose loop is on only where it has the slides for it. A vertical carousel
 * keeps its count (it counts rows) and gets a height that fits its cards.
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
	const isVertical = settings.direction === 'vertical';
	const hasRows = Object.values( settings.breakpoints || {} ).some(
		( breakpoint ) => ( breakpoint.grid?.rows || 1 ) > 1
	);
	const fit = () =>
		fitLoop(
			isVertical
				? settings.breakpoints
				: fitBreakpoints(
						settings.breakpoints,
						element.clientWidth,
						minCardWidth,
						fromBreakpoint
				  ),
			settings,
			slideCount
		);
	const view = element.ownerDocument.defaultView;
	const fitHeight = () =>
		fitVerticalHeight( element, {
			...settings,
			...activeBreakpoint( settings.breakpoints, view.innerWidth ),
		} );

	// Swiper reads the container height when it starts.
	if ( isVertical ) {
		fitHeight();
	} else {
		element.style.removeProperty( 'height' );
	}

	const swiper = new SwiperClass( element, {
		...settings,
		breakpoints: fit(),
	} );

	keepSwipeInOrder( swiper );

	if ( isVertical ) {
		// Web fonts can change the card heights after the first measure.
		view.document.fonts?.ready.then( () => {
			if ( ! swiper.destroyed ) {
				fitHeight();
				swiper.update();
			}
		} );
	}

	if ( hasRows ) {
		// Rows are measured once Swiper has sized the columns, and again when
		// the width, the fonts or the images change the card heights.
		const fitRows = () => {
			if ( ! swiper.destroyed && fitRowsHeight( element, swiper ) ) {
				swiper.update();
			}
		};
		fitRows();
		swiper.on( 'resize', fitRows );
		view.document.fonts?.ready.then( fitRows );
		element.querySelectorAll( 'img' ).forEach( ( image ) => {
			if ( ! image.complete ) {
				image.addEventListener( 'load', fitRows, { once: true } );
			}
		} );
	}

	// Swiper applies its breakpoints right after this event. Refit them first
	// and clear the current breakpoint so a changed count is applied, with
	// Swiper creating or removing the loop itself when it needs to.
	swiper.on( 'beforeResize', () => {
		if ( isVertical ) {
			fitHeight();
		}
		const fitted = fit();
		let changed = false;
		Object.keys( fitted ).forEach( ( key ) => {
			const current = swiper.params.breakpoints?.[ key ];
			if ( ! current ) {
				return;
			}
			[ 'slidesPerView', 'slidesPerGroup', 'loop', 'rewind' ].forEach(
				( param ) => {
					if ( current[ param ] !== fitted[ key ][ param ] ) {
						current[ param ] = fitted[ key ][ param ];
						changed = true;
					}
				}
			);
		} );
		if ( changed ) {
			swiper.currentBreakpoint = undefined;
		}
		// Swiper turns loop off before it puts the slides back in order, and
		// then leaves them as they are. Do it while loop is still on.
		if (
			swiper.params.loop &&
			element.offsetWidth &&
			activeBreakpoint( fitted, view.innerWidth ).loop === false
		) {
			swiper.loopDestroy();
		}
	} );

	return swiper;
};

export default createFittedSwiper;
