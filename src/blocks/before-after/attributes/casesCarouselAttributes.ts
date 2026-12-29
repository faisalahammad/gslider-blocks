/**
 * The carousel of cases: what differs from the shared carousel attributes, so
 * spread it after them. PHP has the same defaults, in BeforeAfterRenderer.
 */
const casesCarouselAttributes = {
	/** A comparison needs its width: one case in view. */
	carouselPerColumn: {
		type: 'object',
		default: { Desktop: 1, Tablet: 1, Mobile: 1 },
	},
	carouselPerColumnGap: {
		type: 'object',
		default: { Desktop: 24, Tablet: 24, Mobile: 16 },
	},
	infiniteLoop: { type: 'boolean', default: false },

	/** On a phone the dots and a swipe are enough. */
	showNavigation: {
		type: 'object',
		default: { Desktop: true, Tablet: true, Mobile: false },
	},
	/** PHP keeps it on a device where both are off, while another has one. */
	showPagination: {
		type: 'object',
		default: { Desktop: true, Tablet: true, Mobile: true },
	},
	paginationPositionType: { type: 'string', default: 'outside' },

	/** "01 / 04" beside the arrows. */
	showCaseCount: { type: 'boolean', default: false },
};

export default casesCarouselAttributes;
