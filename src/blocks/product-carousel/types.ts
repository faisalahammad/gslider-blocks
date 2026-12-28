import type { ShadowValues } from '@Components/box-shadow-control';
import type { CarouselAttributes, GlobalAttributes } from '@Carousel/types';
import type {
	AttributeValue,
	Device,
	Responsive,
	StoreProduct,
} from '@Utils/types';
import type {
	AnchorHTMLAttributes,
	MouseEvent,
	ReactNode,
	RefObject,
} from 'react';
import type { SwiperOptions } from 'swiper/types';
import type attributes from './attributes';
import type { cardParts } from './components/ProductPreview';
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

/** A category, a tag or a brand of a product. */
interface ProductTerm {
	id: number;
	name: string;
	slug: string;
	link?: string;
}

interface ProductImage {
	src: string;
	srcset?: string;
	sizes?: string;
	thumbnail?: string;
	thumbnail_srcset?: string;
	thumbnail_sizes?: string;
	alt?: string;
}

interface ProductAttribute {
	/** 0 for an attribute of this product only. */
	id: number;
	name: string;
	has_variations: boolean;
	terms?: { slug: string; name: string }[];
}

/** What the card reads of a product, or of a variation, of the Store API. */
export interface Product extends StoreProduct {
	name: string;
	type?: string;
	/** The values of a variation, such as `Color: Blue, Size: S`. */
	variation?: string;
	permalink?: string;
	short_description?: string;
	description?: string;
	on_sale?: boolean;
	prices?: StoreProduct[ 'prices' ] & {
		regular_price?: string;
		sale_price?: string;
	};
	price_html?: string;
	average_rating: string;
	review_count: number;
	images?: ProductImage[];
	categories?: ProductTerm[];
	tags?: ProductTerm[];
	brands?: ProductTerm[];
	attributes?: ProductAttribute[];
	variations?: { id: number }[];
	is_purchasable?: boolean;
	is_in_stock?: boolean;
	is_on_backorder?: boolean;
	sold_individually?: boolean;
	stock_availability?: { text?: string; class?: string };
	add_to_cart?: {
		text?: string;
		description?: string;
		minimum?: number;
		maximum?: number;
		multiple_of?: number;
	};
	weight?: string;
	dimensions?: Record< string, string >;
	formatted_weight?: string;
	formatted_dimensions?: string;
}

/** A badge beside the sale badge. */
export interface BadgeItem {
	key: string;
	className: string;
	text: string;
	/** Corner of the image. */
	position: string;
}

export interface BadgeSettings {
	items: BadgeItem[];
	newDays: number;
	bestSellerCount: number;
	topRatedMin: number;
	customCategories: number[];
	customTags: number[];
}

/** IDs of the products that earn a badge, `null` until they are known. */
export interface BadgeData {
	fresh: Set< number > | null;
	featured: Set< number > | null;
	bestSellers: Set< number > | null;
}

/** A product of the REST API of WooCommerce, with its custom fields. */
export interface MetaRow {
	id: number;
	meta_data?: { key: string; value: unknown }[];
}

/** The rows of the last answer, with the request they answer. */
export interface MetaRows {
	path: string | null;
	rows: MetaRow[];
}

/** The variations of the last answer, with the IDs of their products. */
export interface LoadedVariations {
	key: string;
	list: Product[];
}

/** What the server answers about the slider around the cards. */
export interface SliderParts {
	settings?: SwiperOptions;
	/** Classes of the wrapper. */
	classes?: string[];
	regionLabel?: string;
	/** Markup, empty for a part that is off. */
	navInside: string;
	navOutside: string;
	paginationInside: string;
	paginationOutside: string;
	playPause: string;
}

export interface SliderShell extends SliderParts {
	/** Another one for each answer. */
	version: number;
	/** The preset the slider was built for. */
	presetStyle: string;
}

export interface EditorSwiperProps {
	/** The `.swiper` element. */
	swiperRef: RefObject< HTMLElement >;
	shell: SliderShell | null;
	/** Previewed device. */
	deviceType: Device;
	/** Whether the autoplay holds. */
	isHeld: boolean;
	/** Changes when the slides change. */
	rebuildKey: string;
}

/** The line of the custom field. */
export interface CustomField {
	label: string;
	value: string;
}

/** One line of the product details. */
export interface MetaItem {
	key: string;
	label: string;
	value: string;
	/** Label of the custom field. */
	custom?: string;
}

