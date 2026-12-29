/**
 * How the content of a case is aligned, and its title, text and details. Their
 * texts are in `items`.
 */
const caseTextAttributes = {
	/** `left`, `center` or `right`. Empty follows the direction of the page */
	caseContentAlign: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},

	caseTitleColor: { type: 'string', default: '' },
	caseTitleFontFamily: { type: 'string', default: '' },
	caseTitleFontSize: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	caseTitleFontSizeUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	caseTitleFontWeight: { type: 'string', default: '' },
	caseTitleFontStyle: { type: 'string', default: '' },
	caseTitleTextTransform: { type: 'string', default: '' },
	caseTitleTextDecoration: { type: 'string', default: '' },
	caseTitleLineHeight: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	caseTitleLineHeightUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	caseTitleLetterSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	caseTitleLetterSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	caseTitleWordSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	caseTitleWordSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},

	caseTextColor: { type: 'string', default: '' },
	caseTextFontFamily: { type: 'string', default: '' },
	caseTextFontSize: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	caseTextFontSizeUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	caseTextFontWeight: { type: 'string', default: '' },
	caseTextFontStyle: { type: 'string', default: '' },
	caseTextTextTransform: { type: 'string', default: '' },
	caseTextTextDecoration: { type: 'string', default: '' },
	caseTextLineHeight: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	caseTextLineHeightUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	caseTextLetterSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	caseTextLetterSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	caseTextWordSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	caseTextWordSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},

	caseDetailsColor: { type: 'string', default: '' },
	caseDetailsFontFamily: { type: 'string', default: '' },
	caseDetailsFontSize: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	caseDetailsFontSizeUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	caseDetailsFontWeight: { type: 'string', default: '' },
	caseDetailsFontStyle: { type: 'string', default: '' },
	caseDetailsTextTransform: { type: 'string', default: '' },
	caseDetailsTextDecoration: { type: 'string', default: '' },
	caseDetailsLineHeight: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	caseDetailsLineHeightUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	caseDetailsLetterSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	caseDetailsLetterSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	caseDetailsWordSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	caseDetailsWordSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
};

export default caseTextAttributes;
