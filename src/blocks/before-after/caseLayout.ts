import type { BeforeAfterAttributes } from './types';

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

/** How the comparison and its content stand to each other. */
export type ContentLayout = 'plain' | 'card' | 'split';

/**
 * Reads the layout.
 *
 * @param stored Stored value.
 * @return The layout, `plain` for a value that is not known.
 */
export const contentLayout = ( stored?: unknown ): ContentLayout =>
	stored === 'card' || stored === 'split' ? stored : 'plain';

/**
 * The classes of the layout, as BeforeAfterRenderer::content_classes() prints
 * them. The default has none.
 *
 * @param attributes                    Block attributes.
 * @param attributes.contentLayout      Stored layout.
 * @param attributes.splitReverse       Whether the content comes first.
 * @param attributes.splitVerticalAlign `top`, `center` or `bottom`.
 * @return Class names.
 */
export const contentClasses = ( {
	contentLayout: stored,
	splitReverse,
	splitVerticalAlign,
}: Partial<
	Pick<
		BeforeAfterAttributes,
		'contentLayout' | 'splitReverse' | 'splitVerticalAlign'
	>
> ) => {
	const layout = contentLayout( stored );
	if ( layout === 'plain' ) {
		return [];
	}
	return [
		`is-content-${ layout }`,
		layout === 'split' && splitReverse === true ? 'is-split-reverse' : '',
		layout === 'split' &&
		( splitVerticalAlign === 'top' || splitVerticalAlign === 'bottom' )
			? `is-split-${ splitVerticalAlign }`
			: '',
	];
};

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
