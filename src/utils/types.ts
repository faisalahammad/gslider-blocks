import type { ReactNode } from 'react';

export type Device = 'Desktop' | 'Tablet' | 'Mobile';

export type Responsive< Value > = Record< Device, Value >;

/**
 * What an attribute holds, read from its default.
 *
 * The range controls save a number as a string, so a setting with numbers as
 * default may hold either. Without a default the attribute is a string that may
 * be missing.
 */
export type AttributeValue< Definition > = Definition extends {
	default: infer Default;
}
	? Default extends Responsive< number >
		? Responsive< string | number >
		: Default extends never[]
		? unknown[]
		: Default
	: string | undefined;

/** save() of a block, of any version. Each names the attributes it reads. */
export type Save = ( props: never ) => ReactNode;

export interface IconShape {
	width: number;
	height: number;
	path: string;
}

/** `assets/icon-library/font-awesome.json`: the icons by their name. */
export type IconLibrary = Record<
	string,
	{
		svg: Partial< Record< 'solid' | 'regular' | 'brands', IconShape > >;
	}
>;

export interface IconLibraryState {
	library: IconLibrary | null;
	hasRequested: boolean;
	request: Promise< IconLibrary | null > | null;
	hasFailed: boolean;
}

/** Selectors of the stores `core/edit-site` and `core/edit-post`. */
export interface DeviceTypeSelectors {
	__experimentalGetPreviewDeviceType: () => string;
}

/** Actions of the stores `core/edit-site` and `core/edit-post`. */
export interface DeviceTypeActions {
	__experimentalSetPreviewDeviceType?: ( device: string ) => void;
}

/** One entry of `sizes` in the media library's answer. */
export interface ImageSize {
	url?: string;
	width?: number;
	height?: number;
}

/** What the preview reads of a taxonomy record of the `core` store. */
export interface Taxonomy {
	slug: string;
	name: string;
	types: string[];
	rest_base?: string;
	visibility?: { public?: boolean };
}

type QueryValue = string | number | boolean | ( string | number )[];

/** Arguments of a posts request. Other taxonomies go by their REST name. */
export interface PostQueryArgs {
	per_page: number;
	status: string;
	orderby: string;
	order: string;
	include?: number[];
	/** In the site editor the current post has a string as ID. */
	exclude?: ( string | number )[];
	categories?: number[];
	tags?: number[];
	[ argument: string ]: QueryValue | undefined;
}

/** What the preview reads of a product or variation of the Store API. */
export interface StoreProduct {
	id: number;
	/** The product of a variation, 0 for a product. */
	parent?: number;
	sku?: string;
	images?: unknown[];
	low_stock_remaining?: number | null;
	prices?: {
		price?: string;
		price_range?: { min_amount?: string } | null;
	};
}

/** The store's taxonomies, as `useProductTaxonomies()` gives them. */
export interface ProductTaxonomies {
	hasBrands: boolean;
	others: Pick< Taxonomy, 'slug' | 'name' >[];
}

/** Arguments of a Store API products request. */
export type StoreQueryArgs = {
	per_page: number;
	orderby: string;
	/** Not sent for a list of IDs in its own order. */
	order?: string;
	catalog_visibility?: string;
	offset?: number;
	include?: number[];
	exclude?: number[];
	featured?: boolean;
	on_sale?: boolean;
	related?: number;
	category?: string;
	category_operator?: string;
	tag?: string;
	tag_operator?: string;
	brand?: string;
	brand_operator?: string;
	attributes?: { attribute: string; term_id: number[]; operator: string }[];
	stock_status?: string[];
	min_price?: number;
	max_price?: number;
	search?: string;
	after?: string;
	before?: string;
	[ taxonomy: `_unstable_tax_${ string }` ]: string;
};
