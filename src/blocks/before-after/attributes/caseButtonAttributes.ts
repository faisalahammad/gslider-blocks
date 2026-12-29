/** The button of a case. Its text and its link are in `items`. */
const caseButtonAttributes = {
	/** Which colors the panel shows: `normal` or `hover` */
	caseButtonColorSwitcher: { type: 'string', default: 'normal' },
	caseButtonColor: { type: 'string', default: '' },
	caseButtonColorHover: { type: 'string', default: '' },
	caseButtonBackgroundColor: { type: 'string', default: '' },
	caseButtonBackgroundColorHover: { type: 'string', default: '' },

	caseButtonFontFamily: { type: 'string', default: '' },
	caseButtonFontSize: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	caseButtonFontSizeUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	caseButtonFontWeight: { type: 'string', default: '' },
	caseButtonFontStyle: { type: 'string', default: '' },
	caseButtonTextTransform: { type: 'string', default: '' },
	caseButtonTextDecoration: { type: 'string', default: '' },
	caseButtonLineHeight: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	caseButtonLineHeightUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	caseButtonLetterSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	caseButtonLetterSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	caseButtonWordSpacing: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	caseButtonWordSpacingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},

	caseButtonPaddingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	caseButtonPaddingDesktop: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	caseButtonPaddingDesktopCssStyle: { type: 'string', default: '' },
	caseButtonPaddingTablet: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	caseButtonPaddingTabletCssStyle: { type: 'string', default: '' },
	caseButtonPaddingMobile: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	caseButtonPaddingMobileCssStyle: { type: 'string', default: '' },
	caseButtonPaddingLink: { type: 'boolean', default: true },
};

export default caseButtonAttributes;
