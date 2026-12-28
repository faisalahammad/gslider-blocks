/**
 * Carousel layout attributes of the Product Carousel.
 *
 * Arrows and pagination per device and the pagination placement have the
 * same keys and defaults as Post Carousel's. Read on the server by
 * `GSlider\Blocks\ProductCarousel\ProductCarouselRenderer`, where a missing
 * value means its default.
 */
const carouselLayoutAttributes = {
	// Phones swipe and use the bullets, so arrows are off there by default.
	showNavigation: {
		type: 'object',
		default: {
			Desktop: true,
			Tablet: true,
			Mobile: false,
		},
	},
	showPagination: {
		type: 'object',
		default: {
			Desktop: true,
			Tablet: true,
			Mobile: true,
		},
	},
	paginationPositionType: {
		type: 'string',
		default: 'outside',
	},
	/** Name of the carousel region for screen readers; empty: named by the source. */
	carouselLabel: {
		type: 'string',
		default: '',
	},
	/**
	 * Transition time in ms, per device. Declared here, after the shared
	 * carousel attributes, so the Product Carousel has its own default.
	 */
	speed: {
		type: 'object',
		default: {
			Desktop: 500,
			Tablet: 500,
			Mobile: 500,
		},
	},
	/** Show a quarter of the next product, per device. Off: whole cards show. On phones by default, so the row reads as a row. */
	peekNextProduct: {
		type: 'object',
		default: {
			Desktop: false,
			Tablet: false,
			Mobile: true,
		},
	},
	/** In the desktop grid of the Mosaic preset, the first product takes two columns and two rows. */
	largeFirstProduct: {
		type: 'boolean',
		default: false,
	},
	/**
	 * The block is in the first screen of the page: the images of its first
	 * view load at once with a high priority. Off: they load lazily.
	 */
	aboveTheFold: {
		type: 'boolean',
		default: false,
	},
	/** Printed when no product matches. Empty: nothing prints. */
	noProductsMessage: {
		type: 'string',
		default: '',
	},
};

export default carouselLayoutAttributes;
