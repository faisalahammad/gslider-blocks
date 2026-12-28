/**
 * Product Carousel cart module: adds products through WooCommerce's Store
 * API, so it works on pages served from a full-page cache.
 *
 * The page carries no nonce. The module asks `GET cart` for one at the first
 * click, sends it with `POST cart/add-item`, keeps the nonce each response
 * returns for the next request, and fetches a fresh one once when the Store
 * API rejects it. After an add it sends WooCommerce's documented
 * `wc-blocks_added_to_cart` event (Mini-Cart and Cart blocks refresh) and asks
 * classic cart widgets to refresh their fragments.
 */

import type { CartItem } from './types';

/** Nonce of the last Store API response, kept for the next request. */
let nonce = '';

/**
 * Store API request with the visitor's cookies.
 *
 * @param url     Request URL.
 * @param options Fetch options.
 * @return Response.
 */
const send = ( url: string, options: RequestInit = {} ) =>
	fetch( url, {
		credentials: 'same-origin',
		...options,
		headers: { Accept: 'application/json', ...( options.headers || {} ) },
	} );

/**
 * Keeps the nonce a response returns.
 *
 * @param response Store API response.
 */
const keepNonce = ( response: Response ) => {
	const next = response.headers?.get?.( 'Nonce' );
	if ( next ) {
		nonce = next;
	}
};

/**
 * Plain text of a Store API message, which may hold HTML entities.
 *
 * @param message Message.
 * @return Text.
 */
const plain = ( message?: string ) => {
	if ( ! message ) {
		return '';
	}
	const parsed = new window.DOMParser().parseFromString(
		String( message ),
		'text/html'
	);
	return ( parsed.body.textContent || '' ).trim();
};

/**
 * Fetches a fresh nonce from the cart route.
 *
 * @param root Store API root, ending with a slash.
 * @return Nonce.
 */
export const fetchNonce = async ( root: string ) => {
	nonce = '';
	keepNonce( await send( `${ root }cart` ) );
	return nonce;
};

/**
 * Adds a product to the cart.
 *
 * @param root           Store API root, ending with a slash.
 * @param item           Item.
 * @param item.id        Product or variation ID.
 * @param item.quantity  Quantity.
 * @param item.variation Variation attributes, `{ attribute, value }`.
 * @return The cart the Store API returns.
 */
export const addToCart = async (
	root: string,
	{ id, quantity = 1, variation }: CartItem
) => {
	const post = () =>
		send( `${ root }cart/add-item`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json', Nonce: nonce },
			body: JSON.stringify( {
				id,
				quantity,
				...( variation ? { variation } : {} ),
			} ),
		} );

	if ( ! nonce ) {
		await fetchNonce( root );
	}
	let response = await post();
	let data = await response.json().catch( () => ( {} ) );

	// A missing or stale nonce: fetch a fresh one and try once more.
	if ( ! response.ok && /nonce/i.test( String( data?.code || '' ) ) ) {
		await fetchNonce( root );
		response = await post();
		data = await response.json().catch( () => ( {} ) );
	}
	keepNonce( response );

	if ( ! response.ok ) {
		const error: Error & { code?: string } = new Error(
			plain( data?.message )
		);
		error.code = data?.code || '';
		throw error;
	}
	return data;
};

/**
 * Tells the page the cart changed, as WooCommerce's own buttons do.
 *
 * @param doc Document.
 */
export const announceCartChange = ( doc: Document ) => {
	const view = doc.defaultView!;
	doc.body?.dispatchEvent(
		new view.CustomEvent( 'wc-blocks_added_to_cart', {
			bubbles: true,
			cancelable: true,
			detail: { preserveCartData: false },
		} )
	);
	// Classic cart widgets refresh through WooCommerce's fragment event.
	if ( typeof view.jQuery === 'function' ) {
		view.jQuery( doc.body ).trigger( 'wc_fragment_refresh' );
	}
};

/**
 * A quantity kept within a field's minimum, maximum and step.
 *
 * @param input Quantity field.
 * @param value Wanted quantity.
 * @return Allowed quantity.
 */
export const quantityOf = ( input: HTMLInputElement, value: number ) => {
	const min = Math.max( 1, parseInt( input.min, 10 ) || 1 );
	const max = parseInt( input.max, 10 ) || Infinity;
	const step = Math.max( 1, parseInt( input.step, 10 ) || 1 );
	const wanted = Number.isFinite( value ) ? value : min;
	const stepped = min + Math.round( ( wanted - min ) / step ) * step;
	return Math.min( Math.max( stepped, min ), max );
};

/**
 * Show the quantity fields under a root. They work only through this
 * module, so the page prints them hidden.
 *
 * @param root Element that holds the fields.
 */
export const showQuantityFields = ( root: Element ) => {
	root.querySelectorAll< HTMLElement >(
		'.gslider-product-carousel-quantity[hidden]'
	).forEach( ( field ) => {
		field.hidden = false;
	} );
};

/**
 * Lets the card buttons the server handed to this module
 * (`data-gslider-add-to-cart`) add their product, with their states:
 * adding, added (with a View cart link) and error, said in the status after
 * the button. Focus stays on the button. Clicks are handled on the wrapper,
 * so content added later, such as the quick view, works too.
 *
 * @param wrapper Carousel wrapper.
 */
