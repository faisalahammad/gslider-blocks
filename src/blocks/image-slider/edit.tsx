/* global refreshFsLightbox */
/* eslint-disable @typescript-eslint/no-unused-vars, react-hooks/exhaustive-deps, no-shadow, object-shorthand, jsdoc/require-param, import/no-unresolved */
import { __, sprintf } from '@wordpress/i18n';
import {
	useBlockProps,
	BlockControls,
	MediaPlaceholder,
	MediaUpload,
	MediaUploadCheck,
	store as blockEditorStore,
} from '@wordpress/block-editor';
import type { Media } from '@wordpress/block-editor';
import type { CSSProperties, MouseEvent } from 'react';
import {
	ToolbarGroup,
	ToolbarButton,
	Popover,
	Button,
	Notice,
	TextControl,
} from '@wordpress/components';
import { useDispatch } from '@wordpress/data';
import { useState, useEffect, useRef } from '@wordpress/element';
import renderSVG from '@Components/icon-picker/components/icon-picker/controls/renderIcon';
import keepArrowsAboveCaptions from '@Carousel/arrowsAboveCaptions';
import { initAutoplayVideos } from '@Carousel/autoplayVideo';
import {
	autoWidthOf,
	keepLoopFilled,
	makeRoomForSlide,
	perViewFor,
} from '@Carousel/autoWidth';
import bindKenBurns from '@Carousel/kenBurns';
import { resolveAlt } from '@Carousel/imageAlt';
import bindAutoplayProgress from '@Carousel/autoplayProgress';
import PlayPauseButton from '@Carousel/PlayPauseButton';
import { cleanSlideHash } from '@Carousel/slideHash';
import ThumbnailStrip from '@Carousel/ThumbnailStrip';
import { createThumbsNav } from '@Carousel/thumbsNav';
import SwitchToBlockSettings from '@Utils/switchToBlockSettings';
import { creativeTransition } from '@Carousel/creativeTransitions';
import { fitLoop, fitRowsHeight, keepSwipeInOrder } from '@Carousel/fitColumns';
import { keepFocusedSlideInView } from '@Carousel/focusScroll';
import { columnOf } from '@Carousel/gridColumns';
import { COPY_CLASS } from '@Carousel/marqueeFill';
import { keepMarqueePace } from '@Carousel/marqueePace';
import { applyMarquee, marqueeSpeedOf } from '@Carousel/marquee';
import { gridFor } from '@Carousel/rows';
import { keepRowsHeight } from '@Carousel/rowsHeight';
import { slidesPerGroup, stepsOf } from '@Carousel/slidesPerStep';
import { prefersReducedMotion } from '@Utils/animation-utils';
import Inspector from './inspector';
import SlideButtonPopover from './components/SlideButtonPopover';
import SlideOverlayPopover from './components/SlideOverlayPopover';
import SlideTextPopover from './components/SlideTextPopover';
import SlideVideoPopover from './components/SlideVideoPopover';
import applySlideButton from './components/applySlideButton';
import applySlideOverlay from './components/applySlideOverlay';
import type { SlideButtonValues } from './components/applySlideButton';
import { withPoster, withVideo } from './components/slideVideo';
import type { Poster, SlideVideo } from './components/slideVideo';
import mergeGallerySelection from './components/mergeGallerySelection';

// Swiper is loaded globally via FrontendAssets.php (swiper-bundle.min.js)
// We use vanilla JS Swiper in useEffect instead of swiper/react
import {
	ToolbarMoveLeftIcon,
	ToolbarMoveRightIcon,
	ToolbarDeleteIcon,
	ToolbarDuplicateIcon,
	ToolbarLinkIcon,
	ToolbarVideoIcon,
	ToolbarButtonIcon,
	ToolbarCaptionIcon,
	ToolbarOverlayIcon,
	ToolbarHideIcon,
	ToolbarShowIcon,
} from '@Utils/svgIcons';
import useBlockIdGenerator from '@Utils/useBlockIdGenerator';
import nameBullets from './bulletNames';
import captionClasses from './captionClasses';
import { isSplit, splitPreviewClasses, splitProperties } from './captionSplit';
import { FREE_DRAG, usesFreeDrag } from './freeDrag';
import keepMarqueeMoving from './keepMarqueeMoving';
import {
	fillsMarquee,
	isMarquee,
	marqueeCopies,
	widthOf,
	withMarquee,
} from './marquee';
import {
	hasImageOverlay,
	imageOverlayProperties,
	slideOverlayClass,
} from './imageOverlay';
import { hasPlayPause } from './playPause';
import showsProgressLine from './progressLine';
import { slideRows, withRows } from './rows';
import showOriginal, { slideAt } from './showOriginal';
import { effectToSave, withSlideEffect } from './slideEffect';
import slideButton from './slideButton';
import slideKey from './slideKey';
import previewSize from './previewSize';
import { hasSlowZoom, slowZoomRest } from './slowZoom';
import { parallaxLayers, previewsParallax } from './parallax';
import generateImageSliderStyle from './styling';
import { progressHeightOf } from './styling/buildProgressLineStyles';
import { shapeDividers } from '@Carousel/shapeDividerMarkup';
import { renderShapeDivider } from '@Constants/shapeDividers';
import { arrowRoom, thumbnailProperties } from './styling/buildThumbnailStyles';
import { sideThumbs } from './thumbnailSide';
import { thumbnailGapOf } from './thumbnailStrip';
import { isVertical, withVertical } from './vertical';
import { isBackgroundVideo, isFileVideo } from './videoFile';
import visibleSlides from './visibleSlides';
import usePausedPreview from './usePausedPreview';
import type { Swiper, SwiperOptions } from 'swiper/types';
import type {
	ImageSliderAttributes,
	SetAttributes,
	SliderImage,
} from './types';

interface EditProps {
	attributes: ImageSliderAttributes;
	setAttributes: SetAttributes;
	clientId: string;
	isSelected: boolean;
}

const mapMedia = ( m: Media ) => ( {
	id: m.id,
	url: m?.sizes?.full?.url || m.url,
	alt: m.alt || m.title || '',
	caption: m.caption || '',
	link: '',
	tooltipText: '',
	videoSource: 'html5',
	videoExternalUrl: '',
	videoExternalId: '',
} );

/**
 * Return the toolbar label of the link and tooltip button for one image.
 *
 * The three labels say which of the two the press will edit, so the
 * combination has one of its own rather than a nested conditional in the
 * toolbar's JSX.
 * @param hasLink    Whether the image carries a link.
 * @param hasTooltip Whether the image carries a tooltip.
 * @return The translated label to show.
 */
const linkTooltipLabel = ( hasLink: boolean, hasTooltip: boolean ) => {
	if ( hasLink && hasTooltip ) {
		return __( 'Edit Link & Tooltip', 'gslider-blocks' );
	}
	if ( hasLink ) {
		return __( 'Edit Link', 'gslider-blocks' );
	}
	return __( 'Edit Tooltip', 'gslider-blocks' );
};

/** A slide plays an external video only when a provider ID was parsed and saved */
const isExternalVideo = ( item: SliderImage ) =>
	( item.videoSource === 'youtube' || item.videoSource === 'vimeo' ) &&
	!! item.videoExternalId;

