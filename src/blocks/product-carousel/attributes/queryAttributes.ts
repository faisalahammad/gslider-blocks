/**
 * Query attributes of the Product Carousel.
 *
 * Read on the server by `GSlider\Query\ProductQueryBuilder`, where a missing
 * or unknown value means its default. `postsPerPage`-style per-device maps
 * follow Post Carousel; only the desktop value is used.
 */
const queryAttributes = {
	/** latest, featured, on_sale, best_selling, top_rated, related, upsells, cross_sells, category, tag, brand, taxonomy, picked, sku or recently_viewed. */
	productSource: {
		type: 'string',
		default: 'latest',
	},
	productsPerPage: {
		type: 'object',
		default: {
			Desktop: 6,
			Tablet: 6,
			Mobile: 6,
		},
	},
	offset: {
		type: 'object',
		default: {
			Desktop: 0,
			Tablet: 0,
			Mobile: 0,
		},
	},
	/** date, title, rand, price, popularity, rating, comment_count, modified, slug, menu_order, id or meta_value_num. */
	orderBy: {
		type: 'string',
		default: 'date',
	},
	/** Numeric custom field of the meta_value_num order; a protected key is not read. */
	orderMetaKey: {
		type: 'string',
		default: '',
	},
	/** Featured products first, then the chosen order. */
	featuredFirst: {
		type: 'boolean',
		default: false,
	},
	order: {
		type: 'string',
		default: 'desc',
	},
	productCategories: {
		type: 'array',
		default: [],
	},
	productTags: {
		type: 'array',
		default: [],
	},
	/** Comma-separated product IDs, shown in this order. */
	includeProducts: {
		type: 'string',
		default: '',
	},
	/** Comma-separated SKUs of the sku source, shown in this order. */
	productSkus: {
		type: 'string',
		default: '',
	},
	hideOutOfStock: {
		type: 'boolean',
		default: false,
	},
	/** all, only (featured only) or exclude (not featured); not for the featured source or picks. */
	featuredFilter: {
		type: 'string',
		default: 'all',
	},
	/** all (every term filter must match) or any (one of them is enough). */
	filterRelation: {
		type: 'string',
		default: 'all',
	},
	/** Lowest and highest price in the store currency; empty for no limit. */
	priceMin: {
		type: 'string',
		default: '',
	},
	priceMax: {
		type: 'string',
		default: '',
	},
	/** include, only (free products only) or exclude (no free products). */
	freeProducts: {
		type: 'string',
		default: 'include',
	},
	/** Stock statuses to show: instock, outofstock, onbackorder; empty shows every status. */
	stockStatuses: {
		type: 'array',
		default: [],
	},
	/** Only products with low stock, at or under the store's threshold. */
	lowStockOnly: {
		type: 'boolean',
		default: false,
	},
	/** Only products with an image; picked products stay as picked. */
	onlyWithImage: {
		type: 'boolean',
		default: false,
	},
	/** Products whose name, description or SKU has this text; picks stay as picked. */
	productKeyword: {
		type: 'string',
		default: '',
	},
	/** any, dates (publishedAfter to publishedBefore) or last_days (publishedLastDays). */
	publishedRange: {
		type: 'string',
		default: 'any',
	},
	/** Y-m-d, in the site's timezone; empty for no start. */
	publishedAfter: {
		type: 'string',
		default: '',
	},
	/** Y-m-d, in the site's timezone; empty for no end. */
	publishedBefore: {
		type: 'string',
		default: '',
	},
	publishedLastDays: {
		type: 'number',
		default: 30,
	},
	/** Category IDs left out of every source; exclusions win over inclusions. */
	excludeCategories: {
		type: 'array',
		default: [],
	},
	/** Tag IDs left out of every source. */
	excludeTags: {
		type: 'array',
		default: [],
	},
	/** Comma-separated product IDs that never show, in any source. */
	excludeProducts: {
		type: 'string',
		default: '',
	},
	/** Product type slugs left out (unchecked); other plugins' types stay unless listed. Picks stay as picked. */
	hiddenProductTypes: {
		type: 'array',
		default: [],
	},
	/** all, only or exclude downloadable products (the product's own setting). */
	downloadableFilter: {
		type: 'string',
		default: 'all',
	},
	/** all, only or exclude virtual products (the product's own setting). */
	virtualFilter: {
		type: 'string',
		default: 'all',
	},
	/** User IDs; products created by them, or all but theirs. Picks stay as picked. */
	productAuthors: {
		type: 'array',
		default: [],
	},
	/** include or exclude the chosen authors. */
	productAuthorFilter: {
		type: 'string',
		default: 'include',
	},
	/** Custom field key; a protected key (starting with _) is not read. */
	productMetaKey: {
		type: 'string',
		default: '',
	},
	productMetaValue: {
		type: 'string',
		default: '',
	},
	/** =, !=, >, >=, <, <=, LIKE, NOT LIKE, EXISTS or NOT EXISTS; numbers compare as numbers. */
	productMetaCompare: {
		type: 'string',
		default: '=',
	},
	/** all, on_sale (on sale only) or not_on_sale; narrows every source but On Sale. */
	saleFilter: {
		type: 'string',
		default: 'all',
	},
	/** off, variations (a card per variation) or both (the product, then its variations). */
	variationCards: {
		type: 'string',
		default: 'off',
	},
	/** Product whose related products, upsells or cross-sells show; 0 is the product of the page. */
	relatedProduct: {
		type: 'number',
		default: 0,
	},
	/** What those sources show without a product: none or a source that needs no choice. */
	relatedFallback: {
		type: 'string',
		default: 'none',
	},
	/** Global product attribute taxonomy that narrows the products, such as pa_color; empty for none. */
	productAttribute: {
		type: 'string',
		default: '',
	},
	/** Term IDs of that attribute; with none chosen the attribute does not filter. */
	productAttributeTerms: {
		type: 'array',
		default: [],
	},
	/** any or all of the chosen terms. */
	productAttributeMatch: {
		type: 'string',
		default: 'any',
	},
	/** product_brand term IDs: the brand source, or a filter on any source. */
	productBrands: {
		type: 'array',
		default: [],
	},
	/** Another public product taxonomy, registered by a plugin or the theme; empty for none. */
	productTaxonomy: {
		type: 'string',
		default: '',
	},
	/** Term IDs of that taxonomy: the taxonomy source, or a filter on any source. */
	productTaxonomyTerms: {
		type: 'array',
		default: [],
	},
};

export default queryAttributes;
