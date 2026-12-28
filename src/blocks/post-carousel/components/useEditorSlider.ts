/* eslint-disable react-hooks/exhaustive-deps, import/no-unresolved */
/**
 * The Swiper of the Post Carousel editor preview.
 *
 * Builds Swiper from the block's attributes for the device the editor
 * shows, and builds it again when a setting changes. Holds the refs of the
 * elements Swiper works on; edit.tsx puts them on the canvas.
 */
import { useEffect, useRef, useState } from '@wordpress/element';
import createFittedSwiper from '@Carousel/fitColumns';
import { stepsOf, slidesPerGroup } from '@Carousel/slidesPerStep';
import { numberedBullet } from '@Carousel/paginationStyles';
import { usesAdaptiveHeight } from '@Carousel/adaptiveHeight';
import { carouselRowsOf, gridFor } from '@Carousel/rows';
import holdWhileEditing from '@Carousel/editorHold';
import { effectSettings } from '@Carousel/carouselEffect';
import { bindThumbStrip } from '@Carousel/thumbStrip';
import { getArrowOffset, watchArrowOffset } from '@Carousel/arrowPosition';
import {
	initCardTilt,
	initEntranceAnimations,
	applyStaggerDelays,
	prefersReducedMotion,
	onReducedMotionChange,
} from '@Utils/animation-utils';
import { IMAGE_SELECTOR } from '../classNames';
import { gridPageSize } from '../gridPages';
import type { Swiper, SwiperOptions, PaginationOptions } from 'swiper/types';
import type { Device, EditorSliderProps, TiltValue } from '../types';

/**
 * Above this many slides the bullets switch to dynamic bullets; mirrors
 * SwiperSettingsBuilder::MANY_SLIDES.
 */
const MANY_SLIDES = 8;

/**
 * Return the number of preview slides the newsroom queue asks for.
 * @param isDesktop  Whether the current device is the desktop one.
 * @param deviceType The device the editor is previewing.
 * @return The slide count, or 'auto' where none is fixed.
 */
const desktopThumbsPerView = ( isDesktop: boolean, deviceType: Device ) => {
	if ( isDesktop ) {
		return 4;
	}
	if ( deviceType === 'Tablet' ) {
		return 3;
	}
	return 'auto';
};

/**
 * Runs the Swiper of the editor preview.
 *
 * @param props                         Values from edit.tsx.
 * @param props.attributes              Block attributes.
 * @param props.posts                   Posts the preview shows.
 * @param props.isHeld                  Whether the carousel holds still.
 * @param props.setArrowOffset          Receives the top offset of centred arrows.
 * @param props.activeLayoutMode        Layout mode of the block.
 * @param props.activeCarouselMode      Carousel mode of the block.
 * @param props.activeCarouselEffect    Transition effect.
 * @param props.activeCarouselDirection 'horizontal' or 'vertical'.
 * @param props.isGridLayout            Whether the layout is the Overlay Grid.
 * @param props.isSpotlightActive       Whether the centre slide is the spotlight.
 * @param props.isMobileOnlyDesktop     Whether the Desktop preview shows the grid of the mobile-only mode.
 * @param props.isEqualHeight           Whether the cards share one height.
 * @param props.hasThumbStrip           Whether a thumbnail strip drives the carousel.
 * @param props.hasEntranceAnimation    Whether the cards animate in.
 * @param props.canShowNavigation       Whether the arrows show on this device.
 * @param props.canShowPagination       Whether the pagination shows on this device.
 * @param props.canShowAutoplayProgress Whether the autoplay progress line shows.
 * @param props.paginationStyle         'numbers', 'lines', 'scrollbar' or empty.
 * @return The refs for the canvas, and the active story of the Newsroom queue with its setter.
 */
