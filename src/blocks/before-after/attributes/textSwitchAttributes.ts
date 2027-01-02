/**
 * Which texts show, for every case of the block. Only `false` hides one. The
 * texts stay in `items`.
 */
const textSwitchAttributes = {
	showCaption: { type: 'boolean', default: true },
	showCredits: { type: 'boolean', default: true },
	showEyebrow: { type: 'boolean', default: true },
	showTitle: { type: 'boolean', default: true },
	showText: { type: 'boolean', default: true },
	showDetails: { type: 'boolean', default: true },
	showButton: { type: 'boolean', default: true },
};

export default textSwitchAttributes;
