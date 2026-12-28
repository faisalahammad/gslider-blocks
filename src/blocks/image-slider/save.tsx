import { useBlockProps } from '@wordpress/block-editor';
import { autoWidthClasses, autoWidthOf, perViewFor } from '@Carousel/autoWidth';
import { resolveAlt } from '@Carousel/imageAlt';
import { marqueeSpeedOf } from '@Carousel/marquee';
import { gridFor } from '@Carousel/rows';
import { cleanSlideHash } from '@Carousel/slideHash';
import PlayPauseButton from '@Carousel/PlayPauseButton';
import { slidesPerGroup, stepsOf } from '@Carousel/slidesPerStep';
import renderSVG from '@Utils/savedIcon';
import captionClasses from './captionClasses';
import { captionsData, captionsTrack } from './captionsFile';
import { CURTAIN, CURTAIN_CLASS } from './curtain';
import { RISE, RISE_CLASS } from './rise';
import { SLICES, SLICES_CLASS } from './slices';
import { splitClasses } from './captionSplit';
import { withDeviceImages } from './deviceImages';
import { hasImageOverlay, slideOverlayClass } from './imageOverlay';
import { lightboxOptionsToSave } from './lightboxOptions';
import { centersFewSlides } from './fewSlides';
import { FILL_LOOP, fillsLoop } from './fillLoop';
import { isMarquee, withMarquee } from './marquee';
import { NAMES, namesClass, withNames } from './names';
import { showsPlayPause } from './playPause';
import presetClass from './presetClass';
import { FREE_DRAG, usesFreeDrag } from './freeDrag';
import showsProgressLine from './progressLine';
import { slideRows, withRows } from './rows';
import { effectToSave, showsSingleSlide } from './slideEffect';
import { hasSlowZoom } from './slowZoom';
import { textEntranceClasses } from './textEntrance';
import slideButton from './slideButton';
import slideKey from './slideKey';
import { sideThumbs, sideThumbsClasses } from './thumbnailSide';
import renderThumbnailStrip from './thumbnailStrip';
import {
	hasBackgroundVideo,
	isBackgroundVideo,
	isFileVideo,
} from './videoFile';
import { RING, RING_CLASS } from './ring';
import { LINEUP, LINEUP_CLASS } from './lineup';
import { MOSAIC, MOSAIC_CLASS, withMosaic } from './mosaic';
import { TAPER, TAPER_CLASS, withTaper } from './taper';
import { isUnfold, withUnfold } from './unfold';
import { isVertical, verticalClasses, withVertical } from './vertical';
import visibleSlides from './visibleSlides';
import type { Device, SaveProps, SliderImage } from './types';

// Same strict ID shapes view.js accepts, a tampered ID renders the plain image instead of a dead facade
const VIDEO_ID_PATTERNS: Record< string, RegExp > = {
	youtube: /^[\w-]{11}$/,
	vimeo: /^\d+(\/[\da-f]+)?$/,
};

// A slide plays an external video only when a provider ID was parsed and saved
const isExternalVideo = ( item: SliderImage ) =>
	( item.videoSource === 'youtube' || item.videoSource === 'vimeo' ) &&
	!! item.videoExternalId &&
	VIDEO_ID_PATTERNS[ item.videoSource ].test( item.videoExternalId );

// A video that waits for a click. A looping one is saved as an image with the
// video over it.
const isVideo = ( item: SliderImage ) =>
	isExternalVideo( item ) ||
	( isFileVideo( item ) && ! isBackgroundVideo( item ) );

