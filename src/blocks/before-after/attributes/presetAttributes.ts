/** Which preset the block has. What a preset sets is in presets/. */
const presetAttributes = {
	/** Name of the preset. An empty or unsafe one counts as `slider`. */
	presetStyle: { type: 'string', default: 'slider' },
	/** Name of its layout. An empty or unsafe one counts as `classic`. */
	presetLayout: { type: 'string', default: 'classic' },
};

export default presetAttributes;
