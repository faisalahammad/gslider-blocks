/**
 * The image lightbox: an image link with `data-gslider-lightbox` opens the
 * product image and its gallery. Without the library on the page the link
 * opens the full-size image.
 */

/* eslint-disable import/no-unresolved */
import {
	LEGACY_FLAG_ATTRIBUTE,
	bindSliderLightbox,
	getLightboxLibrary,
} from '@Carousel/lightbox';
import { defaultLightboxOptions, keepSlide } from '@Carousel/lightboxSlide';
import getMotionControl from '@Carousel/motionControl';
import type { SwiperElement } from '@Carousel/types';
/* eslint-enable import/no-unresolved */

const LINK_SELECTOR = 'a[data-gslider-lightbox]';

/**
 * A list of texts from an attribute.
 *
 * @param json Value of the attribute.
 * @return The list; empty when it is not one.
 */
const readList = ( json?: string ): string[] => {
	try {
		const list = JSON.parse( json || '[]' );
		return Array.isArray( list ) ? list : [];
	} catch ( error ) {
		return [];
	}
};

const isText = ( value?: string ) => typeof value === 'string' && value !== '';

/**
 * The images of a product, for the lightbox.
 *
 * @param link Image link of its card.
 * @return One entry per image, each opened by the link.
 */
export const productEntries = ( link: HTMLElement ) => {
	const image = link.querySelector( 'img' );
	const texts = readList( link.dataset.gsliderLightboxAlt );
	return readList( link.dataset.gsliderLightbox )
		.map( ( src, index ) => ( {
			item: {
				type: 'image',
				src,
				// A page from a cache may have no texts yet.
				alt: isText( texts[ index ] )
					? texts[ index ]
					: image?.getAttribute( 'alt' ) || undefined,
				// The card has the first one already, in a small file.
				thumb: ( index === 0 && image?.currentSrc ) || undefined,
				opener: link,
			},
			opener: link,
			slide: 0,
		} ) )
		.filter( ( { item } ) => isText( item.src ) );
};

/**
 * The previous lightbox, one for each link, built at its first click.
 *
 * @param wrapper    Carousel wrapper.
 * @param FsLightbox Its constructor.
 */
const bindPreviousLightbox = (
	wrapper: HTMLElement,
	FsLightbox: NonNullable< Window[ 'FsLightbox' ] >
) => {
	const lightboxes = new WeakMap<
		HTMLElement,
		InstanceType< typeof FsLightbox >
	>();

	wrapper.addEventListener( 'click', ( event ) => {
		const link = ( event.target as Element ).closest?.< HTMLElement >(
			LINK_SELECTOR
		);
		if ( ! link || ! wrapper.contains( link ) ) {
			return;
		}
		const sources = productEntries( link ).map( ( { item } ) => item.src );
		if ( ! sources.length ) {
			return;
		}
		event.preventDefault();
		let lightbox = lightboxes.get( link );
		if ( ! lightbox ) {
			lightbox = new FsLightbox();
			lightbox.props.sources = sources;
			lightbox.props.types = sources.map( () => 'image' );
			lightbox.props.onClose = () => link.focus();
			lightboxes.set( link, lightbox );
		}
		lightbox.open();
	} );
};

/** Wrappers with the previous lightbox. */
const bound = new WeakSet();

/**
 * Open the images of the products in the lightbox. The cards may come later.
 *
 * @param wrapper Carousel wrapper.
 */
export const bindProductLightbox = ( wrapper: HTMLElement ) => {
	const view = wrapper.ownerDocument.defaultView!;

	// Where its filter asks for it, and on a page from a cache that has the
	// script of that lightbox only.
	if (
		typeof view.FsLightbox === 'function' &&
		( wrapper.hasAttribute( LEGACY_FLAG_ATTRIBUTE ) ||
			! getLightboxLibrary( view ) )
	) {
		if ( ! bound.has( wrapper ) ) {
			bound.add( wrapper );
			bindPreviousLightbox( wrapper, view.FsLightbox );
		}
		return;
	}
	const swiperEl = wrapper.querySelector< SwiperElement >( '.swiper' );
	if ( ! swiperEl ) {
		return;
	}

	// The lightbox has the images of one product, so the carousel stays.
	const keeper = keepSlide( swiperEl );
	bindSliderLightbox( wrapper, {
		linkSelector: LINK_SELECTOR,
		getEntries: ( slider, link ) => productEntries( link ),
		options: () => defaultLightboxOptions( wrapper ),
		motion: getMotionControl( swiperEl ),
		onOpen: ( { slide } ) => keeper.open( slide ),
		onClose: () => keeper.release(),
	} );
};
