/** Video files with a real clip: what plays, what stops it, and its keys. */
import type { Page } from '@playwright/test';
import type {} from '../../src/global.js';
import { expect, expectFailures, test } from './helpers/base.js';

const CLIP = '/tests/fixtures/clip.webm';
const IMAGE = '/tests/fixtures/grid-1.png';
const CAPTIONS = '/tests/fixtures/captions.vtt';

/** What a test changes in the first of the two videos. */
interface Fields {
	src?: string;
	poster?: string;
	width?: number;
	height?: number;
}

/** Opens two videos and an image, and writes the events to `log`. */
const open = ( page: Page, fields: Fields = {} ) =>
	page.evaluate(
		( [ given, clip, image, captions ] ) => {
			const log: string[] = [];
			const tracks = [
				{
					src: captions,
					srclang: 'en',
					label: 'English',
					default: true,
				},
			];
			const lightbox = window.ZenLightbox.createLightbox( {
				items: [
					{ type: 'video', src: clip, tracks, ...given },
					{ type: 'video', sources: [ { src: `${ clip }?2` } ] },
					{ src: image },
				],
			} );
			Object.assign( window, { lightbox, log } );
			lightbox.on( 'load', ( { detail } ) => {
				log.push( `load ${ detail.index }` );
			} );
			lightbox.on( 'error', ( { detail } ) => {
				log.push( `error ${ detail.index } ${ detail.reason }` );
			} );
			lightbox.on( 'video', ( { detail } ) => {
				log.push( `video ${ detail.index } ${ detail.playing }` );
			} );
			return lightbox.open();
		},
		[ fields, CLIP, IMAGE, CAPTIONS ] as const
	);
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
const videoOf = ( page: Page, index = 0 ) =>
	page.locator( `[data-zenlightbox-index="${ index }"] video` );
const isPaused = ( page: Page, index = 0 ) =>
	videoOf( page, index ).evaluate(
		( video ) => ( video as HTMLVideoElement ).paused
	);

/** The visitor starts the current video with a click on its picture. */
async function start( page: Page, index = 0 ) {
	const { width, height } = ( await videoOf( page, index ).boundingBox() )!;
	await videoOf( page, index ).click( {
		position: { x: width / 4, y: height / 4 },
	} );
	await expect.poll( () => log( page ) ).toContain( `video ${ index } true` );
}

test.beforeEach( ( { page } ) => page.goto( '/demo/index.html' ) );

test( 'waits for the visitor, with its captions', async ( {
	page,
	browserName,
} ) => {
	test.skip(
		browserName === 'webkit',
		'this build plays no video as Safari does'
	);
	await open( page );
	await expect( videoOf( page ) ).toBeVisible();
	await expect
		.poll( () =>
			videoOf( page ).evaluate( ( node ) => {
				const { textTracks } = node as HTMLVideoElement;
				const [ track ] = [ ...textTracks ];
				return [
					textTracks.length,
					track?.kind,
					track?.language,
					track?.label,
					track?.mode,
					track?.cues?.length,
				];
			} )
		)
		.toEqual( [ 1, 'captions', 'en', 'English', 'showing', 2 ] );
	expect( await isPaused( page ) ).toBe( true );
	expect( ( await log( page ) ).join() ).not.toContain( 'video' );
} );

test( 'a click plays it and does not close', async ( { page } ) => {
	await open( page );
	await start( page );
	await expect( page.locator( 'dialog[open]' ) ).toHaveCount( 1 );
	await expect( page.locator( '.is-video-playing' ) ).toHaveCount( 1 );
	expect( await isPaused( page ) ).toBe( false );
} );

test( 'only the current one plays', async ( { page } ) => {
	await open( page );
	await start( page );
	// It stops with `change`, which may come after goTo() has returned.
	expect(
		await videoOf( page ).evaluate(
			( video ) =>
				new Promise< boolean >( ( resolve ) => {
					const { lightbox } = window as unknown as {
						lightbox: {
							on( name: 'change', listener: () => void ): void;
							goTo( index: number ): boolean;
						};
					};
					lightbox.on( 'change', () =>
						resolve( ( video as HTMLVideoElement ).paused )
					);
					lightbox.goTo( 1 );
				} )
		)
	).toBe( true );
	await expect( page.locator( '.is-video-playing' ) ).toHaveCount( 0 );
	await expect( videoOf( page, 1 ) ).toBeInViewport( { ratio: 1 } );
	await start( page, 1 );
	expect( await isPaused( page ) ).toBe( true );
	// A script of the page starts the one that nobody sees.
	await videoOf( page ).evaluate( ( video ) =>
		( video as HTMLVideoElement ).play().catch( () => {} )
	);
	await expect.poll( () => isPaused( page ) ).toBe( true );
	expect(
		( await log( page ) ).filter( ( line ) => line.startsWith( 'video' ) )
	).toEqual( [ 'video 0 true', 'video 0 false', 'video 1 true' ] );
} );

