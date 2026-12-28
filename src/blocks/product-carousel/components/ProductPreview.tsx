/* eslint-disable import/no-unresolved */
/**
 * WordPress dependencies
 */
import { __, _n, sprintf } from '@wordpress/i18n';
import { Button } from '@wordpress/components';
import { useEffect, useRef } from '@wordpress/element';

/**
 * Internal dependencies
 */
import { useProductQuery } from '@Utils/hooks/useProductQuery';
import { useProductTaxonomies } from '@Utils/hooks/useProductTaxonomies';
import { useSkuLookup } from '@Utils/hooks/useSkuLookup';
import {
	getProductQueryArgs,
	parseProductQueryOptions,
	MAX_PRODUCTS,
	keepWithImage,
} from '@Utils/getProductQueryArgs';
import { MIN_CARD_WIDTH } from '@Carousel/fitColumns';
import { toAllDevices } from '@Carousel/inspector/deviceIndependent';
import ProductCard from './ProductCard';
import { useEditorSwiper, showsEditorDesktopGrid } from './useEditorSlider';
import { useVariationCards } from './useVariationCards';
import { useCustomField } from './useCustomField';
import { parseVideo } from '@Carousel/embedVideo';
import {
	BADGE_POSITIONS,
	parseBadges,
	useBadgeData,
	badgesFor,
} from './productBadges';
import type {
	LoadingCardsProps,
	Product,
	ProductCarouselAttributes,
	ProductPreviewProps,
	Responsive,
} from '../types';

/**
 * What the page shows in place of the editor's latest products, for the
 * sources the Store API cannot preview.
 */
const PREVIEW_NOTES: Record< string, string > = {
	upsells: __(
		'The editor shows the latest products. On the page, this shows the upsells of the product, in the order set on it.',
		'gslider-blocks'
	),
	cross_sells: __(
		'The editor shows the latest products. On the page, this shows the cross-sells of the product, in the order set on it, or on the cart page those of the products in the cart.',
		'gslider-blocks'
	),
	in_cart: __(
		'The editor shows the fallback products, or the latest. On the page, each visitor sees the products in their cart, and the carousel follows the cart as it changes; with an empty cart, the fallback shows, or nothing.',
		'gslider-blocks'
	),
	recently_viewed: __(
		'The editor shows the fallback products, or the latest. On the page, each visitor sees the products they viewed, most recent first; without any, the fallback shows, or nothing.',
		'gslider-blocks'
	),
};

/** Most placeholder cards shown while the products load. */
const MAX_PLACEHOLDERS = 6;

/**
 * What to tell the author when the query shows no product.
 *
 * @param source        Product source.
 * @param nothingChosen Whether the source has no category, tag or product chosen.
 * @return Message.
 */
const emptyMessage = ( source: string, nothingChosen: boolean ) => {
	switch ( nothingChosen || source === 'latest' ? source : '' ) {
		case 'category':
			return {
				title: __( 'No product category chosen', 'gslider-blocks' ),
				description: __(
					'Choose at least one product category, or show other products.',
					'gslider-blocks'
				),
			};
		case 'tag':
			return {
				title: __( 'No product tag chosen', 'gslider-blocks' ),
				description: __(
					'Choose at least one product tag, or show other products.',
					'gslider-blocks'
				),
			};
		case 'sku':
			return {
				title: __( 'No product with these SKUs', 'gslider-blocks' ),
				description: __(
					'Enter the SKUs of published products, separated by commas, or show other products.',
					'gslider-blocks'
				),
			};
		case 'brand':
			return {
				title: __( 'No brand chosen', 'gslider-blocks' ),
				description: __(
					'Choose at least one brand, or show other products.',
					'gslider-blocks'
				),
			};
		case 'taxonomy':
			return {
				title: __( 'No term chosen', 'gslider-blocks' ),
				description: __(
					'Choose a taxonomy and at least one of its terms, or show other products.',
					'gslider-blocks'
				),
			};
		case 'related':
			return {
				title: __( 'Related products show here', 'gslider-blocks' ),
				description: __(
					'On a product page, this shows products related to that product. Choose a product to preview them, or choose what shows on other pages.',
					'gslider-blocks'
				),
			};
		case 'picked':
			return {
				title: __( 'No product picked', 'gslider-blocks' ),
				description: __(
					'Pick the products to show, or show other products.',
					'gslider-blocks'
				),
			};
		case 'latest':
			return {
				title: __( 'No products to show yet', 'gslider-blocks' ),
				description: __(
					'Publish products in WooCommerce and make sure they are visible in the shop.',
					'gslider-blocks'
				),
			};
		default:
			return {
				title: __(
					'No products match these settings',
					'gslider-blocks'
				),
				description: __(
					'No published product that is visible in the shop matches these settings. Change them, or show other products.',
					'gslider-blocks'
				),
			};
	}
};

