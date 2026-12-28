import settingsAttributes from './attributes/settingsAttributes';
import imageAttributes from './attributes/imageAttributes';
import captionAttributes from './attributes/captionAttributes';
import tooltipAttributes from './attributes/tooltipAttributes';
import buttonAttributes from './attributes/buttonAttributes';
import navigationAttributes from './attributes/navigationAttributes';
import paginationAttributes from './attributes/paginationAttributes';
import globalAttributes from './attributes/globalAttributes';
import thumbnailAttributes from './attributes/thumbnailAttributes';

const attributes = {
	blockId: {
		type: 'string',
		default: '',
	},
	deviceType: {
		type: 'string',
		default: 'Desktop',
	},
	blockStyle: {
		type: 'string',
		default: '',
	},
	/** Slug of the chosen preset. Empty until one is chosen. */
	presetStyle: {
		type: 'string',
		default: '',
	},
	/** Layout of that preset. Empty for a preset that has only one. */
	presetLayout: {
		type: 'string',
		default: '',
	},
	images: {
		type: 'array',
		default: [],
		items: {
			type: 'object',
			properties: {
				id: { type: 'number' },
				url: { type: 'string' },
				alt: { type: 'string' },
				/** Saved with an empty alt, unless the image is a link */
				altDecorative: { type: 'boolean' },
				/** Keeps its caption and alt when the gallery is opened again */
				textEdited: { type: 'boolean' },
				/** Only in the editor. A slide that is shown has no such key */
				hidden: { type: 'boolean' },
				link: { type: 'string' },
				caption: { type: 'string' },
				tooltipText: { type: 'string' },
				/** The slide opens with this hash in the address. Only when set */
				slideHash: { type: 'string' },
				/** Old slides have no video keys, which means the same as 'html5' */
				videoSource: { type: 'string' },
				videoExternalUrl: { type: 'string' },
				videoExternalId: { type: 'string' },
				/** Only with the source 'file' */
				videoFileUrl: { type: 'string' },
				videoFileId: { type: 'number' },
				/** 'background' for a muted loop. Only when set */
				videoPlayback: { type: 'string' },
				/** Captions of a video file, as WebVTT. Only when set */
				videoCaptionsUrl: { type: 'string' },
				videoCaptionsId: { type: 'number' },
				videoCaptionsLang: { type: 'string' },
				videoCaptionsLabel: { type: 'string' },
				/** The button in the caption box. Only when set */
				buttonText: { type: 'string' },
				buttonLink: { type: 'string' },
				buttonTargetLink: { type: 'boolean' },
				buttonNofollow: { type: 'boolean' },
				buttonSponsored: { type: 'boolean' },
				/** Over its image, instead of the color of the block. Only when set */
				overlayColor: { type: 'string' },
				/** Instead of the image on smaller screens. Only when set */
				tabletImageUrl: { type: 'string' },
				tabletImageId: { type: 'number' },
				mobileImageUrl: { type: 'string' },
				mobileImageId: { type: 'number' },
			},
		},
	},

	...settingsAttributes,
	...imageAttributes,
	...captionAttributes,
	...tooltipAttributes,
	...buttonAttributes,
	...navigationAttributes,
	...paginationAttributes,
	...globalAttributes,
	...thumbnailAttributes,
};

export default attributes;
