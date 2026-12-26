import { useBlockProps } from '@wordpress/block-editor';
import renderSVG from '@Utils/savedIcon';
import { getMarqueeClasses } from './marquee';

export default function Save( { attributes } ) {
	const {
		blockId,
		carouselPerColumn,
		carouselPerColumnGap,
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
		enableContinuousMarquee,
		marqueeSpeed,
		marqueePauseOnHover,
	} = attributes;

	const anyMarqueeEnabled = [ 'Desktop', 'Tablet', 'Mobile' ].some(
		( device ) => enableContinuousMarquee?.[ device ]
	);
	// Empty when the marquee is off, so existing markup stays the same
	const marqueeClasses = getMarqueeClasses(
		enableContinuousMarquee,
		marqueePauseOnHover
	);

	/**
	 * Speed and autoplay of a breakpoint.
	 *
	 * @param {string} device Desktop, Tablet or Mobile.
	 * @return {Object} Swiper settings.
	 */
	const getMotion = ( device ) => {
		if ( enableContinuousMarquee?.[ device ] ) {
			return {
				speed: marqueeSpeed?.[ device ] || 5000,
				autoplay: {
					delay: 0,
					waitForTransition: true,
					pauseOnMouseEnter: false,
					disableOnInteraction: false,
					reverseDirection,
				},
			};
		}
		return {
			speed: speed?.[ device ] || 800,
			autoplay: autoplay
				? { delay: autoplayDelay?.[ device ] || 1000 }
				: false,
		};
	};

	const trimmedGlobalClass = globalClass?.trim();

	const blockProps = useBlockProps.save( {
		className: `gslider-logo-carousel-wrapper ${ blockId } ${ navigationArrowPositionType } ${ navigationArrowPosition } ${
			showPagination?.Desktop ||
			showPagination?.Tablet ||
			showPagination?.Mobile
				? 'has-pagination'
				: ''
		}${ marqueeClasses }${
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

	// Configure Swiper settings for frontend rendering
	const swiperSettings = JSON.stringify( {
		// The marquee moves in a line, other effects can not
		effect: anyMarqueeEnabled ? 'slide' : carouselEffect,

		// Responsive breakpoints for Desktop, Tablet, and Mobile
		breakpoints: {
			0: {
				slidesPerView: carouselPerColumn?.Mobile || 1,
				spaceBetween: carouselPerColumnGap?.Mobile || 0,
				...getMotion( 'Mobile' ),
				navigation: { enabled: navigationEnabled.Mobile },
				pagination: { enabled: paginationEnabled.Mobile },
			},
			768: {
				slidesPerView: carouselPerColumn?.Tablet || 2,
				spaceBetween: carouselPerColumnGap?.Tablet ?? 20,
				...getMotion( 'Tablet' ),
				navigation: { enabled: navigationEnabled.Tablet },
				pagination: { enabled: paginationEnabled.Tablet },
			},
			1025: {
				slidesPerView: carouselPerColumn?.Desktop || 2,
				spaceBetween: carouselPerColumnGap?.Desktop ?? 20,
				...getMotion( 'Desktop' ),
				navigation: { enabled: navigationEnabled.Desktop },
				pagination: { enabled: paginationEnabled.Desktop },
			},
		},

		// Common settings
		loop: anyMarqueeEnabled || infiniteLoop,
		autoplay:
			autoplay || anyMarqueeEnabled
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

	return (
		<div { ...blockProps } data-swiper-settings={ swiperSettings }>
			<div className="swiper" role="region" aria-label="Logo Carousel">
				<div className="swiper-wrapper">
					{ logos.map( ( item ) => (
						<div key={ item.id } className={ `swiper-slide` }>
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
										>
											<img
												src={ item.url }
												alt={
													item.alt ||
													`Logo ${
														logos.indexOf( item ) +
														1
													}`
												}
												loading={
													enableLazyLoad
														? 'lazy'
														: undefined
												}
											/>
										</a>
									) : (
										<img
											src={ item.url }
											alt={
												item.alt ||
												`Logo ${
													logos.indexOf( item ) + 1
												}`
											}
											loading={
												enableLazyLoad
													? 'lazy'
													: undefined
											}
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
								className="swiper-pagination swiper-pagination-logo-carousel"
								aria-label="Carousel pagination"
							></div>
						</>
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
