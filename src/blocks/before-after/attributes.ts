/* eslint-disable import/no-unresolved */
import carouselAttributes from '@Carousel/attributes/carouselAttributes';
import sharedGlobalAttributes from '@Carousel/attributes/globalAttributes';
import comparisonAttributes from './attributes/comparisonAttributes';
import handleAttributes from './attributes/handleAttributes';
import imageAttributes from './attributes/imageAttributes';
import frameAttributes from './attributes/frameAttributes';
import captionAttributes from './attributes/captionAttributes';
import caseAttributes from './attributes/caseAttributes';
import caseCardAttributes from './attributes/caseCardAttributes';
import caseTextAttributes from './attributes/caseTextAttributes';
import caseButtonAttributes from './attributes/caseButtonAttributes';
import casesCarouselAttributes from './attributes/casesCarouselAttributes';
import categoryFilterAttributes from './attributes/categoryFilterAttributes';
import itemsAttributes from './attributes/itemsAttributes';
import labelAttributes from './attributes/labelAttributes';
import motionAttributes from './attributes/motionAttributes';
import presetAttributes from './attributes/presetAttributes';
import textSwitchAttributes from './attributes/textSwitchAttributes';
import watermarkAttributes from './attributes/watermarkAttributes';

// The block prints no schema markup, so it has no switch for it.
const { enableSchemaMarkup, ...globalAttributes } = sharedGlobalAttributes;

const attributes = {
	blockId: { type: 'string', default: '' },
	deviceType: { type: 'string', default: 'Desktop' },
	blockStyle: { type: 'string', default: '' },
	preview: { type: 'boolean', default: false },

	...itemsAttributes,
	...textSwitchAttributes,
	...presetAttributes,
	...comparisonAttributes,
	...labelAttributes,
	...handleAttributes,
	...imageAttributes,
	...frameAttributes,
	...captionAttributes,
	...motionAttributes,
	...watermarkAttributes,
	...caseAttributes,
	...caseCardAttributes,
	...caseTextAttributes,
	...caseButtonAttributes,
	...carouselAttributes,
	...casesCarouselAttributes,
	...categoryFilterAttributes,
	...globalAttributes,
};

export default attributes;
