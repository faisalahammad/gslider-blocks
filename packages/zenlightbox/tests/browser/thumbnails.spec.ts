/**
 * The thumbnail row in a real browser: that it scrolls and nothing else does,
 * its sizes, what it asks for and its focus ring.
 */
import type { Page } from '@playwright/test';
import type {} from '../../src/global.js';
import type {
	ZenLightboxInstance,
	ZenLightboxOptions,
} from '../../src/index.js';
import { expect, test } from './helpers/base.js';
import { opened } from './helpers/layout.js';

type Shared = { lightbox: ZenLightboxInstance };

/** Opens a lightbox of `count` images with the row. */
const open = async (
	page: Page,
	count: number,
	options: Pick<
		ZenLightboxOptions,
		'dir' | 'thumbnails' | 'thumbnailsOpen'
	> = {}
) => {
	const isOpen = await page.evaluate(
		( [ length, given ] ) => {
			const lightbox = window.ZenLightbox.createLightbox( {
				items: Array.from( { length }, ( _, index ) => {
					const file = `/tests/fixtures/grid-${ ( index % 4 ) + 1 }`;
					return {
						src: `${ file }.png`,
						thumb: `${ file }-small.png?item=${ index }`,
					};
				} ),
				thumbnails: true,
				...given,
			} );
			Object.assign( window, { lightbox } );
			return lightbox.open();
		},
		[ count, options ] as const
	);
	await opened( page );
	return isOpen;
};
const goTo = ( page: Page, index: number ) =>
	page.evaluate(
		( at ) => ( window as unknown as Shared ).lightbox.goTo( at ),
		index
	);

const row = ( page: Page ) => page.locator( '.zenlightbox-thumbnails' );
const thumbnail = ( page: Page, number: number ) =>
	row( page ).getByRole( 'button', {
		name: new RegExp( `^Image ${ number } of ` ),
	} );
/** How far the middle of the current one is from the middle of the row. */
const distance = ( page: Page ) =>
	row( page ).evaluate( ( element ) => {
		const middle = ( node: Element ) => {
			const { x, width } = node.getBoundingClientRect();
			return x + width / 2;
		};
		return Math.abs(
			middle( element ) -
				middle( element.querySelector( '.is-current' )! )
		);
	} );

test.beforeEach( ( { page } ) => page.goto( '/demo/index.html' ) );

for ( const dir of [ 'ltr', 'rtl' ] as const ) {
	test( `the current one is in the middle, and the page stays, ${ dir }`, async ( {
		page,
	} ) => {
		await page.evaluate( () => window.scrollTo( 0, 100 ) );
		expect( await open( page, 100, { dir } ) ).toBe( true );
		// The window moves twice, and has another start the second time.
		for ( const index of [ 20, 60, 45 ] ) {
			await goTo( page, index );
			await expect( thumbnail( page, index + 1 ) ).toHaveAttribute(
				'aria-current',
				'true'
			);
			await expect
				.poll( () => distance( page ) )
				.toBeLessThanOrEqual( 1 );
		}
		expect( await page.evaluate( () => window.scrollY ) ).toBe( 100 );
		// Still there in a narrower window.
		await page.setViewportSize( { width: 390, height: 844 } );
		await expect.poll( () => distance( page ) ).toBeLessThanOrEqual( 1 );
	} );
}

test( 'it keeps up with quick key presses', async ( { page } ) => {
	await open( page, 300 );
	await goTo( page, 200 );
	for ( let press = 0; press < 40; press++ ) {
		await page.keyboard.press( 'ArrowLeft' );
	}
	await expect( thumbnail( page, 161 ) ).toHaveAttribute(
		'aria-current',
		'true'
	);
	await expect.poll( () => distance( page ) ).toBeLessThanOrEqual( 1 );
} );

test( 'a click goes to the item, focus alone does not', async ( { page } ) => {
	await open( page, 4 );
	const index = () =>
		page.evaluate( () => ( window as unknown as Shared ).lightbox.index );
	await thumbnail( page, 3 ).focus();
	expect( await index() ).toBe( 0 );
	await page.keyboard.press( 'Enter' );
	await expect.poll( index ).toBe( 2 );
	await thumbnail( page, 2 ).click();
	await expect.poll( index ).toBe( 1 );
} );

