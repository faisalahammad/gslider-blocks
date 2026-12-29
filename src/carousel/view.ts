/* global Swiper */
/* eslint-disable import/no-unresolved, no-console */
import type { SwiperOptions } from 'swiper/types';
import {
	initEntranceAnimations,
	applyStaggerDelays,
	initCardTilt,
	applyReducedMotionSwiperSettings,
	registerReducedMotionSwiper,
	onReducedMotionChange,
	prefersReducedMotion,
	type SwiperConstructor,
} from '@Utils/animation-utils';
import createFittedSwiper from './fitColumns';
import {
	applyPaginationStyle,
	bindBulletFocus,
	bindScrollbar,
} from './paginationStyles';
import { applyAdaptiveHeight, keepOneHeight } from './adaptiveHeight';
import { bindThumbStrip } from './thumbStrip';
import { ARROW_OFFSET_PROPERTY, watchArrowOffset } from './arrowPosition';
import { CONTAINER_CLASSES, markPaginationDirection } from './olderSwiper';
import initPlayPause from './playPause';
import initFocusHold from './focusHold';
import initHoverHold, { dropSwiperHoverPause } from './hoverHold';
import resolveControls from './controls';
import type { SwiperElement } from './types';

/**
 * Initialize the carousels of one dynamic block on the page. Call it once the
 * document has loaded.
 *
 * @param wrapperSelector       Selector of the block wrapper that holds the
 *                              Swiper settings in `data-swiper-settings`.
 * @param options               What differs per block.
 * @param options.imageSelector Selector of the card image that centred
 *                              arrows line up with (see arrowPosition.ts).
 * @param options.thumbsA11y    Accessibility options of the thumbnail strip.
 *                              Without them it has the ones of Swiper.
 */
