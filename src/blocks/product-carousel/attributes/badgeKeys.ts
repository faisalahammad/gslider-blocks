/**
 * The badges beside the sale badge, in the order they stack, as plain data
 * that attributes, styles, the editor card and the inspector share. Keys and
 * class suffixes match GSlider\Blocks\ProductCarousel\ProductBadges.
 *
 * `name` gives the attribute names (`showNewBadge`, `newBadgeText`, ...);
 * `background` is the default background, with at least 4.5:1 contrast
 * for white text.
 */
const BADGE_KEYS = [
	{ key: 'new', name: 'NewBadge', className: 'new', background: '#00703c' },
	{
		key: 'featured',
		name: 'FeaturedBadge',
		className: 'featured',
		background: '#5b2a86',
	},
	{
		key: 'best_seller',
		name: 'BestSellerBadge',
		className: 'best-seller',
		background: '#a04000',
	},
	{
		key: 'top_rated',
		name: 'TopRatedBadge',
		className: 'top-rated',
		background: '#005a9c',
	},
	{
		key: 'custom',
		name: 'CustomBadge',
		className: 'custom',
		background: '#1e1e1e',
	},
] as const;

/**
 * Attribute prefix of a badge, such as `newBadge`.
 *
 * @param name Badge name, such as `NewBadge`.
 * @return Prefix.
 */
export const badgePrefix = < Name extends string >( name: Name ) =>
	( name.charAt( 0 ).toLowerCase() +
		name.slice( 1 ) ) as Uncapitalize< Name >;

export default BADGE_KEYS;
