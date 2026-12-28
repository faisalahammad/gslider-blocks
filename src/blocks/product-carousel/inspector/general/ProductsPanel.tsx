/* eslint-disable import/no-unresolved */
/**
 * WordPress dependencies
 */
import { __, _n, sprintf } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import { useSelect } from '@wordpress/data';
import { useEffect, useMemo, useRef, useState } from '@wordpress/element';
import apiFetch from '@wordpress/api-fetch';
import { addQueryArgs } from '@wordpress/url';
import { decodeEntities } from '@wordpress/html-entities';

/**
 * Internal dependencies
 */
import SelectControls from '@Components/select-controls';
import Select2Control from '@Components/select2-control';
import InputControls from '@Components/input-control';
import ResponsiveRangeControl from '@Components/responsive-range-control';
import SwitcherControl from '@Components/switcher-control';
import { syncAllDevices } from '@Carousel/inspector/deviceIndependent';
import { parsePostIds } from '@Utils/getPostQueryArgs';
import {
	MAX_PRODUCTS,
	STORE_PRODUCTS_PATH,
	parseProductQueryOptions,
	countTermFilters,
	readDate,
	readMetaFilter,
	readProductOrderBy,
	PRODUCT_TYPES,
} from '@Utils/getProductQueryArgs';
import { META_COMPARE_OPTIONS } from '@Constants/query-constants';
import { useProductTaxonomies } from '@Utils/hooks/useProductTaxonomies';
import { VARIATION_CARD_SOURCES } from '../../components/variationCards';
import ContentOrderControl from '@Components/content-order-control';
import { useSkuLookup } from '@Utils/hooks/useSkuLookup';
import FilterGroup from './FilterGroup';
import { countActiveSettings, readSourceKind } from './activeFilters';
import type {
	AttributeFilterProps,
	BrandPickerProps,
	ControlsProps,
	CoreSelectors,
	DevicePanelProps,
	Product,
	ProductOption,
	ProductPickerProps,
	Responsive,
	SkuFieldProps,
	StoreAttribute,
	StoreAttributeTerm,
	TaxonomyTermPickerProps,
	User,
} from '../../types';

/** Shared fallback so the user list stays the same array until it loads. */
const NO_USERS: User[] = [];

const PRODUCT_SOURCE_OPTIONS = [
	{ value: 'latest', label: __( 'Latest', 'gslider-blocks' ) },
	{ value: 'featured', label: __( 'Featured', 'gslider-blocks' ) },
	{ value: 'on_sale', label: __( 'On Sale', 'gslider-blocks' ) },
	{ value: 'best_selling', label: __( 'Best Selling', 'gslider-blocks' ) },
	{ value: 'top_rated', label: __( 'Top Rated', 'gslider-blocks' ) },
	{ value: 'related', label: __( 'Related', 'gslider-blocks' ) },
	{ value: 'upsells', label: __( 'Upsells', 'gslider-blocks' ) },
	{ value: 'cross_sells', label: __( 'Cross-sells', 'gslider-blocks' ) },
	{ value: 'category', label: __( 'Category', 'gslider-blocks' ) },
	{ value: 'tag', label: __( 'Tag', 'gslider-blocks' ) },
	{ value: 'brand', label: __( 'Brand', 'gslider-blocks' ) },
	{ value: 'taxonomy', label: __( 'Other Taxonomy', 'gslider-blocks' ) },
	{ value: 'picked', label: __( 'Hand-picked', 'gslider-blocks' ) },
	{ value: 'sku', label: __( 'By SKU', 'gslider-blocks' ) },
	{
		value: 'recently_viewed',
		label: __( 'Recently Viewed', 'gslider-blocks' ),
	},
	{ value: 'in_cart', label: __( 'In the Cart', 'gslider-blocks' ) },
];

const PRODUCT_ORDER_BY_OPTIONS = [
	{ value: 'date', label: __( 'Date', 'gslider-blocks' ) },
	{ value: 'title', label: __( 'Name', 'gslider-blocks' ) },
	{ value: 'rand', label: __( 'Random', 'gslider-blocks' ) },
	{ value: 'price', label: __( 'Price', 'gslider-blocks' ) },
	{
		value: 'popularity',
		label: __( 'Popularity (Sales)', 'gslider-blocks' ),
	},
	{ value: 'rating', label: __( 'Average Rating', 'gslider-blocks' ) },
	{
		value: 'comment_count',
		label: __( 'Number of Reviews', 'gslider-blocks' ),
	},
	{ value: 'modified', label: __( 'Last Modified', 'gslider-blocks' ) },
	{ value: 'slug', label: __( 'Slug', 'gslider-blocks' ) },
	{ value: 'menu_order', label: __( 'Menu Order', 'gslider-blocks' ) },
	{ value: 'id', label: __( 'Product ID', 'gslider-blocks' ) },
	{
		value: 'meta_value_num',
		label: __( 'Custom Field (Number)', 'gslider-blocks' ),
	},
];

/** Orders WooCommerce always sorts most first. */
const MOST_FIRST_ORDERS = [ 'popularity', 'rating' ];

const FEATURED_FIRST_OPTIONS = [
	{ value: false, label: __( 'Off', 'gslider-blocks' ) },
	{ value: true, label: __( 'On', 'gslider-blocks' ) },
];

/** Help under the order control, for the orders that need one. */
const ORDER_HELP: Record< string, string > = {
	rand: __(
		'The order is chosen when the page is rendered; on a cached page it changes only when the cache is rebuilt. The editor shows the newest products.',
		'gslider-blocks'
	),
	price: __(
		'As the shop sorts: going up, a variable product counts its lowest price; going down, its highest. A product on sale counts its sale price.',
		'gslider-blocks'
	),
	popularity: __(
		'Most sales first, as WooCommerce sorts.',
		'gslider-blocks'
	),
	rating: __(
		'Highest average rating first, then most reviews, as WooCommerce sorts.',
		'gslider-blocks'
	),
	menu_order: __(
		'The order set under Products › Sorting, then the name.',
		'gslider-blocks'
	),
	meta_value_num: __(
		'Products without the field do not show. A key that starts with an underscore is not read.',
		'gslider-blocks'
	),
};

/**
 * Help of the custom field order while it has no key it may read: the query
 * sorts by date then, in the chosen sort order.
 */
const NO_ORDER_KEY_HELP: Record< string, string > = {
	desc: __(
		'Until a key is entered, the newest products show first. A key that starts with an underscore is not read.',
		'gslider-blocks'
	),
	asc: __(
		'Until a key is entered, the oldest products show first. A key that starts with an underscore is not read.',
		'gslider-blocks'
	),
};

const PRODUCT_ORDER_OPTIONS = [
	{ value: 'desc', label: __( 'DESC', 'gslider-blocks' ) },
	{ value: 'asc', label: __( 'ASC', 'gslider-blocks' ) },
];

