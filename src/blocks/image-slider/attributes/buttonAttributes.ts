const buttonAttributes = {
	/** Start Slide Button Typography */
	imageButtonFontFamily: {
		type: 'string',
		default: '',
	},
	imageButtonFontSize: {
		type: 'object',
		default: {
			Desktop: '',
			Tablet: '',
			Mobile: '',
		},
	},
	imageButtonFontSizeUnits: {
		type: 'object',
		default: {
			Desktop: 'px',
			Tablet: 'px',
			Mobile: 'px',
		},
	},
	imageButtonFontWeight: {
		type: 'string',
		default: '',
	},
	imageButtonFontStyle: {
		type: 'string',
		default: '',
	},
	imageButtonTextTransform: {
		type: 'string',
		default: '',
	},
	imageButtonTextDecoration: {
		type: 'string',
		default: '',
	},
	imageButtonLineHeight: {
		type: 'object',
		default: {
			Desktop: '',
			Tablet: '',
			Mobile: '',
		},
	},
	imageButtonLineHeightUnits: {
		type: 'object',
		default: {
			Desktop: 'px',
			Tablet: 'px',
			Mobile: 'px',
		},
	},
	imageButtonLetterSpacing: {
		type: 'object',
		default: {
			Desktop: '',
			Tablet: '',
			Mobile: '',
		},
	},
	imageButtonLetterSpacingUnits: {
		type: 'object',
		default: {
			Desktop: 'px',
			Tablet: 'px',
			Mobile: 'px',
		},
	},
	imageButtonWordSpacing: {
		type: 'object',
		default: {
			Desktop: '',
			Tablet: '',
			Mobile: '',
		},
	},
	imageButtonWordSpacingUnits: {
		type: 'object',
		default: {
			Desktop: 'px',
			Tablet: 'px',
			Mobile: 'px',
		},
	},
	/** End Slide Button Typography */

	/** Start Slide Button Color */
	imageButtonColorSwitcher: {
		type: 'string',
		default: 'normal',
	},
	imageButtonColor: {
		type: 'string',
		default: '',
	},
	imageButtonColorHover: {
		type: 'string',
		default: '',
	},
	imageButtonBgColor: {
		type: 'string',
		default: '',
	},
	imageButtonBgColorHover: {
		type: 'string',
		default: '',
	},
	/** End Slide Button Color */

	/** Start Slide Button Padding */
	imageButtonPaddingUnits: {
		type: 'object',
		default: {
			Desktop: 'px',
			Tablet: 'px',
			Mobile: 'px',
		},
	},
	imageButtonPaddingDesktop: {
		type: 'object',
		default: {
			top: '',
			bottom: '',
			left: '',
			right: '',
		},
	},
	imageButtonPaddingDesktopCssStyle: {
		type: 'string',
		default: '',
	},
	imageButtonPaddingTablet: {
		type: 'object',
		default: {
			top: '',
			bottom: '',
			left: '',
			right: '',
		},
	},
	imageButtonPaddingTabletCssStyle: {
		type: 'string',
		default: '',
	},
	imageButtonPaddingMobile: {
		type: 'object',
		default: {
			top: '',
			bottom: '',
			left: '',
			right: '',
		},
	},
	imageButtonPaddingMobileCssStyle: {
		type: 'string',
		default: '',
	},
	imageButtonPaddingLink: {
		type: 'boolean',
		default: true,
	},
	/** End Slide Button Padding */

	/** Start Slide Button Border Radius */
	imageButtonBorderRadiusUnits: {
		type: 'object',
		default: {
			Desktop: 'px',
			Tablet: 'px',
			Mobile: 'px',
		},
	},
	imageButtonBorderRadiusDesktop: {
		type: 'object',
		default: {
			top: '',
			bottom: '',
			left: '',
			right: '',
		},
	},
	imageButtonBorderRadiusDesktopCssStyle: {
		type: 'string',
		default: '',
	},
	imageButtonBorderRadiusTablet: {
		type: 'object',
		default: {
			top: '',
			bottom: '',
			left: '',
			right: '',
		},
	},
	imageButtonBorderRadiusTabletCssStyle: {
		type: 'string',
		default: '',
	},
	imageButtonBorderRadiusMobile: {
		type: 'object',
		default: {
			top: '',
			bottom: '',
			left: '',
			right: '',
		},
	},
	imageButtonBorderRadiusMobileCssStyle: {
		type: 'string',
		default: '',
	},
	imageButtonBorderRadiusLink: {
		type: 'boolean',
		default: true,
	},
	/** End Slide Button Border Radius */
};

export default buttonAttributes;