/** The categories or the tags of a card. */
export interface TermGroup {
	className: string;
	terms: ProductTerm[];
	/** Most terms shown. */
	max: string | number;
	/** Text for the number of terms left out. */
	more: ( count: number ) => string;
}

export type ImageLinkProps = AnchorHTMLAttributes< HTMLAnchorElement > & {
	[ data: `data-${ string }` ]: string;
};

type CardParts = ReturnType< typeof cardParts >;

export type ProductCardProps = Partial<
	Omit< CardParts, 'metaShown' | 'metaLabels' >
> & {
	product: Product;
	/** Which details show, and their labels, by key. */
	metaShown?: Record< string, boolean >;
	metaLabels?: Record< string, string >;
	customField?: CustomField | null;
	badges?: BadgeItem[];
	video?: { type: string; id: string } | null;
	lazyLoad?: boolean;
	/** Which of the four card colors it takes, 0 for none. */
	colorNumber?: number;
	slideClass?: string;
};

/** Props of a part of the card. */
export interface CardPartProps {
	product: Product;
}

type LinkClick = ( event: MouseEvent ) => void;

export interface ProductImageProps extends CardPartProps {
	lazyLoad: boolean;
	size: string;
	placeholderUrl: string;
}

export interface NameTextProps {
	name: string;
	type: string;
	limit: string | number;
}

export interface ProductDescriptionProps extends CardPartProps {
	source: string;
	limitType: string;
	limit: string | number;
	showReadMore: boolean;
	readMoreText: string;
	link: string;
	name: string;
	onClick: LinkClick;
}

export interface ProductMetaProps extends CardPartProps {
	shown: Record< string, boolean >;
	labels: Record< string, string >;
	customField: CustomField | null;
	isTable: boolean;
}

export interface ProductTermsProps extends CardPartProps {
	showCategories: boolean;
	showTags: boolean;
	categoryMax: string | number;
	tagMax: string | number;
	linked: boolean;
	onClick: LinkClick;
}

export interface ProductRatingProps extends CardPartProps {
	showReviewCount: boolean;
	showEmptyRating: boolean;
	shownOnHover?: boolean;
	isCompact?: boolean;
}

export interface ProductStockProps extends CardPartProps {
	showLabel: boolean;
	showBar: boolean;
}

export interface AddToCartButtonProps extends CardPartProps {
	buttonText: string;
}

export interface QuantityFieldProps extends CardPartProps {
	name: string;
}

export interface ShareAreaProps {
	name: string;
	link: string;
	text: string;
	networks: string[];
	onClick: LinkClick;
}

export interface QuickViewButtonProps {
	text: string;
	name: string;
	isIcon: boolean;
	onClick: LinkClick;
}

export interface LoadingCardsProps {
	count: number;
	/** Space between the cards in pixels. */
	gap: number;
	/** Narrowest card in pixels, 0 to show them all. */
	minWidth: number;
}

export type SetAttributes = (
	attributes: Partial< ProductCarouselAttributes >
) => void;

export interface ProductPreviewProps {
	attributes: ProductCarouselAttributes;
	setAttributes: SetAttributes;
	/** 0 when the post is not a product. */
	currentProductId: number;
	isSelected?: boolean;
	deviceType?: Device;
	shell: SliderShell | null;
	/** Whether the first slider is still to come. */
	isWaiting?: boolean;
	/** Gets the number of cards shown. */
	onCount?: ( count: number ) => void;
}

/** Props of every panel of the inspector. */
export interface PanelProps {
	attributes: ProductCarouselAttributes;
	setAttributes: SetAttributes;
	isOpen: boolean;
	onToggle: () => void;
}

/** Props of a panel with settings for each device. */
export interface DevicePanelProps extends PanelProps {
	/** Active responsive viewport. */
	deviceType: Device;
}

export interface ShowHidePanelProps extends DevicePanelProps {
	/** Whether the theme's card prints each product. */
	themeCard?: boolean;
}

/** Props of a group of controls inside a panel. */
export type ControlsProps = Pick< PanelProps, 'attributes' | 'setAttributes' >;

export interface FilterGroupProps {
	title: string;
	/** Number of its settings in use. */
	count: number;
	children: ReactNode;
}

interface TermRecord {
	id: number;
	name: string;
	parent: number;
	count: number;
}

export interface User {
	id: number;
	name?: string;
}

/** What the Products panel reads of the `core` store. */
export interface CoreSelectors {
	getEntityRecords: (
		kind: string,
		name: string,
		query: Record< string, string | number >
	) => TermRecord[] | null;
	getUsers: ( query: Record< string, string | number > ) => User[] | null;
	canUser: ( action: string, resource: string ) => boolean | undefined;
}