test( 'stops and lets its file go at close', async ( { page } ) => {
	await open( page );
	await start( page );
	const video = await videoOf( page ).elementHandle();
	await call( page, 'close' );
	await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
	expect(
		await video!.evaluate( ( node ) => {
			const { paused, currentSrc, networkState } =
				node as HTMLVideoElement;
			return {
				paused,
				hasSrc: node.hasAttribute( 'src' ),
				networkState,
				currentSrc,
			};
		} )
	).toMatchObject( { paused: true, hasSrc: false, networkState: 0 } );
	expect( ( await log( page ) ).at( -1 ) ).toBe( 'video 0 false' );
} );

test( 'keeps its keys, and Escape closes', async ( { page, browserName } ) => {
	test.skip(
		browserName === 'webkit',
		'this build plays no video as Safari does'
	);
	await open( page );
	await expect( videoOf( page ) ).toBeVisible();
	await page.keyboard.press( 'Tab' );
	await expect( videoOf( page ) ).toBeFocused();
	await page.keyboard.press( 'Space' );
	await expect.poll( () => log( page ) ).toContain( 'video 0 true' );
	for ( const key of [ 'ArrowRight', 'ArrowLeft', 'Home', 'End' ] ) {
		await page.keyboard.press( key );
	}
	await expect(
		page.locator( '.is-current[data-zenlightbox-index="0"]' )
	).toHaveCount( 1 );
	await page.keyboard.press( 'Escape' );
	await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
} );

test( 'with a poster the file is not asked for', async ( {
	page,
	browserName,
} ) => {
	test.skip(
		browserName === 'webkit',
		'this build plays no video as Safari does'
	);
	const files: string[] = [];
	page.on( 'request', ( request ) => files.push( request.url() ) );
	await open( page, { poster: IMAGE } );
	await expect.poll( () => log( page ) ).toContain( 'load 1' );
	expect( files.filter( ( url ) => url.endsWith( CLIP ) ) ).toEqual( [] );
	// Chrome starts a video that is not loaded with its keys and its play button,
	// not with a click on the picture. That holds for every page.
	await videoOf( page ).focus();
	await page.keyboard.press( 'Space' );
	await expect.poll( () => log( page ) ).toContain( 'video 0 true' );
	expect( files.some( ( url ) => url.endsWith( CLIP ) ) ).toBe( true );
} );

test( 'a missing file has the error state', async ( { page } ) => {
	const src = '/tests/fixtures/missing.webm';
	expectFailures( src );
	await open( page, { src } );
	await expect(
		page.getByRole( 'button', { name: 'Try again' } )
	).toBeVisible();
	expect( await log( page ) ).toContain( 'error 0 network' );
} );

for ( const [ width, height, side ] of [
	// 16 pixels to the edge, and 44 for the arrow on a wide stage.
	[ 1600, 900, 60 ],
	[ 844, 390, 60 ],
	[ 600, 900, 60 ],
	[ 599, 900, 16 ],
	[ 390, 844, 16 ],
] as const ) {
	test( `leaves ${ side } pixels at ${ width } by ${ height }`, async ( {
		page,
	} ) => {
		await page.setViewportSize( { width, height } );
		await open( page );
		await expect( videoOf( page ) ).toBeVisible();
		const box = ( await videoOf( page ).boundingBox() )!;
		expect( box.width / box.height ).toBeCloseTo( 16 / 9, 1 );
		expect( box.width ).toBeLessThanOrEqual( 1280.5 );
		expect( box.x ).toBeGreaterThanOrEqual( side - 0.5 );
		expect( box.x + box.width ).toBeLessThanOrEqual( width - side + 0.5 );
		if ( width < height ) {
			expect( box.width ).toBeCloseTo( width - 2 * side, 0 );
		}
		expect( box.height ).toBeLessThanOrEqual( height - 31.5 );
	} );
}

test( 'has the shape of its item', async ( { page } ) => {
	await open( page, { width: 300, height: 400 } );
	await expect( videoOf( page ) ).toBeVisible();
	const box = ( await videoOf( page ).boundingBox() )!;
	expect( Math.round( box.width ) ).toBe( 300 );
	expect( Math.round( box.height ) ).toBe( 400 );
} );
