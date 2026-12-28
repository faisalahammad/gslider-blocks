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
import { useDispatch, useRegistry, useSelect } from '@wordpress/data';
import {
	useCallback,
	useState,
	useEffect,
	useMemo,
	useRef,
} from '@wordpress/element';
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
import bindTextEntrance from '@Carousel/textEntrance';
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
import { loopCopies, setPlaces, withLoopCopies } from '@Carousel/loopFill';
import { COPY_CLASS } from '@Carousel/marqueeFill';
import { keepMarqueePace } from '@Carousel/marqueePace';
import { applyMarquee, marqueeSpeedOf } from '@Carousel/marquee';
import { gridFor } from '@Carousel/rows';
import { keepRowsHeight } from '@Carousel/rowsHeight';
import { slidesPerGroup, stepsOf } from '@Carousel/slidesPerStep';
import {
	applyReducedMotionSwiperSettings,
	prefersReducedMotion,
} from '@Utils/animation-utils';
import Inspector from './inspector';
import DeviceImagesPopover from './components/DeviceImagesPopover';
import SlideButtonPopover from './components/SlideButtonPopover';
import SlideOverlayPopover from './components/SlideOverlayPopover';
import SlideTextPopover from './components/SlideTextPopover';
import SlideVideoPopover from './components/SlideVideoPopover';
import applySlideButton from './components/applySlideButton';
import applySlideOverlay from './components/applySlideOverlay';
import type { SlideButtonValues } from './components/applySlideButton';
import { applyDeviceImages } from './components/slideDeviceImages';
import type { SlideDeviceImages } from './components/slideDeviceImages';
import { withPoster, withVideo } from './components/slideVideo';
import type { Poster, SlideVideo } from './components/slideVideo';
import { addToSlides, toSlides } from './components/fromLibrary';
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
	ToolbarDeviceImagesIcon,
	ToolbarButtonIcon,
	ToolbarCaptionIcon,
	ToolbarOverlayIcon,
	ToolbarHideIcon,
	ToolbarShowIcon,
} from '@Utils/svgIcons';
import { useDeviceType } from '@Utils/displayType';
import useBlockIdGenerator from '@Utils/useBlockIdGenerator';
import nameBullets from './bulletNames';
import { NAMES, namesClass, withNames } from './names';
import { followNames, namesPagination, timeNames } from './namesPagination';
import captionClasses from './captionClasses';
import { captionsTrack } from './captionsFile';
import { isSplit, splitPreviewClasses, splitProperties } from './captionSplit';
import { bindCornerPress, keepNextInCorner } from './cornerTransition';
import { imageUrlOn, ownsDeviceImage } from './deviceImages';
import { fillsLoop } from './fillLoop';
import { centersFewSlides } from './fewSlides';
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
import { columnsToFill, isRing, RING_CLASS } from './ring';
import { isLineup, LINEUP_CLASS } from './lineup';
import { isMosaic, MOSAIC_CLASS, withMosaic } from './mosaic';
import { isTaper, TAPER_CLASS, withTaper } from './taper';
import { bindLineup, withRunningLineup } from './runLineup';
import { bindMosaic, withRunningMosaic } from './runMosaic';
import { bindRing, withRunningRing } from './runRing';
import { bindTaper, withRunningTaper } from './runTaper';
import { bindUnfold, withRunningUnfold } from './runUnfold';
import showOriginal, { slideAt } from './showOriginal';
import {
	CURTAIN,
	CURTAIN_CLASS,
	clearCurtain,
	curtainContent,
	withRunningCurtain,
} from './curtain';
import fitNotch from './notch';
import {
	bindRise,
	prepareRise,
	RISE,
	RISE_CLASS,
	withRunningRise,
} from './rise';
import { bindSlices, withRunningSlices } from './runSlices';
import { SLICES, SLICES_CLASS } from './slices';
import { effectToSave, showsSingleSlide, withSlideEffect } from './slideEffect';
import slideButton from './slideButton';
import slideKey from './slideKey';
import previewSize from './previewSize';
import presetClass from './presetClass';
import { firstPicturesPreset } from './presets/phoneShape';
import { hasSlowZoom, slowZoomRest } from './slowZoom';
import {
	entranceOptions,
	textEntranceClasses,
	textEntranceOf,
} from './textEntrance';
import generateImageSliderStyle from './styling';
import { progressHeightOf } from './styling/buildProgressLineStyles';
import { arrowRoom, thumbnailProperties } from './styling/buildThumbnailStyles';
import { sideThumbs } from './thumbnailSide';
import { unfoldProperties } from './styling/buildUnfoldStyles';
import { thumbnailGapOf } from './thumbnailStrip';
import { isUnfold, unfoldPreviewClasses, withUnfold } from './unfold';
import { isVertical, verticalDevices, withVertical } from './vertical';
import {
	hasBackgroundVideo,
	isBackgroundVideo,
	isFileVideo,
} from './videoFile';
import visibleSlides from './visibleSlides';
import { pageFillProperties } from './pageFill';
import usePausedPreview from './usePausedPreview';
import type { Swiper, SwiperOptions } from 'swiper/types';
import type {
	ChangedSlide,
	Device,
	ImageSliderAttributes,
	ReorderSlides,
	SetAttributes,
	SliderImage,
} from './types';

