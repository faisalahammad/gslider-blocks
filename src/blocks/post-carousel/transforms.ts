import { createBlock } from '@wordpress/blocks';
import type { Responsive } from '@Utils/types';
import type { PostCarouselAttributes } from './types';

/** A category as `core/latest-posts` saves it. */
interface Term {
	id: string | number;
}

/** Attributes of `core/latest-posts`. */
type LatestPostsAttributes = {
	anchor?: string;
	postsToShow?: number;
	categories?: Term[];
	selectedAuthor?: number;
	displayPostDate?: boolean;
	displayAuthor?: boolean;
	displayFeaturedImage?: boolean;
	displayPostContent?: boolean;
	displayPostContentRadio?: string;
	excerptLength?: number;
	order?: string;
	orderBy?: string;
};

/** Term IDs by taxonomy slug. */
type TermsByTaxonomy = Record< string, number[] >;

/** The two shapes of `taxQuery`: nested, or the taxonomies at the top level. */
type TaxQuery =
	| { include?: TermsByTaxonomy; exclude?: TermsByTaxonomy }
	| TermsByTaxonomy;

/** Attributes of `core/query` that the carousel reads. */
interface QueryLoopAttributes {
	anchor?: string;
	query?: {
		perPage?: number;
		offset?: number;
		postType?: string;
		order?: string;
		orderBy?: string;
		author?: string;
		search?: string;
		exclude?: number[];
		sticky?: string;
		excludeCurrent?: boolean;
		taxQuery?: TaxQuery;
	};
}

/**
 * Wrap a single scalar value into the block's responsive object shape.
 *
 * @param value Value shared across all breakpoints.
 * @return Responsive object keyed by breakpoint.
 */
const toResponsive = < Value >( value: Value ) => ( {
	Desktop: value,
	Tablet: value,
	Mobile: value,
} );

/**
 * Highest post count the carousel queries. The same cap is applied by the
 * PHP renderer and the editor query helper, so converted blocks keep
 * displaying the exact count the carousel renders.
 */
const MAX_POSTS_PER_PAGE = 30;

/**
 * Check whether a responsive boolean is enabled on at least one breakpoint.
 * Core blocks store display toggles as a single boolean, so a multi-breakpoint
 * setting has to collapse to one value when converting back. Visibility flags
 * use "on if visible anywhere" so content never silently disappears, while
 * numeric settings fall back to the Desktop value where "any" makes no sense.
 *
 * @param value Responsive object keyed by breakpoint.
 * @return True when any breakpoint is truthy.
 */
const isAnyBreakpoint = ( value: Responsive< boolean > | undefined ) =>
	!! value && Object.values( value ).some( Boolean );

/**
 * Keep only positive integer IDs, dropping NaN and garbage values so invalid
 * entries never reach the block attributes or the server-side query.
 *
 * @param ids Candidate ID list.
 * @return Positive integer IDs.
 */
const toPositiveIds = ( ids: unknown ): number[] =>
	( Array.isArray( ids ) ? ids : [] ).filter(
		( id ) => Number.isInteger( id ) && id > 0
	);

/**
 * Extract positive term IDs from the `core/latest-posts` categories shape
 * (an array of `{ id }` objects).
 *
 * @param terms Category objects from the core block.
 * @return Plain term ID array as stored by the carousel.
 */
const toTermIds = ( terms: Term[] | undefined ) =>
	toPositiveIds(
		( Array.isArray( terms ) ? terms : [] ).map( ( term ) => term?.id )
	);

/**
 * Parse a core query author value into the carousel's author ID array.
 * Core stores the author as a string, possibly a comma separated list.
 *
 * @param author Author value from `core/query`.
 * @return Positive author IDs.
 */
const toAuthorIds = ( author: string | undefined ) =>
	toPositiveIds(
		String( author || '' )
			.split( ',' )
			.map( ( id ) => parseInt( id, 10 ) )
	);

/**
 * Convert the carousel's term ID array back into the `core/latest-posts`
 * categories shape (an array of `{ id }` objects).
 *
 * @param ids Term IDs stored by the carousel.
 * @return Category objects expected by the core block.
 */
