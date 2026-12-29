/** How a visitor compares the images, and how they stand in the frame. */
const comparisonAttributes = {
	/** The after image stands at the start, on the left */
	swapSides: { type: 'boolean', default: false },
	/**
	 * Share of the before image at first, 0 to 100. An empty tablet or phone
	 * value takes the one of the next larger device.
	 */
	startPosition: {
		type: 'object',
		default: { Desktop: 50, Tablet: '', Mobile: '' },
	},
	/** `drag`, `hover` or `click`. Any other value counts as `drag`. */
	moveOn: { type: 'string', default: 'drag' },
	/** Counts for `hover` only. */
	hoverReturn: { type: 'boolean', default: false },
};

export default comparisonAttributes;
