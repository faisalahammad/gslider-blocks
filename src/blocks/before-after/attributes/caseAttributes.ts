/** What stands around a comparison. Its texts and its button are in `items`. */
const caseAttributes = {
	/** `plain`, `card` or `split`. A value that is not known counts as `plain` */
	contentLayout: { type: 'string', default: 'plain' },
	caseTitleTag: { type: 'string', default: 'h3' },

	/** For `split`: the content comes first, also for a screen reader and the Tab key */
	splitReverse: { type: 'boolean', default: false },
	/** Share of the comparison in percent. Empty has the one of the stylesheet */
	splitMediaWidth: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	/** Space between the two in px. Empty has the one of the stylesheet */
	splitGap: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	/** `top`, `center` or `bottom` */
	splitVerticalAlign: { type: 'string', default: 'center' },
};

export default caseAttributes;
