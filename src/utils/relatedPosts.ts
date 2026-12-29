/** The attributes of the related posts setting. */
interface RelatedPostsAttributes {
	useRelatedPostsQuery?: boolean;
	relatedPostsTaxonomy?: string;
}

/** Terms of the open document; undefined when its type does not have the taxonomy. */
type Terms = ( string | number )[] | undefined;

/**
 * Whether the open document is a post that other posts can be related to.
 *
 * A page and a template have neither categories nor tags. A post without terms
 * counts: it has no related posts. The page follows the same rule, in
 * PostQueryBuilder::can_relate_posts().
 *
 * @param taxonomy   The `relatedPostsTaxonomy` attribute.
 * @param categories Categories of the open document.
 * @param tags       Tags of the open document.
 * @return True when related posts can be shown.
 */
export const canRelatePosts = (
	taxonomy = 'category',
	categories: Terms,
	tags: Terms
) =>
	( taxonomy !== 'post_tag' && categories !== undefined ) ||
	( taxonomy !== 'category' && tags !== undefined );

/**
 * The attributes to query with: where there is no post to relate to, the block
 * runs its normal query, as if the setting were off.
 *
 * @param attributes Block attributes.
 * @param categories Categories of the open document.
 * @param tags       Tags of the open document.
 * @return The attributes, with the setting off where it cannot apply.
 */
export const resolveRelatedPosts = < T extends RelatedPostsAttributes >(
	attributes: T,
	categories: Terms,
	tags: Terms
): T =>
	attributes.useRelatedPostsQuery &&
	! canRelatePosts( attributes.relatedPostsTaxonomy, categories, tags )
		? { ...attributes, useRelatedPostsQuery: false }
		: attributes;
