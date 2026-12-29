/** The caption and the credits under the picture. Their texts are in `items`. */
const captionAttributes = {
	captionColor: { type: 'string', default: '' },
	creditColor: { type: 'string', default: '' },
	/** `left`, `center` or `right`. Empty follows the page */
	captionAlign: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},

	captionFontFamily: { type: 'string', default: '' },
	captionFontSize: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	captionFontSizeUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	captionFontWeight: { type: 'string', default: '' },
	captionFontStyle: { type: 'string', default: '' },
	captionTextTransform: { type: 'string', default: '' },
	captionTextDecoration: { type: 'string', default: '' },
	captionLineHeight: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	captionLineHeightUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	captionLetterSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	captionLetterSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	captionWordSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	captionWordSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
};

export default captionAttributes;