const toLatestPostsCategories = (
	ids: PostCarouselAttributes[ 'categories' ] | undefined
) => ( Array.isArray( ids ) ? ids : [] ).map( ( id ) => ( { id } ) );

/**
 * Transform that converts a native `core/latest-posts` block into a Post
 * Carousel block, carrying over the query and display toggles.
 *
 * Core stores counts and toggles as scalars while the carousel uses
 * responsive objects, so every mapped value is wrapped with toResponsive().
 * The excerpt length only applies when core is set to show excerpt content;
 * the "full post" mode has no carousel equivalent and falls back to excerpts.
 *
 * @param attributes                         The latest-posts block's own attributes.
 * @param attributes.anchor                  Optional HTML anchor carried over as `globalID`.
 * @param attributes.postsToShow             Number of posts to display.
 * @param attributes.categories              Category filter as `{ id }` objects.
 * @param attributes.selectedAuthor          Author filter as a single ID.
 * @param attributes.displayPostDate         Whether the post date shows.
 * @param attributes.displayAuthor           Whether the author shows.
 * @param attributes.displayFeaturedImage    Whether the featured image shows.
 * @param attributes.displayPostContent      Whether post content shows.
 * @param attributes.displayPostContentRadio `excerpt` or `full_post`.
 * @param attributes.excerptLength           Excerpt length in words.
 * @param attributes.order                   Query order, `asc` or `desc`.
 * @param attributes.orderBy                 Query orderby field.
 * @return The transformed Post Carousel block.
 */
const toPostCarouselFromLatestPosts = ( {
	anchor,
	postsToShow,
	categories,
	selectedAuthor,
	displayPostDate,
	displayAuthor,
	displayFeaturedImage,
	displayPostContent,
	displayPostContentRadio,
	excerptLength,
	order,
	orderBy,
}: LatestPostsAttributes = {} ) => {
	const showExcerpt = !! displayPostContent;

	const carouselAttributes: Partial< PostCarouselAttributes > = {
		globalID: anchor || '',
		postsPerPage: toResponsive(
			Number.isFinite( postsToShow ) && postsToShow! > 0
				? Math.min( postsToShow!, MAX_POSTS_PER_PAGE )
				: 6
		),
		categories: toTermIds( categories ),
		authors: toPositiveIds( [ selectedAuthor ] ),
		showFeaturedImage: toResponsive( !! displayFeaturedImage ),
		showExcerpt: toResponsive( showExcerpt ),
		showMetaAuthor: toResponsive( !! displayAuthor ),
		showMetaDate: toResponsive( !! displayPostDate ),
		order: order || 'desc',
		orderBy: orderBy || 'date',
	};

	if ( showExcerpt && 'excerpt' === displayPostContentRadio ) {
		carouselAttributes.enablePostExcerptLimit = true;
		carouselAttributes.postExcerptLimit = toResponsive(
			String(
				Number.isFinite( excerptLength ) && excerptLength! > 0
					? excerptLength
					: 20
			)
		);
	}

	return createBlock( 'gslider-blocks/post-carousel', carouselAttributes );
};

/**
 * Normalize the `core/query` taxQuery attribute into per taxonomy term lists.
 *
 * WordPress 7.0 nests terms under include and exclude maps while older Query
 * Loops store taxonomy slugs at the top level, and core reads both shapes in
 * build_query_vars_from_query_block(). Include terms win when a taxonomy
 * appears in both lists because the carousel stores a single filter type per
 * taxonomy.
 *
 * @param taxQuery Raw taxQuery value from the query block.
 * @return Picker per taxonomy slug plus the union slug list.
 */
