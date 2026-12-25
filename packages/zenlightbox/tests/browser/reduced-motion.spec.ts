/**
 * A visitor who asks for less motion: nothing in the dialog moves, and nothing
 * waits. The same steps without that wish have to see something move, or this
 * spec would also pass with a dialog that never opened.
 */
import type { Page } from '@playwright/test';
import type {} from '../../src/global.js';
import type { ZenLightboxInstance } from '../../src/index.js';
import { expect, test } from './helpers/base.js';

type Shown = { lightbox: ZenLightboxInstance };
const REDUCE = '(prefers-reduced-motion: reduce)';

const matches = ( page: Page ) =>
	page.evaluate( ( query ) => matchMedia( query ).matches, REDUCE );

/** Opens large images with a row of small ones. Returns what runs then. */
const open = ( page: Page ) =>
	page.evaluate( () => {
		const lightbox = window.ZenLightbox.createLightbox( {
			items: [ 1, 2, 3, 4 ].map( ( number ) => ( {
				src: `/tests/fixtures/grid-${ number }.png`,
				thumb: `/tests/fixtures/grid-${ number }-small.png`,
				width: 1600,
				height: 1200,
			} ) ),
			thumbnails: true,
			zoomMax: 8,
		} );
		Object.assign( window, { lightbox } );
		lightbox.open();
		return document
			.querySelector( 'dialog' )!
			.getAnimations( { subtree: true } ).length;
	} );

/** Runs one step, waits for its change and returns what runs then. */
const step = ( page: Page, name: 'next' | 'zoomIn' | 'thumbnail' ) =>
	page.evaluate( async ( action ) => {
		const { lightbox } = window as unknown as Shown;
		const dialog = document.querySelector( 'dialog' )!;
		const changed = new Promise( ( done ) => {
			lightbox.on( action === 'zoomIn' ? 'zoom' : 'change', done );
		} );
		if ( action === 'thumbnail' ) {
			const button = dialog.querySelector< HTMLElement >(
				'.zenlightbox-thumbnail:not(.is-current)'
			)!;
			button.click();
		} else {
			lightbox[ action ]();
		}
		await changed;
		return dialog.getAnimations( { subtree: true } ).length;
	}, name );

const isReady = ( page: Page ) =>
	expect(
		page.locator( 'dialog.is-open .is-current.is-loaded' )
	).toHaveCount( 1 );

/** Closes, and returns the time until `close`. */
const close = ( page: Page ) =>
	page.evaluate( async () => {
		const { lightbox } = window as unknown as Shown;
		const closed = new Promise( ( done ) => lightbox.on( 'close', done ) );
		const start = performance.now();
		lightbox.close();
		await closed;
		return performance.now() - start;
	} );

/** A theme with a motion of its own on the hooks for a move and for the end. */
const addThemeMotion = ( page: Page ) =>
	page.addStyleTag( {
		content: `@keyframes page-out { to { opacity: 0.5 } }
			.zenlightbox :is(.is-entering, .is-leaving),
			.zenlightbox.is-closing { animation: page-out 1s }`,
	} );

// A file of 1600 pixels has more detail than this shows.
test.use( { viewport: { width: 640, height: 600 } } );

test( 'without the wish something moves', async ( { page } ) => {
	await page.goto( '/demo/index.html' );
	expect( await matches( page ) ).toBe( false );
	await addThemeMotion( page );
	expect( await open( page ) ).toBeGreaterThan( 0 );
	await isReady( page );
	expect( await step( page, 'next' ) ).toBeGreaterThan( 0 );
	expect( await close( page ) ).toBeGreaterThan( 500 );
} );

test( 'nothing moves, and the end waits for nothing', async ( { page } ) => {
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	await page.goto( '/demo/index.html' );
	expect( await matches( page ) ).toBe( true );
	await addThemeMotion( page );
	expect( await open( page ) ).toBe( 0 );
	await isReady( page );
	for ( const name of [ 'next', 'thumbnail' ] as const ) {
		expect( await step( page, name ), name ).toBe( 0 );
		await isReady( page );
	}
	expect( await step( page, 'zoomIn' ) ).toBe( 0 );
	await expect( page.locator( 'dialog.is-zoomed' ) ).toHaveCount( 1 );
	const moving = await page.locator( 'dialog' ).evaluate( ( dialog ) =>
		[ dialog, ...dialog.querySelectorAll( '*' ) ]
			.filter( ( element ) => {
				const style = getComputedStyle( element );
				return (
					/[1-9]/.test( style.transitionDuration ) ||
					style.animationName !== 'none' ||
					style.scrollBehavior !== 'auto'
				);
			} )
			.map( ( { className } ) => String( className ) )
	);
	expect( moving ).toEqual( [] );
	expect( await close( page ) ).toBeLessThan( 100 );
	await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
} );

