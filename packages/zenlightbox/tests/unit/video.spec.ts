/**
 * Video files in a real lightbox. jsdom plays nothing, so each test sends the
 * events itself. tests/browser/video.spec.ts has a real clip.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createLightbox } from '../../src/index.js';
import type { VideoItem, ZenLightboxOptions } from '../../src/index.js';
import { video as videoModule } from '../../src/modules/video.js';
import { dialogs, useDialog } from './helpers/dialog.js';
import { createFakeEngine } from './helpers/fakeEngine.js';
import { watchLeaks } from './helpers/leaks.js';

useDialog();

const proto = HTMLMediaElement.prototype;
const play = vi.spyOn( proto, 'play' );
const pause = vi.spyOn( proto, 'pause' );
const load = vi.spyOn( proto, 'load' );
const canPlayType = vi.spyOn( proto, 'canPlayType' );
const logged = [ vi.spyOn( console, 'error' ), vi.spyOn( console, 'warn' ) ];
let leaks: ReturnType< typeof watchLeaks >;

beforeEach( () => {
	play.mockReset();
	pause.mockReset();
	load.mockReset();
	canPlayType.mockReset();
	canPlayType.mockImplementation( ( type ) =>
		type.includes( 'webm' ) ? 'maybe' : ''
	);
	logged.forEach( ( spy ) => spy.mockReset() );
	leaks = watchLeaks();
} );
afterEach( async () => {
	await later();
	leaks.check();
	leaks.restore();
	Reflect.deleteProperty( Document.prototype, 'visibilityState' );
	logged.forEach( ( spy ) => expect( spy ).not.toHaveBeenCalled() );
	expect( play ).not.toHaveBeenCalled();
	expect( dialogs() ).toEqual( [] );
	document.body.replaceChildren();
} );

const later = () => new Promise( ( done ) => setTimeout( done, 5 ) );
const slide = ( at: number ) =>
	document.querySelectorAll( '.zenlightbox-slide' )[ at ]!;
const videoOf = ( at = 0 ) => slide( at ).querySelector( 'video' )!;
const isMarked = ( at = 0 ) =>
	slide( at ).classList.contains( 'is-video-playing' );
const clip = ( name: string, fields: Partial< VideoItem > = {} ) =>
	( { type: 'video', src: `/${ name }.webm`, ...fields } ) as const;
const attributes = ( element: Element ) =>
	Object.fromEntries(
		[ ...element.attributes ].map( ( { name, value } ) => [ name, value ] )
	);
const url = ( path: string ) => new URL( path, location.href ).href;

/** An open lightbox and its events in one line each. */
function open(
	items: ZenLightboxOptions[ 'items' ] = [ clip( 'a' ), clip( 'b' ) ],
	options: ZenLightboxOptions = {}
) {
	const engine = createFakeEngine();
	const lightbox = createLightbox( {
		items,
		engine: engine.factory,
		modules: [ videoModule ],
		...options,
	} );
	const log: string[] = [];
	for ( const name of [ 'change', 'load', 'close' ] as const ) {
		lightbox.on( name, ( { detail } ) => {
			log.push( `${ name } ${ detail.index }` );
		} );
	}
	lightbox.on( 'error', ( { detail } ) => void log.push( detail.reason ) );
	lightbox.on( 'video', ( { detail: { index, item, playing } } ) => {
		expect( item.type ).toBe( 'video' );
		log.push( `video ${ index } ${ playing }` );
	} );
	lightbox.open();
	return { lightbox, engine, log };
}

async function send( name: string, element: EventTarget = videoOf() ) {
	element.dispatchEvent( new Event( name ) );
	await later();
}

