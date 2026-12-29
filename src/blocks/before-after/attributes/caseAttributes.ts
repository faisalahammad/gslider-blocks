/** What stands around a comparison. Its texts and its button are in `items`. */
const caseAttributes = {
	/** `plain` or `card`. A value that is not known counts as `plain` */
	contentLayout: { type: 'string', default: 'plain' },
	caseTitleTag: { type: 'string', default: 'h3' },
};

export default caseAttributes;
