import type { Responsive } from '@Utils/types';

interface Definition< Default > {
	type: string;
	default: Default;
}

/** The panel saves numbers and also reads numbers saved as strings. */
type Ids = ( string | number )[];

export const queryAttributes: {
	postType: Definition< string >;
	postsPerPage: Definition< Responsive< number > >;
	categories: Definition< Ids >;
	categoryFilterType: Definition< string >;
	tags: Definition< Ids >;
	tagFilterType: Definition< string >;
	authors: Definition< Ids >;
	authorFilterType: Definition< string >;
	/** The two lists of posts are text with commas. */
	excludePosts: Definition< string >;
	includePosts: Definition< string >;
	offset: Definition< Responsive< number > >;
	orderBy: Definition< string >;
	order: Definition< string >;
	searchQuery: Definition< string >;
	stickyPosts: Definition< string >;
	/** The terms and `include` or `exclude`, by the slug of the taxonomy. */
	taxonomyQuery: Definition< Record< string, Ids > >;
	taxonomyFilterTypes: Definition< Record< string, string > >;
	metaKey: Definition< string >;
	metaValue: Definition< string >;
	metaCompare: Definition< string >;
	dateRange: Definition< string >;
	excludeCurrentPost: Definition< boolean >;
};

export default queryAttributes;
