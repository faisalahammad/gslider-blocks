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

/** What the page prints on a carousel that the browser fills in. */
export interface ClientSettings {
	source?: string;
	/** Address of the cards route. */
	url?: string;
	/** The block's card settings, signed by the server. */
	settings?: string;
	signature?: string;
	/** Address of the Store API cart. */
	cart?: string;
	/** The product of the page. */
	exclude?: number;
}

/** Fills a carousel, then starts it. */
export type ClientLoader = (
	wrapper: HTMLElement,
	onReady: ( filled: HTMLElement ) => void
) => Promise< void >;

/** What the Store API adds to the cart. */
export interface CartItem {
	/** Product or variation ID. */
	id: number;
	quantity?: number;
	variation?: { attribute: string; value: string }[];
}

/** What is read of the Store API cart. */
export interface StoreCart {
	items?: { id?: number }[];
}

export interface Variation {
	id: number;
	buyable: boolean;
	/** An empty value means any. */
	attributes?: ChosenValues;
	/** HTML. */
	price: string;
	image: { src: string; srcset: string } | null;
}

/** Values by attribute key, such as `attribute_pa_color`. */
export type ChosenValues = Record< string, string >;