/** Label of the product picker of the related, upsell and cross-sell sources. */
const PRODUCT_PICKER_LABELS: Record< string, string > = {
	related: __( 'Related To', 'gslider-blocks' ),
	upsells: __( 'Upsells Of', 'gslider-blocks' ),
	cross_sells: __( 'Cross-sells Of', 'gslider-blocks' ),
};

/** What the related, upsell and cross-sell sources show without a product. */
const RELATED_FALLBACK_OPTIONS = [
	{ value: 'none', label: __( 'Nothing', 'gslider-blocks' ) },
	{ value: 'latest', label: __( 'Latest', 'gslider-blocks' ) },
	{ value: 'featured', label: __( 'Featured', 'gslider-blocks' ) },
	{ value: 'on_sale', label: __( 'On Sale', 'gslider-blocks' ) },
	{ value: 'best_selling', label: __( 'Best Selling', 'gslider-blocks' ) },
	{ value: 'top_rated', label: __( 'Top Rated', 'gslider-blocks' ) },
];

/** Whether a product needs any or all of the chosen attribute terms. */
const ATTRIBUTE_MATCH_OPTIONS = [
	{ value: 'any', label: __( 'Any Chosen Term', 'gslider-blocks' ) },
	{ value: 'all', label: __( 'All Chosen Terms', 'gslider-blocks' ) },
];

/**
 * Brand picker, rendered only when the store has the brand taxonomy.
 *
 * @param props               Component props.
 * @param props.value         Chosen brand IDs.
 * @param props.isSource      Whether brands are the source.
 * @param props.setAttributes Attribute setter.
 * @return Control.
 */
const BrandPicker = ( {
	value,
	isSource,
	setAttributes,
}: BrandPickerProps ) => {
	const options = useTermOptions( 'product_brand' );
	return (
		<Select2Control
			label={
				isSource
					? __( 'Brands', 'gslider-blocks' )
					: __( 'Only From These Brands', 'gslider-blocks' )
			}
			options={ options }
			value={ value }
			onChange={ ( ids ) => setAttributes( { productBrands: ids } ) }
			isMulti
			isClearable
			placeholder={
				isSource
					? __( 'Choose brands…', 'gslider-blocks' )
					: __( 'All brands', 'gslider-blocks' )
			}
		/>
	);
};

/**
 * Terms of another product taxonomy.
 *
 * @param props               Component props.
 * @param props.taxonomy      Taxonomy slug.
 * @param props.value         Chosen term IDs.
 * @param props.setAttributes Attribute setter.
 * @return Control.
 */
const TaxonomyTermPicker = ( {
	taxonomy,
	value,
	setAttributes,
}: TaxonomyTermPickerProps ) => {
	const options = useTermOptions( taxonomy );
	return (
		<Select2Control
			label={ __( 'Terms', 'gslider-blocks' ) }
			options={ options }
			value={ value }
			onChange={ ( ids ) =>
				setAttributes( { productTaxonomyTerms: ids } )
			}
			isMulti
			isClearable
			placeholder={ __( 'Choose terms…', 'gslider-blocks' ) }
		/>
	);
};

/** Store API route of the global product attributes. */
const STORE_ATTRIBUTES_PATH = '/wc/store/v1/products/attributes';

const FREE_PRODUCT_OPTIONS = [
	{ value: 'include', label: __( 'Show', 'gslider-blocks' ) },
	{ value: 'only', label: __( 'Only Free Products', 'gslider-blocks' ) },
	{ value: 'exclude', label: __( 'Leave Out', 'gslider-blocks' ) },
];

const STOCK_STATUS_OPTIONS = [
	{ value: 'instock', label: __( 'In Stock', 'gslider-blocks' ) },
	{ value: 'onbackorder', label: __( 'On Backorder', 'gslider-blocks' ) },
	{ value: 'outofstock', label: __( 'Out of Stock', 'gslider-blocks' ) },
];

const LOW_STOCK_OPTIONS = [
	{ value: false, label: __( 'No', 'gslider-blocks' ) },
	{ value: true, label: __( 'Yes', 'gslider-blocks' ) },
];

const FILTER_RELATION_OPTIONS = [
	{ value: 'all', label: __( 'All Filters', 'gslider-blocks' ) },
	{ value: 'any', label: __( 'Any Filter', 'gslider-blocks' ) },
];

const FEATURED_FILTER_OPTIONS = [
	{ value: 'all', label: __( 'All Products', 'gslider-blocks' ) },
	{ value: 'only', label: __( 'Featured Only', 'gslider-blocks' ) },
	{ value: 'exclude', label: __( 'Not Featured', 'gslider-blocks' ) },
];

const VARIATION_CARD_OPTIONS = [
	{ value: 'off', label: __( 'One Card per Product', 'gslider-blocks' ) },
	{
		value: 'variations',
		label: __( 'A Card per Variation', 'gslider-blocks' ),
	},
	{
		value: 'both',
		label: __( 'The Product and Its Variations', 'gslider-blocks' ),
	},
];

const OUT_OF_STOCK_OPTIONS = [
	{ value: false, label: __( 'Show', 'gslider-blocks' ) },
	{ value: true, label: __( 'Hide', 'gslider-blocks' ) },
];

const AUTHOR_FILTER_OPTIONS = [
	{ value: 'include', label: __( 'Only These Authors', 'gslider-blocks' ) },
	{
		value: 'exclude',
		label: __( 'All but These Authors', 'gslider-blocks' ),
	},
];

/**
 * Authors and the custom field: products created by chosen users, and a
 * custom field comparison. The custom field shows only to users who can edit
 * posts, as GSlider's REST rules read it only for them.
 *
 * @param props               Component props.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @return Controls.
 */
