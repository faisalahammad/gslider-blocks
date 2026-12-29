/** Tags that AttributeSanitizer of PHP lets a title have. */
const TITLE_TAGS = [
	'h1',
	'h2',
	'h3',
	'h4',
	'h5',
	'h6',
	'p',
	'div',
	'span',
] as const;

export type TitleTag = ( typeof TITLE_TAGS )[ number ];

/**
 * Whether the comparison and its content stand in one card.
 *
 * @param contentLayout Stored value.
 * @return False for `plain` and for a value that is not known.
 */
export const isCard = ( contentLayout?: unknown ) => contentLayout === 'card';

/**
 * The tag of a title, as validate_html_tag() of PHP reads it.
 *
 * @param stored Stored value.
 * @return The tag, `h3` for one that is not in the list.
 */
export const titleTag = ( stored?: unknown ): TitleTag => {
	const name =
		typeof stored === 'string'
			? stored.toLowerCase().replace( /[^a-z0-9_-]/g, '' )
			: '';
	return TITLE_TAGS.find( ( tag ) => tag === name ) ?? 'h3';
};
