const shapeDividerAttributes = {
	/** Start Shape Dividers */
	enableTopDivider: {
		type: 'object',
		default: {
			Desktop: false,
			Tablet: false,
			Mobile: false,
		},
	},
	topDividerShape: {
		type: 'string',
		default: 'wave-1',
	},
	/** `front`, or `behind` the content of the slides. */
	topDividerLayer: {
		type: 'string',
		default: 'front',
	},
	topDividerColor: {
		type: 'string',
		default: '#ffffff',
	},
	topDividerHeight: {
		type: 'object',
		default: {
			Desktop: '50',
			Tablet: '50',
			Mobile: '50',
		},
	},
	topDividerHeightUnits: {
		type: 'object',
		default: {
			Desktop: 'px',
			Tablet: 'px',
			Mobile: 'px',
		},
	},
	topDividerOpacity: {
		type: 'object',
		default: {
			Desktop: 1,
			Tablet: 1,
			Mobile: 1,
		},
	},
	topDividerFlip: {
		type: 'object',
		default: {
			Desktop: false,
			Tablet: false,
			Mobile: false,
		},
	},
	topDividerInvert: {
		type: 'object',
		default: {
			Desktop: false,
			Tablet: false,
			Mobile: false,
		},
	},
	enableBottomDivider: {
		type: 'object',
		default: {
			Desktop: false,
			Tablet: false,
			Mobile: false,
		},
	},
	bottomDividerShape: {
		type: 'string',
		default: 'wave-1',
	},
	/** `front`, or `behind` the content of the slides. */
	bottomDividerLayer: {
		type: 'string',
		default: 'front',
	},
	bottomDividerColor: {
		type: 'string',
		default: '#ffffff',
	},
	bottomDividerHeight: {
		type: 'object',
		default: {
			Desktop: '50',
			Tablet: '50',
			Mobile: '50',
		},
	},
	bottomDividerHeightUnits: {
		type: 'object',
		default: {
			Desktop: 'px',
			Tablet: 'px',
			Mobile: 'px',
		},
	},
	bottomDividerOpacity: {
		type: 'object',
		default: {
			Desktop: 1,
			Tablet: 1,
			Mobile: 1,
		},
	},
	bottomDividerFlip: {
		type: 'object',
		default: {
			Desktop: false,
			Tablet: false,
			Mobile: false,
		},
	},
	bottomDividerInvert: {
		type: 'object',
		default: {
			Desktop: false,
			Tablet: false,
			Mobile: false,
		},
	},
	/** End Shape Dividers */
};

export default shapeDividerAttributes;