const AuthorAndFieldFilters = ( {
	attributes,
	setAttributes,
}: ControlsProps ) => {
	const { users, canEditPosts } = useSelect( ( select ) => {
		const core = select( 'core' ) as CoreSelectors;
		return {
			users:
				core.getUsers( {
					who: 'authors',
					per_page: 100,
					_fields: 'id,name',
				} ) || NO_USERS,
			canEditPosts: Boolean( core.canUser( 'create', 'posts' ) ),
		};
	}, [] );
	const authorOptions = useMemo(
		() =>
			users.map( ( user ) => ( {
				value: user.id,
				label: decodeEntities( user.name || `#${ user.id }` ),
			} ) ),
		[ users ]
	);
	const meta = readMetaFilter( attributes );
	const typedKey = ( attributes.productMetaKey || '' ).trim();
	const compare = meta.compare;

	return (
		<>
			<Select2Control
				label={ __( 'Authors', 'gslider-blocks' ) }
				options={ authorOptions }
				value={ attributes.productAuthors || [] }
				onChange={ ( ids ) => setAttributes( { productAuthors: ids } ) }
				isMulti
				isClearable
				placeholder={ __( 'All authors', 'gslider-blocks' ) }
			/>
			{ ( attributes.productAuthors || [] ).length > 0 && (
				<SelectControls
					label={ __( 'Chosen Authors', 'gslider-blocks' ) }
					options={ AUTHOR_FILTER_OPTIONS }
					value={ attributes.productAuthorFilter || 'include' }
					onChange={ ( value ) =>
						setAttributes( { productAuthorFilter: value } )
					}
				/>
			) }
			{ canEditPosts && (
				<>
					<InputControls
						label={ __( 'Custom Field Key', 'gslider-blocks' ) }
						value={ attributes.productMetaKey || '' }
						onChangeValue={ ( value ) =>
							setAttributes( { productMetaKey: value ?? '' } )
						}
						helpText={
							typedKey && ! meta.key
								? __(
										'A key that starts with an underscore is WooCommerce’s or WordPress’s own data and is not read.',
										'gslider-blocks'
								  )
								: __(
										'Products with this custom field; leave it empty for no filter.',
										'gslider-blocks'
								  )
						}
					/>
					{ meta.key && (
						<>
							<SelectControls
								label={ __( 'Comparison', 'gslider-blocks' ) }
								options={ META_COMPARE_OPTIONS }
								value={ compare }
								onChange={ ( value ) =>
									setAttributes( {
										productMetaCompare: value,
									} )
								}
							/>
							{ ! [ 'EXISTS', 'NOT EXISTS' ].includes(
								compare
							) && (
								<InputControls
									label={ __(
										'Custom Field Value',
										'gslider-blocks'
									) }
									value={ attributes.productMetaValue || '' }
									onChangeValue={ ( value ) =>
										setAttributes( {
											productMetaValue: value ?? '',
										} )
									}
									helpText={ __(
										'With greater or less than, a number compares as a number.',
										'gslider-blocks'
									) }
								/>
							) }
						</>
					) }
				</>
			) }
		</>
	);
};

const PUBLISHED_OPTIONS = [
	{ value: 'any', label: __( 'Any Time', 'gslider-blocks' ) },
	{ value: 'dates', label: __( 'Between Dates', 'gslider-blocks' ) },
	{ value: 'last_days', label: __( 'In the Last Days', 'gslider-blocks' ) },
];

/** Day counts offered for "in the last days"; a saved count not listed is added. */
const LAST_DAYS = [ 7, 14, 30, 60, 90, 180, 365 ];

/**
 * Options of the last days control.
 *
 * @param days Saved count.
 * @return Options.
 */
const lastDaysOptions = ( days: number ) =>
	[ ...new Set( [ ...LAST_DAYS, days ] ) ]
		.sort( ( a, b ) => a - b )
		.map( ( count ) => ( {
			value: String( count ),
			label: sprintf(
				/* translators: %d: number of days. */
				_n( '%d day', '%d days', count, 'gslider-blocks' ),
				count
			),
		} ) );

/**
 * Help under a date field: the format, or that the date is not read.
 *
 * @param value Typed date.
 * @return Help text.
 */
const dateHelp = ( value: string ) =>
	value && ! readDate( value )
		? __(
				'Not a date, so it does not filter. Use the year, month and day, such as 2026–12–31.',
				'gslider-blocks'
		  )
		: __( 'Year–month–day, such as 2026–12–31.', 'gslider-blocks' );

/** WooCommerce's product types, each with its switch. */
const PRODUCT_TYPE_LABELS: Record< string, string > = {
	simple: __( 'Simple Products', 'gslider-blocks' ),
	variable: __( 'Variable Products', 'gslider-blocks' ),
	grouped: __( 'Grouped Products', 'gslider-blocks' ),
	external: __( 'External Products', 'gslider-blocks' ),
};

const FLAG_FILTER_OPTIONS = [
	{ value: 'all', label: __( 'All Products', 'gslider-blocks' ) },
	{ value: 'only', label: __( 'Only These', 'gslider-blocks' ) },
	{ value: 'exclude', label: __( 'Leave These Out', 'gslider-blocks' ) },
];

/**
 * Product type switches, and the downloadable and virtual filters.
 *
 * @param props               Component props.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @return Controls.
 */
const ProductTypeFilters = ( { attributes, setAttributes }: ControlsProps ) => {
	const hidden = Array.isArray( attributes.hiddenProductTypes )
		? attributes.hiddenProductTypes
		: [];
	return (
		<>
			{ PRODUCT_TYPES.map( ( type ) => (
				<SwitcherControl
					key={ type }
					label={ PRODUCT_TYPE_LABELS[ type ] }
					options={ OUT_OF_STOCK_OPTIONS }
					value={ hidden.includes( type ) }
					onChange={ ( hide ) =>
						setAttributes( {
							hiddenProductTypes: hide
								? [ ...new Set( [ ...hidden, type ] ) ]
								: hidden.filter( ( slug ) => slug !== type ),
						} )
					}
				/>
			) ) }
			<p className="components-base-control__help">
				{ __(
					'Product types other plugins add keep showing.',
					'gslider-blocks'
				) }
			</p>
			<SelectControls
				label={ __( 'Downloadable Products', 'gslider-blocks' ) }
				options={ FLAG_FILTER_OPTIONS }
				value={ attributes.downloadableFilter || 'all' }
				onChange={ ( value ) =>
					setAttributes( { downloadableFilter: value } )
				}
			/>
			<SelectControls
				label={ __( 'Virtual Products', 'gslider-blocks' ) }
				options={ FLAG_FILTER_OPTIONS }
				value={ attributes.virtualFilter || 'all' }
				onChange={ ( value ) =>
					setAttributes( { virtualFilter: value } )
				}
			/>
			<p className="components-base-control__help">
				{ __(
					'As set on each product; a variable product sets these per variation, so it counts as neither.',
					'gslider-blocks'
				) }
			</p>
		</>
	);
};

const SALE_FILTER_OPTIONS = [
	{ value: 'all', label: __( 'All Products', 'gslider-blocks' ) },
	{ value: 'on_sale', label: __( 'On Sale Only', 'gslider-blocks' ) },
	{ value: 'not_on_sale', label: __( 'Not on Sale', 'gslider-blocks' ) },
];

