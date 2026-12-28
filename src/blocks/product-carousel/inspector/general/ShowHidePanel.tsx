/* eslint-disable import/no-unresolved */
import { __ } from '@wordpress/i18n';
import { PanelBody } from '@wordpress/components';
import ResponsiveToggleControl from '@Components/responsive-toggle-control';
import ContentOrderControl from '@Components/content-order-control';
import { normalizeElementOrder } from '../../content-order';
import { keepsPagination } from '../../components/wayToMove';
import type { ShowHidePanelProps } from '../../types';

/** Parts of the card body, for the order control. */
const ORDER_ITEMS = [
	{
		key: 'terms',
		label: __( 'Categories and Tags', 'gslider-blocks' ),
		icon: 'category',
	},
	{ key: 'name', label: __( 'Name', 'gslider-blocks' ), icon: 'heading' },
	{
		key: 'description',
		label: __( 'Description', 'gslider-blocks' ),
		icon: 'editor-alignleft',
	},
	{
		key: 'rating',
		label: __( 'Rating', 'gslider-blocks' ),
		icon: 'star-filled',
	},
	{ key: 'price', label: __( 'Price', 'gslider-blocks' ), icon: 'tag' },
	{
		key: 'meta',
		label: __( 'Product Details', 'gslider-blocks' ),
		icon: 'list-view',
	},
	{
		key: 'stock',
		label: __( 'Stock', 'gslider-blocks' ),
		icon: 'archive',
	},
	{ key: 'button', label: __( 'Button', 'gslider-blocks' ), icon: 'cart' },
];

/** Toggles that still apply when the theme's own card prints each product. */
const CAROUSEL_TOGGLES = [ 'showNavigation', 'showPagination' ];

const TOGGLE_ITEMS = [
	{ key: 'showNavigation', label: __( 'Show Navigation', 'gslider-blocks' ) },
	{ key: 'showPagination', label: __( 'Show Pagination', 'gslider-blocks' ) },
	{ key: 'showProductImage', label: __( 'Show Image', 'gslider-blocks' ) },
	{ key: 'showSaleBadge', label: __( 'Show Sale Badge', 'gslider-blocks' ) },
	{
		key: 'showCategoryLabel',
		label: __( 'Show Categories', 'gslider-blocks' ),
	},
	{ key: 'showTagLabel', label: __( 'Show Tags', 'gslider-blocks' ) },
	{ key: 'showProductName', label: __( 'Show Name', 'gslider-blocks' ) },
	{
		key: 'showProductDescription',
		label: __( 'Show Description', 'gslider-blocks' ),
	},
	{ key: 'showProductRating', label: __( 'Show Rating', 'gslider-blocks' ) },
	{ key: 'showProductPrice', label: __( 'Show Price', 'gslider-blocks' ) },
	{ key: 'showProductSku', label: __( 'Show SKU', 'gslider-blocks' ) },
	{ key: 'showProductBrand', label: __( 'Show Brand', 'gslider-blocks' ) },
	{
		key: 'showProductWeight',
		label: __( 'Show Weight', 'gslider-blocks' ),
	},
	{
		key: 'showProductDimensions',
		label: __( 'Show Dimensions', 'gslider-blocks' ),
	},
	{
		key: 'showCustomField',
		label: __( 'Show Custom Field', 'gslider-blocks' ),
	},
	{
		key: 'showStockLabel',
		label: __( 'Show Stock Status', 'gslider-blocks' ),
	},
	{ key: 'showStockBar', label: __( 'Show Stock Bar', 'gslider-blocks' ) },
	{
		key: 'showOutOfStockBadge',
		label: __( 'Show Out of Stock Badge', 'gslider-blocks' ),
	},
	{
		key: 'showVariations',
		label: __( 'Show Variation Choice', 'gslider-blocks' ),
	},
	{
		key: 'showSaleCountdown',
		label: __( 'Show Sale Countdown', 'gslider-blocks' ),
	},
	{
		key: 'showBuyNow',
		label: __( 'Show Buy Now Button', 'gslider-blocks' ),
	},
	{
		key: 'showQuickView',
		label: __( 'Show Quick View Button', 'gslider-blocks' ),
	},
	{
		key: 'showQuantity',
		label: __( 'Show Quantity', 'gslider-blocks' ),
	},
	{
		key: 'showShareButton',
		label: __( 'Show Share Button', 'gslider-blocks' ),
	},
	{
		key: 'showAddToCart',
		label: __( 'Show Add to Cart Button', 'gslider-blocks' ),
	},
] as const;

/**
 * Inspector panel for showing the carousel's arrows and pagination and the
 * card's image, sale badge, name and price per device, as in Post Carousel.
 * The sale badge sits on the image, so it shows only where the image does.
 *
 * @param props               Component properties.
 * @param props.attributes    Current block attributes.
 * @param props.setAttributes Block attribute setter callback.
 * @param props.deviceType    Active responsive viewport.
 * @param props.themeCard     Whether the theme's card prints each product.
 * @param props.isOpen        Whether panel is expanded.
 * @param props.onToggle      Panel toggle callback.
 * @return Show/Hide panel element.
 */
const ShowHidePanel = ( {
	attributes,
	setAttributes,
	deviceType,
	themeCard = false,
	isOpen,
	onToggle,
}: ShowHidePanelProps ) => (
	<PanelBody
		title={ __( 'Show / Hide Elements', 'gslider-blocks' ) }
		opened={ isOpen }
		onToggle={ onToggle }
	>
		{ ( themeCard
			? TOGGLE_ITEMS.filter( ( { key } ) =>
					CAROUSEL_TOGGLES.includes( key )
			  )
			: TOGGLE_ITEMS
		).map( ( { key, label } ) => (
			<ResponsiveToggleControl
				key={ key }
				label={ label }
				toggleValue={ attributes[ key ] }
				setToggleValue={ ( value ) =>
					setAttributes( { [ key ]: value } )
				}
				deviceType={ deviceType }
				setAttributes={ setAttributes }
			/>
		) ) }

		{ keepsPagination( attributes, deviceType ) && (
			<p className="components-base-control__help">
				{ __(
					'With the navigation and the pagination both off on this device, the page keeps the pagination here, so visitors can move without dragging.',
					'gslider-blocks'
				) }
			</p>
		) }

		{ themeCard && (
			<p className="components-base-control__help">
				{ __(
					'The theme’s card decides which parts it shows and in what order (Card Source).',
					'gslider-blocks'
				) }
			</p>
		) }

		{ ! themeCard && (
			<ContentOrderControl
				label={ __( 'Card Elements Order', 'gslider-blocks' ) }
				items={ ORDER_ITEMS }
				order={ normalizeElementOrder( attributes.cardElementOrder ) }
				onChange={ ( order ) =>
					setAttributes( { cardElementOrder: order } )
				}
				help={ __(
					'Drag the parts to change their order in the card, under or beside the image.',
					'gslider-blocks'
				) }
			/>
		) }
	</PanelBody>
);

export default ShowHidePanel;
