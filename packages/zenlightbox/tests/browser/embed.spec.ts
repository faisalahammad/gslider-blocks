/**
 * YouTube and Vimeo items: which requests leave the page, and when. Both player
 * origins are answered here, so no run ever reaches a video host.
 */
import type { Page } from '@playwright/test';
import type {} from '../../src/global.js';
import { expect, expectFailures, test } from './helpers/base.js';

const ID = 'aB3_-xYz901';
const YOUTUBE = 'https://www.youtube-nocookie.com';
const VIMEO = 'https://player.vimeo.com';
const POSTER = '/tests/fixtures/wide.png';
const ITEMS = [
	{
		src: `https://www.youtube.com/watch?v=${ ID }&list=PL1&t=42&si=x&autoplay=0`,
		poster: POSTER,
	},
	{ src: 'https://vimeo.com/76979871/8272103f6e?share=copy&autoplay=0' },
	{ src: '/tests/fixtures/grid-1.png' },
];

/** Every request that left the demo server, with its `Referer`. */
let outside: { url: string; referer: string | undefined }[];

const open = ( page: Page ) =>
	page.evaluate( ( items ) => {
		const lightbox = window.ZenLightbox.createLightbox( { items } );
		const log: string[] = [];
		lightbox.on( 'video', ( { detail } ) => {
			log.push( `${ detail.index } ${ detail.playing }` );
		} );
		Object.assign( window, { lightbox, log } );
		lightbox.open();
	}, ITEMS );
const log = ( page: Page ) =>
	page.evaluate( () => ( window as unknown as { log: string[] } ).log );
const call = ( page: Page, name: 'goTo' | 'close', index = 0 ) =>
	page.evaluate(
		( [ method, at ] ) =>
			(
				window as unknown as {
					lightbox: Record< string, ( index: number ) => boolean >;
				}
			 ).lightbox[ method ]!( at ),
		[ name, index ] as const
	);
const slide = ( page: Page, index = 0 ) =>
	page.locator( `[data-zenlightbox-index="${ index }"]` );
const play = ( page: Page, index = 0 ) =>
	slide( page, index ).locator( '.zenlightbox-embed-play' );
const frame = ( page: Page ) => page.locator( 'dialog iframe' );

/** Waits until an item is the current one and stands still. */
async function arrive( page: Page, index: number ) {
	await expect( slide( page, index ) ).toHaveClass( /is-current/ );
	await expect( slide( page, index ) ).toBeInViewport( { ratio: 0.99 } );
}

test.beforeEach( async ( { page, baseURL } ) => {
	expectFailures( YOUTUBE, VIMEO );
	outside = [];
	const own = new URL( baseURL! ).origin;
	await page.route(
		( { origin } ) => origin !== own,
		async ( route ) => {
			const request = route.request();
			outside.push( {
				url: request.url(),
				referer: ( await request.allHeaders() ).referer,
			} );
			await route.fulfill( {
				contentType: 'text/html',
				body: '<!DOCTYPE html><title>Stub</title><p>Player</p>',
			} );
		}
	);
	await page.goto( '/demo/index.html' );
} );

test( 'asks no video host for anything before the press', async ( {
	page,
} ) => {
	await open( page );
	await expect( play( page ) ).toBeVisible();
	await call( page, 'goTo', 1 );
	await arrive( page, 1 );
	await call( page, 'goTo', 0 );
	await arrive( page, 0 );
	await expect( frame( page ) ).toHaveCount( 0 );
	await call( page, 'close' );
	await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
	expect( outside ).toEqual( [] );
} );

test( 'one press is one request, to the built address', async ( {
	page,
	baseURL,
} ) => {
	const referer = `${ new URL( baseURL! ).origin }/`;
	await open( page );
	await play( page ).click();
	await expect.poll( () => outside ).toHaveLength( 1 );
	await expect(
		frame( page ).contentFrame().getByText( 'Player' )
	).toBeVisible();
	expect( outside ).toEqual( [
		{
			url: `${ YOUTUBE }/embed/${ ID }?autoplay=1&playsinline=1&rel=0`,
			referer,
		},
	] );
	await call( page, 'goTo', 1 );
	await expect( frame( page ) ).toHaveCount( 0 );
	await arrive( page, 1 );
	await play( page, 1 ).click();
	await expect.poll( () => outside ).toHaveLength( 2 );
	expect( outside[ 1 ] ).toEqual( {
		url: `${ VIMEO }/video/76979871?autoplay=1&dnt=1&h=8272103f6e`,
		referer,
	} );
	await call( page, 'close' );
	await expect( page.locator( 'iframe' ) ).toHaveCount( 0 );
	expect( await log( page ) ).toEqual( [
		'0 true',
		'0 false',
		'1 true',
		'1 false',
	] );
	expect( outside ).toHaveLength( 2 );
} );

