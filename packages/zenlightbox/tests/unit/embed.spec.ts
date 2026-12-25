/**
 * YouTube and Vimeo items in a real lightbox. jsdom loads no frame, so each test
 * looks at the element. tests/browser/embed.spec.ts counts the requests.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EMBED_ORIGINS } from '../../src/embed/parse.js';
import { createLightbox } from '../../src/index.js';
import type { ZenLightboxOptions } from '../../src/index.js';
import { embed } from '../../src/modules/embed.js';
import { dialogs, useDialog } from './helpers/dialog.js';
import { createFakeEngine } from './helpers/fakeEngine.js';
import { watchLeaks } from './helpers/leaks.js';

useDialog();

const logged = [ vi.spyOn( console, 'error' ), vi.spyOn( console, 'warn' ) ];
let leaks: ReturnType< typeof watchLeaks >;

beforeEach( () => {
	logged.forEach( ( spy ) => spy.mockReset() );
	leaks = watchLeaks();
} );
afterEach( async () => {
	// jsdom has a timer of its own after each move of focus.
	await new Promise( ( done ) => setTimeout( done, 25 ) );
	leaks.check();
	leaks.restore();
	logged.forEach( ( spy ) => expect( spy ).not.toHaveBeenCalled() );
	expect( dialogs() ).toEqual( [] );
	document.body.replaceChildren();
} );

const later = () => new Promise( ( done ) => setTimeout( done, 5 ) );
const ID = 'aB3_-xYz901';
const youtube = { type: 'youtube', videoId: ID } as const;
const vimeo = { type: 'vimeo', videoId: '76979871' } as const;
const image = { src: '/a.png' };

const slide = ( at: number ) =>
	document.querySelectorAll( '.zenlightbox-slide' )[ at ]!;
const part = < T extends HTMLElement >( name: string, at = 0 ) =>
	slide( at ).querySelector< T >( `.zenlightbox-embed-${ name }` );
const button = ( at = 0 ) => part< HTMLButtonElement >( 'play', at )!;
const frame = ( at = 0 ) => part< HTMLIFrameElement >( 'frame', at );
const frames = () => document.querySelectorAll( 'iframe' ).length;
const isMarked = ( at = 0 ) =>
	slide( at ).classList.contains( 'is-video-playing' );
/** The names of the parts in the box, in their order. */
const parts = ( at = 0 ) =>
	[ ...slide( at ).querySelector( '.zenlightbox-embed' )!.children ].map(
		( { classList } ) => classList[ 0 ]!.replace( 'zenlightbox-embed-', '' )
	);

/** An open lightbox and its events in one line each. */
function open(
	items: ZenLightboxOptions[ 'items' ] = [ youtube, vimeo ],
	options: ZenLightboxOptions = {}
) {
	const lightbox = createLightbox( {
		items,
		engine: createFakeEngine().factory,
		modules: [ embed ],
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
		log.push( `${ item.type } ${ index } ${ playing }` );
	} );
	lightbox.open();
	return { lightbox, log };
}

