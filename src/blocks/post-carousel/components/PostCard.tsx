/* eslint-disable import/no-unresolved, jsx-a11y/anchor-is-valid */
/**
 * One post card of the Post Carousel editor preview.
 *
 * Mirrors the card PostCarouselRenderer prints on the page: the image, the
 * categories and tags, the title, the excerpt, the meta row and the Read
 * More button, in the order the block stores. Links do not navigate in the
 * editor.
 */
import { __, _n, sprintf } from '@wordpress/i18n';
import { Fragment, cloneElement } from '@wordpress/element';
import renderSVG from '@Components/icon-picker/components/icon-picker/controls/renderIcon';
import {
	getFeaturedImageUrl,
	getPostCategories,
	getPostTags,
	getExcerpt,
	getAuthorName,
	areAvatarsEnabled,
	getAuthorAvatarUrl,
	getSiteFormattedDate,
	calculateReadingTime,
	getRelativeDate,
	getCommentCount,
	decodeHtmlEntities,
} from '@Utils/postHelpers';
import type { ElementType, ReactElement, ReactNode } from 'react';
import type { PostCardProps } from '../types';

/**
 * A post card: a slide of the carousel, or a tile of an Overlay Grid page.
 *
 * @param props                        Component properties.
 * @param props.post                   Post from the REST API.
 * @param props.attributes             Block attributes.
 * @param props.activeLayoutMode       Layout mode of the block.
 * @param props.isGridLayout           Whether the layout is the Overlay Grid.
 * @param props.isEqualHeight          Whether the cards share one height.
 * @param props.isCardClickable        Whether the whole card is a link.
 * @param props.hasEntranceAnimation   Whether the cards animate in.
 * @param props.normalizedContentOrder Card parts in the stored order.
 * @return The card.
 */
