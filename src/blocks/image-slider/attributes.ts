import settingsAttributes from './attributes/settingsAttributes';
import imageAttributes from './attributes/imageAttributes';
import captionAttributes from './attributes/captionAttributes';
import tooltipAttributes from './attributes/tooltipAttributes';
import navigationAttributes from './attributes/navigationAttributes';
import paginationAttributes from './attributes/paginationAttributes';
import globalAttributes from './attributes/globalAttributes';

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
				link: { type: 'string' },
				caption: { type: 'string' },
				tooltipText: { type: 'string' },
				/** Old slides have no video keys, which means the same as 'html5' */
				videoSource: { type: 'string' },
				videoExternalUrl: { type: 'string' },
				videoExternalId: { type: 'string' },
			},
		},
	},

	...settingsAttributes,
	...imageAttributes,
	...captionAttributes,
	...tooltipAttributes,
	...navigationAttributes,
	...paginationAttributes,
	...globalAttributes,
};

export default attributes;