describe( 'before the press', () => {
	it( 'has a button and a line that names the host', async () => {
		const { lightbox, log } = open();
		expect( parts() ).toEqual( [ 'play', 'notice' ] );
		expect( button().type ).toBe( 'button' );
		expect( button().getAttribute( 'aria-label' ) ).toBe( 'Play video' );
		expect( part( 'notice' )!.textContent ).toBe(
			'Playing this video loads content from YouTube.'
		);
		await later();
		expect( part( 'notice', 1 )!.textContent ).toContain( 'from Vimeo.' );
		expect( log ).toEqual( [ 'load 0', 'load 1' ] );
		lightbox.destroy();
	} );

	it( 'has no frame, whatever else happens', async () => {
		const { lightbox, log } = open( [
			{ ...youtube, poster: '/p.jpg' },
			vimeo,
		] );
		const box = slide( 0 ).querySelector( '.zenlightbox-embed' )!;
		for ( const target of [ box, part( 'poster' )!, part( 'notice' )! ] ) {
			target.dispatchEvent(
				new MouseEvent( 'click', { bubbles: true } )
			);
		}
		for ( const target of [ box, button() ] ) {
			for ( const key of [ 'Enter', ' ', 'k' ] ) {
				for ( const type of [ 'keydown', 'keyup' ] ) {
					target.dispatchEvent(
						new KeyboardEvent( type, { key, bubbles: true } )
					);
				}
			}
			for ( const type of [ 'pointerdown', 'mousedown', 'pointerup' ] ) {
				target.dispatchEvent( new Event( type, { bubbles: true } ) );
			}
		}
		lightbox.goTo( 1 );
		lightbox.goTo( 0 );
		await later();
		expect( frames() ).toBe( 0 );
		expect( document.querySelectorAll( 'link, script' ) ).toHaveLength( 0 );
		expect( log.join() ).not.toContain( 'true' );
		lightbox.destroy();
	} );

	it( 'does not count a click that somebody prevented', () => {
		const { lightbox } = open();
		const event = new MouseEvent( 'click', {
			bubbles: true,
			cancelable: true,
		} );
		event.preventDefault();
		expect( event.defaultPrevented ).toBe( true );
		button().dispatchEvent( event );
		expect( frames() ).toBe( 0 );
		button().click();
		expect( frames() ).toBe( 1 );
		lightbox.destroy();
	} );

	it.each( [
		[ 'the second half of a double click', { detail: 2 } ],
		[
			'a click for the context menu of a Mac',
			{ detail: 1, ctrlKey: true },
		],
	] )( 'does not count %s', ( _, options ) => {
		const { lightbox } = open();
		button().dispatchEvent( new MouseEvent( 'click', options ) );
		expect( frames() ).toBe( 0 );
		button().dispatchEvent( new MouseEvent( 'click', { detail: 1 } ) );
		expect( frames() ).toBe( 1 );
		lightbox.destroy();
	} );

	it( 'does not answer to the button of another slide', async () => {
		const { lightbox } = open();
		await later();
		button( 1 ).click();
		expect( frames() ).toBe( 0 );
		lightbox.destroy();
	} );

	it( 'has labels that stay text', () => {
		const { lightbox } = open( [ { ...youtube, alt: '<b>"A boat"' } ], {
			labels: {
				playVideoNamed: 'Los: {text}',
				embedNotice: '<i>{provider}</i>',
				embedPlayer: '<u>{provider}',
			},
		} );
		expect( button().getAttribute( 'aria-label' ) ).toBe(
			'Los: <b>"A boat"'
		);
		expect( part( 'notice' )!.innerHTML ).toBe(
			'&lt;i&gt;YouTube&lt;/i&gt;'
		);
		button().click();
		expect( frame()!.title ).toBe( '<u>YouTube' );
		lightbox.destroy();
	} );
} );

describe( 'the poster', () => {
	it( 'is the one of the item, and nobody waits for it', async () => {
		const { lightbox, log } = open(
			[ { ...youtube, poster: '/p.jpg', width: 400, height: 300 } ],
			{ referrerPolicy: 'no-referrer' }
		);
		const poster = part< HTMLImageElement >( 'poster' )!;
		expect( poster.getAttributeNames().sort() ).toEqual( [
			'alt',
			'class',
			'decoding',
			'referrerpolicy',
			'src',
		] );
		expect( poster.alt ).toBe( '' );
		expect( poster.src ).toBe( new URL( '/p.jpg', location.href ).href );
		expect( poster.getAttribute( 'referrerpolicy' ) ).toBe( 'no-referrer' );
		expect( parts() ).toEqual( [ 'poster', 'play', 'notice' ] );
		expect(
			slide( 0 ).querySelector< HTMLElement >( '.zenlightbox-media' )!
				.style.cssText
		).toBe(
			'--zenlightbox-media-ratio: 400 / 300; --zenlightbox-media-width: 400px;'
		);
		await later();
		expect( log ).toEqual( [ 'load 0' ] );
		lightbox.destroy();
	} );

	it( 'leaves the dark box when it fails, also after a video', () => {
		const { lightbox } = open( [
			{ ...youtube, poster: '/p.jpg' },
			vimeo,
		] );
		part( 'poster' )!.dispatchEvent( new Event( 'error' ) );
		expect( parts() ).toEqual( [ 'play', 'notice' ] );
		button().click();
		lightbox.goTo( 1 );
		lightbox.goTo( 0 );
		expect( parts() ).toEqual( [ 'play', 'notice' ] );
		lightbox.destroy();
	} );

	it( 'is left out when its address is no good', () => {
		const { lightbox } = open( [
			{ ...youtube, poster: 'javascript:alert(1)' },
		] );
		expect( parts() ).toEqual( [ 'play', 'notice' ] );
		lightbox.destroy();
	} );
} );

