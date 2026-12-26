const imageAttributes = {
	/** Start image Link Settings */
	enableimageLinks: {
		type: 'boolean',
		default: false,
	},
	/** Whether a slide with a button text and a button link shows its button */
	enableSlideButtons: {
		type: 'boolean',
		default: false,
	},
	enableLightbox: {
		type: 'object',
		default: {
			Desktop: false,
			Tablet: false,
			Mobile: false,
		},
	},
	showTooltip: {
		type: 'boolean',
		default: false,
	},
	imageLinkTarget: {
		type: 'string',
		default: '_blank',
	},
	imageLinkRel: {
		type: 'string',
		default: 'noopener noreferrer',
	},
	imageLinkHoverEffect: {
		type: 'string',
		default: 'none',
	},
	imageLinkHoverOpacity: {
		type: 'object',
		default: {
			Desktop: 0.8,
			Tablet: 0.8,
			Mobile: 0.8,
		},
	},
	imageLinkHoverScale: {
		type: 'object',
		default: {
			Desktop: 1.05,
			Tablet: 1.05,
			Mobile: 1.05,
		},
	},
	imageLinkHoverLift: {
		type: 'object',
		default: {
			Desktop: 10,
			Tablet: 10,
			Mobile: 10,
		},
	},
	imageLinkHoverLiftUnits: {
		type: 'object',
		default: {
			Desktop: 'px',
			Tablet: 'px',
			Mobile: 'px',
		},
	},
	imageLinkTransitionDuration: {
		type: 'object',
		default: {
			Desktop: 300,
			Tablet: 300,
			Mobile: 300,
		},
	},
	/** End image Link Settings */

	/** Layout & Content Setting */
	layoutHeight: {
		type: 'object',
		default: {
			Desktop: '',
			Tablet: '',
			Mobile: '',
		},
	},
	layoutHeightUnits: {
		type: 'object',
		default: {
			Desktop: 'px',
			Tablet: 'px',
			Mobile: 'px',
		},
	},
	verticalAlign: {
		type: 'object',
		default: {
			Desktop: 'center',
			Tablet: 'center',
			Mobile: 'center',
		},
	},
	imageAspectRatio: {
		type: 'object',
		default: {
			Desktop: '',
			Tablet: '',
			Mobile: '',
		},
	},
	imageFit: {
		type: 'object',
		default: {
			Desktop: '',
			Tablet: '',
			Mobile: '',
		},
	},
	imagePosition: {
		type: 'object',
		default: {
			Desktop: '',
			Tablet: '',
			Mobile: '',
		},
	},
	/** End Layout & Content Setting */

	/** Start image Max Width */
	imageMaxWidth: {
		type: 'object',
		default: {
			Desktop: '',
			Tablet: '',
			Mobile: '',
		},
	},
	imageMaxWidthUnits: {
		type: 'object',
		default: {
			Desktop: '%',
			Tablet: '%',
			Mobile: '%',
		},
	},
	/** End image Max Width */

	/** Start image Padding */
	imagePaddingUnits: {
		type: 'object',
		default: {
			Desktop: 'px',
			Tablet: 'px',
			Mobile: 'px',
		},
	},
	imagePaddingDesktop: {
		type: 'object',
		default: {
			top: '',
			bottom: '',
			left: '',
			right: '',
		},
	},
	imagePaddingDesktopCssStyle: {
		type: 'string',
		default: '',
	},
	imagePaddingTablet: {
		type: 'object',
		default: {
			top: '',
			bottom: '',
			left: '',
			right: '',
		},
	},
	imagePaddingTabletCssStyle: {
		type: 'string',
		default: '',
	},
	imagePaddingMobile: {
		type: 'object',
		default: {
			top: '',
			bottom: '',
			left: '',
			right: '',
		},
	},
	imagePaddingMobileCssStyle: {
		type: 'string',
		default: '',
	},
	imagePaddingLink: {
		type: 'boolean',
		default: true,
	},
	/** End image Padding */

	/** Start image Background */
	imageNormalBackgroundType: {
		type: 'string',
		default: 'classic',
	},
	imageNormalClassicColor: {
		type: 'string',
		default: '',
	},
	imageNormalGradientColor: {
		type: 'string',
		default: '',
	},
	imageNormalCustomGradientSwitcher: {
		type: 'boolean',
		default: false,
	},
	imageNormalCustomGradientInputValue: {
		type: 'string',
		default: '',
	},

	imageHoverBackgroundType: {
		type: 'string',
		default: 'classic',
	},
	imageHoverClassicColor: {
		type: 'string',
		default: '',
	},
	imageHoverGradientColor: {
		type: 'string',
		default: '',
	},
	imageHoverCustomGradientSwitcher: {
		type: 'boolean',
		default: false,
	},
	imageHoverCustomGradientInputValue: {
		type: 'string',
		default: '',
	},
	/** End image Background */

	/** Start image Border */
	imageBorder: {
		type: 'string',
		default: 'none',
	},
	imageBorderColorSwitcher: {
		type: 'string',
		default: 'normal',
	},
	imageBorderColor: {
		type: 'string',
	},
	imageBorderHoverColor: {
		type: 'string',
	},
	imageBorderUnits: {
		type: 'object',
		default: {
			Desktop: 'px',
			Tablet: 'px',
			Mobile: 'px',
		},
	},
	imageBorderDesktop: {
		type: 'object',
		default: {
			top: '',
			bottom: '',
			left: '',
			right: '',
		},
	},
	imageBorderDesktopCssStyle: {
		type: 'string',
		default: '',
	},
	imageBorderTablet: {
		type: 'object',
		default: {
			top: '',
			bottom: '',
			left: '',
			right: '',
		},
	},
	imageBorderTabletCssStyle: {
		type: 'string',
		default: '',
	},
	imageBorderMobile: {
		type: 'object',
		default: {
			top: '',
			bottom: '',
			left: '',
			right: '',
		},
	},
	imageBorderMobileCssStyle: {
		type: 'string',
		default: '',
	},
	imageBorderLink: {
		type: 'boolean',
		default: true,
	},
	imageBorderRadiusUnits: {
		type: 'object',
		default: {
			Desktop: 'px',
			Tablet: 'px',
			Mobile: 'px',
		},
	},
	imageBorderRadiusDesktop: {
		type: 'object',
		default: {
			top: '',
			bottom: '',
			left: '',
			right: '',
		},
	},
	imageBorderRadiusDesktopCssStyle: {
		type: 'string',
		default: '',
	},
	imageBorderRadiusTablet: {
		type: 'object',
		default: {
			top: '',
			bottom: '',
			left: '',
			right: '',
		},
	},
	imageBorderRadiusTabletCssStyle: {
		type: 'string',
		default: '',
	},
	imageBorderRadiusMobile: {
		type: 'object',
		default: {
			top: '',
			bottom: '',
			left: '',
			right: '',
		},
	},
	imageBorderRadiusMobileCssStyle: {
		type: 'string',
		default: '',
	},
	imageBorderRadiusLink: {
		type: 'boolean',
		default: true,
	},
	imageBoxShadowValuesSwitcher: {
		type: 'string',
		default: 'normal',
	},
	imageBoxShadowValues: {
		type: 'array',
		default: [],
	},
	imageBoxShadowCssValue: {
		type: 'string',
		default: '',
	},
	imageBoxShadowHoverValues: {
		type: 'array',
		default: [],
	},
	imageBoxShadowHoverCssValue: {
		type: 'string',
		default: '',
	},
	/** End image Border */

	/** A color over the images */
	showImageOverlay: {
		type: 'object',
		default: {
			Desktop: false,
			Tablet: false,
			Mobile: false,
		},
	},
	imageOverlayColor: {
		type: 'string',
		default: '#00000066',
	},
};

export default imageAttributes;
