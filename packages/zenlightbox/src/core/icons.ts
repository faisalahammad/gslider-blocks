import { createSvg, setAttr } from './dom.js';
import { readKeys } from './options.js';

/** Drawn for this project as outlines to fill, on a grid of 24 by 24. */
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
