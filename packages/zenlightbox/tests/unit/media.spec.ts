/**
 * Image items. jsdom loads no file and has no decode(), so each test sends the
 * events itself. What needs a layout is in tests/browser/image.spec.ts.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderImage } from '../../src/core/media.js';
import { createLightbox } from '../../src/index.js';
import type { ImageItem, ZenLightboxOptions } from '../../src/index.js';
import { dialogs, useDialog } from './helpers/dialog.js';
import { createFakeEngine } from './helpers/fakeEngine.js';

useDialog();

const proto = HTMLImageElement.prototype;
const logged = vi.spyOn( console, 'error' );

beforeEach( () => void logged.mockReset() );
afterEach( () => {
	Reflect.deleteProperty( proto, 'decode' );
	vi.unstubAllGlobals();
	expect( logged ).not.toHaveBeenCalled();
	expect( dialogs() ).toEqual( [] );
	document.body.replaceChildren();
} );

const setDecode = ( decode: ( this: HTMLImageElement ) => unknown ) =>
	Object.defineProperty( proto, 'decode', {
		configurable: true,
		value: decode,
	} );
const later = () => new Promise( ( done ) => setTimeout( done, 5 ) );

describe( 'renderImage', () => {
	const SRC = 'https://example.com/a.jpg';

	function render(
		item: Partial< ImageItem > = {},
		options: Partial< Parameters< typeof renderImage >[ 2 ] > = {}
	) {
		const holder = document.createElement( 'div' );
		const rendered = renderImage( { src: SRC, ...item }, holder, {
			referrerPolicy: 'strict-origin-when-cross-origin',
			allowLocal: false,
			...options,
		} );
		const image = holder.querySelector( 'img' )!;
		let answer = 'waits';
		rendered.ready.then(
			() => ( answer = 'ready' ),
			( reason ) => ( answer = reason )
		);
		return {
			holder,
			rendered,
			image,
			async send( type: 'load' | 'error' ) {
				image.dispatchEvent( new Event( type ) );
				await later();
				return answer;
			},
			async answer() {
				await later();
				return answer;
			},
		};
	}

	it( 'writes every attribute, the address last', () => {
		const names: string[] = [];
		const write = vi
			.spyOn( Element.prototype, 'setAttribute' )
			.mockImplementation( function ( this: Element, name, value ) {
				names.push( name );
				const attribute = document.createAttribute( name );
				attribute.value = value;
				this.setAttributeNode( attribute );
			} );
		const set = vi
			.spyOn( proto, 'src', 'set' )
			.mockImplementation( () => void names.push( 'src' ) );
		const { image } = render( {
			alt: 'A boat',
			width: 1600,
			height: 1200,
			sizes: '100vw',
			srcset: `${ SRC } 1600w`,
		} );
		write.mockRestore();
		set.mockRestore();
		expect( names ).toEqual( [
			'alt',
			'decoding',
			'referrerpolicy',
			'width',
			'height',
			'sizes',
			'srcset',
			'src',
		] );
		const values = names
			.slice( 0, -1 )
			.map( ( name ) => image.getAttribute( name ) );
		expect( values ).toEqual( [
			'A boat',
			'async',
			'strict-origin-when-cross-origin',
			'1600',
			'1200',
			'100vw',
			`${ SRC } 1600w`,
		] );
	} );

	it( 'puts the image alone into the holder', () => {
		const { holder, rendered, image } = render();
		expect( holder.children ).toHaveLength( 1 );
		expect( holder.firstChild ).toBe( rendered.element );
		expect( rendered.element.className ).toBe( 'zenlightbox-media' );
		expect( rendered.element.children ).toHaveLength( 1 );
		expect( image.className ).toBe( 'zenlightbox-image' );
		expect( image.getAttributeNames().sort() ).toEqual(
			[ 'alt', 'class', 'decoding', 'referrerpolicy', 'src' ].sort()
		);
		expect( image.src ).toBe( SRC );
		expect( rendered.element.hasAttribute( 'style' ) ).toBe( false );
	} );

	it( 'takes the policy of the option', () => {
		expect(
			render( {}, { referrerPolicy: 'no-referrer' } ).image.getAttribute(
				'referrerpolicy'
			)
		).toBe( 'no-referrer' );
	} );

	it.each( [
		[ undefined, '' ],
		[ '', '' ],
		[ '<b>x</b> & "y"', '<b>x</b> & "y"' ],
	] )( 'the text alternative %j is %j', ( alt, expected ) => {
		const { image } = render( alt === undefined ? {} : { alt } );
		expect( image.getAttribute( 'alt' ) ).toBe( expected );
		expect( image.childNodes ).toHaveLength( 0 );
	} );

	it( 'says the size to the stylesheet when both sides are known', () => {
		const { style } = render( { width: 1600, height: 1200 } ).rendered
			.element;
		expect( style.getPropertyValue( '--zenlightbox-media-ratio' ) ).toBe(
			'1600 / 1200'
		);
		expect( style.getPropertyValue( '--zenlightbox-media-width' ) ).toBe(
			'1600px'
		);
		for ( const item of [ { width: 1600 }, { height: 1200 } ] ) {
			const { rendered, image } = render( item );
			expect( rendered.element.hasAttribute( 'style' ) ).toBe( false );
			expect( image.hasAttribute( 'width' ) ).toBe( false );
			expect( image.hasAttribute( 'height' ) ).toBe( false );
		}
	} );

	it.each( [
		'javascript:alert(1)',
		'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg"/>',
		'data:image/png;base64,AAAA',
		'',
	] )( 'asks for nothing at %j', async ( src ) => {
		const { image, answer } = render( { src, srcset: `${ SRC } 2x` } );
		expect( image.hasAttribute( 'src' ) ).toBe( false );
		expect( image.hasAttribute( 'srcset' ) ).toBe( false );
		expect( await answer() ).toBe( 'invalid' );
	} );

	it( 'takes a local address when that is allowed', () => {
		const src = 'data:image/png;base64,AAAA';
		expect( render( { src }, { allowLocal: true } ).image.src ).toBe( src );
	} );

	it( 'is ready after the file and its pixels', async () => {
		let finish = () => {};
		setDecode( () => new Promise< void >( ( done ) => ( finish = done ) ) );
		const { send, answer } = render();
		expect( await answer() ).toBe( 'waits' );
		expect( await send( 'load' ) ).toBe( 'waits' );
		finish();
		expect( await answer() ).toBe( 'ready' );
	} );

	it( 'needs no decode()', async () => {
		expect( await render().send( 'load' ) ).toBe( 'ready' );
	} );

	it.each( [
		[ true, 1600, 'ready' ],
		[ true, 0, 'network' ],
		[ false, 1600, 'network' ],
	] )(
		'a refused decode() with complete %s and width %i is %s',
		async ( complete, naturalWidth, expected ) => {
			for ( const refuse of [
				() => Promise.reject( new Error( 'No' ) ),
				() => {
					throw new Error( 'No' );
				},
			] ) {
				setDecode( refuse );
				const { image, send } = render();
				Object.defineProperties( image, {
					complete: { value: complete },
					naturalWidth: { value: naturalWidth },
				} );
				expect( await send( 'load' ) ).toBe( expected );
			}
		}
	);

	it( 'fails with the file', async () => {
		const { send } = render();
		expect( await send( 'error' ) ).toBe( 'network' );
		expect( await send( 'load' ) ).toBe( 'network' );
	} );

	it( 'is quiet after destroy(), which stops the download', async () => {
		let finish = () => {};
		setDecode( () => new Promise< void >( ( done ) => ( finish = done ) ) );
		const early = render( { srcset: `${ SRC } 2x` } );
		early.rendered.destroy();
		expect( early.holder.childNodes ).toHaveLength( 0 );
		expect( early.image.hasAttribute( 'src' ) ).toBe( false );
		expect( early.image.hasAttribute( 'srcset' ) ).toBe( false );
		expect( await early.send( 'load' ) ).toBe( 'waits' );
		expect( await early.send( 'error' ) ).toBe( 'waits' );

		const late = render();
		await late.send( 'load' );
		late.rendered.destroy();
		late.rendered.destroy();
		finish();
		expect( await late.answer() ).toBe( 'waits' );
	} );
} );

describe( 'the items of a lightbox', () => {
	const list = ( names: string ) =>
		[ ...names ].map( ( name ) => ( { src: `${ name }.jpg` } ) );
	const slides = () => [
		...document.querySelectorAll< HTMLElement >( '.zenlightbox-slide' ),
	];
	const imageOf = ( slide: Element ) => slide.querySelector( 'img' );

	/** One word for each slide: its file and its state, or "-". */
	const state = () =>
		slides()
			.map( ( slide ) => {
				const file = imageOf( slide )?.src.replace( /.*\/|\.jpg/g, '' );
				const classes = [ 'is-loading', 'is-loaded' ].filter(
					( name ) => slide.classList.contains( name )
				);
				return (
					( file ?? '-' ) +
					classes
						.map( ( name ) => ( name === 'is-loaded' ? '+' : '?' ) )
						.join( '' )
				);
			} )
			.join( ' ' );

	/** Ends the load of an image and waits for what follows. */
	async function send( index: number, type: 'load' | 'error' = 'load' ) {
		imageOf( slides()[ index ]! )!.dispatchEvent( new Event( type ) );
		await later();
		return state();
	}

	function create( options: ZenLightboxOptions = {}, async = false ) {
		const engine = createFakeEngine( { async } );
		const lightbox = createLightbox( {
			loop: false,
			items: list( 'abcdefg' ),
			engine: engine.factory,
			...options,
		} );
		const loads: string[] = [];
		lightbox.on( 'load', ( { detail: { index, item } } ) => {
			expect( item ).toBe( lightbox.items[ index ] );
			loads.push( `${ index }` );
		} );
		return { lightbox, engine, loads };
	}

	it( 'loads the current one first, then its neighbours', async () => {
		const { lightbox, loads } = create();
		lightbox.open( 3 );
		expect( state() ).toBe( '- - - d? - - -' );
		await later();
		expect( state() ).toBe( '- - - d? - - -' );
		expect( await send( 3 ) ).toBe( '- - c? d+ e? - -' );
		expect( await send( 4 ) ).toBe( '- - c? d+ e+ - -' );
		expect( await send( 2 ) ).toBe( '- - c+ d+ e+ - -' );
		expect( loads ).toEqual( [ '3', '4', '2' ] );
		lightbox.destroy();
	} );

	it.each( [
		[ 0, '- - - d+ - - -' ],
		[ 2, '- b? c? d+ e? f? -' ],
		[ 3, '- - c? d+ e? - -' ],
		[ 0.5, '- - c? d+ e? - -' ],
	] )( 'with preload: %d', async ( preload, expected ) => {
		const warned = vi.spyOn( console, 'warn' ).mockReturnValue();
		const { lightbox } = create( { preload } );
		expect( warned ).toHaveBeenCalledTimes(
			Number.isInteger( preload ) && preload < 3 ? 0 : 1
		);
		warned.mockRestore();
		lightbox.open( 3 );
		expect( await send( 3 ) ).toBe( expected );
		lightbox.destroy();
	} );

	it( 'goes round the ends of a looping list', async () => {
		const { lightbox } = create( { loop: true } );
		lightbox.open();
		expect( await send( 0 ) ).toBe( 'a+ b? - - - - g?' );
		lightbox.destroy();
	} );

	it( 'loads the neighbours of one that fails, and leaves it empty', async () => {
		const { lightbox, loads } = create();
		lightbox.open();
		expect( await send( 0, 'error' ) ).toBe( '- b? - - - - -' );
		expect( await send( 1, 'error' ) ).toBe( '- - - - - - -' );
		expect( loads ).toEqual( [] );
		// Coming back is another try. Being beside it is none.
		lightbox.goTo( 1 );
		expect( state() ).toBe( '- - c? - - - -' );
		lightbox.goTo( 3 );
		expect( await send( 3 ) ).toBe( '- - c? d+ e? - -' );
		lightbox.goTo( 0 );
		expect( state() ).toBe( 'a? - - - - - -' );
		lightbox.destroy();
	} );

	it( 'asks for nothing at a refused address', async () => {
		const { lightbox } = create( {
			items: [ { src: 'javascript:1' }, ...list( 'b' ) ],
		} );
		lightbox.open();
		await later();
		expect( state() ).toBe( '- b?' );
		lightbox.destroy();
	} );

	it( 'passes over an item of another type', () => {
		const { lightbox } = create( {
			items: [
				...list( 'a' ),
				{ type: 'vimeo', videoId: '1' },
				...list( 'c' ),
			],
		} );
		lightbox.open( 1 );
		expect( state() ).toBe( 'a? - c?' );
		lightbox.destroy();
	} );

	it( 'keeps the leaving item until the move is over', async () => {
		const { lightbox, engine } = create( {}, true );
		lightbox.open( 1 );
		await send( 1 );
		await send( 0 );
		await send( 2 );
		engine.emit( 'change', { index: 4, previousIndex: 1, byUser: true } );
		expect( state() ).toBe( 'a+ b+ c+ - e? - -' );
		await send( 4 );
		expect( state() ).toBe( 'a+ b+ c+ d? e+ f? -' );
		engine.emit( 'settle', { index: 4 } );
		expect( state() ).toBe( '- - - d? e+ f? -' );
		lightbox.destroy();
	} );

	it( 'does not load what a quick run passes', async () => {
		const { lightbox, engine, loads } = create( {}, true );
		lightbox.open();
		await send( 0 );
		for ( const index of [ 1, 2, 3, 4, 5 ] ) {
			engine.emit( 'change', {
				index,
				previousIndex: index - 1,
				byUser: true,
			} );
			const { length } = document.querySelectorAll( '.is-loading' );
			expect( length ).toBeLessThan( 3 );
		}
		expect( state() ).toBe( 'a+ - - - e? f? -' );
		engine.emit( 'settle', { index: 5 } );
		expect( state() ).toBe( '- - - - e? f? -' );
		expect( loads ).toEqual( [ '0' ] );
		lightbox.destroy();
	} );

	it( 'keeps an image that a new list has too', async () => {
		const { lightbox, loads } = create();
		lightbox.open( 1 );
		await send( 1 );
		await send( 0 );
		const [ , b, c ] = slides().map( imageOf );
		// "b" moves to the front, "c" still loads.
		lightbox.setItems( list( 'xbcy' ) );
		expect( state() ).toBe( 'x? b+ c? -' );
		expect( slides().slice( 1, 3 ).map( imageOf ) ).toEqual( [ b, c ] );
		expect( imageOf( slides()[ 1 ]! ) ).toBe( b );
		expect( await send( 2 ) ).toBe( 'x? b+ c+ -' );
		expect( loads ).toEqual( [ '1', '0', '2' ] );
		lightbox.destroy();
	} );

	it( 'keeps it at another place, with the new index', async () => {
		const { lightbox, loads } = create( { items: list( 'abc' ) } );
		lightbox.open( 2 );
		const image = imageOf( slides()[ 2 ]! );
		lightbox.setItems( list( 'bc' ) );
		expect( lightbox.index ).toBe( 1 );
		expect( state() ).toBe( '- c?' );
		expect( imageOf( slides()[ 1 ]! ) ).toBe( image );
		expect( await send( 1 ) ).toBe( 'b? c+' );
		expect( loads ).toEqual( [ '1' ] );
		lightbox.destroy();
	} );

	it( 'drops an image whose item is another one', async () => {
		const { lightbox, loads } = create( { items: list( 'abc' ) } );
		lightbox.open();
		const image = imageOf( slides()[ 0 ]! )!;
		lightbox.setItems( [ { src: 'a.jpg', alt: 'New' } ] );
		image.dispatchEvent( new Event( 'load' ) );
		await later();
		expect( loads ).toEqual( [] );
		expect( state() ).toBe( 'a?' );
		expect( imageOf( slides()[ 0 ]! )!.alt ).toBe( 'New' );
		expect( image.hasAttribute( 'src' ) ).toBe( false );
		lightbox.destroy();
	} );

	it( 'takes every image away at the end, also one that loads', async () => {
		const { lightbox, loads } = create();
		lightbox.open();
		await send( 0 );
		const images = slides().map( imageOf ).filter( Boolean );
		expect( images ).toHaveLength( 2 );
		lightbox.close();
		for ( const image of images ) {
			expect( image!.hasAttribute( 'src' ) ).toBe( false );
			image!.dispatchEvent( new Event( 'load' ) );
		}
		await later();
		expect( loads ).toEqual( [ '0' ] );
		lightbox.open( 6 );
		expect( state() ).toBe( '- - - - - - g?' );
		lightbox.destroy();
	} );

	it.each( [ 'close', 'destroy', 'goTo', 'setItems' ] as const )(
		'%s() may be called from `load`',
		async ( method ) => {
			const { lightbox } = create();
			lightbox.on( 'load', () => {
				if ( method === 'setItems' ) {
					lightbox.setItems( list( 'z' ) );
				} else {
					lightbox[ method ]( 2 );
				}
			} );
			lightbox.open();
			imageOf( slides()[ 0 ]! )!.dispatchEvent( new Event( 'load' ) );
			await later();
			expect( state() ).toBe(
				{
					close: '',
					destroy: '',
					goTo: '- b? c? - - - -',
					setItems: 'z?',
				}[ method ]
			);
			lightbox.destroy();
		}
	);
} );

