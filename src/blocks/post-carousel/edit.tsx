/* eslint-disable react-hooks/exhaustive-deps, import/no-unresolved */
import { __, sprintf } from '@wordpress/i18n';
import { useBlockProps, BlockControls } from '@wordpress/block-editor';
import {
	ToolbarGroup,
	ToolbarButton,
	ToolbarDropdownMenu,
} from '@wordpress/components';
import { useEffect, useRef, useState } from '@wordpress/element';
import { useSelect } from '@wordpress/data';
import { useMergeRefs } from '@wordpress/compose';
import renderSVG from '@Components/icon-picker/components/icon-picker/controls/renderIcon';
import SwitchToBlockSettings from '@Utils/switchToBlockSettings';
import Inspector from './inspector';
import NewsroomQueue from './components/NewsroomQueue';
import SkeletonLoader from './components/SkeletonLoader';
import EmptyPostsState from './components/EmptyPostsState';
import PostCard from './components/PostCard';
import useEditorSlider from './components/useEditorSlider';
import POST_CAROUSEL_PRESETS from './preset';
import { WRAPPER_CLASS, PAGINATION_CLASS } from './classNames';
import slideLayout from './slideLayout';
import useBlockIdGenerator from '@Utils/useBlockIdGenerator';
import generatePostCarouselStyle from './styling';
import { normalizeContentOrder } from './content-order';
import blockAttributes from './attributes';
import GridSwiperWrapper, {
	gridPostCountUpdates,
	gridPageSize,
	GRID_PAGE_SIZES,
} from './gridPages';
import {
	resolveCarouselEffect,
	resolveCarouselDirection,
	showsThumbStrip,
} from '@Carousel/carouselEffect';
import { ARROW_OFFSET_PROPERTY } from '@Carousel/arrowPosition';
import { toAllDevices } from '@Carousel/inspector/deviceIndependent';
import buildPresetUpdates from '@Carousel/inspector/buildPresetUpdates';
import useDerivedAttributes from '@Carousel/inspector/useDerivedAttributes';
import usePostQuery from '@Utils/hooks/usePostQuery';
import { getPostQueryArgs, parsePostIds } from '@Utils/getPostQueryArgs';
import { resolveRelatedPosts } from '@Utils/relatedPosts';
import type { CSSProperties } from 'react';
import type {
	CoreSelectors,
	Device,
	EditProps,
	EditorSelectors,
	PostCarouselAttributes,
	PreviewChoice,
} from './types';

/**
 * Fallback for missing editor data. One shared array keeps the useSelect
 * result stable; a new [] on every call makes it re-render and warn.
 */
const NO_ITEMS: never[] = [];

/**
 * Render the content of one custom navigation arrow.
 *
 * Mirrors NavigationBuilder::render_arrow_button(): each arrow resolves its
 * own icon or image, so mixing an icon with an image renders one pair.
 *
 * @param align    Arrow source, 'icon' or 'image'.
 * @param icon     Icon slug used when the source is an icon.
 * @param imageUrl Image URL used when the source is an image.
 * @param imageAlt Image alternative text.
 * @return Arrow content, or null when nothing is set.
 */
const renderCustomArrowIcon = (
	align: string,
	icon: string,
	imageUrl: string | null,
	imageAlt: string | null
) => {
	if ( align === 'image' ) {
		return imageUrl ? <img src={ imageUrl } alt={ imageAlt! } /> : null;
	}
	return renderSVG( icon );
};

/**
 * Order-insensitive comparison of two attribute values.
 *
 * @param a First value.
 * @param b Second value.
 * @return True when both hold the same data.
 */
const isSameValue = ( a: unknown, b: unknown ) => {
	const normalize = ( value: unknown ) =>
		JSON.stringify(
			value && typeof value === 'object' && ! Array.isArray( value )
				? Object.fromEntries( Object.entries( value ).sort() )
				: value
		);
	return normalize( a ) === normalize( b );
};

/**
 * The preview device is editor state, not a style edit, so switching it must
 * not make useBlockIdGenerator issue a new block ID.
 */
const BLOCK_ID_EXCLUDE_KEYS = [ 'deviceType' ];

/**
 * Return the hero height the current device asks for, its own default
 * standing in where the attribute has none.
 * @param deviceType The device the editor is previewing.
 * @param attributes The block's attributes.
 * @return The height in pixels.
 */
