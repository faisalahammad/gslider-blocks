import { createSvg, setAttr } from './dom.js';
import { readKeys } from './options.js';

/** Drawn for this project as outlines to fill, on a grid of 24 by 24. */
const GLASS = [
	'M10 3A7 7 0 1 1 10 17 7 7 0 1 1 10 3ZM10 5A5 5 0 1 0 10 15 5 5 0 1 0 10 5Z',
	'M15.2 13.8 21 19.6 19.6 21 13.8 15.2Z',
];
const DRAWINGS = {
	close: [
		'M5.3 6.7 6.7 5.3 12 10.6 17.3 5.3 18.7 6.7 13.4 12 18.7 17.3 17.3 18.7 12 13.4 6.7 18.7 5.3 17.3 10.6 12Z',
	],
	/** A ring, which is two circles in opposite directions, and a mark in it. */
	error: [
		'M12 2A10 10 0 0 0 12 22 10 10 0 0 0 12 2ZM12 4A8 8 0 0 1 12 20 8 8 0 0 1 12 4Z',
		'M11 7H13V13H11ZM11 15H13V17H11Z',
	],
	previous: [ 'M16 6.7 14.6 5.3 7.9 12 14.6 18.7 16 17.3 10.7 12Z' ],
	next: [ 'M8 6.7 9.4 5.3 16.1 12 9.4 18.7 8 17.3 13.3 12Z' ],
	zoomIn: [ ...GLASS, 'M9 7H11V9H13V11H11V13H9V11H7V9H9Z' ],
	zoomOut: [ ...GLASS, 'M7 9H13V11H7Z' ],
	/** The whole image in its frame. */
	zoomReset: [ 'M3 5H21V19H3ZM5 7V17H19V7Z', 'M8 10H16V14H8Z' ],
	/** Points up. The stylesheet turns it for the other three. */
	pan: [ 'M12 4 18.7 10.7 17.3 12.1 13 7.8V20H11V7.8L6.7 12.1 5.3 10.7Z' ],
	enterFullscreen: [
		'M4 4H10V6H6V10H4Z',
		'M14 4H20V10H18V6H14Z',
		'M4 14H6V18H10V20H4Z',
		'M18 14H20V20H14V18H18Z',
	],
	exitFullscreen: [
		'M8 4H10V10H4V8H8Z',
		'M14 4H16V8H20V10H14Z',
		'M4 14H10V20H8V16H4Z',
		'M14 14H20V16H16V20H14Z',
	],
	/** A triangle, a little to the right: there it looks centred. */
	playVideo: [ 'M8 4.5 20 12 8 19.5Z' ],
	play: [ 'M7 4 20 12 7 20Z' ],
	pause: [ 'M6 4H10V20H6Z', 'M14 4H18V20H14Z' ],
	/** A picture with a row of small ones under it. */
	thumbnails: [
		'M3 4H21V14H3ZM5 6V12H19V6Z',
		'M3 16H8V20H3Z',
		'M9.5 16H14.5V20H9.5Z',
		'M16 16H21V20H16Z',
	],
} as const satisfies Record< string, readonly string[] >;

/** The icons of the library. A feature adds its own. */
export type IconName = keyof typeof DRAWINGS;

/** An `<svg>` element, or a function that makes one. */
export type Icon = SVGElement | ( () => SVGElement );

export type Icons = Readonly< Partial< Record< IconName, Icon > > >;

/** Reads the option `icons`. What is no icon is left out. */
export function readIcons( input: unknown ): Icons {
	return readKeys(
		input,
		Object.fromEntries(
			Object.keys( DRAWINGS ).map( ( name ) => [
				name,
				{ type: 'icon' } as const,
			] )
		)
	) as Icons;
}

/**
 * A copy of an icon of the page, whose own element stays where it is. Null when
 * it is no `<svg>` or the function that makes it fails.
 */
export function copyIcon( icon: unknown ): SVGSVGElement | null {
	try {
		const drawing: unknown = typeof icon === 'function' ? icon() : icon;
		if ( ! ( drawing instanceof SVGSVGElement ) ) {
			return null;
		}
		const copy = Node.prototype.cloneNode.call(
			drawing,
			true
		) as SVGSVGElement;
		copy.classList.add( 'zenlightbox-icon' );
		setAttr( copy, 'aria-hidden', 'true' );
		setAttr( copy, 'focusable', 'false' );
		return copy;
	} catch {
		return null;
	}
}

/** Draws an icon: the one of the page for this name, or else the built-in. */
export const drawIcon = ( name: IconName, icons: Icons = {} ) =>
	copyIcon( icons[ name ] ) ?? createSvg( '0 0 24 24', DRAWINGS[ name ] );
