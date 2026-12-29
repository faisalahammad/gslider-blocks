/**
 * Where related posts can show, the same rule as PostQueryBuilder::can_relate_posts().
 */

/**
 * Internal dependencies
 */
import { canRelatePosts, resolveRelatedPosts } from '../relatedPosts';

describe( 'canRelatePosts', () => {
	test.each( [
		[ 'a post with terms', [ 3 ], [ 5 ], true, true, true ],
		[ 'a post without terms', [], [], true, true, true ],
		[ 'a type with categories only', [ 3 ], undefined, true, false, true ],
		[ 'a type with tags only', undefined, [ 5 ], false, true, true ],
		[ 'a page or a template', undefined, undefined, false, false, false ],
	] )( '%s', ( name, categories, tags, byCategory, byTag, byBoth ) => {
		expect( canRelatePosts( 'category', categories, tags ) ).toBe(
			byCategory
		);
		expect( canRelatePosts( undefined, categories, tags ) ).toBe(
			byCategory
		);
		expect( canRelatePosts( 'post_tag', categories, tags ) ).toBe( byTag );
		expect( canRelatePosts( 'both', categories, tags ) ).toBe( byBoth );
	} );
} );

describe( 'resolveRelatedPosts', () => {
	const attributes = {
		useRelatedPostsQuery: true,
		categories: [ 7 ],
		includePosts: '3,1',
	};

	it( 'keeps the attributes on a post, with or without terms', () => {
		expect( resolveRelatedPosts( attributes, [ 3 ], [] ) ).toBe(
			attributes
		);
		expect( resolveRelatedPosts( attributes, [], [] ) ).toBe( attributes );
	} );

	it( 'turns only the setting off on a page or a template', () => {
		expect( resolveRelatedPosts( attributes ) ).toEqual( {
			...attributes,
			useRelatedPostsQuery: false,
		} );
	} );

	it( 'leaves a block without the setting alone', () => {
		const off = { ...attributes, useRelatedPostsQuery: false };
		expect( resolveRelatedPosts( off ) ).toBe( off );
	} );
} );