/** What runs in the dialog. A frame first, so that the styles are the new ones. */
const running = ( page: Page ) =>
	page.evaluate( async () => {
		await new Promise( requestAnimationFrame );
		return document
			.querySelector( 'dialog' )!
			.getAnimations( { subtree: true } )
			.map( ( { effect } ) => {
				const { target } = effect as KeyframeEffect;
				return target!.className.split( ' ' )[ 0 ];
			} );
	} );

for ( const name of [ 'zenlightbox-image', 'zenlightbox-media' ] ) {
	test( `the wish ends what runs: ${ name }`, async ( { page } ) => {
		await page.goto( '/demo/index.html' );
		// So slow that nothing ends on its own here.
		await page.addStyleTag( {
			content: '.zenlightbox { --zenlightbox-duration: 60s }',
		} );
		await open( page );
		await isReady( page );
		if ( name === 'zenlightbox-media' ) {
			await step( page, 'zoomIn' );
		}
		expect( await running( page ) ).toContain( name );
		await page.emulateMedia( { reducedMotion: 'reduce' } );
		expect( await running( page ) ).toEqual( [] );
		await expect(
			page.locator( '.is-current .zenlightbox-image' )
		).toHaveCSS( 'opacity', '1' );
	} );
}

test( 'the wish counts at once while the lightbox is open', async ( {
	page,
} ) => {
	await page.goto( '/demo/index.html' );
	await addThemeMotion( page );
	await open( page );
	await isReady( page );
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	expect( await matches( page ) ).toBe( true );
	expect( await step( page, 'next' ) ).toBe( 0 );
	expect( await close( page ) ).toBeLessThan( 100 );
} );

test( 'the loading indicator stands still, and the image does not fade', async ( {
	page,
} ) => {
	await page.emulateMedia( { reducedMotion: 'reduce' } );
	let release = () => {};
	const released = new Promise< void >( ( done ) => {
		release = done;
	} );
	await page.route( '**/grid-1.png?slow', async ( route ) => {
		await released;
		await route.continue();
	} );
	await page.goto( '/demo/index.html' );
	await page.evaluate( () =>
		window.ZenLightbox.createLightbox( {
			items: [ { src: '/tests/fixtures/grid-1.png?slow' } ],
		} ).open()
	);
	const loader = page.locator( '.is-current .zenlightbox-loader' );
	await expect( loader ).toBeVisible();
	await expect( loader ).toHaveCSS( 'animation-name', 'none' );
	release();
	await isReady( page );
	const image = page.locator( '.is-current .zenlightbox-image' );
	await expect( image ).toHaveCSS( 'transition-duration', '0s' );
	await expect( image ).toHaveCSS( 'opacity', '1' );
} );

/** Opens a gallery that asks to play at open. Says what moves at a change. */
const openPlaying = ( page: Page ) =>
	page.evaluate( () => {
		const lightbox = window.ZenLightbox.createLightbox( {
			items: [ 1, 2, 3 ].map( ( number ) => ( {
				src: `/tests/fixtures/grid-${ number }.png`,
			} ) ),
			slideshow: true,
			slideshowAutoStart: true,
			slideshowInterval: 1000,
		} );
		const moving: number[] = [];
		lightbox.on( 'change', () => {
			moving.push(
				document
					.querySelector( 'dialog' )!
					.getAnimations( { subtree: true } ).length
			);
		} );
		Object.assign( window, { lightbox, moving } );
		lightbox.open();
	} );
const movingAtChanges = ( page: Page ) =>
	page.evaluate( () => ( window as unknown as { moving: number[] } ).moving );

test( 'a slideshow waits for a press, and changes without a move', async ( {
	page,
} ) => {
	const play = page.getByRole( 'button', { name: 'Play slideshow' } );
	const pause = page.getByRole( 'button', { name: 'Pause slideshow' } );
	// Without the wish it plays at once, and each change moves.
	await page.goto( '/demo/index.html' );
	await openPlaying( page );
	await expect( pause ).toBeVisible();
	await expect
		.poll( async () => ( await movingAtChanges( page ) )[ 0 ] )
		.toBeGreaterThan( 0 );

	await page.emulateMedia( { reducedMotion: 'reduce' } );
	await page.reload();
	await openPlaying( page );
	await isReady( page );
	await expect( play ).toBeVisible();
	// Two intervals.
	await page.waitForTimeout( 2200 );
	expect( await movingAtChanges( page ) ).toEqual( [] );
	await play.click();
	await expect( pause ).toBeVisible();
	await expect
		.poll( async () => ( await movingAtChanges( page ) ).length )
		.toBeGreaterThan( 1 );
	expect( new Set( await movingAtChanges( page ) ) ).toEqual(
		new Set( [ 0 ] )
	);
} );
