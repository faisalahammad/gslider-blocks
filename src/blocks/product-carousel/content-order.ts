/**
 * Order of the parts of the card body, as `cardElementOrder` stores it
 * (`meta` is the SKU, brand, weight and dimensions list).
 * Mirrors ProductCardBuilder::ELEMENT_ORDER: the editor preview and the
 * front end print the parts in the same order.
 */
export const DEFAULT_PRODUCT_ELEMENT_ORDER = [
	'terms',
	'name',
	'description',
	'rating',
	'price',
	'meta',
	'stock',
	'button',
];

/**
 * A complete order of the card parts: unknown and repeated keys are dropped
 * and missing ones are added at the end, in their default order. Mirrors
 * ProductCardBuilder::element_order().
 *
 * @param order Stored order.
 * @return Every card part, once.
 */
export const normalizeElementOrder = ( order: unknown ): string[] => {
	const known = Array.isArray( order )
		? order.filter(
				( key, index ) =>
					DEFAULT_PRODUCT_ELEMENT_ORDER.includes( key ) &&
					order.indexOf( key ) === index
		  )
		: [];

	return [
		...known,
		...DEFAULT_PRODUCT_ELEMENT_ORDER.filter(
			( key ) => ! known.includes( key )
		),
	];
};
