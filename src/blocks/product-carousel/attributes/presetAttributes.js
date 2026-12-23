/**
 * Preset attribute of the Product Carousel: the slug of the preset the
 * block's look started from. The PHP renderer prints it as `is-preset-{slug}`
 * on the wrapper. Slugs never change.
 */
const presetAttributes = {
	presetStyle: {
		type: 'string',
		default: 'classic-card',
	},
};

export default presetAttributes;
