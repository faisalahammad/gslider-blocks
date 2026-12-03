/* global Swiper */
import { __ } from '@wordpress/i18n';
import {
	applyReducedMotionSwiperSettings,
	onReducedMotionChange,
	prefersReducedMotion,
} from '@Utils/animation-utils';

document.addEventListener( 'DOMContentLoaded', () => {
	const dualRowMotionListeners = new Map();

	/**
	 * Read settings from a row first, then fall back to the legacy single-row
	 * wrapper attribute.
	 *
	 * @param {HTMLElement} swiperEl        Swiper element to initialize.
	 * @param {HTMLElement} sliderContainer Carousel wrapper element.
	 * @return {Object|null} Parsed settings or null when absent.
	 */
	const getTrackSettings = ( swiperEl, sliderContainer ) => {
		const swiperSettings =
			swiperEl.dataset.swiperSettings ||
			sliderContainer.dataset.swiperSettings;

		if ( ! swiperSettings ) {
			return null;
		}

		const settings = JSON.parse( swiperSettings );

		if ( settings.navigation && typeof settings.navigation === 'object' ) {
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

		// Resolve pagination inside this wrapper: an unscoped selector
		// matches every id-less slider of the same type on the page.
		if (
			settings.pagination &&
			typeof settings.pagination.el === 'string'
		) {
			// Content saved with an empty blockId holds ". .swiper-pagination-…".
			settings.pagination.el = settings.pagination.el.replace(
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

		return settings;
	};

	const initializeTrack = ( swiperEl, sliderContainer ) => {
		const settings = getTrackSettings( swiperEl, sliderContainer );
		if ( ! settings ) {
			return;
		}

		if ( sliderContainer.classList.contains( 'has-two-rows' ) ) {
			applyReducedMotionSwiperSettings( settings );

			// Manual drag and arrow keys keep every logo reachable without motion.
			if ( prefersReducedMotion() ) {
				settings.allowTouchMove = true;
				settings.keyboard = {
					enabled: true,
					onlyInViewport: true,
					pageUpDown: false,
				};
			}
		}

		// Initialize Swiper with parsed settings
		new Swiper( swiperEl, settings );
	};

	/**
	 * Rebuild both rows when the reduced-motion preference changes.
	 *
	 * @param {HTMLElement} sliderContainer Carousel wrapper element.
	 */
	const bindDualRowMotion = ( sliderContainer ) => {
		if ( dualRowMotionListeners.has( sliderContainer ) ) {
			return;
		}

		const unsubscribe = onReducedMotionChange( () => {
			if ( ! sliderContainer.isConnected ) {
				unsubscribe();
				dualRowMotionListeners.delete( sliderContainer );
				return;
			}

			sliderContainer
				.querySelectorAll( '.swiper' )
				.forEach( ( swiperEl ) => {
					try {
						if ( swiperEl.swiper && ! swiperEl.swiper.destroyed ) {
							swiperEl.swiper.destroy( true, true );
						}
						initializeTrack( swiperEl, sliderContainer );
					} catch ( error ) {
						// eslint-disable-next-line no-console
						console.error( 'Error updating slider motion:', error );
					}
				} );

			const button = syncTickerButton( sliderContainer );
			if ( button.getAttribute( 'aria-pressed' ) === 'true' ) {
				setTracksPaused( sliderContainer, true );
			}
		} );

		dualRowMotionListeners.set( sliderContainer, unsubscribe );
	};

	/**
	 * Update the accessible pause button state.
	 *
	 * @param {HTMLButtonElement} button Pause button.
	 * @param {boolean}           paused Whether both tracks are paused.
	 */
	const setTickerButtonState = ( button, paused ) => {
		button.textContent = paused
			? __( 'Play', 'gslider-blocks' )
			: __( 'Pause', 'gslider-blocks' );
		button.setAttribute(
			'aria-label',
			paused
				? __( 'Play logo carousel', 'gslider-blocks' )
				: __( 'Pause logo carousel', 'gslider-blocks' )
		);
		button.setAttribute( 'aria-pressed', String( paused ) );
	};

	/**
	 * Start or stop autoplay for both dual-row tracks.
	 *
	 * Stopping autoplay cancels its timer but lets the in-flight transition
	 * finish, so pause also freezes each track at its rendered offset.
	 *
	 * @param {HTMLElement} sliderContainer Carousel wrapper element.
	 * @param {boolean}     paused          Whether to stop autoplay.
	 */
	const setTracksPaused = ( sliderContainer, paused ) => {
		sliderContainer.querySelectorAll( '.swiper' ).forEach( ( swiperEl ) => {
			const swiper = swiperEl.swiper;
			if ( ! swiper || swiper.destroyed || ! swiper.autoplay ) {
				return;
			}
			if ( ! paused ) {
				// Swiper applies the next slide's duration, so the frozen
				// offset is the starting point and resume does not jump.
				swiper.autoplay.start();
				return;
			}

			const frozenTranslate = swiper.getTranslate();
			swiper.autoplay.stop();
			swiper.setTransition( 0 );
			swiper.setTranslate( frozenTranslate );

			// The interrupted transition never emits transitionend. Clear its
			// stale handler so the next transition can register a fresh one.
			if ( swiper.onSlideToWrapperTransitionEnd ) {
				swiper.wrapperEl.removeEventListener(
					'transitionend',
					swiper.onSlideToWrapperTransitionEnd
				);
				delete swiper.onSlideToWrapperTransitionEnd;
			}
			swiper.animating = false;
		} );
	};

	/**
	 * Add or refresh the keyboard-operable pause control for a two-row ticker.
	 *
	 * @param {HTMLElement} sliderContainer Carousel wrapper element.
	 * @return {HTMLButtonElement} The pause button.
	 */
	const syncTickerButton = ( sliderContainer ) => {
		let button = sliderContainer.querySelector( '.gslider-ticker-toggle' );

		if ( ! button ) {
			button = document.createElement( 'button' );
			button.type = 'button';
			button.className = 'gslider-ticker-toggle';
			setTickerButtonState( button, false );
			button.addEventListener( 'click', () => {
				const paused = button.getAttribute( 'aria-pressed' ) !== 'true';
				setTracksPaused( sliderContainer, paused );
				setTickerButtonState( button, paused );
			} );
			sliderContainer.append( button );
		}

		button.hidden = prefersReducedMotion();
		return button;
	};

	const initializeSliders = () => {
		// Select all slider containers
		const sliders = document.querySelectorAll(
			'.gslider-logo-carousel-wrapper'
		);

		sliders.forEach( ( sliderContainer ) => {
			try {
				const isDualRow =
					sliderContainer.classList.contains( 'has-two-rows' );

				sliderContainer
					.querySelectorAll( '.swiper' )
					.forEach( ( swiperEl, rowIndex ) => {
						if ( isDualRow ) {
							swiperEl.setAttribute(
								'aria-label',
								rowIndex === 0
									? __(
											'Logo Carousel Row 1',
											'gslider-blocks'
									  )
									: __(
											'Logo Carousel Row 2',
											'gslider-blocks'
									  )
							);
						}

						try {
							if (
								! swiperEl.classList.contains(
									'swiper-initialized'
								)
							) {
								initializeTrack( swiperEl, sliderContainer );
							}
						} catch ( error ) {
							// One malformed track must not disable the other.
							// eslint-disable-next-line no-console
							console.error(
								'Error initializing slider track:',
								error
							);
						}
					} );

				if ( isDualRow ) {
					bindDualRowMotion( sliderContainer );
					syncTickerButton( sliderContainer );
				}

				// Initialize hover effects for logo links
				initializeLogoLinkHoverEffects( sliderContainer );
			} catch ( error ) {
				// eslint-disable-next-line no-console
				console.error( 'Error initializing slider:', error );
			}
		} );
	};

	/**
	 * Initialize hover effects for logo links
	 *
	 * @param {HTMLElement} container - Carousel wrapper element.
	 */
	const initializeLogoLinkHoverEffects = ( container ) => {
		const logoItems = container.querySelectorAll( '.gslider-logo-item' );

		logoItems.forEach( ( item ) => {
			if ( item.dataset.hoverInitialized === 'true' ) {
				return;
			}
			item.dataset.hoverInitialized = 'true';

			const hoverEffect = item.dataset.hoverEffect;
			const hoverOpacity = parseFloat( item.dataset.hoverOpacity ) || 0.8;
			const hoverScale = parseFloat( item.dataset.hoverScale ) || 1.05;
			const hoverLift = parseFloat( item.dataset.hoverLift ) || 10;
			const hoverLiftUnit = item.dataset.hoverLiftUnit || 'px';

			if ( hoverEffect && hoverEffect !== 'none' ) {
				item.addEventListener( 'mouseenter', function () {
					if ( hoverEffect === 'opacity' || hoverEffect === 'both' ) {
						this.style.opacity = hoverOpacity;
					}
					if ( hoverEffect === 'scale' || hoverEffect === 'both' ) {
						this.style.transform = `scale(${ hoverScale })`;
					}
					if ( hoverEffect === 'move-up' ) {
						this.style.transform = `translateY(-${ hoverLift }${ hoverLiftUnit })`;
					}
				} );

				item.addEventListener( 'mouseleave', function () {
					this.style.opacity = 1;
					this.style.transform = 'scale(1) translateY(0)';
				} );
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
