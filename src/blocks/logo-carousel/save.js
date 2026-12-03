import { useBlockProps } from '@wordpress/block-editor';
import { __ } from '@wordpress/i18n';
import renderSVG from '@Components/icon-picker/components/icon-picker/controls/renderIcon';
import {
	isDualRowLayout,
	splitLogosIntoRows,
	getLoopSafeSlides,
} from './dual-row';

export default function Save( { attributes } ) {
	const {
		blockId,
		carouselPerColumn,
		carouselPerColumnGap,
		layoutRows,
		speed,
		autoplay,
		autoplayDelay,
		infiniteLoop,
		allowTouchMove,
		pauseOnHover,
		stopOnLastSlide,
		reverseDirection,
		carouselEffect,
		mousewheelControl,
		keyboardNavigation,
		paginationType,
		dynamicBullets,

		logos,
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

		enableLogoLinks,
		showTooltip,
		logoLinkTarget,
		logoLinkRel,
		logoLinkHoverEffect,
		enableLazyLoad,
	} = attributes;

	const trimmedGlobalClass = globalClass?.trim();
	const isDualRow = isDualRowLayout( layoutRows );
	const hasPaginationClass =
		showPagination?.Desktop ||
		showPagination?.Tablet ||
		showPagination?.Mobile
			? 'has-pagination'
			: '';
	const layoutClass = isDualRow ? 'has-two-rows' : hasPaginationClass;
	const positionClasses = isDualRow
		? ''
		: `${ navigationArrowPositionType } ${ navigationArrowPosition }`;

	const blockProps = useBlockProps.save( {
		className: `gslider-logo-carousel-wrapper ${ blockId }${
			positionClasses ? ` ${ positionClasses }` : ''
		} ${ layoutClass }${
			trimmedGlobalClass ? ` ${ trimmedGlobalClass }` : ''
		}`,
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
		! isDualRow &&
		( navigationEnabled.Mobile ||
			navigationEnabled.Tablet ||
			navigationEnabled.Desktop );

	const paginationEnabled = {
		Mobile: !! showPagination?.Mobile,
		Tablet: !! showPagination?.Tablet,
		Desktop: !! showPagination?.Desktop,
	};
	const anyPaginationEnabled =
		! isDualRow &&
		( paginationEnabled.Mobile ||
			paginationEnabled.Tablet ||
			paginationEnabled.Desktop );

	// Configure Swiper settings for frontend rendering
	const swiperSettings = JSON.stringify( {
		effect: carouselEffect,

		// Responsive breakpoints for Desktop, Tablet, and Mobile
		breakpoints: {
			0: {
				slidesPerView: carouselPerColumn?.Mobile || 1,
				spaceBetween: carouselPerColumnGap?.Mobile || 0,
				speed: speed?.Mobile || 800,
				autoplay: autoplay
					? {
							delay: autoplayDelay?.Mobile || 1000,
					  }
					: false,
				navigation: { enabled: navigationEnabled.Mobile },
				pagination: { enabled: paginationEnabled.Mobile },
			},
			768: {
				slidesPerView: carouselPerColumn?.Tablet || 2,
				spaceBetween: carouselPerColumnGap?.Tablet ?? 20,
				speed: speed?.Tablet || 800,
				autoplay: autoplay
					? {
							delay: autoplayDelay?.Tablet || 1000,
					  }
					: false,
				navigation: { enabled: navigationEnabled.Tablet },
				pagination: { enabled: paginationEnabled.Tablet },
			},
			1025: {
				slidesPerView: carouselPerColumn?.Desktop || 2,
				spaceBetween: carouselPerColumnGap?.Desktop ?? 20,
				speed: speed?.Desktop || 800,
				autoplay: autoplay
					? {
							delay: autoplayDelay?.Desktop || 1000,
					  }
					: false,
				navigation: { enabled: navigationEnabled.Desktop },
				pagination: { enabled: paginationEnabled.Desktop },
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
		mousewheel: mousewheelControl,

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
				? `.${ blockId } .swiper-pagination-logo-carousel`
				: '.swiper-pagination-logo-carousel',
			type: paginationType,
			dynamicBullets:
				paginationType === 'bullets' ? dynamicBullets : false,
			clickable: true,
		},
	} );

	/**
	 * Serialize settings for one independent two-row Swiper track.
	 *
	 * Both rows move continuously, so navigation, pagination, keyboard and
	 * mousewheel controls are not emitted. Row two uses the opposite direction.
	 *
	 * @param {number} rowIndex Zero-based row index.
	 * @return {string} Serialized Swiper settings.
	 */
	const getDualRowSettings = ( rowIndex ) =>
		JSON.stringify( {
			effect: 'slide',
			loop: true,
			allowTouchMove,
			autoplay: {
				delay: 0,
				waitForTransition: true,
				disableOnInteraction: false,
				pauseOnMouseEnter: pauseOnHover,
				reverseDirection:
					rowIndex === 0 ? !! reverseDirection : ! reverseDirection,
			},
			breakpoints: {
				0: {
					slidesPerView: carouselPerColumn?.Mobile || 1,
					spaceBetween: carouselPerColumnGap?.Mobile || 0,
					speed: speed?.Mobile || 800,
				},
				768: {
					slidesPerView: carouselPerColumn?.Tablet || 2,
					spaceBetween: carouselPerColumnGap?.Tablet ?? 20,
					speed: speed?.Tablet || 800,
				},
				1025: {
					slidesPerView: carouselPerColumn?.Desktop || 2,
					spaceBetween: carouselPerColumnGap?.Desktop ?? 20,
					speed: speed?.Desktop || 800,
				},
			},
		} );

	/**
	 * Render a logo slide once for both single and two-row layouts.
	 *
	 * @param {Object}  item            Logo data.
	 * @param {string}  slideKey        Unique React key, including loop copies.
	 * @param {boolean} isLoopDuplicate True for repeated loop-safety copies.
	 * @return {Object} Slide element.
	 */
	const renderSlide = ( item, slideKey, isLoopDuplicate = false ) => (
		<div
			key={ slideKey }
			className={ `swiper-slide` }
			aria-hidden={ isLoopDuplicate || undefined }
		>
			<div className="gslider-logo-carousel-content-wrapper">
				<div
					className="gslider-logo-item"
					data-hover-effect={ logoLinkHoverEffect }
				>
					{ enableLogoLinks && item.link ? (
						<a
							href={ item.link }
							target={ logoLinkTarget }
							rel={ logoLinkRel }
							className="gslider-logo-link"
							tabIndex={ isLoopDuplicate ? -1 : undefined }
						>
							<img
								src={ item.url }
								alt={
									item.alt ||
									`Logo ${ logos.indexOf( item ) + 1 }`
								}
								loading={ enableLazyLoad ? 'lazy' : undefined }
							/>
						</a>
					) : (
						<img
							src={ item.url }
							alt={
								item.alt ||
								`Logo ${ logos.indexOf( item ) + 1 }`
							}
							loading={ enableLazyLoad ? 'lazy' : undefined }
						/>
					) }
					{ showTooltip && item.tooltipText && (
						<div className="gslider-logo-tooltip">
							{ item.tooltipText }
						</div>
					) }
				</div>
				{ anyCaptionEnabled && item.caption ? (
					<div
						className="gslider-logo-carousel-caption"
						aria-live="polite"
					>
						{ item.caption }
					</div>
				) : null }
			</div>
		</div>
	);

	const dualRows = isDualRow ? splitLogosIntoRows( logos ) : [];

	return (
		<div
			{ ...blockProps }
			{ ...( isDualRow
				? {}
				: { 'data-swiper-settings': swiperSettings } ) }
		>
			{ isDualRow &&
				dualRows.map( ( rowLogos, rowIndex ) =>
					rowLogos.length ? (
						<div
							key={ rowIndex }
							className="swiper"
							role="region"
							aria-label={
								rowIndex === 0
									? __(
											'Logo Carousel Row 1',
											'gslider-blocks'
									  )
									: __(
											'Logo Carousel Row 2',
											'gslider-blocks'
									  )
							}
							data-swiper-settings={ getDualRowSettings(
								rowIndex
							) }
						>
							<div className="swiper-wrapper">
								{ getLoopSafeSlides(
									rowLogos,
									carouselPerColumn
								).map( ( { logo, key }, slideIndex ) =>
									renderSlide(
										logo,
										key,
										slideIndex >= rowLogos.length
									)
								) }
							</div>
						</div>
					) : null
				) }
			{ ! isDualRow && (
				<div
					className="swiper"
					role="region"
					aria-label="Logo Carousel"
				>
					<div className="swiper-wrapper">
						{ logos.map( ( item ) =>
							renderSlide( item, item.id )
						) }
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
									{ navigationArrowsIconLeftAlign ===
										'image' &&
									navigationArrowsIconLeftImageUrl ? (
										<img
											src={
												navigationArrowsIconLeftImageUrl
											}
											alt={
												navigationArrowsIconLeftImageAlt
											}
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
									{ navigationArrowsIconRightAlign ===
										'image' &&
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
									className="swiper-pagination swiper-pagination-logo-carousel"
									aria-label="Carousel pagination"
								></div>
							</>
						) }
				</div>
			) }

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
						className={ `swiper-pagination swiper-pagination-logo-carousel${
							blockId ? ` swiper-pagination-${ blockId }` : ''
						}` }
						aria-label="Carousel pagination"
					></div>
				</>
			) }
		</div>
	);
}
