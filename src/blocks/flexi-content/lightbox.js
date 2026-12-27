/**
 * The lightbox of the images in the slides. The links are made when the page
 * loads, so nothing about them is saved.
 */

/* eslint-disable import/no-unresolved */
import {
	LEGACY_FLAG_ATTRIBUTE,
	LEGACY_GROUP_ATTRIBUTE,
	bindSliderLightbox,
	collectItems,
	getLightboxDevices,
	getLightboxLibrary,
} from '@Carousel/lightbox';
import { defaultLightboxOptions, keepSlide } from '@Carousel/lightboxSlide';
import getMotionControl from '@Carousel/motionControl';
/* eslint-enable import/no-unresolved */

const IMAGE_URL_PATTERN = /\.(avif|bmp|gif|jpe?g|png|svg|webp)(\?.*)?$/i;

/** Attribute of a link that opens the lightbox. Its value is the slider's number. */
const LINK_ATTRIBUTE = 'data-gslider-lightbox-link';

/**
 * Get the largest image source from srcset, fallback to src.
 * Lazy load plugins keep the real sources in data-src and data-srcset.
 *
 * @param {HTMLImageElement} img Slide image.
 * @return {string} Image URL.
 */
const getLargestImageUrl = ( img ) => {
	let largest = { url: img.dataset.src || img.src, width: 0 };

	// URLs have no spaces, so each candidate is "url width", commas inside CDN URLs stay intact
	const srcset = img.dataset.srcset || img.getAttribute( 'srcset' ) || '';
	for ( const [ , url, width ] of srcset.matchAll( /,?(\S+)\s+(\d+)w/g ) ) {
		if ( Number( width ) > largest.width ) {
			largest = { url, width: Number( width ) };
		}
	}

	return largest.url;
};

/**
 * Find the link of a slide image, or make one.
 *
 * @param {HTMLImageElement} img           Slide image.
 * @param {HTMLElement}      swiperElement Swiper element of the slider.
 * @return {{link: HTMLElement, isCreated: boolean}|null} Null for an image
 *                                                        that opens something else.
 */
export const getImageLink = ( img, swiperElement ) => {
	// Images of any nested slider belong to it, core "Expand on click" has its own lightbox
	if (
		img.closest( '.swiper' ) !== swiperElement ||
		img.closest( '[data-wp-interactive="core/image"]' )
	) {
		return null;
	}

	const saved = img.closest( 'a' );
	if ( saved ) {
		// Keep user links to pages, only reuse links to image files
		return IMAGE_URL_PATTERN.test( saved.getAttribute( 'href' ) || '' )
			? { link: saved, isCreated: false }
			: null;
	}

	const link = img.ownerDocument.createElement( 'a' );
	link.href = getLargestImageUrl( img );
	// Wrap the whole picture, the img must stay its child to use the sources
	const target =
		img.parentElement.tagName === 'PICTURE' ? img.parentElement : img;
	target.parentNode.insertBefore( link, target );
	link.appendChild( target );
	return { link, isCreated: true };
};

/**
 * The caption a visitor sees below an image.
 *
 * @param {HTMLElement} link Link of the image.
 * @return {string|undefined} Text, or undefined without a visible caption.
 */
export const getCaption = ( link ) => {
	const caption = link
		.closest( 'figure' )
		?.querySelector( ':scope > figcaption' );
	return caption &&
		link.ownerDocument.defaultView.getComputedStyle( caption ).display !==
			'none'
		? caption.textContent.trim() || undefined
		: undefined;
};

/**
 * Whether a slider opens the previous lightbox: where its filter asks for it,
 * and on a page from a cache that has the script of that lightbox only.
 *
 * @param {HTMLElement} sliderContainer Slider wrapper element.
 * @return {boolean} True for the previous lightbox.
 */
