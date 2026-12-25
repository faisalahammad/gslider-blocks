/**
 * What a visitor sees while an item loads and when it cannot be shown. jsdom
 * loads no file, so each test sends the events itself.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createLightbox } from '../../src/index.js';
import type { ZenLightboxItem, ZenLightboxOptions } from '../../src/index.js';
import { dialogs, useDialog } from './helpers/dialog.js';
import { createFakeEngine } from './helpers/fakeEngine.js';

useDialog();

const logged = vi.spyOn( console, 'error' );
beforeEach( () => {
	logged.mockReset();
	vi.useFakeTimers();
} );
afterEach( async () => {
	// jsdom has short timers of its own after focus(), and the stand-in of the
	// dialog sends its `close` in a later task. Ours take 300 ms or more.
	await wait( 20 );
	expect( vi.getTimerCount() ).toBe( 0 );
	vi.useRealTimers();
	expect( logged ).not.toHaveBeenCalled();
	expect( dialogs() ).toEqual( [] );
	document.body.replaceChildren();
} );

const list = ( names: string ) =>
	[ ...names ].map( ( name ) => ( { src: `${ name }.jpg` } ) );
const slide = ( at = 0 ) =>
	document.querySelectorAll< HTMLElement >( '.zenlightbox-slide' )[ at ]!;
const part = ( name: string, at = 0 ) =>
	slide( at ).querySelector< HTMLElement >( `.zenlightbox-${ name }` );
const states = ( at = 0 ) =>
	[ 'is-loading', 'is-loaded', 'is-error' ].filter( ( name ) =>
		slide( at ).classList.contains( name )
	);
const wait = ( time = 0 ) => vi.advanceTimersByTimeAsync( time );

/** Ends the load of an image. */
async function send( type: 'load' | 'error', at = 0 ) {
	part( 'image', at )!.dispatchEvent( new Event( type ) );
	await wait();
}

/** A lightbox of three images, and its events in one line each. */
function create( options: ZenLightboxOptions = {} ) {
	const lightbox = createLightbox( {
		items: list( 'abc' ),
		preload: 0,
		engine: createFakeEngine().factory,
		...options,
	} );
	const log: string[] = [];
	for ( const name of [ 'open', 'change', 'load' ] as const ) {
		lightbox.on( name, ( { detail } ) => {
			log.push( `${ name } ${ detail.index }` );
		} );
	}
	lightbox.on( 'error', ( { detail: { index, item, reason } } ) => {
		expect( item ).toBe( lightbox.items[ index ] );
		log.push( `error ${ index } ${ reason }` );
	} );
	return { lightbox, log };
}

/** Nothing here speaks by itself: that is for the one live region. */
const expectQuiet = () =>
	expect(
		slide().querySelector( '[role="status"], [role="alert"], [aria-live]' )
	).toBe( null );

describe( 'the loading indicator', () => {
	it( 'shows after a short wait', async () => {
		const { lightbox } = create( { labels: { loading: 'Lädt' } } );
		lightbox.open();
		await wait( 299 );
		expect( part( 'loader' ) ).toBe( null );
		await wait( 1 );
		const loader = part( 'loader' )!;
		expect( loader.parentElement ).toBe( slide() );
		expect( loader.getAttribute( 'role' ) ).toBe( 'img' );
		expect( loader.getAttribute( 'aria-label' ) ).toBe( 'Lädt' );
		expect( states() ).toEqual( [ 'is-loading' ] );
		expectQuiet();
		lightbox.destroy();
	} );

	it( 'does not show for an image that comes soon', async () => {
		const { lightbox, log } = create();
		lightbox.open();
		await wait( 100 );
		await send( 'load' );
		expect( log ).toEqual( [ 'open 0', 'load 0' ] );
		await wait( 30000 );
		expect( part( 'loader' ) ).toBe( null );
		expect( states() ).toEqual( [ 'is-loaded' ] );
		lightbox.destroy();
	} );

	it.each( [ 'load', 'error' ] as const )( 'goes at `%s`', async ( type ) => {
		const { lightbox } = create();
		lightbox.open();
		await wait( 300 );
		expect( part( 'loader' ) ).not.toBe( null );
		await send( type );
		expect( part( 'loader' ) ).toBe( null );
		lightbox.destroy();
	} );

	it( 'moves with its image into a new list', async () => {
		const { lightbox } = create();
		lightbox.open( 1 );
		await wait( 200 );
		lightbox.setItems( list( 'b' ) );
		expect( part( 'loader' ) ).toBe( null );
		await wait( 100 );
		const loader = part( 'loader' );
		expect( loader ).not.toBe( null );
		lightbox.setItems( list( 'bx' ) );
		expect( part( 'loader' ) ).toBe( loader );
		await send( 'load' );
		expect( part( 'loader' ) ).toBe( null );
		lightbox.destroy();
	} );
} );

