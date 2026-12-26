const captionAttributes = {
	/** `''` over the image, `'hover'` over the image on hover, `'below'` the image, `'split'` beside it. */
	imageCaptionPosition: {
		type: 'string',
		default: '',
	},
	/** For `'split'`: `''` image before the text, `'end'` after it. */
	imageCaptionSplitImageSide: {
		type: 'string',
		default: '',
	},
	/** For `'split'`: percent of the slide that the text takes. */
	imageCaptionSplitWidth: {
		type: 'object',
		default: {
			Desktop: 50,
			Tablet: 50,
			Mobile: 50,
		},
	},
	/** For `'split'`: `''` text below the image on phones, `'tablet'` on tablets too. */
	imageCaptionSplitStack: {
		type: 'string',
		default: '',
	},
	/** For a caption over the image. */
	imageCaptionGradient: {
		type: 'boolean',
		default: false,
	},

	/** Start image Caption Typography */
	imageCaptionFontFamily: {
		type: 'string',
		default: '',
	},
	imageCaptionFontSize: {
		type: 'object',
		default: {
			Desktop: '',
			Tablet: '',
			Mobile: '',
		},
	},
	imageCaptionFontSizeUnits: {
		type: 'object',
		default: {
			Desktop: 'px',
			Tablet: 'px',
			Mobile: 'px',
		},
	},
	imageCaptionFontWeight: {
		type: 'string',
		default: '',
	},
	imageCaptionFontStyle: {
		type: 'string',
		default: '',
	},
	imageCaptionTextTransform: {
		type: 'string',
		default: '',
	},
	imageCaptionTextDecoration: {
		type: 'string',
		default: '',
	},
	imageCaptionLineHeight: {
		type: 'object',
		default: {
			Desktop: '',
			Tablet: '',
			Mobile: '',
		},
	},
	imageCaptionLineHeightUnits: {
		type: 'object',
		default: {
			Desktop: 'px',
			Tablet: 'px',
			Mobile: 'px',
		},
	},
	imageCaptionLetterSpacing: {
		type: 'object',
		default: {
			Desktop: '',
			Tablet: '',
			Mobile: '',
		},
	},
	imageCaptionLetterSpacingUnits: {
		type: 'object',
		default: {
			Desktop: 'px',
			Tablet: 'px',
			Mobile: 'px',
		},
	},
	imageCaptionWordSpacing: {
		type: 'object',
		default: {
			Desktop: '',
			Tablet: '',
			Mobile: '',
		},
	},
	imageCaptionWordSpacingUnits: {
		type: 'object',
		default: {
			Desktop: 'px',
			Tablet: 'px',
			Mobile: 'px',
		},
	},
	/** End image Caption Typography */

	/** Start image Caption Color */
	imageCaptionColorSwitcher: {
		type: 'string',
		default: 'normal',
	},
	imageCaptionColor: {
		type: 'string',
		default: '#ffffff',
	},
	imageCaptionColorHover: {
		type: 'string',
		default: '',
	},
	/** End image Caption Color */

	/** Start image Caption Background */
	imageCaptionNormalBackgroundType: {
		type: 'string',
		default: 'classic',
	},
	imageCaptionNormalClassicColor: {
		type: 'string',
		default: '#00000075',
	},
	imageCaptionNormalGradientColor: {
		type: 'string',
		default: '',
	},
	imageCaptionNormalCustomGradientSwitcher: {
		type: 'boolean',
		default: false,
	},
	imageCaptionNormalCustomGradientInputValue: {
		type: 'string',
		default: '',
	},
	imageCaptionHoverBackgroundType: {
		type: 'string',
		default: 'classic',
	},
	imageCaptionHoverClassicColor: {
		type: 'string',
		default: '',
	},
	imageCaptionHoverGradientColor: {
		type: 'string',
		default: '',
	},
	imageCaptionHoverCustomGradientSwitcher: {
		type: 'boolean',
		default: false,
	},
	imageCaptionHoverCustomGradientInputValue: {
		type: 'string',
		default: '',
	},
	/** End image Caption Background */

	/** Start image Caption Border */
	imageCaptionBorder: {
		type: 'string',
		default: 'none',
	},
	imageCaptionBorderColorSwitcher: {
		type: 'string',
		default: 'normal',
	},
	imageCaptionBorderColor: {
		type: 'string',
	},
	imageCaptionBorderHoverColor: {
		type: 'string',
	},
	imageCaptionBorderUnits: {
		type: 'object',
		default: {
			Desktop: 'px',
			Tablet: 'px',
			Mobile: 'px',
		},
	},
	imageCaptionBorderDesktop: {
		type: 'object',
		default: {
			top: '',
			bottom: '',
			left: '',
			right: '',
		},
	},
	imageCaptionBorderDesktopCssStyle: {
		type: 'string',
		default: '',
	},
	imageCaptionBorderTablet: {
		type: 'object',
		default: {
			top: '',
			bottom: '',
			left: '',
			right: '',
		},
	},
	imageCaptionBorderTabletCssStyle: {
		type: 'string',
		default: '',
	},
	imageCaptionBorderMobile: {
		type: 'object',
		default: {
			top: '',
			bottom: '',
			left: '',
			right: '',
		},
	},
	imageCaptionBorderMobileCssStyle: {
		type: 'string',
		default: '',
	},
	imageCaptionBorderLink: {
		type: 'boolean',
		default: true,
	},
	imageCaptionBorderRadiusUnits: {
		type: 'object',
		default: {
			Desktop: 'px',
			Tablet: 'px',
			Mobile: 'px',
		},
	},
	imageCaptionBorderRadiusDesktop: {
		type: 'object',
		default: {
			top: '',
			bottom: '',
			left: '',
			right: '',
		},
	},
	imageCaptionBorderRadiusDesktopCssStyle: {
		type: 'string',
		default: '',
	},
	imageCaptionBorderRadiusTablet: {
		type: 'object',
		default: {
			top: '',
			bottom: '',
			left: '',
			right: '',
		},
	},
	imageCaptionBorderRadiusTabletCssStyle: {
		type: 'string',
		default: '',
	},
	imageCaptionBorderRadiusMobile: {
		type: 'object',
		default: {
			top: '',
			bottom: '',
			left: '',
			right: '',
		},
	},
	imageCaptionBorderRadiusMobileCssStyle: {
		type: 'string',
		default: '',
	},
	imageCaptionBorderRadiusLink: {
		type: 'boolean',
		default: true,
	},
	/** End image Caption Border */

	/** Start image Caption Padding */
	imageCaptionPaddingUnits: {
		type: 'object',
		default: {
			Desktop: 'px',
			Tablet: 'px',
			Mobile: 'px',
		},
	},
	imageCaptionPaddingDesktop: {
		type: 'object',
		default: {
			top: '',
			bottom: '',
			left: '',
			right: '',
		},
	},
	imageCaptionPaddingDesktopCssStyle: {
		type: 'string',
		default: '',
	},
	imageCaptionPaddingTablet: {
		type: 'object',
		default: {
			top: '',
			bottom: '',
			left: '',
			right: '',
		},
	},
	imageCaptionPaddingTabletCssStyle: {
		type: 'string',
		default: '',
	},
	imageCaptionPaddingMobile: {
		type: 'object',
		default: {
			top: '',
			bottom: '',
			left: '',
			right: '',
		},
	},
	imageCaptionPaddingMobileCssStyle: {
		type: 'string',
		default: '',
	},
	imageCaptionPaddingLink: {
		type: 'boolean',
		default: true,
	},
	/** End image Caption Padding */
};

export default captionAttributes;
