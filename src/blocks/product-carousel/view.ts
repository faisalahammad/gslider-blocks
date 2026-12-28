/**
 * Product Carousel Block - Front-end script.
 * Starts every Product Carousel on the page with the shared carousel code
 * and sends WooCommerce's product list events for it.
 */

import initCarousels from '@Carousel/view';
import bindEntrance from '@Carousel/entrance';
import { bindAddToCart } from './cart';
import { bindVariations } from './variations';
import { initEmbedVideos, syncEmbedVideos } from '@Carousel/embedVideo';
import { bindProductLightbox } from './lightbox';
import { bindCountdowns } from './countdown';
import { bindQuickView } from './quickView';
import { loadRecentlyViewed } from './recentlyViewed';
import { loadInCart } from './inCart';
import { clientSettings } from './clientProducts';
import type { SwiperElement } from '@Carousel/types';
import type { ClientLoader } from './types';

const WRAPPER_SELECTOR = '.gslider-product-carousel-wrapper';

/**
 * Collection name in the events, as WooCommerce names a custom collection.
 * The product IDs come from the cards the page prints, so the events never
 * carry more than the page shows and nothing leaves the browser.
 */
export const COLLECTION = 'gslider-blocks/product-carousel';

/** Links of a card that open the product page. */
const PRODUCT_LINK_SELECTOR =
	'.gslider-product-carousel-image-link:not([data-gslider-lightbox]), .gslider-product-carousel-name-link';

/**
 * Dispatch an event the way WooCommerce's blocks do: on the document body,
 * bubbling and cancelable, with the data in `detail`.
 *
 * @param name   Event name.
 * @param detail Event data.
 */
const dispatchWooCommerceEvent = ( name: string, detail: object ) => {
	if ( typeof window.CustomEvent !== 'function' || ! document.body ) {
		return;
	}
	document.body.dispatchEvent(
		new window.CustomEvent( name, {
			bubbles: true,
			cancelable: true,
			detail,
		} )
	);
};

/**
 * Product ID of a card, read from the `post-{ID}` class that WooCommerce's
 * wc_get_product_class() gives it.
 *
 * @param card Card element.
 * @return Product ID, or 0.
 */
const productIdOf = ( card?: Element | null ) => {
	const match = /(?:^|\s)post-(\d+)(?:\s|$)/.exec( card?.className || '' );
	return match ? parseInt( match[ 1 ], 10 ) : 0;
};

/**
 * Send WooCommerce's product list events for one carousel:
 * `wc-blocks_product_list_rendered` once its products are on the page, and
 * `wc-blocks_viewed_product` when a card's link to the product is clicked.
 * The data has the shape of WooCommerce's Product Collection block. The
 * block prints no carousel without a WooCommerce version that has these
 * events, so they never fire there.
 *
 * @param wrapper Carousel wrapper.
 */
export const bindProductEvents = ( wrapper: HTMLElement ) => {
	if (
		wrapper.dataset.gsliderProductEvents === 'true' ||
		! wrapper.querySelector( '.gslider-product-carousel-card' )
	) {
		return;
	}
	wrapper.dataset.gsliderProductEvents = 'true';

	dispatchWooCommerceEvent( 'wc-blocks_product_list_rendered', {
		collection: COLLECTION,
	} );

	wrapper.addEventListener( 'click', ( event ) => {
		const link = ( event.target as Element ).closest?.(
			PRODUCT_LINK_SELECTOR
		);
		const productId = productIdOf(
			link?.closest( '.gslider-product-carousel-card' )
		);
		if ( ! link || ! wrapper.contains( link ) || ! productId ) {
			return;
		}
		dispatchWooCommerceEvent( 'wc-blocks_viewed_product', {
			collection: COLLECTION,
			productId,
		} );
	} );
};

/** Elements of a card that keep their own click. */
const OWN_CLICK_SELECTOR =
	'a, button, input, select, textarea, label, summary, [role="button"]';

/**
 * Whole-card link (`has-card-link`): a click on card space that no link or
 * button covers opens the product through the card's product link. The
 * styles already stretch the name link over the card; this covers what they
 * cannot, such as a card without a name, whose image link is held inside
 * the image box. No element or tab stop is added.
 *
 * @param wrapper Carousel wrapper.
 */
