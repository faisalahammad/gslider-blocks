/** The look of the layout `card`. */
const caseCardAttributes = {
	caseCardBackgroundColor: { type: 'string', default: '' },

	caseCardPaddingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	caseCardPaddingDesktop: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	caseCardPaddingDesktopCssStyle: { type: 'string', default: '' },
	caseCardPaddingTablet: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	caseCardPaddingTabletCssStyle: { type: 'string', default: '' },
	caseCardPaddingMobile: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	caseCardPaddingMobileCssStyle: { type: 'string', default: '' },
	caseCardPaddingLink: { type: 'boolean', default: true },
};

export default caseCardAttributes;
