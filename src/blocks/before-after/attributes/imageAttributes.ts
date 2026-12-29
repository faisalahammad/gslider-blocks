/** The files the comparison loads, and how the images fill the frame. */
const imageAttributes = {
	imageSize: { type: 'string', default: 'full' },
	/** Such as `16/9`. Empty has the ratio of the next larger device; without any, that of the image */
	aspectRatio: {
		type: 'object',
		default: { Desktop: '', Tablet: '', Mobile: '' },
	},
	/** `cover` or `contain` */
	imageFit: { type: 'string', default: 'cover' },
};

export default imageAttributes;
