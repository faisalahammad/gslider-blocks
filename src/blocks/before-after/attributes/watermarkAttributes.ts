/** The watermark over the images. */
const watermarkAttributes = {
	/** `none`, `text` or `image` */
	watermarkType: { type: 'string', default: 'none' },
	watermarkText: { type: 'string', default: '' },
	/** 0 without an attachment */
	watermarkImageId: { type: 'number', default: 0 },
	watermarkImageUrl: { type: 'string', default: '' },
	/** `top`, `center` or `bottom`, joined with `start`, `center` or `end` */
	watermarkPosition: { type: 'string', default: 'bottom-end' },
	/** To the edges of the frame, in px */
	watermarkOffset: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	/** Percent of the width of the frame */
	watermarkImageWidth: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	/** In px */
	watermarkTextSize: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	/** In percent */
	watermarkOpacity: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	watermarkColor: { type: 'string', default: '' },
};

export default watermarkAttributes;
