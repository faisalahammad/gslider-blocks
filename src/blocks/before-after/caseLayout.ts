import { usesFeature } from './compareTypes/features';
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
export type ContentLayout = 'plain' | 'card' | 'split' | 'hero';

/**
 * Reads the layout.
 *
 * @param attributes               Block attributes.
 * @param attributes.contentLayout Stored layout.
 * @param attributes.compareType   Type of the comparison.
 * @return The layout; `plain` for a value that is not known, and for `hero` with
 *         a type that has none.
 */
export const contentLayout = ( {
	contentLayout: stored,
	compareType,
}: Partial<
	Pick< BeforeAfterAttributes, 'contentLayout' | 'compareType' >
> ): ContentLayout => {
	if ( stored === 'hero' ) {
		return usesFeature( compareType, 'hero' ) ? stored : 'plain';
	}
	return stored === 'card' || stored === 'split' ? stored : 'plain';
};

const HERO_POSITIONS = [ 'bottom-start', 'bottom-end', 'top-start', 'top-end' ];

/**
 * Reads the corner of a content over the picture.
 *
 * @param stored Stored value.
 * @return The corner, `bottom-start` for a value that is not known.
 */
export const heroPosition = ( stored: string ) =>
	HERO_POSITIONS.includes( stored ) ? stored : HERO_POSITIONS[ 0 ];

/**
 * Reads what is behind a content over the picture.
 *
 * @param stored Stored value.
 * @return `gradient`, `panel` or `none`.
 */
export const heroOverlay = ( stored: string ) =>
	stored === 'panel' || stored === 'none' ? stored : 'gradient';

/** The attributes that become classes of the layout. */
export type LayoutAttributes = Pick<
	BeforeAfterAttributes,
	| 'compareType'
	| 'contentLayout'
	| 'splitReverse'
	| 'splitVerticalAlign'
	| 'heroContentPosition'
	| 'heroOverlay'
>;

/**
 * The classes of the layout, as BeforeAfterRenderer::content_classes() prints
 * them. The default has none.
 *
 * @param attributes Block attributes.
 * @return Class names.
 */
export const contentClasses = ( attributes: LayoutAttributes ) => {
	const { splitVerticalAlign } = attributes;
	switch ( contentLayout( attributes ) ) {
		case 'card':
			return [ 'is-content-card' ];
		case 'split':
			return [
				'is-content-split',
				attributes.splitReverse === true ? 'is-split-reverse' : '',
				splitVerticalAlign === 'top' || splitVerticalAlign === 'bottom'
					? `is-split-${ splitVerticalAlign }`
					: '',
			];
		case 'hero':
			return [
				'is-content-hero',
				`is-hero-${ heroPosition( attributes.heroContentPosition ) }`,
				`has-hero-${ heroOverlay( attributes.heroOverlay ) }`.replace(
					'has-hero-none',
					''
				),
			];
		default:
			return [];
	}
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