export default function Edit( {
	attributes,
	setAttributes,
	clientId,
	isSelected,
}: EditProps ) {
	// What a marquee or a slider with rows leaves out is not in the preview either.
	const preview = withRows( withMarquee( attributes ) );
	const {
		blockId,
		deviceType,
		blockStyle,
		carouselAutoWidth,
		carouselPerColumn,
		carouselPerColumnGap,
		slidesPerStep,
		speed,
		autoplay,
		autoplayDelay,
		infiniteLoop,
		rewind,
		centeredSlides,
		pauseOnHover,
		stopOnLastSlide,
		reverseDirection,
		carouselEffect,
		cardsSlideShadows,
		creativeTransitionStyle,
		kenBurnsEffect,
		mousewheelControl,
		keyboardNavigation,
		enableHashNavigation,
		paginationType,
		dynamicBullets,

		images,
		showCaption,
		imageCaptionPosition,
		paginationPositionType,
		showNavigation,
		showPagination,

		globalID,
		globalClass,
		navigationArrowPositionType,
		navigationArrowPosition,

		navigationArrowsIconSwitcher,
		navigationArrowsIconLeftAlign,
		navigationArrowsIconLeft,
		navigationArrowsIconLeftImageUrl,
		navigationArrowsIconLeftImageAlt,

		navigationArrowsIconRightAlign,
		navigationArrowsIconRight,
		navigationArrowsIconRightImageUrl,
		navigationArrowsIconRightImageAlt,

		enableimageLinks,
		enableSlideButtons,
		showTooltip,
		imageLinkHoverEffect,
		imageLinkHoverOpacity,
		imageLinkHoverScale,
		imageLinkHoverLift,
		imageLinkHoverLiftUnits,
		enableLazyLoad,
		enableLightbox,
		enableBackgroundVideo,
		enableParallax,
		parallaxImageRatio,
		parallaxCaptionSpeed,

		showThumbnails,
		thumbnailGap,
		thumbnailsPerView,
		marqueeSpeed,
	} = preview;

	/** Handle block ID generation (handles duplication and initial ID) */
	useBlockIdGenerator( {
		clientId,
		blockId,
		blockPrefix: 'gslider-image-slider',
		isSelected,
		attributes,
		setAttributes,
	} );

	/** Start Generate Block Style */
	const { __unstableMarkNextChangeAsNotPersistent } =
		useDispatch( blockEditorStore );
	useEffect( () => {
		if ( blockId ) {
			const css = generateImageSliderStyle( attributes );
			// Derived from the other attributes: written as a regular change it adds an
			// undo level that Undo reverts and this effect writes straight back
			if ( css !== attributes.blockStyle ) {
				__unstableMarkNextChangeAsNotPersistent();
				setAttributes( { blockStyle: css } );
			}
		}
	}, [ attributes, blockId ] );
	/** End Generate Block Style */

	const trimmedGlobalClass = globalClass?.trim();

	const swiperInstanceRef = useRef< Swiper | null >( null );
	const playsLoops = enableBackgroundVideo?.[ deviceType ] !== false;
	// As on the page: none where neither a slide nor a video moves. In the
	// preview of a marquee, autoplay is on.
	const showsButton = hasPlayPause( preview ) && ( autoplay || playsLoops );
	const loopingVideosRef = useRef< ReturnType<
		typeof initAutoplayVideos
	> | null >( null );
	const hasProgressLine = showsProgressLine( preview );

	const shownImages = visibleSlides( images );
	const isReducedMotion = prefersReducedMotion();
	// As view.ts decides it, with the columns save.tsx prints.
	const vertical = isVertical( attributes );
	const autoWidth = vertical ? null : autoWidthOf( carouselAutoWidth );
	const isNaturalWidth = !! autoWidth?.[ deviceType ];
	const columnsPerDevice = [
		perViewFor( autoWidth, 'Mobile', carouselPerColumn?.Mobile || 1 ),
		perViewFor( autoWidth, 'Tablet', carouselPerColumn?.Tablet || 2 ),
		perViewFor( autoWidth, 'Desktop', carouselPerColumn?.Desktop || 2 ),
	];
	const runsMarquee =
		isMarquee( attributes ) &&
		! isReducedMotion &&
		fillsMarquee( columnsPerDevice, shownImages.length );
	// The copies a row of natural width needs, once it is measured.
	const [ measuredCopies, setMeasuredCopies ] = useState( 0 );
	// The page repeats the slides of a marquee with too few of them.
	const copies = runsMarquee
		? Array.from(
				{
					length: Math.max(
						marqueeCopies( columnsPerDevice, shownImages.length ),
						isNaturalWidth ? measuredCopies : 0
					),
				},
				() => shownImages
		  ).flat()
		: [];
	// A marquee stands still while its slides and settings are worked on, and
	// always for an author who asks for reduced motion.
	const isHeld = isMarquee( attributes ) && ( isSelected || isReducedMotion );
	const {
		isPaused,
		toggle: togglePreview,
		press: pressPreview,
		reset: resetPreview,
	} = usePausedPreview( swiperInstanceRef, showsButton, isHeld );

	const parallax = previewsParallax(
		withVertical( withMarquee( attributes ) )
	);
	const layers = parallaxLayers( attributes, parallax );
	// As save.tsx counts them.
	const hasThumbnailStrip =
		showThumbnails?.[ deviceType ] === true && shownImages.length > 1;
	const thumbnailSide = hasThumbnailStrip
		? sideThumbs( preview )[ deviceType ]
		: '';

	const isFreeDrag = usesFreeDrag( withVertical( preview ) );
	const rows = slideRows( attributes );
	const rowCount = rows?.[ deviceType ] ?? 1;

	/** Rows fill column by column, so the next place can be below or above. */
	let moveLabels: { earlier: string; later: string } = {
		earlier: __( 'Move Left', 'gslider-blocks' ),
		later: __( 'Move Right', 'gslider-blocks' ),
	};
	if ( vertical ) {
		moveLabels = {
			earlier: __( 'Move Up', 'gslider-blocks' ),
			later: __( 'Move Down', 'gslider-blocks' ),
		};
	} else if ( rowCount > 1 ) {
		moveLabels = {
			earlier: __( 'Move Earlier', 'gslider-blocks' ),
			later: __( 'Move Later', 'gslider-blocks' ),
		};
	}

	const zoomProperties: Record< string, string > =
		preview.kenBurnsEffect === 'out'
			? {
					'--gslider-slow-zoom-rest': slowZoomRest(
						preview,
						deviceType
					),
			  }
			: {};

	/** Block props for container */
	const blockProps = useBlockProps( {
		className: `gslider-image-slider-wrapper ${ blockId } ${ navigationArrowPositionType } ${ navigationArrowPosition } ${
			showPagination?.Desktop ||
			showPagination?.Tablet ||
			showPagination?.Mobile
				? 'has-pagination'
				: ''
		}${ trimmedGlobalClass ? ` ${ trimmedGlobalClass }` : '' }${
			isSplit( attributes )
				? splitPreviewClasses( withVertical( preview ), deviceType )
				: captionClasses( attributes )
		}${ hasThumbnailStrip ? ' has-thumb-strip' : '' }${
			thumbnailSide && ` is-thumbs-${ thumbnailSide }`
		}${ hasSlowZoom( preview ) ? ' has-ken-burns' : '' }${
			isNaturalWidth ? ' is-auto-width' : ''
		}${ vertical ? ' is-direction-vertical' : '' }${
			isPaused ? ' is-paused' : ''
		}${ runsMarquee ? ' is-mode-marquee' : '' }${
			hasImageOverlay( attributes ) ? ' has-image-overlay' : ''
		}${ rows ? ' has-rows' : '' }`,
		// The canvas can be narrower than the previewed device, where the media
		// queries would hide the strip or take the sizes, the overlay or the zoom
		// of another device.
		style: {
			...( hasThumbnailStrip &&
				thumbnailProperties(
					attributes,
					deviceType,
					!! thumbnailSide
				) ),
			...( thumbnailSide && arrowRoom( attributes, deviceType ) ),
			...( vertical && previewSize( attributes, deviceType ) ),
			...imageOverlayProperties( attributes, deviceType ),
			...splitProperties( attributes, deviceType ),
			...zoomProperties,
		},
	} );

	const onSelectFromPlaceholder = ( selection: Media | Media[] ) => {
		const list = Array.isArray( selection ) ? selection : [ selection ];
		const next = list
			.filter(
				( m ) =>
					m &&
					( m.type === 'image' ||
						( m.mime && m.mime.startsWith( 'image/' ) ) )
			)
			.map( mapMedia );
		setAttributes( { images: next } );
	};

	const onSelectGallery = ( selection: Media | Media[] ) => {
		const list = Array.isArray( selection ) ? selection : [ selection ];
		const next = list
			.filter(
				( m ) =>
					m &&
					( m.type === 'image' ||
						( m.mime && m.mime.startsWith( 'image/' ) ) )
			)
			.map( mapMedia );
		setAttributes( { images: mergeGallerySelection( next, images ) } );
	};

	/** Local state management for slider items and active slide index */
	const [ selectedSlideIndex, setSelectedSlideIndex ] = useState( 0 );

	/** Refs for vanilla JS Swiper */
	const swiperContainerRef = useRef< HTMLDivElement >( null );
	const stripRef = useRef< HTMLElement >( null );
	const stripSwiperRef = useRef< Swiper | null >( null );

	/**
	 * The slide whose link is open. As for the texts and the video, by its
	 * place: a slide can have no ID.
	 */
	const [ editingLink, setEditingLink ] = useState< number | null >( null );
	const [ tempLinkUrl, setTempLinkUrl ] = useState( '' );
	const [ tempTooltipText, setTempTooltipText ] = useState( '' );

	/** The slide whose caption and alt text are open */
	const [ editingText, setEditingText ] = useState< {
		index: number;
		button: HTMLElement;
	} | null >( null );
	/** The changed slide, to go back to once the slider has started again */
	const changedSlideRef = useRef< {
		index: number;
		button: HTMLElement;
	} | null >( null );

	/** The slide whose button is open */
	const [ editingButton, setEditingButton ] = useState< {
		index: number;
		button: HTMLElement;
	} | null >( null );

	/** The slide whose overlay color is open */
	const [ editingOverlay, setEditingOverlay ] = useState< {
		index: number;
		button: HTMLElement;
	} | null >( null );

	/** The slide whose video is open */
	const [ editingVideo, setEditingVideo ] = useState< {
		index: number;
		button: HTMLElement;
	} | null >( null );
	/** The video button of each slide. A new poster draws its slide anew */
	const videoButtonsRef = useRef(
		new Map< number, HTMLButtonElement | null >()
	);

	/** Ref for panel settings focus management */
	const panelRef = useRef< HTMLDivElement >( null );
	SwitchToBlockSettings( panelRef );

	/** Refs for navigation buttons */
	const prevRef = useRef< HTMLDivElement >( null );
	const nextRef = useRef< HTMLDivElement >( null );
	const paginationInsideRef = useRef< HTMLDivElement >( null );
	const paginationOutsideRef = useRef< HTMLDivElement >( null );
	const progressFillRef = useRef< HTMLSpanElement >( null );

	/** Measures the row of a marquee whose slides have their natural width. */
	useEffect( () => {
		const swiperEl = swiperContainerRef.current;
		if ( ! runsMarquee || ! isNaturalWidth || ! swiperEl ) {
			return;
		}
		const slides = [
			...swiperEl.querySelectorAll< HTMLElement >(
				`.swiper-slide:not(.${ COPY_CLASS }, .is-hidden-slide)`
			),
		];
		// Its first answer comes right away. After that when the slider gets
		// another width, and when an image has loaded.
		const observer = new window.ResizeObserver( () => {
			const slider = swiperEl.clientWidth;
			if ( slider ) {
				setMeasuredCopies(
					marqueeCopies( [], shownImages.length, {
						row: widthOf( slides ),
						slider,
					} )
				);
			}
		} );
		[ swiperEl, ...slides ].forEach( ( element ) =>
			observer.observe( element )
		);
		return () => observer.disconnect();
	}, [ images, runsMarquee, isNaturalWidth ] );

	/**
	 * Vanilla JS Swiper initialization
	 * Destroys and recreates Swiper when settings change for instant updates
	 */
	useEffect( () => {
		// Check if Swiper is available globally and container exists
		if (
			! window.Swiper ||
			! swiperContainerRef.current ||
			images.length === 0
		) {
			return;
		}

		// Destroy previous instance if exists
		if ( swiperInstanceRef.current ) {
			swiperInstanceRef.current.destroy( true, true );
			swiperInstanceRef.current = null;
		}

		// Clear both pagination elements to prevent stale bullets when switching position
		[ paginationInsideRef.current, paginationOutsideRef.current ].forEach(
			( element ) => {
				if ( element ) {
					element.innerHTML = '';
					// Swiper leaves these when dynamic bullets are turned off.
					element.classList.remove(
						'swiper-pagination-bullets-dynamic'
					);
					element.style.width = '';
				}
			}
		);

		// A centred slider moves one slide.
		const steps = centeredSlides ? null : stepsOf( slidesPerStep );
		const stepOf = ( columns: string | number ) =>
			steps && {
				slidesPerGroup: slidesPerGroup( steps[ deviceType ], columns ),
			};

		// A row of natural width loops on the page where it is long enough. Here
		// it always goes back to the first slide.
		const isLoop = infiniteLoop && ! isNaturalWidth;
		const grid = gridFor( rows, deviceType );
		const perView = ( fallback: number ) =>
			perViewFor(
				autoWidth,
				deviceType,
				carouselPerColumn?.[ deviceType ] || fallback
			);

		// Build Swiper settings
		const swiperSettings = {
			effect: effectToSave( carouselEffect, !! autoWidth ),
			breakpoints: {
				0: {
					slidesPerView: perView( 1 ),
					spaceBetween: carouselPerColumnGap?.[ deviceType ] || 0,
					...stepOf( perView( 1 ) ),
					...grid,
				},
				768: {
					slidesPerView: perView( 2 ),
					spaceBetween: carouselPerColumnGap?.[ deviceType ] ?? 20,
					...stepOf( perView( 2 ) ),
					...grid,
				},
				1025: {
					slidesPerView: perView( 2 ),
					spaceBetween: carouselPerColumnGap?.[ deviceType ] ?? 20,
					...stepOf( perView( 2 ) ),
					...grid,
				},
			},
			loop: isLoop,
			rewind: ! isLoop && ( rewind || infiniteLoop ),
			centeredSlides,
			autoplay: autoplay
				? {
						delay: autoplayDelay?.[ deviceType ] || 1000,
						pauseOnMouseEnter: pauseOnHover,
						disableOnInteraction: false,
						stopOnLastSlide: stopOnLastSlide,
						reverseDirection: reverseDirection,
				  }
				: false,
			speed: speed?.[ deviceType ] || 800,
			// Swiper would cancel the press that selects the block. It listens
			// for the drag outside the canvas, so it never sees one here.
			allowTouchMove: false,
			// The mouse wheel moves the row freely too.
			...( isFreeDrag && FREE_DRAG ),
			mousewheel: mousewheelControl,
			keyboard: keyboardNavigation
				? {
						enabled: true,
						onlyInViewport: true,
						pageUpDown: false,
				  }
				: false,
			navigation: showNavigation?.[ deviceType ]
				? {
						prevEl: prevRef.current,
						nextEl: nextRef.current,
						// Our stylesheet draws the default arrow.
						addIcons: false,
				  }
				: false,
			pagination: showPagination?.[ deviceType ]
				? {
						el:
							paginationPositionType === 'outside'
								? paginationOutsideRef.current
								: paginationInsideRef.current,
						type: paginationType,
						dynamicBullets:
							paginationType === 'bullets' && ! vertical
								? dynamicBullets
								: false,
						clickable: true,
						...( vertical && { progressbarOpposite: true } ),
				  }
				: false,
			on: {
				slideChange: ( swiper: Swiper ) =>
					setSelectedSlideIndex( swiper.activeIndex ),
			},
			cardsEffect: { slideShadows: cardsSlideShadows },
			creativeEffect: creativeTransition( creativeTransitionStyle ),
			// Tells the slow zoom which slides are in view, as on the page.
			// Parallax needs it for the place of each slide.
			watchSlidesProgress: parallax || hasSlowZoom( { kenBurnsEffect } ),
			parallax: { enabled: parallax },
			...( vertical && { direction: 'vertical' } ),
		};

		// Rewind where a loop has too few slides, as on the page.
		let settings = withSlideEffect(
			swiperSettings as SwiperOptions,
			carouselPerColumn
		);
		settings.breakpoints = fitLoop(
			settings.breakpoints,
			settings,
			images.length
		);
		if ( runsMarquee ) {
			const { [ deviceType ]: slideTime } =
				marqueeSpeedOf( marqueeSpeed );
			settings = applyMarquee( settings, {
				Desktop: slideTime,
				Tablet: slideTime,
				Mobile: slideTime,
			} );
			if ( isNaturalWidth ) {
				settings.on = { ...settings.on, beforeLoopFix: keepLoopFilled };
			}
		}

		// The strip first, the slider takes it as its thumbnails.
		const direction = thumbnailSide ? 'vertical' : 'horizontal';
		const spaceBetween = thumbnailGapOf( attributes, deviceType );
		const thumbnails = createThumbsNav( window.Swiper, stripRef.current, {
			direction,
			spaceBetween,
			// As on the page, where a column starts at the top. It is the
			// previewed device at every width of the canvas.
			breakpoints: { 0: { direction, spaceBetween } },
		} );
		if ( thumbnails ) {
			stripSwiperRef.current = thumbnails.swiper;
			// As for the slider above.
			thumbnails.swiper.allowTouchMove = false;
			settings.thumbs = { swiper: thumbnails.swiper };
		}

		// Initialize new Swiper instance
		swiperInstanceRef.current = new window.Swiper(
			swiperContainerRef.current,
			settings
		);
		thumbnails?.attach( swiperInstanceRef.current );
		if ( runsMarquee ) {
			keepMarqueePace( swiperInstanceRef.current );
			makeRoomForSlide( swiperInstanceRef.current );
		}
		if ( rowCount > 1 ) {
			keepRowsHeight(
				swiperContainerRef.current,
				swiperInstanceRef.current
			);
		}
		keepSwipeInOrder( swiperInstanceRef.current );
		// Safari scrolls to a button that gets the focus back, on top of the
		// move of the slider to its slide.
		keepFocusedSlideInView( swiperContainerRef.current );
		nameBullets( swiperInstanceRef.current );
		const unbindKenBurns = hasSlowZoom( { kenBurnsEffect } )
			? bindKenBurns( swiperInstanceRef.current )
			: null;
		const unbindProgress = progressFillRef.current
			? bindAutoplayProgress(
					swiperInstanceRef.current,
					progressFillRef.current
			  )
			: null;
		loopingVideosRef.current = images.some( isBackgroundVideo )
			? initAutoplayVideos(
					swiperContainerRef.current.closest< HTMLElement >(
						'.gslider-image-slider-wrapper'
					)!,
					swiperContainerRef.current
			  )
			: null;
		const stopKeeping = runsMarquee
			? keepMarqueeMoving( swiperInstanceRef.current )
			: null;
		resetPreview();

		// React drops the attribute before the cleanup of a parallax turned off.
		const layersToReset = Array.from(
			swiperContainerRef.current.querySelectorAll< HTMLElement >(
				'[data-swiper-parallax]'
			)
		);

		// Cleanup on unmount or before re-initialization
		return () => {
			unbindKenBurns?.();
			unbindProgress?.();
			stopKeeping?.();
			loopingVideosRef.current?.destroy();
			loopingVideosRef.current = null;
			if ( swiperInstanceRef.current ) {
				const { el, slides } = swiperInstanceRef.current;
				// Swiper leaves its last position on the parallax layers.
				layersToReset.forEach( ( layer ) => {
					layer.style.transform = '';
					layer.style.transitionDuration = '';
				} );
				// It keeps its settings: a frame after a slide got the focus,
				// Swiper still reads them.
				swiperInstanceRef.current.destroy( false, true );
				swiperInstanceRef.current = null;
				// Swiper leaves them behind after a marquee. They hide the
				// arrows and dots of the next slider.
				el.classList.remove(
					'swiper-navigation-disabled',
					'swiper-pagination-disabled'
				);
				// Swiper leaves the shadows of these effects in the slides,
				// where they darken the images of the next effect.
				slides.forEach( ( slide ) =>
					slide
						.querySelectorAll(
							'.swiper-slide-shadow-coverflow, .swiper-slide-shadow-cards, .swiper-slide-shadow-creative'
						)
						.forEach( ( shadow ) => shadow.remove() )
				);
			}
			stripSwiperRef.current?.destroy( true, true );
			stripSwiperRef.current = null;
		};
	}, [
		blockId,
		deviceType,
		images,
		vertical,
		carouselEffect,
		cardsSlideShadows,
		creativeTransitionStyle,
		kenBurnsEffect,
		carouselAutoWidth,
		enableParallax,
		parallaxImageRatio,
		parallaxCaptionSpeed,
		carouselPerColumn,
		carouselPerColumnGap,
		slidesPerStep,
		infiniteLoop,
		rewind,
		centeredSlides,
		autoplay,
		autoplayDelay,
		hasProgressLine,
		pauseOnHover,
		stopOnLastSlide,
		reverseDirection,
		speed,
		isFreeDrag,
		mousewheelControl,
		keyboardNavigation,
		showNavigation,
		showPagination,
		paginationType,
		dynamicBullets,
		paginationPositionType,
		navigationArrowPositionType,
		navigationArrowPosition,
		navigationArrowsIconSwitcher,
		navigationArrowsIconLeft,
		navigationArrowsIconRight,
		hasThumbnailStrip,
		thumbnailSide,
		thumbnailGap,
		runsMarquee,
		marqueeSpeed,
		copies.length,
		rowCount,
	] );

	/** Another setting can change the height of the slides, and so of the rows. */
	useEffect( () => {
		const swiper = swiperInstanceRef.current;
		if (
			rowCount > 1 &&
			swiper &&
			fitRowsHeight( swiperContainerRef.current!, swiper )
		) {
			swiper.update();
		}
	}, [ attributes ] );

	/** The strip measures its thumbnails again. */
	useEffect( () => {
		stripSwiperRef.current?.update();
	}, [ thumbnailsPerView ] );

	/**
	 * A looping video comes with the button, also into a running slider, and
	 * goes where the videos of this device are turned off.
	 */
	useEffect( () => {
		loopingVideosRef.current?.sync();
	}, [ showsButton, playsLoops ] );

	/** Starts again when there are other images or arrows to look at. */
	useEffect( () => {
		const wrapper = swiperContainerRef.current?.closest< HTMLElement >(
			'.gslider-image-slider-wrapper'
		);
		if ( wrapper ) {
			return keepArrowsAboveCaptions( wrapper, '.gslider-image-item' );
		}
	}, [
		images,
		imageCaptionPosition,
		navigationArrowPosition,
		navigationArrowPositionType,
		navigationArrowsIconSwitcher,
		showNavigation,
	] );

	/**
	 * Go back to the slide whose texts were saved, or which was hidden or shown.
	 * The slider starts again with the new images, on its first slide, and moves
	 * the slides, which takes the focus away. So this has to stay below the effect
	 * that starts it.
	 */
	useEffect( () => {
		const changed = changedSlideRef.current;
		changedSlideRef.current = null;
		if ( ! changed ) {
			return;
		}
		const { index } = changed;
		if ( infiniteLoop || runsMarquee ) {
			swiperInstanceRef.current?.slideToLoop( index, 0 );
		} else {
			const swiper = swiperInstanceRef.current;
			swiper?.slideTo( columnOf( swiper, index ), 0 );
		}
		const button = changed.button.isConnected
			? changed.button
			: videoButtonsRef.current.get( index );
		button?.focus( { preventScroll: true } );
	}, [ images ] );

	/* Custom Icon Navigation - handled by main useEffect now */

	/**
	 * Refresh fsLightbox when images or lightbox setting changes
	 */
	useEffect( () => {
		if (
			enableLightbox?.[ deviceType ] &&
			typeof refreshFsLightbox === 'function'
		) {
			refreshFsLightbox();
		}
	}, [ images, enableLightbox, deviceType, blockId ] );

	/**
	 * Link management functions
	 */
	const handleEditLink = (
		index: number,
		currentLink: string | undefined,
		currentTooltip: string | undefined
	) => {
		setEditingLink( index );
		setTempLinkUrl( currentLink || '' );
		setTempTooltipText( currentTooltip || '' );
	};

	const handleSaveLink = () => {
		if ( editingLink !== null ) {
			const updatedimages = images.map( ( image, i ) =>
				i === editingLink
					? {
							...image,
							link: tempLinkUrl,
							tooltipText: tempTooltipText,
					  }
					: image
			);
			setAttributes( { images: updatedimages } );
			setEditingLink( null );
			setTempLinkUrl( '' );
			setTempTooltipText( '' );
		}
	};

	const handleRemoveLink = () => {
		if ( editingLink !== null ) {
			const updatedimages = images.map( ( image, i ) =>
				i === editingLink
					? { ...image, link: '', tooltipText: '' }
					: image
			);
			setAttributes( { images: updatedimages } );
			setEditingLink( null );
			setTempLinkUrl( '' );
			setTempTooltipText( '' );
		}
	};

	/**
	 * Save the button of a slide, or remove it
	 *
	 * @param index  Place of the slide.
	 * @param values What the popover holds, or null to remove the button.
	 */
	const handleSaveButton = (
		index: number,
		values: SlideButtonValues | null
	) => {
		setAttributes( { images: applySlideButton( images, index, values ) } );
		changedSlideRef.current = editingButton;
		setEditingButton( null );
	};

	/** Not for a click elsewhere, which chose where the focus goes */
	const handleCloseButton = () => {
		editingButton?.button.focus();
		setEditingButton( null );
	};

	/**
	 * Save the overlay color of a slide
	 *
	 * @param index Place of the slide.
	 * @param color The color, or an empty string to follow the block.
	 */
	const handleSaveOverlay = ( index: number, color: string ) => {
		setAttributes( { images: applySlideOverlay( images, index, color ) } );
		changedSlideRef.current = editingOverlay;
		setEditingOverlay( null );
	};

	/** Not for a click elsewhere, which chose where the focus goes */
	const handleCloseOverlay = () => {
		editingOverlay?.button.focus();
		setEditingOverlay( null );
	};

	/**
	 * Video management functions
	 */
	const handleSaveVideo = (
		index: number,
		video: SlideVideo,
		poster: Poster | null
	) => {
		setAttributes( {
			images: images.map( ( image, i ) =>
				i === index
					? withPoster( withVideo( image, video ), poster, images )
					: image
			),
		} );
		changedSlideRef.current = editingVideo;
		setEditingVideo( null );
	};

	/** Not for a click elsewhere, which chose where the focus goes */
	const handleCloseVideo = () => {
		editingVideo?.button.focus();
		setEditingVideo( null );
	};

	/**
	 * Save the caption, the alt text and the anchor of a slide
	 *
	 * @param index Place of the slide.
	 * @param text  What the popover holds.
	 */
	const handleSaveText = ( index: number, text: Partial< SliderImage > ) => {
		setAttributes( {
			images: images.map( ( image, i ) => {
				if ( i !== index ) {
					return image;
				}
				const { slideHash, ...others } = image;
				const { slideHash: newHash, ...texts } = text;
				// With a new anchor alone, the texts still follow the library.
				const isAnchorOnly =
					( slideHash ?? '' ) !== newHash &&
					texts.caption === ( image.caption ?? '' ) &&
					texts.alt === image.alt &&
					texts.altDecorative === !! image.altDecorative;
				return {
					...others,
					...( ! isAnchorOnly && { ...texts, textEdited: true } ),
					...( newHash && { slideHash: newHash } ),
				};
			} ),
		} );
		changedSlideRef.current = editingText;
		setEditingText( null );
	};

	/**
	 * Hide a slide on the page, or show it again
	 *
	 * @param index  Place of the slide.
	 * @param button The pressed button.
	 */
	const handleToggleHidden = ( index: number, button: HTMLElement ) => {
		setAttributes( {
			images: images.map( ( image, i ) => {
				if ( i !== index ) {
					return image;
				}
				// A slide that is shown is stored as if it never was hidden.
				const { hidden, ...shown } = image;
				return hidden === true ? shown : { ...image, hidden: true };
			} ),
		} );
		changedSlideRef.current = { index, button };
	};

	/** Not for a click elsewhere, which chose where the focus goes */
	const handleCloseText = () => {
		// WordPress 6.6 does not give it back to a button in the canvas.
		editingText?.button.focus();
		setEditingText( null );
	};

	/**
	 * Renders toolbar controls for slide management
	 * Provides buttons for adding and duplicating images
	 */
	const renderSliderToolbarControls = () => {
		return (
			<BlockControls>
				<ToolbarGroup>
					<MediaUploadCheck>
						<MediaUpload
							allowedTypes={ [ 'image' ] }
							gallery
							multiple
							addToGallery
							// Without any ID, the dialog would choose the whole
							// library. No image has the ID 0.
							value={ images.map( ( { id } ) => id || 0 ) }
							onSelect={ onSelectGallery }
							render={ ( { open } ) => (
								<ToolbarButton
									icon="edit"
									label={ __(
										'Edit images',
										'gslider-blocks'
									) }
									onClick={ open }
								/>
							) }
						/>
					</MediaUploadCheck>
				</ToolbarGroup>
			</BlockControls>
		);
	};

	/**
	 * Whether the page shows the image of a slide as a link, on some device at
	 * least. The canvas draws a link as a plain image.
	 *
	 * @param item The slide's own item.
	 * @return True for a custom link and for the lightbox.
	 */
	const isLinked = ( item: SliderImage ) =>
		! isExternalVideo( item ) &&
		! isFileVideo( item ) &&
		( ( enableimageLinks && !! item.link ) ||
			Object.values( enableLightbox || {} ).includes( true ) );

	/**
	 * The alternative text of a slide's image.
	 *
	 * @param item   The slide's own item.
	 * @param kind   What the image is called without a text.
	 * @param linked Whether the image is the only content of a link.
	 * @return Value of the alt attribute.
	 */
	const altOf = (
		item: SliderImage,
		kind: 'image' | 'video',
		linked: boolean
	) => {
		// Counted as on the page, where the hidden slides are left out.
		const counted = item.hidden === true ? images : shownImages;
		return resolveAlt( {
			alt: item.alt,
			decorative: item.altDecorative,
			linked,
			fallback: `${ kind } ${ counted.indexOf( item ) + 1 }`,
		} );
	};

	/**
	 * Render the media of one slide: a looping video, an embed poster, a lightbox
	 * link, or the image.
	 *
	 * The cases used to be one nested conditional in the slide's JSX.
	 * @param item The slide's own item.
	 * @return The element to show for it.
	 */
	const renderItemMedia = ( item: SliderImage ) => {
		if ( isBackgroundVideo( item ) ) {
			return (
				<div className="gslider-autoplay-video-box">
					<img
						src={ item.url }
						alt={ altOf( item, 'image', false ) }
						loading={ enableLazyLoad ? 'lazy' : undefined }
					/>
					{ /* None without the button that stops it: the only one is
					     in a hidden slide */ }
					{ showsButton && playsLoops && (
						<video
							className="gslider-autoplay-video"
							src={ item.videoFileUrl }
							muted
							loop
							playsInline
							preload="none"
							aria-hidden="true"
						/>
					) }
				</div>
			);
		}

		if ( isExternalVideo( item ) || isFileVideo( item ) ) {
			return (
				<div className="gslider-embed-video gslider-embed-video-editor">
					<img
						className="gslider-embed-video-poster"
						src={ item.url }
						alt={ altOf( item, 'video', false ) }
					/>
					<span
						className="gslider-embed-video-play"
						aria-hidden="true"
					></span>
				</div>
			);
		}

		if ( enableLightbox?.[ deviceType ] ) {
			return (
				<a
					href={ item.url }
					data-fslightbox={ blockId }
					data-caption={ item.caption }
					className="gslider-image-link"
					data-swiper-parallax={ layers.image }
					onClick={ ( e ) => e.preventDefault() }
				>
					<img
						src={ item.url }
						alt={ altOf( item, 'image', true ) }
						loading={ enableLazyLoad ? 'lazy' : undefined }
					/>
				</a>
			);
		}

		return (
			<img
				data-swiper-parallax={ layers.image }
				src={ item.url }
				alt={ altOf( item, 'image', isLinked( item ) ) }
				loading={ enableLazyLoad ? 'lazy' : undefined }
			/>
		);
	};

	/**
	 * The caption box, as save.tsx prints it. Here the text follows the
	 * previewed device.
	 *
	 * @param item The slide's own item.
	 * @return The box, or null without a text and a button.
	 */
	const renderCaption = ( item: SliderImage ) => {
		const caption = showCaption?.[ deviceType ] && item.caption;
		const button = slideButton( attributes, item );
		if ( button ) {
			const { href, ...link } = button.link;
			return (
				<div
					className="gslider-image-slider-caption has-button"
					data-swiper-parallax={ layers.caption }
				>
					{ caption && (
						<span className="gslider-image-slider-caption-text">
							{ caption }
						</span>
					) }
					<div className="gslider-image-slider-button-wrap">
						<a
							className="gslider-image-slider-button"
							href={ href }
							{ ...link }
							onClick={ ( event ) => event.preventDefault() }
						>
							{ button.text }
						</a>
					</div>
				</div>
			);
		}
		return caption ? (
			<div
				className="gslider-image-slider-caption"
				aria-live="polite"
				data-swiper-parallax={ layers.caption }
			>
				{ caption }
			</div>
		) : null;
	};

	/**
	 * Bring the slide of a copy under the pointer, for its buttons. Not while
	 * the row moves, or a popover is open at a slide.
	 *
	 * @param event         Move of the pointer in the slider.
	 * @param event.clientX
	 */
	const handleMouseMove = ( { clientX }: MouseEvent ) => {
		const swiper = swiperInstanceRef.current;
		if (
			! swiper ||
			swiper.autoplay.running ||
			editingLink !== null ||
			editingText ||
			editingButton ||
			editingOverlay ||
			editingVideo
		) {
			return;
		}
		const place = slideAt( swiper, clientX );
		const item = copies[ place - images.length ];
		if ( item ) {
			showOriginal( swiper, place, images.indexOf( item ) );
		}
	};

	/**
	 * Show the slide of a thumbnail.
	 *
	 * @param index Number of the thumbnail.
	 */
	const selectThumbnail = ( index: number ) => {
		swiperInstanceRef.current?.slideToLoop( index );
	};

	return (
		<>
			{ isSelected && (
				<Inspector
					attributes={ attributes }
					setAttributes={ setAttributes }
				/>
			) }

			{ renderSliderToolbarControls() }

			<div { ...blockProps }>
				{ ! images.length && (
					<MediaPlaceholder
						icon={
							<span className="dashicons dashicons-format-gallery" />
						}
						labels={ {
							title: __(
								'Upload Clients images',
								'gslider-blocks'
							),
							instructions: __(
								'Upload multiple images directly or from your media library',
								'gslider-blocks'
							),
						} }
						onSelect={ onSelectFromPlaceholder }
						accept="image/*"
						allowedTypes={ [ 'image' ] }
						multiple
						className="gslider-image-slider-placeholder"
					/>
				) }

				{ images.length > 0 && ! shownImages.length && (
					<Notice status="warning" isDismissible={ false }>
						{ __(
							'All slides are hidden, so visitors see no slider here.',
							'gslider-blocks'
						) }
					</Notice>
				) }

				{ images?.length > 0 && (
					<div
						className="swiper"
						ref={ swiperContainerRef }
						role="region"
						aria-label={ __( 'Image Slider', 'gslider-blocks' ) }
						onPointerDownCapture={ pressPreview }
						onMouseMove={
							copies.length ? handleMouseMove : undefined
						}
						{ ...( globalID && { id: globalID } ) }
					>
						{ showsButton && (
							<PlayPauseButton
								labelPause={ __(
									'Pause carousel',
									'gslider-blocks'
								) }
								labelPlay={ __(
									'Play carousel',
									'gslider-blocks'
								) }
								paused={ isPaused }
								onClick={ togglePreview }
							/>
						) }
						<div className="swiper-wrapper">
							{ images.map( ( item, index ) => (
								<div
									className={ `swiper-slide${
										item.hidden === true
											? ' is-hidden-slide'
											: ''
									}` }
									key={ slideKey( item, index ) }
									data-swiper-slide-index={ index }
								>
									<div
										className="gslider-image-slider-content-wrapper"
										ref={ panelRef }
									>
										<div
											className={ `gslider-image-item${ slideOverlayClass(
												images,
												item
											) }` }
											data-hover-effect={
												imageLinkHoverEffect
											}
											onMouseEnter={ ( e ) => {
												if (
													imageLinkHoverEffect &&
													imageLinkHoverEffect !==
														'none' &&
													imageLinkHoverEffect !==
														'grayscale'
												) {
													if (
														imageLinkHoverEffect ===
															'opacity' ||
														imageLinkHoverEffect ===
															'both'
													) {
														e.currentTarget.style.opacity =
															( imageLinkHoverOpacity?.[
																deviceType
															] ||
																0.8 ) as string;
													}
													if (
														imageLinkHoverEffect ===
															'scale' ||
														imageLinkHoverEffect ===
															'both'
													) {
														e.currentTarget.style.transform = `scale(${
															imageLinkHoverScale?.[
																deviceType
															] || 1.05
														})`;
													}
													if (
														imageLinkHoverEffect ===
														'move-up'
													) {
														e.currentTarget.style.transform = `translateY(-${
															imageLinkHoverLift?.[
																deviceType
															] || 10
														}${
															imageLinkHoverLiftUnits?.[
																deviceType
															] || 'px'
														})`;
													}
												}
											} }
											onMouseLeave={ ( e ) => {
												if (
													imageLinkHoverEffect &&
													imageLinkHoverEffect !==
														'none' &&
													imageLinkHoverEffect !==
														'grayscale'
												) {
													e.currentTarget.style.opacity =
														1 as unknown as string;
													e.currentTarget.style.transform =
														'scale(1) translateY(0)';
												}
											} }
										>
											{ renderItemMedia( item ) }
											{ shapeDividers(
												attributes,
												'behind',
												deviceType,
												renderShapeDivider
											) }
											{ showTooltip &&
												item.tooltipText && (
													<div className="gslider-image-tooltip">
														{ item.tooltipText }
													</div>
												) }
										</div>
										{ renderCaption( item ) }

										{ item.hidden === true && (
											<span className="gslider-hidden-slide-label">
												{ __(
													'Hidden',
													'gslider-blocks'
												) }
											</span>
										) }

										{ /* image Action Toolbar */ }
										<div className="gslider-image-action-toolbar">
											{ /* Move Left Button */ }
											{ index > 0 && (
												<Button
													icon={
														<ToolbarMoveLeftIcon />
													}
													className="gslider-image-action-btn gslider-image-move-btn"
													onClick={ () => {
														const newimages = [
															...images,
														];
														const temp =
															newimages[
																index - 1
															];
														newimages[ index - 1 ] =
															newimages[ index ];
														newimages[ index ] =
															temp;
														setAttributes( {
															images: newimages,
														} );
													} }
													label={ moveLabels.earlier }
													showTooltip={ true }
												/>
											) }

											{ /* Move Right Button */ }
											{ index < images.length - 1 && (
												<Button
													icon={
														<ToolbarMoveRightIcon />
													}
													className="gslider-image-action-btn gslider-image-move-btn"
													onClick={ () => {
														const newimages = [
															...images,
														];
														const temp =
															newimages[
																index + 1
															];
														newimages[ index + 1 ] =
															newimages[ index ];
														newimages[ index ] =
															temp;
														setAttributes( {
															images: newimages,
														} );
													} }
													label={ moveLabels.later }
													showTooltip={ true }
												/>
											) }

											{ /* Divider */ }
											{ ( index > 0 ||
												index < images.length - 1 ) && (
												<div className="gslider-toolbar-divider" />
											) }

											<Button
												icon={ <ToolbarDeleteIcon /> }
												className="gslider-image-action-btn gslider-image-delete-btn"
												onClick={ () => {
													const updatedimages =
														images.filter(
															( _image, i ) =>
																i !== index
														);
													setAttributes( {
														images: updatedimages,
													} );
												} }
												label={ __(
													'Delete',
													'gslider-blocks'
												) }
												showTooltip={ true }
											/>

											<Button
												icon={
													<ToolbarDuplicateIcon />
												}
												className="gslider-image-action-btn gslider-image-duplicate-btn"
												onClick={ () => {
													// An anchor is for one slide.
													const {
														slideHash,
														...copy
													} = item;
													const duplicatedimage = {
														...copy,
														// A slide without one gives a copy without one.
														...( item.id && {
															id:
																Date.now() +
																Math.random(),
														} ),
													};
													const updatedimages = [
														...images.slice(
															0,
															index + 1
														),
														duplicatedimage,
														...images.slice(
															index + 1
														),
													];
													setAttributes( {
														images: updatedimages,
													} );
												} }
												label={ __(
													'Duplicate',
													'gslider-blocks'
												) }
												showTooltip={ true }
											/>

											<Button
												icon={
													item.hidden === true ? (
														<ToolbarShowIcon />
													) : (
														<ToolbarHideIcon />
													)
												}
												className="gslider-image-action-btn gslider-image-edit-btn"
												onClick={ (
													event: MouseEvent< HTMLElement >
												) =>
													handleToggleHidden(
														index,
														event.currentTarget
													)
												}
												label={
													item.hidden === true
														? __(
																'Show slide',
																'gslider-blocks'
														  )
														: __(
																'Hide slide',
																'gslider-blocks'
														  )
												}
												showTooltip={ true }
											/>

											<Button
												icon={ <ToolbarCaptionIcon /> }
												className="gslider-image-action-btn gslider-image-edit-btn"
												onClick={ (
													event: MouseEvent< HTMLElement >
												) =>
													setEditingText( {
														index,
														button: event.currentTarget,
													} )
												}
												label={ __(
													'Edit Caption & Alt Text',
													'gslider-blocks'
												) }
												showTooltip={ true }
											/>

											{ ( enableimageLinks ||
												showTooltip ) && (
												<Button
													icon={ <ToolbarLinkIcon /> }
													className="gslider-image-action-btn gslider-image-edit-btn"
													onClick={ () =>
														handleEditLink(
															index,
															item.link,
															item.tooltipText
														)
													}
													label={ linkTooltipLabel(
														enableimageLinks,
														showTooltip
													) }
													showTooltip={ true }
												/>
											) }

											{ enableSlideButtons && (
												<Button
													icon={
														<ToolbarButtonIcon />
													}
													className="gslider-image-action-btn gslider-image-edit-btn"
													onClick={ (
														event: MouseEvent< HTMLElement >
													) =>
														setEditingButton( {
															index,
															button: event.currentTarget,
														} )
													}
													label={ __(
														'Edit Button',
														'gslider-blocks'
													) }
													showTooltip={ true }
												/>
											) }

											<Button
												icon={ <ToolbarOverlayIcon /> }
												className="gslider-image-action-btn gslider-image-edit-btn"
												onClick={ (
													event: MouseEvent< HTMLElement >
												) =>
													setEditingOverlay( {
														index,
														button: event.currentTarget,
													} )
												}
												label={ __(
													'Slide Overlay',
													'gslider-blocks'
												) }
												showTooltip={ true }
											/>

											<Button
												ref={ (
													button: HTMLButtonElement | null
												) => {
													videoButtonsRef.current.set(
														index,
														button
													);
												} }
												icon={ <ToolbarVideoIcon /> }
												className="gslider-image-action-btn gslider-image-edit-btn"
												onClick={ (
													event: MouseEvent< HTMLElement >
												) =>
													setEditingVideo( {
														index,
														button: event.currentTarget,
													} )
												}
												label={ __(
													'Edit Video',
													'gslider-blocks'
												) }
												showTooltip={ true }
											/>
										</div>

										{ editingText &&
											editingText.index === index && (
												<SlideTextPopover
													item={ item }
													anchor={
														editingText.button
													}
													isLinked={ isLinked(
														item
													) }
													hasAnchor={
														enableHashNavigation
													}
													otherAnchors={ images
														.filter(
															( _image, i ) =>
																i !== index
														)
														.map(
															( { slideHash } ) =>
																cleanSlideHash(
																	slideHash
																)
														) }
													onSave={ ( text ) =>
														handleSaveText(
															index,
															text
														)
													}
													onClose={ handleCloseText }
													onFocusOutside={ () =>
														setEditingText( null )
													}
												/>
											) }

										{ editingLink === index && (
											<Popover
												position="middle center"
												onClose={ () =>
													setEditingLink( null )
												}
												focusOnMount="firstElement"
												className="gslider-image-link-popover"
											>
												<div className="gslider-image-link-popover-wrapper">
													{ enableimageLinks && (
														<TextControl
															label={ __(
																'image Link URL',
																'gslider-blocks'
															) }
															className="gslider-image-link-url"
															value={
																tempLinkUrl
															}
															onChange={ (
																value
															) =>
																setTempLinkUrl(
																	value
																)
															}
															placeholder="https://example.com"
															help={ __(
																'Enter the URL for this image',
																'gslider-blocks'
															) }
														/>
													) }
													{ showTooltip && (
														<TextControl
															label={ __(
																'Tooltip Text',
																'gslider-blocks'
															) }
															className="gslider-image-tooltip-text"
															value={
																tempTooltipText
															}
															onChange={ (
																value
															) =>
																setTempTooltipText(
																	value
																)
															}
															placeholder="Visit our website"
															help={ __(
																'Text shown when hovering over the image',
																'gslider-blocks'
															) }
														/>
													) }
													<div className="gslider-image-link-popover-buttons-wrapper">
														<Button
															variant="primary"
															onClick={
																handleSaveLink
															}
															className="gslider-image-link-save-button"
														>
															{ __(
																'Save',
																'gslider-blocks'
															) }
														</Button>
														{ item.link && (
															<Button
																variant="secondary"
																isDestructive
																onClick={
																	handleRemoveLink
																}
																className="gslider-image-link-remove-button"
															>
																{ __(
																	'Remove Link',
																	'gslider-blocks'
																) }
															</Button>
														) }
														<Button
															variant="tertiary"
															onClick={ () =>
																setEditingLink(
																	null
																)
															}
															className="gslider-image-link-cancel-button"
														>
															{ __(
																'Cancel',
																'gslider-blocks'
															) }
														</Button>
													</div>
												</div>
											</Popover>
										) }

										{ editingButton?.index === index && (
											<SlideButtonPopover
												item={ item }
												anchor={ editingButton.button }
												onSave={ ( values ) =>
													handleSaveButton(
														index,
														values
													)
												}
												onRemove={ () =>
													handleSaveButton(
														index,
														null
													)
												}
												onClose={ handleCloseButton }
												onFocusOutside={ () =>
													setEditingButton( null )
												}
											/>
										) }

										{ editingOverlay?.index === index && (
											<SlideOverlayPopover
												item={ item }
												anchor={ editingOverlay.button }
												onSave={ ( color ) =>
													handleSaveOverlay(
														index,
														color
													)
												}
												onClose={ handleCloseOverlay }
												onFocusOutside={ () =>
													setEditingOverlay( null )
												}
											/>
										) }

										{ editingVideo?.index === index && (
											<SlideVideoPopover
												item={ item }
												anchor={ editingVideo.button }
												hasVideo={
													isExternalVideo( item ) ||
													isFileVideo( item )
												}
												onSave={ ( video, poster ) =>
													handleSaveVideo(
														index,
														video,
														poster
													)
												}
												onClose={ handleCloseVideo }
												onFocusOutside={ () =>
													setEditingVideo( null )
												}
											/>
										) }
									</div>
								</div>
							) ) }
							{ copies.map( ( item, index ) => (
								<div
									className={ `swiper-slide ${ COPY_CLASS }` }
									key={ `copy-${ index }` }
									data-swiper-slide-index={
										images.length + index
									}
									aria-hidden="true"
									// Not `true`: React 18 leaves that out.
									{ ...{ inert: 'true' } }
								>
									<div className="gslider-image-slider-content-wrapper">
										<div
											className={ `gslider-image-item${ slideOverlayClass(
												images,
												item
											) }` }
											data-hover-effect={
												imageLinkHoverEffect
											}
										>
											{ renderItemMedia( item ) }
											{ showTooltip &&
												item.tooltipText && (
													<div className="gslider-image-tooltip">
														{ item.tooltipText }
													</div>
												) }
										</div>
										{ renderCaption( item ) }
									</div>
								</div>
							) ) }
						</div>

						{ /* Navigation inside swiper container */ }
						{ showNavigation?.[ deviceType ] &&
							! navigationArrowsIconSwitcher &&
							navigationArrowPositionType === 'inside' && (
								<>
									<div
										className={ `gslider-navigation-default-icon-wrapper ${ navigationArrowPositionType } ${ navigationArrowPosition }` }
									>
										<div
											ref={ prevRef }
											className="swiper-button-prev"
											role="button"
											tabIndex={ 0 }
											aria-label={ __(
												'Previous slide',
												'gslider-blocks'
											) }
										></div>
										<div
											ref={ nextRef }
											className="swiper-button-next"
											role="button"
											tabIndex={ 0 }
											aria-label={ __(
												'Next slide',
												'gslider-blocks'
											) }
										></div>
									</div>
								</>
							) }

						{ showNavigation?.[ deviceType ] &&
							navigationArrowsIconSwitcher &&
							navigationArrowPositionType === 'inside' && (
								<div
									className={ `gslider-navigation-custom-icon-wrapper ${ navigationArrowPositionType } ${ navigationArrowPosition }` }
								>
									<div
										className="swiper-button-prev"
										ref={ prevRef }
										role="button"
										tabIndex={ 0 }
										aria-label={ __(
											'Previous slide',
											'gslider-blocks'
										) }
									>
										{ navigationArrowsIconLeftAlign ===
											'image' &&
										navigationArrowsIconLeftImageUrl ? (
											<img
												src={
													navigationArrowsIconLeftImageUrl
												}
												alt={
													navigationArrowsIconLeftImageAlt as string
												}
											/>
										) : (
											renderSVG(
												navigationArrowsIconLeft
											)
										) }
									</div>
									<div
										className="swiper-button-next"
										ref={ nextRef }
										role="button"
										tabIndex={ 0 }
										aria-label={ __(
											'Next slide',
											'gslider-blocks'
										) }
									>
										{ navigationArrowsIconRightAlign ===
											'image' &&
										navigationArrowsIconRightImageUrl ? (
											<img
												src={
													navigationArrowsIconRightImageUrl
												}
												alt={
													navigationArrowsIconRightImageAlt as string
												}
											/>
										) : (
											renderSVG(
												navigationArrowsIconRight
											)
										) }
									</div>
								</div>
							) }

						{ shapeDividers(
							attributes,
							'front',
							deviceType,
							renderShapeDivider
						) }

						{ /* Pagination inside swiper container */ }
						{ paginationPositionType === 'inside' && (
							<div
								className="swiper-pagination swiper-pagination-image-slider"
								ref={ paginationInsideRef }
							></div>
						) }

						{ hasProgressLine && (
							<div
								className={ `gslider-autoplay-progress position-${ attributes.autoplayProgressPosition }` }
								// As for the thumbnails: the canvas can be
								// narrower than the previewed device.
								style={
									{
										'--gslider-autoplay-progress-height':
											progressHeightOf(
												attributes,
												deviceType
											),
									} as CSSProperties
								}
								aria-hidden="true"
							>
								<span
									ref={ progressFillRef }
									className="gslider-autoplay-progress-fill"
								></span>
							</div>
						) }
					</div>
				) }

				{ showNavigation?.[ deviceType ] &&
					! navigationArrowsIconSwitcher &&
					navigationArrowPositionType === 'outside' && (
						<>
							<div
								className={ `gslider-navigation-default-icon-wrapper ${ navigationArrowPositionType } ${ navigationArrowPosition }` }
							>
								<div
									ref={ prevRef }
									className="swiper-button-prev"
									role="button"
									tabIndex={ 0 }
									aria-label={ __(
										'Previous slide',
										'gslider-blocks'
									) }
								></div>
								<div
									ref={ nextRef }
									className="swiper-button-next"
									role="button"
									tabIndex={ 0 }
									aria-label={ __(
										'Next slide',
										'gslider-blocks'
									) }
								></div>
							</div>
						</>
					) }

				{ showNavigation?.[ deviceType ] &&
					navigationArrowsIconSwitcher &&
					navigationArrowPositionType === 'outside' && (
						<div
							className={ `gslider-navigation-custom-icon-wrapper ${ navigationArrowPositionType } ${ navigationArrowPosition }` }
						>
							<div
								className="swiper-button-prev"
								ref={ prevRef }
								role="button"
								tabIndex={ 0 }
								aria-label={ __(
									'Previous slide',
									'gslider-blocks'
								) }
							>
								{ navigationArrowsIconLeftAlign === 'image' &&
								navigationArrowsIconLeftImageUrl ? (
									<img
										src={ navigationArrowsIconLeftImageUrl }
										alt={
											navigationArrowsIconLeftImageAlt as string
										}
									/>
								) : (
									renderSVG( navigationArrowsIconLeft )
								) }
							</div>
							<div
								className="swiper-button-next"
								ref={ nextRef }
								role="button"
								tabIndex={ 0 }
								aria-label={ __(
									'Next slide',
									'gslider-blocks'
								) }
							>
								{ navigationArrowsIconRightAlign === 'image' &&
								navigationArrowsIconRightImageUrl ? (
									<img
										src={
											navigationArrowsIconRightImageUrl
										}
										alt={
											navigationArrowsIconRightImageAlt as string
										}
									/>
								) : (
									renderSVG( navigationArrowsIconRight )
								) }
							</div>
						</div>
					) }

				{ /* Pagination outside swiper container */ }
				<div
					className={ `swiper-pagination swiper-pagination-image-slider swiper-pagination-${ blockId }` }
					ref={ paginationOutsideRef }
					aria-label={ __( 'Slider pagination', 'gslider-blocks' ) }
				></div>

				{ hasThumbnailStrip && (
					<ThumbnailStrip
						items={ images.map( ( item, index ) => ( {
							key: slideKey( item, index ),
							image: item.url,
							label:
								item.alt?.trim() ||
								item.caption?.trim() ||
								sprintf(
									/* translators: %d: number of the slide. */
									__( 'Slide %d', 'gslider-blocks' ),
									index + 1
								),
						} ) ) }
						label={ __( 'Slide thumbnails', 'gslider-blocks' ) }
						className="gslider-post-thumbs swiper"
						stripRef={ stripRef }
						activeIndex={ -1 }
						onSelectIndex={ selectThumbnail }
					/>
				) }
			</div>
			<style>{ blockStyle }</style>
		</>
	);
}