describe( 'the size of the stage', () => {
	it( 'is measured again when it changes, and by update()', () => {
		let resize = () => {};
		const seen: string[] = [];
		vi.stubGlobal(
			'ResizeObserver',
			class {
				constructor( callback: () => void ) {
					resize = callback;
				}
				observe = ( { className }: Element ) =>
					void seen.push( className );
				disconnect = () => void seen.push( 'end' );
			}
		);
		const { factory, calls } = createFakeEngine();
		const lightbox = createLightbox( {
			items: [ { src: 'a.jpg' } ],
			engine: factory,
		} );
		const updates = () =>
			calls.filter( ( [ name ] ) => name === 'update' ).length;
		lightbox.update();
		lightbox.open();
		expect( seen ).toEqual( [ 'zenlightbox-stage' ] );
		resize();
		expect( updates() ).toBe( 0 );
		const stage = document.querySelector( '.zenlightbox-stage' )!;
		Object.defineProperty( stage, 'clientWidth', { value: 390 } );
		resize();
		resize();
		expect( updates() ).toBe( 1 );
		lightbox.update();
		expect( updates() ).toBe( 2 );
		lightbox.close();
		expect( seen ).toEqual( [ 'zenlightbox-stage', 'end' ] );
		lightbox.update();
		expect( updates() ).toBe( 2 );
	} );

	it( 'leaves the drag to the engine', () => {
		const lightbox = createLightbox( {
			items: [ { src: 'a.jpg' } ],
			engine: createFakeEngine().factory,
		} );
		lightbox.open();
		const event = new Event( 'dragstart', {
			bubbles: true,
			cancelable: true,
		} );
		document.querySelector( '.zenlightbox-image' )!.dispatchEvent( event );
		expect( event.defaultPrevented ).toBe( true );
		lightbox.destroy();
	} );
} );