describe( 'the element', () => {
	it( 'has the controls of the browser and starts nothing', () => {
		const { lightbox } = open( [ clip( 'a', { alt: 'A "boat"' } ) ] );
		const video = videoOf();
		expect( attributes( video ) ).toEqual( {
			'aria-label': 'A "boat"',
			class: 'zenlightbox-video zenlightbox-no-drag',
			controls: '',
			playsinline: '',
			preload: 'metadata',
			src: url( '/a.webm' ),
		} );
		expect( video.parentElement!.className ).toBe( 'zenlightbox-media' );
		expect( video.childNodes ).toHaveLength( 0 );
		lightbox.destroy();
	} );

	it( 'asks for no file before the press when it has a poster', async () => {
		const { lightbox, log } = open( [
			clip( 'a', { poster: '/p.jpg', width: 640, height: 480 } ),
		] );
		const video = videoOf();
		expect( video.getAttribute( 'preload' ) ).toBe( 'none' );
		expect( video.poster ).toBe( url( '/p.jpg' ) );
		expect( video.style.cssText ).toBe(
			'--zenlightbox-media-ratio: 640 / 480; --zenlightbox-media-width: 640px;'
		);
		await later();
		expect( log ).toEqual( [ 'load 0' ] );
		lightbox.destroy();
	} );

	it( 'has the files that the browser may play, in order', () => {
		const { lightbox } = open( [
			clip( 'a', {
				sources: [
					{ src: '/b.webm', type: 'video/webm' },
					{ src: '/c.mp4', type: 'video/mp4' },
					{ src: '/d.ogv' },
				],
			} ),
		] );
		const video = videoOf();
		expect( video.hasAttribute( 'src' ) ).toBe( false );
		expect( [ ...video.children ].map( attributes ) ).toEqual( [
			{ src: url( '/a.webm' ) },
			{ src: url( '/b.webm' ), type: 'video/webm' },
			{ src: url( '/d.ogv' ) },
		] );
		lightbox.destroy();
	} );

	it( 'has its tracks', () => {
		const { lightbox } = open( [
			clip( 'a', {
				tracks: [
					{
						src: '/en.vtt',
						srclang: 'en',
						label: '<b>English</b>',
						default: true,
					},
					{ src: '/de.vtt', kind: 'subtitles' },
				],
			} ),
		] );
		expect( [ ...videoOf().children ].map( attributes ) ).toEqual( [
			{
				kind: 'captions',
				srclang: 'en',
				label: '<b>English</b>',
				default: '',
				src: url( '/en.vtt' ),
			},
			{ kind: 'subtitles', src: url( '/de.vtt' ) },
		] );
		lightbox.destroy();
	} );

	it( 'takes a blob: address only when it is allowed', () => {
		const src = 'blob:https://example.com/1';
		for ( const allowLocalSources of [ false, true ] ) {
			const { lightbox } = open( [ { type: 'video', src } ], {
				allowLocalSources,
			} );
			expect( videoOf()?.src ).toBe(
				allowLocalSources ? src : undefined
			);
			lightbox.destroy();
		}
	} );
} );

describe( 'the load', () => {
	it.each( [ 'loadedmetadata', 'suspend' ] )(
		'ends at `%s`',
		async ( name ) => {
			const { lightbox, log } = open();
			await send( 'suspend' );
			expect( log ).toEqual( [] );
			Object.defineProperty( videoOf(), 'networkState', { value: 1 } );
			await send( name );
			expect( log ).toEqual( [ 'load 0' ] );
			lightbox.destroy();
		}
	);

	it.each( [
		[ 4, 'network' ],
		[ 2, 'network' ],
		[ 3, 'unsupported' ],
	] )( 'fails with the code %i as `%s`', async ( code, reason ) => {
		const { lightbox, log } = open( [ clip( 'a' ) ] );
		Object.defineProperty( videoOf(), 'error', { value: { code } } );
		await send( 'error' );
		expect( log ).toEqual( [ reason ] );
		expect(
			document.querySelectorAll( '.zenlightbox-error-retry' )
		).toHaveLength( reason === 'network' ? 1 : 0 );
		lightbox.destroy();
	} );

	it( 'fails when the last file failed', async () => {
		const { lightbox, log } = open( [
			clip( 'a', {
				sources: [ { src: '/b.webm' }, { src: '/c.webm' } ],
			} ),
		] );
		const [ first, second, last ] = videoOf().children;
		await send( 'error', first );
		await send( 'error', second );
		expect( log ).toEqual( [] );
		await send( 'error', last );
		expect( log ).toEqual( [ 'network' ] );
		lightbox.destroy();
	} );

	it( 'fails at once when the browser plays none of the types', async () => {
		const { lightbox, log } = open( [
			{
				type: 'video',
				sources: [ { src: '/a.mp4', type: 'video/mp4' } ],
			},
		] );
		await later();
		expect( log ).toEqual( [ 'unsupported' ] );
		lightbox.destroy();
	} );
} );