/** What each source shows, under the source control. */
const SOURCE_HELP: Record< string, string > = {
	latest: __( 'The newest products of the shop.', 'gslider-blocks' ),
	featured: __(
		'Products marked as featured in WooCommerce.',
		'gslider-blocks'
	),
	on_sale: __( 'Products with a sale price right now.', 'gslider-blocks' ),
	best_selling: __(
		'The products sold most often first. Products not sold yet come last.',
		'gslider-blocks'
	),
	top_rated: __(
		'The best rated products first; with the same rating, the one with more reviews. Products without a rating come last.',
		'gslider-blocks'
	),
	related: __(
		'Products in the same category or with the same tag as the product, never the product itself. When it has more related products than shown, WooCommerce picks them at random.',
		'gslider-blocks'
	),
	upsells: __(
		'The upsells set on the product, in their order. Products hidden from the shop do not show.',
		'gslider-blocks'
	),
	cross_sells: __(
		'The cross-sells set on the product, in their order. On the cart page, the cross-sells of the products in the cart; that page is not cached.',
		'gslider-blocks'
	),
	category: __(
		'Products in any of the chosen categories.',
		'gslider-blocks'
	),
	tag: __( 'Products with any of the chosen tags.', 'gslider-blocks' ),
	brand: __( 'Products of any of the chosen brands.', 'gslider-blocks' ),
	taxonomy: __(
		'Products with any of the chosen terms of a taxonomy that a plugin or the theme adds to products.',
		'gslider-blocks'
	),
	picked: __(
		'The products you pick, in the order you pick them.',
		'gslider-blocks'
	),
	in_cart: __(
		'The products in each visitor’s cart, in cart order; a chosen variation shows as its product. The browser reads the cart after the page loads and follows it as it changes, so cached pages keep working.',
		'gslider-blocks'
	),
	sku: __(
		"The products with these SKUs, in the order you enter them. A variation's SKU shows its product.",
		'gslider-blocks'
	),
	recently_viewed: __(
		'The products each visitor viewed in this browser, most recent first, never the product of the page. The browser remembers them; no cookie is set and cached pages keep working.',
		'gslider-blocks'
	),
};

/** Waiting time before a typed search is sent. */
const SEARCH_DELAY = 300;

/**
 * Options of a product taxonomy, with the parent's name before a child term.
 *
 * @param taxonomy Taxonomy slug.
 * @return Term options.
 */
export const useTermOptions = ( taxonomy: string ) => {
	const terms = useSelect(
		( select ) =>
			( select( 'core' ) as CoreSelectors ).getEntityRecords(
				'taxonomy',
				taxonomy,
				{
					per_page: -1,
					orderby: 'name',
					order: 'asc',
					_fields: 'id,name,parent,count',
					context: 'view',
				}
			),
		[ taxonomy ]
	);

	return useMemo( () => {
		const list = terms || [];
		const byId = new Map( list.map( ( term ) => [ term.id, term ] ) );
		return list.map( ( term ) => {
			const parent = byId.get( term.parent );
			const name = decodeEntities( term.name );
			return {
				value: term.id,
				label: sprintf(
					/* translators: 1: term name, 2: number of products. */
					__( '%1$s (%2$d)', 'gslider-blocks' ),
					parent
						? `${ decodeEntities( parent.name ) } › ${ name }`
						: name,
					term.count
				),
			};
		} );
	}, [ terms ] );
};

/**
 * Plain text name of a Store API product.
 *
 * @param product Store API product.
 * @return Name.
 */
const productLabel = ( product: Partial< Product > ) =>
	decodeEntities( String( product.name || '' ).replace( /<[^>]*>/g, '' ) );

/**
 * Product picker: a search box that asks the Store API, and the picked
 * products in the order they were picked.
 *
 * @param props             Component props.
 * @param props.pickedIds   Picked product IDs.
 * @param props.onChange    Called with the picked IDs.
 * @param props.label       Label of the list.
 * @param props.placeholder Text of the empty list.
 * @param props.isMulti     Whether several products can be picked.
 * @return Controls.
 */
const ProductPicker = ( {
	pickedIds,
	onChange,
	label,
	placeholder,
	isMulti = true,
}: ProductPickerProps ) => {
	const [ search, setSearch ] = useState( '' );
	const [ found, setFound ] = useState< Product[] >( [] );
	const [ labels, setLabels ] = useState< Record< number, string > >( {} );
	const requested = useRef( new Set< number >() );

	// Products matching the search, or the newest ones before anything is typed.
	useEffect( () => {
		let active = true;
		const timer = setTimeout( () => {
			apiFetch< Product[] >( {
				path: addQueryArgs( STORE_PRODUCTS_PATH, {
					catalog_visibility: 'catalog',
					per_page: 20,
					...( search.trim() ? { search: search.trim() } : {} ),
				} ),
			} )
				.then( ( products ) => {
					if ( active && Array.isArray( products ) ) {
						setFound( products );
					}
				} )
				.catch( () => {
					if ( active ) {
						setFound( [] );
					}
				} );
		}, SEARCH_DELAY );
		return () => {
			active = false;
			clearTimeout( timer );
		};
	}, [ search ] );

	// Names of picked products that are not among the search results.
	useEffect( () => {
		const known = new Set( found.map( ( product ) => product.id ) );
		const missing = pickedIds.filter(
			( id ) =>
				! known.has( id ) &&
				! labels[ id ] &&
				! requested.current.has( id )
		);
		if ( ! missing.length ) {
			return;
		}
		missing.forEach( ( id ) => requested.current.add( id ) );
		apiFetch< Product[] >( {
			path: addQueryArgs( STORE_PRODUCTS_PATH, {
				catalog_visibility: 'catalog',
				include: missing,
				per_page: missing.length,
			} ),
		} )
			.then( ( products ) => {
				const next: Record< number, string > = {};
				( Array.isArray( products ) ? products : [] ).forEach(
					( product ) => {
						next[ product.id ] = productLabel( product );
					}
				);
				// A picked product the shop does not list never shows on the page.
				missing.forEach( ( id ) => {
					if ( ! next[ id ] ) {
						next[ id ] = sprintf(
							/* translators: %d: product ID. */
							__(
								'#%d (not shown in the shop)',
								'gslider-blocks'
							),
							id
						);
					}
				} );
				setLabels( ( prev ) => ( { ...prev, ...next } ) );
			} )
			.catch( () => {
				missing.forEach( ( id ) => requested.current.delete( id ) );
			} );
	}, [ pickedIds, found, labels ] );

	const options = useMemo( () => {
		const seen = new Set();
		const list: ProductOption[] = [];
		const add = ( id: number, name: string ) => {
			if ( ! seen.has( id ) ) {
				seen.add( id );
				list.push( { value: id, label: name } );
			}
		};
		pickedIds.forEach( ( id ) =>
			add(
				id,
				labels[ id ] ||
					productLabel( found.find( ( p ) => p.id === id ) || {} ) ||
					`#${ id }`
			)
		);
		found.forEach( ( product ) =>
			add( product.id, productLabel( product ) )
		);
		return list;
	}, [ pickedIds, found, labels ] );

	return (
		<>
			<InputControls
				label={ __( 'Find Products', 'gslider-blocks' ) }
				value={ search }
				onChangeValue={ setSearch as ( value?: string ) => void }
				helpText={ __(
					'Type part of a product name; the matches appear in the list below.',
					'gslider-blocks'
				) }
			/>
			<Select2Control
				label={ label }
				options={ options }
				value={
					( isMulti ? pickedIds : pickedIds[ 0 ] ?? null ) as number[]
				}
				onChange={ ( picked: number[] ) => {
					if ( isMulti ) {
						onChange( picked );
					} else {
						onChange(
							picked ? [ picked as unknown as number ] : []
						);
					}
				} }
				isMulti={ isMulti as true }
				isClearable
				placeholder={ placeholder }
			/>
			{ isMulti && pickedIds.length > 1 && (
				<ContentOrderControl
					label={ __(
						'Order of the Picked Products',
						'gslider-blocks'
					) }
					help={ __(
						'Drag a product to change where it shows; the page shows them in this order.',
						'gslider-blocks'
					) }
					items={ options
						.filter( ( option ) =>
							pickedIds.includes( option.value )
						)
						.map( ( option ) => ( {
							key: String( option.value ),
							label: option.label,
							icon: 'products',
						} ) ) }
					order={ pickedIds.map( String ) }
					onChange={ ( order ) => onChange( order.map( Number ) ) }
				/>
			) }
		</>
	);
};