test( 'a few stand in the middle, large enough for a finger', async ( {
	page,
} ) => {
	await open( page, 3 );
	const boxes = await row( page )
		.getByRole( 'button' )
		.evaluateAll( ( buttons ) =>
			buttons.map( ( button ) => {
				const { x, width, height } = button.getBoundingClientRect();
				return { x, width, height };
			} )
		);
	for ( const { width, height } of boxes ) {
		expect( width ).toBeGreaterThanOrEqual( 44 );
		expect( height ).toBeGreaterThanOrEqual( 44 );
	}
	expect( boxes[ 1 ]!.x + boxes[ 1 ]!.width / 2 ).toBeCloseTo( 640, 0 );
} );

test( 'one item has no row, and the whole height', async ( { page } ) => {
	const stageHeight = async () => {
		await expect( page.locator( '.zenlightbox' ) ).toHaveClass( /is-open/ );
		return ( await page.locator( '.zenlightbox-stage' ).boundingBox() )!
			.height;
	};
	await open( page, 1, { thumbnails: false } );
	const without = await stageHeight();
	await page.evaluate( () =>
		( window as unknown as Shared ).lightbox.destroy()
	);
	await expect( page.locator( '.zenlightbox' ) ).toHaveCount( 0 );
	await open( page, 1 );
	expect( await stageHeight() ).toBe( without );
	await expect( row( page ) ).toBeHidden();
	// The row goes with a list that has become short, and focus stays inside.
	const setItems = ( count: number ) =>
		page.evaluate(
			( length ) =>
				( window as unknown as Shared ).lightbox.setItems(
					Array.from( { length }, ( _, index ) => ( {
						src: `/tests/fixtures/grid-${ index + 1 }.png`,
					} ) )
				),
			count
		);
	await setItems( 2 );
	await thumbnail( page, 2 ).focus();
	await setItems( 1 );
	await expect( row( page ) ).toBeHidden();
	await expect( page.locator( 'dialog' ) ).toBeFocused();
} );

test( 'the image fits the smaller stage', async ( { page } ) => {
	await page.setViewportSize( { width: 1280, height: 500 } );
	await open( page, 4 );
	const image = page.locator( '.is-current .zenlightbox-image' );
	await expect(
		page.locator( '.zenlightbox-slide.is-loaded' )
	).not.toHaveCount( 0 );
	await expect
		.poll( async () => {
			const box = ( await image.boundingBox() )!;
			const below = ( await row( page ).boundingBox() )!;
			return box.height > 100 && box.y + box.height <= below.y;
		} )
		.toBe( true );
	const { y, height } = ( await row( page ).boundingBox() )!;
	// The frame ends 4px above the edge, for the bar of Safari on iOS.
	expect( y + height ).toBeCloseTo( 496, 0 );
} );

test( 'a long list asks for the thumbnails near the current one', async ( {
	page,
} ) => {
	const asked = new Set< string >();
	page.on( 'request', ( request ) => {
		if ( request.url().includes( '-small.png' ) ) {
			asked.add( request.url() );
		}
	} );
	await page.locator( '#open-many' ).click();
	await expect( row( page ).getByRole( 'button' ) ).toHaveCount( 31 );
	await expect.poll( () => asked.size ).toBeGreaterThan( 0 );
	await page.waitForLoadState( 'networkidle' );
	expect( asked.size ).toBeLessThanOrEqual( 31 );
	await page.keyboard.press( 'End' );
	await expect( thumbnail( page, 300 ) ).toHaveAttribute(
		'aria-current',
		'true'
	);
	await page.waitForLoadState( 'networkidle' );
	expect( asked.size ).toBeLessThanOrEqual( 62 );
} );

test( 'the focus ring stands on a dark band beside the picture', async ( {
	page,
} ) => {
	await open( page, 4 );
	// The row comes after the arrows. Shift+Tab from the dialog itself would
	// go to the bar of the browser first.
	await page.locator( '.zenlightbox-arrow--next' ).focus();
	for ( const number of [ 1, 2, 3, 4 ] ) {
		await page.keyboard.press( 'Tab' );
		await expect( thumbnail( page, number ) ).toBeFocused();
	}
	const last = thumbnail( page, 4 );
	expect(
		await last.evaluate( ( button ) => {
			const { outlineStyle, outlineWidth, outlineOffset, boxShadow } =
				getComputedStyle( button );
			return [ outlineStyle, outlineWidth, outlineOffset, boxShadow ];
		} )
	).toEqual( [
		'solid',
		'2px',
		'3px',
		'rgba(0, 0, 0, 0.8) 0px 0px 0px 7px',
	] );
	// The scroller cuts nothing of it off.
	const room = await last.evaluate( ( button ) => {
		const box = button.getBoundingClientRect();
		const around = button.parentElement!.getBoundingClientRect();
		return Math.min( box.top - around.top, around.bottom - box.bottom );
	} );
	expect( room ).toBeGreaterThanOrEqual( 7 );
} );