const useEditorSlider = ( {
	attributes,
	posts,
	isHeld,
	setArrowOffset,
	activeLayoutMode,
	activeCarouselMode,
	activeCarouselEffect,
	activeCarouselDirection,
	isGridLayout,
	isSpotlightActive,
	isMobileOnlyDesktop,
	isEqualHeight,
	hasThumbStrip,
	hasEntranceAnimation,
	canShowNavigation,
	canShowPagination,
	canShowAutoplayProgress,
	paginationStyle,
}: EditorSliderProps ) => {
	const {
		blockId,
		blockStyle,
		deviceType,
		carouselPerColumn,
		carouselPerColumnGap,
		gridPageShape,
		speed,
		autoplay,
		autoplayDelay,
		infiniteLoop,
		allowTouchMove,
		pauseOnHover,
		stopOnLastSlide,
		reverseDirection,
		centeredSlides,
		freeMode,
		mousewheelControl,
		keyboardNavigation,
		adaptiveHeight,
		paginationType,
		dynamicBullets,
		carouselMode,
		marqueeSpeed,
		marqueePauseOnHover,
		showAutoplayProgress,
		autoplayProgressPosition,
		autoplayProgressColor,
		autoplayProgressHeight,
		desktopGridColumns,
		desktopGridGap,
		paginationPositionType,
		showNavigation,
		showPagination,
		enableSpotlight,
		newsroomMainWidth,
		newsroomQueuePosition,
		navigationArrowPositionType,
		navigationArrowPosition,
		navigationArrowsIconSwitcher,
		navigationArrowsIconLeft,
		navigationArrowsIconRight,
		cardEntranceAnimation,
		cardEntranceAnimationDuration,
		cardEntranceAnimationDelay,
		cardEntranceAnimationOffset,
		cardEntranceAnimationEasing,
		enableStaggerAnimation,
		cardStaggerDelay,
		cardHoverAnimation,
		enableCardTilt,
		cardTiltMaxAngle,
		cardTiltPerspective,
		cardTiltHoverScale,
		cardTiltTransitionSpeed,
	} = attributes;

	/** Refs for vanilla JS Swiper */
	const swiperContainerRef = useRef< HTMLDivElement >( null );
	const swiperInstanceRef = useRef< Swiper | null >( null );
	// Read by the Swiper setup, which also runs while the carousel is held.
	const isHeldRef = useRef( isHeld );
	isHeldRef.current = isHeld;

	// Hold autoplay and the marquee while the block is selected.
	useEffect( () => {
		holdWhileEditing( swiperInstanceRef.current, isHeld );
	}, [ isHeld ] );
	const autoplayProgressFillRef = useRef< HTMLSpanElement >( null );
	const queueContainerRef = useRef< HTMLDivElement >( null );
	const thumbStripRef = useRef< HTMLDivElement >( null );
	const thumbsSwiperRef = useRef< Swiper | null >( null );
	const [ activeQueueIndex, setActiveQueueIndex ] = useState( 0 );

	/** Refs for navigation buttons */
	const prevRef = useRef< HTMLDivElement >( null );
	const nextRef = useRef< HTMLDivElement >( null );
	const paginationInsideRef = useRef< HTMLDivElement >( null );
	const paginationOutsideRef = useRef< HTMLDivElement >( null );

	/**
	 * Vanilla JS Swiper initialization
	 * Destroys and recreates Swiper when settings change for instant updates
	 */
	useEffect( () => {
		// Check if Swiper is available globally and container exists
		if (
			! window.Swiper ||
			! swiperContainerRef.current ||
			! posts ||
			posts.length === 0
		) {
			return;
		}

		// Destroy existing Swiper instance and clear loop duplicates/pagination before init
		const resetSwiper = () => {
			if ( swiperInstanceRef.current ) {
				swiperInstanceRef.current.destroy( true, true );
				swiperInstanceRef.current = null;
			}
			if ( thumbsSwiperRef.current ) {
				thumbsSwiperRef.current.destroy( true, true );
				thumbsSwiperRef.current = null;
			}
			if ( swiperContainerRef.current ) {
				const duplicates = swiperContainerRef.current.querySelectorAll(
					'.swiper-slide-duplicate'
				);
				duplicates.forEach( ( slide ) => slide.remove() );
			}
			if ( queueContainerRef.current ) {
				const queueDups = queueContainerRef.current.querySelectorAll(
					'.swiper-slide-duplicate'
				);
				queueDups.forEach( ( slide ) => slide.remove() );
			}
			if ( paginationInsideRef.current ) {
				paginationInsideRef.current.innerHTML = '';
			}
			if ( paginationOutsideRef.current ) {
				paginationOutsideRef.current.innerHTML = '';
			}
		};

		resetSwiper();

		// Build Swiper settings based on the current reduced-motion state
		const createSwiperSettings = (
			reduceMotion: boolean
		): SwiperOptions => {
			if ( activeCarouselMode === 'marquee' ) {
				const effectiveMarqueeSpeed = marqueeSpeed || 6000;
				return {
					effect: 'slide',
					freeMode: {
						enabled: true,
						momentum: false,
					},
					loop: true,
					allowTouchMove: false,
					speed: reduceMotion ? 0 : effectiveMarqueeSpeed,
					autoplay: ! reduceMotion
						? {
								delay: 0,
								disableOnInteraction: false,
								pauseOnMouseEnter: marqueePauseOnHover ?? true,
						  }
						: false,
					breakpoints: {
						0: {
							slidesPerView: ( carouselPerColumn?.[
								deviceType
							] || 1 ) as number,
							spaceBetween:
								carouselPerColumnGap?.[ deviceType ] ?? 0,
							speed: reduceMotion ? 0 : effectiveMarqueeSpeed,
							autoplay: { delay: 0 },
							navigation: false,
							pagination: false,
						},
						768: {
							slidesPerView: ( carouselPerColumn?.[
								deviceType
							] || 2 ) as number,
							spaceBetween:
								carouselPerColumnGap?.[ deviceType ] ?? 20,
							speed: reduceMotion ? 0 : effectiveMarqueeSpeed,
							autoplay: { delay: 0 },
							navigation: false,
							pagination: false,
						},
						1025: {
							slidesPerView: ( carouselPerColumn?.[
								deviceType
							] || 3 ) as number,
							spaceBetween:
								carouselPerColumnGap?.[ deviceType ] ?? 20,
							speed: reduceMotion ? 0 : effectiveMarqueeSpeed,
							autoplay: { delay: 0 },
							navigation: false,
							pagination: false,
						},
					},
					navigation: false,
					pagination: false,
				};
			}

			// Slides per step, previewed for the device the editor shows; nothing at the default.
			const steps =
				isGridLayout || isSpotlightActive || centeredSlides
					? null
					: stepsOf( attributes.slidesPerStep );
			const stepFor = ( perView: string | number ) =>
				steps
					? {
							slidesPerGroup: slidesPerGroup(
								steps[ deviceType ] ?? 1,
								perView
							),
					  }
					: {};

			// Rows (rows.ts), previewed for the device the editor shows.
			const rows = carouselRowsOf( attributes, {
				direction: activeCarouselDirection,
				mode: activeCarouselMode,
				centered: isSpotlightActive || centeredSlides,
				layoutMode: attributes.postLayoutMode,
			} );

			return {
				...effectSettings( rows ? 'slide' : activeCarouselEffect ),
				...( isSpotlightActive || centeredSlides
					? { centeredSlides: true }
					: {} ),
				...( freeMode
					? { freeMode: { enabled: true, momentum: true } }
					: {} ),
				...( activeCarouselDirection === 'vertical'
					? { direction: 'vertical' }
					: {} ),
				breakpoints: {
					0: {
						slidesPerView: isGridLayout
							? 1
							: ( ( carouselPerColumn?.[ deviceType ] ||
									1 ) as number ),
						spaceBetween: carouselPerColumnGap?.[ deviceType ] ?? 0,
						...stepFor( carouselPerColumn?.[ deviceType ] || 1 ),
						...gridFor( rows, deviceType ),
					},
					768: {
						slidesPerView: isGridLayout
							? 1
							: ( ( carouselPerColumn?.[ deviceType ] ||
									2 ) as number ),
						spaceBetween:
							carouselPerColumnGap?.[ deviceType ] ?? 20,
						...stepFor( carouselPerColumn?.[ deviceType ] || 2 ),
						...gridFor( rows, deviceType ),
					},
					1025: {
						slidesPerView: isGridLayout
							? 1
							: ( ( carouselPerColumn?.[ deviceType ] ||
									3 ) as number ),
						spaceBetween:
							carouselPerColumnGap?.[ deviceType ] ?? 20,
						...stepFor( carouselPerColumn?.[ deviceType ] || 3 ),
						...gridFor( rows, deviceType ),
					},
				},
				loop: rows ? false : infiniteLoop,
				autoplay:
					! reduceMotion && autoplay
						? {
								delay: ( autoplayDelay?.[ deviceType ] ||
									5000 ) as number,
								pauseOnMouseEnter:
									pauseOnHover ||
									enableCardTilt ||
									cardHoverAnimation !== 'none',
								disableOnInteraction: false,
								stopOnLastSlide,
								reverseDirection,
						  }
						: false,
				speed: reduceMotion
					? 0
					: ( ( speed?.[ deviceType ] || 800 ) as number ),
				// Adaptive height (adaptiveHeight.ts); one height with reduced motion.
				...( ! reduceMotion &&
				! rows &&
				usesAdaptiveHeight(
					{ adaptiveHeight, equalHeight: isEqualHeight },
					activeCarouselDirection,
					activeCarouselMode
				)
					? { autoHeight: true }
					: {} ),
				allowTouchMove,
				mousewheel: mousewheelControl,
				keyboard: keyboardNavigation
					? {
							enabled: true,
							onlyInViewport: true,
							pageUpDown: false,
					  }
					: false,
				navigation: canShowNavigation
					? {
							prevEl: prevRef.current,
							nextEl: nextRef.current,
							// Our stylesheet draws the default arrow.
							addIcons: false,
					  }
					: false,
				// Pagination styles drawn on top of Swiper's types (paginationStyles.ts).
				...( canShowPagination && paginationStyle === 'scrollbar'
					? {
							scrollbar: {
								el:
									paginationPositionType === 'outside'
										? paginationOutsideRef.current
										: paginationInsideRef.current,
								draggable: true,
								hide: false,
							},
					  }
					: {} ),
				pagination:
					canShowPagination && paginationStyle !== 'scrollbar'
						? {
								...( paginationStyle === 'numbers'
									? {
											renderBullet: (
												index: number,
												className: string
											) =>
												numberedBullet(
													index,
													className
												),
									  }
									: {} ),
								el:
									paginationPositionType === 'outside'
										? paginationOutsideRef.current
										: paginationInsideRef.current,
								type: ( paginationStyle
									? 'bullets'
									: paginationType ) as PaginationOptions[ 'type' ],
								// A long carousel gets dynamic bullets even with the setting off.
								dynamicBullets:
									! paginationStyle &&
									paginationType === 'bullets' &&
									activeCarouselDirection !== 'vertical'
										? Boolean( dynamicBullets ) ||
										  ( isGridLayout
												? Math.ceil(
														( posts?.length || 0 ) /
															gridPageSize(
																gridPageShape
															)
												  )
												: posts?.length || 0 ) >
												MANY_SLIDES
										: false,
								// The progress bar of a vertical carousel stays horizontal.
								progressbarOpposite:
									activeCarouselDirection === 'vertical',
								clickable: true,
						  }
						: false,
			};
		};

		// Helper to initialize Swiper with thumbs in newsroom mode or standard swiper
		const initSwiperInstance = ( reduceMotion: boolean ) => {
			if ( isMobileOnlyDesktop ) {
				return null;
			}

			if (
				activeLayoutMode === 'newsroom' &&
				queueContainerRef.current
			) {
				const isDesktop = deviceType === 'Desktop';
				const thumbsSwiper = new window.Swiper!(
					queueContainerRef.current,
					{
						slidesPerView: desktopThumbsPerView(
							isDesktop,
							deviceType
						),
						direction: isDesktop ? 'vertical' : 'horizontal',
						watchSlidesProgress: true,
						spaceBetween: 12,
						slideToClickedSlide: true,
					}
				);
				thumbsSwiperRef.current = thumbsSwiper;

				const baseSettings = createSwiperSettings( reduceMotion );
				const newsroomSettings = {
					...baseSettings,
					slidesPerView: 1,
					breakpoints: Object.fromEntries(
						Object.entries( baseSettings.breakpoints || {} ).map(
							( [ width, bp ] ) => [
								width,
								{ ...bp, slidesPerView: 1 },
							]
						)
					),
					watchSlidesProgress: true,
					thumbs: {
						swiper: thumbsSwiper,
					},
				};

				const mainSwiper = new window.Swiper!(
					swiperContainerRef.current!,
					newsroomSettings
				);
				mainSwiper.on( 'slideChange', () => {
					const realIdx = mainSwiper.params?.loop
						? mainSwiper.realIndex
						: mainSwiper.activeIndex;
					setActiveQueueIndex( realIdx );
				} );
				if (
					canShowAutoplayProgress &&
					autoplayProgressFillRef.current
				) {
					mainSwiper.on(
						'autoplayTimeLeft',
						( s, time, progress ) => {
							if ( autoplayProgressFillRef.current ) {
								autoplayProgressFillRef.current.style.transform = `scaleX(${
									1 - progress
								})`;
							}
						}
					);
				}
				return mainSwiper;
			}

			// Every breakpoint carries the previewed device's columns here, so
			// all of them are fitted, except in the Mobile preview.
			// The thumbnail strip drives the carousel through Swiper Thumbs.
			const stripSwiper =
				hasThumbStrip && thumbStripRef.current
					? new window.Swiper!( thumbStripRef.current, {
							slidesPerView: 'auto',
							spaceBetween: 10,
							watchSlidesProgress: true,
							slideToClickedSlide: true,
					  } )
					: null;
			thumbsSwiperRef.current = stripSwiper;
			const standardSettings = createSwiperSettings( reduceMotion );
			const standardSwiper = createFittedSwiper(
				window.Swiper!,
				swiperContainerRef.current!,
				stripSwiper
					? { ...standardSettings, thumbs: { swiper: stripSwiper } }
					: standardSettings,
				deviceType === 'Mobile' ? Infinity : 0
			);
			// Swiper marks the active thumbnails, not React, so every post in
			// view can be marked.
			bindThumbStrip( standardSwiper, stripSwiper );
			if ( canShowAutoplayProgress && autoplayProgressFillRef.current ) {
				standardSwiper.on(
					'autoplayTimeLeft',
					( s, time, progress ) => {
						if ( autoplayProgressFillRef.current ) {
							autoplayProgressFillRef.current.style.transform = `scaleX(${
								1 - progress
							})`;
						}
					}
				);
			}
			return standardSwiper;
		};

		// Initialize new Swiper instance
		swiperInstanceRef.current = initSwiperInstance(
			prefersReducedMotion()
		);
		holdWhileEditing( swiperInstanceRef.current, isHeldRef.current );
		if ( activeLayoutMode === 'newsroom' ) {
			setActiveQueueIndex( 0 );
		}

		const unsubscribeReducedMotion = onReducedMotionChange(
			( reduceMotion ) => {
				if ( ! swiperContainerRef.current || ! window.Swiper ) {
					return;
				}
				const currentSwiper = swiperInstanceRef.current;
				let activeIndex = 0;
				if ( currentSwiper ) {
					activeIndex = currentSwiper.params?.loop
						? currentSwiper.realIndex
						: currentSwiper.activeIndex;
				}
				resetSwiper();
				const nextSwiper = initSwiperInstance( reduceMotion );
				swiperInstanceRef.current = nextSwiper;
				holdWhileEditing( nextSwiper, isHeldRef.current );
				if ( typeof activeIndex === 'number' && activeIndex > 0 ) {
					if ( nextSwiper!.params?.loop ) {
						nextSwiper!.slideToLoop( activeIndex, 0, false );
					} else {
						nextSwiper!.slideTo( activeIndex, 0, false );
					}
				}
			}
		);

		// Initialize Card Tilt & Entrance Animations in editor
		if ( swiperContainerRef.current ) {
			const wrapper = swiperContainerRef.current.closest< HTMLElement >(
				'.gslider-post-carousel-wrapper'
			);
			if ( wrapper ) {
				if ( enableCardTilt ) {
					/**
					 * Serialize responsive tilt configuration objects cleanly for data attributes.
					 *
					 * @param val      Tilt setting value or responsive map.
					 * @param fallback Fallback numeric value per breakpoint.
					 * @return Serialized tilt value or JSON string.
					 */
					const serializeTilt = (
						val: TiltValue,
						fallback: number
					) =>
						typeof val === 'object' || val === undefined
							? JSON.stringify( {
									Desktop: val?.Desktop ?? fallback,
									Tablet: val?.Tablet ?? fallback,
									Mobile: val?.Mobile ?? fallback,
							  } )
							: String( val );
					wrapper.dataset.tiltMax = serializeTilt(
						cardTiltMaxAngle,
						12
					);
					wrapper.dataset.tiltPerspective = serializeTilt(
						cardTiltPerspective,
						800
					);
					wrapper.dataset.tiltScale = serializeTilt(
						cardTiltHoverScale,
						1.02
					);
					wrapper.dataset.tiltSpeed = serializeTilt(
						cardTiltTransitionSpeed,
						400
					);
					initCardTilt( wrapper );
				}

				if ( hasEntranceAnimation ) {
					// Reset inline styles on cards before initializing to trigger replay
					const cards = wrapper.querySelectorAll< HTMLElement >(
						'.gslider-has-entrance-anim'
					);
					cards.forEach( ( card ) => {
						card.style.visibility = '';
						card.style.animationDelay = '';
						card.style.animationTimingFunction = '';
						card.style.removeProperty( '--animate-duration' );
					} );
					applyStaggerDelays( wrapper );
					initEntranceAnimations( wrapper );
				}
			}
		}

		const stopWatchingArrows = watchArrowOffset(
			swiperContainerRef.current?.closest(
				'.gslider-post-carousel-wrapper'
			),
			IMAGE_SELECTOR,
			setArrowOffset
		);

		// Cleanup on unmount or before re-initialization
		return () => {
			stopWatchingArrows();
			unsubscribeReducedMotion();
			if ( swiperInstanceRef.current ) {
				swiperInstanceRef.current.destroy( true, true );
				swiperInstanceRef.current = null;
			}
			if ( thumbsSwiperRef.current ) {
				thumbsSwiperRef.current.destroy( true, true );
				thumbsSwiperRef.current = null;
			}
			if ( swiperContainerRef.current ) {
				const duplicates = swiperContainerRef.current.querySelectorAll(
					'.swiper-slide-duplicate'
				);
				duplicates.forEach( ( slide ) => slide.remove() );
			}
			if ( queueContainerRef.current ) {
				const queueDups = queueContainerRef.current.querySelectorAll(
					'.swiper-slide-duplicate'
				);
				queueDups.forEach( ( slide ) => slide.remove() );
			}
		};
	}, [
		blockId,
		deviceType,
		activeLayoutMode,
		hasThumbStrip,
		newsroomMainWidth,
		newsroomQueuePosition,
		posts,
		activeCarouselEffect,
		activeCarouselDirection,
		isGridLayout,
		gridPageShape,
		carouselPerColumn,
		carouselPerColumnGap,
		attributes.slidesPerStep,
		attributes.carouselRows,
		adaptiveHeight,
		isEqualHeight,
		infiniteLoop,
		autoplay,
		autoplayDelay,
		pauseOnHover,
		stopOnLastSlide,
		reverseDirection,
		centeredSlides,
		freeMode,
		speed,
		allowTouchMove,
		mousewheelControl,
		keyboardNavigation,
		showNavigation,
		showPagination,
		paginationType,
		dynamicBullets,
		carouselMode,
		marqueeSpeed,
		marqueePauseOnHover,
		showAutoplayProgress,
		autoplayProgressPosition,
		autoplayProgressColor,
		autoplayProgressHeight,
		desktopGridColumns,
		desktopGridGap,
		paginationPositionType,
		navigationArrowPositionType,
		navigationArrowPosition,
		navigationArrowsIconSwitcher,
		navigationArrowsIconLeft,
		navigationArrowsIconRight,
		enableCardTilt,
		cardTiltMaxAngle,
		cardTiltPerspective,
		cardTiltHoverScale,
		cardTiltTransitionSpeed,
		cardEntranceAnimation,
		cardEntranceAnimationDuration,
		cardEntranceAnimationDelay,
		cardEntranceAnimationOffset,
		cardEntranceAnimationEasing,
		enableStaggerAnimation,
		cardStaggerDelay,
		enableSpotlight,
	] );

	// A vertical carousel fits its height to the cards or to the height set
	// in the settings, which reaches the canvas with the block style one
	// render after the attribute. Refit it whenever the style changes.
	useEffect( () => {
		const swiper = swiperInstanceRef.current;
		if (
			activeCarouselDirection === 'vertical' &&
			swiper &&
			! swiper.destroyed
		) {
			swiper.emit( 'beforeResize' );
			swiper.update();
		}
	}, [ blockStyle, activeCarouselDirection ] );

	// An attribute can move the image or the arrows without resizing anything
	// the watcher observes (content order, arrow position), so the offset is
	// also read again after every attribute change.
	useEffect( () => {
		const wrapper = swiperContainerRef.current?.closest< HTMLElement >(
			'.gslider-post-carousel-wrapper'
		);
		if ( wrapper ) {
			setArrowOffset( getArrowOffset( wrapper, IMAGE_SELECTOR ) );
		}
	}, [ attributes ] );

	return {
		swiperContainerRef,
		swiperInstanceRef,
		autoplayProgressFillRef,
		queueContainerRef,
		thumbStripRef,
		prevRef,
		nextRef,
		paginationInsideRef,
		paginationOutsideRef,
		activeQueueIndex,
		setActiveQueueIndex,
	};
};

export default useEditorSlider;