const toTaxonomyFilters = ( taxQuery: TaxQuery | undefined ) => {
	const rawTaxQuery =
		taxQuery && 'object' === typeof taxQuery ? taxQuery : {};
	const isNested = Object.keys( rawTaxQuery ).every(
		( key ) => 'include' === key || 'exclude' === key
	);
	const includeTerms = (
		isNested ? rawTaxQuery.include || {} : rawTaxQuery
	) as TermsByTaxonomy;
	const excludeTerms = (
		isNested ? rawTaxQuery.exclude || {} : {}
	) as TermsByTaxonomy;

	const pickTerms = ( taxSlug: string ) => {
		const included = toPositiveIds( includeTerms[ taxSlug ] );
		if ( included.length > 0 ) {
			return { ids: included, type: 'include' };
		}
		const excluded = toPositiveIds( excludeTerms[ taxSlug ] );
		if ( excluded.length > 0 ) {
			return { ids: excluded, type: 'exclude' };
		}
		return { ids: [], type: 'include' };
	};

	const taxonomies = [
		...new Set( [
			...Object.keys( includeTerms ),
			...Object.keys( excludeTerms ),
		] ),
	];

	return { pickTerms, taxonomies };
};

/**
 * Transform that converts a native `core/query` (Query Loop) block into a
 * Post Carousel block, mapping the query parameters onto the carousel's
 * own query engine.
 *
 * The carousel runs a self-contained WP_Query, so an inherited Query Loop
 * stops following the archive context after conversion. Taxonomy filters
 * map to the dedicated categories and tags attributes when they are
 * category or tag terms, carrying an include or exclude filter type; any
 * other taxonomy goes into taxonomyQuery.
 *
 * @param attributes        The query block's own attributes.
 * @param attributes.anchor Optional HTML anchor carried over as `globalID`.
 * @param attributes.query  Query parameters of the Query Loop.
 * @return The transformed Post Carousel block.
 */
const toPostCarouselFromQuery = ( {
	anchor,
	query,
}: QueryLoopAttributes = {} ) => {
	const {
		perPage,
		offset,
		postType,
		order,
		orderBy,
		author,
		search,
		exclude,
		sticky,
		excludeCurrent,
		taxQuery,
	} = query || {};

	const { pickTerms, taxonomies } = toTaxonomyFilters( taxQuery );
	const category = pickTerms( 'category' );
	const postTag = pickTerms( 'post_tag' );

	// Every taxonomy beyond category and tag keeps its filter in the generic
	// taxonomyQuery map consumed by the renderer's tax_query builder.
	const taxonomyQuery: Record< string, number[] > = {};
	const taxonomyFilterTypes: Record< string, string > = {};
	taxonomies.forEach( ( taxSlug ) => {
		if ( 'category' === taxSlug || 'post_tag' === taxSlug ) {
			return;
		}
		const { ids, type } = pickTerms( taxSlug );
		if ( ids.length > 0 ) {
			taxonomyQuery[ taxSlug ] = ids;
			taxonomyFilterTypes[ taxSlug ] = type;
		}
	} );

	const carouselAttributes = {
		globalID: anchor || '',
		postType: postType || 'post',
		postsPerPage: toResponsive(
			Number.isFinite( perPage ) && perPage! > 0
				? Math.min( perPage!, MAX_POSTS_PER_PAGE )
				: 6
		),
		offset: toResponsive(
			Number.isFinite( offset ) && offset! > 0 ? offset : 0
		),
		categories: category.ids,
		categoryFilterType: category.type,
		tags: postTag.ids,
		tagFilterType: postTag.type,
		taxonomyQuery,
		taxonomyFilterTypes,
		authors: toAuthorIds( author ),
		excludePosts: toPositiveIds( exclude ).join( ',' ),
		excludeCurrentPost: true === excludeCurrent,
		searchQuery: search || '',
		stickyPosts:
			'exclude' === sticky || 'only' === sticky ? sticky : 'include',
		order: order || 'desc',
		orderBy: orderBy || 'date',
	};

	return createBlock( 'gslider-blocks/post-carousel', carouselAttributes );
};

