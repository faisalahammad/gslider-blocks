/* global Swiper, refreshFsLightbox */
/* eslint-disable import/no-unresolved */
import keepArrowsAboveCaptions from '@Carousel/arrowsAboveCaptions';
import { keepLoopFilled } from '@Carousel/autoWidth';
import { creativeTransition } from '@Carousel/creativeTransitions';
import { initEmbedVideos, stopEmbedAutoplay } from '@Carousel/embedVideo';
import { fitLoop, keepSwipeInOrder } from '@Carousel/fitColumns';
import initFocusHold from '@Carousel/focusHold';
import { keepFocusedSlideInView } from '@Carousel/focusScroll';
import initHoverHold from '@Carousel/hoverHold';
import bindKenBurns from '@Carousel/kenBurns';
import bindTextEntrance from '@Carousel/textEntrance';
import hasKeyboardControls from '@Carousel/keyboardControls';
import { rowsInView } from '@Carousel/gridColumns';
import { applyA11yLabels, readLabels } from '@Carousel/labels';
import { LEGACY_FLAG_ATTRIBUTE } from '@Carousel/lightbox';
import bindAutoplayProgress from '@Carousel/autoplayProgress';
import {
	CONTAINER_CLASSES,
	markPaginationDirection,
} from '@Carousel/olderSwiper';
import initPlayPause from '@Carousel/playPause';
import { createPlayPause, namePlayPause } from '@Carousel/playPauseNames';
import { keepRowsHeight } from '@Carousel/rowsHeight';
import { bindSlideHash, revealHashedSlide } from '@Carousel/slideHash';
import initSlideVisibility from '@Carousel/slideVisibility';
import type { Device, SwiperElement } from '@Carousel/types';
import { initVideoCaptions } from '@Carousel/videoCaptions';
import { initVideoPlayback, pauseVideosIn } from '@Carousel/videoPlayback';
import initVisibilityHold from '@Carousel/visibilityHold';
import {
	applyReducedMotionSwiperSettings,
	onReducedMotionChange,
	prefersReducedMotion,
	registerReducedMotionSwiper,
	type SwiperConstructor,
} from '@Utils/animation-utils';
import type {
	PaginationOptions,
	Swiper as SwiperInstance,
	SwiperOptions,
} from 'swiper/types';
import initAllSlides from './allSlides';
import {
	guardAutoplay,
	initVideoHolds,
	keepAutoplayAfterDrag,
	pauseVideosOnPlay,
	syncVideoHold,
	syncVideos,
} from './autoplayHolds';
import nameBullets from './bulletNames';
import { bindCornerPress, keepNextInCorner } from './cornerTransition';
import goToDotAfterDrag from './dotsAfterDrag';
import {
	announceFocus,
	endLostFocus,
	letTabThrough,
	watchFocus,
} from './keyboard';
import { withFilledLoop } from './fillLoop';
import { bindImageLightbox } from './lightbox';
import { hasLoopingVideo, initLoopingVideos } from './loopingVideos';
import keepLoopOrder from './loopOrder';
import { followNames, namesPagination, timeNames } from './namesPagination';
import { fitNaturalWidth, keepNaturalWidthFitted } from './naturalWidth';
import randomizeOrder from './randomOrder';
import rewindByKeyboard from './rewindKeys';
import {
	checkMarquee,
	isMarqueeSlider,
	keepMarqueeEven,
	motionOf,
	stopMarqueeForReducedMotion,
	withRunningMarquee,
} from './runMarquee';
import { bindLineup, withRunningLineup } from './runLineup';
import { bindMosaic, withRunningMosaic } from './runMosaic';
import { bindRing, withRunningRing } from './runRing';
import { bindTaper, withRunningTaper } from './runTaper';
import { bindUnfold, isUnfoldSlider, withRunningUnfold } from './runUnfold';
import { prepareCurtain, withRunningCurtain } from './curtain';
import fitNotch from './notch';
import { bindRise, prepareRise, withRunningRise } from './rise';
import { bindSlices, withRunningSlices } from './runSlices';
import { withSlideEffect } from './slideEffect';
import { entranceOptions, savedEntrance } from './textEntrance';
import getThumbnails from './thumbnails';
import {
	allowPageScroll,
	followDirection,
	withDirections,
} from './directionByDevice';

