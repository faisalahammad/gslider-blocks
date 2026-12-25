/* global Swiper, requestAnimationFrame, refreshFsLightbox */
document.addEventListener( 'DOMContentLoaded', () => {
	const IMAGE_URL_PATTERN = /\.(avif|bmp|gif|jpe?g|png|svg|webp)(\?.*)?$/i;
	// Counter keeps gallery names unique when sliders are added later
	let lightboxCount = 0;

	// Privacy friendly players, the ID pattern blocks unsafe values in the iframe src
	const EMBED_VIDEOS = {
		youtube: {
			idPattern: /^[\w-]{11}$/,
			getSrc: ( id ) =>
				`https://www.youtube-nocookie.com/embed/${ id }?enablejsapi=1&autoplay=1&rel=0`,
			title: 'YouTube video player',
			origin: 'https://www.youtube-nocookie.com',
			pauseMessage: { event: 'command', func: 'pauseVideo', args: '' },
		},
		vimeo: {
			// Unlisted videos keep their privacy hash as "id/hash"
			idPattern: /^\d+(\/[\da-f]+)?$/,
			getSrc: ( id ) => {
				const [ videoId, hash ] = id.split( '/' );
				return `https://player.vimeo.com/video/${ videoId }?${
					hash ? `h=${ hash }&` : ''
				}dnt=1&autoplay=1`;
			},
			title: 'Vimeo video player',
			origin: 'https://player.vimeo.com',
			pauseMessage: { method: 'pause' },
		},
	};

	/**
	 * Pause the embed and uploaded videos on slides that left the view, players load only after a play click.
	 * Videos of nested sliders pause too, their slide is moving away.
	 *
	 * @param {Object} swiper - Swiper instance of this slider.
	 * @return {boolean} True when a started video is still in view.
	 */
	const pauseEmbedVideos = ( swiper ) => {
		const visibleCount = swiper.slidesPerViewDynamic();
		let hasVisibleVideo = false;

		swiper.slides.forEach( ( slide, index ) => {
			// Carousel mode shows more than one slide, keep those playing
			if (
				index >= swiper.activeIndex &&
				index < swiper.activeIndex + visibleCount
			) {
				// Uploaded videos count only while playing, their element is always there
				if (
					slide.querySelector( '.gslider-embed-video iframe' ) ||
					[
						...slide.querySelectorAll(
							'.gslider-embed-video video'
						),
					].some( ( video ) => ! video.paused )
				) {
					hasVisibleVideo = true;
				}
				return;
			}

			slide
				.querySelectorAll( '.gslider-embed-video video' )
				.forEach( ( video ) => video.pause() );

			slide
				.querySelectorAll( '.gslider-embed-video iframe' )
				.forEach( ( iframe ) => {
					// Player can not get commands before load, so cancel it and show the play button again
					if ( ! iframe.dataset.loaded ) {
						iframe.previousElementSibling.hidden = false;
						iframe.remove();
						return;
					}

					// Focus left in the player would hide its next play click from the blur listener
					iframe.blur();

					const embed =
						EMBED_VIDEOS[ iframe.parentElement.dataset.embedType ];
					iframe.contentWindow?.postMessage(
						JSON.stringify( embed.pauseMessage ),
						embed.origin
					);
				} );
		} );

		return hasVisibleVideo;
	};

	/**
	 * Pause the videos that left the view, then start the autoplay a play click stopped when no video is left in view.
	 *
	 * @param {Object} swiper - Swiper instance of this slider.
	 */
	const syncEmbedVideos = ( swiper ) => {
		const hasVisibleVideo = pauseEmbedVideos( swiper );

		if ( ! swiper.el.dataset.embedAutoplayStopped || hasVisibleVideo ) {
			return;
		}

		// start() ignores pause on hover, so wait until the mouse leaves, touch has no real hover.
		// A paused autoplay would be resumed by the Swiper resize timeout.
		if (
			swiper.params.autoplay.pauseOnMouseEnter &&
			swiper.el.matches( ':hover' ) &&
			window.matchMedia( '(hover: hover)' ).matches
		) {
			swiper.el.addEventListener(
				'pointerleave',
				() => syncEmbedVideos( swiper ),
				{ once: true }
			);
			return;
		}

		delete swiper.el.dataset.embedAutoplayStopped;
		swiper.autoplay.start();
	};

	/**
	 * Stop autoplay of this slider and any parent slider, so none slides away from the playing video.
	 *
	 * @param {HTMLElement} element - Video box element inside the slide.
	 */
	const stopSliderAutoplay = ( element ) => {
		for (
			let swiperElement = element.closest( '.swiper' );
			swiperElement;
			swiperElement = swiperElement.parentElement.closest( '.swiper' )
		) {
			if ( swiperElement.swiper?.autoplay?.running ) {
				swiperElement.swiper.autoplay.stop();
				swiperElement.dataset.embedAutoplayStopped = 'true';
			}
		}
	};

	const UPLOADED_VIDEO_SELECTOR =
		'.gslider-flexi-content-wrapper .gslider-embed-video video';

	// Media events do not bubble, so listen in the capture phase
	document.addEventListener(
		'play',
		( event ) => {
			if ( event.target.matches?.( UPLOADED_VIDEO_SELECTOR ) ) {
				stopSliderAutoplay( event.target );
			}
		},
		true
	);

	// A paused video no longer needs the stopped autoplay, pause also fires before ended
	document.addEventListener(
		'pause',
		( event ) => {
			if ( ! event.target.matches?.( UPLOADED_VIDEO_SELECTOR ) ) {
				return;
			}

			for (
				let swiperElement = event.target.closest( '.swiper' );
				swiperElement;
				swiperElement = swiperElement.parentElement.closest( '.swiper' )
			) {
				if ( swiperElement.swiper ) {
					syncEmbedVideos( swiperElement.swiper );
				}
			}
		},
		true
	);

	// Clicks inside a loaded player are not visible here, but they move the focus into its iframe
	window.addEventListener( 'blur', () => {
		const { activeElement } = document;
		if (
			activeElement?.matches(
				'.gslider-flexi-content-wrapper .gslider-embed-video iframe'
			)
		) {
			stopSliderAutoplay( activeElement );
		}
	} );

	// Delegated, so it also works for sliders added later
	document.addEventListener( 'click', ( event ) => {
		const button = event.target.closest(
			'.gslider-flexi-content-wrapper .gslider-embed-video-play'
		);
		// Swiper prevents the click that ends a drag
		if ( ! button || event.defaultPrevented ) {
			return;
		}

		const { embedType, embedId } = button.parentElement.dataset;
		const embed = EMBED_VIDEOS[ embedType ];
		if ( ! embed || ! embed.idPattern.test( embedId ) ) {
			return;
		}

		const iframe = document.createElement( 'iframe' );
		iframe.src = embed.getSrc( embedId );
		iframe.title = embed.title;
		iframe.allow =
			'autoplay; encrypted-media; fullscreen; picture-in-picture';
		iframe.allowFullscreen = true;
		iframe.addEventListener( 'load', () => {
			iframe.dataset.loaded = 'true';
		} );
		stopSliderAutoplay( button );
		// Keep the button hidden, it comes back when loading is cancelled
		button.hidden = true;
		button.after( iframe );
		iframe.focus();
	} );

	/**
	 * Get the largest image source from srcset, fallback to src.
	 * Lazy load plugins keep the real sources in data-src and data-srcset.
	 *
	 * @param {HTMLImageElement} img - Slide image.
	 * @return {string} Image URL.
	 */
	const getLargestImageUrl = ( img ) => {
		let largest = { url: img.dataset.src || img.src, width: 0 };

		// URLs have no spaces, so each candidate is "url width", commas inside CDN URLs stay intact
		const srcset = img.dataset.srcset || img.getAttribute( 'srcset' ) || '';
		for ( const [ , url, width ] of srcset.matchAll(
			/,?(\S+)\s+(\d+)w/g
		) ) {
			if ( Number( width ) > largest.width ) {
				largest = { url, width: Number( width ) };
			}
		}

		return largest.url;
	};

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
	 * Bind image block images in the slides to fsLightbox.
	 * Clicks are blocked on devices where the lightbox is off.
	 *
	 * @param {HTMLElement} sliderContainer - Slider wrapper element.
	 * @param {HTMLElement} swiperElement   - Swiper element of this slider.
	 */
	const initializeSlideLightbox = ( sliderContainer, swiperElement ) => {
		const devices = sliderContainer.dataset.slideLightbox.split( ' ' );
		const group = `gslider-flexi-content-${ ++lightboxCount }`;

		sliderContainer
			.querySelectorAll( '.swiper-slide .wp-block-image img' )
			.forEach( ( img ) => {
				// Images of any nested slider belong to it, core "Expand on click" has its own lightbox
				if (
					img.closest( '.swiper' ) !== swiperElement ||
					img.closest( '[data-wp-interactive="core/image"]' )
				) {
					return;
				}

				let link = img.closest( 'a' );
				const isCreatedLink = ! link;

				if ( link ) {
					// Keep user links to pages, only reuse links to image files
					if (
						! IMAGE_URL_PATTERN.test(
							link.getAttribute( 'href' ) || ''
						)
					) {
						return;
					}
				} else {
					link = document.createElement( 'a' );
					link.href = getLargestImageUrl( img );
					// Wrap the whole picture, the img must stay its child to use the sources
					const target =
						img.parentElement.tagName === 'PICTURE'
							? img.parentElement
							: img;
					target.parentNode.insertBefore( link, target );
					link.appendChild( target );
				}

				link.setAttribute( 'data-fslightbox', group );
				// Skip the fsLightbox type check request, it fails for cross origin images
				link.setAttribute( 'data-type', 'image' );

				// Capture on the link runs after Swiper drag check on .swiper, before the fsLightbox onclick
				link.addEventListener(
					'click',
					( event ) => {
						if ( devices.includes( getCurrentDevice() ) ) {
							return;
						}

						event.stopImmediatePropagation();
						// Links added by us have no real target, existing links keep working
						if ( isCreatedLink ) {
							event.preventDefault();
						}
					},
					true
				);
			} );
	};

	const initializeSliders = () => {
		// Select all slider containers
		const sliders = document.querySelectorAll(
			'.gslider-flexi-content-wrapper'
		);

		// Bind and refresh before Swiper init, loop mode reorders the slides in the DOM
		const lightboxSliders = [ ...sliders ].filter( ( sliderContainer ) => {
			const swiperElement = sliderContainer.querySelector( '.swiper' );
			return (
				sliderContainer.dataset.slideLightbox &&
				swiperElement &&
				! swiperElement.classList.contains( 'swiper-initialized' )
			);
		} );
		lightboxSliders.forEach( ( sliderContainer ) =>
			initializeSlideLightbox(
				sliderContainer,
				sliderContainer.querySelector( '.swiper' )
			)
		);
		// One refresh builds the galleries of all sliders
		if (
			lightboxSliders.length &&
			typeof refreshFsLightbox === 'function'
		) {
			refreshFsLightbox();
		}

		sliders.forEach( ( sliderContainer ) => {
			try {
				const swiperElement =
					sliderContainer.querySelector( '.swiper' );
				if (
					! swiperElement ||
					swiperElement.classList.contains( 'swiper-initialized' )
				) {
					return;
				}

				// Get the Swiper settings from the data attribute
				const swiperSettings = sliderContainer.dataset.swiperSettings;

				if ( swiperSettings ) {
					const settings = JSON.parse( swiperSettings );

					// Fix for fade effect: disable initial transition to prevent right-to-left glitch on page load
					if ( settings.effect === 'fade' ) {
						const wrapper =
							swiperElement?.querySelector( '.swiper-wrapper' );
						const slides =
							swiperElement?.querySelectorAll( '.swiper-slide' );

						// Temporarily disable transition on wrapper AND all slides before Swiper initializes
						if ( wrapper ) {
							wrapper.style.transition = 'none';
						}
						if ( slides ) {
							slides.forEach( ( slide ) => {
								slide.style.transition = 'none';
							} );
						}

						// Add init callback to restore transitions after initial positioning
						settings.on = {
							...settings.on,
							init() {
								// Use requestAnimationFrame to ensure DOM has updated
								requestAnimationFrame( () => {
									requestAnimationFrame( () => {
										if ( wrapper ) {
											wrapper.style.transition = '';
										}
										if ( slides ) {
											slides.forEach( ( slide ) => {
												slide.style.transition = '';
											} );
										}
									} );
								} );
							},
						};
					}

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
					}

					settings.on = {
						...settings.on,
						slideChange: syncEmbedVideos,
						// A responsive change can hide a slide without a slide change
						breakpoint: syncEmbedVideos,
					};

					// Initialize Swiper with parsed settings
					new Swiper( swiperElement, settings );
				}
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
