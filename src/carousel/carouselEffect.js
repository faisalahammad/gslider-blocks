/**
 * Transition effect, direction and thumbnail strip rules of a carousel.
 *
 * Swiper's fade, cube, flip and cards effects stack the slides and show one
 * at a time, so they are used only where the carousel shows one slide per
 * view. The same rules live in the PHP class CarouselEffect, which decides
 * for the front end and the REST API.
 *
 * A block whose own layout fixes the shape of its slides says so in `layout`:
 * - `paged`: every slide is a full page of items, in any carousel mode.
 * - `stage`: one item shows at a time in the standard carousel.
 */

const EFFECTS = [ 'slide', 'coverflow', 'fade', 'cube', 'flip', 'cards' ];

/** Effects that show one post at a time. */
export const SINGLE_POST_EFFECTS = [ 'fade', 'cube', 'flip', 'cards' ];

/** Column defaults of the `carouselPerColumn` attribute. */
const DEFAULT_COLUMNS = { Desktop: 3, Tablet: 2, Mobile: 1 };

/**
 * Whether every device is set to one column.
 *
 * @param {Object} perColumn The `carouselPerColumn` attribute.
 * @return {boolean} True when Desktop, Tablet and Mobile all show one column.
 */
const showsOnePost = ( perColumn ) =>
	Object.keys( DEFAULT_COLUMNS ).every(
		( device ) =>
			parseInt(
				perColumn?.[ device ] ?? DEFAULT_COLUMNS[ device ],
				10
			) === 1
	);

/**
 * Whether the block's settings allow an effect that shows one post at a time
 * (fade, cube, flip, cards).
 *
 * @param {Object} attributes Block attributes.
 * @param {Object} layout     What the block's layout fixes: `paged`, `stage`.
 * @return {boolean} True when one post shows at a time in a standard carousel.
 */
export const canFade = ( attributes = {}, layout = {} ) => {
	const { carouselMode, enableSpotlight, carouselPerColumn } = attributes;

	// A paged layout always shows one page and ignores carousel mode and spotlight.
	if ( layout.paged ) {
		return true;
	}

	if (
		[ 'marquee', 'mobile-only' ].includes( carouselMode ) ||
		enableSpotlight
	) {
		return false;
	}

	// A stage always shows one post, whatever the column setting.
	return Boolean( layout.stage ) || showsOnePost( carouselPerColumn );
};

/**
 * Whether the block shows the thumbnail strip under the carousel. It needs
 * the Standard Carousel mode (the marquee never stops on a post and the
 * desktop grid does not slide); a stage has its own list beside it and a
 * paged slide is a page of posts. Mirrors CarouselEffect::shows_thumb_strip().
 *
 * @param {Object} attributes Block attributes.
 * @param {Object} layout     What the block's layout fixes: `paged`, `stage`.
 * @return {boolean} True when the strip is on and can be shown.
 */
export const showsThumbStrip = ( attributes = {}, layout = {} ) =>
	Boolean( attributes.showThumbsNav ) &&
	! layout.paged &&
	! layout.stage &&
	( attributes.carouselMode || 'carousel' ) === 'carousel';

/**
 * The effect Swiper runs with for a set of block attributes.
 *
 * @param {Object} attributes Block attributes.
 * @param {Object} layout     What the block's layout fixes: `paged`, `stage`.
 * @return {string} `slide`, `coverflow`, `fade`, `cube`, `flip` or `cards`.
 */
export const resolveCarouselEffect = ( attributes = {}, layout = {} ) => {
	const effect = EFFECTS.includes( attributes.carouselEffect )
		? attributes.carouselEffect
		: 'slide';

	return SINGLE_POST_EFFECTS.includes( effect ) &&
		! canFade( attributes, layout )
		? 'slide'
		: effect;
};

/** Effects that turn or stack the slides in 3D and cannot run vertically. */
export const HORIZONTAL_ONLY_EFFECTS = [ 'coverflow', 'cube', 'flip', 'cards' ];

/**
 * The direction Swiper runs in for a set of block attributes.
 *
 * Vertical needs the Standard Carousel mode without spotlight, a card layout
 * (a stage and a paged layout have their own shape) and an effect that is not
 * 3D. Elsewhere the carousel stays horizontal. Mirrors
 * CarouselEffect::resolve_direction().
 *
 * @param {Object} attributes Block attributes.
 * @param {Object} layout     What the block's layout fixes: `paged`, `stage`.
 * @return {string} `horizontal` or `vertical`.
 */
export const resolveCarouselDirection = ( attributes = {}, layout = {} ) => {
	const { carouselDirection, carouselMode, enableSpotlight } = attributes;

	if (
		carouselDirection !== 'vertical' ||
		( carouselMode || 'carousel' ) !== 'carousel' ||
		enableSpotlight ||
		layout.paged ||
		layout.stage ||
		HORIZONTAL_ONLY_EFFECTS.includes(
			resolveCarouselEffect( attributes, layout )
		)
	) {
		return 'horizontal';
	}

	return 'vertical';
};

/**
 * Swiper settings for an effect.
 *
 * Cross-fade hides the outgoing slide, which would otherwise show through
 * the transparent parts of the incoming card.
 *
 * @param {string} effect Resolved effect.
 * @return {Object} Settings to spread into the Swiper options.
 */
export const effectSettings = ( effect ) =>
	effect === 'fade'
		? { effect, fadeEffect: { crossFade: true } }
		: { effect };