export default function Save( { attributes: stored }: SaveProps ) {
	const chosen = withUnfold( stored );
	const vertical = isVertical( chosen );
	const attributes = withNames(
		withTaper(
			withMosaic( withRows( withVertical( withMarquee( chosen ) ) ) )
		)
	);
	const rows = slideRows( attributes );
	const centersFew = centersFewSlides( chosen );
	const {
		blockId,
		carouselAutoWidth,
		carouselPerColumn,
		carouselPerColumnGap,
		slidesPerStep,
		speed,
		autoplay,
		autoplayDelay,
		autoplayProgressPosition,
		infiniteLoop,
		rewind,
		centeredSlides,
		allowTouchMove,
		pauseOnHover,
		stopOnLastSlide,
		reverseDirection,
		carouselEffect,
		cardsSlideShadows,
		creativeTransitionStyle,
		mousewheelControl,
		keyboardNavigation,
		enableHashNavigation,
		paginationType,
		dynamicBullets,

		images,
		showCaption,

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
		enableLightbox,
		enableBackgroundVideo,
		backgroundVideoSaveData,
		showTooltip,
		imageLinkTarget,
		imageLinkRel,
		imageLinkHoverEffect,
		enableLazyLoad,
		enableRandomOrder,
	} = attributes;

	const shownImages = visibleSlides( images );
	const hasSlides = shownImages.length > 0;
	// Not without slides: the server gives no other slider the early image then.
	const isShuffled = enableRandomOrder && hasSlides;

	const marqueeSpeed =
		isMarquee( attributes ) && marqueeSpeedOf( attributes.marqueeSpeed );

	const trimmedGlobalClass = globalClass?.trim();

	const autoWidth = autoWidthOf( carouselAutoWidth );
	const effect = effectToSave( carouselEffect, !! autoWidth );

	// The same slides in the same order as below.
	const thumbnailStrip = renderThumbnailStrip(
		attributes,
		shownImages,
		isVideo
	);

	const blockProps = useBlockProps.save( {
		className: `gslider-image-slider-wrapper ${ blockId } ${ navigationArrowPositionType } ${ navigationArrowPosition } ${
			showPagination?.Desktop ||
			showPagination?.Tablet ||
			showPagination?.Mobile
				? 'has-pagination'
				: ''
		}${
			trimmedGlobalClass ? ` ${ trimmedGlobalClass }` : ''
		}${ captionClasses( attributes ) }${
			thumbnailStrip ? ' has-thumb-strip' : ''
		}${
			hasSlowZoom( attributes ) ? ' has-ken-burns' : ''
		}${ textEntranceClasses( chosen ) }${ autoWidthClasses( autoWidth ) }${
			isMarquee( attributes ) ? ' is-mode-marquee' : ''
		}${ verticalClasses( chosen ) }${
			hasImageOverlay( attributes ) ? ' has-image-overlay' : ''
		}${ rows ? ' has-rows' : '' }${
			thumbnailStrip ? sideThumbsClasses( sideThumbs( attributes ) ) : ''
		}${ splitClasses( attributes ) }${
			centersFew ? ' has-few-centered' : ''
		}${ fillsLoop( attributes ) ? ` ${ FILL_LOOP }` : '' }${
			isUnfold( attributes ) ? ' is-mode-unfold' : ''
		}${ effect === RING ? ` ${ RING_CLASS }` : '' }${
			effect === LINEUP ? ` ${ LINEUP_CLASS }` : ''
		}${ effect === MOSAIC ? ` ${ MOSAIC_CLASS }` : '' }${
			effect === TAPER ? ` ${ TAPER_CLASS }` : ''
		}${ effect === CURTAIN ? ` ${ CURTAIN_CLASS }` : '' }${
			effect === RISE && showsSingleSlide( RISE, carouselPerColumn )
				? ` ${ RISE_CLASS }`
				: ''
		}${
			effect === SLICES && showsSingleSlide( SLICES, carouselPerColumn )
				? ` ${ SLICES_CLASS }`
				: ''
		}${ namesClass( attributes ) }${ presetClass( chosen ) }`,
		...( globalID ? { id: globalID } : {} ),
	} );

	const captionEnabled = {
		Mobile: !! showCaption?.Mobile,
		Tablet: !! showCaption?.Tablet,
		Desktop: !! showCaption?.Desktop,
	};
	const anyCaptionEnabled =
		captionEnabled.Mobile ||
		captionEnabled.Tablet ||
		captionEnabled.Desktop;

	const navigationEnabled = {
		Mobile: !! showNavigation?.Mobile,
		Tablet: !! showNavigation?.Tablet,
		Desktop: !! showNavigation?.Desktop,
	};
	const anyNavigationEnabled =
		navigationEnabled.Mobile ||
		navigationEnabled.Tablet ||
		navigationEnabled.Desktop;

	const paginationEnabled = {
		Mobile: !! showPagination?.Mobile,
		Tablet: !! showPagination?.Tablet,
		Desktop: !! showPagination?.Desktop,
	};
	const anyPaginationEnabled =
		paginationEnabled.Mobile ||
		paginationEnabled.Tablet ||
		paginationEnabled.Desktop;

	// Only output the attribute when enabled, so markup of existing blocks stays the same
	const lightboxDevices = [ 'Desktop', 'Tablet', 'Mobile' ]
		.filter( ( device ) => enableLightbox?.[ device as Device ] === true )
		.join( ' ' );

	// Only with an image that opens it, and with a choice that is not the default.
	const lightboxOptions =
		lightboxDevices &&
		shownImages.some(
			( item ) => ! isVideo( item ) && ! isBackgroundVideo( item )
		) &&
		lightboxOptionsToSave( attributes );

	// Printed only with a looping video, and only when it is not the default.
	const hasLoopingVideo = hasBackgroundVideo( images );
	const videoDevices = [ 'Desktop', 'Tablet', 'Mobile' ].filter(
		( device ) => enableBackgroundVideo?.[ device as Device ] !== false
	);

	// Save custom links only when some devices have the lightbox off, so view.js can open them there
	const linkOnLightboxOff =
		enableimageLinks &&
		lightboxDevices &&
		lightboxDevices !== 'Desktop Tablet Mobile';

	// A centred slider moves one slide.
	const steps = centeredSlides ? null : stepsOf( slidesPerStep );
	const stepOf = ( device: Device, columns: string | number ) =>
		steps && { slidesPerGroup: slidesPerGroup( steps[ device ], columns ) };

	const perView = {
		Mobile: perViewFor(
			autoWidth,
			'Mobile',
			carouselPerColumn?.Mobile || 1
		),
		Tablet: perViewFor(
			autoWidth,
			'Tablet',
			carouselPerColumn?.Tablet || 2
		),
		Desktop: perViewFor(
			autoWidth,
			'Desktop',
			carouselPerColumn?.Desktop || 2
		),
	};

	// Configure Swiper settings for frontend rendering
	const swiperSettings = JSON.stringify( {
		effect,

		// Responsive breakpoints for Desktop, Tablet, and Mobile
		breakpoints: {
			0: {
				slidesPerView: perView.Mobile,
				spaceBetween: carouselPerColumnGap?.Mobile || 0,
				speed: speed?.Mobile || 800,
				autoplay: autoplay
					? {
							delay: autoplayDelay?.Mobile || 1000,
					  }
					: false,
				navigation: { enabled: navigationEnabled.Mobile },
				pagination: { enabled: paginationEnabled.Mobile },
				...stepOf( 'Mobile', perView.Mobile ),
				...gridFor( rows, 'Mobile' ),
			},
			768: {
				slidesPerView: perView.Tablet,
				spaceBetween: carouselPerColumnGap?.Tablet ?? 20,
				speed: speed?.Tablet || 800,
				autoplay: autoplay
					? {
							delay: autoplayDelay?.Tablet || 1000,
					  }
					: false,
				navigation: { enabled: navigationEnabled.Tablet },
				pagination: { enabled: paginationEnabled.Tablet },
				...stepOf( 'Tablet', perView.Tablet ),
				...gridFor( rows, 'Tablet' ),
			},
			1025: {
				slidesPerView: perView.Desktop,
				spaceBetween: carouselPerColumnGap?.Desktop ?? 20,
				speed: speed?.Desktop || 800,
				autoplay: autoplay
					? {
							delay: autoplayDelay?.Desktop || 1000,
					  }
					: false,
				navigation: { enabled: navigationEnabled.Desktop },
				pagination: { enabled: paginationEnabled.Desktop },
				...stepOf( 'Desktop', perView.Desktop ),
				...gridFor( rows, 'Desktop' ),
			},
		},

		// Common settings
		loop: infiniteLoop,
		autoplay: autoplay
			? {
					pauseOnMouseEnter: pauseOnHover,
					disableOnInteraction: false,
					stopOnLastSlide,
					reverseDirection,
			  }
			: false,
		allowTouchMove,
		// The page scrolls on at the first and the last slide.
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

		navigation: {
			enabled: anyNavigationEnabled,
			nextEl: '.swiper-button-next',
			prevEl: '.swiper-button-prev',
		},

		pagination: {
			enabled: anyPaginationEnabled,
			// Patterns keep blockId empty, so fall back to an unscoped selector.
			el: blockId
				? `.${ blockId } .swiper-pagination-image-slider`
				: '.swiper-pagination-image-slider',
			type: paginationType === NAMES ? 'bullets' : paginationType,
			dynamicBullets:
				paginationType === 'bullets' ? dynamicBullets : false,
			clickable: true,
			// Of the bar's two places the one along the top.
			...( vertical && { progressbarOpposite: true } ),
		},

		// Last and only when set, so markup of existing blocks stays the same.
		...( centeredSlides && { centeredSlides: true } ),
		// Swiper takes one of the two.
		...( rewind && ! infiniteLoop && { rewind: true } ),
		...( effect === 'cards' && {
			cardsEffect: { slideShadows: cardsSlideShadows },
		} ),
		...( usesFreeDrag( attributes ) && FREE_DRAG ),
		...( vertical && {
			direction: 'vertical',
			touchReleaseOnEdges: true,
		} ),
		...( centersFew && { centerInsufficientSlides: true } ),
	} );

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
	) =>
		resolveAlt( {
			alt: item.alt,
			decorative: item.altDecorative,
			linked,
			fallback: `${ kind } ${ shownImages.indexOf( item ) + 1 }`,
		} );

	/**
	 * Render the saved media of one slide: the looping video, the embed facade,
	 * the lightbox link, or the plain image the block writes.
	 * @param item The slide's own item.
	 * @return The element saved for it.
	 */
	const renderItemMedia = ( item: SliderImage ) => {
		if ( isBackgroundVideo( item ) ) {
			return (
				<div className="gslider-autoplay-video-box">
					{ withDeviceImages(
						item,
						<img
							src={ item.url }
							alt={ altOf( item, 'image', false ) }
							loading={ enableLazyLoad ? 'lazy' : undefined }
						/>
					) }
					{ /* view.js plays it */ }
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
				</div>
			);
		}

		if ( isVideo( item ) ) {
			return (
				<div
					className="gslider-embed-video"
					data-embed-type={ item.videoSource }
					data-embed-id={
						item.videoSource === 'file'
							? item.videoFileUrl
							: item.videoExternalId
					}
					{ ...captionsData( item ) }
				>
					{ /* Facade only, view.js loads the player on play click */ }
					{ withDeviceImages(
						item,
						<img
							className="gslider-embed-video-poster"
							src={ item.url }
							alt={ altOf( item, 'video', false ) }
							loading={ enableLazyLoad ? 'lazy' : undefined }
						/>
					) }
					<button
						type="button"
						className="gslider-embed-video-play"
						aria-label="Play video"
					></button>
				</div>
			);
		}

		if ( lightboxDevices ) {
			return (
				<a
					href={ item.url }
					data-fslightbox={ blockId }
					data-caption={ item.caption }
					className="gslider-image-link"
					{ ...( linkOnLightboxOff &&
						item.link && {
							'data-image-link': item.link,
							'data-image-link-target': imageLinkTarget,
							'data-image-link-rel': imageLinkRel,
						} ) }
				>
					{ withDeviceImages(
						item,
						<img
							src={ item.url }
							alt={ altOf( item, 'image', true ) }
							loading={ enableLazyLoad ? 'lazy' : undefined }
						/>
					) }
				</a>
			);
		}

		return (
			<>
				{ enableimageLinks && item.link ? (
					<a
						href={ item.link }
						target={ imageLinkTarget }
						rel={ imageLinkRel }
						className="gslider-image-link"
					>
						{ withDeviceImages(
							item,
							<img
								src={ item.url }
								alt={ altOf( item, 'image', true ) }
								loading={ enableLazyLoad ? 'lazy' : undefined }
							/>
						) }
					</a>
				) : (
					withDeviceImages(
						item,
						<img
							src={ item.url }
							alt={ altOf( item, 'image', false ) }
							loading={ enableLazyLoad ? 'lazy' : undefined }
						/>
					)
				) }
			</>
		);
	};

	/**
	 * Render the caption box of one slide. One with a button is not `aria-live`:
	 * a screen reader would read the link out with every slide.
	 * @param item The slide's own item.
	 * @return The box, or null for a slide without a caption and a button.
	 */
	const renderCaption = ( item: SliderImage ) => {
		const caption = anyCaptionEnabled && item.caption;
		const button = slideButton( attributes, item );
		if ( button ) {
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
							{ ...button.link }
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

	return (
		<div
			{ ...blockProps }
			data-swiper-settings={ swiperSettings }
			{ ...( lightboxDevices && {
				'data-slide-lightbox': lightboxDevices,
			} ) }
			{ ...( lightboxOptions && {
				'data-lightbox-options': lightboxOptions,
			} ) }
			{ ...( hasLoopingVideo &&
				videoDevices.length < 3 && {
					'data-autoplay-video-devices': videoDevices.join( ' ' ),
				} ) }
			{ ...( hasLoopingVideo &&
				backgroundVideoSaveData === false && {
					'data-autoplay-video-save-data': 'ignore',
				} ) }
			{ ...( effect === 'creative' && {
				'data-transition-style': creativeTransitionStyle,
			} ) }
			{ ...( isShuffled && { 'data-random-order': 'true' } ) }
			{ ...( marqueeSpeed && {
				'data-marquee-speed': `${ marqueeSpeed.Desktop } ${ marqueeSpeed.Tablet } ${ marqueeSpeed.Mobile }`,
			} ) }
		>
			<div className="swiper" role="region" aria-label="Image Slider">
				{ hasSlides && showsPlayPause( attributes ) && (
					<PlayPauseButton />
				) }
				<div className="swiper-wrapper">
					{ shownImages.map( ( item, index ) => (
						<div
							key={ slideKey( item, index ) }
							className={ `swiper-slide` }
							data-hash={
								( enableHashNavigation &&
									cleanSlideHash( item.slideHash ) ) ||
								undefined
							}
						>
							<div className="gslider-image-slider-content-wrapper">
								<div
									className={ `gslider-image-item${ slideOverlayClass(
										images,
										item
									) }` }
									data-hover-effect={ imageLinkHoverEffect }
								>
									{ renderItemMedia( item ) }
									{ showTooltip && item.tooltipText && (
										<div className="gslider-image-tooltip">
											{ item.tooltipText }
										</div>
									) }
								</div>
								{ renderCaption( item ) }
							</div>
							{ isUnfold( attributes ) &&
								anyCaptionEnabled &&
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
				</div>
				{ anyNavigationEnabled &&
					! navigationArrowsIconSwitcher &&
					navigationArrowPositionType === 'inside' && (
						<>
							<div
								className={ `gslider-navigation-default-icon-wrapper ${ navigationArrowPositionType } ${ navigationArrowPosition }` }
							>
								<div
									className="swiper-button-prev"
									role="button"
									tabIndex={ 0 }
									aria-label="Previous slide"
								></div>
								<div
									className="swiper-button-next"
									role="button"
									tabIndex={ 0 }
									aria-label="Next slide"
								></div>
							</div>
						</>
					) }

				{ anyNavigationEnabled &&
					navigationArrowsIconSwitcher &&
					navigationArrowPositionType === 'inside' && (
						<div
							className={ `gslider-navigation-custom-icon-wrapper ${ navigationArrowPositionType } ${ navigationArrowPosition }` }
						>
							<div
								className="swiper-button-prev"
								role="button"
								tabIndex={ 0 }
								aria-label="Previous slide"
							>
								{ navigationArrowsIconLeftAlign === 'image' &&
								navigationArrowsIconLeftImageUrl ? (
									<img
										src={ navigationArrowsIconLeftImageUrl }
										alt={ navigationArrowsIconLeftImageAlt }
									/>
								) : (
									renderSVG( navigationArrowsIconLeft )
								) }
							</div>
							<div
								className="swiper-button-next"
								role="button"
								tabIndex={ 0 }
								aria-label="Next slide"
							>
								{ navigationArrowsIconRightAlign === 'image' &&
								navigationArrowsIconRightImageUrl ? (
									<img
										src={
											navigationArrowsIconRightImageUrl
										}
										alt={
											navigationArrowsIconRightImageAlt
										}
									/>
								) : (
									renderSVG( navigationArrowsIconRight )
								) }
							</div>
						</div>
					) }

				{ anyPaginationEnabled &&
					paginationPositionType === 'inside' && (
						<>
							<div
								className="swiper-pagination swiper-pagination-image-slider"
								aria-label="Carousel pagination"
							></div>
						</>
					) }

				{ hasSlides && showsProgressLine( attributes ) && (
					<div
						className={ `gslider-autoplay-progress position-${ autoplayProgressPosition }` }
						aria-hidden="true"
					>
						<span className="gslider-autoplay-progress-fill"></span>
					</div>
				) }
			</div>

			{ anyNavigationEnabled &&
				! navigationArrowsIconSwitcher &&
				navigationArrowPositionType === 'outside' && (
					<>
						<div
							className={ `gslider-navigation-default-icon-wrapper ${ navigationArrowPositionType } ${ navigationArrowPosition }` }
						>
							<div
								className="swiper-button-prev"
								role="button"
								tabIndex={ 0 }
								aria-label="Previous slide"
							></div>
							<div
								className="swiper-button-next"
								role="button"
								tabIndex={ 0 }
								aria-label="Next slide"
							></div>
						</div>
					</>
				) }

			{ anyNavigationEnabled &&
				navigationArrowsIconSwitcher &&
				navigationArrowPositionType === 'outside' && (
					<div
						className={ `gslider-navigation-custom-icon-wrapper ${ navigationArrowPositionType } ${ navigationArrowPosition }` }
					>
						<div
							className="swiper-button-prev"
							role="button"
							tabIndex={ 0 }
							aria-label="Previous slide"
						>
							{ navigationArrowsIconLeftAlign === 'image' &&
							navigationArrowsIconLeftImageUrl ? (
								<img
									src={ navigationArrowsIconLeftImageUrl }
									alt={ navigationArrowsIconLeftImageAlt }
								/>
							) : (
								renderSVG( navigationArrowsIconLeft )
							) }
						</div>
						<div
							className="swiper-button-next"
							role="button"
							tabIndex={ 0 }
							aria-label="Next slide"
						>
							{ navigationArrowsIconRightAlign === 'image' &&
							navigationArrowsIconRightImageUrl ? (
								<img
									src={ navigationArrowsIconRightImageUrl }
									alt={ navigationArrowsIconRightImageAlt }
								/>
							) : (
								renderSVG( navigationArrowsIconRight )
							) }
						</div>
					</div>
				) }

			{ anyPaginationEnabled && paginationPositionType === 'outside' && (
				<>
					<div
						className={ `swiper-pagination swiper-pagination-image-slider${
							blockId ? ` swiper-pagination-${ blockId }` : ''
						}` }
						aria-label="Carousel pagination"
					></div>
				</>
			) }

			{ thumbnailStrip }
		</div>
	);
}
