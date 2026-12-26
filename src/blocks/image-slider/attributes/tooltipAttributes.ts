const tooltipAttributes = {
	/** Start image Tooltip Typography */
	imageTooltipFontFamily: {
		type: 'string',
		default: '',
	},
	imageTooltipFontSize: {
		type: 'object',
		default: {
			Desktop: '',
			Tablet: '',
			Mobile: '',
		},
	},
	imageTooltipFontSizeUnits: {
		type: 'object',
		default: {
			Desktop: 'px',
			Tablet: 'px',
			Mobile: 'px',
		},
	},
	imageTooltipFontWeight: {
		type: 'string',
		default: '',
	},
	imageTooltipFontStyle: {
		type: 'string',
		default: '',
	},
	imageTooltipTextTransform: {
		type: 'string',
		default: '',
	},
	imageTooltipTextDecoration: {
		type: 'string',
		default: '',
	},
	imageTooltipLineHeight: {
		type: 'object',
		default: {
			Desktop: '',
			Tablet: '',
			Mobile: '',
		},
	},
	imageTooltipLineHeightUnits: {
		type: 'object',
		default: {
			Desktop: 'px',
			Tablet: 'px',
			Mobile: 'px',
		},
	},
	imageTooltipLetterSpacing: {
		type: 'object',
		default: {
			Desktop: '',
			Tablet: '',
			Mobile: '',
		},
	},
	imageTooltipLetterSpacingUnits: {
		type: 'object',
		default: {
			Desktop: 'px',
			Tablet: 'px',
			Mobile: 'px',
		},
	},
	imageTooltipWordSpacing: {
		type: 'object',
		default: {
			Desktop: '',
			Tablet: '',
			Mobile: '',
		},
	},
	imageTooltipWordSpacingUnits: {
		type: 'object',
		default: {
			Desktop: 'px',
			Tablet: 'px',
			Mobile: 'px',
		},
	},
	/** End image Tooltip Typography */

	/** Start image Tooltip Color */
	imageTooltipColor: {
		type: 'string',
		default: '#ffffff',
	},
	imageTooltipBgColor: {
		type: 'string',
		default: '#00000085',
	},
	/** End image Tooltip Color */

	/** Start image Tooltip Border */
	imageTooltipBorder: {
		type: 'string',
		default: 'none',
	},
	imageTooltipBorderColor: {
		type: 'string',
	},
	imageTooltipBorderHoverColor: {
		type: 'string',
	},
	imageTooltipBorderUnits: {
		type: 'object',
		default: {
			Desktop: 'px',
			Tablet: 'px',
			Mobile: 'px',
		},
	},
	imageTooltipBorderDesktop: {
		type: 'object',
		default: {
			top: '',
			bottom: '',
			left: '',
			right: '',
		},
	},
	imageTooltipBorderDesktopCssStyle: {
		type: 'string',
		default: '',
	},
	imageTooltipBorderTablet: {
		type: 'object',
		default: {
			top: '',
			bottom: '',
			left: '',
			right: '',
		},
	},
	imageTooltipBorderTabletCssStyle: {
		type: 'string',
		default: '',
	},
	imageTooltipBorderMobile: {
		type: 'object',
		default: {
			top: '',
			bottom: '',
			left: '',
			right: '',
		},
	},
	imageTooltipBorderMobileCssStyle: {
		type: 'string',
		default: '',
	},
	imageTooltipBorderLink: {
		type: 'boolean',
		default: true,
	},
	imageTooltipBorderRadiusUnits: {
		type: 'object',
		default: {
			Desktop: 'px',
			Tablet: 'px',
			Mobile: 'px',
		},
	},
	imageTooltipBorderRadiusDesktop: {
		type: 'object',
		default: {
			top: '',
			bottom: '',
			left: '',
			right: '',
		},
	},
	imageTooltipBorderRadiusDesktopCssStyle: {
		type: 'string',
		default: '',
	},
	imageTooltipBorderRadiusTablet: {
		type: 'object',
		default: {
			top: '',
			bottom: '',
			left: '',
			right: '',
		},
	},
	imageTooltipBorderRadiusTabletCssStyle: {
		type: 'string',
		default: '',
	},
	imageTooltipBorderRadiusMobile: {
		type: 'object',
		default: {
			top: '',
			bottom: '',
			left: '',
			right: '',
		},
	},
	imageTooltipBorderRadiusMobileCssStyle: {
		type: 'string',
		default: '',
	},
	imageTooltipBorderRadiusLink: {
		type: 'boolean',
		default: true,
	},
	/** End image Tooltip Border */

	/** Start image Tooltip Padding */
	imageTooltipPaddingUnits: {
		type: 'object',
		default: {
			Desktop: 'px',
			Tablet: 'px',
			Mobile: 'px',
		},
	},
	imageTooltipPaddingDesktop: {
		type: 'object',
		default: {
			top: '',
			bottom: '',
			left: '',
			right: '',
		},
	},
	imageTooltipPaddingDesktopCssStyle: {
		type: 'string',
		default: '',
	},
	imageTooltipPaddingTablet: {
		type: 'object',
		default: {
			top: '',
			bottom: '',
			left: '',
			right: '',
		},
	},
	imageTooltipPaddingTabletCssStyle: {
		type: 'string',
		default: '',
	},
	imageTooltipPaddingMobile: {
		type: 'object',
		default: {
			top: '',
			bottom: '',
			left: '',
			right: '',
		},
	},
	imageTooltipPaddingMobileCssStyle: {
		type: 'string',
		default: '',
	},
	imageTooltipPaddingLink: {
		type: 'boolean',
		default: true,
	},
	/** End image Tooltip Padding */

	/** Start image Tooltip Position */
	imageTooltipTopPosition: {
		type: 'object',
		default: {
			Desktop: '50',
			Tablet: '50',
			Mobile: '50',
		},
	},
	imageTooltipTopPositionUnits: {
		type: 'object',
		default: {
			Desktop: '%',
			Tablet: '%',
			Mobile: '%',
		},
	},
	imageTooltipLeftPosition: {
		type: 'object',
		default: {
			Desktop: '50',
			Tablet: '50',
			Mobile: '50',
		},
	},
	imageTooltipLeftPositionUnits: {
		type: 'object',
		default: {
			Desktop: '%',
			Tablet: '%',
			Mobile: '%',
		},
	},
	/** End image Tooltip Position */
};

export default tooltipAttributes;