export interface BrandPickerProps {
	value: number[];
	/** Whether brands are the source. */
	isSource: boolean;
	setAttributes: SetAttributes;
}

export interface TaxonomyTermPickerProps {
	taxonomy: string;
	value: number[];
	setAttributes: SetAttributes;
}

export interface ProductPickerProps {
	pickedIds: number[];
	onChange: ( ids: number[] ) => void;
	label: string;
	placeholder: string;
	/** Whether several products can be picked. */
	isMulti?: boolean;
}

export interface ProductOption {
	value: number;
	label: string;
}

/** A global product attribute of the Store API. */
export interface StoreAttribute {
	id: number;
	name: string;
	taxonomy: string;
}

/** A term of a global product attribute. */
export interface StoreAttributeTerm {
	id: number;
	name: string;
	count: number;
}

export interface AttributeFilterProps {
	/** Attribute taxonomy, such as pa_color; empty for none. */
	attribute: string;
	terms: number[];
	match: string;
	setAttributes: SetAttributes;
}

export interface SkuFieldProps {
	/** SKUs, comma separated. */
	value: string;
	/** The SKUs as the block reads them. */
	skus: string[];
	setAttributes: SetAttributes;
}

/** An image size that the site has. */
export interface NamedImageSize {
	slug: string;
	name?: string;
}

/** One entry of the list of image sizes. */
export interface ImageSizeOption {
	label: string;
	value: string;
}

/** What the Product Image panel reads of the block editor store. */
export interface BlockEditorSelectors {
	getSettings: () => { imageSizes?: NamedImageSize[] };
}

/** Range and default of a way to limit a text. */
export interface Limit {
	label: string;
	max: number;
	fallback: string | number;
}

/** The number that a badge's rule uses. */
export interface BadgeNumberSetting {
	key: 'newBadgeDays' | 'bestSellerBadgeCount' | 'topRatedBadgeMin';
	label: string;
	min: number;
	max: number;
	step: number;
	fallback: string;
}

export interface BadgeNumberProps extends ControlsProps {
	badgeKey: string;
	deviceType: Device;
}

type Tab = 'general' | 'styles' | 'advanced';

/** The open panel of each tab, `null` for none. */
export type OpenPanels = Record< Tab, string | null >;

/** What the editor reads of the definition of an attribute. */
export interface AttributeDefinition {
	default?: unknown;
}

export interface EditProps {
	attributes: ProductCarouselAttributes;
	setAttributes: SetAttributes;
	clientId: string;
	isSelected: boolean;
	/** The post being edited. */
	context?: { postType?: string; postId?: string | number };
}

/** What the server says about WooCommerce. */
export interface WooCommerceStatus {
	active: boolean;
	supported: boolean;
	version: string;
	minVersion: string;
}

/** The ways a list of products or terms is saved in a block. */
export type SavedIds = ( number | string | { id?: number | string } )[];

interface ProductOrder {
	orderBy?: string;
	order?: string;
}

/** The query of WooCommerce's Product Collection block. */
export interface CollectionQuery extends ProductOrder {
	perPage?: number;
	offset?: number;
	featured?: boolean;
	taxQuery?: { product_cat?: SavedIds; product_tag?: SavedIds };
	woocommerceOnSale?: boolean;
	woocommerceHandPickedProducts?: SavedIds;
	woocommerceStockStatus?: string[];
}

/** What a transform reads of the Product Collection block. */
export interface CollectionAttributes {
	query?: CollectionQuery;
	collection?: string;
	displayLayout?: { type?: string; columns?: number };
	anchor?: string;
}

/** What a transform reads of WooCommerce's older product grids. */
export interface LegacyGridAttributes {
	products?: SavedIds;
	categories?: SavedIds;
	tags?: SavedIds;
	columns?: number;
	rows?: number;
	/** The parts that are switched off are `false`. */
	contentVisibility?: Record< string, boolean >;
	stockStatus?: string[];
	orderby?: string;
}

/** What a transform reads of the Post Carousel, with the shared settings. */
export interface PostCarouselAttributes extends ProductOrder {
	postType?: string;
	taxonomyQuery?: Record< string, SavedIds >;
	taxonomyFilterTypes?: Record< string, string >;
	includePosts?: string;
	postsPerPage?: Responsive< number | string >;
	offset?: Responsive< number | string >;
	globalID?: string;
	globalClass?: string;
}