test( 'a double click on the opener loads nothing', async ( { page } ) => {
	// The opener is where the play button of the first item comes.
	await page.evaluate( ( items ) => {
		const lightbox = window.ZenLightbox.createLightbox( { items } );
		const opener = document.createElement( 'button' );
		opener.id = 'middle';
		opener.style.cssText = 'position: fixed; inset: 0; width: 100%';
		opener.addEventListener( 'click', () => lightbox.open() );
		document.body.append( opener );
	}, ITEMS );
	await open( page );
	const box = ( await play( page ).boundingBox() )!;
	await call( page, 'close' );
	await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
	await page.mouse.dblclick( box.x + box.width / 2, box.y + box.height / 2 );
	await expect( play( page ) ).toBeVisible();
	await expect( page.locator( 'dialog' ) ).toHaveClass( /is-open/ );
	await expect( frame( page ) ).toHaveCount( 0 );
	expect( outside ).toEqual( [] );
	await play( page ).click();
	await expect.poll( () => outside ).toHaveLength( 1 );
} );

test( 'going round the list loads the player once', async ( { page } ) => {
	await open( page );
	// The slides get another order as the list goes round.
	for ( const [ at, before ] of [
		[ 0, 2 ],
		[ 1, 0 ],
	] as const ) {
		await call( page, 'goTo', at );
		await arrive( page, at );
		const asked = outside.length;
		await play( page, at ).click();
		await expect.poll( () => outside ).toHaveLength( asked + 1 );
		await page.setViewportSize( { width: 1000 + at * 100, height: 700 } );
		await expect( frame( page ) ).toBeVisible();
		await page.locator( '.zenlightbox-arrow--previous' ).click();
		await arrive( page, before );
		await expect( frame( page ) ).toHaveCount( 0 );
		expect( outside ).toHaveLength( asked + 1 );
	}
} );

test( 'a new list with the same video asks for nothing', async ( { page } ) => {
	await open( page );
	await play( page ).click();
	await expect.poll( () => outside ).toHaveLength( 1 );
	await page.evaluate(
		( items ) => {
			(
				window as unknown as {
					lightbox: { setItems( list: unknown[] ): void };
				}
			 ).lightbox.setItems( items );
		},
		ITEMS.slice( 0, 2 )
	);
	await expect( play( page ) ).toBeVisible();
	await expect( frame( page ) ).toHaveCount( 0 );
	expect( outside ).toHaveLength( 1 );
} );

test( 'the keyboard goes in and out of the player', async ( { page } ) => {
	await open( page );
	await page.keyboard.press( 'Tab' );
	await expect( play( page ) ).toBeFocused();
	await page.keyboard.press( 'Enter' );
	await expect( frame( page ) ).toBeFocused();
	await expect(
		frame( page ).contentFrame().getByText( 'Player' )
	).toBeVisible();
	await page.keyboard.press( 'Tab' );
	await expect( page.locator( '.zenlightbox-close' ) ).toBeFocused();
} );

for ( const name of [ 'poster', 'play' ] ) {
	test( `a drag on the ${ name } loads nothing`, async ( { page } ) => {
		await open( page );
		const box = ( await slide( page )
			.locator( `.zenlightbox-embed-${ name }` )
			.boundingBox() )!;
		// The poster is behind the button, so not in its middle.
		const x = box.x + box.width * ( name === 'poster' ? 0.8 : 0.5 );
		const y = box.y + box.height * ( name === 'poster' ? 0.2 : 0.5 );
		await page.mouse.move( x, y );
		await page.mouse.down();
		// More than half of the stage turns the page however long it takes.
		const far = name === 'poster' ? 800 : 500;
		await page.mouse.move( x - far, y, { steps: 10 } );
		await page.mouse.up();
		if ( name === 'poster' ) {
			await arrive( page, 1 );
		}
		await expect( frame( page ) ).toHaveCount( 0 );
		expect( outside ).toEqual( [] );
	} );
}

for ( const width of [ 320, 768, 1280 ] ) {
	test( `no control lies over the player at ${ width }`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height: 700 } );
		await open( page );
		const button = ( await play( page ).boundingBox() )!;
		expect(
			Math.min( button.width, button.height )
		).toBeGreaterThanOrEqual( 44 );
		await play( page ).click();
		const player = ( await frame( page ).boundingBox() )!;
		expect( player.width ).toBeGreaterThanOrEqual( 199.5 );
		expect( player.height ).toBeGreaterThanOrEqual( 199.5 );
		const controls = page.locator( 'dialog button:visible' );
		expect( await controls.count() ).toBeGreaterThan( 0 );
		for ( const control of await controls.all() ) {
			const box = ( await control.boundingBox() )!;
			expect(
				box.x >= player.x + player.width - 0.5 ||
					box.x + box.width <= player.x + 0.5 ||
					box.y >= player.y + player.height - 0.5 ||
					box.y + box.height <= player.y + 0.5
			).toBe( true );
		}
	} );
}
