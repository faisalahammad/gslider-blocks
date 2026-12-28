/* eslint-disable import/no-unresolved */
import carouselAttributes from '@Carousel/attributes/carouselAttributes';
import sharedGlobalAttributes from '@Carousel/attributes/globalAttributes';
import queryAttributes from './attributes/queryAttributes';
import carouselLayoutAttributes from './attributes/carouselLayoutAttributes';
import elementAttributes from './attributes/elementAttributes';
import presetAttributes from './attributes/presetAttributes';
import { animationAttributes } from '@Components/animation-control/animation-attributes';

// Post Carousel's schema switch is on by default; the products' ItemList is off by default.
const { enableSchemaMarkup, ...globalAttributes } = sharedGlobalAttributes;

const attributes = {
	blockId: { type: 'string', default: '' },
	deviceType: { type: 'string', default: 'Desktop' },
	blockStyle: { type: 'string', default: '' },
	preview: { type: 'boolean', default: false },

	...queryAttributes,
	...carouselAttributes,
	...carouselLayoutAttributes,
	...elementAttributes,
	...presetAttributes,
	...animationAttributes,
	...globalAttributes,

	/** Optional ItemList of the product URLs (JSON-LD). */
	enableSchemaMarkup: { type: 'boolean', default: false },
};

export default attributes;
