/**
 * Variations as cards in the editor preview, as ProductVariationCards does
 * on the page: a variable product shows as its variations, with or without
 * its own card, for the sources where that makes sense.
 */

import type { Product, ProductCarouselAttributes } from '../types';

/** Sources whose products can show as variations, as ProductVariationCards::SOURCES. */
export const VARIATION_CARD_SOURCES = [
	'category',
	'tag',
	'brand',
	'taxonomy',
	'picked',
	'sku',
	'on_sale',
];

/**
 * The chosen mode, or `off`.
 *
 * @param attributes Block attributes.
 * @return `off`, `variations` or `both`.
 */
export const variationMode = ( attributes: ProductCarouselAttributes ) =>
	[ 'variations', 'both' ].includes( attributes?.variationCards )
		? attributes.variationCards
		: 'off';

/**
 * Whether variations show as cards for these attributes.
 *
 * @param attributes Block attributes.
 * @return True when they do.
 */
export const showsVariationCards = ( attributes: ProductCarouselAttributes ) =>
	variationMode( attributes ) !== 'off' &&
	VARIATION_CARD_SOURCES.includes( attributes?.productSource || 'latest' );

/**
 * A variation's name as the page shows it: WooCommerce's own title
 * ("Hoodie - Red, No"), or the product's name and the values after a dash.
 *
 * @param product Parent product.
 * @param item    Store API variation.
 * @return Name.
 */
export const variationName = ( product: Product, item: Product ) => {
	if ( String( item.name || '' ).includes( ' - ' ) ) {
		return item.name;
	}
	const values = String( item.variation || '' )
		.split( ', ' )
		.map( ( part ) => part.split( ': ' ).pop() )
		.filter( Boolean )
		.join( ', ' );
	return values ? `${ product.name } – ${ values }` : item.name;
};

/**
 * The cards for the products, with their variations from the Store API.
 * A variation is named "Product – Blue"; a variable product without a
 * variation to show keeps its own card.
 *
 * @param products   Store API products.
 * @param variations Store API variations of those products.
 * @param attributes Block attributes.
 * @param limit      Most cards.
 * @return Products for the cards.
 */
export const expandVariations = (
	products: Product[],
	variations: Product[],
	attributes: ProductCarouselAttributes,
	limit: number
) => {
	const mode = variationMode( attributes );
	const onSale = attributes?.productSource === 'on_sale';
	const hideSoldOut = Boolean( attributes?.hideOutOfStock );
	const cards: Product[] = [];
	products.forEach( ( product ) => {
		if ( product.type !== 'variable' ) {
			cards.push( product );
			return;
		}
		// In the product's own order, as WooCommerce lists its variations.
		const order = ( product.variations || [] ).map( ( item ) => item.id );
		const own = variations
			.filter( ( item ) => item.parent === product.id )
			.filter( ( item ) => ! onSale || item.on_sale )
			.filter( ( item ) => ! hideSoldOut || item.is_in_stock )
			.sort(
				( a, b ) =>
					( order.includes( a.id ) ? order.indexOf( a.id ) : 999 ) -
					( order.includes( b.id ) ? order.indexOf( b.id ) : 999 )
			)
			.map( ( item ) => ( {
				...item,
				name: variationName( product, item ),
			} ) );
		if ( mode === 'both' || ! own.length ) {
			cards.push( product );
		}
		cards.push( ...own );
	} );
	return cards.slice( 0, limit );
};
