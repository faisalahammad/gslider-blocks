/* global Swiper */
import {
	applyReducedMotionSwiperSettings,
	onReducedMotionChange,
	prefersReducedMotion,
} from '@Utils/animation-utils';

document.addEventListener( 'DOMContentLoaded', () => {
	const dualRowMotionListeners = new Map();
	const pausedTracks = new WeakMap();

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
			if ( button.dataset.paused === 'true' ) {
				setTracksPaused( sliderContainer, true );
			}
		} );

		dualRowMotionListeners.set( sliderContainer, unsubscribe );
	};

	/**
	 * Update the accessible pause button state.
	 *
	 * @param {HTMLButtonElement} button          Pause button.
	 * @param {boolean}           paused          Whether both tracks are paused.
	 * @param {HTMLElement}       sliderContainer Carousel wrapper element.
	 */
	const setTickerButtonState = ( button, paused, sliderContainer ) => {
		const { tickerPlay, tickerPause, tickerPlayLabel, tickerPauseLabel } =
			sliderContainer.dataset;
		button.textContent = paused
			? tickerPlay || 'Play'
			: tickerPause || 'Pause';
		button.setAttribute(
			'aria-label',
			paused
				? tickerPlayLabel || 'Play logo carousel'
				: tickerPauseLabel || 'Pause logo carousel'
		);
		button.dataset.paused = String( paused );
	};

	/**
	 * Start or stop autoplay for both dual-row tracks.
	 *
	 * Pause freezes each track at its rendered offset. Play first completes the
	 * interrupted movement to the current target snap before restarting
	 * autoplay, because slidePrev() cannot resolve a prior snap from an off-grid
	 * offset.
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
				const pausedTrack = pausedTracks.get( swiper );

				if ( ! pausedTrack ) {
					swiper.autoplay.start();
					return;
				}
				pausedTrack.resuming = true;

				// A slide made manually while paused supersedes the old target.
				const targetSnap = swiper.snapGrid[ swiper.snapIndex ] || 0;
				pausedTrack.index = swiper.activeIndex;
				pausedTrack.translate = swiper.rtlTranslate
					? targetSnap
					: -targetSnap;

				// slidePrev() only accepts an exact, settled snap for its lookup.
				if (
					! swiper.animating &&
					swiper.translate === pausedTrack.translate
				) {
					swiper.enabled = pausedTrack.wasEnabled;
					pausedTracks.delete( swiper );
					swiper.autoplay.start();
					return;
				}

				const onCatchUpEnd = () => {
					if (
						swiper.destroyed ||
						pausedTracks.get( swiper ) !== pausedTrack
					) {
						return;
					}
					swiper.enabled = pausedTrack.wasEnabled;
					pausedTracks.delete( swiper );
					if ( ! swiper.autoplay.running ) {
						swiper.autoplay.start();
					}
				};
				pausedTrack.onTransitionEnd = onCatchUpEnd;
				swiper.once( 'transitionEnd', onCatchUpEnd );

				// A manual slide already has its own transitionend handler.
				if ( swiper.animating ) {
					return;
				}

				if (
					false ===
					swiper.slideTo(
						pausedTrack.index,
						swiper.params.speed,
						true,
						true
					)
				) {
					// A resized snap grid may already contain the saved target.
					swiper.off( 'transitionEnd', onCatchUpEnd );
					onCatchUpEnd();
				}
				return;
			}

			const previousTrack = pausedTracks.get( swiper );
			if ( previousTrack?.onTransitionEnd ) {
				swiper.off( 'transitionEnd', previousTrack.onTransitionEnd );
			}

			const pausedTrack = {
				wasEnabled: previousTrack?.wasEnabled ?? swiper.enabled,
			};
			pausedTracks.set( swiper, pausedTrack );
			// slideNext()/slidePrev() return immediately while Swiper is disabled.
			// A zero-delay proceed() already queued by autoplay must not advance the
			// active index between the two freeze passes.
			swiper.enabled = false;

			const freezeTrack = () => {
				if (
					swiper.destroyed ||
					pausedTracks.get( swiper ) !== pausedTrack ||
					pausedTrack.resuming
				) {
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
			};

			freezeTrack();
			// stop() cannot cancel a zero-delay proceed() that autoplay already
			// queued. Re-freeze after that frame unless Play superseded this pause.
			window.requestAnimationFrame( () => {
				if (
					swiper.destroyed ||
					pausedTracks.get( swiper ) !== pausedTrack
				) {
					return;
				}
				if ( ! pausedTrack.resuming ) {
					freezeTrack();
				}
				swiper.enabled = pausedTrack.wasEnabled;
			} );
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
			setTickerButtonState( button, false, sliderContainer );
			button.addEventListener( 'click', () => {
				const paused = button.dataset.paused !== 'true';
				setTracksPaused( sliderContainer, paused );
				setTickerButtonState( button, paused, sliderContainer );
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
							const rowLabel =
								rowIndex === 0
									? sliderContainer.dataset.rowLabelOne
									: sliderContainer.dataset.rowLabelTwo;
							swiperEl.setAttribute(
								'aria-label',
								rowLabel ||
									`Logo Carousel Row ${ rowIndex + 1 }`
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
