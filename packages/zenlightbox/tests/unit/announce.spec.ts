import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createAnnouncer } from '../../src/core/announce.js';
import { ANNOUNCE_DELAY } from '../../src/core/constants.js';
import {
	createLightbox,
	type ZenLightboxItem,
	type ZenLightboxOptions,
} from '../../src/index.js';
import { dialogs, useDialog } from './helpers/dialog.js';
import { createFakeEngine } from './helpers/fakeEngine.js';
import { createProbe } from './helpers/probeModule.js';

useDialog();

const errors = vi.spyOn( console, 'error' );
const warnings = vi.spyOn( console, 'warn' );
/** Every text that went into the region. */
let writes: string[] = [];
let observer: MutationObserver;

beforeEach( () => {
	vi.useFakeTimers();
	errors.mockReset();
	warnings.mockReset();
	writes = [];
} );
afterEach( () => {
	observer.disconnect();
	vi.runAllTimers();
	expect( vi.getTimerCount() ).toBe( 0 );
	vi.useRealTimers();
	expect( errors ).not.toHaveBeenCalled();
	expect( warnings ).not.toHaveBeenCalled();
	expect( dialogs() ).toEqual( [] );
} );

function collect() {
	writes.push(
		...observer.takeRecords().map( ( { target } ) => target.textContent! )
	);
}
/** Lets time pass. Gives what was written since the last call. */
function wait( time = ANNOUNCE_DELAY ) {
	vi.advanceTimersByTime( time );
	collect();
	return writes.splice( 0 );
}
function watch( region: Element ) {
	observer = new MutationObserver( () => {} );
	observer.observe( region, { childList: true, characterData: true } );
	return region;
}

const list = ( count: number ): ZenLightboxItem[] =>
	Array.from( { length: count }, ( _, at ) => ( { src: `/${ at }.jpg` } ) );

function open( items: ZenLightboxItem[], options: ZenLightboxOptions = {} ) {
	const { module, apis } = createProbe( 'probe', {
		// Shows what is no image, or every such item would fail.
		setup( { registerType } ) {
			const render = () => {
				const element = document.createElement( 'div' );
				return {
					element,
					ready: Promise.resolve(),
					destroy: () => element.remove(),
				};
			};
			for ( const type of [
				'video',
				'youtube',
				'vimeo',
				'element',
			] as const ) {
				registerType( type, { render } );
			}
		},
	} );
	const lightbox = createLightbox( {
		items,
		engine: createFakeEngine().factory,
		modules: [ module ],
		probe: true,
		...options,
	} as ZenLightboxOptions );
	expect( lightbox.open() ).toBe( true );
	const region = watch( document.querySelector( '.zenlightbox-live' )! );
	return { lightbox, region, api: apis[ 0 ]! };
}
const names = () =>
	[ ...document.querySelectorAll( '.zenlightbox-slide' ) ].map( ( slide ) =>
		slide.getAttribute( 'aria-label' )
	);