/**
 * Attribute filter: a global product attribute, its terms, and whether a
 * product needs any or all of them. Read from the Store API, which lists
 * the attributes and terms without a WooCommerce capability.
 *
 * @param props               Component props.
 * @param props.attribute     Attribute taxonomy, such as pa_color; empty for none.
 * @param props.terms         Chosen term IDs.
 * @param props.match         any or all.
 * @param props.setAttributes Attribute setter.
 * @return Controls.
 */
const AttributeFilter = ( {
	attribute,
	terms,
	match,
	setAttributes,
}: AttributeFilterProps ) => {
	const [ attributeList, setAttributeList ] = useState< StoreAttribute[] >(
		[]
	);
	const [ termList, setTermList ] = useState< StoreAttributeTerm[] >( [] );
	const current = attributeList.find(
		( item ) => item.taxonomy === attribute
	);
	const currentId = current?.id;

	useEffect( () => {
		let active = true;
		apiFetch< StoreAttribute[] >( { path: STORE_ATTRIBUTES_PATH } )
			.then( ( list ) => {
				if ( active && Array.isArray( list ) ) {
					setAttributeList( list );
				}
			} )
			.catch( () => {} );
		return () => {
			active = false;
		};
	}, [] );

	useEffect( () => {
		setTermList( [] );
		if ( ! currentId ) {
			return;
		}
		let active = true;
		apiFetch< StoreAttributeTerm[] >( {
			path: `${ STORE_ATTRIBUTES_PATH }/${ currentId }/terms`,
		} )
			.then( ( list ) => {
				if ( active && Array.isArray( list ) ) {
					setTermList( list );
				}
			} )
			.catch( () => {} );
		return () => {
			active = false;
		};
	}, [ currentId ] );

	const attributeOptions = useMemo( () => {
		const options = [
			{ value: '', label: __( 'None', 'gslider-blocks' ) },
			...attributeList.map( ( item ) => ( {
				value: item.taxonomy,
				label: decodeEntities( item.name ),
			} ) ),
		];
		// A saved attribute that the shop no longer has stays visible.
		if ( attribute && ! current ) {
			options.push( { value: attribute, label: attribute } );
		}
		return options;
	}, [ attributeList, attribute, current ] );

	const termOptions = useMemo(
		() =>
			termList.map( ( term ) => ( {
				value: term.id,
				label: sprintf(
					/* translators: 1: term name, 2: number of products. */
					__( '%1$s (%2$d)', 'gslider-blocks' ),
					decodeEntities( term.name ),
					term.count
				),
			} ) ),
		[ termList ]
	);

	return (
		<>
			<SelectControls
				label={ __( 'Filter by Attribute', 'gslider-blocks' ) }
				options={ attributeOptions }
				value={ attribute }
				onChange={ ( value ) =>
					setAttributes( {
						productAttribute: value,
						// Terms belong to one attribute.
						productAttributeTerms: [],
					} )
				}
			/>
			{ attribute && (
				<>
					<Select2Control
						label={ __( 'Attribute Terms', 'gslider-blocks' ) }
						options={ termOptions }
						value={ terms }
						onChange={ ( ids ) =>
							setAttributes( { productAttributeTerms: ids } )
						}
						isMulti
						isClearable
						placeholder={ __( 'Choose terms…', 'gslider-blocks' ) }
					/>
					{ terms.length > 1 && (
						<SelectControls
							label={ __( 'Products Need', 'gslider-blocks' ) }
							options={ ATTRIBUTE_MATCH_OPTIONS }
							value={ match }
							onChange={ ( value ) =>
								setAttributes( {
									productAttributeMatch: value,
								} )
							}
						/>
					) }
					<p className="components-base-control__help">
						{ __(
							'A variable product matches through the attributes of its variations.',
							'gslider-blocks'
						) }
					</p>
				</>
			) }
		</>
	);
};

/**
 * SKU list: products in the order their SKUs are entered, with the SKUs the
 * shop does not show listed under the field.
 *
 * @param props               Component props.
 * @param props.value         SKUs, comma separated.
 * @param props.skus          The SKUs as the block reads them.
 * @param props.setAttributes Attribute setter.
 * @return Controls.
 */
const SkuField = ( { value, skus, setAttributes }: SkuFieldProps ) => {
	const { unknown, isLoading } = useSkuLookup( skus );
	return (
		<>
			<InputControls
				label={ sprintf(
					/* translators: 1: number of SKUs read, 2: most SKUs read. */
					__( 'SKUs (%1$d of %2$d)', 'gslider-blocks' ),
					skus.length,
					MAX_PRODUCTS
				) }
				value={ value || '' }
				onChangeValue={ ( next ) =>
					setAttributes( { productSkus: next } )
				}
				helpText={ __(
					'Separate SKUs with commas, such as woo-tshirt, woo-hoodie-red.',
					'gslider-blocks'
				) }
			/>
			{ ! isLoading && unknown.length > 0 && (
				<p className="components-base-control__help">
					{ sprintf(
						/* translators: %s: SKUs, comma separated. */
						__(
							'Not found in the shop, so not shown: %s',
							'gslider-blocks'
						),
						unknown.join( ', ' )
					) }
				</p>
			) }
		</>
	);
};

/**
 * Products panel: which products the carousel shows. The settings are read
 * on the server by GSlider\Query\ProductQueryBuilder and in the editor
 * preview by getProductQueryArgs(), so both show the same products.
 *
 * @param props               Component properties.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.deviceType    Active preview device.
 * @param props.isOpen        Whether the panel is open.
 * @param props.onToggle      Panel toggle callback.
 * @return Panel.
 */
