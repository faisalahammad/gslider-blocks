/** What moves by itself. */
const motionAttributes = {
	/** One short movement when the comparison comes into view */
	hintOnView: { type: 'boolean', default: false },

	/** The page scroll moves the divider. It wins over the sweep and the hint */
	moveWithScroll: { type: 'boolean', default: false },

	/** The divider travels there and back without end */
	autoSweep: { type: 'boolean', default: false },
	/** The two ends of its path: the share of the before image, in percent */
	autoSweepFrom: { type: 'number', default: 0 },
	autoSweepTo: { type: 'number', default: 100 },
	/** Seconds from one end to the other */
	autoSweepSpeed: {
		type: 'object',
		default: { Desktop: 4, Tablet: 4, Mobile: 4 },
	},
	showPauseButton: { type: 'boolean', default: true },

	/** Two videos start when half of the frame is in view. Not for less motion */
	videoAutoplay: { type: 'boolean', default: false },
	/** They start again together at the end of the first */
	videoLoop: { type: 'boolean', default: false },
};

export default motionAttributes;
