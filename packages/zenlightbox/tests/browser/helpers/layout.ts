/** Measures the open dialog. Boxes are in CSS pixels, from the top left. */
import type { Page } from '@playwright/test';
import { expect } from './base.js';

export interface Box {
	readonly name: string;
	readonly x: number;
	readonly y: number;
	readonly width: number;
	readonly height: number;
	/** The counter is measured too, but is nothing to press. */
	readonly isButton: boolean;
}

/** Less than this is the rounding of the browser. */
const ROUNDING = 0.5;

const dialog = ( page: Page ) => page.locator( 'dialog.zenlightbox' );

/**
 * Every visible button and the counter. The row of thumbnails scrolls, so it
 * counts as one box. Fails when the close button is not among them: a loop over
 * nothing would pass every rule.
 */
export async function controlBoxes( page: Page ) {
	const boxes = await dialog( page ).evaluate( ( node ) =>
		[
			...node.querySelectorAll(
				'button, .zenlightbox-counter, .zenlightbox-thumbnails'
			),
		]
			.filter(
				( element ) =>
					element.checkVisibility( { visibilityProperty: true } ) &&
					! element.closest( '.zenlightbox-thumbnails > *' ) &&
					! element.closest( '.zenlightbox-slide:not(.is-current)' )
			)
			.map( ( element ) => {
				const { x, y, width, height } = element.getBoundingClientRect();
				return {
					name:
						element.getAttribute( 'aria-label' ) ||
						element.textContent!,
					x,
					y,
					width,
					height,
					isButton: element.matches( 'button' ),
				};
			} )
	);
	const close = await dialog( page )
		.locator( '.zenlightbox-close' )
		.getAttribute( 'aria-label' );
	expect( boxes.map( ( { name } ) => name ) ).toContain( close );
	return boxes as readonly Box[];
}

/** Whether two boxes share more than an edge. */
export const meet = ( one: Box, other: Box ) =>
	one.x + one.width > other.x + ROUNDING &&
	other.x + other.width > one.x + ROUNDING &&
	one.y + one.height > other.y + ROUNDING &&
	other.y + other.height > one.y + ROUNDING;

export function expectNoOverlap( boxes: readonly Box[] ) {
	const pairs = boxes.flatMap( ( box, index ) =>
		boxes
			.slice( index + 1 )
			.filter( ( other ) => meet( box, other ) )
			.map( ( other ) => `${ box.name } and ${ other.name }` )
	);
	expect( pairs, 'boxes that overlap' ).toEqual( [] );
}

export async function expectInsideViewport(
	page: Page,
	boxes: readonly Box[]
) {
	const { width, height } = page.viewportSize()!;
	const outside = boxes.filter(
		( box ) =>
			box.x < -ROUNDING ||
			box.y < -ROUNDING ||
			box.x + box.width > width + ROUNDING ||
			box.y + box.height > height + ROUNDING
	);
	expect( outside, 'boxes outside the window' ).toEqual( [] );
	const wide = await page.evaluate( () =>
		[ document.documentElement, document.querySelector( 'dialog' )! ]
			.filter( ( node ) => node.scrollWidth > node.clientWidth )
			.map( ( node ) => node.localName )
	);
	expect( wide, 'what scrolls sideways' ).toEqual( [] );
}

const TEXT_SIZE = 'layout-text-size';

/** Sets the size of the text of the page, as a visitor can. 100 undoes it. */
export const setTextSize = ( page: Page, percent: number ) =>
	page.evaluate(
		( [ id, size ] ) => {
			document.getElementById( id )?.remove();
			if ( size !== 100 ) {
				const style = document.createElement( 'style' );
				style.id = id;
				style.textContent = `html { font-size: ${ size }% }`;
				document.head.append( style );
			}
		},
		[ TEXT_SIZE, percent ] as const
	);
