/* global Swiper, refreshFsLightbox */
/* eslint-disable import/no-unresolved */
import { initEmbedVideos, syncEmbedVideos } from '@Carousel/embedVideo';
import { bindImageLightbox } from './lightbox';

document.addEventListener( 'DOMContentLoaded', () => {
	/**
	 * Get the current device, using the same breakpoints as the Swiper settings in save.js.
	 *
	 * @return {string} Desktop, Tablet or Mobile.
	 */
	const getCurrentDevice = () => {
		if ( window.innerWidth >= 1025 ) {
			return 'Desktop';
		}
		return window.innerWidth >= 768 ? 'Tablet' : 'Mobile';
	};

	/**
	 * Block lightbox clicks on devices where the lightbox is off,
	 * and open the custom image link there when one is saved (left or middle click).
	 *
	 * @param {HTMLElement} sliderContainer - Slider wrapper element.
	 */
	const initializeLightboxDevices = ( sliderContainer ) => {
		if (
			! sliderContainer.dataset.slideLightbox ||
			sliderContainer.dataset.lightboxInitialized === 'true'
		) {
			return;
		}
		sliderContainer.dataset.lightboxInitialized = 'true';

		const devices = sliderContainer.dataset.slideLightbox.split( ' ' );

		const openImageLink = ( event ) => {
			// auxclick also fires for the right button, only handle middle click
			if ( event.type === 'auxclick' && event.button !== 1 ) {
				return;
			}

			const link = event.target.closest( '[data-fslightbox]' );
			if ( ! link || devices.includes( getCurrentDevice() ) ) {
				return;
			}

			const swiper = sliderContainer.querySelector( '.swiper' )?.swiper;
			event.stopImmediatePropagation();
			// The link points to the image file, so do not open it either
			event.preventDefault();
			if ( swiper && ! swiper.allowClick ) {
				return;
			}

			const { imageLink, imageLinkTarget, imageLinkRel } = link.dataset;
			if ( ! imageLink ) {
				return;
			}

			// data-* values skip the KSES protocol check, so never open javascript: or data: URLs
			let url;
			try {
				url = new URL( imageLink, document.baseURI );
			} catch ( error ) {
				return;
			}
			if (
				! [ 'http:', 'https:', 'mailto:', 'tel:' ].includes(
					url.protocol
				)
			) {
				return;
			}

			// Middle click and Ctrl or Cmd click open a new tab, like on a normal link
			const target =
				event.type === 'auxclick' || event.ctrlKey || event.metaKey
					? '_blank'
					: imageLinkTarget || '_self';
			// rel is case insensitive and split on any ASCII whitespace
			const rels = ( imageLinkRel || '' )
				.toLowerCase()
				.split( /[\t\n\f\r ]+/ );
			// Unlike a target="_blank" link, window.open does not imply noopener
			if ( target === '_blank' ) {
				rels.push( 'noopener' );
			}

			// window.open takes noopener and noreferrer as features, not as rel
			const features = [ 'noopener', 'noreferrer' ]
				.filter( ( rel ) => rels.includes( rel ) )
				.join( ',' );
			window.open( url.href, target, features );
		};

		// Capture on the wrapper runs before the fsLightbox onclick on the link
		sliderContainer.addEventListener( 'click', openImageLink, true );
		sliderContainer.addEventListener( 'auxclick', openImageLink, true );
	};

	// Click-to-load video facades: the player loads only after a play click
	initEmbedVideos( '.gslider-image-slider-wrapper' );

	const initializeSliders = () => {
		// Select all slider containers
		const sliders = document.querySelectorAll(
			'.gslider-image-slider-wrapper'
		);

		sliders.forEach( ( sliderContainer ) => {
			try {
				const swiperEl = sliderContainer.querySelector( '.swiper' );
				if (
					swiperEl &&
					! swiperEl.classList.contains( 'swiper-initialized' )
				) {
					// Get the Swiper settings from the data attribute
					const swiperSettings =
						sliderContainer.dataset.swiperSettings;

					if ( swiperSettings ) {
						const settings = JSON.parse( swiperSettings );

						if (
							settings.navigation &&
							typeof settings.navigation === 'object'
						) {
							const nextEl = sliderContainer.querySelector(
								'.swiper-button-next'
							);
							const prevEl = sliderContainer.querySelector(
								'.swiper-button-prev'
							);
							if ( nextEl ) {
								settings.navigation.nextEl = nextEl;
							}
							if ( prevEl ) {
								settings.navigation.prevEl = prevEl;
							}
							// Swiper 14 injects its own arrow icon. Our stylesheet
							// draws the default arrow, sized by the saved CSS.
							settings.navigation.addIcons = false;
						}

						// Resolve pagination inside this wrapper: an unscoped selector
						// matches every id-less slider of the same type on the page.
						if (
							settings.pagination &&
							typeof settings.pagination.el === 'string'
						) {
							// Content saved with an empty blockId holds ". .swiper-pagination-…".
							settings.pagination.el =
								settings.pagination.el.replace(
									/^\. (?=\.)/,
									''
								);
							const paginationEl = sliderContainer.querySelector(
								settings.pagination.el
							);
							if ( paginationEl ) {
								settings.pagination.el = paginationEl;
							}
						}

						// Slides without videos keep the plain init, only pause players that exist
						if (
							sliderContainer.querySelector(
								'.gslider-embed-video'
							)
						) {
							settings.on = {
								...settings.on,
								slideChange: syncEmbedVideos,
								resize: syncEmbedVideos,
							};
						}

						// Initialize Swiper with parsed settings
						new Swiper( swiperEl, settings );

						// Refresh fsLightbox to detect new slides
						if ( typeof refreshFsLightbox === 'function' ) {
							refreshFsLightbox();
						}
					}
				}

				initializeLightboxDevices( sliderContainer );
				bindImageLightbox( sliderContainer, getCurrentDevice );
			} catch ( error ) {
				// eslint-disable-next-line no-console
				console.error( 'Error initializing slider:', error );
			}
		} );
	};

	// Initialize sliders on page load
	initializeSliders();

	// Re-initialize sliders when new blocks are added (useful for dynamic content)
	if ( window.wp && window.wp.hooks ) {
		window.wp.hooks.addAction( 'blocks.blockRendered', 'gslider', () => {
			initializeSliders();
		} );
	}
} );