describe( 'the live region', () => {
	it( 'is the only one, last in the wrapper and empty at open', () => {
		const { lightbox, region } = open( list( 2 ) );
		expect( region.outerHTML ).toBe(
			'<div class="zenlightbox-live" aria-live="polite" aria-atomic="true"></div>'
		);
		expect( region.parentElement!.lastElementChild ).toBe( region );
		expect(
			document.querySelectorAll(
				'[aria-live], [role="alert"], [role="status"], [role="log"]'
			)
		).toHaveLength( 1 );
		expect( wait( 1000 ) ).toEqual( [] );
		lightbox.destroy();
	} );

	it( 'gets the position of each type of item', () => {
		const { lightbox } = open( [
			{ src: '/a.jpg' },
			{ type: 'video', src: '/a.mp4' },
			{ type: 'youtube', videoId: 'aqz-KE-bpKQ' },
			{ type: 'vimeo', videoId: '76979871' },
			{ type: 'element', element: document.createElement( 'p' ) },
			{ src: '/b.jpg' },
		] );
		const texts = [ 1, 2, 3, 4, 5 ].flatMap( ( index ) => {
			lightbox.goTo( index );
			return wait();
		} );
		expect( texts ).toEqual( [
			'Video 2 of 6',
			'Video 3 of 6',
			'Video 4 of 6',
			'Item 5 of 6',
			'Image 6 of 6',
		] );
		expect( names() ).toEqual( [ 'Image 1 of 6', ...texts ] );
		lightbox.destroy();
	} );

	it( 'gets the caption, or else the text alternative', () => {
		const { lightbox } = open( [
			{ src: '/a.jpg' },
			{ src: '/b.jpg', alt: 'Alt', caption: 'Caption' },
			{ src: '/c.jpg', alt: 'Alt', caption: ' \u200b' },
			{ src: '/d.jpg', alt: '', caption: '' },
			{
				src: '/e.jpg',
				alt: 'Alt',
				caption: document.createElement( 'p' ),
			},
		] );
		const texts = [ 1, 2, 3, 4 ].flatMap( ( index ) => {
			lightbox.goTo( index );
			return wait();
		} );
		expect( texts ).toEqual( [
			'Image 2 of 5: Caption',
			'Image 3 of 5: Alt',
			'Image 4 of 5',
			'Image 5 of 5: Alt',
		] );
		lightbox.destroy();
	} );

	it( 'gets markup as text', () => {
		const caption = '<img src=x onerror=alert(1)>{total}';
		const { lightbox, region } = open( [
			{ src: '/a.jpg' },
			{ src: '/b.jpg', caption },
		] );
		lightbox.goTo( 1 );
		expect( wait() ).toEqual( [ `Image 2 of 2: ${ caption }` ] );
		expect( region.childElementCount ).toBe( 0 );
		lightbox.destroy();
	} );

	it( 'speaks the language of the dialog', () => {
		const { lightbox } = open( list( 12 ), {
			lang: 'bn',
			labels: {
				imagePosition: '{total}-এর মধ্যে {current}',
				positionWithText: ( { position, text } ) =>
					`${ text } (${ position })`,
			},
		} );
		lightbox.setItems( [ ...list( 11 ), { src: '/z.jpg', alt: 'Z' } ] );
		lightbox.goTo( 11 );
		expect( wait() ).toEqual( [ 'Z (১২-এর মধ্যে ১২)' ] );
		expect( names()[ 9 ] ).toBe( '১২-এর মধ্যে ১০' );
		lightbox.destroy();
	} );

	it( 'gets one text for a burst, the last one', () => {
		const { lightbox, api } = open( list( 9 ) );
		for ( const index of [ 1, 2, 3 ] ) {
			lightbox.goTo( index );
			expect( wait( ANNOUNCE_DELAY - 1 ) ).toEqual( [] );
		}
		expect( wait( 1 ) ).toEqual( [ 'Image 4 of 9' ] );
		lightbox.goTo( 4 );
		api.announce( 'Zoom 200%' );
		api.announce( ' ' );
		api.announce( null as never );
		expect( wait( 1000 ) ).toEqual( [ 'Zoom 200%' ] );
		lightbox.destroy();
	} );

	it( 'says where the lightbox is when a listener moves on', () => {
		const { lightbox } = open( list( 4 ), {
			on: {
				change: ( { detail, lightbox: { goTo } } ) =>
					void ( detail.index === 1 && goTo( 3 ) ),
			},
		} );
		lightbox.goTo( 1 );
		expect( wait() ).toEqual( [ 'Image 4 of 4' ] );
		lightbox.destroy();
	} );

	it( 'follows a new list', () => {
		const { lightbox } = open( list( 4 ) );
		lightbox.goTo( 3 );
		wait();
		lightbox.setItems( list( 2 ) );
		expect( names() ).toEqual( [ 'Image 1 of 2', 'Image 2 of 2' ] );
		expect( wait() ).toEqual( [ 'Image 2 of 2' ] );
		// The visitor did not move.
		lightbox.setItems( list( 5 ) );
		expect( names() ).toHaveLength( 5 );
		expect( wait() ).toEqual( [] );
		lightbox.destroy();
	} );

	it( 'is quiet while a slideshow moves, not when the visitor does', () => {
		const { lightbox, api } = open( list( 9 ) );
		api.navigate( 1, 'slideshow' );
		api.navigate( 2, 'slideshow' );
		expect( wait( 1000 ) ).toEqual( [] );
		api.navigate( 3, 'key' );
		expect( wait() ).toEqual( [ 'Image 4 of 9' ] );
		api.navigate( 4, 'slideshow' );
		expect( wait( 1000 ) ).toEqual( [] );
		lightbox.destroy();
	} );

	it( 'gets nothing after the close', () => {
		const { lightbox, api } = open( list( 3 ) );
		lightbox.goTo( 1 );
		lightbox.close();
		api.announce( 'Late' );
		expect( wait( 1000 ) ).toEqual( [] );
		lightbox.on( 'change', () => void lightbox.close() );
		lightbox.open( 0 );
		watch( document.querySelector( '.zenlightbox-live' )! );
		lightbox.goTo( 2 );
		expect( lightbox.isOpen ).toBe( false );
		expect( wait( 1000 ) ).toEqual( [] );
	} );

	it( 'says that an item failed before the visitor came to it', async () => {
		const { lightbox } = open( [ ...list( 1 ), { src: '' } ] );
		document
			.querySelector( '.is-current img' )!
			.dispatchEvent( new Event( 'error' ) );
		await vi.advanceTimersByTimeAsync( 0 );
		expect( wait() ).toEqual( [
			'Image 1 of 2: This item could not be loaded.',
		] );
		// The neighbour has failed since then, and nobody was told.
		expect( document.querySelectorAll( '.is-error' ) ).toHaveLength( 2 );
		lightbox.goTo( 1 );
		expect( wait() ).toEqual( [
			'Image 2 of 2: This item could not be loaded.',
		] );
		lightbox.destroy();
	} );

	it( 'says it for the first item, although it says nothing at open', async () => {
		const { lightbox } = open( [ { src: '' }, ...list( 1 ) ] );
		await vi.advanceTimersByTimeAsync( 0 );
		expect( wait() ).toEqual( [
			'Image 1 of 2: This item could not be loaded.',
		] );
		lightbox.destroy();
	} );

	it( 'says the later news when a listener for `error` moves on', async () => {
		const { lightbox } = open( [ { src: '' }, ...list( 1 ) ] );
		lightbox.on( 'error', () => void lightbox.goTo( 1 ) );
		await vi.advanceTimersByTimeAsync( 0 );
		expect( wait() ).toEqual( [ 'Image 2 of 2' ] );
		lightbox.destroy();
	} );
} );

describe( 'an error', () => {
	it( 'is told for the current item only', () => {
		const region = watch( document.createElement( 'div' ) );
		const controller = new AbortController();
		const { tellError } = createAnnouncer( {
			region: region as HTMLElement,
			signal: controller.signal,
			label: ( key, values ) =>
				`${ key } ${ Object.values( values ?? {} ).join( ' ' ) }`,
			getCurrent: () => ( {
				index: 0,
				items: [ { type: 'image', src: '/a.jpg', alt: 'A' } ],
				hasFailed: false,
			} ),
		} );
		tellError( 1 );
		expect( wait() ).toEqual( [] );
		tellError( 0 );
		expect( wait() ).toEqual( [
			'positionWithText imagePosition 1 1 error ',
		] );
		tellError( 0 );
		controller.abort();
		tellError( 0 );
		expect( wait() ).toEqual( [] );
	} );
} );
