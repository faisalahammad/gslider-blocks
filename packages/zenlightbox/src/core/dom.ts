import { MAX_ICON_PATHS, MAX_PATH_LENGTH } from './constants.js';
import { safeUrl, type UrlOptions, type UrlPurpose } from './url.js';

const SVG = 'http://www.w3.org/2000/svg';

/** The elements the library builds. No other name passes the type check. */
type Tag =
	| 'button'
	| 'dialog'
	| 'div'
	| 'iframe'
	| 'img'
	| 'p'
	| 'source'
	| 'track'
	| 'video';

/** The attributes the library writes. The list is asked for at every call. */
const ATTRIBUTES = [
	'allow',
	'allowfullscreen',
	'alt',
	'aria-atomic',
	'aria-current',
	'aria-hidden',
	'aria-label',
	'aria-live',
	'aria-pressed',
	'autofocus',
	'class',
	'controls',
	'data-zenlightbox-button',
	'data-zenlightbox-index',
	'decoding',
	'default',
	'dir',
	'focusable',
	'height',
	'inert',
	'kind',
	'label',
	'lang',
	'loading',
	'playsinline',
	'preload',
	'referrerpolicy',
	'role',
	'sandbox',
	'sizes',
	'srclang',
	'srcset',
	'tabindex',
	'title',
	'type',
	'width',
] as const;

export type AllowedAttribute = ( typeof ATTRIBUTES )[ number ];

// An element of the page named "body" or "createElement" replaces that member
// of `document`, but not the one of the prototype.

/** The body of the page, or null when it has none. */
export function documentBody(): HTMLBodyElement | null {
	const body: unknown = Reflect.get( Document.prototype, 'body', document );
	return body instanceof HTMLBodyElement ? body : null;
}

/** The root element of the page. */
export function documentRoot(): HTMLElement {
	return Reflect.get( Document.prototype, 'documentElement', document );
}

/** Builds an element. `className` is a constant, never a text from outside. */
export function createElement< T extends Tag >(
	tag: T,
	className?: string
): HTMLElementTagNameMap[ T ] {
	const element = Document.prototype.createElement.call(
		document,
		tag
	) as HTMLElementTagNameMap[ T ];
	if ( className ) {
		element.className = className;
	}
	return element;
}

/**
 * The class tokens a site may add. The library's own names and those of its
 * states are left out.
 */
export const readTokens = ( className: string ) =>
	className
		.split( /\s+/ )
		.filter(
			( token ) =>
				/^[a-z_][\w-]*$/i.test( token ) &&
				! /^(is-|has-|zenlightbox)/i.test( token )
		);

/** Writes a text. Markup in it stays text. */
export function setText( element: HTMLElement, value: string ) {
	element.textContent = value;
}

/**
 * Writes an attribute of the list, and nothing for another name. `true` gives
 * an empty attribute and `false` removes it: an attribute that needs the word,
 * such as `aria-hidden`, takes the text "true".
 *
 * `class` takes constants and checked tokens only, `srcset` only what
 * safeSrcset() returned.
 */
export function setAttr(
	element: Element,
	name: AllowedAttribute,
	value: string | number | boolean
) {
	if ( ! ATTRIBUTES.includes( name ) ) {
		return;
	}
	if ( value === false ) {
		element.removeAttribute( name );
	} else {
		element.setAttribute( name, value === true ? '' : String( value ) );
	}
}

/** Sets a media address when it is allowed. Returns whether it did. */
export function setUrl< P extends 'src' | 'poster' >(
	element: HTMLElement & Record< P, string >,
	property: P,
	value: unknown,
	purpose: UrlPurpose,
	options?: UrlOptions
): boolean {
	const url = safeUrl( value, purpose, options );
	if ( url === null ) {
		return false;
	}
	Reflect.set( element, property, url );
	return true;
}

/** Four numbers with a space between them. */
const VIEW_BOX = /^-?\d+(\.\d+)?( -?\d+(\.\d+)?){3}$/;

/** The commands and numbers of path data. */
const PATH_DATA = /^[MmZzLlHhVvCcSsQqTtAaEe\d\s,.+-]+$/;

const isShortMatch = ( value: unknown, pattern: RegExp ): value is string =>
	typeof value === 'string' &&
	value.length <= MAX_PATH_LENGTH &&
	pattern.test( value );

/**
 * Builds an icon from path data. It is decoration: its button has the name.
 * Never throws: a view box that is none becomes `0 0 24 24`, and what is no
 * path is left out. At most 16 paths of 2,000 characters each.
 */
export function createSvg(
	viewBox: string,
	paths: readonly string[]
): SVGSVGElement {
	const create = < T extends 'svg' | 'path' >( tag: T ) =>
		Document.prototype.createElementNS.call(
			document,
			SVG,
			tag
		) as SVGElementTagNameMap[ T ];
	const svg = create( 'svg' );
	svg.setAttribute(
		'viewBox',
		isShortMatch( viewBox, VIEW_BOX ) ? viewBox : '0 0 24 24'
	);
	setAttr( svg, 'class', 'zenlightbox-icon' );
	setAttr( svg, 'aria-hidden', 'true' );
	setAttr( svg, 'focusable', 'false' );
	for ( const data of Array.isArray( paths )
		? paths.slice( 0, MAX_ICON_PATHS )
		: [] ) {
		if ( isShortMatch( data, PATH_DATA ) ) {
			const path = create( 'path' );
			path.setAttribute( 'd', data );
			svg.append( path );
		}
	}
	return svg;
}