describe( 'the error state', () => {
	it( 'has a message and a button', async () => {
		const { lightbox, log } = create();
		lightbox.open();
		await send( 'error' );
		expect( log ).toEqual( [ 'open 0', 'error 0 network' ] );
		expect( states() ).toEqual( [ 'is-error' ] );
		expect( slide().children ).toHaveLength( 1 );
		const block = part( 'error' )!;
		expect(
			[ ...block.children ].map( ( { tagName } ) => tagName )
		).toEqual( [ 'svg', 'P', 'BUTTON' ] );
		expect( block.firstElementChild!.getAttribute( 'aria-hidden' ) ).toBe(
			'true'
		);
		expect( part( 'error-text' )!.textContent ).toBe(
			'This item could not be loaded.'
		);
		const button = part( 'error-retry' ) as HTMLButtonElement;
		expect( button.type ).toBe( 'button' );
		expect( button.textContent ).toBe( 'Try again' );
		expectQuiet();
		await wait( 30000 );
		expect( log ).toHaveLength( 2 );
		lightbox.destroy();
	} );

	it( 'shows markup in a label as text', async () => {
		const text = '<b>x</b>';
		const { lightbox } = create( { labels: { error: text, retry: text } } );
		lightbox.open();
		await send( 'error' );
		for ( const name of [ 'error-text', 'error-retry' ] ) {
			const { childNodes } = part( name )!;
			expect( childNodes ).toHaveLength( 1 );
			expect( childNodes[ 0 ]!.nodeType ).toBe( Node.TEXT_NODE );
			expect( childNodes[ 0 ]!.nodeValue ).toBe( text );
		}
		lightbox.destroy();
	} );

	it.each( [
		[ { src: 'javascript:alert(1)' }, 'invalid' ],
		[ { type: 'video', src: '' }, 'invalid' ],
		[ { type: 'youtube', src: 'https://example.com/' }, 'invalid' ],
		[ { type: 'other', src: 'a.jpg' }, 'invalid' ],
		[ { type: 'element' }, 'invalid' ],
		[ { type: 'vimeo', videoId: '1' }, 'unsupported' ],
		[ { src: 'a.mp4' }, 'unsupported' ],
	] )( 'has no button for %j, which is %s', async ( item, reason ) => {
		const { lightbox, log } = create( {
			items: [ item as ZenLightboxItem ],
		} );
		lightbox.open();
		// Before the next paint, and told after `open`.
		expect( states() ).toEqual( [ 'is-error' ] );
		await wait();
		expect( log ).toEqual( [ 'open 0', `error 0 ${ reason }` ] );
		expect( part( 'error-text' ) ).not.toBe( null );
		expect( part( 'error-retry' ) ).toBe( null );
		lightbox.destroy();
	} );

	it( 'is told after the `change` that leads to it', async () => {
		const { lightbox, log } = create( {
			items: [ ...list( 'a' ), { type: 'vimeo', videoId: '1' } ],
		} );
		lightbox.open();
		lightbox.goTo( 1 );
		await wait();
		expect( log ).toEqual( [
			'open 0',
			'change 1',
			'error 1 unsupported',
		] );
		lightbox.destroy();
	} );

	it( 'waits at a neighbour that failed ahead', async () => {
		const { lightbox, log } = create( { preload: 1 } );
		lightbox.open();
		await send( 'load' );
		await send( 'error', 1 );
		expect( log ).toEqual( [ 'open 0', 'load 0', 'error 1 network' ] );
		lightbox.goTo( 1 );
		expect( states( 1 ) ).toEqual( [ 'is-error' ] );
		await wait();
		expect( log.slice( 3 ) ).toEqual( [ 'change 1' ] );
		lightbox.destroy();
	} );

	it( 'stays when a listener gives the same list each time', async () => {
		for ( const items of [
			list( 'a' ),
			[ { type: 'vimeo' as const, videoId: '1' } ],
		] ) {
			const { lightbox, log } = create( { items } );
			lightbox.on( 'error', () => lightbox.setItems( items ) );
			lightbox.open();
			if ( part( 'image' ) ) {
				await send( 'error' );
			}
			await wait( 30000 );
			expect( log ).toHaveLength( 2 );
			expect( states() ).toEqual( [ 'is-error' ] );
			expect( slide().children ).toHaveLength( 1 );
			lightbox.destroy();
		}
	} );

	it( 'leaves no trace in a slide that is left', async () => {
		const { lightbox } = create();
		lightbox.open();
		await send( 'error' );
		lightbox.goTo( 2 );
		expect( states() ).toEqual( [] );
		expect( slide().children ).toHaveLength( 0 );
		lightbox.destroy();
	} );

	it.each( [ 'close', 'destroy', 'goTo', 'setItems' ] as const )(
		'%s() may be called from `error`',
		async ( method ) => {
			const { lightbox } = create();
			lightbox.on( 'error', () => {
				if ( method === 'setItems' ) {
					lightbox.setItems( list( 'z' ) );
				} else {
					lightbox[ method ]( 2 );
				}
			} );
			lightbox.open();
			await send( 'error' );
			expect( lightbox.isOpen ).toBe(
				method === 'goTo' || method === 'setItems'
			);
			lightbox.destroy();
		}
	);
} );

