import type { ShadowValues } from '@Components/box-shadow-control';
import type { CarouselAttributes, GlobalAttributes } from '@Carousel/types';
import type { AttributeValue, Device } from '@Utils/types';
import type attributes from './attributes';

export type { Device };

/** What the controls save where the default does not tell it. */
interface SavedValues {
	/** IDs of terms and of users. */
	productCategories: number[];
	productTags: number[];
	productBrands: number[];
	productTaxonomyTerms: number[];
	productAttributeTerms: number[];
	excludeCategories: number[];
	excludeTags: number[];
	customBadgeCategories: number[];
	customBadgeTags: number[];
	productAuthors: number[];
	stockStatuses: string[];
	hiddenProductTypes: string[];
	shareNetworks: string[];
	productCardBoxShadowValues: ShadowValues;
	productCardBoxShadowHoverValues: ShadowValues;
}

export type ProductCarouselAttributes = {
	[ Name in keyof typeof attributes ]: Name extends keyof SavedValues
		? SavedValues[ Name ]
		: Name extends keyof GlobalAttributes
		? GlobalAttributes[ Name ]
		: Name extends keyof CarouselAttributes
		? CarouselAttributes[ Name ]
		: AttributeValue< ( typeof attributes )[ Name ] >;
};