const initCarousels = (
	wrapperSelector: string,
	{
		imageSelector,
		thumbsA11y,
	}: { imageSelector?: string; thumbsA11y?: SwiperOptions[ 'a11y' ] } = {}
) => {
	/**
	 * Initialize every carousel of the block on the page idempotently.
	 */
	const initializeSliders = () => {
		// Select all carousel containers of the block
		const sliders =
			document.querySelectorAll< HTMLElement >( wrapperSelector );

		sliders.forEach( ( sliderContainer ) => {
			if ( sliderContainer.dataset.swiperInitialized === 'true' ) {
				return;
			}
			sliderContainer.dataset.swiperInitialized = 'true';

			try {
				// Get the Swiper settings from the data attribute
				const swiperSettings = sliderContainer.dataset.swiperSettings;

				if ( swiperSettings ) {
					const settings: SwiperOptions =
						JSON.parse( swiperSettings );

					// Disable autoplay and slide transition speed when reduced motion is requested,
					// and sync live preference changes for active instances.
					applyReducedMotionSwiperSettings( settings );
					applyPaginationStyle( settings );
					applyAdaptiveHeight( settings, prefersReducedMotion() );

					resolveControls( settings, sliderContainer );

					if (
						sliderContainer.classList.contains(
							'is-layout-newsroom'
						)
					) {
						const queueElement =
							sliderContainer.querySelector< HTMLElement >(
								'.gslider-newsroom-queue'
							);
						const mainSliderElement =
							sliderContainer.querySelector< HTMLElement >(
								'.gslider-newsroom-main'
							);

						if ( mainSliderElement && queueElement ) {
							const thumbsSwiper = new Swiper( queueElement, {
								...CONTAINER_CLASSES,
								slidesPerView: 'auto',
								direction: 'horizontal',
								spaceBetween: 12,
								watchSlidesProgress: true,
								slideToClickedSlide: true,
								breakpoints: {
									768: {
										direction: 'vertical',
										slidesPerView: 4,
									},
								},
							} );

							const newsroomSettings = {
								...CONTAINER_CLASSES,
								...settings,
								slidesPerView: 1,
								breakpoints: Object.fromEntries(
									Object.entries(
										settings.breakpoints || {}
									).map( ( [ width, bp ] ) => [
										width,
										{ ...bp, slidesPerView: 1 },
									] )
								),
								watchSlidesProgress: true,
								thumbs: {
									swiper: thumbsSwiper,
								},
							};

							const mainSwiper = new Swiper(
								mainSliderElement,
								newsroomSettings
							);
							bindBulletFocus( mainSwiper );
							markPaginationDirection( mainSwiper );

							// Bind Autoplay Countdown Progress Line for Newsroom layout
							const newsroomProgressFill =
								sliderContainer.querySelector< HTMLElement >(
									'.gslider-autoplay-progress-fill'
								);
							if ( newsroomProgressFill ) {
								mainSwiper.on(
									'autoplayTimeLeft',
									( s, time, progress ) => {
										newsroomProgressFill.style.transform = `scaleX(${
											1 - progress
										})`;
									}
								);
							}

							queueElement.addEventListener( 'keydown', ( e ) => {
								const item = (
									e.target as Element
								 ).closest< HTMLElement >(
									'.gslider-newsroom-queue-item'
								);
								if (
									item &&
									( e.key === 'Enter' || e.key === ' ' )
								) {
									e.preventDefault();
									const index =
										parseInt(
											item.dataset.slideIndex!,
											10
										) || 0;
									if ( mainSwiper.params?.loop ) {
										mainSwiper.slideToLoop( index );
									} else {
										mainSwiper.slideTo( index );
									}
								}
							} );

							onReducedMotionChange( ( reduceMotion ) => {
								if ( ! mainSliderElement.isConnected ) {
									return;
								}
								if ( reduceMotion ) {
									if (
										mainSwiper.autoplay &&
										mainSwiper.autoplay.running
									) {
										mainSwiper.autoplay.stop();
									}
									mainSwiper.params.speed = 0;
								}
							} );
						}
					} else {
						// The thumbnail strip drives the carousel through Swiper
						// Thumbs, like the newsroom headline list.
						const thumbStrip =
							sliderContainer.querySelector< HTMLElement >(
								'.gslider-post-thumbs'
							);
						const thumbsSwiper = thumbStrip
							? new Swiper( thumbStrip, {
									...CONTAINER_CLASSES,
									slidesPerView: 'auto',
									spaceBetween: 10,
									watchSlidesProgress: true,
									slideToClickedSlide: true,
									...( thumbsA11y && { a11y: thumbsA11y } ),
							  } )
							: null;

						// A constructor that fits the column count to the container,
						// also used when reduced motion re-creates the carousel.
						const FittedSwiper = function (
							element: HTMLElement,
							options: SwiperOptions
						) {
							resolveControls( options, sliderContainer );
							dropSwiperHoverPause( options, sliderContainer );
							const fitted = createFittedSwiper(
								Swiper,
								element,
								{
									...CONTAINER_CLASSES,
									...options,
									...( thumbsSwiper && {
										thumbs: { swiper: thumbsSwiper },
									} ),
								}
							);
							bindThumbStrip( fitted, thumbsSwiper );
							bindScrollbar( fitted );
							bindBulletFocus( fitted );
							markPaginationDirection( fitted );
							return fitted;
						} as unknown as SwiperConstructor;
						registerReducedMotionSwiper(
							sliderContainer,
							FittedSwiper
						);

						// Initialize Swiper with parsed settings
						const swiper = new FittedSwiper(
							sliderContainer.querySelector< HTMLElement >(
								'.swiper'
							)!,
							settings
						);

						// Adaptive height stops when reduced motion is turned on.
						if ( settings.autoHeight ) {
							onReducedMotionChange( ( reduceMotion ) => {
								if ( reduceMotion ) {
									keepOneHeight(
										sliderContainer.querySelector< SwiperElement >(
											'.swiper'
										)?.swiper
									);
								}
							} );
						}

						// Enter and Space on a thumbnail open its post.
						thumbStrip?.addEventListener( 'keydown', ( e ) => {
							const item = (
								e.target as Element
							 ).closest< HTMLElement >(
								'.gslider-newsroom-queue-item'
							);
							if (
								! item ||
								( e.key !== 'Enter' && e.key !== ' ' )
							) {
								return;
							}
							e.preventDefault();
							const current =
								sliderContainer.querySelector< SwiperElement >(
									'.swiper'
								)!.swiper;
							const index =
								parseInt( item.dataset.slideIndex!, 10 ) || 0;
							if ( current?.params?.loop ) {
								current.slideToLoop( index );
							} else {
								current?.slideTo( index );
							}
						} );

						// Bind Autoplay Countdown Progress Line
						const progressFill =
							sliderContainer.querySelector< HTMLElement >(
								'.gslider-autoplay-progress-fill'
							);
						if ( progressFill && swiper ) {
							swiper.on(
								'autoplayTimeLeft',
								( s, time, progress ) => {
									progressFill.style.transform = `scaleX(${
										1 - progress
									})`;
								}
							);
						}
					}
				}
			} catch ( error ) {
				delete sliderContainer.dataset.swiperInitialized;
				console.error( 'Error initializing carousel:', error );
			}

			// Keep centred arrows level with the card image. The arrows carry
			// a transition, which is skipped so they do not slide into place.
			watchArrowOffset( sliderContainer, imageSelector, ( offset ) => {
				if (
					sliderContainer.style.getPropertyValue(
						ARROW_OFFSET_PROPERTY
					) === offset
				) {
					return;
				}
				const arrows = sliderContainer.querySelectorAll< HTMLElement >(
					'.swiper-button-prev, .swiper-button-next'
				);
				arrows.forEach( ( arrow ) => {
					arrow.style.transition = 'none';
				} );
				if ( offset ) {
					sliderContainer.style.setProperty(
						ARROW_OFFSET_PROPERTY,
						offset
					);
				} else {
					sliderContainer.style.removeProperty(
						ARROW_OFFSET_PROPERTY
					);
				}
				// Apply the new position before the transition comes back.
				sliderContainer.getBoundingClientRect();
				arrows.forEach( ( arrow ) => {
					arrow.style.transition = '';
				} );
			} );

			initPlayPause( sliderContainer );
			initHoverHold( sliderContainer );
			initFocusHold(
				sliderContainer,
				sliderContainer
					.querySelector( '.gslider-play-pause' )
					?.closest( '.swiper' ) ||
					sliderContainer.querySelector(
						sliderContainer.classList.contains(
							'is-layout-newsroom'
						)
							? '.gslider-newsroom-main'
							: '.swiper'
					)
			);

			// Initialize animations (stagger BEFORE entrance so delays stack)
			applyStaggerDelays( sliderContainer );
			initEntranceAnimations( sliderContainer );
			initCardTilt( sliderContainer );
		} );
	};

	// Initialize sliders on page load
	initializeSliders();
};

export default initCarousels;
