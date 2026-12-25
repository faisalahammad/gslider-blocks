/* eslint-disable import/no-unresolved */
import { __, _n, sprintf } from '@wordpress/i18n';
import {
	getFeaturedImageUrl,
	getSiteFormattedDate,
	decodeHtmlEntities,
	calculateReadingTime,
} from '@Utils/postHelpers';
import ThumbnailStrip from '@Carousel/ThumbnailStrip';

/**
 * Calculates estimated reading time for a post in minutes.
 *
 * @param {Object} post Post object from WordPress REST API.
 * @return {string} Formatted localized reading time or date string.
 */
const getReadingTime = ( post ) => {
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
 * @param {Object}   props                 Component props.
 * @param {Array}    props.posts           Queried post items.
 * @param {Object}   props.queueRef        React ref for the queue Swiper container.
 * @param {Function} props.onSelectIndex   Click callback to navigate the main slider.
 * @param {number}   props.activeIndex     Active slide index.
 * @param {boolean}  props.showReadingTime Whether reading time is enabled.
 * @param {string}   props.variant         `newsroom` (headline list) or `thumbs` (thumbnail strip under a one-post carousel).
 * @return {JSX.Element} Rendered aside element.
 */
export default function NewsroomQueue( {
	posts,
	queueRef,
	onSelectIndex,
	activeIndex = 0,
	showReadingTime = true,
	variant = 'newsroom',
} ) {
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
