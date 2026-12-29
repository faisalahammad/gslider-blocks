/** What stands around a comparison. Its texts and its button are in `items`. */
const caseAttributes = {
	/** `plain`, `card`, `split` or `hero`. A value that is not known counts as `plain` */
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

	/** For `hero`: `bottom-start`, `bottom-end`, `top-start` or `top-end` */
	heroContentPosition: { type: 'string', default: 'bottom-start' },
	/** Width of the box in percent. Empty has the one of the stylesheet */
	heroContentWidth: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	/** What is behind the text: `gradient`, `panel` or `none` */
	heroOverlay: { type: 'string', default: 'gradient' },
	heroOverlayColor: { type: 'string', default: '' },
	heroContentPaddingUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	heroContentPaddingDesktop: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	heroContentPaddingDesktopCssStyle: { type: 'string', default: '' },
	heroContentPaddingTablet: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	heroContentPaddingTabletCssStyle: { type: 'string', default: '' },
	heroContentPaddingMobile: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	heroContentPaddingMobileCssStyle: { type: 'string', default: '' },
	heroContentPaddingLink: { type: 'boolean', default: true },

	/** How several cases stand: `stack`, `grid` or `carousel`. A value that is not known counts as `stack` */
	collectionLayout: { type: 'string', default: 'stack' },
	/** For `grid`, from 1 to 6. Empty has the one of the stylesheet, or fewer below a device with fewer */
	gridColumns: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	/** For `grid`: one row that scrolls sideways where the block is narrow, as on a phone */
	gridPhoneRow: { type: 'boolean', default: false },
	/** Space between the cases in px. Empty has the one of the stylesheet */
	casesGap: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
};

export default caseAttributes;
