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
};

export default buttonAttributes;