describe( 'the press', () => {
	it.each( [
		[
			'YouTube',
			{
				src: `https://youtu.be/${ ID }?list=PL1&t=9&si=x&autoplay=0`,
				start: 30,
			},
			`${ EMBED_ORIGINS.youtube }/embed/${ ID }?autoplay=1&playsinline=1&rel=0&start=30`,
		],
		[
			'Vimeo',
			{ src: 'https://vimeo.com/76979871/8272103f6e?share=copy#t=5s' },
			`${ EMBED_ORIGINS.vimeo }/video/76979871?autoplay=1&dnt=1&h=8272103f6e`,
		],
	] )( 'makes the frame of %s', async ( provider, item, address ) => {
		const { lightbox, log } = open( [ { ...item, poster: '/p.jpg' } ] );
		await later();
		button().click();
		expect( parts() ).toEqual( [ 'frame' ] );
		const attributes = Object.fromEntries(
			[ ...frame()!.attributes ].map( ( { name, value } ) => [
				name,
				value,
			] )
		);
		expect( attributes ).toEqual( {
			allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen',
			allowfullscreen: '',
			class: 'zenlightbox-embed-frame zenlightbox-no-drag',
			referrerpolicy: 'strict-origin-when-cross-origin',
			src: address,
			title: `${ provider } video player`,
		} );
		expect( document.activeElement ).toBe( frame() );
		expect( isMarked() ).toBe( true );
		await later();
		expect( log ).toEqual( [
			'load 0',
			`${ provider.toLowerCase() } 0 true`,
		] );
		lightbox.destroy();
	} );

	it( 'has a frame that is complete when it comes into the page', () => {
		const { lightbox } = open();
		const seen: string[][] = [];
		const { append } = Element.prototype;
		const spy = vi
			.spyOn( Element.prototype, 'append' )
			.mockImplementation( function ( this: Element, ...nodes ) {
				for ( const node of nodes ) {
					if ( node instanceof HTMLIFrameElement ) {
						seen.push( node.getAttributeNames() );
					}
				}
				append.apply( this, nodes );
			} );
		button().click();
		spy.mockRestore();
		expect( seen ).toHaveLength( 1 );
		expect( seen[ 0 ]!.sort() ).toEqual(
			frame()!.getAttributeNames().sort()
		);
		lightbox.destroy();
	} );

	it( 'never lets a changed parser choose the origin', async () => {
		const spy = vi
			.spyOn( URL.prototype, 'href', 'get' )
			.mockReturnValue( 'https://video.example/embed/1' );
		const { lightbox, log } = open( [ youtube ] );
		await later();
		spy.mockRestore();
		expect(
			document.querySelector( '.zenlightbox-embed-play' )
		).toBeNull();
		expect( log ).toEqual( [ 'invalid' ] );
		lightbox.destroy();
	} );
} );

