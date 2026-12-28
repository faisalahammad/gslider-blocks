import { Children } from '@wordpress/element';

import { parsePostIds } from '@Utils/getPostQueryArgs';
import { toAllDevices } from '@Carousel/inspector/deviceIndependent';
import type { ReactElement } from 'react';
import type { GridSwiperWrapperProps, PostCarouselAttributes } from './types';

/**
 * Overlay Grid pages for the editor canvas.
 *
 * Mirrors PostCarouselRenderer::render_grid_pages(): cards are grouped into
 * Swiper slides of one page each, its size set by the page shape. Each page
 * carries `has-{n}-posts`, so a last page with fewer posts has no empty cells.
 */

/**
 * Overlay Grid page shapes and the posts each page holds, as in
 * PostCarouselRenderer::GRID_PAGE_SIZES.
 */
export const GRID_PAGE_SIZES: Record< string, number > = {
	'1-4': 5,
	'1-3': 4,
	'1-2': 3,
	2: 2,
};

/**
 * Posts on one Overlay Grid page for a shape; an unknown shape counts as 1-4.
 *
 * @param shape The `gridPageShape` attribute.
 * @return Posts on one page.
 */
export const gridPageSize = ( shape: string ) => GRID_PAGE_SIZES[ shape ] || 5;

/** Most posts the block queries. */
const MAX_POSTS = 30;

/**
 * The post count to store when a block switches to the Overlay Grid or to
 * another page shape.
 *
 * A count one above a full page (6, 11, 16 with five posts a page) leaves a
 * last page with a single tile, which is what a freshly inserted block (six
 * posts) would show. Such a count is rounded up to fill the last page (6
 * becomes 10). Other counts, and hand-picked posts (counted by the picks),
 * stay as they are.
 *
 * @param attributes Current block attributes.
 * @return `{ postsPerPage }` to merge into the edit, or an empty object.
 */
export const gridPostCountUpdates = (
	attributes: Partial< PostCarouselAttributes > = {}
) => {
	const { postsPerPage, includePosts, useRelatedPostsQuery, gridPageShape } =
		attributes;
	if ( ! useRelatedPostsQuery && parsePostIds( includePosts ).length > 0 ) {
		return {};
	}
	const size = gridPageSize( gridPageShape! );
	const count =
		Number(
			typeof postsPerPage === 'object' && postsPerPage !== null
				? postsPerPage.Desktop
				: postsPerPage
		) || 6;
	if ( count <= size || count % size !== 1 ) {
		return {};
	}
	return {
		postsPerPage: toAllDevices( Math.min( MAX_POSTS, count + size - 1 ) ),
	};
};

/**
 * Group rendered cards into Overlay Grid pages.
 *
 * @param cards    One rendered card per post.
 * @param pageSize Posts on one page.
 * @return One slide element per page.
 */
export const groupGridPages = ( cards: ReactElement[], pageSize = 5 ) => {
	const pages: ReactElement[] = [];
	for ( let index = 0; index < cards.length; index += pageSize ) {
		const page = cards.slice( index, index + pageSize );
		pages.push(
			<div
				className={ `swiper-slide gslider-post-grid-page has-${ page.length }-posts` }
				key={ page.map( ( card ) => card.key ).join( '-' ) }
			>
				<div className="gslider-post-grid">{ page }</div>
			</div>
		);
	}
	return pages;
};

/**
 * The `.swiper-wrapper` of the editor canvas. With the Overlay Grid layout
 * its cards are grouped into pages; otherwise they are its slides.
 *
 * @param props              Component properties.
 * @param props.isGridLayout Whether the block uses the Overlay Grid layout.
 * @param props.pageSize     Posts on one Overlay Grid page.
 * @param props.children     One rendered card per post.
 * @return The swiper wrapper element.
 */
const GridSwiperWrapper = ( {
	isGridLayout,
	pageSize,
	children,
}: GridSwiperWrapperProps ) => (
	<div className="swiper-wrapper">
		{ isGridLayout
			? groupGridPages(
					Children.toArray( children ) as ReactElement[],
					pageSize
			  )
			: children }
	</div>
);

export default GridSwiperWrapper;