export const bindAddToCart = ( wrapper: HTMLElement ) => {
	if ( wrapper.dataset.gsliderCart === 'true' ) {
		return;
	}
	wrapper.dataset.gsliderCart = 'true';

	showQuantityFields( wrapper );

	wrapper.addEventListener( 'click', ( event ) => {
		const step = ( event.target as Element ).closest?.(
			'.gslider-product-carousel-quantity-minus, .gslider-product-carousel-quantity-plus'
		);
		const input = step?.parentElement?.querySelector( 'input' );
		if ( ! input ) {
			return;
		}
		const by = parseInt( input.step, 10 ) || 1;
		const down = step!.classList.contains(
			'gslider-product-carousel-quantity-minus'
		);
		input.value = String(
			quantityOf(
				input,
				( parseInt( input.value, 10 ) || 0 ) + ( down ? -by : by )
			)
		);
	} );

	wrapper.addEventListener( 'change', ( event ) => {
		if (
			( event.target as Element ).matches?.(
				'.gslider-product-carousel-quantity-input'
			)
		) {
			( event.target as HTMLInputElement ).value = String(
				quantityOf(
					event.target as HTMLInputElement,
					parseInt( ( event.target as HTMLInputElement ).value, 10 )
				)
			);
		}
	} );

	// "Buy now": add with the card's add to cart data, then open the checkout.
	wrapper.addEventListener( 'click', async ( event ) => {
		const buyNow = ( event.target as Element ).closest?.< HTMLElement >(
			'[data-gslider-buy-now]'
		);
		const main = buyNow?.parentElement?.querySelector< HTMLElement >(
			'[data-gslider-add-to-cart]'
		);
		if ( ! buyNow || ! main || buyNow.classList.contains( 'loading' ) ) {
			return;
		}
		event.preventDefault();
		const status = buyNow.parentElement!.querySelector(
			'.gslider-product-carousel-cart-message'
		);
		const input = buyNow.parentElement!.querySelector< HTMLInputElement >(
			'.gslider-product-carousel-quantity-input'
		);
		buyNow.classList.add( 'loading' );
		buyNow.setAttribute( 'aria-busy', 'true' );
		if ( status ) {
			status.textContent = main.dataset.addingText || '';
			status.classList.remove( 'is-error' );
		}
		try {
			await addToCart( main.dataset.storeApi!, {
				id: parseInt( main.dataset.product_id!, 10 ),
				quantity: input
					? quantityOf( input, parseInt( input.value, 10 ) )
					: 1,
				variation: main.dataset.variation
					? JSON.parse( main.dataset.variation )
					: undefined,
			} );
			announceCartChange( buyNow.ownerDocument );
			buyNow.ownerDocument.defaultView!.location.assign(
				buyNow.dataset.checkoutUrl!
			);
		} catch ( error ) {
			if ( status ) {
				status.textContent =
					( error as Error ).message || main.dataset.errorText!;
				status.classList.add( 'is-error' );
			}
		} finally {
			buyNow.classList.remove( 'loading' );
			buyNow.removeAttribute( 'aria-busy' );
		}
	} );

	wrapper.addEventListener( 'click', async ( event ) => {
		const button = ( event.target as Element ).closest?.< HTMLElement >(
			'[data-gslider-add-to-cart]'
		);
		if ( ! button || ! wrapper.contains( button ) ) {
			return;
		}
		event.preventDefault();
		if ( button.classList.contains( 'loading' ) ) {
			return;
		}
		const doc = button.ownerDocument;
		const status = button.parentElement?.querySelector(
			'.gslider-product-carousel-cart-message'
		);
		const say = ( text?: string, isError = false ) => {
			if ( status ) {
				status.textContent = text || '';
				status.classList.toggle( 'is-error', isError );
			}
		};

		button.classList.remove( 'added' );
		button.classList.add( 'loading' );
		button.setAttribute( 'aria-busy', 'true' );
		say( button.dataset.addingText );

		try {
			const input =
				button.parentElement?.querySelector< HTMLInputElement >(
					'.gslider-product-carousel-quantity-input'
				);
			await addToCart( button.dataset.storeApi!, {
				id: parseInt( button.dataset.product_id!, 10 ),
				quantity: input
					? quantityOf( input, parseInt( input.value, 10 ) )
					: parseInt( button.dataset.quantity!, 10 ) || 1,
				variation: button.dataset.variation
					? JSON.parse( button.dataset.variation )
					: undefined,
			} );
			button.classList.add( 'added' );
			say( button.dataset.addedText );
			announceCartChange( doc );

			if ( button.dataset.cartRedirect === 'true' ) {
				doc.defaultView!.location.assign( button.dataset.cartUrl! );
				return;
			}
			if (
				button.dataset.cartUrl &&
				! button.parentElement!.querySelector( '.added_to_cart' )
			) {
				const link = doc.createElement( 'a' );
				link.className = 'added_to_cart wc-forward';
				link.href = button.dataset.cartUrl;
				link.textContent = button.dataset.viewCartText || '';
				button.after( link );
			}
		} catch ( error ) {
			say( ( error as Error ).message || button.dataset.errorText, true );
		} finally {
			button.classList.remove( 'loading' );
			button.removeAttribute( 'aria-busy' );
		}
	} );
};