test( 'a theme does not move or hide the row', async ( { page } ) => {
	await page.addStyleTag( {
		content:
			'button { display: none; min-width: 200px; margin: 9px; padding: 30px; transform: scale(2) } ' +
			'img { max-width: 20px; height: auto; border: 5px solid; position: absolute; opacity: 0 } ' +
			'div { max-width: 600px; margin: 0 auto; padding: 20px }',
	} );
	await open( page, 4 );
	await expect( page.locator( '.zenlightbox' ) ).toHaveClass( /is-open/ );
	const { x, width } = ( await row( page ).boundingBox() )!;
	expect( [ x, width ] ).toEqual( [ 0, 1280 ] );
	for ( const node of [
		thumbnail( page, 1 ),
		thumbnail( page, 1 ).locator( 'img' ),
	] ) {
		const box = ( await node.boundingBox() )!;
		expect( box.width ).toBeGreaterThanOrEqual( 54 );
		expect( box.width ).toBeLessThanOrEqual( 56 );
		expect( box.height ).toBe( box.width );
	}
} );

const toggleButton = ( page: Page ) =>
	page.getByRole( 'button', { name: /^(Hide|Show) thumbnails$/ } );
const heightOf = async ( page: Page, selector: string ) =>
	( await page.locator( selector ).boundingBox() )!.height;

test( 'the button hides the row, and the image gets its height', async ( {
	page,
} ) => {
	// Low enough that the height of the window limits the image.
	await page.setViewportSize( { width: 1280, height: 500 } );
	await open( page, 4 );
	const image = '.is-current .zenlightbox-image';
	await expect(
		page.locator( '.zenlightbox-slide.is-current.is-loaded' )
	).toBeVisible();
	const stage = await heightOf( page, '.zenlightbox-stage' );
	const before = await heightOf( page, image );
	const freed = await heightOf( page, '.zenlightbox-thumbnails' );
	await toggleButton( page ).click();
	await expect( row( page ) ).toBeHidden();
	await expect( toggleButton( page ) ).toHaveAccessibleName(
		'Show thumbnails'
	);
	await expect
		.poll( () => heightOf( page, '.zenlightbox-stage' ) )
		.toBeCloseTo( stage + freed, 0 );
	await expect
		.poll( () => heightOf( page, image ) )
		.toBeGreaterThan( before );
	// Tab goes round without a thumbnail.
	for ( let press = 0; press < 8; press++ ) {
		await page.keyboard.press( 'Tab' );
		expect(
			await page.evaluate(
				() =>
					document.activeElement?.closest(
						'.zenlightbox-thumbnails'
					) ?? null
			)
		).toBeNull();
	}
	await toggleButton( page ).click();
	await expect( row( page ) ).toBeVisible();
} );

test( 'a row that is hidden at open asks for no thumbnail', async ( {
	page,
} ) => {
	const asked: string[] = [];
	page.on( 'request', ( request ) => {
		if ( request.url().includes( '-small.png' ) ) {
			asked.push( request.url() );
		}
	} );
	await open( page, 60, { thumbnailsOpen: false } );
	await expect(
		page.locator( '.zenlightbox-slide.is-current.is-loaded' )
	).toBeVisible();
	await page.waitForLoadState( 'networkidle' );
	expect( asked ).toEqual( [] );
	await goTo( page, 40 );
	await page.waitForLoadState( 'networkidle' );
	expect( asked ).toEqual( [] );
	// They come once it is shown, with the current one in the middle.
	await toggleButton( page ).click();
	await expect.poll( () => asked.length ).toBeGreaterThan( 0 );
	await expect.poll( () => distance( page ) ).toBeLessThanOrEqual( 1 );
} );