describe( 'a video that plays', () => {
	it( 'is told and marked once', async () => {
		const { lightbox, log } = open();
		await send( 'playing' );
		await send( 'playing' );
		expect( isMarked() ).toBe( true );
		await send( 'pause' );
		expect( isMarked() ).toBe( false );
		await send( 'ended' );
		expect( log ).toEqual( [ 'video 0 true', 'video 0 false' ] );
		lightbox.destroy();
	} );

	it( 'stops when its item is left', async () => {
		const { lightbox, log } = open();
		await send( 'loadedmetadata' );
		await send( 'playing' );
		pause.mockClear();
		lightbox.goTo( 1 );
		expect( pause.mock.contexts ).toEqual( [ videoOf( 0 ) ] );
		expect( isMarked() ).toBe( false );
		// The browser sends it later.
		await send( 'pause', videoOf( 0 ) );
		expect( log ).toEqual( [
			'load 0',
			'video 0 true',
			'change 1',
			'video 0 false',
		] );
		lightbox.destroy();
	} );

	it( 'stops when the lightbox closes, and lets its file go', async () => {
		const { lightbox, log } = open( [
			clip( 'a', { sources: [ { src: '/b.webm' } ] } ),
		] );
		const video = videoOf();
		await send( 'playing' );
		pause.mockClear();
		lightbox.close();
		expect( log ).toEqual( [ 'video 0 true', 'video 0 false', 'close 0' ] );
		expect( pause.mock.contexts ).toEqual( [ video ] );
		expect( load.mock.contexts ).toEqual( [ video ] );
		expect( video.hasAttribute( 'src' ) ).toBe( false );
		expect( video.childNodes ).toHaveLength( 0 );
		expect( pause.mock.invocationCallOrder[ 0 ] ).toBeLessThan(
			load.mock.invocationCallOrder[ 0 ]!
		);
		lightbox.destroy();
	} );

	it( 'stops in a hidden tab', async () => {
		const { lightbox } = open( [ clip( 'a' ) ] );
		let state = 'visible';
		Object.defineProperty( Document.prototype, 'visibilityState', {
			configurable: true,
			get: () => state,
		} );
		const event = () => new Event( 'visibilitychange', { bubbles: true } );
		document.dispatchEvent( event() );
		expect( pause ).not.toHaveBeenCalled();
		state = 'hidden';
		document.dispatchEvent( event() );
		expect( pause.mock.contexts ).toEqual( [ videoOf() ] );
		lightbox.destroy();
		pause.mockClear();
		document.dispatchEvent( event() );
		expect( pause ).not.toHaveBeenCalled();
	} );

	it( 'is stopped when it is not the current one', async () => {
		const { lightbox, log } = open();
		await send( 'loadedmetadata' );
		pause.mockClear();
		await send( 'playing', videoOf( 1 ) );
		expect( pause.mock.contexts ).toEqual( [ videoOf( 1 ) ] );
		expect( isMarked( 1 ) ).toBe( false );
		expect( log ).toEqual( [ 'load 0' ] );
		lightbox.destroy();
	} );

	it( 'goes on in a new list that has it too', async () => {
		const { lightbox, log } = open( [ clip( 'x' ), clip( 'a' ) ] );
		lightbox.goTo( 1 );
		const video = videoOf( 1 );
		await send( 'playing', video );
		log.length = 0;
		lightbox.setItems( [ clip( 'x' ), clip( 'a' ), clip( 'b' ) ] );
		expect( videoOf( 1 ) ).toBe( video );
		await send( 'timeupdate', video );
		expect( isMarked( 1 ) ).toBe( true );
		// Another track or another poster makes another video.
		lightbox.setItems( [
			clip( 'x' ),
			clip( 'a', { tracks: [ { src: '/en.vtt' } ] } ),
		] );
		expect( videoOf( 1 ) ).not.toBe( video );
		await later();
		expect( log ).toEqual( [ 'video 1 false' ] );
		lightbox.destroy();
	} );

	it( 'may close the lightbox from its event', async () => {
		const { lightbox, log } = open();
		lightbox.on( 'video', ( { detail } ) => {
			if ( ! detail.playing ) {
				lightbox.close();
			}
		} );
		await send( 'playing' );
		lightbox.goTo( 1 );
		await later();
		expect( log ).toEqual( [
			'video 0 true',
			'change 1',
			'video 0 false',
			'close 1',
		] );
		lightbox.destroy();
	} );
} );

describe( 'what the visitor does with it', () => {
	it( 'keeps its keys', () => {
		const { lightbox } = open();
		for ( const key of [
			...[ 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown' ],
			...[ ' ', 'Home', 'End' ],
		] ) {
			const event = new KeyboardEvent( 'keydown', {
				key,
				bubbles: true,
				cancelable: true,
			} );
			videoOf().dispatchEvent( event );
			expect( event.defaultPrevented, key ).toBe( false );
			expect( lightbox.index, key ).toBe( 0 );
		}
		lightbox.destroy();
	} );

	it( 'does not close the lightbox with a click', () => {
		const { lightbox, engine } = open();
		engine.tap( videoOf() );
		expect( lightbox.isOpen ).toBe( true );
		lightbox.destroy();
	} );
} );

it( 'is off with the option `video`', async () => {
	const { lightbox, log } = open( [ clip( 'a' ) ], {
		video: false,
	} as ZenLightboxOptions );
	await later();
	expect( document.querySelector( 'video' ) ).toBeNull();
	expect( log ).toEqual( [ 'unsupported' ] );
	lightbox.destroy();
} );
