/* eslint-disable import/no-unresolved */
import sharedGlobalAttributes from '@Carousel/attributes/globalAttributes';
import comparisonAttributes from './attributes/comparisonAttributes';
import itemsAttributes from './attributes/itemsAttributes';

// The block prints no schema markup, so it has no switch for it.
const { enableSchemaMarkup, ...globalAttributes } = sharedGlobalAttributes;

const attributes = {
	blockId: { type: 'string', default: '' },
	deviceType: { type: 'string', default: 'Desktop' },
	blockStyle: { type: 'string', default: '' },
	preview: { type: 'boolean', default: false },

	...itemsAttributes,
	...comparisonAttributes,
	...globalAttributes,
};

export default attributes;
