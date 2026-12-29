/* eslint-disable import/no-unresolved */
/**
 * News Ticker Block - Edit Component
 *
 * Shows the same markup the PHP renderer prints and starts the same ticker,
 * so the canvas matches the page.
 */

import { __ } from '@wordpress/i18n';
import { useBlockProps } from '@wordpress/block-editor';
import { useSelect } from '@wordpress/data';
import { useEffect, useRef } from '@wordpress/element';
import { useMergeRefs } from '@wordpress/compose';
import { Spinner } from '@wordpress/components';
import useBlockIdGenerator from '@Utils/useBlockIdGenerator';
import usePostQuery from '@Utils/hooks/usePostQuery';
import { getPostQueryArgs } from '@Utils/getPostQueryArgs';
import { resolveRelatedPosts } from '@Utils/relatedPosts';
import { decodeHtmlEntities, getSiteFormattedDate } from '@Utils/postHelpers';
import LoadGoogleFont from '@Utils/loadGoogleFont';
import { useDeviceType } from '@Utils/displayType';
import SwitchToBlockSettings from '@Utils/switchToBlockSettings';
import EmptyPostsState from './components/EmptyPostsState';
import useDerivedAttributes from '@Carousel/inspector/useDerivedAttributes';
import Inspector from './inspector';
import generateNewsTickerStyle from './styling';
import buildTickerSettings, {
	resolveTickerEffect,
	resolveTickerStyle,
} from './tickerSettings';
import initNewsTicker from './ticker';
import type { PostRecord } from '@Utils/postHelpers';
import type {
	CoreSelectors,
	Device,
	EditProps,
	EditorSelectors,
	NewsTickerAttributes,
	TickerPost,
} from './types';

/** Editor-only attributes that must not make useBlockIdGenerator issue a new ID. */
const BLOCK_ID_EXCLUDE_KEYS = [ 'deviceType' ];

/**
 * Fallback for missing editor data. One shared array keeps the useSelect
 * result stable; a new [] on every call makes it re-render and warn.
 */
const NO_ITEMS: never[] = [];

/** Headlines shown in the inserter preview. */
const PREVIEW_POSTS: TickerPost[] = [
	{
		id: 1,
		title: __( 'Markets rally as the new season opens', 'gslider-blocks' ),
	},
	{
		id: 2,
		title: __(
			'City council approves the riverside park',
			'gslider-blocks'
		),
	},
];

/** Chevron of the previous and next buttons. */
const Chevron = () => (
	<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
		<path d="M14.6 7l-1.2-1L8 12l5.4 6 1.2-1-4.6-5z" />
	</svg>
);

/**
 * Whether any query filter narrows the posts.
 *
 * @param attributes Block attributes.
 * @return True when a filter is set.
 */
const hasQueryFilters = ( attributes: NewsTickerAttributes ) =>
	Boolean(
		attributes.categories?.length ||
			attributes.tags?.length ||
			attributes.authors?.length ||
			attributes.searchQuery?.trim?.() ||
			attributes.excludePosts?.trim?.() ||
			attributes.includePosts?.trim?.() ||
			attributes.metaKey?.trim?.() ||
			( attributes.dateRange && attributes.dateRange !== 'any' ) ||
			Object.keys( attributes.taxonomyQuery || {} ).length ||
			Number( attributes.offset?.Desktop ) > 0 ||
			attributes.excludeCurrentPost ||
			attributes.stickyPosts === 'only' ||
			attributes.useRelatedPostsQuery
	);

/**
 * Edit component.
 *
 * @param props               Block props.
 * @param props.attributes    Block attributes.
 * @param props.setAttributes Attribute setter.
 * @param props.clientId      Block client ID.
 * @param props.isSelected    Whether the block is selected.
 * @return Editor markup.
 */