const PostCard = ( {
	post,
	attributes,
	activeLayoutMode,
	isGridLayout,
	isEqualHeight,
	isCardClickable,
	hasEntranceAnimation,
	normalizedContentOrder,
}: PostCardProps ) => {
	const {
		deviceType,
		showFeaturedImage,
		showPostTitle,
		showExcerpt,
		showMeta,
		showMetaAuthor,
		showMetaAvatar,
		showMetaDate,
		showReadingTime,
		showCommentCount,
		dateFormat,
		taxonomyMaxCount,
		metaSeparator,
		showTaxonomy,
		timelineDatePosition,
		horizontalMediaPosition,
		enableLazyLoad,
		enableFallbackThumbnail,
		fallbackThumbnailUrl,
		postTaxonomyDisplay,
		readMoreButtonText,
		showReadMoreButton,
		readMoreButtonIconSwitcher,
		readMoreButtonIconType,
		readMoreButtonIconPosition,
		readMoreButtonIcon,
		readMoreButtonIconImageUrl,
		readMoreButtonIconImageAlt,
		postTitleHtmlTag,
		enablePostTitleLimit,
		postTitleLimitType,
		postTitleLimit,
		postTitleLimitSuffix,
		enablePostTitleLink,
		enablePostTitleHoverUnderlineAnim,
		showPostTitleDivider,
		postExcerptHtmlTag,
		enablePostExcerptLimit,
		postExcerptLimitType,
		postExcerptLimit,
		postExcerptLimitSuffix,
		postExcerptSource,
		postExcerptLineClamp,
		cardEntranceAnimation,
		enableCardTilt,
		enableTaxonomyBadgeOverlay,
		taxonomyBadgeOverlayPosition,
		taxonomyBadgeOverlayVisibility,
	} = attributes;

	const postTitleText =
		decodeHtmlEntities( post?.title?.rendered ) ||
		__( '(Untitled)', 'gslider-blocks' );
	const featuredImageUrl = getFeaturedImageUrl( post );
	const categories = getPostCategories( post );
	const tags = getPostTags( post );
	const excerpt = getExcerpt( post, 20, {
		enablePostExcerptLimit,
		postExcerptLimitType,
		postExcerptLimit,
		postExcerptLimitSuffix,
		postExcerptSource,
		deviceType: 'Desktop',
	} );
	const authorName = getAuthorName( post );
	const authorAvatarUrl = getAuthorAvatarUrl( post );
	const canShowAvatar =
		areAvatarsEnabled( post ) && ( showMetaAvatar?.[ deviceType ] ?? true );
	const formattedDate = getSiteFormattedDate( post );
	const TagName = ( postTitleHtmlTag || 'h3' ) as ElementType;
	const ExcerptTagName = ( postExcerptHtmlTag || 'p' ) as ElementType;

	const renderTaxonomies = () => {
		if ( ! showTaxonomy?.[ deviceType ] ) {
			return null;
		}
		const showCat =
			postTaxonomyDisplay === 'category' ||
			postTaxonomyDisplay === 'both';
		const showTag =
			postTaxonomyDisplay === 'tag' || postTaxonomyDisplay === 'both';

		const hasCat = showCat && categories.length > 0;
		const hasTag = showTag && tags.length > 0;

		if ( ! hasCat && ! hasTag ) {
			return null;
		}

		const maxCount = Math.min(
			5,
			Math.max(
				1,
				parseInt( taxonomyMaxCount as unknown as string, 10 ) || 2
			)
		);
		const visibleCats = categories.slice( 0, maxCount );
		const catOverflow = categories.length - visibleCats.length;
		const visibleTags = tags.slice( 0, maxCount );
		const tagOverflow = tags.length - visibleTags.length;

		return (
			<Fragment key="categories">
				{ hasCat && (
					<div
						key="categories-wrap"
						className="gslider-post-carousel-categories"
					>
						{ visibleCats.map( ( cat ) => (
							<span
								key={ `cat-${ cat.id }` }
								className="gslider-category-item"
							>
								{ decodeHtmlEntities( cat.name ) }
							</span>
						) ) }
						{ catOverflow > 0 && (
							<span className="gslider-category-item is-more-badge">
								<span className="screen-reader-text">
									{ sprintf(
										/* translators: %d: Number of remaining categories. */
										_n(
											'%d more category',
											'%d more categories',
											catOverflow,
											'gslider-blocks'
										),
										catOverflow
									) }
								</span>
								<span aria-hidden="true">+{ catOverflow }</span>
							</span>
						) }
					</div>
				) }
				{ hasTag && (
					<div key="tags-wrap" className="gslider-post-carousel-tags">
						{ visibleTags.map( ( tag ) => (
							<span
								key={ `tag-${ tag.id }` }
								className="gslider-tag-item"
							>
								{ decodeHtmlEntities( tag.name ) }
							</span>
						) ) }
						{ tagOverflow > 0 && (
							<span className="gslider-tag-item is-more-badge">
								<span className="screen-reader-text">
									{ sprintf(
										/* translators: %d: Number of remaining tags. */
										_n(
											'%d more tag',
											'%d more tags',
											tagOverflow,
											'gslider-blocks'
										),
										tagOverflow
									) }
								</span>
								<span aria-hidden="true">+{ tagOverflow }</span>
							</span>
						) }
					</div>
				) }
			</Fragment>
		);
	};

	const sanitizedFallbackUrl =
		typeof fallbackThumbnailUrl === 'string' &&
		/^(?:https?:\/\/|\/)/i.test( fallbackThumbnailUrl.trim() )
			? fallbackThumbnailUrl.trim()
			: '';
	const allowFallback = enableFallbackThumbnail ?? true;
	const hasThumbnailMedia = Boolean( featuredImageUrl || allowFallback );
	// The title already links to the post, so the image
	// link is a pointer-only duplicate, as in PHP.
	const titleIsLink = Boolean(
		enablePostTitleLink &&
			showPostTitle?.Desktop &&
			showPostTitle?.Tablet &&
			showPostTitle?.Mobile
	);
	const hasRenderedThumbnail = Boolean(
		showFeaturedImage?.[ deviceType ] && hasThumbnailMedia
	);

	let thumbnailMedia = null;
	if ( featuredImageUrl ) {
		thumbnailMedia = (
			<img
				src={ featuredImageUrl }
				alt={ postTitleText }
				loading={ enableLazyLoad ? 'lazy' : undefined }
			/>
		);
	} else if ( sanitizedFallbackUrl ) {
		thumbnailMedia = (
			<img
				className="gslider-post-carousel-fallback-img"
				src={ sanitizedFallbackUrl }
				alt={ postTitleText }
				loading={ enableLazyLoad ? 'lazy' : undefined }
			/>
		);
	} else {
		thumbnailMedia = (
			<svg
				className="gslider-post-carousel-placeholder-svg"
				viewBox="0 0 400 225"
				width="400"
				height="225"
				aria-hidden="true"
				focusable="false"
				preserveAspectRatio="xMidYMid slice"
			>
				<rect width="400" height="225" fill="#f1f5f9" />
				<rect
					x="164"
					y="84"
					width="72"
					height="56"
					rx="8"
					fill="#cbd5e1"
				/>
				<circle cx="184" cy="102" r="6" fill="#94a3b8" />
				<path
					d="M172 132 L194 110 L210 124 L222 114 L232 132 Z"
					fill="#94a3b8"
				/>
			</svg>
		);
	}

	return (
		<div
			className={
				isGridLayout ? 'gslider-post-grid-item' : 'swiper-slide'
			}
		>
			<div className="gslider-post-carousel-content-wrapper">
				<article
					className={ `gslider-post-carousel-card${
						isEqualHeight ? ' has-equal-height' : ''
					}${ isCardClickable ? ' is-clickable' : '' }${
						activeLayoutMode === 'horizontal'
							? ` media-position-${
									horizontalMediaPosition === 'right'
										? 'right'
										: 'left'
							  }${
									! hasRenderedThumbnail
										? ' has-no-image'
										: ''
							  }`
							: ''
					}${
						activeLayoutMode === 'timeline'
							? ' is-timeline-card'
							: ''
					}${
						hasEntranceAnimation
							? ` animated ${ cardEntranceAnimation } gslider-has-entrance-anim`
							: ''
					}${ enableCardTilt ? ' gslider-has-tilt' : '' }` }
				>
					{ ( () => {
						const renderGroupMap: Record< string, ReactNode > = {
							thumbnail: hasRenderedThumbnail ? (
								<div
									key="thumbnail"
									className="gslider-post-carousel-image"
								>
									<a
										className="gslider-post-thumb-link"
										href="#"
										onClick={ ( e ) => e.preventDefault() }
										{ ...( titleIsLink
											? {
													tabIndex: -1,
													'aria-hidden': true,
											  }
											: {
													'aria-label': postTitleText,
											  } ) }
									>
										{ thumbnailMedia }
									</a>
									{ enableTaxonomyBadgeOverlay && (
										<div
											className={ `gslider-taxonomy-badge-overlay gslider-badge-visibility-${ taxonomyBadgeOverlayVisibility } gslider-badge-position-${ taxonomyBadgeOverlayPosition }` }
										>
											{ renderTaxonomies() }
										</div>
									) }
								</div>
							) : null,

							categories:
								! enableTaxonomyBadgeOverlay ||
								! hasRenderedThumbnail
									? renderTaxonomies()
									: null,

							title: showPostTitle?.[ deviceType ]
								? ( () => {
										const rawTitleText = postTitleText;
										let trimmedTitle = rawTitleText;
										if ( enablePostTitleLimit ) {
											const limitVal = parseInt(
												postTitleLimit?.Desktop ||
													( postTitleLimitType ===
													'words'
														? '10'
														: '50' ),
												10
											);
											if (
												postTitleLimitType === 'words'
											) {
												const words =
													rawTitleText.split( /\s+/ );
												if ( words.length > limitVal ) {
													trimmedTitle =
														words
															.slice(
																0,
																limitVal
															)
															.join( ' ' ) +
														( postTitleLimitSuffix ||
															'...' );
												}
											} else if (
												rawTitleText.length > limitVal
											) {
												trimmedTitle =
													rawTitleText.substring(
														0,
														limitVal
													) +
													( postTitleLimitSuffix ||
														'...' );
											}
										}

										const wrapperClass = `gslider-post-carousel-title-wrapper${
											showPostTitleDivider
												? ' has-divider'
												: ''
										}`;
										const titleClass = `gslider-post-carousel-title${
											enablePostTitleHoverUnderlineAnim
												? ' hover-underline-anim'
												: ''
										}`;

										return (
											<div
												key="title"
												className={ wrapperClass }
											>
												<TagName
													className={ titleClass }
												>
													{ enablePostTitleLink ? (
														<a
															className="gslider-post-carousel-title-link"
															href="#"
															onClick={ ( e ) =>
																e.preventDefault()
															}
														>
															<span className="gslider-post-title-text">
																{ trimmedTitle }
															</span>
														</a>
													) : (
														<span className="gslider-post-title-text">
															{ trimmedTitle }
														</span>
													) }
												</TagName>
											</div>
										);
								  } )()
								: null,

							excerpt:
								showExcerpt?.[ deviceType ] && excerpt
									? ( () => {
											const clampValue =
												postExcerptLineClamp?.[
													deviceType
												];
											const clampStyles = clampValue
												? {
														display: '-webkit-box',
														WebkitBoxOrient:
															'vertical',
														overflow: 'hidden',
														WebkitLineClamp:
															clampValue,
												  }
												: {};

											return (
												<div
													key="excerpt"
													className="gslider-post-carousel-excerpt-wrapper"
												>
													<ExcerptTagName
														className="gslider-post-carousel-excerpt"
														style={ clampStyles }
													>
														{ excerpt }
													</ExcerptTagName>
												</div>
											);
									  } )()
									: null,

							meta: showMeta?.[ deviceType ]
								? ( () => {
										const canShowAuthor =
											( showMetaAuthor?.[ deviceType ] ??
												true ) &&
											authorName;
										// The timeline rail already shows the
										// date; the default format would repeat it.
										const canShowDate =
											( showMetaDate?.[ deviceType ] ??
												true ) &&
											post.date &&
											! (
												activeLayoutMode ===
													'timeline' &&
												dateFormat !== 'relative'
											);
										const canShowReadingTime =
											showReadingTime ?? true;
										const canShowCommentCount =
											Boolean( showCommentCount );

										if (
											! canShowAuthor &&
											! canShowDate &&
											! canShowReadingTime &&
											! canShowCommentCount
										) {
											return null;
										}

										const metaItems: ReactElement[] = [];

										if ( canShowAuthor ) {
											metaItems.push(
												<div
													key="author"
													className="gslider-post-author-wrapper"
												>
													{ canShowAvatar && (
														<div className="gslider-post-author-avatar-wrapper">
															{ authorAvatarUrl ? (
																<img
																	className="gslider-post-author-avatar"
																	src={
																		authorAvatarUrl
																	}
																	alt={
																		authorName
																	}
																	width="28"
																	height="28"
																/>
															) : (
																<svg
																	className="gslider-post-author-avatar-placeholder"
																	width="28"
																	height="28"
																	viewBox="0 0 24 24"
																	fill="none"
																	stroke="currentColor"
																	strokeWidth="2"
																>
																	<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
																	<circle
																		cx="12"
																		cy="7"
																		r="4"
																	/>
																</svg>
															) }
														</div>
													) }
													<div className="gslider-post-author">
														{ authorName }
													</div>
												</div>
											);
										}

										if ( canShowDate ) {
											const rawDate = post.date_gmt
												? `${ post.date_gmt }Z`
												: post.date;
											const dateText =
												dateFormat === 'relative'
													? getRelativeDate( rawDate )
													: formattedDate;
											metaItems.push(
												<div
													key="date"
													className="gslider-post-date-wrapper"
												>
													<time
														className="gslider-post-date"
														dateTime={ post.date }
													>
														{ dateText }
													</time>
												</div>
											);
										}

										if ( canShowReadingTime ) {
											const rawContent =
												post.content?.raw ||
												post.content?.rendered ||
												post.excerpt?.rendered ||
												'';
											const minutes =
												calculateReadingTime(
													rawContent
												);
											const readingStr = sprintf(
												/* translators: %d: Estimated reading time in minutes. */
												_n(
													'%d min read',
													'%d min read',
													minutes,
													'gslider-blocks'
												),
												minutes
											);
											metaItems.push(
												<div
													key="reading-time"
													className="gslider-post-reading-time-wrapper"
												>
													<span className="gslider-post-reading-time">
														{ readingStr }
													</span>
												</div>
											);
										}

										if ( canShowCommentCount ) {
											const commentNum =
												getCommentCount( post );
											const commentStr = sprintf(
												/* translators: %d: Number of comments. */
												_n(
													'%d comment',
													'%d comments',
													commentNum,
													'gslider-blocks'
												),
												commentNum
											);
											metaItems.push(
												<div
													key="comments"
													className="gslider-post-comments-wrapper"
												>
													<span className="gslider-post-comments">
														<svg
															className="gslider-meta-icon"
															aria-hidden="true"
															width="14"
															height="14"
															viewBox="0 0 24 24"
															fill="none"
															stroke="currentColor"
															strokeWidth="2"
															strokeLinecap="round"
															strokeLinejoin="round"
														>
															<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
														</svg>
														<a
															className="gslider-post-comments-link"
															href="#"
															onClick={ ( e ) =>
																e.preventDefault()
															}
														>
															{ commentStr }
														</a>
													</span>
												</div>
											);
										}

										if ( metaItems.length === 0 ) {
											return null;
										}

										const sepMap: Record< string, string > =
											{
												bullet: '•',
												pipe: '|',
												slash: '/',
												dash: '—',
												none: '',
											};
										const sepChar =
											sepMap[
												metaSeparator || 'bullet'
											] ?? '•';

										return (
											<div
												key="meta"
												className="gslider-post-carousel-meta"
											>
												{ metaItems.map(
													( item, idx ) =>
														idx > 0 &&
														sepChar !== ''
															? cloneElement(
																	item,
																	null!,
																	<span
																		className="gslider-meta-sep"
																		aria-hidden="true"
																	>
																		{
																			sepChar
																		}
																	</span>,
																	item.props
																		.children
															  )
															: item
												) }
											</div>
										);
								  } )()
								: null,

							readmore: showReadMoreButton?.[ deviceType ]
								? ( () => {
										const readMoreText =
											readMoreButtonText ||
											__( 'Read More', 'gslider-blocks' );
										const hasIcon =
											readMoreButtonIconSwitcher;

										let iconMarkup = null;
										if ( hasIcon ) {
											if (
												readMoreButtonIconType ===
													'icon' &&
												readMoreButtonIcon
											) {
												iconMarkup = (
													<span
														className={ `gslider-readmore-icon-wrap${
															/(^|-)(left|right)(-|$)/.test(
																readMoreButtonIcon
															)
																? ' is-directional'
																: ''
														}` }
													>
														{ renderSVG(
															readMoreButtonIcon
														) }
													</span>
												);
											} else if (
												readMoreButtonIconType ===
													'image' &&
												readMoreButtonIconImageUrl
											) {
												iconMarkup = (
													<span className="gslider-readmore-icon-wrap">
														<img
															src={
																readMoreButtonIconImageUrl
															}
															alt={
																readMoreButtonIconImageAlt!
															}
														/>
													</span>
												);
											}
										}

										return (
											<div
												key="readmore"
												className="gslider-post-carousel-readmore"
											>
												<a
													className="gslider-post-carousel-readmore-btn"
													href="#"
													onClick={ ( e ) =>
														e.preventDefault()
													}
												>
													{ hasIcon &&
														readMoreButtonIconPosition ===
															'left' &&
														iconMarkup }
													<span className="gslider-readmore-text">
														{ readMoreText }
													</span>
													{ hasIcon &&
														readMoreButtonIconPosition ===
															'right' &&
														iconMarkup }
												</a>
											</div>
										);
								  } )()
								: null,
						};

						const thumbnailEl = renderGroupMap.thumbnail;
						const beforeThumb: ReactNode[] = [];
						const afterThumb: ReactNode[] = [];
						let seenThumb = ! thumbnailEl;

						normalizedContentOrder.forEach( ( groupKey ) => {
							if ( groupKey === 'thumbnail' ) {
								seenThumb = true;
								return;
							}
							const el = renderGroupMap[ groupKey ] || null;
							if ( ! el ) {
								return;
							}
							if ( seenThumb ) {
								afterThumb.push( el );
							} else {
								beforeThumb.push( el );
							}
						} );

						const hasTitleLink =
							Boolean( showPostTitle?.[ deviceType ] ) &&
							Boolean( enablePostTitleLink );

						let bodyAndThumb;
						if ( ! thumbnailEl ) {
							bodyAndThumb = (
								<div className="gslider-post-carousel-body">
									{ afterThumb }
								</div>
							);
						} else if (
							! [ 'classic', 'minimal' ].includes(
								activeLayoutMode
							)
						) {
							bodyAndThumb = (
								<>
									{ thumbnailEl }
									<div className="gslider-post-carousel-body">
										{ beforeThumb }
										{ afterThumb }
									</div>
								</>
							);
						} else if (
							afterThumb.length === 0 &&
							beforeThumb.length > 0
						) {
							bodyAndThumb = (
								<>
									<div className="gslider-post-carousel-body">
										{ beforeThumb }
									</div>
									{ thumbnailEl }
								</>
							);
						} else {
							bodyAndThumb = (
								<>
									{ beforeThumb }
									{ thumbnailEl }
									<div className="gslider-post-carousel-body">
										{ afterThumb }
									</div>
								</>
							);
						}

						return (
							<>
								{ activeLayoutMode === 'timeline' && (
									<div
										className={ `gslider-timeline-node ${
											timelineDatePosition === 'below'
												? 'date-position-below'
												: 'date-position-above'
										}` }
									>
										<div
											className="gslider-timeline-stem"
											aria-hidden="true"
										></div>
										<div
											className="gslider-timeline-dot"
											aria-hidden="true"
										>
											<div className="gslider-timeline-dot-inner"></div>
										</div>
										<time
											className="gslider-timeline-date"
											dateTime={
												post?.date
													? String( post.date ).split(
															'T'
													  )[ 0 ]
													: undefined
											}
										>
											{ formattedDate }
										</time>
									</div>
								) }
								{ bodyAndThumb }
								{ isCardClickable && ! hasTitleLink && (
									<a
										className="gslider-post-carousel-card-link"
										href="#"
										onClick={ ( e ) => e.preventDefault() }
										aria-label={ postTitleText }
									/>
								) }
							</>
						);
					} )() }
				</article>
			</div>
		</div>
	);
};

export default PostCard;