export const bindCardLink = ( wrapper: HTMLElement ) => {
	if (
		! wrapper.classList.contains( 'has-card-link' ) ||
		wrapper.dataset.gsliderCardLink === 'true'
	) {
		return;
	}
	wrapper.dataset.gsliderCardLink = 'true';

	wrapper.addEventListener( 'click', ( event ) => {
		const card = ( event.target as Element ).closest?.(
			'.gslider-product-carousel-card'
		);
		if (
			! card ||
			! wrapper.contains( card ) ||
			event.defaultPrevented ||
			event.button !== 0 ||
			( event.target as Element ).closest( OWN_CLICK_SELECTOR ) ||
			// Selecting text is not a click on the card.
			String( card.ownerDocument.defaultView?.getSelection?.() || '' ) !==
				''
		) {
			return;
		}
		const link =
			card.querySelector< HTMLAnchorElement >(
				'.gslider-product-carousel-name-link'
			) ||
			card.querySelector< HTMLAnchorElement >(
				'.gslider-product-carousel-image-link'
			);
		if ( ! link ) {
			return;
		}
		if ( event.ctrlKey || event.metaKey || event.shiftKey ) {
			card.ownerDocument.defaultView?.open(
				link.href,
				'_blank',
				'noopener'
			);
			return;
		}
		link.click();
	} );
};

/**
 * Share buttons: the browser's share sheet where it exists, otherwise a copy
 * of the product link, announced as "Link copied". A button stays hidden
 * when the browser has neither.
 *
 * @param wrapper Carousel wrapper.
 */
export const bindShare = ( wrapper: HTMLElement ) => {
	const view = wrapper.ownerDocument.defaultView;
	const nav = view?.navigator;
	const canShare = typeof nav?.share === 'function';
	const canCopy = typeof nav?.clipboard?.writeText === 'function';
	const buttons = wrapper.querySelectorAll< HTMLElement >(
		'.gslider-product-carousel-share-button'
	);
	if ( ! buttons.length || ( ! canShare && ! canCopy ) ) {
		return;
	}
	buttons.forEach( ( button ) => {
		if ( button.dataset.gsliderShare === 'true' ) {
			return;
		}
		button.dataset.gsliderShare = 'true';
		button.hidden = false;
		button.addEventListener( 'click', () => {
			const url = button.dataset.shareUrl;
			const status = button.parentElement?.querySelector(
				'.gslider-product-carousel-share-status'
			);
			if ( canShare ) {
				// A closed share sheet rejects; that is not an error.
				nav.share( { title: button.dataset.shareTitle, url } ).catch(
					() => {}
				);
				return;
			}
			nav.clipboard.writeText( url! ).then( () => {
				if ( status ) {
					status.textContent = '';
					status.textContent = button.dataset.copiedText || '';
				}
			} );
		} );
	} );
};

/**
 * Product videos: the shared facade loads a player only on a play click; a
 * player on a slide that left the view is paused, and the carousel's
 * autoplay stops while a video plays.
 *
 * @param wrapper Carousel wrapper.
 */
export const bindVideos = ( wrapper: HTMLElement ) => {
	const swiper = wrapper.querySelector< SwiperElement >( '.swiper' )?.swiper;
	if (
		! swiper ||
		! wrapper.querySelector( '.gslider-embed-video' ) ||
		wrapper.dataset.gsliderVideos === 'true'
	) {
		return;
	}
	wrapper.dataset.gsliderVideos = 'true';
	initEmbedVideos( WRAPPER_SELECTOR );
	// An older Swiper does not pass itself.
	const sync = () => syncEmbedVideos( swiper );
	swiper.on( 'slideChange', sync );
	swiper.on( 'resize', sync );
};

/**
 * Bind every part of one started carousel.
 *
 * @param wrapper Carousel wrapper.
 */
const bindParts = ( wrapper: HTMLElement ) => {
	bindProductEvents( wrapper );
	bindCardLink( wrapper );
	bindEntrance( wrapper, '.gslider-product-carousel-card' );
	bindShare( wrapper );
	bindProductLightbox( wrapper );
	bindVideos( wrapper );
	bindVariations( wrapper );
	bindCountdowns( wrapper );
	bindAddToCart( wrapper );
	bindQuickView( wrapper );
};

/** Carousels the browser fills in start once they are filled. */
const CLIENT = '[data-client-products]';

/** How each source the browser fills in is loaded. */
const CLIENT_LOADERS: Record< string, ClientLoader > = {
	recently_viewed: loadRecentlyViewed,
	in_cart: loadInCart,
};

/**
 * Start a filled carousel and bind its parts.
 *
 * @param filled Carousel wrapper.
 */
const startFilled = ( filled: HTMLElement ) => {
	filled.dataset.clientProductsReady = 'true';
	initCarousels( `${ WRAPPER_SELECTOR }[data-client-products-ready]` );
	bindParts( filled );
};

document.addEventListener( 'DOMContentLoaded', () => {
	initCarousels( `${ WRAPPER_SELECTOR }:not(${ CLIENT })` );
	document
		.querySelectorAll< HTMLElement >(
			`${ WRAPPER_SELECTOR }:not(${ CLIENT })`
		)
		.forEach( bindParts );
	document
		.querySelectorAll< HTMLElement >( `${ WRAPPER_SELECTOR }${ CLIENT }` )
		.forEach( ( wrapper ) => {
			const load = CLIENT_LOADERS[ clientSettings( wrapper ).source! ];
			if ( load ) {
				load( wrapper, startFilled );
			}
		} );
} );