interface EditProps {
	attributes: ImageSliderAttributes;
	setAttributes: SetAttributes;
	clientId: string;
	isSelected: boolean;
}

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
	attributes: savedAttributes,
	setAttributes,
	clientId,
	isSelected,
}: EditProps ) {
	// The canvas and the settings follow the preview of the editor. The saved device
	// is that of the last visit, so it is not used, and never written again.
	const previewDevice = useDeviceType() as Device;
	const stored = useMemo(
		() => ( { ...savedAttributes, deviceType: previewDevice } ),
		[ savedAttributes, previewDevice ]
	);
	const attributes = useMemo( () => withUnfold( stored ), [ stored ] );
	// What a marquee or a slider with rows leaves out is not in the preview either.
	const preview = withNames(
		withTaper( withMosaic( withRows( withMarquee( attributes ) ) ) )
	);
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
		textEntranceSpeed,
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
		attributes: stored,
		setAttributes,
	} );

	/** Start Generate Block Style */
	const registry = useRegistry();
	const {
		__unstableMarkNextChangeAsNotPersistent,
		__unstableMarkLastChangeAsPersistent,
	} = useDispatch( blockEditorStore );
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
	const shownImages = visibleSlides( images );
	// As on the page: none where neither a slide nor a video moves. In the
	// preview of a marquee, autoplay is on.
	const movesSlides =
		autoplay &&
		( shownImages.length > 1 ||
			isMarquee( attributes ) ||
			hasSlowZoom( preview ) );
	const showsButton =
		hasPlayPause( preview ) &&
		( movesSlides || ( playsLoops && hasBackgroundVideo( images ) ) );
	const loopingVideosRef = useRef< ReturnType<
		typeof initAutoplayVideos
	> | null >( null );
	const hasProgressLine = showsProgressLine( preview );

	const isReducedMotion = prefersReducedMotion();
	// As view.ts decides it, with the columns save.tsx prints.
	const vertical = verticalDevices( attributes )[ deviceType ];
	const hasDynamicBullets = dynamicBullets && ! isVertical( attributes );
	const usedSettings = withVertical( preview );
	const autoWidth = autoWidthOf( usedSettings.carouselAutoWidth );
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
	// A slide that is hidden on the page stands in the row here, so the row is
	// another one. It rewinds then.
	const loopSets =
		fillsLoop( attributes ) && shownImages.length === images.length
			? loopCopies(
					columnsToFill( carouselEffect, columnsPerDevice ),
					images.length
			  )
			: 0;
	// The page repeats the slides of a marquee with too few of them.
	const marqueeSets = runsMarquee
		? Math.max(
				marqueeCopies( columnsPerDevice, shownImages.length ),
				isNaturalWidth ? measuredCopies : 0
		  )
		: 0;
	const copies = Array.from(
		{ length: marqueeSets || loopSets },
		() => shownImages
	).flat();
	// The popover of a slide would move away with it.
	const [ isPopoverOpen, setIsPopoverOpen ] = useState( false );
	// A picked preset shows how it moves, until something else is worked on.
	const [ showsPreset, setShowsPreset ] = useState( false );
	useEffect( () => {
		if ( ! isSelected ) {
			setShowsPreset( false );
		}
	}, [ isSelected ] );
	// A marquee stands still while its slides and settings are worked on, and
	// always for an author who asks for reduced motion.
	const isHeld = isMarquee( attributes )
		? ( isSelected && ! showsPreset ) || isReducedMotion
		: autoplay && isPopoverOpen;
	const {
		isPaused,
		toggle: togglePreview,
		press: pressPreview,
		reset: resetPreview,
	} = usePausedPreview( swiperInstanceRef, showsButton, isHeld );

	// As save.tsx counts them.
	const hasThumbnailStrip =
		showThumbnails?.[ deviceType ] === true && shownImages.length > 1;
	const thumbnailSide = hasThumbnailStrip
		? sideThumbs( preview )[ deviceType ]
		: '';

	const isFreeDrag = usesFreeDrag( usedSettings );
	const centersFew = centersFewSlides( attributes );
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

	const entrance = textEntranceOf( attributes );
	const playedEntranceRef = useRef( { key: '', time: 0 } );

	const zoomProperties: Record< string, string > =
		preview.kenBurnsEffect === 'out'
			? {
					'--gslider-slow-zoom-rest': slowZoomRest(
						usedSettings,
						deviceType
					),
			  }
			: {};

	const isCurtain =
		usedSettings.carouselEffect === CURTAIN &&
		! autoWidth &&
		showsSingleSlide( CURTAIN, usedSettings.carouselPerColumn );

	const isRise =
		usedSettings.carouselEffect === RISE &&
		! autoWidth &&
		showsSingleSlide( RISE, usedSettings.carouselPerColumn );

	const isSlices =
		usedSettings.carouselEffect === SLICES &&
		! autoWidth &&
		showsSingleSlide( SLICES, usedSettings.carouselPerColumn );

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
				? splitPreviewClasses( usedSettings, deviceType )
				: captionClasses( attributes )
		}${ hasThumbnailStrip ? ' has-thumb-strip' : '' }${
			thumbnailSide && ` is-thumbs-${ thumbnailSide }`
		}${
			hasSlowZoom( preview ) ? ' has-ken-burns' : ''
		}${ textEntranceClasses( attributes ) }${
			isNaturalWidth ? ' is-auto-width' : ''
		}${ vertical ? ' is-direction-vertical' : '' }${
			isPaused ? ' is-paused' : ''
		}${ runsMarquee ? ' is-mode-marquee' : '' }${
			hasImageOverlay( attributes ) ? ' has-image-overlay' : ''
		}${ rows ? ' has-rows' : '' }${
			centersFew ? ' has-few-centered' : ''
		}${ unfoldPreviewClasses( attributes, deviceType ) }${
			isRing( usedSettings ) && ! autoWidth ? ` ${ RING_CLASS }` : ''
		}${
			isLineup( usedSettings ) && ! autoWidth ? ` ${ LINEUP_CLASS }` : ''
		}${
			isMosaic( usedSettings ) && ! autoWidth ? ` ${ MOSAIC_CLASS }` : ''
		}${
			isTaper( usedSettings ) && ! autoWidth ? ` ${ TAPER_CLASS }` : ''
		}${ isCurtain ? ` ${ CURTAIN_CLASS }` : '' }${
			isRise ? ` ${ RISE_CLASS }` : ''
		}${ isSlices ? ` ${ SLICES_CLASS }` : '' }${ namesClass(
			preview
		) }${ presetClass( attributes ) }`,
		...( carouselEffect === 'creative' && {
			'data-transition-style': creativeTransitionStyle,
		} ),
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
			...pageFillProperties( usedSettings, deviceType, images.length ),
			...zoomProperties,
			...unfoldProperties( attributes, deviceType, images.length ),
		},
	} );

	const { getBlockAttributes } = useSelect( blockEditorStore );

	const onSelectFromPlaceholder = ( selection: Media | Media[] ) => {
		// The files of an upload can come one by one, after this render.
		const slider = getBlockAttributes( clientId ) as
			| ImageSliderAttributes
			| undefined;
		if ( ! slider ) {
			return;
		}
		const current = slider.images;
		const next = addToSlides( selection, current );
		if ( ! next ) {
			return;
		}
		// One Undo takes back the whole upload.
		if ( current.length ) {
			__unstableMarkNextChangeAsNotPersistent();
		}
		setAttributes( { images: next, ...firstPicturesPreset( slider ) } );
	};

	const onSelectGallery = ( selection: Media | Media[] ) => {
		setAttributes( {
			images: mergeGallerySelection( toSlides( selection ), images ),
			...firstPicturesPreset( stored ),
		} );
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
	const [ editingLink, setEditingLink ] = useState< {
		index: number;
		button: HTMLElement;
	} | null >( null );
	const [ tempLinkUrl, setTempLinkUrl ] = useState( '' );
	const [ tempTooltipText, setTempTooltipText ] = useState( '' );

	/** The slide whose caption and alt text are open */
	const [ editingText, setEditingText ] = useState< {
		index: number;
		button: HTMLElement;
	} | null >( null );
	/** The changed slide, to go back to once the slider has started again */
	const changedSlideRef = useRef< ChangedSlide | null >( null );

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
	/** The slide whose tablet and phone images are open */
	const [ editingDeviceImages, setEditingDeviceImages ] = useState< {
		index: number;
		button: HTMLElement;
	} | null >( null );

	const hasPopover =
		editingLink !== null ||
		!! (
			editingText ||
			editingButton ||
			editingOverlay ||
			editingVideo ||
			editingDeviceImages
		);
	// What holds the preview is needed above, before these states.
	useEffect( () => setIsPopoverOpen( hasPopover ), [ hasPopover ] );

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
			centerInsufficientSlides: centersFew,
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
			// As on the page: past the first and the last slide the canvas scrolls on.
			mousewheel:
				vertical && mousewheelControl
					? { releaseOnEdges: true }
					: mousewheelControl,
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
							paginationType === 'bullets'
								? hasDynamicBullets
								: false,
						clickable: true,
						...( paginationType === NAMES && namesPagination ),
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
			watchSlidesProgress:
				hasSlowZoom( { kenBurnsEffect } ) ||
				isRing( { carouselEffect } ) ||
				isLineup( { carouselEffect } ) ||
				isMosaic( { carouselEffect } ) ||
				isTaper( { carouselEffect } ),
			...( vertical && { direction: 'vertical' } ),
		};

		// Rewind where a loop has too few slides, as on the page.
		let settings = withSlideEffect(
			swiperSettings as SwiperOptions,
			carouselPerColumn
		);
		if ( loopSets ) {
			settings = withLoopCopies( settings, images.length );
		}
		settings.breakpoints = fitLoop(
			settings.breakpoints,
			settings,
			images.length * ( loopSets + 1 )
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

		// Start at a changed slide. To go there later would set a marquee off
		// again, and a cube does not show the slide yet when it gets the focus.
		if ( rowCount === 1 ) {
			settings.initialSlide = changedSlideRef.current?.index ?? 0;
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

		// As on the page. A whole ring, line, wall or row
		// would move.
		if (
			isRing( { carouselEffect } ) ||
			isLineup( { carouselEffect } ) ||
			isMosaic( { carouselEffect } ) ||
			isTaper( { carouselEffect } ) ||
			carouselEffect === SLICES
		) {
			applyReducedMotionSwiperSettings( settings );
		}

		// Initialize new Swiper instance
		const running = withRunningRise(
			withRunningCurtain(
				withRunningMosaic(
					withRunningLineup(
						withRunningRing(
							withRunningUnfold(
								withRunningSlices(
									withRunningTaper( settings )
								),
								swiperContainerRef.current
							)
						)
					)
				)
			)
		);
		clearCurtain( swiperContainerRef.current );
		prepareRise(
			swiperContainerRef.current,
			( settings.effect as string | undefined ) === RISE
		);
		swiperInstanceRef.current = new window.Swiper(
			swiperContainerRef.current,
			running
		);
		bindUnfold( swiperInstanceRef.current );
		bindRing( swiperInstanceRef.current );
		bindLineup( swiperInstanceRef.current );
		bindMosaic( swiperInstanceRef.current );
		bindTaper( swiperInstanceRef.current );
		bindSlices( swiperInstanceRef.current );
		bindRise( swiperInstanceRef.current );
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
		keepNextInCorner( swiperInstanceRef.current );
		const unbindPress = bindCornerPress(
			swiperContainerRef.current.closest< HTMLElement >(
				'.gslider-image-slider-wrapper'
			)!
		);
		// Safari scrolls to a button that gets the focus back, on top of the
		// move of the slider to its slide.
		keepFocusedSlideInView( swiperContainerRef.current );
		if ( paginationType === NAMES ) {
			followNames( swiperInstanceRef.current );
			if ( progressFillRef.current ) {
				timeNames( swiperInstanceRef.current );
			}
		} else {
			nameBullets( swiperInstanceRef.current );
		}
		const unbindKenBurns = hasSlowZoom( { kenBurnsEffect } )
			? bindKenBurns( swiperInstanceRef.current )
			: null;
		// Again after a change to the entrance, but not with every letter of a
		// text somebody types. One change can create the slider twice, so what has
		// just begun begins once more.
		const played = playedEntranceRef.current;
		const key = `${ entrance } ${ textEntranceSpeed } ${ deviceType }`;
		if ( played.key !== key ) {
			playedEntranceRef.current = { key, time: Date.now() };
		}
		if ( entrance ) {
			bindTextEntrance( swiperInstanceRef.current, {
				...entranceOptions( entrance, carouselEffect ),
				skipFirst: played.key === key && Date.now() - played.time > 500,
			} );
		}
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

		// Cleanup on unmount or before re-initialization
		return () => {
			unbindPress();
			unbindKenBurns?.();
			unbindProgress?.();
			stopKeeping?.();
			loopingVideosRef.current?.destroy();
			loopingVideosRef.current = null;
			if ( swiperInstanceRef.current ) {
				if ( loopSets ) {
					// The slides are the new ones by now.
					setPlaces( swiperInstanceRef.current, ( { dataset } ) =>
						Number( dataset.place )
					);
				}
				const { el, slides } = swiperInstanceRef.current;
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
		entrance,
		textEntranceSpeed,
		carouselAutoWidth,
		carouselPerColumn,
		carouselPerColumnGap,
		slidesPerStep,
		infiniteLoop,
		rewind,
		centeredSlides,
		centersFew,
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
		hasDynamicBullets,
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
		attributes.unfoldDoors,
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

	/** The corner of the layout Notch follows its texts. */
	useEffect(
		() =>
			swiperContainerRef.current
				? fitNotch( swiperContainerRef.current )
				: undefined,
		[ images, attributes.presetLayout, showCaption, enableSlideButtons ]
	);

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
	 * Go to the slide whose settings were saved, or which was hidden, shown, moved
	 * or copied. After a slide was deleted, to the one in its place.
	 * The slider starts again with the new images and moves the slides, which
	 * takes the focus away. So this has to stay below the effect that starts it.
	 */
	useEffect( () => {
		const changed = changedSlideRef.current;
		changedSlideRef.current = null;
		if ( ! changed ) {
			return;
		}
		const { index, moved, pressed } = changed;
		// One row has started at the slide. Swiper counts more rows in columns.
		if ( rowCount > 1 ) {
			const swiper = swiperInstanceRef.current;
			swiper?.slideTo( columnOf( swiper, index ), 0 );
		}
		let button: HTMLElement | null | undefined = changed.button;
		if ( moved ) {
			// The first and the last slide have one of the two.
			const buttons = videoButtonsRef.current
				.get( index )
				?.parentElement?.querySelectorAll< HTMLElement >(
					'.gslider-image-move-btn'
				);
			button = buttons?.[ moved === 'earlier' ? 0 : buttons.length - 1 ];
		} else if ( pressed ) {
			button = videoButtonsRef.current
				.get( index )
				?.parentElement?.querySelector< HTMLElement >(
					`.gslider-image-${ pressed }-btn`
				);
		} else if ( button && ! button.isConnected ) {
			button = videoButtonsRef.current.get( index );
		}
		button?.focus( { preventScroll: true } );
	}, [ images ] );

	/* Custom Icon Navigation - handled by main useEffect now */

	/**
	 * Link management functions
	 */
	const handleEditLink = (
		index: number,
		currentLink: string | undefined,
		currentTooltip: string | undefined,
		button: HTMLElement
	) => {
		setEditingLink( { index, button } );
		setTempLinkUrl( currentLink || '' );
		setTempTooltipText( currentTooltip || '' );
	};

	const handleSaveLink = () => {
		if ( editingLink !== null ) {
			const updatedimages = images.map( ( image, i ) =>
				i === editingLink.index
					? {
							...image,
							link: tempLinkUrl,
							tooltipText: tempTooltipText,
					  }
					: image
			);
			setAttributes( { images: updatedimages } );
			changedSlideRef.current = editingLink;
			setEditingLink( null );
			setTempLinkUrl( '' );
			setTempTooltipText( '' );
		}
	};

	const handleRemoveLink = () => {
		if ( editingLink !== null ) {
			const updatedimages = images.map( ( image, i ) =>
				i === editingLink.index ? { ...image, link: '' } : image
			);
			setAttributes( { images: updatedimages } );
			changedSlideRef.current = editingLink;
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
	 * Save the tablet and the phone image of a slide
	 *
	 * @param index  Place of the slide.
	 * @param values What the popover holds.
	 */
	const handleSaveDeviceImages = (
		index: number,
		values: SlideDeviceImages
	) => {
		setAttributes( { images: applyDeviceImages( images, index, values ) } );
		changedSlideRef.current = editingDeviceImages;
		setEditingDeviceImages( null );
	};

	/** Not for a click elsewhere, which chose where the focus goes */
	const handleCloseDeviceImages = () => {
		editingDeviceImages?.button.focus();
		setEditingDeviceImages( null );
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

	/**
	 * Save the slides after one was moved, copied or deleted, as one step to undo.
	 * WordPress joins changes in a row to the same attribute.
	 */
	const saveSlides = useCallback(
		( slides: SliderImage[] ) =>
			registry.batch( () => {
				setAttributes( { images: slides } );
				__unstableMarkLastChangeAsPersistent();
			} ),
		[ registry, setAttributes, __unstableMarkLastChangeAsPersistent ]
	);

	/** Save the slides in another order, or after one was copied or deleted */
	const handleReorder: ReorderSlides = useCallback(
		( reordered, moved ) => {
			// What is open belongs to a place, where another slide can be now.
			setEditingLink( null );
			setEditingText( null );
			setEditingButton( null );
			setEditingOverlay( null );
			setEditingVideo( null );
			setEditingDeviceImages( null );
			changedSlideRef.current = moved;
			saveSlides( reordered );
		},
		[ saveSlides ]
	);

	/**
	 * Swap a slide with its neighbour
	 *
	 * @param index Place of the slide.
	 * @param moved Where it goes.
	 */
	const handleMove = ( index: number, moved: 'earlier' | 'later' ) => {
		const target = moved === 'earlier' ? index - 1 : index + 1;
		const reordered = [ ...images ];
		reordered[ index ] = images[ target ];
		reordered[ target ] = images[ index ];
		handleReorder( reordered, { index: target, moved } );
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
						src={ imageUrlOn( item, deviceType ) }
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
						>
							{ captionsTrack( item ) }
						</video>
					) }
				</div>
			);
		}

		if ( isExternalVideo( item ) || isFileVideo( item ) ) {
			return (
				<div className="gslider-embed-video gslider-embed-video-editor">
					<img
						className="gslider-embed-video-poster"
						src={ imageUrlOn( item, deviceType ) }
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
					onClick={ ( e ) => e.preventDefault() }
				>
					<img
						src={ imageUrlOn( item, deviceType ) }
						alt={ altOf( item, 'image', true ) }
						loading={ enableLazyLoad ? 'lazy' : undefined }
					/>
				</a>
			);
		}

		return (
			<img
				src={ imageUrlOn( item, deviceType ) }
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
				<div className="gslider-image-slider-caption has-button">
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
			<div className="gslider-image-slider-caption" aria-live="polite">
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
			editingVideo ||
			editingDeviceImages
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
					attributes={ stored }
					setAttributes={ setAttributes }
					onReorder={ handleReorder }
					onChange={ setShowsPreset }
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
								'Add images to your slider',
								'gslider-blocks'
							),
							instructions: __(
								'Upload images or choose them from your media library.',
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
						onPointerDownCapture={ () => {
							pressPreview();
							setShowsPreset( false );
						} }
						onMouseMove={
							marqueeSets ? handleMouseMove : undefined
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
									data-place={ index }
								>
									<div
										className="gslider-image-slider-content-wrapper"
										ref={ panelRef }
										{ ...( isCurtain && curtainContent ) }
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
													onClick={ () =>
														handleMove(
															index,
															'earlier'
														)
													}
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
													onClick={ () =>
														handleMove(
															index,
															'later'
														)
													}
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
													// The last slide leaves its place to the one before.
													handleReorder(
														updatedimages,
														{
															index: Math.min(
																index,
																updatedimages.length -
																	1
															),
															pressed: 'delete',
														}
													);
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
													handleReorder(
														updatedimages,
														{
															index: index + 1,
															pressed:
																'duplicate',
														}
													);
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
													onClick={ (
														event: MouseEvent< HTMLElement >
													) =>
														handleEditLink(
															index,
															item.link,
															item.tooltipText,
															event.currentTarget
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

											<Button
												icon={
													<ToolbarDeviceImagesIcon />
												}
												className={ `gslider-image-action-btn gslider-image-edit-btn${
													ownsDeviceImage( item )
														? ' is-in-use'
														: ''
												}` }
												onClick={ (
													event: MouseEvent< HTMLElement >
												) =>
													setEditingDeviceImages( {
														index,
														button: event.currentTarget,
													} )
												}
												label={
													ownsDeviceImage( item )
														? __(
																'Device Images (in use)',
																'gslider-blocks'
														  )
														: __(
																'Device Images',
																'gslider-blocks'
														  )
												}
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

										{ editingLink?.index === index && (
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
														{ enableimageLinks &&
															item.link && (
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

										{ editingDeviceImages?.index ===
											index && (
											<DeviceImagesPopover
												item={ item }
												anchor={
													editingDeviceImages.button
												}
												onSave={ ( values ) =>
													handleSaveDeviceImages(
														index,
														values
													)
												}
												onClose={
													handleCloseDeviceImages
												}
												onFocusOutside={ () =>
													setEditingDeviceImages(
														null
													)
												}
											/>
										) }
									</div>
									{ isUnfold( attributes ) &&
										showCaption?.[ deviceType ] &&
										item.caption && (
											<span
												className="gslider-image-slider-door-name"
												aria-hidden="true"
											>
												{ item.caption }
											</span>
										) }
								</div>
							) ) }
							{ copies.map( ( item, index ) => (
								<div
									className={ `swiper-slide ${ COPY_CLASS }` }
									key={ `copy-${ index }` }
									data-swiper-slide-index={
										images.length + index
									}
									data-place={ images.length + index }
									aria-hidden="true"
									// Not `true`: React 18 leaves that out.
									{ ...{ inert: 'true' } }
								>
									<div
										className="gslider-image-slider-content-wrapper"
										{ ...( isCurtain && curtainContent ) }
									>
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
