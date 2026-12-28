/**
 * Product Carousel quick view.
 *
 * A card's quick view button opens a native modal `<dialog>`: the browser
 * moves focus into it, keeps it there and closes it with Escape. The
 * product's gallery, name, price, rating, short description and what buys it
 * load from the quick view route when the dialog opens, once per product.
 * The carousel's motion holds while the dialog is open, and focus goes back
 * to the button when it closes. The page behind does not move: nothing locks
 * its scrolling or changes its size.
 */

/* eslint-disable import/no-unresolved */
import getMotionControl from '@Carousel/motionControl';
import { bindVariations } from './variations';
import { showQuantityFields } from './cart';

/** Loaded quick views, by address: each product loads once per page. */
const loaded = new Map< string, Promise< string > >();

/**
 * Load a product's quick view HTML.
 *
 * @param url Quick view route address.
 * @return The HTML.
 */
export const loadQuickView = ( url: string ) => {
	if ( ! loaded.has( url ) ) {
		const request = window
			.fetch( url, {
				credentials: 'same-origin',
				headers: { Accept: 'application/json' },
			} )
			.then( async ( response ) => {
				const data = await response.json().catch( () => ( {} ) );
				if ( ! response.ok || typeof data?.html !== 'string' ) {
					throw new Error( data?.message || '' );
				}
				return data.html;
			} )
			.catch( ( error ) => {
				// A failed load is tried again on the next open.
				loaded.delete( url );
				throw error;
			} );
		loaded.set( url, request );
	}
	return loaded.get( url )!;
};

/**
 * Show one gallery image in the main image's place.
 *
 * @param thumb Thumbnail button.
 */
const showImage = ( thumb: HTMLElement ) => {
	const gallery = thumb.closest(
		'.gslider-product-carousel-quick-view-gallery'
	);
	const image = gallery?.querySelector(
		'.gslider-product-carousel-quick-view-image'
	);
	if ( ! image ) {
		return;
	}
	image.setAttribute( 'src', thumb.dataset.src! );
	if ( thumb.dataset.srcset ) {
		image.setAttribute( 'srcset', thumb.dataset.srcset );
	} else {
		image.removeAttribute( 'srcset' );
	}
	gallery!
		.querySelectorAll( '.gslider-product-carousel-quick-view-thumb' )
		.forEach( ( item ) =>
			item.setAttribute(
				'aria-pressed',
				item === thumb ? 'true' : 'false'
			)
		);
};

/**
 * Bind the quick view buttons of a carousel. Without native dialogs the
 * buttons stay hidden and the cards keep their links.
 *
 * @param wrapper Carousel wrapper.
 */
export const bindQuickView = ( wrapper: HTMLElement ) => {
	const doc = wrapper.ownerDocument;
	const view = doc.defaultView;
	const buttons = wrapper.querySelectorAll< HTMLElement >(
		'[data-gslider-quick-view][hidden]'
	);
	if (
		! buttons.length ||
		wrapper.dataset.gsliderQuickViewBound === 'true' ||
		typeof view?.HTMLDialogElement !== 'function'
	) {
		return;
	}
	wrapper.dataset.gsliderQuickViewBound = 'true';
	buttons.forEach( ( button ) => {
		button.hidden = false;
	} );

	const swiperEl = wrapper.querySelector< HTMLElement >( '.swiper' );
	let dialog: HTMLDialogElement;
	let body: HTMLElement;
	let opener: HTMLElement | null;

	const build = ( texts: DOMStringMap ) => {
		dialog = doc.createElement( 'dialog' );
		dialog.className = 'gslider-product-carousel-quick-view';
		const close = doc.createElement( 'button' );
		close.type = 'button';
		close.className = 'gslider-product-carousel-quick-view-close';
		close.setAttribute( 'aria-label', texts.closeText || 'Close' );
		close.innerHTML = '<span aria-hidden="true">&times;</span>';
		body = doc.createElement( 'div' );
		body.className = 'gslider-product-carousel-quick-view-body';
		dialog.append( close, body );
		// Inside the wrapper, so the block's styles and cart module reach it.
		wrapper.append( dialog );

		close.addEventListener( 'click', () => dialog.close() );
		// A click on the backdrop lands on the dialog itself.
		dialog.addEventListener( 'click', ( event ) => {
			if ( event.target === dialog ) {
				dialog.close();
			}
		} );
		body.addEventListener( 'click', ( event ) => {
			const thumb = ( event.target as Element ).closest?.< HTMLElement >(
				'.gslider-product-carousel-quick-view-thumb'
			);
			if ( thumb ) {
				showImage( thumb );
			}
		} );
		dialog.addEventListener( 'close', () => {
			if ( swiperEl ) {
				getMotionControl( swiperEl ).release( 'quick-view' );
			}
			body.replaceChildren();
			opener?.focus();
			opener = null;
		} );
	};

	const message = ( text: string, link?: HTMLElement ) => {
		const paragraph = doc.createElement( 'p' );
		paragraph.className = 'gslider-product-carousel-quick-view-status';
		paragraph.setAttribute( 'role', 'status' );
		paragraph.textContent = text;
		if ( link ) {
			paragraph.append( ' ', link );
		}
		body.replaceChildren( paragraph );
	};

	wrapper.addEventListener( 'click', async ( event ) => {
		const button = ( event.target as Element ).closest?.< HTMLElement >(
			'[data-gslider-quick-view]'
		);
		if ( ! button || ! wrapper.contains( button ) ) {
			return;
		}
		event.preventDefault();
		const texts = button.dataset;
		if ( ! dialog ) {
			build( texts );
		}
		if ( dialog.open ) {
			return;
		}
		opener = button;
		// Announced with the product's name as soon as it opens.
		dialog.setAttribute( 'aria-label', texts.productName || '' );
		body.setAttribute( 'aria-busy', 'true' );
		message( texts.loadingText || '' );
		if ( swiperEl ) {
			getMotionControl( swiperEl ).hold( 'quick-view' );
		}
		dialog.showModal();

		try {
			const html = await loadQuickView( texts.quickViewUrl! );
			if ( ! dialog.open || opener !== button ) {
				return;
			}
			body.innerHTML = html;
			showQuantityFields( body );
			bindVariations( body );
		} catch ( error ) {
			if ( ! dialog.open || opener !== button ) {
				return;
			}
			const link = doc.createElement( 'a' );
			link.href = texts.productUrl || '#';
			link.textContent = texts.openText || '';
			message( texts.errorText || '', link );
		} finally {
			body.removeAttribute( 'aria-busy' );
		}
	} );
};