describe( 'the frame goes', () => {
	it( 'when its item is left, and stays away', async () => {
		const { lightbox, log } = open( [
			{ ...youtube, poster: '/p.jpg' },
			vimeo,
		] );
		await later();
		log.length = 0;
		// The dialog of jsdom takes no focus by itself.
		dialogs()[ 0 ]!.tabIndex = -1;
		const before = [ part( 'poster' ), button(), part( 'notice' ) ];
		button().click();
		await later();
		lightbox.goTo( 1 );
		expect( frames() ).toBe( 0 );
		expect( isMarked() ).toBe( false );
		expect( [ part( 'poster' ), button(), part( 'notice' ) ] ).toEqual(
			before
		);
		expect( parts() ).toEqual( [ 'poster', 'play', 'notice' ] );
		expect( document.activeElement ).toBe( dialogs()[ 0 ] );
		await later();
		lightbox.goTo( 0 );
		await later();
		expect( frames() ).toBe( 0 );
		expect( log ).toEqual( [
			'youtube 0 true',
			'change 1',
			'youtube 0 false',
			'change 0',
		] );
		button().click();
		expect( frames() ).toBe( 1 );
		lightbox.destroy();
	} );

	it( 'at close, before the event `close`', async () => {
		const { lightbox, log } = open( [ youtube ] );
		button().click();
		const element = frame()!;
		await later();
		log.length = 0;
		lightbox.close();
		await later();
		expect( element.isConnected ).toBe( false );
		expect( log ).toEqual( [ 'youtube 0 false', 'close 0' ] );
		lightbox.open();
		expect( frames() ).toBe( 0 );
		expect( parts() ).toEqual( [ 'play', 'notice' ] );
		lightbox.destroy();
	} );

	it( 'with a new list, also when the video is in it', async () => {
		const { lightbox, log } = open( [ youtube, image ] );
		button().click();
		await later();
		log.length = 0;
		const src = vi.spyOn( HTMLIFrameElement.prototype, 'src', 'set' );
		let connected = 0;
		const observer = new MutationObserver( ( records ) => {
			for ( const { addedNodes } of records ) {
				for ( const node of addedNodes ) {
					connected += Number(
						node instanceof Element &&
							( node.matches( 'iframe' ) ||
								!! node.querySelector( 'iframe' ) )
					);
				}
			}
		} );
		observer.observe( document.body, { childList: true, subtree: true } );
		lightbox.setItems( [ youtube, vimeo ] );
		await later();
		observer.disconnect();
		expect( connected ).toBe( 0 );
		expect( src ).not.toHaveBeenCalled();
		src.mockRestore();
		expect( frames() ).toBe( 0 );
		expect( isMarked() ).toBe( false );
		expect( parts() ).toEqual( [ 'play', 'notice' ] );
		expect( log[ 0 ] ).toBe( 'youtube 0 false' );
		// And it can be played again.
		button().click();
		expect( frames() ).toBe( 1 );
		lightbox.destroy();
	} );

	it( 'before the engine touches the slides for a new list', () => {
		const { factory } = createFakeEngine();
		const seen: number[] = [];
		const old: Element[] = [];
		const { lightbox } = open( [ youtube, image ], {
			engine: () => {
				const engine = factory();
				const { update } = engine;
				return Object.assign( engine, {
					update( ...args: Parameters< typeof update > ) {
						// A frame in a slide that is put back would load again.
						seen.push(
							old[ 0 ]!.querySelectorAll( 'iframe' ).length
						);
						update( ...args );
					},
				} );
			},
		} );
		button().click();
		old.push( slide( 0 ) );
		expect( old[ 0 ]!.querySelectorAll( 'iframe' ) ).toHaveLength( 1 );
		lightbox.setItems( [ youtube, vimeo ] );
		expect( seen ).toEqual( [ 0 ] );
		lightbox.destroy();
	} );

	it( 'leaves focus alone that is somewhere else', () => {
		const { lightbox } = open();
		dialogs()[ 0 ]!.tabIndex = -1;
		button().click();
		const close =
			document.querySelector< HTMLElement >( '.zenlightbox-close' )!;
		close.focus();
		lightbox.goTo( 1 );
		expect( frames() ).toBe( 0 );
		expect( document.activeElement ).toBe( close );
		lightbox.destroy();
	} );

	it( 'when a listener for `video` closes the lightbox', async () => {
		const { lightbox, log } = open( [ youtube ] );
		lightbox.on( 'video', ( { detail } ) => {
			if ( detail.playing ) {
				lightbox.close();
			}
		} );
		button().click();
		await later();
		await later();
		expect( frames() ).toBe( 0 );
		expect( log.slice( -3 ) ).toEqual( [
			'youtube 0 true',
			'youtube 0 false',
			'close 0',
		] );
		lightbox.destroy();
	} );
} );

it( 'shows the error state for an ID that is none', async () => {
	const { lightbox, log } = open( [ { ...youtube, videoId: 'short' } ] );
	await later();
	expect( slide( 0 ).querySelector( 'button' ) ).toBeNull();
	expect( slide( 0 ).querySelector( '.zenlightbox-error' ) ).not.toBeNull();
	expect( log ).toEqual( [ 'invalid' ] );
	lightbox.destroy();
} );

it( 'takes another start for another video', () => {
	const { lightbox } = open( [ youtube ] );
	lightbox.setItems( [ { ...youtube, start: 12 } ] );
	button().click();
	expect( new URL( frame()!.src ).searchParams.get( 'start' ) ).toBe( '12' );
	lightbox.destroy();
} );

it( 'is off with the option `embed`', async () => {
	const { lightbox, log } = open( [ youtube ], {
		embed: false,
	} as ZenLightboxOptions );
	await later();
	expect( document.querySelector( '.zenlightbox-embed' ) ).toBeNull();
	expect( log ).toEqual( [ 'unsupported' ] );
	lightbox.destroy();
} );