/**
 * Transform that converts the Post Carousel block back into a native
 * `core/latest-posts` block. Carousel-only settings (presets, tags, custom
 * post types, offset) have no core equivalent and are dropped. Author
 * filters shrink the same way: an exclude filter is dropped and a multi
 * author filter falls back to its first author because core accepts a
 * single include-only author.
 *
 * @param attributes                        The carousel's own attributes.
 * @param attributes.globalID               Custom anchor ID carried over as `anchor`.
 * @param attributes.postsPerPage           Responsive post count.
 * @param attributes.categories             Term ID filter array.
 * @param attributes.categoryFilterType     `include` or `exclude` category filter.
 * @param attributes.authors                Author ID filter array.
 * @param attributes.authorFilterType       `include` or `exclude` author filter.
 * @param attributes.showFeaturedImage      Responsive featured image toggle.
 * @param attributes.showExcerpt            Responsive excerpt toggle.
 * @param attributes.showMetaAuthor         Responsive author toggle.
 * @param attributes.showMetaDate           Responsive date toggle.
 * @param attributes.enablePostExcerptLimit Whether the excerpt word limit applies.
 * @param attributes.postExcerptLimit       Responsive excerpt word limit.
 * @param attributes.order                  Query order, `asc` or `desc`.
 * @param attributes.orderBy                Query orderby field.
 * @return The transformed `core/latest-posts` block.
 */
const toLatestPosts = ( {
	globalID,
	postsPerPage,
	categories,
	categoryFilterType,
	authors,
	authorFilterType,
	showFeaturedImage,
	showExcerpt,
	showMetaAuthor,
	showMetaDate,
	enablePostExcerptLimit,
	postExcerptLimit,
	order,
	orderBy,
}: Partial< PostCarouselAttributes > = {} ) => {
	// postsPerPage values can arrive as numeric strings, for example from the
	// shared query panel's reset fallback, so parse like the excerpt limit.
	const desktopCount = parseInt( postsPerPage?.Desktop as string, 10 );

	const coreAttributes: LatestPostsAttributes = {
		postsToShow:
			Number.isFinite( desktopCount ) && desktopCount > 0
				? desktopCount
				: 5,
		displayFeaturedImage: isAnyBreakpoint( showFeaturedImage ),
		displayPostContent: isAnyBreakpoint( showExcerpt ),
		displayPostContentRadio: 'excerpt',
		displayAuthor: isAnyBreakpoint( showMetaAuthor ),
		displayPostDate: isAnyBreakpoint( showMetaDate ),
		// core/latest-posts can only include terms, so an exclude filter is
		// dropped rather than silently flipped into an include.
		categories:
			'exclude' === categoryFilterType
				? []
				: toLatestPostsCategories( categories ),
		order: order || 'desc',
		orderBy: orderBy || 'date',
	};

	// core/latest-posts accepts a single include-only author, so an exclude
	// filter is dropped rather than silently flipped into an include, and a
	// multi author filter falls back to the first author.
	const validAuthors = toPositiveIds( authors );
	if ( validAuthors.length > 0 && 'exclude' !== authorFilterType ) {
		coreAttributes.selectedAuthor = validAuthors[ 0 ];
	}

	if ( enablePostExcerptLimit ) {
		const limit = parseInt( postExcerptLimit?.Desktop as string, 10 );
		coreAttributes.excerptLength =
			Number.isFinite( limit ) && limit > 0 ? limit : 55;
	}

	if ( globalID ) {
		coreAttributes.anchor = globalID;
	}

	return createBlock( 'core/latest-posts', coreAttributes );
};

const transforms = {
	from: [
		{
			type: 'block',
			blocks: [ 'core/latest-posts' ],
			transform: toPostCarouselFromLatestPosts,
		},
		{
			type: 'block',
			blocks: [ 'core/query' ],
			transform: toPostCarouselFromQuery,
		},
	],
	to: [
		{
			type: 'block',
			blocks: [ 'core/latest-posts' ],
			// core/latest-posts only queries posts, so hide the transform
			// when the carousel filters a custom post type.
			isMatch: ( { postType }: PostCarouselAttributes ) =>
				! postType || 'post' === postType,
			transform: toLatestPosts,
		},
	],
};

export default transforms;
