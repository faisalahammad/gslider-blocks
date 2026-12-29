/** The row of buttons over a grid, one for each category. The categories are in `items`. */
const categoryFilterAttributes = {
	showCategoryFilter: { type: 'boolean', default: false },
	/** Empty prints a translated "All" */
	categoryAllLabel: { type: 'string', default: '' },
	filterAlign: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	filterButtonColor: { type: 'string', default: '' },
	filterButtonBackgroundColor: { type: 'string', default: '' },
	filterButtonActiveColor: { type: 'string', default: '' },
	filterButtonActiveBackgroundColor: { type: 'string', default: '' },

	filterButtonFontFamily: { type: 'string', default: '' },
	filterButtonFontSize: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	filterButtonFontSizeUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	filterButtonFontWeight: { type: 'string', default: '' },
	filterButtonFontStyle: { type: 'string', default: '' },
	filterButtonTextTransform: { type: 'string', default: '' },
	filterButtonTextDecoration: { type: 'string', default: '' },
	filterButtonLineHeight: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	filterButtonLineHeightUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	filterButtonLetterSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	filterButtonLetterSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	filterButtonWordSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	filterButtonWordSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
};

export default categoryFilterAttributes;
