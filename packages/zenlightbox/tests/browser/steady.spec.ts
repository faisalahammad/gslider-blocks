/**
 * Nothing but the item changes from one item to the next: the toolbar, the
 * arrows and the stage keep their place, whatever the caption is.
 */
import type { Page } from '@playwright/test';
import type {} from '../../src/global.js';
import { expect, test } from './helpers/base.js';
import { setTextSize } from './helpers/layout.js';
import { goTo, loadDemo, openGallery, tool } from './helpers/states.js';

const FILES = '/tests/fixtures/';
const LINE = 'A sentence that is one of many in a long text. ';
const CAPTIONS = [ 'Short', undefined, LINE.repeat( 9 ), LINE.repeat( 60 ) ];
const image = ( caption?: string ) => ( {
	src: `${ FILES }grid-1.png`,
	thumb: `${ FILES }grid-1-small.png`,
	width: 1600,
	height: 1200,
	caption,
} );
/** Twelve, so the counter goes from one digit to two. */
const LIST = [ 0, 1, 2 ].flatMap( () => CAPTIONS.map( image ) );

/** The boxes of what has to keep its place, rounded to a tenth of a pixel. */
const readPlaces = ( page: Page ) =>
	page.locator( 'dialog.zenlightbox' ).evaluate( ( dialog ) =>
		Object.fromEntries(
			[
				...dialog.querySelectorAll(
					'.zenlightbox-toolbar, .zenlightbox-toolbar > *, .zenlightbox-close, .zenlightbox-arrow, .zenlightbox-stage, .is-current .zenlightbox-image'
				),
			].map( ( node ) => {
				const box = node.getBoundingClientRect();
				return [
					node.getAttribute( 'aria-label' ) ?? node.className,
					[ box.x, box.y, box.width, box.height ].map(
						( value ) => Math.round( value * 10 ) / 10
					),
				];
			} )
		)
	);
/** Goes there, and waits: the engine may still be at the one before. */
async function show( page: Page, at: number ) {
	await goTo( page, at );
	await expect( page.locator( '.zenlightbox-counter' ) ).toHaveText(
		new RegExp( `^${ at + 1 } of` )
	);
}
const CAPTION = '.zenlightbox-caption';
const boxOf = ( page: Page, selector: string ) =>
	page.locator( selector ).evaluate( ( node ) => {
		const { x, y, width, height } = node.getBoundingClientRect();
		return { x, y, width, height };
	} );

for ( const [ width, height ] of [
	[ 1904, 926 ],
	[ 390, 844 ],
	[ 844, 390 ],
] as const ) {
	for ( const percent of [ 100, 200 ] ) {
		for ( const dir of [ 'ltr', 'rtl' ] as const ) {
			test( `all keeps its place, ${ width }x${ height }, ${ percent }%, ${ dir }`, async ( {
				page,
				baseURL,
			} ) => {
				await page.setViewportSize( { width, height } );
				await loadDemo( page, baseURL! );
				await setTextSize( page, percent );
				await openGallery( page, 0, { dir }, LIST );
				const check = async () => {
					await show( page, 0 );
					const first = await readPlaces( page );
					expect( Object.keys( first ).length ).toBeGreaterThan( 5 );
					for ( let at = 1; at < LIST.length; at++ ) {
						await show( page, at );
						expect( await readPlaces( page ), `item ${ at }` ).toEqual(
							first
						);
					}
					const arrow = await boxOf( page, '.zenlightbox-arrow--next' );
					const stage = await boxOf( page, '.zenlightbox-stage' );
					expect( arrow.y + arrow.height / 2 ).toBeCloseTo(
						stage.y + stage.height / 2,
						0
					);
					// The long one, over the stage and clear of the arrows.
					await show( page, 3 );
					const box = await boxOf( page, CAPTION );
					expect( box.y ).toBeGreaterThanOrEqual(
						arrow.y + arrow.height
					);
				};
				await check();
				await tool( page, 'thumbnails' ).click();
				await check();
			} );
		}
	}
}

test( 'a list without a caption keeps no row for one', async ( {
	page,
	baseURL,
} ) => {
	await loadDemo( page, baseURL! );
	await page.setViewportSize( { width: 1280, height: 800 } );
	await openGallery( page, 0, {}, [ image(), image( ' ' ) ] );
	if ( await page.locator( '.has-thumbnails' ).count() ) {
		await tool( page, 'thumbnails' ).click();
	}
	const stage = await boxOf( page, '.zenlightbox-stage' );
	// The frame ends 4px above the edge, for the bar of Safari on iOS.
	expect( stage.y + stage.height ).toBeCloseTo( 796, 0 );
} );

