const thumbnailAttributes = {
	/** Per device, like showCaption. The shared `showThumbsNav` is one boolean. */
	showThumbnails: {
		type: 'object',
		default: {
			Desktop: false,
			Tablet: false,
			Mobile: false,
		},
	},
	/** `below`, `left` or `right`. On a phone it is always below. */
	thumbnailPosition: {
		type: 'object',
		default: {
			Desktop: 'below',
			Tablet: 'below',
			Mobile: 'below',
		},
	},
	thumbnailsPerView: {
		type: 'object',
		default: {
			Desktop: 6,
			Tablet: 5,
			Mobile: 4,
		},
	},
	/** Pixels, as the height and the radius. */
	thumbnailGap: {
		type: 'object',
		default: {
			Desktop: 10,
			Tablet: 10,
			Mobile: 8,
		},
	},
	thumbnailHeight: {
		type: 'object',
		default: {
			Desktop: 72,
			Tablet: 64,
			Mobile: 48,
		},
	},
	/** Width of a strip at a side, in pixels. A phone has none. */
	thumbnailSideWidth: {
		type: 'object',
		default: {
			Desktop: 96,
			Tablet: 80,
			Mobile: 72,
		},
	},
	thumbnailBorderRadius: {
		type: 'object',
		default: {
			Desktop: 8,
			Tablet: 8,
			Mobile: 8,
		},
	},
	thumbnailInactiveOpacity: {
		type: 'object',
		default: {
			Desktop: 0.6,
			Tablet: 0.6,
			Mobile: 0.6,
		},
	},
	/** Empty for the colour of the stylesheet. */
	thumbnailActiveBorderColor: {
		type: 'string',
		default: '',
	},
};

export default thumbnailAttributes;
