/* eslint-disable import/no-unresolved */
import { __, _n, sprintf } from '@wordpress/i18n';
import {
	getFeaturedImageUrl,
	getSiteFormattedDate,
	decodeHtmlEntities,
	calculateReadingTime,
} from '@Utils/postHelpers';
import ThumbnailStrip from '@Carousel/ThumbnailStrip';
import type { PostRecord } from '@Utils/postHelpers';
import type { NewsroomQueueProps } from '../types';

/**
 * Calculates estimated reading time for a post in minutes.
 *
 * @param post Post object from WordPress REST API.
 * @return Formatted localized reading time or date string.
 */
const getReadingTime = ( post: PostRecord ) => {
	const rawContent = post?.content?.rendered || '';
	if ( ! rawContent ) {
		return getSiteFormattedDate( post ) || '';
	}

	const minutes = calculateReadingTime( rawContent );

	return sprintf(
		/* translators: %d: Estimated reading time in minutes. */
		_n( '%d min read', '%d min read', minutes, 'gslider-blocks' ),
		minutes
	);
};

/**
 * Post Carousel Newsroom Stage — Synchronized Headline Queue Component.
 *
 * Renders the story playlist aside track in Gutenberg editor and
 * coordinates with Swiper Thumbs.
 *
 * @param props                 Component props.
 * @param props.posts           Queried post items.
 * @param props.queueRef        React ref for the queue Swiper container.
 * @param props.onSelectIndex   Click callback to navigate the main slider.
 * @param props.activeIndex     Active slide index.
 * @param props.showReadingTime Whether reading time is enabled.
 * @param props.variant         `newsroom` (headline list) or `thumbs` (thumbnail strip under a one-post carousel).
 * @return Rendered aside element.
 */
export default function NewsroomQueue( {
	posts,
	queueRef,
	onSelectIndex,
	activeIndex = 0,
	showReadingTime = true,
	variant = 'newsroom',
}: NewsroomQueueProps ) {
	if ( ! posts || posts.length === 0 ) {
		return null;
	}

	const items = posts.map( ( post ) => ( {
		key: `queue-${ post.id }`,
		image: getFeaturedImageUrl( post ),
		label:
			decodeHtmlEntities( post?.title?.rendered ) ||
			__( '(Untitled)', 'gslider-blocks' ),
		meta: showReadingTime
			? getReadingTime( post )
			: getSiteFormattedDate( post ) || '',
	} ) );

	return (
		<ThumbnailStrip
			items={ items }
			className={
				variant === 'thumbs'
					? 'gslider-post-thumbs swiper'
					: 'gslider-newsroom-queue swiper'
			}
			label={
				variant === 'thumbs'
					? __( 'Post thumbnails', 'gslider-blocks' )
					: __( 'Story Playlist', 'gslider-blocks' )
			}
			stripRef={ queueRef }
			activeIndex={ activeIndex }
			onSelectIndex={ onSelectIndex }
		/>
	);
}