test( 'a long caption covers no video, element or message', async ( {
	page,
	baseURL,
} ) => {
	const text = LINE.repeat( 60 );
	await page.setViewportSize( { width: 1280, height: 800 } );
	await loadDemo( page, baseURL! );
	await openGallery( page, 0, {}, [
		image( text ),
		{ type: 'video', src: `${ FILES }clip.webm`, width: 1600, height: 900, caption: text },
		{ type: 'element', caption: text },
		{ type: 'youtube', videoId: 'aB3_-xYz901', caption: text },
		{ src: 'http://[', caption: text },
	] );
	const stage = await boxOf( page, '.zenlightbox-stage' );
	for ( const [ at, part ] of [
		[ 1, 'video' ],
		[ 2, 'element' ],
		[ 3, 'embed' ],
		[ 4, 'error' ],
	] as const ) {
		await show( page, at );
		await expect
			.poll( async () => {
				const box = await boxOf(
					page,
					`.is-current .zenlightbox-${ part }`
				);
				return box.y + box.height;
			}, part )
			.toBeLessThanOrEqual( ( await boxOf( page, CAPTION ) ).y );
		expect( await boxOf( page, '.zenlightbox-stage' ) ).toEqual( stage );
	}

	// Where there is room it stays in the middle, clear of the arrows' height.
	await page.setViewportSize( { width: 390, height: 844 } );
	await show( page, 1 );
	const middle = async ( selector: string ) => {
		const { y, height } = await boxOf( page, selector );
		return y + height / 2;
	};
	await expect
		.poll( async () =>
			Math.abs(
				( await middle( '.is-current .zenlightbox-video' ) ) -
					( await middle( '.zenlightbox-stage' ) )
			)
		)
		.toBeLessThan( 1 );
} );

test( 'in a low window with thumbnails it does not cover a zoomed image', async ( {
	page,
	baseURL,
} ) => {
	await page.setViewportSize( { width: 844, height: 390 } );
	await loadDemo( page, baseURL! );
	await openGallery( page, 3, {}, LIST );
	await tool( page, 'thumbnails' ).click();
	await tool( page, 'zoom-in' ).click();
	await expect( page.locator( '.zenlightbox-pan' ) ).toBeVisible();
	const stage = await boxOf( page, '.zenlightbox-stage' );
	expect( ( await boxOf( page, CAPTION ) ).y ).toBeGreaterThanOrEqual(
		stage.y + stage.height - 0.5
	);
} );

test( 'a player in a low window takes the row, and the arrows stay', async ( {
	page,
	baseURL,
} ) => {
	await page.setViewportSize( { width: 844, height: 390 } );
	await loadDemo( page, baseURL! );
	await openGallery( page, 0, {}, [
		image( 'Short' ),
		{ type: 'youtube', videoId: 'aB3_-xYz901' },
	] );
	const arrow = await boxOf( page, '.zenlightbox-arrow--next' );
	const stage = await boxOf( page, '.zenlightbox-stage' );
	await show( page, 1 );
	expect( await boxOf( page, '.zenlightbox-arrow--next' ) ).toEqual( arrow );
	expect(
		( await boxOf( page, '.zenlightbox-stage' ) ).height
	).toBeGreaterThan( stage.height + 20 );
} );

test( 'a long caption steps back while the image is zoomed', async ( {
	page,
	baseURL,
} ) => {
	await page.setViewportSize( { width: 1280, height: 800 } );
	await loadDemo( page, baseURL! );
	await openGallery( page, 3, {}, LIST );
	const { height } = ( await boxOf( page, CAPTION ) );
	expect( height ).toBeCloseTo( 240, 0 );
	await tool( page, 'zoom-in' ).click();
	const stage = await boxOf( page, '.zenlightbox-stage' );
	expect( ( await boxOf( page, CAPTION ) ).y ).toBeCloseTo(
		stage.y + stage.height,
		0
	);
	await expect( page.locator( CAPTION ) ).toHaveAttribute( 'tabindex', '0' );
	await tool( page, 'zoom-out' ).click();
	await expect
		.poll( async () => ( await boxOf( page, CAPTION ) ).height )
		.toBeCloseTo( 240, 0 );
} );