const ProductsPanel = ( {
	attributes,
	setAttributes,
	deviceType,
	isOpen,
	onToggle,
}: DevicePanelProps ) => {
	const {
		productsPerPage,
		offset,
		productCategories,
		productTags,
		includeProducts,
		hideOutOfStock,
		saleFilter,
		productKeyword,
		publishedRange,
		publishedAfter,
		publishedBefore,
		publishedLastDays,
	} = attributes;
	const {
		source,
		orderMetaKey,
		order,
		relatedProduct,
		relatedFallback,
		attribute,
		attributeTerms,
		attributeMatch,
		brands,
		taxonomy,
		taxonomyTerms,
		skus,
	} = parseProductQueryOptions( attributes );
	// The stored choice, not the date the query uses while the key is empty:
	// the key field shows only for this order.
	const orderBy = readProductOrderBy( attributes.orderBy );
	const orderHelp =
		orderBy === 'meta_value_num' && ! orderMetaKey
			? NO_ORDER_KEY_HELP[ order ]
			: ORDER_HELP[ orderBy ];
	const { hasBrands, others } = useProductTaxonomies();
	const taxonomyOptions = [
		{ value: '', label: __( 'None', 'gslider-blocks' ) },
		...others.map( ( item ) => ( {
			value: item.slug,
			label: decodeEntities( item.name ),
		} ) ),
	];
	// The chosen source stays listed, even when the store no longer has it.
	const hiddenSources = [
		! hasBrands && source !== 'brand' && 'brand',
		! others.length && source !== 'taxonomy' && 'taxonomy',
	];
	const pickedIds = useMemo(
		() => parsePostIds( includeProducts ),
		[ includeProducts ]
	);
	const excludedIds = useMemo(
		() => parsePostIds( attributes.excludeProducts || '' ),
		[ attributes.excludeProducts ]
	);
	const categoryOptions = useTermOptions( 'product_cat' );
	const tagOptions = useTermOptions( 'product_tag' );
	const {
		isPicked,
		isSetList,
		isRanked,
		isProductList,
		isSetOrder,
		isRecent,
	} = readSourceKind( source );
	const activeSettings = countActiveSettings( attributes );
	// Brands and another taxonomy are the source's own pickers, or filters.
	const brandControl = ( hasBrands || brands.length > 0 ) && (
		<BrandPicker
			value={ brands }
			isSource={ source === 'brand' }
			setAttributes={ setAttributes }
		/>
	);
	const taxonomyControl = ( others.length > 0 || taxonomy ) && (
		<>
			<SelectControls
				label={
					source === 'taxonomy'
						? __( 'Taxonomy', 'gslider-blocks' )
						: __( 'Filter by Taxonomy', 'gslider-blocks' )
				}
				options={ taxonomyOptions }
				value={ taxonomy }
				onChange={ ( value ) =>
					setAttributes( {
						productTaxonomy: value,
						// Terms belong to one taxonomy.
						productTaxonomyTerms: [],
					} )
				}
			/>
			{ taxonomy && (
				<TaxonomyTermPicker
					taxonomy={ taxonomy }
					value={ taxonomyTerms }
					setAttributes={ setAttributes }
				/>
			) }
		</>
	);

	return (
		<PanelBody
			title={ __( 'Products', 'gslider-blocks' ) }
			opened={ isOpen }
			onToggle={ onToggle }
		>
			<SelectControls
				label={ __( 'Show', 'gslider-blocks' ) }
				options={ PRODUCT_SOURCE_OPTIONS.filter(
					( option ) => ! hiddenSources.includes( option.value )
				) }
				value={ source }
				onChange={ ( value ) =>
					setAttributes( { productSource: value } )
				}
			/>
			<p className="components-base-control__help">
				{ SOURCE_HELP[ source ] }
			</p>

			{ ( source === 'category' || isRanked ) && (
				<Select2Control
					label={
						isRanked
							? __(
									'Only From These Categories',
									'gslider-blocks'
							  )
							: __( 'Categories', 'gslider-blocks' )
					}
					options={ categoryOptions }
					value={ productCategories || [] }
					onChange={ ( ids ) =>
						setAttributes( { productCategories: ids } )
					}
					isMulti
					isClearable
					placeholder={
						isRanked
							? __( 'All categories', 'gslider-blocks' )
							: __( 'Choose categories…', 'gslider-blocks' )
					}
				/>
			) }

			{ ( source === 'tag' || isRanked ) && (
				<Select2Control
					label={
						isRanked
							? __( 'Only With These Tags', 'gslider-blocks' )
							: __( 'Tags', 'gslider-blocks' )
					}
					options={ tagOptions }
					value={ productTags || [] }
					onChange={ ( ids ) =>
						setAttributes( { productTags: ids } )
					}
					isMulti
					isClearable
					placeholder={
						isRanked
							? __( 'All tags', 'gslider-blocks' )
							: __( 'Choose tags…', 'gslider-blocks' )
					}
				/>
			) }

			{ isPicked && (
				<ProductPicker
					pickedIds={ pickedIds }
					onChange={ ( ids ) =>
						setAttributes( {
							includeProducts: ids
								.slice( 0, MAX_PRODUCTS )
								.join( ',' ),
						} )
					}
					label={ sprintf(
						/* translators: 1: number of picked products, 2: most products that can be picked. */
						__(
							'Picked Products (%1$d of %2$d)',
							'gslider-blocks'
						),
						pickedIds.length,
						MAX_PRODUCTS
					) }
					placeholder={ __( 'Pick products…', 'gslider-blocks' ) }
				/>
			) }

			{ isRecent && (
				<SelectControls
					label={
						source === 'in_cart'
							? __( 'With an Empty Cart, Show', 'gslider-blocks' )
							: __( 'With No History, Show', 'gslider-blocks' )
					}
					options={ RELATED_FALLBACK_OPTIONS }
					value={ relatedFallback }
					onChange={ ( value ) =>
						setAttributes( { relatedFallback: value } )
					}
				/>
			) }
			{ isRecent && (
				<p className="components-base-control__help">
					{ __(
						'What a visitor who has not viewed a product yet, or whose cart is empty, sees. With nothing, the block does not show for them.',
						'gslider-blocks'
					) }
				</p>
			) }
			{ isProductList && (
				<>
					<ProductPicker
						pickedIds={ relatedProduct ? [ relatedProduct ] : [] }
						onChange={ ( ids ) =>
							setAttributes( { relatedProduct: ids[ 0 ] || 0 } )
						}
						label={ PRODUCT_PICKER_LABELS[ source ] }
						placeholder={ __(
							'The product of the page',
							'gslider-blocks'
						) }
						isMulti={ false }
					/>
					<p className="components-base-control__help">
						{ __(
							'Leave empty to use the product of the page, as in the single product template.',
							'gslider-blocks'
						) }
					</p>
					{ ! relatedProduct && (
						<SelectControls
							label={ __(
								'On Other Pages, Show',
								'gslider-blocks'
							) }
							options={ RELATED_FALLBACK_OPTIONS }
							value={ relatedFallback }
							onChange={ ( value ) =>
								setAttributes( { relatedFallback: value } )
							}
						/>
					) }
				</>
			) }

			{ source === 'sku' && (
				<SkuField
					value={ attributes.productSkus }
					skus={ skus }
					setAttributes={ setAttributes }
				/>
			) }

			{ source === 'brand' && brandControl }
			{ source === 'taxonomy' && taxonomyControl }

			{ ! isSetList && (
				<ResponsiveRangeControl
					label={ __( 'Number of Products', 'gslider-blocks' ) }
					rangeValue={ productsPerPage }
					onChangeValue={ ( value ) =>
						setAttributes( {
							productsPerPage: syncAllDevices(
								productsPerPage,
								value,
								deviceType
							) as Responsive< string | number >,
						} )
					}
					deviceType={ deviceType }
					min={ 1 }
					max={ MAX_PRODUCTS }
					step={ 1 }
					resetFallbackValue="6"
					isRangeUnit={ false }
				/>
			) }
			{ ! isSetList && ! isRanked && ! isSetOrder && (
				<>
					<SelectControls
						label={ __( 'Order By', 'gslider-blocks' ) }
						options={ PRODUCT_ORDER_BY_OPTIONS }
						value={ orderBy }
						onChange={ ( value ) =>
							setAttributes( { orderBy: value } )
						}
					/>
					{ orderBy === 'meta_value_num' && (
						<InputControls
							label={ __( 'Custom Field Key', 'gslider-blocks' ) }
							value={ attributes.orderMetaKey || '' }
							onChangeValue={ ( value ) =>
								setAttributes( {
									orderMetaKey: value ?? '',
								} )
							}
						/>
					) }
					{ orderHelp && (
						<p className="components-base-control__help">
							{ orderHelp }
						</p>
					) }
					{ orderBy !== 'rand' &&
						! MOST_FIRST_ORDERS.includes( orderBy ) && (
							<SelectControls
								label={ __( 'Sort Order', 'gslider-blocks' ) }
								options={ PRODUCT_ORDER_OPTIONS }
								value={ order }
								onChange={ ( value ) =>
									setAttributes( { order: value } )
								}
							/>
						) }
				</>
			) }

			<FilterGroup
				title={ __( 'Filters', 'gslider-blocks' ) }
				count={ activeSettings.filters }
			>
				{ source !== 'brand' && brandControl }
				{ source !== 'taxonomy' && taxonomyControl }
				<AttributeFilter
					attribute={ attribute }
					terms={ attributeTerms }
					match={ attributeMatch }
					setAttributes={ setAttributes }
				/>
				{ VARIATION_CARD_SOURCES.includes( source ) && (
					<SelectControls
						label={ __( 'Variable Products', 'gslider-blocks' ) }
						options={ VARIATION_CARD_OPTIONS }
						value={ attributes.variationCards || 'off' }
						onChange={ ( value ) =>
							setAttributes( { variationCards: value } )
						}
					/>
				) }
				{ VARIATION_CARD_SOURCES.includes( source ) &&
					( attributes.variationCards || 'off' ) !== 'off' && (
						<p className="components-base-control__help">
							{ __(
								'Each variation gets its own card with its image, price and add to cart button. Disabled variations and variations without a price never show; sold-out ones follow the setting below and the shop’s. The number of products counts cards.',
								'gslider-blocks'
							) }
						</p>
					) }
				{ countTermFilters( attributes ) >= 2 && (
					<>
						<SelectControls
							label={ __( 'Match', 'gslider-blocks' ) }
							options={ FILTER_RELATION_OPTIONS }
							value={
								attributes.filterRelation === 'any'
									? 'any'
									: 'all'
							}
							onChange={ ( value ) =>
								setAttributes( { filterRelation: value } )
							}
						/>
						<p className="components-base-control__help">
							{ attributes.filterRelation === 'any'
								? __(
										'A product shows when it matches any of the chosen categories, tags, brands or terms. Stock, visibility, featured and exclusion rules still apply to all. The editor preview shows the products that match all of them.',
										'gslider-blocks'
								  )
								: __(
										'A product shows when it matches all the chosen categories, tags, brands and terms.',
										'gslider-blocks'
								  ) }
						</p>
					</>
				) }
				{ ! isPicked && source !== 'featured' && (
					<SelectControls
						label={ __( 'Featured Products', 'gslider-blocks' ) }
						options={ FEATURED_FILTER_OPTIONS }
						value={ attributes.featuredFilter || 'all' }
						onChange={ ( value ) =>
							setAttributes( { featuredFilter: value } )
						}
					/>
				) }
				{ ! isPicked && (
					<>
						<SelectControls
							label={ __( 'Free Products', 'gslider-blocks' ) }
							options={ FREE_PRODUCT_OPTIONS }
							value={ attributes.freeProducts || 'include' }
							onChange={ ( value ) =>
								setAttributes( { freeProducts: value } )
							}
						/>
						{ ( attributes.freeProducts || 'include' ) !==
							'only' && (
							<>
								<InputControls
									label={ __(
										'Lowest Price',
										'gslider-blocks'
									) }
									value={ attributes.priceMin || '' }
									onChangeValue={ ( value ) =>
										setAttributes( { priceMin: value } )
									}
								/>
								<InputControls
									label={ __(
										'Highest Price',
										'gslider-blocks'
									) }
									value={ attributes.priceMax || '' }
									onChangeValue={ ( value ) =>
										setAttributes( { priceMax: value } )
									}
									helpText={ __(
										'In the store currency; leave empty for no limit. A variable product shows when its price range meets these prices. Prices follow the shop’s tax display, as in WooCommerce’s price filter.',
										'gslider-blocks'
									) }
								/>
							</>
						) }
					</>
				) }
				{ ! isPicked && (
					<>
						<Select2Control
							label={ __( 'Stock Status', 'gslider-blocks' ) }
							options={ STOCK_STATUS_OPTIONS }
							value={ attributes.stockStatuses || [] }
							onChange={ ( value ) =>
								setAttributes( {
									stockStatuses: Array.isArray( value )
										? value
										: [],
								} )
							}
							isMulti
							isClearable
							placeholder={ __(
								'Every status',
								'gslider-blocks'
							) }
						/>
						<SwitcherControl
							label={ __( 'Low Stock Only', 'gslider-blocks' ) }
							options={ LOW_STOCK_OPTIONS }
							value={ Boolean( attributes.lowStockOnly ) }
							onChange={ ( value ) =>
								setAttributes( { lowStockOnly: value } )
							}
							help={ __(
								'Products whose managed stock is above zero and at or under the store’s low stock threshold (WooCommerce › Settings › Products › Inventory).',
								'gslider-blocks'
							) }
						/>
					</>
				) }
				{ ! isPicked && (
					<SwitcherControl
						label={ __(
							'Products Without an Image',
							'gslider-blocks'
						) }
						options={ OUT_OF_STOCK_OPTIONS }
						value={ Boolean( attributes.onlyWithImage ) }
						onChange={ ( value ) =>
							setAttributes( { onlyWithImage: value } )
						}
						help={
							attributes.onlyWithImage
								? __(
										'Only products with an image show, so no placeholder card appears; the carousel fills up from the others.',
										'gslider-blocks'
								  )
								: __(
										'Products without an image show WooCommerce’s placeholder.',
										'gslider-blocks'
								  )
						}
					/>
				) }
				{ ! isPicked && (
					<>
						<InputControls
							label={ __( 'Keyword', 'gslider-blocks' ) }
							value={ productKeyword || '' }
							onChangeValue={ ( value ) =>
								setAttributes( { productKeyword: value ?? '' } )
							}
							helpText={ __(
								'Products whose name, description or SKU has this text. The editor preview matches names and SKUs.',
								'gslider-blocks'
							) }
						/>
						<AuthorAndFieldFilters
							attributes={ attributes }
							setAttributes={ setAttributes }
						/>
						<ProductTypeFilters
							attributes={ attributes }
							setAttributes={ setAttributes }
						/>
						<SelectControls
							label={ __( 'Published', 'gslider-blocks' ) }
							options={ PUBLISHED_OPTIONS }
							value={ publishedRange || 'any' }
							onChange={ ( value ) =>
								setAttributes( { publishedRange: value } )
							}
						/>
						{ publishedRange === 'dates' && (
							<>
								<InputControls
									label={ __( 'From', 'gslider-blocks' ) }
									value={ publishedAfter || '' }
									onChangeValue={ ( value ) =>
										setAttributes( {
											publishedAfter: (
												value ?? ''
											).trim(),
										} )
									}
									helpText={ dateHelp( publishedAfter ) }
								/>
								<InputControls
									label={ __( 'To', 'gslider-blocks' ) }
									value={ publishedBefore || '' }
									onChangeValue={ ( value ) =>
										setAttributes( {
											publishedBefore: (
												value ?? ''
											).trim(),
										} )
									}
									helpText={ dateHelp( publishedBefore ) }
								/>
								<p className="components-base-control__help">
									{ __(
										'Whole days in the site timezone; leave one empty for an open range.',
										'gslider-blocks'
									) }
								</p>
							</>
						) }
						{ publishedRange === 'last_days' && (
							<SelectControls
								label={ __( 'Days', 'gslider-blocks' ) }
								options={ lastDaysOptions(
									Number( publishedLastDays ) || 30
								) }
								value={ String(
									Number( publishedLastDays ) || 30
								) }
								onChange={ ( value ) =>
									setAttributes( {
										publishedLastDays: parseInt(
											value,
											10
										),
									} )
								}
							/>
						) }
					</>
				) }
				{ source !== 'on_sale' && (
					<>
						<SelectControls
							label={ __( 'Sale Products', 'gslider-blocks' ) }
							options={ SALE_FILTER_OPTIONS }
							value={ saleFilter || 'all' }
							onChange={ ( value ) =>
								setAttributes( { saleFilter: value } )
							}
						/>
						<p className="components-base-control__help">
							{ saleFilter === 'not_on_sale'
								? __(
										'Products on sale do not show, including a variable product with a variation on sale.',
										'gslider-blocks'
								  )
								: __(
										'Narrows the products of the source to those on sale, or leaves them out.',
										'gslider-blocks'
								  ) }
						</p>
					</>
				) }
			</FilterGroup>

			<FilterGroup
				title={ __( 'Exclude', 'gslider-blocks' ) }
				count={ activeSettings.exclude }
			>
				<Select2Control
					label={ __( 'Exclude Categories', 'gslider-blocks' ) }
					options={ categoryOptions }
					value={ attributes.excludeCategories || [] }
					onChange={ ( ids ) =>
						setAttributes( { excludeCategories: ids } )
					}
					isMulti
					isClearable
					placeholder={ __( 'None', 'gslider-blocks' ) }
				/>
				<Select2Control
					label={ __( 'Exclude Tags', 'gslider-blocks' ) }
					options={ tagOptions }
					value={ attributes.excludeTags || [] }
					onChange={ ( ids ) =>
						setAttributes( { excludeTags: ids } )
					}
					isMulti
					isClearable
					placeholder={ __( 'None', 'gslider-blocks' ) }
				/>
				<ProductPicker
					pickedIds={ excludedIds }
					onChange={ ( ids ) =>
						setAttributes( { excludeProducts: ids.join( ',' ) } )
					}
					label={ __( 'Exclude Products', 'gslider-blocks' ) }
					placeholder={ __( 'None', 'gslider-blocks' ) }
				/>
				<p className="components-base-control__help">
					{ __(
						'Excluded categories, tags and products never show, whatever the source or the other filters, picked products included.',
						'gslider-blocks'
					) }
				</p>
				<SwitcherControl
					label={ __( 'Out-of-Stock Products', 'gslider-blocks' ) }
					options={ OUT_OF_STOCK_OPTIONS }
					value={ Boolean( hideOutOfStock ) }
					onChange={ ( value ) =>
						setAttributes( { hideOutOfStock: value } )
					}
					help={
						hideOutOfStock
							? __(
									'Sold-out products do not show in this carousel.',
									'gslider-blocks'
							  )
							: __(
									'Sold-out products show, unless the shop hides them (WooCommerce › Settings › Products › Inventory).',
									'gslider-blocks'
							  )
					}
				/>
			</FilterGroup>

			<FilterGroup
				title={ __( 'More', 'gslider-blocks' ) }
				count={ activeSettings.more }
			>
				{ ! isSetList && ! isProductList && ! isRecent && (
					<ResponsiveRangeControl
						label={ __( 'Offset', 'gslider-blocks' ) }
						rangeValue={ offset }
						onChangeValue={ ( value ) =>
							setAttributes( {
								offset: syncAllDevices(
									offset,
									value,
									deviceType
								) as Responsive< string | number >,
							} )
						}
						deviceType={ deviceType }
						min={ 0 }
						max={ 100 }
						step={ 1 }
						resetFallbackValue="0"
						isRangeUnit={ false }
					/>
				) }
				{ ! isSetList &&
					! isRanked &&
					! isSetOrder &&
					source !== 'featured' &&
					( attributes.featuredFilter || 'all' ) === 'all' && (
						<SwitcherControl
							label={ __(
								'Featured Products First',
								'gslider-blocks'
							) }
							options={ FEATURED_FIRST_OPTIONS }
							value={ Boolean( attributes.featuredFirst ) }
							onChange={ ( value ) =>
								setAttributes( {
									featuredFirst: value,
								} )
							}
						/>
					) }
				<InputControls
					label={ __( 'Name for Screen Readers', 'gslider-blocks' ) }
					value={ attributes.carouselLabel || '' }
					onChangeValue={ ( value ) =>
						setAttributes( { carouselLabel: value } )
					}
					helpText={ __(
						'Screen readers announce the products as a region with this name. Leave empty to name it by the source, such as “On sale products”. No need to add “carousel”.',
						'gslider-blocks'
					) }
				/>
			</FilterGroup>
		</PanelBody>
	);
};

export default ProductsPanel;