/**
 * Placeholder cards while the products and their slider load: one row with
 * the columns of the slider, so little moves when it takes their place. As
 * many cards show as fit at their narrowest; the others wrap out of sight.
 *
 * @param props          Component props.
 * @param props.count    Number of cards.
 * @param props.gap      Space between the cards in pixels.
 * @param props.minWidth Narrowest card in pixels, 0 to show them all.
 * @return Placeholder cards.
 */
const LoadingCards = ( { count, gap, minWidth }: LoadingCardsProps ) => (
	<div
		className="gslider-product-carousel-preview is-loading"
		style={ {
			columnGap: gap,
			gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, max(${ minWidth }px, (100% - ${
				( count - 1 ) * gap
			}px) / ${ count })), 1fr))`,
		} }
		aria-busy="true"
	>
		{ Array.from( { length: count } ).map( ( _, index ) => (
			<div
				key={ index }
				className="gslider-product-carousel-placeholder"
				aria-hidden="true"
			>
				<div className="gslider-product-carousel-placeholder-image" />
				<div className="gslider-product-carousel-placeholder-line" />
				<div className="gslider-product-carousel-placeholder-line is-short" />
			</div>
		) ) }
	</div>
);

/**
 * Whether a per-device toggle shows on at least one device, as
 * ProductCarouselRenderer::build_card_context() decides for the front end.
 * A missing toggle means its default: shown, unless `missing` says otherwise.
 *
 * @param toggle  Per-device map.
 * @param missing Value of a missing toggle.
 * @return True when the part prints.
 */
const onAnyDevice = ( toggle: Responsive< boolean >, missing = true ) =>
	! toggle || typeof toggle !== 'object'
		? missing
		: ( [ 'Desktop', 'Tablet', 'Mobile' ] as const ).some(
				( device ) => !! toggle[ device ]
		  );

/**
 * The card parts that print; styling.js hides them per device.
 *
 * @param attributes Block attributes.
 * @return ProductCard props.
 */
/**
 * The video of a product in the preview: a link read like the server reads
 * it, or a media library ID, which the preview shows as a file video.
 *
 * @param value Value of the video field.
 * @return `{ type, id }` or null.
 */
const editorVideo = ( value: string ) =>
	/^\d+$/.test( String( value || '' ) )
		? { type: 'file', id: String( value ) }
		: parseVideo( value );

export const cardParts = ( attributes: ProductCarouselAttributes ) => ( {
	showImage: onAnyDevice( attributes.showProductImage ),
	showName: onAnyDevice( attributes.showProductName ),
	showPrice: onAnyDevice( attributes.showProductPrice ),
	showBadge: onAnyDevice( attributes.showSaleBadge ),
	showButton: onAnyDevice( attributes.showAddToCart ),
	buttonText: attributes.addToCartText || '',
	showRating: onAnyDevice( attributes.showProductRating ),
	showReviewCount: !! attributes.showReviewCount,
	showEmptyRating: !! attributes.showEmptyRating,
	swapPriceWithRating: !! attributes.swapPriceWithRating,
	ratingStyle: attributes.ratingStyle || 'stars',
	ratingBesideLabels: !! attributes.ratingBesideLabels,
	priceBesideName: !! attributes.priceBesideName,
	priceBesideButton:
		!! attributes.priceBesideButton &&
		! onAnyDevice( attributes.actionsOverImage, false ),
	showStock: onAnyDevice( attributes.showStockLabel, false ),
	showStockBar: onAnyDevice( attributes.showStockBar, false ),
	badgeContent: attributes.saleBadgeContent || 'text',
	badgeText: attributes.saleBadgeText || '',
	showOutOfStockBadge: onAnyDevice( attributes.showOutOfStockBadge ),
	outOfStockText: attributes.outOfStockBadgeText || '',
	showCategories: onAnyDevice( attributes.showCategoryLabel, false ),
	showTags: onAnyDevice( attributes.showTagLabel, false ),
	categoryMax: attributes.categoryLabelMax?.Desktop ?? 2,
	tagMax: attributes.tagLabelMax?.Desktop ?? 2,
	termLinks: attributes.termLabelLink !== false,
	nameTag: attributes.productNameTag || 'h3',
	hoverEffect: attributes.imageHoverEffect || 'none',
	imageSize: attributes.productImageSize || 'woocommerce_thumbnail',
	imageLightbox: !! attributes.imageLightbox,
	placeholderUrl:
		attributes.productPlaceholderId > 0
			? attributes.productPlaceholderUrl || ''
			: '',
	nameLimitType: attributes.productNameLimitType || 'lines',
	nameLimit: attributes.productNameLimit?.Desktop ?? 2,
	showDescription: onAnyDevice( attributes.showProductDescription, false ),
	showShare: onAnyDevice( attributes.showShareButton, false ),
	showQuantity: onAnyDevice( attributes.showQuantity, false ),
	showVariations: onAnyDevice( attributes.showVariations, false ),
	showBuyNow: onAnyDevice( attributes.showBuyNow, false ),
	buyNowText: attributes.buyNowText || '',
	showQuickView: onAnyDevice( attributes.showQuickView, false ),
	quickViewText: attributes.quickViewText || '',
	quickViewStyle: attributes.quickViewStyle || 'text',
	imageOnEveryDevice: ( [ 'Desktop', 'Tablet', 'Mobile' ] as const ).every(
		( device ) => attributes.showProductImage?.[ device ] !== false
	),
	shareText: attributes.shareButtonText || '',
	shareNetworks: attributes.shareNetworks || [],
	metaStyle: attributes.productMetaStyle || 'inline',
	metaShown: {
		sku: onAnyDevice( attributes.showProductSku, false ),
		brand: onAnyDevice( attributes.showProductBrand, false ),
		weight: onAnyDevice( attributes.showProductWeight, false ),
		dimensions: onAnyDevice( attributes.showProductDimensions, false ),
	},
	metaLabels: {
		sku: attributes.skuLabel || '',
		brand: attributes.brandLabel || '',
		weight: attributes.weightLabel || '',
		dimensions: attributes.dimensionsLabel || '',
	},
	descriptionSource: attributes.productDescriptionSource || 'short',
	descriptionLimitType: attributes.productDescriptionLimitType || 'words',
	descriptionLimit: attributes.productDescriptionLimit?.Desktop ?? 20,
	showReadMore: !! attributes.showReadMore,
	readMoreText: attributes.readMoreText || '',
	elementOrder: attributes.cardElementOrder,
	salePosition: BADGE_POSITIONS.includes( attributes.saleBadgePosition )
		? attributes.saleBadgePosition
		: 'top-left',
	outOfStockPosition: BADGE_POSITIONS.includes(
		attributes.outOfStockBadgePosition
	)
		? attributes.outOfStockBadgePosition
		: 'top-left',
} );

/**
 * Editor preview of the products the block shows, read from the Store API
 * with the block's query attributes. The front end renders the same
 * products in PHP.
 *
 * @param props                  Component props.
 * @param props.attributes       Block attributes.
 * @param props.setAttributes    Attribute setter.
 * @param props.currentProductId ID of the product being edited, 0 when it is not a product.
 * @param props.isSelected       Whether the block is selected; its autoplay holds.
 * @param props.deviceType       Device the editor previews.
 * @param props.shell            The page's slider around the cards, or null until it loads.
 * @param props.isWaiting        Whether the first slider is still to come.
 * @param props.onCount          Receives the number of cards shown.
 * @return Preview.
 */
const ProductPreview = ( {
	attributes,
	setAttributes,
	currentProductId,
	isSelected = false,
	deviceType = 'Desktop',
	shell,
	isWaiting = false,
	onCount,
}: ProductPreviewProps ) => {
	const productTaxonomies = useProductTaxonomies();
	// Brands and another taxonomy count once the store's taxonomies are known.
	const taxonomies = productTaxonomies.isResolved ? productTaxonomies : null;
	const { source, count, skus } = parseProductQueryOptions( attributes );
	const skuLookup = useSkuLookup( source === 'sku' ? skus : [] );
	const query = useProductQuery(
		attributes,
		currentProductId,
		taxonomies,
		skuLookup.ids
	);
	const { error } = query;
	const isLoading = skuLookup.isLoading || query.isLoading;
	// The cap counts cards; picked and SKU lists show every product they find.
	const products = useVariationCards(
		keepWithImage( query.products, attributes ) as Product[],
		attributes,
		source === 'picked' || source === 'sku' ? MAX_PRODUCTS : count
	);
	const badgeSettings = parseBadges( attributes );
	const badgeData = useBadgeData( badgeSettings, products );
	const customFieldValues = useCustomField(
		attributes.customFieldKey,
		products,
		onAnyDevice( attributes.showCustomField, false )
	);
	const videoValues = useCustomField(
		attributes.productVideoKey,
		products,
		Boolean( String( attributes.productVideoKey || '' ).trim() )
	);
	// The page's slider around the cards: settings, arrows and pagination.
	const hasCards = ! isLoading && ! error && products.length > 0;
	const cardCount = hasCards ? products.length : 0;
	useEffect( () => {
		onCount?.( cardCount );
	}, [ cardCount, onCount ] );
	const sliderShell = hasCards ? shell : null;
	const swiperRef = useRef< HTMLDivElement >( null );
	const rebuildKey = products.map( ( product ) => product.id ).join( ',' );
	// The desktop grid of the "Desktop Grid / Mobile Carousel" mode: no Swiper.
	const desktopGrid = showsEditorDesktopGrid( attributes, deviceType );
	useEditorSwiper( {
		swiperRef,
		shell: desktopGrid ? null : sliderShell,
		deviceType,
		isHeld: isSelected,
		rebuildKey,
	} );

	const columns = desktopGrid
		? attributes.desktopGridColumns
		: attributes.carouselPerColumn?.[ deviceType ];

	const loadingCards = (
		<LoadingCards
			count={ Math.max(
				1,
				Math.min(
					count,
					Math.ceil( Number( columns ) || 1 ),
					MAX_PLACEHOLDERS
				)
			) }
			gap={
				Number(
					desktopGrid
						? attributes.desktopGridGap
						: attributes.carouselPerColumnGap?.[ deviceType ]
				) || 0
			}
			// The slider fits its columns the same way, except on phones.
			minWidth={
				desktopGrid || deviceType === 'Mobile' ? 0 : MIN_CARD_WIDTH
			}
		/>
	);

	let content;
	let announcement;

	const isSliderAwaited = hasCards && isWaiting;
	if ( isLoading ) {
		announcement = __( 'Loading products…', 'gslider-blocks' );
		content = loadingCards;
	} else if ( error ) {
		announcement = __(
			'The products could not be loaded',
			'gslider-blocks'
		);
		content = (
			<div className="gslider-product-carousel-message">
				<p className="gslider-product-carousel-message-title">
					{ announcement }
				</p>
				<p className="gslider-product-carousel-message-description">
					{ sprintf(
						/* translators: %s: error message from the WooCommerce Store API. */
						__( 'WooCommerce answered: %s', 'gslider-blocks' ),
						error.message ||
							error.code ||
							__( 'unknown error', 'gslider-blocks' )
					) }
				</p>
			</div>
		);
	} else if ( ! products.length ) {
		const message = emptyMessage(
			source,
			getProductQueryArgs(
				attributes,
				currentProductId,
				taxonomies,
				skuLookup.ids
			) === null
		);
		announcement = message.title;
		content = (
			<div className="gslider-product-carousel-message">
				<p className="gslider-product-carousel-message-title">
					{ message.title }
				</p>
				<p className="gslider-product-carousel-message-description">
					{ message.description }
				</p>
				{ source !== 'latest' && (
					<Button
						variant="secondary"
						onClick={ () =>
							setAttributes( {
								productSource: 'latest',
								// The picked source ignored the offset; the latest source would apply it.
								offset: toAllDevices( 0 ),
							} )
						}
					>
						{ __( 'Show the latest products', 'gslider-blocks' ) }
					</Button>
				) }
			</div>
		);
	} else {
		announcement = isSliderAwaited
			? __( 'Loading products…', 'gslider-blocks' )
			: sprintf(
					/* translators: %d: number of products in the preview. */
					_n(
						'%d product shown.',
						'%d products shown.',
						products.length,
						'gslider-blocks'
					),
					products.length
			  );
		const cards = products.map( ( product, index ) => (
			<ProductCard
				key={ product.id }
				product={ product }
				{ ...cardParts( attributes ) }
				colorNumber={ attributes.cardColors ? ( index % 4 ) + 1 : 0 }
				lazyLoad={ ! isSliderAwaited }
				badges={ badgesFor( product, badgeSettings, badgeData ) }
				video={ editorVideo( videoValues[ product.id ] ) }
				customField={
					customFieldValues[ product.id ]
						? {
								label: attributes.customFieldLabel || '',
								value: customFieldValues[ product.id ],
						  }
						: null
				}
			/>
		) );
		// The page's slider. Without one, after a failed request, the cards sit in a grid.
		// A new element for each slider: Swiper keeps state classes, such as
		// a disabled navigation of the phone preview, on the element it leaves.
		if ( isSliderAwaited ) {
			// Out of sight, the cards load their images for the slider.
			content = (
				<>
					{ loadingCards }
					<div
						className="gslider-product-carousel-preload"
						aria-hidden="true"
					>
						{ cards }
					</div>
				</>
			);
		} else {
			content = sliderShell ? (
				<div
					key={ `${ rebuildKey }|${ deviceType }|${ sliderShell.version }` }
					ref={ swiperRef }
					className="swiper"
					role="region"
					aria-label={ sliderShell.regionLabel || undefined }
				>
					<div className="swiper-wrapper">{ cards }</div>
				</div>
			) : (
				<div className="gslider-product-carousel-preview">
					{ cards }
				</div>
			);
		}
	}

	// One region stays mounted, so screen readers hear each change once.
	return (
		<>
			<div
				className="screen-reader-text"
				role="status"
				aria-live="polite"
			>
				{ announcement }
			</div>
			{ PREVIEW_NOTES[ source ] && (
				<p className="gslider-product-carousel-preview-note">
					{ PREVIEW_NOTES[ source ] }
				</p>
			) }
			{ attributes.cardSource === 'theme' && (
				<p className="gslider-product-carousel-preview-note">
					{ __(
						'The page shows your theme’s product card. The theme renders it only on the page, so the editor shows the GSlider card here.',
						'gslider-blocks'
					) }
				</p>
			) }
			{ content }
		</>
	);
};

export default ProductPreview;
