/** How a visitor compares the images, and how they stand in the frame. */
const comparisonAttributes = {
	/**
	 * `wipe`, `fade`, `switch`, `diagonal`, `curve`, `three`,
	 * `sideBySide`, `spotlight` or `filter`. Any other value counts as `wipe`.
	 */
	compareType: { type: 'string', default: 'wipe' },
	/** `buttons` or `hold`, for `switch` only. Any other value counts as `buttons`. */
	switchMode: { type: 'string', default: 'buttons' },
	/**
	 * How far the seam leans, from -45 to 45, for `diagonal` only. An empty tablet
	 * or phone value takes the one of the next larger device.
	 */
	diagonalAngle: {
		type: 'object',
		default: { Desktop: 15, Tablet: 15, Mobile: 15 },
	},
	/** `wave` or `arc`, for `curve` only. Any other value counts as `wave`. */
	curveShape: { type: 'string', default: 'wave' },
	/** The after image stands at the start: on the left, or on top */
	swapSides: { type: 'boolean', default: false },
	/**
	 * Way of the divider: `horizontal` for left/right, `vertical` for up/down.
	 * An empty tablet or phone value takes the one of the next larger device.
	 */
	orientation: {
		type: 'object',
		default: { Desktop: 'horizontal', Tablet: '', Mobile: '' },
	},
	/**
	 * Share of the before image at first, 0 to 100. An empty tablet or phone
	 * value takes the one of the next larger device.
	 */
	startPosition: {
		type: 'object',
		default: { Desktop: 50, Tablet: '', Mobile: '' },
	},
	/** `drag`, `hover` or `click`. Any other value counts as `drag`, and so does `hover` with two dividers. */
	moveOn: { type: 'string', default: 'drag' },
	/** Counts for `hover` only. */
	hoverReturn: { type: 'boolean', default: false },
	/** Between the images of `sideBySide`, in px. */
	sideGap: {
		type: 'object',
		default: { Desktop: 16, Tablet: 12, Mobile: 8 },
	},
	/** On a phone the images of `sideBySide` stand one above the other. */
	sideStack: { type: 'boolean', default: true },
	/** Diameter of the lens in px. Counts for `spotlight` only. */
	spotlightSize: {
		type: 'object',
		default: { Desktop: 220, Tablet: 180, Mobile: 140 },
	},
	/** What `filter` does to the before side: a key of FILTERS in filterType.ts. */
	filterEffect: { type: 'string', default: 'grayscale' },
	/** How much of it, 0 to 100. */
	filterAmount: {
		type: 'object',
		default: { Desktop: 100, Tablet: 100, Mobile: 100 },
	},
	/** A button in the corner of the frame opens the comparison large */
	showExpandButton: { type: 'boolean', default: false },
};

export default comparisonAttributes;
