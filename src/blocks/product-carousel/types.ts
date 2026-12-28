import type { ShadowValues } from '@Components/box-shadow-control';
import type { CarouselAttributes, GlobalAttributes } from '@Carousel/types';
import type { AttributeValue, Device, Responsive } from '@Utils/types';
import type attributes from './attributes';
import type { baseStyles } from './presets/baseStyles';

export type { Device, Responsive };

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

/** The keys of a preset, all of them, with the slug. */
export type PresetStyles = Pick<
	ProductCarouselAttributes,
	keyof typeof baseStyles | 'presetStyle'
>;

export interface Preset {
	value: string;
	label: string;
	description: string;
	isDefault?: boolean;
	/** The thumbnail. */
	preview: JSX.Element;
	styles: PresetStyles;
	/** The same values as a list, for the picker. */
	attributes: { label: string; value: unknown }[];
}