const heroHeightFor = (
	deviceType: Device,
	attributes: PostCarouselAttributes
) => {
	if ( deviceType === 'Mobile' ) {
		return attributes?.heroHeightMobile ?? 400;
	}
	if ( deviceType === 'Tablet' ) {
		return attributes?.heroHeightTablet ?? 420;
	}
	return attributes?.heroHeightDesktop ?? 520;
};

/**
 * Post Carousel Gutenberg editor component.
 *
 * @param props               Block editor component props.
 * @param props.attributes    Current block attributes.
 * @param props.setAttributes Attribute setter callback.
 * @param props.clientId      Unique block client ID.
 * @param props.isSelected    Whether the block is selected in the editor.
 * @return Rendered block editor element.
 */
export default function Edit( {
	attributes,
	setAttributes,
	clientId,
	isSelected,
}: EditProps ) {
	const {
		blockId,
		blockStyle,
		deviceType,
		carouselPerColumn,
		carouselPerColumnGap,
		autoplay,
		showPlayPause,
		paginationType,
		carouselMode,
		showAutoplayProgress,
		autoplayProgressPosition,

		paginationPositionType,
		showNavigation,
		showPagination,
		showReadingTime,
		postLayoutMode,
		presetStyle,
		heroContentAlignment,
		enableSpotlight,
		newsroomMainWidth,
		newsroomQueuePosition,
		equalHeight,
		enableCardClickableLink,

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

		contentOrder,

		postType,

		// Animations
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

	/** Handle block ID generation (handles duplication and initial ID) */
	useBlockIdGenerator( {
		clientId,
		blockId,
		blockPrefix: 'gslider-post-carousel',
		isSelected,
		attributes,
		setAttributes,
		excludeKeys: BLOCK_ID_EXCLUDE_KEYS,
	} );

	/** Start Generate Block Style */
	const setDerivedAttributes = useDerivedAttributes(
		attributes,
		setAttributes
	);
	// A block that has no ID yet was just created. Give it the look of its
	// preset once: the preset is shown as selected, but its values are only
	// written on a click. Keys already changed by a transform or a pattern
	// are kept.
	useEffect( () => {
		if ( blockId ) {
			return;
		}
		const updates = buildPresetUpdates(
			presetStyle || 'classic-card',
			attributes,
			POST_CAROUSEL_PRESETS
		);
		if ( ! updates ) {
			return;
		}
		setDerivedAttributes(
			Object.fromEntries(
				Object.entries( updates ).filter( ( [ key ] ) =>
					isSameValue(
						( attributes as Record< string, unknown > )[ key ],
						(
							blockAttributes as Record<
								string,
								{ default?: unknown }
							>
						 )[ key ]?.default
					)
				)
			)
		);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [] );

	useEffect( () => {
		if ( blockId ) {
			setDerivedAttributes( {
				blockStyle: generatePostCarouselStyle( attributes ),
			} );
		}
	}, [ attributes, blockId ] );
	/** End Generate Block Style */

	const hasEntranceAnimation =
		cardEntranceAnimation && cardEntranceAnimation !== 'none';

	const trimmedGlobalClass = globalClass?.trim();
	const activeLayoutMode = postLayoutMode || 'classic';
	const activePresetStyle = presetStyle || 'classic-card';
	const allowedHeroAlignments = [ 'bottom-left', 'center', 'bottom-center' ];
	const safeHeroAlign = allowedHeroAlignments.includes( heroContentAlignment )
		? heroContentAlignment
		: 'bottom-left';
	// An Overlay Grid slide is a page of up to five posts; carousel mode,
	// columns and spotlight do not apply to it (PostCarouselRenderer).
	const isGridLayout = activeLayoutMode === 'grid';
	const isSpotlightActive = ! isGridLayout && Boolean( enableSpotlight );
	const isEqualHeight = equalHeight ?? true;
	const isCardClickable = Boolean( enableCardClickableLink );

	const activeCarouselMode = isGridLayout
		? 'carousel'
		: carouselMode || 'carousel';
	const layout = slideLayout( attributes );
	const activeCarouselEffect = resolveCarouselEffect( attributes, layout );
	const activeCarouselDirection = resolveCarouselDirection(
		attributes,
		layout
	);
	const hasThumbStrip = showsThumbStrip( attributes, layout );
	const isMobileOnlyDesktop =
		activeCarouselMode === 'mobile-only' && deviceType === 'Desktop';
	const canShowNavigation =
		activeCarouselMode !== 'marquee' &&
		! isMobileOnlyDesktop &&
		Boolean( showNavigation?.[ deviceType ] );
	const canShowPagination =
		activeCarouselMode !== 'marquee' &&
		! isMobileOnlyDesktop &&
		Boolean( showPagination?.[ deviceType ] );
	// Numbers, lines or the scrollbar (paginationStyles.ts); empty for Swiper's own types.
	const paginationStyle = [ 'numbers', 'lines', 'scrollbar' ].includes(
		paginationType
	)
		? paginationType
		: '';
	// Swiper takes the slot of the chosen position; the other stays an empty pagination.
	const paginationClassName = ( position: 'inside' | 'outside' ) =>
		paginationStyle === 'scrollbar' &&
		position ===
			( paginationPositionType === 'outside' ? 'outside' : 'inside' )
			? `swiper-scrollbar gslider-carousel-scrollbar is-${ position }`
			: `swiper-pagination ${ PAGINATION_CLASS }${
					paginationStyle ? ` is-${ paginationStyle }` : ''
			  }`;
	// The front end shows a play/pause button whenever the carousel moves on its own.
	const showsPlayPause =
		( Boolean( autoplay ) || activeCarouselMode === 'marquee' ) &&
		showPlayPause !== false &&
		! isMobileOnlyDesktop;

	const canShowAutoplayProgress =
		Boolean( showAutoplayProgress ) &&
		activeCarouselMode !== 'marquee' &&
		! isMobileOnlyDesktop;

	// A selected carousel holds still while its settings change. Its
	// play/pause button plays or pauses the preview until the selection
	// changes ('play' or 'pause'; null follows the selection).
	const [ previewChoice, setPreviewChoice ] =
		useState< PreviewChoice >( null );
	const isHeld =
		previewChoice === 'pause' ||
		( previewChoice !== 'play' && Boolean( isSelected ) );

	// PHP adds has-pagination only when a breakpoint enables pagination.
	const hasAnyPagination = Boolean(
		showPagination?.Desktop ||
			showPagination?.Tablet ||
			showPagination?.Mobile
	);

	// Top offset that keeps centred arrows level with the card image.
	const [ arrowOffset, setArrowOffset ] = useState( '' );

	/** Block props for container */
	const blockProps = useBlockProps( {
		className: `${ WRAPPER_CLASS } ${ blockId } is-layout-${ activeLayoutMode } is-preset-${ activePresetStyle } is-mode-${ activeCarouselMode }${
			isMobileOnlyDesktop ? ' editor-device-desktop' : ''
		}${ canShowAutoplayProgress ? ' has-autoplay-progress' : '' }${
			showsPlayPause && isHeld ? ' is-paused' : ''
		}${
			activeCarouselDirection === 'vertical'
				? ' is-direction-vertical'
				: ''
		}${
			activeLayoutMode === 'hero' ? ` hero-align-${ safeHeroAlign }` : ''
		}${
			activeLayoutMode === 'grid'
				? ` is-grid-shape-${
						GRID_PAGE_SIZES[ attributes?.gridPageShape ]
							? attributes.gridPageShape
							: '1-4'
				  }`
				: ''
		}${ hasThumbStrip ? ' has-thumb-strip' : '' }${
			hasThumbStrip && attributes.thumbStripSize === 'fill'
				? ' is-thumbs-fill'
				: ''
		}${
			activeLayoutMode === 'newsroom'
				? ` queue-position-${ newsroomQueuePosition || 'right' }`
				: ''
		}${
			isSpotlightActive ? ' is-spotlight' : ''
		} ${ navigationArrowPositionType } ${ navigationArrowPosition } ${
			isEqualHeight ? 'has-equal-height ' : ''
		}${ hasAnyPagination ? 'has-pagination' : '' } ${
			cardHoverAnimation !== 'none'
				? `gslider-card-hover-${ cardHoverAnimation }`
				: ''
		}${ trimmedGlobalClass ? ` ${ trimmedGlobalClass }` : '' }`,
		...( globalID && { id: globalID } ),
		...( arrowOffset && {
			style: { [ ARROW_OFFSET_PROPERTY ]: arrowOffset } as CSSProperties,
		} ),
		'data-animation-settings': hasEntranceAnimation
			? JSON.stringify( {
					duration: {
						Desktop: cardEntranceAnimationDuration?.Desktop ?? 600,
						Tablet: cardEntranceAnimationDuration?.Tablet ?? 600,
						Mobile: cardEntranceAnimationDuration?.Mobile ?? 600,
					},
					delay: {
						Desktop: cardEntranceAnimationDelay?.Desktop ?? 0,
						Tablet: cardEntranceAnimationDelay?.Tablet ?? 0,
						Mobile: cardEntranceAnimationDelay?.Mobile ?? 0,
					},
					offset: {
						Desktop: cardEntranceAnimationOffset?.Desktop ?? 15,
						Tablet: cardEntranceAnimationOffset?.Tablet ?? 15,
						Mobile: cardEntranceAnimationOffset?.Mobile ?? 15,
					},
					easing: cardEntranceAnimationEasing,
			  } )
			: undefined,
		'data-stagger-enabled':
			enableStaggerAnimation && hasEntranceAnimation ? '1' : undefined,
		'data-stagger-delay':
			enableStaggerAnimation && hasEntranceAnimation
				? JSON.stringify( {
						Desktop: cardStaggerDelay?.Desktop ?? 100,
						Tablet: cardStaggerDelay?.Tablet ?? 100,
						Mobile: cardStaggerDelay?.Mobile ?? 100,
				  } )
				: undefined,
		'data-tilt-max': enableCardTilt
			? JSON.stringify( {
					Desktop: cardTiltMaxAngle?.Desktop ?? 12,
					Tablet: cardTiltMaxAngle?.Tablet ?? 12,
					Mobile: cardTiltMaxAngle?.Mobile ?? 12,
			  } )
			: undefined,
		'data-tilt-perspective': enableCardTilt
			? JSON.stringify( {
					Desktop: cardTiltPerspective?.Desktop ?? 800,
					Tablet: cardTiltPerspective?.Tablet ?? 800,
					Mobile: cardTiltPerspective?.Mobile ?? 800,
			  } )
			: undefined,
		'data-tilt-scale': enableCardTilt
			? JSON.stringify( {
					Desktop: cardTiltHoverScale?.Desktop ?? 1.02,
					Tablet: cardTiltHoverScale?.Tablet ?? 1.02,
					Mobile: cardTiltHoverScale?.Mobile ?? 1.02,
			  } )
			: undefined,
		'data-tilt-speed': enableCardTilt
			? JSON.stringify( {
					Desktop: cardTiltTransitionSpeed?.Desktop ?? 400,
					Tablet: cardTiltTransitionSpeed?.Tablet ?? 400,
					Mobile: cardTiltTransitionSpeed?.Mobile ?? 400,
			  } )
			: undefined,
	} );

	const normalizedContentOrder = normalizeContentOrder( contentOrder );

	/** Fetch current post ID, categories, tags, and CPT taxonomies for query mapping */
	const {
		currentPostId,
		taxonomies,
		currentPostCategories,
		currentPostTags,
		currentPostType,
	} = useSelect( ( select ) => {
		const { getCurrentPostId, getEditedPostAttribute, getCurrentPostType } =
			( select( 'core/editor' ) || {} ) as EditorSelectors;
		const { getTaxonomies } = select( 'core' ) as CoreSelectors;
		return {
			currentPostId: getCurrentPostId ? getCurrentPostId() : null,
			taxonomies: getTaxonomies ? getTaxonomies() || NO_ITEMS : NO_ITEMS,
			currentPostCategories: getEditedPostAttribute
				? getEditedPostAttribute( 'categories' )
				: undefined,
			currentPostTags: getEditedPostAttribute
				? getEditedPostAttribute( 'tags' )
				: undefined,
			currentPostType: getCurrentPostType ? getCurrentPostType() : null,
		};
	}, [] );

	/** Related posts need a post: a page or a template shows the normal query */
	const queryAttributes = resolveRelatedPosts(
		attributes,
		currentPostCategories,
		currentPostTags
	);

	/** Construct dynamic query arguments for the REST API */
	const queryArgs = getPostQueryArgs(
		queryAttributes,
		// The server runs one query per request and reads the Desktop count
		// and offset, so the preview does the same on every device.
		'Desktop',
		currentPostId,
		taxonomies,
		currentPostCategories,
		currentPostTags
	);

	/** Fetch posts using global usePostQuery hook */
	const resolvedPostType =
		queryAttributes.useRelatedPostsQuery && currentPostType
			? currentPostType
			: postType;
	const { posts, isLoading } = usePostQuery( queryArgs, resolvedPostType );

	// The play/pause choice read when the button is pressed.
	const pressedChoiceRef = useRef< PreviewChoice >( null );

	// Selecting or deselecting the block ends the button's choice.
	useEffect( () => {
		setPreviewChoice( null );
	}, [ isSelected ] );

	/** Ref for panel settings focus management */
	const panelRef = useRef< HTMLDivElement >( null );
	SwitchToBlockSettings( panelRef );
	const mergedBlockRef = useMergeRefs( [ blockProps.ref, panelRef ] );

	/** Swiper of the preview, the refs it works on and the Newsroom queue's active story */
	const {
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
	} = useEditorSlider( {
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
	} );

	const skeletonColumns = Math.max(
		1,
		Math.round( Number( carouselPerColumn?.[ deviceType ] ) || 3 )
	);

	const handleSelectPreset = ( presetSlug: string ) => {
		const updates = buildPresetUpdates(
			presetSlug,
			attributes,
			POST_CAROUSEL_PRESETS
		);
		if ( updates ) {
			setAttributes( {
				...updates,
				...( updates.postLayoutMode === 'grid'
					? gridPostCountUpdates( attributes )
					: {} ),
			} );
		}
	};

	const rawPostsPerPage = attributes?.postsPerPage;
	const currentPostCount =
		typeof rawPostsPerPage === 'object' && rawPostsPerPage !== null
			? Number( rawPostsPerPage?.Desktop ?? 6 ) || 6
			: Number( rawPostsPerPage ) || 6;

	// With hand-picked posts the count is the number of posts picked.
	const hasPickedPosts =
		! queryAttributes.useRelatedPostsQuery &&
		parsePostIds( attributes?.includePosts ).length > 0;

	const handleUpdatePostCount = ( delta: number ) => {
		const newCount = Math.max(
			1,
			Math.min( 30, currentPostCount + delta )
		);
		setAttributes( { postsPerPage: toAllDevices( newCount ) } );
	};

	const hasActiveFilters = Boolean(
		( attributes?.categories && attributes.categories.length > 0 ) ||
			( attributes?.tags && attributes.tags.length > 0 ) ||
			( attributes?.authors && attributes.authors.length > 0 ) ||
			( typeof attributes?.searchQuery === 'string' &&
				attributes.searchQuery.trim() !== '' ) ||
			( typeof attributes?.excludePosts === 'string' &&
				attributes.excludePosts.trim() !== '' ) ||
			hasPickedPosts ||
			( typeof attributes?.metaKey === 'string' &&
				attributes.metaKey.trim() !== '' ) ||
			( attributes?.dateRange && attributes.dateRange !== 'any' ) ||
			( attributes?.taxonomyQuery &&
				typeof attributes.taxonomyQuery === 'object' &&
				Object.keys( attributes.taxonomyQuery ).length > 0 ) ||
			( typeof attributes?.offset === 'object' &&
				( Number( attributes.offset?.Desktop ) > 0 ||
					Number( attributes.offset?.Tablet ) > 0 ||
					Number( attributes.offset?.Mobile ) > 0 ) ) ||
			attributes?.excludeCurrentPost === true ||
			attributes?.stickyPosts === 'only' ||
			attributes?.useRelatedPostsQuery === true
	);

	const handleResetFilters = () => {
		setAttributes( {
			categories: [],
			tags: [],
			authors: [],
			searchQuery: '',
			excludePosts: '',
			includePosts: '',
			...( attributes?.orderBy === 'post__in'
				? { orderBy: 'date' }
				: {} ),
			metaKey: '',
			metaValue: '',
			dateRange: 'any',
			taxonomyQuery: {},
			offset: { Desktop: 0, Tablet: 0, Mobile: 0 },
			excludeCurrentPost: false,
			stickyPosts: 'include',
			useRelatedPostsQuery: false,
		} );
	};

	const currentHeroHeight = heroHeightFor( deviceType, attributes );

	return (
		<>
			<BlockControls group="other">
				<ToolbarDropdownMenu
					icon="layout"
					label={ __( 'Card Preset', 'gslider-blocks' ) }
					controls={ POST_CAROUSEL_PRESETS.map( ( preset ) => ( {
						title: preset.label,
						isActive: activePresetStyle === preset.value,
						onClick: () => handleSelectPreset( preset.value ),
					} ) ) }
				/>
				{ ! hasPickedPosts && (
					<ToolbarGroup>
						<ToolbarButton
							icon="minus"
							label={ __(
								'Decrease Posts Count',
								'gslider-blocks'
							) }
							onClick={ () => handleUpdatePostCount( -1 ) }
							disabled={ currentPostCount <= 1 }
						/>
						<span
							className="gslider-toolbar-post-count-label"
							role="status"
							aria-label={ sprintf(
								/* translators: %d: number of posts per page */
								__( 'Posts count: %d', 'gslider-blocks' ),
								currentPostCount
							) }
							title={ __( 'Posts per page', 'gslider-blocks' ) }
						>
							{ currentPostCount }
						</span>
						<ToolbarButton
							icon="plus"
							label={ __(
								'Increase Posts Count',
								'gslider-blocks'
							) }
							onClick={ () => handleUpdatePostCount( 1 ) }
							disabled={ currentPostCount >= 30 }
						/>
					</ToolbarGroup>
				) }
			</BlockControls>

			<Inspector
				attributes={ attributes }
				setAttributes={ setAttributes }
			/>

			<div { ...blockProps } ref={ mergedBlockRef }>
				{ ( isLoading || ! posts ) && (
					<SkeletonLoader
						postLayoutMode={ activeLayoutMode }
						columns={ skeletonColumns }
						gap={ carouselPerColumnGap?.[ deviceType ] ?? 20 }
						heroHeight={ currentHeroHeight }
						newsroomWidth={ newsroomMainWidth }
					/>
				) }

				{ ! isLoading && posts && posts.length === 0 && (
					<EmptyPostsState
						hasActiveFilters={ hasActiveFilters }
						onResetFilters={ handleResetFilters }
					/>
				) }

				{ ! isLoading && posts && posts.length > 0 && (
					<div
						className={
							activeLayoutMode === 'newsroom'
								? 'gslider-newsroom-main swiper'
								: 'swiper'
						}
						ref={ swiperContainerRef }
						role="region"
						aria-label={
							activeLayoutMode === 'newsroom'
								? __( 'Featured Story', 'gslider-blocks' )
								: __( 'Post Carousel', 'gslider-blocks' )
						}
						key={ posts.map( ( p ) => p.id ).join( '-' ) }
					>
						{ showsPlayPause && (
							<button
								type="button"
								className="gslider-play-pause"
								aria-label={
									isHeld
										? __(
												'Play carousel',
												'gslider-blocks'
										  )
										: __(
												'Pause carousel',
												'gslider-blocks'
										  )
								}
								// The press may select the block, which holds it before the
								// click lands, so the choice is the icon shown at the press.
								onPointerDown={ ( event ) => {
									event.stopPropagation();
									pressedChoiceRef.current = isHeld
										? 'play'
										: 'pause';
								} }
								onMouseDown={ ( event ) => {
									event.preventDefault();
									event.stopPropagation();
								} }
								onClick={ ( event ) => {
									event.stopPropagation();
									setPreviewChoice(
										pressedChoiceRef.current ??
											( isHeld ? 'play' : 'pause' )
									);
									pressedChoiceRef.current = null;
								} }
							>
								<svg
									className="gslider-play-pause-icon is-pause"
									viewBox="0 0 24 24"
									aria-hidden="true"
									focusable="false"
								>
									<rect
										x="6"
										y="5"
										width="4"
										height="14"
										rx="1"
									/>
									<rect
										x="14"
										y="5"
										width="4"
										height="14"
										rx="1"
									/>
								</svg>
								<svg
									className="gslider-play-pause-icon is-play"
									viewBox="0 0 24 24"
									aria-hidden="true"
									focusable="false"
								>
									<path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" />
								</svg>
							</button>
						) }
						{ canShowAutoplayProgress &&
							( autoplayProgressPosition === 'top' ||
								! autoplayProgressPosition ) && (
								<div
									className="gslider-autoplay-progress position-top"
									aria-hidden="true"
								>
									<span
										className="gslider-autoplay-progress-fill"
										ref={ autoplayProgressFillRef }
									/>
								</div>
							) }
						<GridSwiperWrapper
							isGridLayout={ isGridLayout }
							pageSize={ gridPageSize(
								attributes?.gridPageShape
							) }
						>
							{ posts.map( ( post ) => (
								<PostCard
									key={ post.id }
									post={ post }
									attributes={ attributes }
									activeLayoutMode={ activeLayoutMode }
									isGridLayout={ isGridLayout }
									isEqualHeight={ isEqualHeight }
									isCardClickable={ isCardClickable }
									hasEntranceAnimation={
										hasEntranceAnimation
									}
									normalizedContentOrder={
										normalizedContentOrder
									}
								/>
							) ) }
						</GridSwiperWrapper>

						{ canShowAutoplayProgress &&
							autoplayProgressPosition === 'bottom' && (
								<div
									className="gslider-autoplay-progress position-bottom"
									aria-hidden="true"
								>
									<span
										className="gslider-autoplay-progress-fill"
										ref={ autoplayProgressFillRef }
									/>
								</div>
							) }

						{ canShowNavigation &&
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

						{ canShowNavigation &&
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
										{ renderCustomArrowIcon(
											navigationArrowsIconLeftAlign,
											navigationArrowsIconLeft,
											navigationArrowsIconLeftImageUrl,
											navigationArrowsIconLeftImageAlt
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
										{ renderCustomArrowIcon(
											navigationArrowsIconRightAlign,
											navigationArrowsIconRight,
											navigationArrowsIconRightImageUrl,
											navigationArrowsIconRightImageAlt
										) }
									</div>
								</div>
							) }

						{ /* Pagination inside swiper container */ }
						{ canShowPagination && (
							<div
								className={ paginationClassName( 'inside' ) }
								ref={ paginationInsideRef }
							></div>
						) }
					</div>
				) }

				{ hasThumbStrip && ! isLoading && posts && posts.length > 0 && (
					<NewsroomQueue
						posts={ posts }
						queueRef={ thumbStripRef }
						activeIndex={ -1 }
						showReadingTime={ showReadingTime }
						variant="thumbs"
						onSelectIndex={ ( idx ) => {
							if ( swiperInstanceRef.current?.params?.loop ) {
								swiperInstanceRef.current.slideToLoop( idx );
							} else {
								swiperInstanceRef.current?.slideTo( idx );
							}
						} }
					/>
				) }

				{ activeLayoutMode === 'newsroom' &&
					! isLoading &&
					posts &&
					posts.length > 0 && (
						<NewsroomQueue
							posts={ posts }
							queueRef={ queueContainerRef }
							activeIndex={ activeQueueIndex }
							showReadingTime={ showReadingTime }
							onSelectIndex={ ( idx ) => {
								if ( swiperInstanceRef.current ) {
									if (
										swiperInstanceRef.current.params?.loop
									) {
										swiperInstanceRef.current.slideToLoop(
											idx
										);
									} else {
										swiperInstanceRef.current.slideTo(
											idx
										);
									}
								}
								setActiveQueueIndex( idx );
							} }
						/>
					) }

				{ canShowNavigation &&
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

				{ canShowNavigation &&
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
								{ renderCustomArrowIcon(
									navigationArrowsIconLeftAlign,
									navigationArrowsIconLeft,
									navigationArrowsIconLeftImageUrl,
									navigationArrowsIconLeftImageAlt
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
								{ renderCustomArrowIcon(
									navigationArrowsIconRightAlign,
									navigationArrowsIconRight,
									navigationArrowsIconRightImageUrl,
									navigationArrowsIconRightImageAlt
								) }
							</div>
						</div>
					) }

				{ /* Pagination outside swiper container */ }
				{ canShowPagination && (
					<div
						className={ paginationClassName( 'outside' ) }
						ref={ paginationOutsideRef }
						aria-label={ __(
							'Carousel pagination',
							'gslider-blocks'
						) }
					></div>
				) }
			</div>
			<style>{ blockStyle }</style>
		</>
	);
}
