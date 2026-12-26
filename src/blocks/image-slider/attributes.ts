import settingsAttributes from './attributes/settingsAttributes';
import imageAttributes from './attributes/imageAttributes';
import captionAttributes from './attributes/captionAttributes';
import tooltipAttributes from './attributes/tooltipAttributes';
import buttonAttributes from './attributes/buttonAttributes';
import navigationAttributes from './attributes/navigationAttributes';
import paginationAttributes from './attributes/paginationAttributes';
import globalAttributes from './attributes/globalAttributes';
import thumbnailAttributes from './attributes/thumbnailAttributes';
import cursorFollowerAttributes from '@Carousel/attributes/cursorFollowerAttributes';
import shapeDividerAttributes from './attributes/shapeDividerAttributes';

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
				/** The button in the caption box. Only when set */
				buttonText: { type: 'string' },
				buttonLink: { type: 'string' },
				buttonTargetLink: { type: 'boolean' },
				buttonNofollow: { type: 'boolean' },
				buttonSponsored: { type: 'boolean' },
				/** Over its image, instead of the color of the block. Only when set */
				overlayColor: { type: 'string' },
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
	...cursorFollowerAttributes,
	...shapeDividerAttributes,
};

export default attributes;
