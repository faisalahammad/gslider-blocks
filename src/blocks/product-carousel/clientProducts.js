/**
 * Product Carousel sources the browser fills in after the page loads:
 * recently viewed products and the products in the cart.
 *
 * The page carries an empty carousel (or its fallback products) with
 * `data-client-products`: the source, the cards route, the block's signed
 * card settings, how many to show and the product of the page. The browser
 * finds the product IDs and asks the route for the block's own cards.
 */

/**
 * The settings the page printed on a carousel.
 *
 * @param {HTMLElement} wrapper Carousel wrapper.
 * @return {Object} Settings, or an empty object.
 */
export const clientSettings = ( wrapper ) => {
	try {
		return JSON.parse( wrapper.dataset.clientProducts || '{}' ) || {};
	} catch {
		return {};
	}
};

/**
 * Ask the cards route for the cards of these products.
 *
 * @param {Window} view Window.
 * @param {Object} data Settings from clientSettings().
 * @param {Array}  ids  Product IDs, in the order to show.
 * @return {Promise<string>} Cards HTML, or an empty string.
 */
export const fetchCards = async ( view, data, ids ) => {
	if ( ! ids.length || ! data.url || ! data.settings || ! data.signature ) {
		return '';
	}
	try {
		const response = await view.fetch( data.url, {
			method: 'POST',
			// Public cards: the request carries no cookie and no visitor data but the IDs.
			credentials: 'omit',
			headers: {
				'Content-Type': 'application/json',
				Accept: 'application/json',
			},
			body: JSON.stringify( {
				settings: data.settings,
				signature: data.signature,
				ids,
			} ),
		} );
		const json = await response.json();
		return response.ok && json?.count > 0 && typeof json.html === 'string'
			? json.html
			: '';
	} catch {
		return '';
	}
};
