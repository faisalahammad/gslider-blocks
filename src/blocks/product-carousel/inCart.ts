/**
 * Product Carousel "In the cart": the products in the visitor's cart, read
 * from the Store API after the page loads and shown with the block's own
 * cards. The page itself is the same for everyone, so it can be cached.
 *
 * When the cart changes on the page (an add from any carousel, a removal in
 * the Cart block or the classic cart), the carousel is built again from the
 * page's copy, so no old listener or Swiper stays behind.
 */

import { clientSettings, fetchCards } from './clientProducts';
import type { SwiperElement } from '@Carousel/types';
import type { ClientLoader, StoreCart } from './types';

/** Events that say the cart changed: WooCommerce Blocks, then classic jQuery. */
const BLOCK_EVENTS = [
	'wc-blocks_added_to_cart',
	'wc-blocks_removed_from_cart',
];
const JQUERY_EVENTS =
	'added_to_cart removed_from_cart updated_cart_totals wc_fragments_refreshed';

/**
 * The product IDs of a Store API cart, in cart order. A variation keeps its
 * own ID; the cards route shows it as its product.
 *
 * @param cart Store API cart.
 * @return Positive, unique IDs.
 */
export const readCartIds = ( cart?: StoreCart | null ) => [
	...new Set(
		( Array.isArray( cart?.items ) ? cart.items : [] )
			.map( ( item ) => Number( item?.id ) )
			.filter( ( id ) => Number.isInteger( id ) && id > 0 )
	),
];

/**
 * Read the visitor's cart. The request carries the cart session cookie.
 *
 * @param view Window.
 * @param url  Store API cart address.
 * @return Product IDs, or none.
 */
const cartIds = async ( view: Window, url?: string ) => {
	if ( ! url ) {
		return [];
	}
	try {
		const response = await view.fetch( url, {
			credentials: 'same-origin',
			headers: { Accept: 'application/json' },
		} );
		return response.ok ? readCartIds( await response.json() ) : [];
	} catch {
		return [];
	}
};

/**
 * Fill an "In the cart" carousel and keep it in step with the cart.
 *
 * @param wrapper Carousel wrapper with `data-client-products`.
 * @param onReady Starts a carousel and binds its parts.
 * @return Resolves once the first fill is done.
 */
export const loadInCart: ClientLoader = async ( wrapper, onReady ) => {
	const view = wrapper.ownerDocument.defaultView!;
	const data = clientSettings( wrapper );
	// The page's own copy: the fallback products, before Swiper or any binding touched it.
	const pristine = wrapper.cloneNode( true );
	let current = wrapper;
	let request = 0;

	const render = async () => {
		const mine = ++request;
		const html = await fetchCards(
			view,
			data,
			( await cartIds( view, data.cart ) ).filter(
				( id ) => id !== Number( data.exclude )
			)
		);
		if ( mine !== request ) {
			return;
		}

		const fresh = pristine.cloneNode( true ) as HTMLElement;
		if ( html ) {
			fresh.querySelector( '.swiper-wrapper' )!.innerHTML = html;
		}
		const filled = !! fresh.querySelector( '.swiper-slide' );
		fresh.hidden = ! filled;

		current
			.querySelector< SwiperElement >( '.swiper' )
			?.swiper?.destroy( true, true );
		current.replaceWith( fresh );
		current = fresh;
		if ( filled ) {
			onReady( fresh );
		}
	};

	let timer: number | undefined;
	const update = () => {
		view.clearTimeout( timer );
		timer = view.setTimeout( render, 300 );
	};
	BLOCK_EVENTS.forEach( ( name ) =>
		wrapper.ownerDocument.body.addEventListener( name, update )
	);
	view.jQuery?.( wrapper.ownerDocument.body ).on( JQUERY_EVENTS, update );

	await render();
};
