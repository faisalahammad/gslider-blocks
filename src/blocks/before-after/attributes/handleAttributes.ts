/** The handle and the line of the divider. */
const handleAttributes = {
	/** `circle`, `pill`, `bar`, `arrows` or `none` */
	handleShape: { type: 'string', default: 'circle' },
	/** Slug in the icon library. Empty shows the two built-in arrows */
	handleIcon: { type: 'string', default: '' },
	handleIconHtml: { type: 'string', default: '' },
	handleSize: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	handleColor: { type: 'string', default: '' },
	handleBackgroundColor: { type: 'string', default: '' },
	handleBorderColor: { type: 'string', default: '' },
	showDivider: { type: 'boolean', default: true },
	dividerWidth: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	dividerColor: { type: 'string', default: '' },
};

export default handleAttributes;