export const hasPreviousLightbox = ( sliderContainer ) => {
	const view = sliderContainer.ownerDocument.defaultView;
	return (
		sliderContainer.hasAttribute( LEGACY_FLAG_ATTRIBUTE ) ||
		( typeof view.refreshFsLightbox === 'function' &&
			! getLightboxLibrary( view ) )
	);
};

/**
 * Open the images of image blocks in the slides in the lightbox.
 * Clicks are blocked on devices where the lightbox is off.
 *
 * @param {HTMLElement} sliderContainer           Slider wrapper element.
 * @param {Object}      settings                  What the view script passes.
 * @param {number}      settings.group            Number of the slider on the page.
 * @param {Function}    settings.getCurrentDevice Returns Desktop, Tablet or Mobile.
 * @param {Function}    settings.getMarquee       Returns the motion of a marquee on the current device.
 */
export const bindSlideLightbox = (
	sliderContainer,
	{ group, getCurrentDevice, getMarquee }
) => {
	const swiperElement = sliderContainer.querySelector( '.swiper' );
	const isLegacy = hasPreviousLightbox( sliderContainer );
	const isEnabled = () =>
		getLightboxDevices( sliderContainer ).includes( getCurrentDevice() );

	sliderContainer
		.querySelectorAll( '.swiper-slide .wp-block-image img' )
		.forEach( ( img ) => {
			const found = getImageLink( img, swiperElement );
			if ( ! found ) {
				return;
			}
			const { link, isCreated } = found;

			if ( isLegacy ) {
				link.setAttribute(
					LEGACY_GROUP_ATTRIBUTE,
					`gslider-flexi-content-${ group }`
				);
				// Skip the type check request of that script, it fails for cross origin images
				link.setAttribute( 'data-type', 'image' );
			} else {
				link.setAttribute( LINK_ATTRIBUTE, group );
			}

			// Capture on the link runs after Swiper drag check on .swiper, before the onclick of the previous lightbox
			link.addEventListener(
				'click',
				( event ) => {
					if ( isEnabled() ) {
						return;
					}

					event.stopImmediatePropagation();
					// Links added by us have no real target, existing links keep working
					if ( isCreated ) {
						event.preventDefault();
					}
				},
				true
			);
		} );

	if ( isLegacy ) {
		return;
	}

	// Each slide has its styles beside it. Swiper counts them as slides when a
	// loop is sent to one, so they stand before the slider.
	swiperElement.before(
		...swiperElement.querySelectorAll( ':scope > .swiper-wrapper > style' )
	);

	const linkSelector = `a[${ LINK_ATTRIBUTE }="${ group }"]`;
	const keeper = keepSlide( swiperElement );
	const autoplay = getMotionControl( swiperElement );
	// A marquee has its own way to stop between two slides.
	const getMotion = () => getMarquee() ?? autoplay;
	let held = null;

	bindSliderLightbox( sliderContainer, {
		linkSelector,
		isEnabled,
		getEntries: ( wrapper ) =>
			collectItems( wrapper, { linkSelector } ).map( ( entry ) => ( {
				...entry,
				item: { ...entry.item, caption: getCaption( entry.opener ) },
			} ) ),
		options: () => defaultLightboxOptions( sliderContainer ),
		motion: {
			hasMotion: () => getMotion().hasMotion(),
			hold: ( reason ) => {
				held = getMotion();
				return held.hold( reason );
			},
			// The device can change while the lightbox is open.
			release: ( reason ) => held?.release( reason ),
		},
		onOpen: ( { slide } ) => keeper.open( slide ),
		// Before the link gets the focus: a loop moves the slides in the page,
		// and a link that is moved loses it.
		onBeforeClose: ( { slide } ) => {
			keeper.moveTo( slide );
		},
		onClose: ( { slide, opener } ) => {
			// A script of the page took the dialog away.
			if ( keeper.moveTo( slide ) ) {
				opener?.focus( { preventScroll: true } );
			}
			keeper.release();
		},
	} );
};