export default function Edit( {
	attributes,
	setAttributes,
	clientId,
	isSelected,
}: EditProps ) {
	const {
		blockId,
		preview,
		showLabel,
		labelText,
		showDate,
		autoplay,
		showPlayPause,
		showNavigation,
		globalID,
		globalClass,
		labelFontFamily,
		headlineFontFamily,
		dateFontFamily,
		postType,
	} = attributes;

	useBlockIdGenerator( {
		clientId,
		blockId,
		blockPrefix: 'gslider-news-ticker',
		isSelected,
		attributes,
		setAttributes,
		excludeKeys: BLOCK_ID_EXCLUDE_KEYS,
	} );

	const setDerivedAttributes = useDerivedAttributes(
		attributes,
		setAttributes
	);
	const deviceType = useDeviceType() as Device;
	useEffect( () => {
		setDerivedAttributes( { deviceType } );
	}, [ deviceType, setDerivedAttributes ] );
	useEffect( () => {
		if ( blockId ) {
			setDerivedAttributes( {
				blockStyle: generateNewsTickerStyle( attributes ),
			} );
		}
	}, [ attributes, blockId, setDerivedAttributes ] );

	LoadGoogleFont( labelFontFamily );
	LoadGoogleFont( headlineFontFamily );
	LoadGoogleFont( dateFontFamily );

	const { currentPostId, taxonomies, postCategories, postTags, currentType } =
		useSelect( ( select ) => {
			const editor = ( select( 'core/editor' ) || {} ) as EditorSelectors;
			return {
				currentPostId: editor.getCurrentPostId?.() ?? null,
				taxonomies:
					( select( 'core' ) as CoreSelectors ).getTaxonomies?.() ||
					NO_ITEMS,
				postCategories: editor.getEditedPostAttribute?.( 'categories' ),
				postTags: editor.getEditedPostAttribute?.( 'tags' ),
				currentType: editor.getCurrentPostType?.() ?? null,
			};
		}, [] );

	// Related posts need a post: a page or a template shows the normal query.
	const queryAttributes = resolveRelatedPosts(
		attributes,
		postCategories,
		postTags
	);
	const queryArgs = getPostQueryArgs(
		queryAttributes,
		// The server runs one query and reads the Desktop count and offset.
		'Desktop',
		currentPostId,
		taxonomies,
		postCategories,
		postTags
	);
	const { posts: queriedPosts, isLoading } = usePostQuery(
		queryArgs,
		queryAttributes.useRelatedPostsQuery && currentType
			? currentType
			: postType
	);
	const posts: TickerPost[] | null = preview ? PREVIEW_POSTS : queriedPosts;
	const postCount = posts?.length || 0;

	const label =
		( labelText || '' ).trim() || __( 'Breaking News', 'gslider-blocks' );
	const tickerStyle = resolveTickerStyle( attributes );
	const isMarquee = tickerStyle === 'marquee';
	const isTypewriter = tickerStyle === 'typewriter';
	const settings = buildTickerSettings( attributes, postCount );
	const settingsKey = JSON.stringify( settings );
	// A marquee always moves and has no headline to step to; the typewriter always types.
	const canPlay =
		( isMarquee || isTypewriter || autoplay !== false ) && postCount > 1;
	const hasNavigation = ! isMarquee && showNavigation !== false;
	const hasControls =
		postCount > 1 &&
		( hasNavigation || ( canPlay && showPlayPause !== false ) );

	const blockProps = useBlockProps( {
		className: [
			'gslider-news-ticker-wrapper',
			blockId,
			`is-effect-${ resolveTickerEffect( attributes ) }`,
			`is-style-${ tickerStyle }`,
			( globalClass || '' ).trim(),
		]
			.filter( Boolean )
			.join( ' ' ),
		...( globalID ? { id: globalID } : {} ),
	} );

	const wrapperRef = useRef< HTMLDivElement >( null );
	const panelRef = useRef< HTMLDivElement >( null );
	SwitchToBlockSettings( panelRef );
	const mergedRef = useMergeRefs( [ blockProps.ref, wrapperRef, panelRef ] );

	// Restart the ticker whenever the headlines or its settings change.
	useEffect( () => {
		const wrapper = wrapperRef.current;
		const SwiperClass = wrapper?.ownerDocument?.defaultView?.Swiper;
		if ( ! wrapper || ! postCount ) {
			return undefined;
		}
		return initNewsTicker(
			SwiperClass || window.Swiper,
			wrapper,
			JSON.parse( settingsKey )
		);
	}, [
		settingsKey,
		tickerStyle,
		postCount,
		posts,
		showDate,
		showNavigation,
		showPlayPause,
	] );

	const renderBody = () => {
		if ( ! preview && ( isLoading || ! queriedPosts ) ) {
			return (
				<div className="gslider-news-ticker-loading">
					<Spinner />
				</div>
			);
		}
		if ( ! postCount ) {
			return (
				<EmptyPostsState
					hasActiveFilters={ hasQueryFilters( attributes ) }
					onResetFilters={ () =>
						setAttributes( {
							categories: [],
							tags: [],
							authors: [],
							searchQuery: '',
							excludePosts: '',
							includePosts: '',
							metaKey: '',
							metaValue: '',
							dateRange: 'any',
							taxonomyQuery: {},
							offset: { Desktop: 0, Tablet: 0, Mobile: 0 },
							excludeCurrentPost: false,
							stickyPosts: 'include',
							useRelatedPostsQuery: false,
						} )
					}
				/>
			);
		}

		return (
			<>
				{ showLabel !== false && (
					<div className="gslider-news-ticker-label">
						<span className="gslider-news-ticker-label-text">
							{ label }
						</span>
					</div>
				) }
				<div
					className="gslider-news-ticker-track swiper"
					role="region"
					aria-label={ label }
				>
					<div className="swiper-wrapper">
						{ posts!.map( ( post ) => {
							const title =
								decodeHtmlEntities(
									( ( post.title as PostRecord[ 'title' ] )
										?.rendered ??
										post.title ??
										'' ) as string
								).replace( /<[^>]*>/g, '' ) ||
								__( '(no title)', 'gslider-blocks' );
							return (
								<div
									key={ post.id }
									className="swiper-slide gslider-news-ticker-item"
								>
									<a
										className="gslider-news-ticker-link"
										href={ post.link || '#' }
										title={ title }
										onClick={ ( event ) =>
											event.preventDefault()
										}
									>
										{ isTypewriter ? (
											<>
												<span
													className="gslider-news-ticker-typed"
													aria-hidden="true"
												/>
												<span className="gslider-news-ticker-full">
													{ title }
												</span>
											</>
										) : (
											title
										) }
									</a>
									{ showDate !== false && post.date && (
										<>
											{ ' ' }
											<time
												className="gslider-news-ticker-date"
												dateTime={ post.date }
											>
												{ getSiteFormattedDate(
													post as PostRecord
												) }
											</time>
										</>
									) }
								</div>
							);
						} ) }
					</div>
				</div>
				{ hasControls && (
					<div className="gslider-news-ticker-controls">
						{ hasNavigation && (
							<button
								type="button"
								className="gslider-news-ticker-button gslider-news-ticker-prev"
								aria-label={ __(
									'Previous headline',
									'gslider-blocks'
								) }
							>
								<Chevron />
							</button>
						) }
						{ canPlay && showPlayPause !== false && (
							<button
								type="button"
								className="gslider-news-ticker-button gslider-news-ticker-toggle"
								aria-label={ __(
									'Pause ticker',
									'gslider-blocks'
								) }
								data-label-pause={ __(
									'Pause ticker',
									'gslider-blocks'
								) }
								data-label-play={ __(
									'Play ticker',
									'gslider-blocks'
								) }
							>
								<svg
									className="is-pause"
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
									className="is-play"
									viewBox="0 0 24 24"
									aria-hidden="true"
									focusable="false"
								>
									<path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" />
								</svg>
							</button>
						) }
						{ hasNavigation && (
							<button
								type="button"
								className="gslider-news-ticker-button gslider-news-ticker-next"
								aria-label={ __(
									'Next headline',
									'gslider-blocks'
								) }
							>
								<Chevron />
							</button>
						) }
					</div>
				) }
			</>
		);
	};

	return (
		<>
			<Inspector
				attributes={ attributes }
				setAttributes={ setAttributes }
			/>
			<div { ...blockProps } ref={ mergedRef }>
				{ renderBody() }
			</div>
			<style>{ attributes.blockStyle }</style>
		</>
	);
}
