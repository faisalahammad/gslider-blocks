/**
 * The frame around both images. The wrapper has the attributes that start with
 * `global`.
 */
const frameAttributes = {
	/** Empty has no limit of its own */
	frameMaxWidth: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	frameMaxWidthUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},

	frameBorderRadiusUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	frameBorderRadiusDesktop: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	frameBorderRadiusDesktopCssStyle: { type: 'string', default: '' },
	frameBorderRadiusTablet: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	frameBorderRadiusTabletCssStyle: { type: 'string', default: '' },
	frameBorderRadiusMobile: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	frameBorderRadiusMobileCssStyle: { type: 'string', default: '' },
	frameBorderRadiusLink: { type: 'boolean', default: true },

	frameBorder: { type: 'string', default: 'none' },
	frameBorderColor: { type: 'string', default: '' },
	frameBorderUnits: {
		type: 'object',
		default: { Desktop: 'px', Tablet: 'px', Mobile: 'px' },
	},
	frameBorderDesktop: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	frameBorderDesktopCssStyle: { type: 'string', default: '' },
	frameBorderTablet: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	frameBorderTabletCssStyle: { type: 'string', default: '' },
	frameBorderMobile: {
		type: 'object',
		default: { top: '', right: '', bottom: '', left: '' },
	},
	frameBorderMobileCssStyle: { type: 'string', default: '' },
	frameBorderLink: { type: 'boolean', default: true },

	frameBoxShadowValues: { type: 'array', default: [] },
	frameBoxShadowCssValue: { type: 'string', default: '' },
};

export default frameAttributes;
