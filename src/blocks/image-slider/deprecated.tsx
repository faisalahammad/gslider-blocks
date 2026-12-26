/* eslint-disable @typescript-eslint/no-unused-vars, camelcase, @typescript-eslint/no-shadow, object-shorthand */
import { withNoopener, withoutAttributes } from '@Utils/filteredSave';
import renderSVG, { withIconlessVersions } from '@Utils/savedIcon';
import { useBlockProps } from '@wordpress/block-editor';
import attributes from './attributes';
import metadata from './block.json';
import currentSave from './save';
import type {
	Device,
	LegacyAttributes,
	LegacySaveProps,
	SaveProps,
} from './types';

// Before 1.2.2 enableLightbox was one boolean for all devices
const legacyAttributes = {
	...attributes,
	enableLightbox: {
		type: 'boolean',
		default: false,
	},
};

/**
 * Turn the old boolean lightbox setting into the responsive object.
 *
 * @param attributes - Attributes parsed with the old schema.
 * @return Attributes for the current schema.
 */
const migrateLightbox = ( attributes: LegacyAttributes ) => {
	const enabled = attributes.enableLightbox === true;

	return {
		...attributes,
		enableLightbox: {
			Desktop: enabled,
			Tablet: enabled,
			Mobile: enabled,
		},
	};
};

/**
 * Keep the gap the page shows. Up to 1.2.0 save() printed a gap of 0 or an
 * empty one as 20 on desktops and tablets, but never wrote the 20 down.
 *
 * @param attributes - Attributes parsed with the old schema.
 * @return Attributes for the current schema.
 */
const migrateGapAndLightbox = ( attributes: LegacyAttributes ) => {
	const { carouselPerColumnGap } = attributes;

	return migrateLightbox( {
		...attributes,
		carouselPerColumnGap: {
			...carouselPerColumnGap,
			Desktop: carouselPerColumnGap?.Desktop || 20,
			Tablet: carouselPerColumnGap?.Tablet || 20,
		},
	} );
};

/**
 * What the versions up to v1_2_0 read their content with.
 *
 * Every release printed the class of the block and offered the wide widths.
 * `className` is off all the same, so content without that class stays valid.
 * Where the class is there, the editor takes it for one the user typed, and
 * `withoutBlockClass()` takes it out again.
 */
const oldSupports = {
	html: false,
	className: false,
	align: [ 'wide', 'full' ],
};

const BLOCK_CLASS = 'wp-block-gslider-blocks-image-slider';

/**
 * Add a step to a migration that keeps the class of the block out of the
 * "Additional CSS class(es)" field. Classes of the user stay.
 *
 * @param migrate - Migration of a version.
 * @return Migration with that step.
 */
const withoutBlockClass =
	( migrate: typeof migrateLightbox ) => ( attributes: LegacyAttributes ) => {
		const { className = '', ...migrated } = migrate( attributes );
		const typed = className
			.split( /\s+/ )
			.filter( ( name ) => name && name !== BLOCK_CLASS )
			.join( ' ' );

		return typed ? { ...migrated, className: typed } : migrated;
	};