test( 'on a narrow phone all stays inside the window', async ( { page } ) => {
	await page.setViewportSize( { width: 320, height: 568 } );
	await page.evaluate( () => {
		const lightbox = window.ZenLightbox.createLightbox( {
			items: [ 1, 2, 3, 4, 1, 2, 3, 4 ].map( ( number, index ) => ( {
				src: `/tests/fixtures/grid-${ number }.png`,
				thumb: `/tests/fixtures/grid-${ number }-small.png?item=${ index }`,
				caption: 'A long caption about the harbour at dusk. '.repeat(
					4
				),
			} ) ),
			thumbnails: true,
		} );
		lightbox.open();
	} );
	await expect( row( page ) ).toBeVisible();
	const box = ( await row( page )
		.getByRole( 'button' )
		.first()
		.boundingBox() )!;
	expect( [ box.width, box.height ] ).toEqual( [ 48, 48 ] );
	expect(
		await page.evaluate( () => document.documentElement.scrollWidth )
	).toBe( 320 );
	const parts = await page
		.locator( '.zenlightbox-wrapper > *' )
		.evaluateAll( ( elements ) =>
			elements
				.map( ( element ) => element.getBoundingClientRect() )
				.filter( ( { width } ) => width )
				.map( ( { left, right, top, bottom } ) => [
					Math.min( left, top ) >= 0,
					right <= 320,
					bottom <= 568,
				] )
		);
	expect( parts.flat() ).not.toContain( false );
} );

test( 'on a phone held sideways the row starts hidden', async ( { page } ) => {
	await page.setViewportSize( { width: 568, height: 320 } );
	await open( page, 4 );
	await expect( page.locator( '.zenlightbox' ) ).toHaveClass( /is-open/ );
	await expect( row( page ) ).toBeHidden();
	await toggleButton( page ).click();
	await expect( row( page ) ).toBeVisible();
} );

test( 'a player held sideways has the stage to itself', async ( { page } ) => {
	const hosts: string[] = [];
	await page.route(
		/^https?:(?!\/\/(127\.0\.0\.1|localhost)[:/])/,
		( route ) => {
			hosts.push( route.request().url() );
			return route.abort();
		}
	);
	await page.setViewportSize( { width: 568, height: 320 } );
	await page.evaluate( () =>
		window.ZenLightbox.createLightbox( {
			items: [
				{
					src: '/tests/fixtures/grid-1.png',
					thumb: '/tests/fixtures/grid-1-small.png',
				},
				{ type: 'youtube', src: 'https://youtu.be/abcdefghijk' },
			],
			thumbnails: true,
		} ).open()
	);
	await toggleButton( page ).click();
	await expect( row( page ) ).toBeVisible();
	await row( page )
		.getByRole( 'button', { name: 'Video 2 of 2' } )
		.click();
	await expect( row( page ) ).toBeHidden();
	await expect( toggleButton( page ) ).toBeDisabled();
	const cutOff = () =>
		page.evaluate( () => {
			const box = ( selector: string ) =>
				document.querySelector( selector )!.getBoundingClientRect();
			const stage = box( '.zenlightbox-stage' );
			const player = box( '.is-current .zenlightbox-embed' );
			return Math.max(
				stage.top - player.top,
				player.bottom - stage.bottom,
				stage.left - player.left,
				player.right - stage.right
			);
		} );
	await expect.poll( cutOff ).toBeLessThanOrEqual( 0.5 );
	await page.keyboard.press( 'ArrowLeft' );
	await expect( row( page ) ).toBeVisible();
	await expect( toggleButton( page ) ).toBeEnabled();
	expect( hosts ).toEqual( [] );
} );

test( 'a video has a play mark in the middle of its thumbnail', async ( {
	page,
} ) => {
	await page.locator( '#open-thumbnails' ).click();
	const video = row( page ).getByRole( 'button', { name: /^Video 5 of 5/ } );
	await expect( video ).toBeVisible();
	const mark = ( button: Element ) =>
		[ '::before', '::after' ].map( ( part ) => {
			const { content, width, height } = getComputedStyle( button, part );
			return content === 'none'
				? null
				: [ parseFloat( width ), parseFloat( height ) ];
		} );
	const [ disc, triangle ] = await video.evaluate( mark );
	expect( disc![ 0 ] ).toBeCloseTo( 27, 0 );
	expect( disc![ 1 ] ).toBe( disc![ 0 ] );
	expect( triangle![ 0 ] ).toBeGreaterThan( 10 );
	expect( triangle![ 1 ] ).toBe( triangle![ 0 ] );
	expect( await thumbnail( page, 1 ).evaluate( mark ) ).toEqual( [
		null,
		null,
	] );
} );