describe( 'the time limit', () => {
	it.each( [
		[ undefined, 20000 ],
		[ 1000, 1000 ],
	] )( 'with loadTimeout: %s', async ( loadTimeout, limit ) => {
		const { lightbox, log } = create( loadTimeout ? { loadTimeout } : {} );
		lightbox.open();
		const image = part( 'image' )!;
		await wait( limit - 1 );
		expect( states() ).toEqual( [ 'is-loading' ] );
		await wait( 1 );
		expect( log ).toEqual( [ 'open 0', 'error 0 timeout' ] );
		expect( states() ).toEqual( [ 'is-error' ] );
		expect( part( 'loader' ) ).toBe( null );
		expect( part( 'error-retry' ) ).not.toBe( null );
		expect( image.isConnected ).toBe( false );
		image.dispatchEvent( new Event( 'load' ) );
		await wait();
		expect( log ).toHaveLength( 2 );
		expect( states() ).toEqual( [ 'is-error' ] );
		lightbox.destroy();
	} );

	it( 'ends with the lightbox', async () => {
		for ( const method of [ 'close', 'destroy' ] as const ) {
			const { lightbox, log } = create();
			lightbox.open();
			await wait( 400 );
			lightbox[ method ]();
			await wait( 20 );
			expect( vi.getTimerCount() ).toBe( 0 );
			expect( log ).toEqual( [ 'open 0' ] );
		}
	} );
} );

describe( 'another try', () => {
	/** Fails the first image. The dialog of jsdom takes no focus by itself. */
	async function fail( options: ZenLightboxOptions = {} ) {
		const created = create( options );
		created.lightbox.open();
		const [ dialog ] = dialogs();
		dialog!.tabIndex = -1;
		const image = part( 'image' ) as HTMLImageElement;
		await send( 'error' );
		created.log.length = 0;
		const press = () => {
			const button = part( 'error-retry' )!;
			button.focus();
			button.click();
		};
		return { ...created, dialog, image, press };
	}

	it( 'asks for the same address with a new element', async () => {
		const { lightbox, log, dialog, image, press } = await fail();
		const { src } = image;
		press();
		expect( document.activeElement ).toBe( dialog );
		expect( part( 'error' ) ).toBe( null );
		expect( states() ).toEqual( [ 'is-loading' ] );
		const next = part( 'image' ) as HTMLImageElement;
		expect( next ).not.toBe( image );
		expect( next.src ).toBe( 'http://localhost:3000/a.jpg' );
		expect( src ).toBe( '' );
		await wait( 300 );
		expect( part( 'loader' ) ).not.toBe( null );
		await send( 'load' );
		expect( log ).toEqual( [ 'load 0' ] );
		expect( states() ).toEqual( [ 'is-loaded' ] );
		expect( slide().children ).toHaveLength( 1 );
		lightbox.destroy();
	} );

	it( 'may fail again', async () => {
		const { lightbox, log, press } = await fail();
		press();
		await send( 'error' );
		expect( log ).toEqual( [ 'error 0 network' ] );
		press();
		await wait( 20000 );
		expect( log ).toEqual( [ 'error 0 network', 'error 0 timeout' ] );
		expect( slide().children ).toHaveLength( 1 );
		lightbox.destroy();
	} );

	it( 'does not follow when a listener for `blur` went on', async () => {
		const { lightbox, press } = await fail();
		part( 'error-retry' )!.addEventListener( 'blur', () =>
			lightbox.destroy()
		);
		press();
		expect( dialogs() ).toEqual( [] );
	} );
} );