const v1_1_5 = {
	attributes: legacyAttributes,
	migrate: withoutBlockClass( migrateGapAndLightbox ),
	supports: oldSupports,
	save( { attributes }: LegacySaveProps ) {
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
			showTooltip,
			imageLinkTarget,
			imageLinkRel,
			imageLinkHoverEffect,
			enableLazyLoad,
		} = attributes;

		const blockProps = useBlockProps.save( {
			className: `gslider-image-slider-wrapper ${ blockId } ${ navigationArrowPositionType } ${ navigationArrowPosition } ${
				showPagination ? 'has-pagination' : ''
			}`,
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

		const swiperSettings = JSON.stringify( {
			effect: carouselEffect,
			breakpoints: {
				0: {
					slidesPerView: carouselPerColumn?.Mobile || 1,
					spaceBetween: carouselPerColumnGap?.Mobile || 0,
					speed: speed?.Mobile || 800,
					autoplay: autoplay
						? { delay: autoplayDelay?.Mobile || 1000 }
						: false,
					navigation: { enabled: navigationEnabled.Mobile },
					pagination: { enabled: paginationEnabled.Mobile },
				},
				768: {
					slidesPerView: carouselPerColumn?.Tablet || 2,
					spaceBetween: carouselPerColumnGap?.Tablet || 20,
					speed: speed?.Tablet || 800,
					autoplay: autoplay
						? { delay: autoplayDelay?.Tablet || 1000 }
						: false,
					navigation: { enabled: navigationEnabled.Tablet },
					pagination: { enabled: paginationEnabled.Tablet },
				},
				1025: {
					slidesPerView: carouselPerColumn?.Desktop || 2,
					spaceBetween: carouselPerColumnGap?.Desktop || 20,
					speed: speed?.Desktop || 800,
					autoplay: autoplay
						? { delay: autoplayDelay?.Desktop || 1000 }
						: false,
					navigation: { enabled: navigationEnabled.Desktop },
					pagination: { enabled: paginationEnabled.Desktop },
				},
			},
			loop: infiniteLoop,
			autoplay: autoplay
				? {
						pauseOnMouseEnter: pauseOnHover,
						disableOnInteraction: false,
						stopOnLastSlide: stopOnLastSlide,
						reverseDirection: reverseDirection,
				  }
				: false,
			allowTouchMove: allowTouchMove,
			mousewheel: mousewheelControl,
			keyboard: keyboardNavigation
				? { enabled: true, onlyInViewport: true, pageUpDown: false }
				: false,
			navigation: {
				enabled: anyNavigationEnabled,
				nextEl: '.swiper-button-next',
				prevEl: '.swiper-button-prev',
			},
			pagination: {
				enabled: anyPaginationEnabled,
				el: `.${ blockId } .swiper-pagination-image-slider`,
				type: paginationType,
				dynamicBullets:
					paginationType === 'bullets' ? dynamicBullets : false,
				clickable: true,
			},
		} );

		return (
			<div { ...blockProps } data-swiper-settings={ swiperSettings }>
				<div className="swiper" role="region" aria-label="Image Slider">
					<div className="swiper-wrapper">
						{ images.map( ( item ) => (
							<div key={ item.id } className={ `swiper-slide` }>
								<div
									className={ `gslider-image-slider-content-wrapper ${ globalClass }` }
									{ ...( globalID && { id: globalID } ) }
								>
									<div
										className="gslider-image-item"
										data-hover-effect={
											imageLinkHoverEffect
										}
									>
										{ enableLightbox ? (
											<a
												href={ item.url }
												data-fslightbox={ blockId }
												data-caption={ item.caption }
												className="gslider-image-link"
											>
												<img
													src={ item.url }
													alt={
														item.alt ||
														`image ${
															images.indexOf(
																item
															) + 1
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
											<>
												{ enableimageLinks &&
												item.link ? (
													<a
														href={ item.link }
														target={
															imageLinkTarget
														}
														rel={ imageLinkRel }
														className="gslider-image-link"
													>
														<img
															src={ item.url }
															alt={
																item.alt ||
																`image ${
																	images.indexOf(
																		item
																	) + 1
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
															`image ${
																images.indexOf(
																	item
																) + 1
															}`
														}
														loading={
															enableLazyLoad
																? 'lazy'
																: undefined
														}
													/>
												) }
											</>
										) }
										{ showTooltip && item.tooltipText && (
											<div className="gslider-image-tooltip">
												{ item.tooltipText }
											</div>
										) }
									</div>
									{ anyCaptionEnabled && item.caption ? (
										<div
											className="gslider-image-slider-caption"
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
						navigationArrowPositionType === 'inside' &&
						! navigationArrowsIconSwitcher && (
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
						) }
					{ /* ... (simplified icons for deprecation to save space, but keeping markup structure) */ }
					{ anyPaginationEnabled &&
						paginationPositionType === 'inside' && (
							<div
								className="swiper-pagination swiper-pagination-image-slider"
								aria-label="Carousel pagination"
							></div>
						) }
				</div>
				{ anyNavigationEnabled &&
					navigationArrowPositionType === 'outside' &&
					! navigationArrowsIconSwitcher && (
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
					) }
				{ anyPaginationEnabled &&
					paginationPositionType === 'outside' && (
						<div
							className="swiper-pagination swiper-pagination-image-slider"
							aria-label="Carousel pagination"
						></div>
					) }
			</div>
		);
	},
};

const v1_1_6 = {
	attributes: legacyAttributes,
	migrate: withoutBlockClass( migrateGapAndLightbox ),
	supports: oldSupports,
	save( { attributes }: LegacySaveProps ) {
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
			showTooltip,
			imageLinkTarget,
			imageLinkRel,
			imageLinkHoverEffect,
			imageLinkHoverOpacity,
			imageLinkHoverScale,
			imageLinkHoverLift,
			imageLinkHoverLiftUnits,
			imageLinkTransitionDuration,
			enableLazyLoad,
		} = attributes;

		const blockProps = useBlockProps.save( {
			className: `gslider-image-slider-wrapper ${ blockId } ${ navigationArrowPositionType } ${ navigationArrowPosition } ${
				showPagination ? 'has-pagination' : ''
			}`,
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
					spaceBetween: carouselPerColumnGap?.Tablet || 20,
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
					spaceBetween: carouselPerColumnGap?.Desktop || 20,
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
						stopOnLastSlide: stopOnLastSlide,
						reverseDirection: reverseDirection,
				  }
				: false,
			allowTouchMove: allowTouchMove,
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
				el: `.${ blockId } .swiper-pagination-image-slider`,
				type: paginationType,
				dynamicBullets:
					paginationType === 'bullets' ? dynamicBullets : false,
				clickable: true,
			},
		} );

		return (
			<div { ...blockProps } data-swiper-settings={ swiperSettings }>
				<div className="swiper" role="region" aria-label="Image Slider">
					<div className="swiper-wrapper">
						{ images.map( ( item ) => (
							<div key={ item.id } className={ `swiper-slide` }>
								<div
									className={ `gslider-image-slider-content-wrapper ${ globalClass }` }
									{ ...( globalID && { id: globalID } ) }
								>
									<div
										className="gslider-image-item"
										data-hover-effect={
											imageLinkHoverEffect
										}
									>
										{ enableLightbox ? (
											<a
												href={ item.url }
												data-fslightbox={ blockId }
												data-caption={ item.caption }
												className="gslider-image-link"
											>
												<img
													src={ item.url }
													alt={
														item.alt ||
														`image ${
															images.indexOf(
																item
															) + 1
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
											<>
												{ enableimageLinks &&
												item.link ? (
													<a
														href={ item.link }
														target={
															imageLinkTarget
														}
														rel={ imageLinkRel }
														className="gslider-image-link"
													>
														<img
															src={ item.url }
															alt={
																item.alt ||
																`image ${
																	images.indexOf(
																		item
																	) + 1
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
															`image ${
																images.indexOf(
																	item
																) + 1
															}`
														}
														loading={
															enableLazyLoad
																? 'lazy'
																: undefined
														}
													/>
												) }
											</>
										) }
										{ showTooltip && item.tooltipText && (
											<div className="gslider-image-tooltip">
												{ item.tooltipText }
											</div>
										) }
									</div>
									{ anyCaptionEnabled && item.caption ? (
										<div
											className="gslider-image-slider-caption"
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
						navigationArrowPositionType === 'inside' &&
						( navigationArrowsIconLeftAlign === 'icon' ||
							navigationArrowsIconRightAlign === 'icon' ) && (
							<div
								className={ `gslider-navigation-custom-icon-wrapper ${ navigationArrowPositionType } ${ navigationArrowPosition }` }
							>
								<div
									className="swiper-button-prev"
									role="button"
									tabIndex={ 0 }
									aria-label="Previous slide"
								>
									{ renderSVG( navigationArrowsIconLeft ) }
								</div>
								<div
									className="swiper-button-next"
									role="button"
									tabIndex={ 0 }
									aria-label="Next slide"
								>
									{ renderSVG( navigationArrowsIconRight ) }
								</div>
							</div>
						) }

					{ anyNavigationEnabled &&
						navigationArrowsIconSwitcher &&
						navigationArrowPositionType === 'inside' &&
						( navigationArrowsIconLeftAlign === 'image' ||
							navigationArrowsIconRightAlign === 'image' ) &&
						( navigationArrowsIconLeftImageUrl ||
							navigationArrowsIconRightImageUrl ) && (
							<div
								className={ `gslider-navigation-custom-icon-wrapper ${ navigationArrowPositionType } ${ navigationArrowPosition }` }
							>
								<div
									className="swiper-button-prev"
									role="button"
									tabIndex={ 0 }
									aria-label="Previous slide"
								>
									<img
										src={ navigationArrowsIconLeftImageUrl }
										alt={ navigationArrowsIconLeftImageAlt }
									/>
								</div>
								<div
									className="swiper-button-next"
									role="button"
									tabIndex={ 0 }
									aria-label="Next slide"
								>
									<img
										src={
											navigationArrowsIconRightImageUrl
										}
										alt={
											navigationArrowsIconRightImageAlt
										}
									/>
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
					navigationArrowPositionType === 'outside' &&
					( navigationArrowsIconLeftAlign === 'icon' ||
						navigationArrowsIconRightAlign === 'icon' ) && (
						<div
							className={ `gslider-navigation-custom-icon-wrapper ${ navigationArrowPositionType } ${ navigationArrowPosition }` }
						>
							<div
								className="swiper-button-prev"
								role="button"
								tabIndex={ 0 }
								aria-label="Previous slide"
							>
								{ renderSVG( navigationArrowsIconLeft ) }
							</div>
							<div
								className="swiper-button-next"
								role="button"
								tabIndex={ 0 }
								aria-label="Next slide"
							>
								{ renderSVG( navigationArrowsIconRight ) }
							</div>
						</div>
					) }

				{ anyNavigationEnabled &&
					navigationArrowsIconSwitcher &&
					navigationArrowPositionType === 'outside' &&
					( navigationArrowsIconLeftAlign === 'image' ||
						navigationArrowsIconRightAlign === 'image' ) &&
					( navigationArrowsIconLeftImageUrl ||
						navigationArrowsIconRightImageUrl ) && (
						<div
							className={ `gslider-navigation-custom-icon-wrapper ${ navigationArrowPositionType } ${ navigationArrowPosition }` }
						>
							<div
								className="swiper-button-prev"
								role="button"
								tabIndex={ 0 }
								aria-label="Previous slide"
							>
								<img
									src={ navigationArrowsIconLeftImageUrl }
									alt={ navigationArrowsIconLeftImageAlt }
								/>
							</div>
							<div
								className="swiper-button-next"
								role="button"
								tabIndex={ 0 }
								aria-label="Next slide"
							>
								<img
									src={ navigationArrowsIconRightImageUrl }
									alt={ navigationArrowsIconRightImageAlt }
								/>
							</div>
						</div>
					) }

				{ anyPaginationEnabled &&
					paginationPositionType === 'outside' && (
						<>
							<div
								className={ `swiper-pagination swiper-pagination-image-slider swiper-pagination-${ blockId }` }
								aria-label="Carousel pagination"
							></div>
						</>
					) }
			</div>
		);
	},
};

const v1_1_7 = {
	attributes: legacyAttributes,
	migrate: withoutBlockClass( migrateLightbox ),
	// Up to 1.2.0 has-pagination was printed with the dots off as well. A newer
	// version accepts such a slider and takes the class for one the user typed.
	isEligible: ( { showPagination, className = '' }: LegacyAttributes ) =>
		!! showPagination &&
		! Object.values( showPagination ).some( Boolean ) &&
		! className.split( /\s+/ ).includes( 'has-pagination' ),
	supports: oldSupports,
	save( { attributes }: LegacySaveProps ) {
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
			showTooltip,
			imageLinkTarget,
			imageLinkRel,
			imageLinkHoverEffect,
			imageLinkHoverOpacity,
			imageLinkHoverScale,
			imageLinkHoverLift,
			imageLinkHoverLiftUnits,
			imageLinkTransitionDuration,
			enableLazyLoad,
		} = attributes;

		const blockProps = useBlockProps.save( {
			className: `gslider-image-slider-wrapper ${ blockId } ${ navigationArrowPositionType } ${ navigationArrowPosition } ${
				showPagination ? 'has-pagination' : ''
			}`,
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
						stopOnLastSlide: stopOnLastSlide,
						reverseDirection: reverseDirection,
				  }
				: false,
			allowTouchMove: allowTouchMove,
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
				el: `.${ blockId } .swiper-pagination-image-slider`,
				type: paginationType,
				dynamicBullets:
					paginationType === 'bullets' ? dynamicBullets : false,
				clickable: true,
			},
		} );

		return (
			<div { ...blockProps } data-swiper-settings={ swiperSettings }>
				<div className="swiper" role="region" aria-label="Image Slider">
					<div className="swiper-wrapper">
						{ images.map( ( item ) => (
							<div key={ item.id } className={ `swiper-slide` }>
								<div
									className={ `gslider-image-slider-content-wrapper ${ globalClass }` }
									{ ...( globalID && { id: globalID } ) }
								>
									<div
										className="gslider-image-item"
										data-hover-effect={
											imageLinkHoverEffect
										}
									>
										{ enableLightbox ? (
											<a
												href={ item.url }
												data-fslightbox={ blockId }
												data-caption={ item.caption }
												className="gslider-image-link"
											>
												<img
													src={ item.url }
													alt={
														item.alt ||
														`image ${
															images.indexOf(
																item
															) + 1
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
											<>
												{ enableimageLinks &&
												item.link ? (
													<a
														href={ item.link }
														target={
															imageLinkTarget
														}
														rel={ imageLinkRel }
														className="gslider-image-link"
													>
														<img
															src={ item.url }
															alt={
																item.alt ||
																`image ${
																	images.indexOf(
																		item
																	) + 1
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
															`image ${
																images.indexOf(
																	item
																) + 1
															}`
														}
														loading={
															enableLazyLoad
																? 'lazy'
																: undefined
														}
													/>
												) }
											</>
										) }
										{ showTooltip && item.tooltipText && (
											<div className="gslider-image-tooltip">
												{ item.tooltipText }
											</div>
										) }
									</div>
									{ anyCaptionEnabled && item.caption ? (
										<div
											className="gslider-image-slider-caption"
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
						navigationArrowPositionType === 'inside' &&
						( navigationArrowsIconLeftAlign === 'icon' ||
							navigationArrowsIconRightAlign === 'icon' ) && (
							<div
								className={ `gslider-navigation-custom-icon-wrapper ${ navigationArrowPositionType } ${ navigationArrowPosition }` }
							>
								<div
									className="swiper-button-prev"
									role="button"
									tabIndex={ 0 }
									aria-label="Previous slide"
								>
									{ renderSVG( navigationArrowsIconLeft ) }
								</div>
								<div
									className="swiper-button-next"
									role="button"
									tabIndex={ 0 }
									aria-label="Next slide"
								>
									{ renderSVG( navigationArrowsIconRight ) }
								</div>
							</div>
						) }

					{ anyNavigationEnabled &&
						navigationArrowsIconSwitcher &&
						navigationArrowPositionType === 'inside' &&
						( navigationArrowsIconLeftAlign === 'image' ||
							navigationArrowsIconRightAlign === 'image' ) &&
						( navigationArrowsIconLeftImageUrl ||
							navigationArrowsIconRightImageUrl ) && (
							<div
								className={ `gslider-navigation-custom-icon-wrapper ${ navigationArrowPositionType } ${ navigationArrowPosition }` }
							>
								<div
									className="swiper-button-prev"
									role="button"
									tabIndex={ 0 }
									aria-label="Previous slide"
								>
									<img
										src={ navigationArrowsIconLeftImageUrl }
										alt={ navigationArrowsIconLeftImageAlt }
									/>
								</div>
								<div
									className="swiper-button-next"
									role="button"
									tabIndex={ 0 }
									aria-label="Next slide"
								>
									<img
										src={
											navigationArrowsIconRightImageUrl
										}
										alt={
											navigationArrowsIconRightImageAlt
										}
									/>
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
					navigationArrowPositionType === 'outside' &&
					( navigationArrowsIconLeftAlign === 'icon' ||
						navigationArrowsIconRightAlign === 'icon' ) && (
						<div
							className={ `gslider-navigation-custom-icon-wrapper ${ navigationArrowPositionType } ${ navigationArrowPosition }` }
						>
							<div
								className="swiper-button-prev"
								role="button"
								tabIndex={ 0 }
								aria-label="Previous slide"
							>
								{ renderSVG( navigationArrowsIconLeft ) }
							</div>
							<div
								className="swiper-button-next"
								role="button"
								tabIndex={ 0 }
								aria-label="Next slide"
							>
								{ renderSVG( navigationArrowsIconRight ) }
							</div>
						</div>
					) }

				{ anyNavigationEnabled &&
					navigationArrowsIconSwitcher &&
					navigationArrowPositionType === 'outside' &&
					( navigationArrowsIconLeftAlign === 'image' ||
						navigationArrowsIconRightAlign === 'image' ) &&
					( navigationArrowsIconLeftImageUrl ||
						navigationArrowsIconRightImageUrl ) && (
						<div
							className={ `gslider-navigation-custom-icon-wrapper ${ navigationArrowPositionType } ${ navigationArrowPosition }` }
						>
							<div
								className="swiper-button-prev"
								role="button"
								tabIndex={ 0 }
								aria-label="Previous slide"
							>
								<img
									src={ navigationArrowsIconLeftImageUrl }
									alt={ navigationArrowsIconLeftImageAlt }
								/>
							</div>
							<div
								className="swiper-button-next"
								role="button"
								tabIndex={ 0 }
								aria-label="Next slide"
							>
								<img
									src={ navigationArrowsIconRightImageUrl }
									alt={ navigationArrowsIconRightImageAlt }
								/>
							</div>
						</div>
					) }

				{ anyPaginationEnabled &&
					paginationPositionType === 'outside' && (
						<>
							<div
								className={ `swiper-pagination swiper-pagination-image-slider swiper-pagination-${ blockId }` }
								aria-label="Carousel pagination"
							></div>
						</>
					) }
			</div>
		);
	},
};

const v1_2_0 = {
	attributes: legacyAttributes,
	migrate: withoutBlockClass( migrateLightbox ),
	supports: oldSupports,
	save( { attributes }: LegacySaveProps ) {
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
			showTooltip,
			imageLinkTarget,
			imageLinkRel,
			imageLinkHoverEffect,
			imageLinkHoverOpacity,
			imageLinkHoverScale,
			imageLinkHoverLift,
			imageLinkHoverLiftUnits,
			imageLinkTransitionDuration,
			enableLazyLoad,
		} = attributes;

		const blockProps = useBlockProps.save( {
			className: `gslider-image-slider-wrapper ${ blockId } ${ navigationArrowPositionType } ${ navigationArrowPosition } ${
				showPagination?.Desktop ||
				showPagination?.Tablet ||
				showPagination?.Mobile
					? 'has-pagination'
					: ''
			}`,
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
						stopOnLastSlide: stopOnLastSlide,
						reverseDirection: reverseDirection,
				  }
				: false,
			allowTouchMove: allowTouchMove,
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
				el: `.${ blockId } .swiper-pagination-image-slider`,
				type: paginationType,
				dynamicBullets:
					paginationType === 'bullets' ? dynamicBullets : false,
				clickable: true,
			},
		} );

		return (
			<div { ...blockProps } data-swiper-settings={ swiperSettings }>
				<div className="swiper" role="region" aria-label="Image Slider">
					<div className="swiper-wrapper">
						{ images.map( ( item ) => (
							<div key={ item.id } className={ `swiper-slide` }>
								<div
									className={ `gslider-image-slider-content-wrapper ${ globalClass }` }
									{ ...( globalID && { id: globalID } ) }
								>
									<div
										className="gslider-image-item"
										data-hover-effect={
											imageLinkHoverEffect
										}
									>
										{ enableLightbox ? (
											<a
												href={ item.url }
												data-fslightbox={ blockId }
												data-caption={ item.caption }
												className="gslider-image-link"
											>
												<img
													src={ item.url }
													alt={
														item.alt ||
														`image ${
															images.indexOf(
																item
															) + 1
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
											<>
												{ enableimageLinks &&
												item.link ? (
													<a
														href={ item.link }
														target={
															imageLinkTarget
														}
														rel={ imageLinkRel }
														className="gslider-image-link"
													>
														<img
															src={ item.url }
															alt={
																item.alt ||
																`image ${
																	images.indexOf(
																		item
																	) + 1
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
															`image ${
																images.indexOf(
																	item
																) + 1
															}`
														}
														loading={
															enableLazyLoad
																? 'lazy'
																: undefined
														}
													/>
												) }
											</>
										) }
										{ showTooltip && item.tooltipText && (
											<div className="gslider-image-tooltip">
												{ item.tooltipText }
											</div>
										) }
									</div>
									{ anyCaptionEnabled && item.caption ? (
										<div
											className="gslider-image-slider-caption"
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
						navigationArrowPositionType === 'inside' &&
						( navigationArrowsIconLeftAlign === 'icon' ||
							navigationArrowsIconRightAlign === 'icon' ) && (
							<div
								className={ `gslider-navigation-custom-icon-wrapper ${ navigationArrowPositionType } ${ navigationArrowPosition }` }
							>
								<div
									className="swiper-button-prev"
									role="button"
									tabIndex={ 0 }
									aria-label="Previous slide"
								>
									{ renderSVG( navigationArrowsIconLeft ) }
								</div>
								<div
									className="swiper-button-next"
									role="button"
									tabIndex={ 0 }
									aria-label="Next slide"
								>
									{ renderSVG( navigationArrowsIconRight ) }
								</div>
							</div>
						) }

					{ anyNavigationEnabled &&
						navigationArrowsIconSwitcher &&
						navigationArrowPositionType === 'inside' &&
						( navigationArrowsIconLeftAlign === 'image' ||
							navigationArrowsIconRightAlign === 'image' ) &&
						( navigationArrowsIconLeftImageUrl ||
							navigationArrowsIconRightImageUrl ) && (
							<div
								className={ `gslider-navigation-custom-icon-wrapper ${ navigationArrowPositionType } ${ navigationArrowPosition }` }
							>
								<div
									className="swiper-button-prev"
									role="button"
									tabIndex={ 0 }
									aria-label="Previous slide"
								>
									<img
										src={ navigationArrowsIconLeftImageUrl }
										alt={ navigationArrowsIconLeftImageAlt }
									/>
								</div>
								<div
									className="swiper-button-next"
									role="button"
									tabIndex={ 0 }
									aria-label="Next slide"
								>
									<img
										src={
											navigationArrowsIconRightImageUrl
										}
										alt={
											navigationArrowsIconRightImageAlt
										}
									/>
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
					navigationArrowPositionType === 'outside' &&
					( navigationArrowsIconLeftAlign === 'icon' ||
						navigationArrowsIconRightAlign === 'icon' ) && (
						<div
							className={ `gslider-navigation-custom-icon-wrapper ${ navigationArrowPositionType } ${ navigationArrowPosition }` }
						>
							<div
								className="swiper-button-prev"
								role="button"
								tabIndex={ 0 }
								aria-label="Previous slide"
							>
								{ renderSVG( navigationArrowsIconLeft ) }
							</div>
							<div
								className="swiper-button-next"
								role="button"
								tabIndex={ 0 }
								aria-label="Next slide"
							>
								{ renderSVG( navigationArrowsIconRight ) }
							</div>
						</div>
					) }

				{ anyNavigationEnabled &&
					navigationArrowsIconSwitcher &&
					navigationArrowPositionType === 'outside' &&
					( navigationArrowsIconLeftAlign === 'image' ||
						navigationArrowsIconRightAlign === 'image' ) &&
					( navigationArrowsIconLeftImageUrl ||
						navigationArrowsIconRightImageUrl ) && (
						<div
							className={ `gslider-navigation-custom-icon-wrapper ${ navigationArrowPositionType } ${ navigationArrowPosition }` }
						>
							<div
								className="swiper-button-prev"
								role="button"
								tabIndex={ 0 }
								aria-label="Previous slide"
							>
								<img
									src={ navigationArrowsIconLeftImageUrl }
									alt={ navigationArrowsIconLeftImageAlt }
								/>
							</div>
							<div
								className="swiper-button-next"
								role="button"
								tabIndex={ 0 }
								aria-label="Next slide"
							>
								<img
									src={ navigationArrowsIconRightImageUrl }
									alt={ navigationArrowsIconRightImageAlt }
								/>
							</div>
						</div>
					) }

				{ anyPaginationEnabled &&
					paginationPositionType === 'outside' && (
						<>
							<div
								className={ `swiper-pagination swiper-pagination-image-slider swiper-pagination-${ blockId }` }
								aria-label="Carousel pagination"
							></div>
						</>
					) }
			</div>
		);
	},
};

const v1_2_1 = {
	attributes: legacyAttributes,
	migrate: migrateLightbox,
	// A slider with no images saves the same markup, so it stays valid and would lose the old value
	isEligible: (
		attributes: LegacyAttributes,
		innerBlocks: unknown[],
		{ blockNode }: { blockNode?: { attrs?: Record< string, unknown > } }
	) => typeof blockNode?.attrs?.enableLightbox === 'boolean',
	supports: {
		html: false,
		anchor: false,
		align: [ 'wide', 'full' ],
	},
	save( { attributes }: LegacySaveProps ) {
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
			showTooltip,
			imageLinkTarget,
			imageLinkRel,
			imageLinkHoverEffect,
			enableLazyLoad,
		} = attributes;

		const blockProps = useBlockProps.save( {
			className: `gslider-image-slider-wrapper ${ blockId } ${ navigationArrowPositionType } ${ navigationArrowPosition } ${
				showPagination?.Desktop ||
				showPagination?.Tablet ||
				showPagination?.Mobile
					? 'has-pagination'
					: ''
			}`,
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
				el: `.${ blockId } .swiper-pagination-image-slider`,
				type: paginationType,
				dynamicBullets:
					paginationType === 'bullets' ? dynamicBullets : false,
				clickable: true,
			},
		} );

		return (
			<div { ...blockProps } data-swiper-settings={ swiperSettings }>
				<div className="swiper" role="region" aria-label="Image Slider">
					<div className="swiper-wrapper">
						{ images.map( ( item ) => (
							<div key={ item.id } className={ `swiper-slide` }>
								<div
									className={ `gslider-image-slider-content-wrapper ${ globalClass }` }
									{ ...( globalID && { id: globalID } ) }
								>
									<div
										className="gslider-image-item"
										data-hover-effect={
											imageLinkHoverEffect
										}
									>
										{ enableLightbox ? (
											<a
												href={ item.url }
												data-fslightbox={ blockId }
												data-caption={ item.caption }
												className="gslider-image-link"
											>
												<img
													src={ item.url }
													alt={
														item.alt ||
														`image ${
															images.indexOf(
																item
															) + 1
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
											<>
												{ enableimageLinks &&
												item.link ? (
													<a
														href={ item.link }
														target={
															imageLinkTarget
														}
														rel={ imageLinkRel }
														className="gslider-image-link"
													>
														<img
															src={ item.url }
															alt={
																item.alt ||
																`image ${
																	images.indexOf(
																		item
																	) + 1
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
															`image ${
																images.indexOf(
																	item
																) + 1
															}`
														}
														loading={
															enableLazyLoad
																? 'lazy'
																: undefined
														}
													/>
												) }
											</>
										) }
										{ showTooltip && item.tooltipText && (
											<div className="gslider-image-tooltip">
												{ item.tooltipText }
											</div>
										) }
									</div>
									{ anyCaptionEnabled && item.caption ? (
										<div
											className="gslider-image-slider-caption"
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
									className="swiper-pagination swiper-pagination-image-slider"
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
					paginationPositionType === 'outside' && (
						<>
							<div
								className={ `swiper-pagination swiper-pagination-image-slider swiper-pagination-${ blockId }` }
								aria-label="Carousel pagination"
							></div>
						</>
					) }
			</div>
		);
	},
};

/**
 * Snapshot of save() before Global ID and Global Class moved from each slide onto the wrapper.
 */
const v1_2_1_globalid = {
	attributes,
	supports: {
		html: false,
		anchor: false,
		align: [ 'wide', 'full' ],
	},
	save( { attributes }: SaveProps ) {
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
			showTooltip,
			imageLinkTarget,
			imageLinkRel,
			imageLinkHoverEffect,
			enableLazyLoad,
		} = attributes;

		const blockProps = useBlockProps.save( {
			className: `gslider-image-slider-wrapper ${ blockId } ${ navigationArrowPositionType } ${ navigationArrowPosition } ${
				showPagination?.Desktop ||
				showPagination?.Tablet ||
				showPagination?.Mobile
					? 'has-pagination'
					: ''
			}`,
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
			.filter(
				( device ) => enableLightbox?.[ device as Device ] === true
			)
			.join( ' ' );

		// Save custom links only when some devices have the lightbox off, so view.js can open them there
		const linkOnLightboxOff =
			enableimageLinks &&
			lightboxDevices &&
			lightboxDevices !== 'Desktop Tablet Mobile';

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
					? `.${ blockId } .swiper-pagination-image-slider`
					: '.swiper-pagination-image-slider',
				type: paginationType,
				dynamicBullets:
					paginationType === 'bullets' ? dynamicBullets : false,
				clickable: true,
			},
		} );

		return (
			<div
				{ ...blockProps }
				data-swiper-settings={ swiperSettings }
				{ ...( lightboxDevices && {
					'data-slide-lightbox': lightboxDevices,
				} ) }
			>
				<div className="swiper" role="region" aria-label="Image Slider">
					<div className="swiper-wrapper">
						{ images.map( ( item ) => (
							<div key={ item.id } className={ `swiper-slide` }>
								<div
									className={ `gslider-image-slider-content-wrapper ${ globalClass }` }
									{ ...( globalID && { id: globalID } ) }
								>
									<div
										className="gslider-image-item"
										data-hover-effect={
											imageLinkHoverEffect
										}
									>
										{ lightboxDevices ? (
											<a
												href={ item.url }
												data-fslightbox={ blockId }
												data-caption={ item.caption }
												className="gslider-image-link"
												{ ...( linkOnLightboxOff &&
													item.link && {
														'data-image-link':
															item.link,
														'data-image-link-target':
															imageLinkTarget,
														'data-image-link-rel':
															imageLinkRel,
													} ) }
											>
												<img
													src={ item.url }
													alt={
														item.alt ||
														`image ${
															images.indexOf(
																item
															) + 1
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
											<>
												{ enableimageLinks &&
												item.link ? (
													<a
														href={ item.link }
														target={
															imageLinkTarget
														}
														rel={ imageLinkRel }
														className="gslider-image-link"
													>
														<img
															src={ item.url }
															alt={
																item.alt ||
																`image ${
																	images.indexOf(
																		item
																	) + 1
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
															`image ${
																images.indexOf(
																	item
																) + 1
															}`
														}
														loading={
															enableLazyLoad
																? 'lazy'
																: undefined
														}
													/>
												) }
											</>
										) }
										{ showTooltip && item.tooltipText && (
											<div className="gslider-image-tooltip">
												{ item.tooltipText }
											</div>
										) }
									</div>
									{ anyCaptionEnabled && item.caption ? (
										<div
											className="gslider-image-slider-caption"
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
									className="swiper-pagination swiper-pagination-image-slider"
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
					paginationPositionType === 'outside' && (
						<>
							<div
								className={ `swiper-pagination swiper-pagination-image-slider${
									blockId
										? ` swiper-pagination-${ blockId }`
										: ''
								}` }
								aria-label="Carousel pagination"
							></div>
						</>
					) }
			</div>
		);
	},
};

const versions = [ v1_2_1_globalid, v1_2_1, v1_2_0, v1_1_7, v1_1_6, v1_1_5 ];

const current = {
	apiVersion: metadata.apiVersion,
	supports: metadata.supports,
	attributes,
	save: currentSave,
};

const withIconless = withIconlessVersions( versions, current );

// Before WordPress 7.1 the filter for users without unfiltered_html takes
// tabindex out. It always takes <svg> out too, so the versions without icons,
// the current one among them, are the ones to copy.
const iconless = withIconless.slice( versions.length );

const withFiltered = [
	...withIconless,
	...withoutAttributes( iconless, [ [ 'tabIndex' ] ] ),
];

// WordPress 6.6 changes the links of every user, so it can meet each of them.
export default [
	...withFiltered,
	...withNoopener( [ current, ...withFiltered ] ),
];