// Without arrows and bullets the links in the slides are the only way for the
// keyboard to get to the other images. Doors have buttons of their own.
const reachAll = ( swiper: SwiperInstance ) =>
	! isUnfoldSlider( swiper.el ) && ! hasKeyboardControls( swiper );

// Without the blank slides Swiper may add, and the slides of a slider inside.
const countSlides = ( swiperEl: SwiperElement ) =>
	[
		...( swiperEl.querySelector( '.swiper-wrapper' )?.children ?? [] ),
	].filter( ( child ) =>
		child.matches( '.swiper-slide:not(.swiper-slide-blank)' )
	).length;

document.addEventListener( 'DOMContentLoaded', () => {
	/**
	 * Get the current device, using the same breakpoints as the Swiper settings in save.tsx.
	 *
	 * @return Desktop, Tablet or Mobile.
	 */
	const getCurrentDevice = (): Device => {
		if ( window.innerWidth >= 1025 ) {
			return 'Desktop';
		}
		return window.innerWidth >= 768 ? 'Tablet' : 'Mobile';
	};

	/**
	 * Block lightbox clicks on devices where the lightbox is off,
	 * and open the custom image link there when one is saved (left or middle click).
	 *
	 * @param sliderContainer - Slider wrapper element.
	 */
	const initializeLightboxDevices = ( sliderContainer: HTMLElement ) => {
		if (
			! sliderContainer.dataset.slideLightbox ||
			sliderContainer.dataset.lightboxInitialized === 'true'
		) {
			return;
		}
		sliderContainer.dataset.lightboxInitialized = 'true';

		const devices = sliderContainer.dataset.slideLightbox.split( ' ' );

		const openImageLink = ( event: MouseEvent ) => {
			// auxclick also fires for the right button, only handle middle click
			if ( event.type === 'auxclick' && event.button !== 1 ) {
				return;
			}

			const link = ( event.target as Element ).closest< HTMLElement >(
				'[data-fslightbox]'
			);
			if ( ! link || devices.includes( getCurrentDevice() ) ) {
				return;
			}

			const swiper =
				sliderContainer.querySelector< SwiperElement >( '.swiper' )
					?.swiper;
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

		// The previous lightbox does not tell when it opens. The new one pauses
		// the videos itself. A click stopped above does not get here.
		if ( sliderContainer.hasAttribute( LEGACY_FLAG_ATTRIBUTE ) ) {
			sliderContainer.addEventListener( 'click', ( event ) => {
				if (
					( event.target as Element ).closest( '[data-fslightbox]' )
				) {
					pauseVideosIn( sliderContainer );
				}
			} );
		}
	};

	// Click-to-load video facades: the player loads only after a play click
	initEmbedVideos( '.gslider-image-slider-wrapper' );
	initVideoHolds( '.gslider-image-slider-wrapper' );
	initVideoPlayback( '.gslider-image-slider-wrapper' );
	initVideoCaptions( '.gslider-image-slider-wrapper' );

	/**
	 * Start the slider of a wrapper. It is created again from its saved
	 * settings when a visitor turns reduced motion off, so everything the
	 * settings need is added here. A function, because it is called with `new`.
	 *
	 * @param swiperEl The `.swiper` element.
	 * @param saved    Parsed Swiper settings of the wrapper.
	 * @return Swiper instance.
	 */
	const ImageSwiper = function (
		swiperEl: SwiperElement,
		saved: SwiperOptions & { pagination?: PaginationOptions }
	) {
		const sliderContainer = swiperEl.closest< HTMLElement >(
			'.gslider-image-slider-wrapper'
		)!;
		let settings: typeof saved = withDirections(
			withSlideEffect( saved ),
			sliderContainer
		);

		if ( settings.effect === 'creative' ) {
			settings.creativeEffect = creativeTransition(
				sliderContainer.dataset.transitionStyle
			);
		}

		if ( settings.navigation && typeof settings.navigation === 'object' ) {
			const nextEl = sliderContainer.querySelector< HTMLElement >(
				'.swiper-button-next'
			);
			const prevEl = sliderContainer.querySelector< HTMLElement >(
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
			settings.pagination.el = settings.pagination.el.replace(
				/^\. (?=\.)/,
				''
			);
			const paginationEl = sliderContainer.querySelector< HTMLElement >(
				settings.pagination.el as string
			);
			if ( paginationEl ) {
				settings.pagination.el = paginationEl;
			}
		}
		const hasNames = sliderContainer.classList.contains( 'has-names' );
		if ( hasNames ) {
			settings.pagination = {
				...( settings.pagination as object ),
				...namesPagination,
			};
		}

		// Slides without videos keep the plain init, only pause players that exist
		if ( sliderContainer.querySelector( '.gslider-embed-video' ) ) {
			// An older Swiper does not pass itself, and there is none yet when it
			// calls this from its constructor.
			const sync = () => {
				if ( swiperEl.swiper ) {
					syncVideos( swiperEl.swiper );
				}
			};
			settings.on = { ...settings.on, slideChange: sync, resize: sync };
		}

		// An older Swiper, which another script can put on the page, makes copies
		// of its own for a loop.
		if ( 'recalcSlides' in Swiper.prototype ) {
			settings = withFilledLoop( settings, swiperEl );
		}
		// Rewind where a loop has too few slides. fitLoop() reads the effect.
		settings.breakpoints = fitLoop(
			settings.breakpoints,
			settings,
			countSlides( swiperEl )
		);
		fitNaturalWidth( swiperEl, settings );
		if (
			Object.values( settings.breakpoints ?? {} ).some(
				( { loop, slidesPerView } ) => loop && slidesPerView === 'auto'
			)
		) {
			settings.on = { ...settings.on, beforeLoopFix: keepLoopFilled };
		}

		// A running marquee sets a free mode of its own.
		const isFreeDrag = !! settings.freeMode;
		const chosenEffect = settings.effect as string | undefined;
		// It goes on looping where fitLoop() rewinds: checkMarquee() counted.
		settings = withRunningMarquee( settings, sliderContainer );
		settings = withRunningUnfold( settings, sliderContainer );
		settings = withRunningRing( settings );
		settings = withRunningLineup( settings );
		settings = withRunningMosaic( settings );
		settings = withRunningTaper( settings );
		settings = withRunningSlices( settings );
		settings = withRunningCurtain( settings );
		if ( settings.parallax ) {
			prepareCurtain( swiperEl );
		}
		const running = withRunningRise( settings );
		if ( running !== settings ) {
			prepareRise( swiperEl, true );
			settings = running;
		}

		// Swiper moves to a slide that gets the focus, unless it knows that the
		// slide is in view next to the active one.
		settings.watchSlidesProgress = true;

		if ( isFreeDrag && typeof settings.freeMode === 'object' ) {
			// A bounce shows a gap in a loop, and its end would undo a press on a
			// dot or an arrow.
			settings.freeMode.momentumBounce = false;
			if ( prefersReducedMotion() ) {
				// The row stops where the finger lifts.
				settings.freeMode.momentum = false;
			}
		}

		applyA11yLabels( settings, readLabels( sliderContainer ) );
		applyReducedMotionSwiperSettings( settings );

		// A video may have ended its stop while reduced motion was on.
		syncVideoHold( swiperEl );
		// There is no Swiper at this moment, so this is true only when something
		// holds the slider, such as the open lightbox.
		const isHeld = motionOf( swiperEl ).hasMotion();
		// A slider that is created again keeps its strip of thumbnails.
		const thumbnails = getThumbnails( sliderContainer, Swiper );
		if ( thumbnails ) {
			settings.thumbs = { swiper: thumbnails.swiper };
		}
		allowPageScroll( swiperEl, settings.direction );
		const swiper = new Swiper( swiperEl, {
			...CONTAINER_CLASSES,
			...settings,
		} );
		markPaginationDirection( swiper );
		// A centred slider, and Cards is one, has no position without a width, as
		// in a closed tab. With the width Swiper would first place its slides by
		// that and lose them.
		if ( Number.isNaN( swiper.translate ) ) {
			swiper.translate = 0;
		}
		// Autoplay moves nothing while every slide is in view, as with one image,
		// so its button would do nothing. initLoopingVideos() decides for videos.
		if (
			! hasLoopingVideo( sliderContainer ) &&
			! sliderContainer.classList.contains( 'has-ken-burns' )
		) {
			const markMotionless = () =>
				sliderContainer.classList.toggle(
					'is-motionless',
					!! swiper.isLocked
				);
			markMotionless();
			swiper.on( 'lock unlock', markMotionless );
		}
		fitNotch( swiperEl );
		bindUnfold( swiper );
		bindRing( swiper );
		bindLineup( swiper );
		bindMosaic( swiper );
		bindTaper( swiper );
		bindSlices( swiper );
		bindRise( swiper );
		followDirection( swiper );
		thumbnails?.attach( swiper );
		keepMarqueeEven( swiper, sliderContainer );
		if (
			Object.values( settings.breakpoints ?? {} ).some(
				( params ) => rowsInView( { params } ) > 1
			)
		) {
			keepRowsHeight( swiperEl, swiper );
		}
		keepSwipeInOrder( swiper );
		keepNaturalWidthFitted( swiper );
		keepLoopOrder( swiper );
		keepNextInCorner( swiper );
		rewindByKeyboard( swiper, sliderContainer );
		if ( hasNames ) {
			followNames( swiper );
		} else {
			nameBullets( swiper );
		}
		if ( sliderContainer.classList.contains( 'has-ken-burns' ) ) {
			bindKenBurns( swiper );
		}
		const entrance = savedEntrance( sliderContainer );
		if ( entrance ) {
			bindTextEntrance(
				swiper,
				entranceOptions( entrance, chosenEffect )
			);
		}
		const progressFill = swiperEl.querySelector< HTMLElement >(
			'.gslider-autoplay-progress-fill'
		);
		if ( progressFill ) {
			bindAutoplayProgress( swiper, progressFill );
			if ( hasNames ) {
				timeNames( swiper );
			}
		}

		if ( swiperEl.querySelector( '[data-hash]' ) ) {
			bindSlideHash( swiper );
		}

		if ( isHeld ) {
			swiper.autoplay?.stop();
		} else if (
			swiperEl.querySelector(
				'.gslider-embed-video iframe, .gslider-embed-video video'
			)
		) {
			// Not away from a video that plays.
			stopEmbedAutoplay( swiperEl );
			syncVideoHold( swiperEl );
		}
		guardAutoplay( swiper );
		if ( isFreeDrag ) {
			keepAutoplayAfterDrag( swiper );
			goToDotAfterDrag( swiper );
		}
		swiper.on( 'transitionEnd', () => endLostFocus( sliderContainer ) );
		return swiper;
	} as unknown as SwiperConstructor;

	const initializeSliders = () => {
		// Select all slider containers
		const sliders = document.querySelectorAll< HTMLElement >(
			'.gslider-image-slider-wrapper'
		);

		sliders.forEach( ( sliderContainer ) => {
			try {
				const swiperEl =
					sliderContainer.querySelector< SwiperElement >( '.swiper' );
				if (
					swiperEl &&
					! swiperEl.classList.contains( 'swiper-initialized' )
				) {
					// Get the Swiper settings from the data attribute
					const swiperSettings =
						sliderContainer.dataset.swiperSettings;

					if ( swiperSettings ) {
						const settings = JSON.parse( swiperSettings );
						// Once, so not in ImageSwiper.
						randomizeOrder( sliderContainer, settings );

						// Saved on every caption, but a caption never changes.
						// Swiper moves the slides of a loop, which would
						// announce them, and has a live region of its own.
						sliderContainer
							.querySelectorAll( '.gslider-image-slider-caption' )
							.forEach( ( caption ) =>
								caption.removeAttribute( 'aria-live' )
							);

						// Before anything asks whether it is a marquee.
						checkMarquee(
							sliderContainer,
							settings,
							countSlides( swiperEl )
						);
						registerReducedMotionSwiper(
							sliderContainer,
							ImageSwiper
						);
						stopMarqueeForReducedMotion(
							sliderContainer,
							swiperEl,
							ImageSwiper
						);
						const swiper = new ImageSwiper( swiperEl, settings );
						bindCornerPress( sliderContainer );
						revealHashedSlide( swiper, sliderContainer );
						if (
							sliderContainer.matches(
								'.is-caption-below, .is-caption-split'
							)
						) {
							keepArrowsAboveCaptions(
								sliderContainer,
								'.gslider-image-item'
							);
						}
						// After registerReducedMotionSwiper(): they look for
						// the new Swiper when the setting changes.
						initFocusHold( sliderContainer, swiperEl, {
							reachAll,
						} );
						// After the tab order, so no hidden slide has a link in it.
						initSlideVisibility( swiper, sliderContainer, {
							reachAll,
						} );
						initVisibilityHold( sliderContainer, swiperEl, {
							isMarquee: isMarqueeSlider( sliderContainer ),
						} );
						initHoverHold( sliderContainer );
						watchFocus( sliderContainer );
						letTabThrough( sliderContainer, swiperEl, reachAll );
						initAllSlides( swiperEl, reachAll );
						keepFocusedSlideInView( swiperEl );

						let playPause = swiperEl.querySelector< HTMLElement >(
							'.gslider-play-pause'
						);
						if (
							! playPause &&
							sliderContainer.dataset.playPause === 'auto'
						) {
							// Saved without the choice (RuntimePlayPause.php).
							playPause = createPlayPause();
							swiperEl.prepend( playPause );
						}
						if ( playPause ) {
							namePlayPause(
								playPause,
								readLabels( sliderContainer )
							);
							pauseVideosOnPlay( sliderContainer, swiperEl );
							initPlayPause( sliderContainer, {
								// A looping video goes on when autoplay ends,
								// so the button still has to pause it.
								showsEnd: ! hasLoopingVideo( sliderContainer ),
							} );
						}
						// After registerReducedMotionSwiper() too.
						initLoopingVideos(
							sliderContainer,
							swiperEl,
							getCurrentDevice
						);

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

	// Swiper looks for the breakpoint only when the width of the slider changes.
	// A slider can be as wide on a tablet as on a desktop.
	let device = getCurrentDevice();
	let breakpointTimer: number;
	window.addEventListener( 'resize', () => {
		if ( device === getCurrentDevice() ) {
			return;
		}
		device = getCurrentDevice();
		window.clearTimeout( breakpointTimer );
		// Swiper goes first, in the next frame.
		breakpointTimer = window.setTimeout( () => {
			document
				.querySelectorAll< SwiperElement >(
					'.gslider-image-slider-wrapper .swiper'
				)
				.forEach( ( { swiper, offsetWidth } ) => {
					if (
						swiper &&
						offsetWidth &&
						swiper.currentBreakpoint !==
							swiper.getBreakpoint( swiper.params.breakpoints )
					) {
						swiper.emit( 'resize' );
					}
				} );
		}, 100 );
	} );

	// After registerReducedMotionSwiper() did its part for a change.
	onReducedMotionChange( ( reduceMotion ) => {
		document
			.querySelectorAll< SwiperElement >(
				'.gslider-image-slider-wrapper .swiper:not(.gslider-post-thumbs)'
			)
			.forEach( ( { swiper } ) => {
				if ( ! swiper || swiper.destroyed ) {
					return;
				}
				if ( reduceMotion ) {
					// As on a page that loads with reduced motion. A closed
					// lightbox and a video that left the view start the
					// autoplay again unless this is false.
					( swiper.params as SwiperOptions ).autoplay = false;
					if ( typeof swiper.params.freeMode === 'object' ) {
						swiper.params.freeMode.momentum = false;
					}
					return;
				}
				if ( swiper.el.dataset.embedAutoplayStopped ) {
					// The video that stopped it may be out of view.
					syncVideos( swiper );
				}
				const sliderContainer = swiper.el.closest< HTMLElement >(
					'.gslider-image-slider-wrapper'
				)!;
				endLostFocus( sliderContainer );
				announceFocus( sliderContainer );
			} );
	} );

	// Re-initialize sliders when new blocks are added (useful for dynamic content)
	if ( window.wp && window.wp.hooks ) {
		window.wp.hooks.addAction( 'blocks.blockRendered', 'gslider', () => {
			initializeSliders();
		} );
	}
} );
