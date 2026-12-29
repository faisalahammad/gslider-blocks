/** How a visitor compares the images, and how they stand in the frame. */
const comparisonAttributes = {
	/** The after image stands at the start, on the left */
	swapSides: { type: 'boolean', default: false },
	/** `drag`, `hover` or `click`. Any other value counts as `drag`. */
	moveOn: { type: 'string', default: 'drag' },
	/** Counts for `hover` only. */
	hoverReturn: { type: 'boolean', default: false },
};

export default comparisonAttributes;
