/** The labels over the two images. */
const labelAttributes = {
	showLabels: { type: 'boolean', default: true },
	/** Empty shows the translated word, which is never stored. */
	beforeLabel: { type: 'string', default: '' },
	/** Of the type `three` */
	middleLabel: { type: 'string', default: '' },
	afterLabel: { type: 'string', default: '' },
	/** `always` or `hover` */
	labelVisibility: { type: 'string', default: 'always' },
	/** `start`, `center` or `end` */
	labelPosition: { type: 'string', default: 'end' },

	labelColor: { type: 'string', default: '' },
	labelBackgroundColor: { type: 'string', default: '' },

	labelFontFamily: { type: 'string', default: '' },
	labelFontSize: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	labelFontSizeUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	labelFontWeight: { type: 'string', default: '' },
	labelFontStyle: { type: 'string', default: '' },
	labelTextTransform: { type: 'string', default: '' },
	labelTextDecoration: { type: 'string', default: '' },
	labelLineHeight: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	labelLineHeightUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	labelLetterSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	labelLetterSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	labelWordSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	labelWordSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
};

export default labelAttributes;
