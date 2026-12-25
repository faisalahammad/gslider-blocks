// @vitest-environment-options { "url": "https://example.com/shop/page.html" }
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	captionText,
	detectType,
	normalizeItems,
} from '../../src/core/items.js';
import { readOptions } from '../../src/core/options.js';
import { readVideoItem } from '../../src/embed/parse.js';
import type { ItemType, ZenLightboxItem } from '../../src/index.js';

const SHOP = 'https://example.com/shop/';
const YOUTUBE = 'https://www.youtube.com/watch?v=aB3_-xYz901';
const VIMEO = 'https://vimeo.com/76979871';
const allowLocal = { allowLocal: true };

const warned = vi.spyOn( console, 'warn' );
beforeEach( () => void warned.mockReset() );
afterEach( () => expect( warned ).not.toHaveBeenCalled() );

/** The copy of one entry, spread because it has no prototype. */
function copy( input: unknown, options?: { allowLocal: boolean } ) {
	const [ entry ] = normalizeItems( [ input ], options );
	return { ...entry!.item, error: entry!.error } as Record< string, unknown >;
}
const image = ( fields: object ) => copy( { src: 'a.jpg', ...fields } );
const INVALID = { type: 'image', src: '', error: 'invalid' };

describe( 'the type', () => {
	it( 'is the one the item gives, whatever its address', () => {
		for ( const type of [ 'image', 'video' ] ) {
			for ( const src of [ 'a.jpg', 'a.mp4' ] ) {
				expect( copy( { type, src } ) ).toEqual( {
					type,
					src: SHOP + src,
					error: null,
				} );
			}
		}
		const element = document.createElement( 'div' );
		expect(
			copy( { type: 'element', element, src: 'a.jpg', alt: 'A' } )
		).toEqual( {
			type: 'element',
			element,
			alt: 'A',
			error: null,
		} );
	} );

	it( 'is found from the path of the address', () => {
		const types: [ ItemType, string[] ][] = [
			[
				'video',
				[
					...[ 'mp4', 'm4v', 'webm', 'ogv', 'ogg', 'mov' ].flatMap(
						( name ) => [
							`a.${ name }`,
							`a.${ name.toUpperCase() }?x=1#y`,
						]
					),
					'.mp4',
					' https://cdn.example.net/a.mp4 ',
				],
			],
			[
				'image',
				[
					'a.jpg',
					'a',
					'a.jpg?file=b.mp4',
					'a.jpg#b.mp4',
					'a.mp4/',
					'a.mp4.jpg',
					'a.mp4;v=1',
					'a%2Emp4',
					'amp4',
					'https://cdn.mp4',
				],
			],
		];
		for ( const [ type, addresses ] of types ) {
			for ( const src of addresses ) {
				expect( copy( { src } ), src ).toMatchObject( {
					type,
					error: null,
				} );
			}
		}
	} );

	it( 'decides nothing about the address', () => {
		for ( const src of [
			'javascript:a.mp4',
			'ftp://example.com/a.mp4',
			'https://user@example.com/a.mp4',
			'https://example.com:99999/a.mp4',
			'blob:https://example.com/a.mp4',
			'data:image/png,a.mp4',
		] ) {
			expect( copy( { src } ) ).toMatchObject( {
				src: '',
				error: 'invalid',
			} );
		}
		const blob = 'blob:https://example.com/0f0e';
		expect( copy( { src: blob }, allowLocal ) ).toMatchObject( {
			type: 'image',
			src: blob,
		} );
		expect( copy( { src: blob, type: 'video' }, allowLocal ).src ).toBe(
			blob
		);
		expect( detectType( {} ) ).toBe( 'image' );
	} );

	it( 'makes the item invalid when it is not one of the five', () => {
		for ( const type of [
			'html',
			'iframe',
			'__proto__',
			'constructor',
			'toString',
			'Image',
			' image',
			'',
			null,
			0,
			[ 'image' ],
			Object( 'image' ),
		] ) {
			expect( image( { type, caption: 'A' } ) ).toEqual( {
				...INVALID,
				caption: 'A',
			} );
		}
		expect( image( { type: undefined } ).error ).toBeNull();
	} );
} );

describe( 'the fields', () => {
	it( 'keeps the good ones, as the checks return them', () => {
		const opener = document.createElement( 'a' );
		expect(
			copy( {
				type: 'image',
				src: ' /a b.jpg ',
				srcset: 'a.jpg 480w,b.jpg  1200w',
				sizes: '(min-width: 600px) 50vw, 100vw',
				thumb: '//cdn.example.com/t.jpg',
				alt: 'A',
				caption: '<b>"A"</b> &amp; <img src=x onerror=alert(1)>',
				width: 1200.4,
				height: 1,
				opener,
			} )
		).toEqual( {
			type: 'image',
			src: 'https://example.com/a%20b.jpg',
			srcset: `${ SHOP }a.jpg 480w, ${ SHOP }b.jpg 1200w`,
			sizes: '(min-width: 600px) 50vw, 100vw',
			thumb: 'https://cdn.example.com/t.jpg',
			alt: 'A',
			caption: '<b>"A"</b> &amp; <img src=x onerror=alert(1)>',
			width: 1200,
			height: 1,
			opener,
			error: null,
		} );
	} );

	it( 'leaves out the bad ones, and the item stays good', () => {
		const good = { type: 'image', src: `${ SHOP }a.jpg`, error: null };
		const bad: Record< string, unknown[] > = {
			srcset: [ '', 'a.jpg 1x, javascript:x 2x', 5 ],
			// Not without a srcset.
			sizes: [ '100vw' ],
			thumb: [ '', 'javascript:x', 'data:image/png,x', null ],
			alt: [ 5, null, [ 'A' ], Object( 'A' ) ],
			caption: [
				5,
				{},
				document.createElementNS( 'http://www.w3.org/2000/svg', 'a' ),
			],
			width: [ 0, 0.4, 0.5, 0.999, 100000.4, 100001, NaN, -0, '800' ],
			height: [ -1, Infinity, null, 5n ],
			opener: [
				null,
				'#a',
				{},
				new Proxy( document.createElement( 'a' ), {
					getPrototypeOf() {
						throw new Error( 'No' );
					},
				} ),
				document.createTextNode( 'A' ),
				document.createElementNS( 'http://www.w3.org/2000/svg', 'a' ),
			],
			unknown: [ 1 ],
		};
		for ( const [ name, values ] of Object.entries( bad ) ) {
			for ( const value of values ) {
				expect( image( { [ name ]: value } ), name ).toEqual( good );
			}
		}
		const srcset = 'a.jpg 1x';
		expect( image( { srcset, sizes: 'a'.repeat( 500 ) } ) ).toHaveProperty(
			'sizes'
		);
		expect(
			image( { srcset, sizes: 'a'.repeat( 501 ) } )
		).not.toHaveProperty( 'sizes' );
	} );

	it( 'keeps an element as the caption', () => {
		const caption = document.createElement( 'p' );
		caption.textContent = 'A';
		const item = image( { caption } );
		expect( item ).toHaveProperty( 'caption' );
		expect( item.caption ).toBe( caption );
		expect( captionText( { caption } ) ).toBe( '' );
		expect( captionText( { caption: ' \u200b' } ) ).toBe( '' );
		expect( captionText( { caption: ' A' } ) ).toBe( ' A' );
		expect( captionText() ).toBe( '' );
	} );

	it( 'keeps srcset and sizes for an image only', () => {
		const fields = { srcset: 'a.jpg 1x', sizes: '100vw' };
		expect( copy( { ...fields, src: 'a.mp4' } ) ).toEqual( {
			type: 'video',
			src: `${ SHOP }a.mp4`,
			error: null,
		} );
		expect( copy( { ...fields, src: 'javascript:x' } ) ).toEqual( INVALID );
	} );

	it( 'rounds a size inside the limits', () => {
		for ( const [ given, kept ] of [
			[ 1, 1 ],
			[ 1.5, 2 ],
			[ 99999.6, 100000 ],
			[ 100000, 100000 ],
		] ) {
			expect( image( { width: given } ).width ).toBe( kept );
		}
	} );

	it( 'cuts a long text, never inside a character', () => {
		for ( const [ name, max ] of [
			[ 'alt', 1000 ],
			[ 'caption', 5000 ],
		] as const ) {
			const kept = ( text: string ) =>
				image( { [ name ]: text } )[ name ];
			const full = 'a'.repeat( max );
			const less = full.slice( 1 );
			expect( kept( '' ) ).toBe( '' );
			expect( kept( full ) ).toBe( full );
			expect( kept( `${ full }b` ) ).toBe( full );
			expect( kept( `${ less }\u{1f600}` ) ).toBe( less );
			expect( kept( `${ less.slice( 1 ) }\u{1f600}b` ) ).toBe(
				`${ less.slice( 1 ) }\u{1f600}`
			);
			// Half a character that came in alone is left as it is.
			expect( kept( `${ full }\ude00` ) ).toBe( full );
			expect( kept( `${ less }\ud83db` ) ).toBe( `${ less }\ud83d` );
			expect( kept( `${ less }\ude00b` ) ).toBe( `${ less }\ude00` );
		}
	} );

	it( 'takes local addresses only when told to', () => {
		const src = 'data:image/png,x';
		const input = { src, thumb: src, srcset: `${ src } 1x` };
		expect( copy( input ) ).toEqual( INVALID );
		expect( copy( input, { allowLocal: false } ) ).toEqual( INVALID );
		expect( copy( input, allowLocal ) ).toEqual( {
			...input,
			type: 'image',
			error: null,
		} );
		// An image, so never for a video.
		expect( copy( { src, type: 'video' }, allowLocal ).src ).toBe( '' );
	} );
} );

describe( 'an element', () => {
	const element = document.createElement( 'div' );
	const good = { type: 'element', element, error: null };

	it( 'is kept as it is, also without a type', () => {
		expect( copy( { element } ).element ).toBe( element );
		expect( copy( { element, src: 'a.mp4' } ) ).toEqual( good );
		expect( copy( { type: 'element', element } ) ).toEqual( good );
		// The type of the item comes first.
		expect( image( { type: 'image', element } ) ).toEqual( image( {} ) );
	} );

	it( 'has to be an HTML element', () => {
		for ( const other of [
			...[ undefined, null, '<b>x</b>', {}, { nodeType: 1 } ],
			document.createTextNode( 'x' ),
			document.createElementNS( 'http://www.w3.org/2000/svg', 'svg' ),
			document,
		] ) {
			expect( copy( { type: 'element', element: other } ) ).toEqual( {
				type: 'element',
				src: '',
				error: 'invalid',
			} );
		}
	} );

	it( 'is good once in a list', () => {
		const entries = normalizeItems( [
			{ type: 'image', src: 'a.jpg', element },
			{ element },
			{ element },
			{ element: document.createElement( 'div' ) },
		] );
		expect( entries.map( ( { error } ) => error ) ).toEqual( [
			null,
			null,
			'invalid',
			null,
		] );
		expect( copy( { element } ).error ).toBeNull();
	} );
} );

describe( 'a video file', () => {
	const video = ( fields: object, options?: { allowLocal: boolean } ) =>
		copy( { type: 'video', ...fields }, options );
	const file = { src: 'a.webm' };
	const kept = { src: `${ SHOP }a.webm` };

	it( 'keeps its files, its poster and its tracks', () => {
		const item = video( {
			sources: [ { src: 'a.mp4', type: 'video/mp4', x: 1 }, file ],
			poster: 'p.jpg',
			tracks: [
				{
					src: 'en.vtt',
					kind: 'subtitles',
					srclang: 'en-GB',
					label: '<b>English</b>',
					default: true,
				},
				{ src: '/de.vtt' },
			],
		} );
		expect( item ).toEqual( {
			type: 'video',
			sources: [ { src: `${ SHOP }a.mp4`, type: 'video/mp4' }, kept ],
			poster: `${ SHOP }p.jpg`,
			tracks: [
				{
					src: `${ SHOP }en.vtt`,
					kind: 'subtitles',
					srclang: 'en-GB',
					label: '<b>English</b>',
					default: true,
				},
				{ src: 'https://example.com/de.vtt', kind: 'captions' },
			],
			error: null,
		} );
		const [ source ] = item.sources as object[];
		expect( Object.isFrozen( item.sources ) ).toBe( true );
		expect( Object.isFrozen( source ) ).toBe( true );
		expect( Object.getPrototypeOf( source ) ).toBeNull();
	} );

	it( 'is good with one good file', () => {
		const bad = [ 'javascript:x', 'data:video/mp4,x', 'blob:x', '', 1 ];
		const sources = [ null, ...bad.map( ( src ) => ( { src } ) ), file ];
		const good = { type: 'video', error: null };
		expect( video( { sources } ) ).toEqual( {
			...good,
			sources: [ kept ],
		} );
		expect( video( { src: bad[ 0 ], sources } ) ).toEqual( {
			...good,
			sources: [ kept ],
		} );
		expect( video( { ...file, sources: bad } ) ).toEqual( {
			...good,
			...kept,
		} );
		for ( const list of [ undefined, [], bad, 'a.mp4', { 0: file } ] ) {
			expect(
				video( { sources: list, poster: 'p.jpg', tracks: [ file ] } )
			).toEqual( { type: 'video', src: '', error: 'invalid' } );
		}
	} );

	it( 'takes a local file only when told to, and never a local track', () => {
		const src = 'blob:https://example.com/1';
		const fields = { sources: [ { src } ], tracks: [ { src } ] };
		expect( video( fields ).error ).toBe( 'invalid' );
		expect( video( fields, allowLocal ) ).toEqual( {
			type: 'video',
			sources: [ { src } ],
			error: null,
		} );
	} );

	it( 'leaves out what is wrong in a track', () => {
		const track = ( fields: object ) =>
			(
				video( { ...file, tracks: [ { src: 'a.vtt', ...fields } ] } )
					.tracks as object[]
			 )[ 0 ];
		const plain = { src: `${ SHOP }a.vtt`, kind: 'captions' };
		for ( const fields of [
			{ kind: 'metadata' },
			{ kind: 1 },
			{ srclang: 'en_GB' },
			{ srclang: 'en\n' },
			{ srclang: 'a'.repeat( 36 ) },
			{ label: 1 },
			{ default: 'true' },
			{ default: false },
		] ) {
			expect( track( fields ), JSON.stringify( fields ) ).toEqual(
				plain
			);
		}
		expect( track( { label: 'a'.repeat( 301 ) } ) ).toEqual( {
			...plain,
			label: 'a'.repeat( 300 ),
		} );
		for ( const src of [ 'javascript:x', 'data:text/vtt,x', undefined ] ) {
			expect( video( { ...file, tracks: [ { src } ] } ) ).toEqual( {
				type: 'video',
				...kept,
				error: null,
			} );
		}
	} );

	it( 'drops a type that is too long, not its file', () => {
		const type = `video/${ 'a'.repeat( 94 ) }`;
		expect( video( { sources: [ { ...file, type } ] } ).sources ).toEqual( [
			{ ...kept, type },
		] );
		expect(
			video( { sources: [ { ...file, type: `${ type }a` } ] } ).sources
		).toEqual( [ kept ] );
	} );

	it( 'reads the first 8 files and the first 16 tracks', () => {
		const list = Array( 20 ).fill( file );
		const item = video( { sources: list, tracks: list } );
		expect( item.sources ).toHaveLength( 8 );
		expect( item.tracks ).toHaveLength( 16 );
	} );

	it( 'survives a list that throws', () => {
		const sources = [ file, file ];
		Object.defineProperty( sources, 1, {
			get() {
				throw new Error( 'No' );
			},
		} );
		expect( video( { sources } ).sources ).toEqual( [ kept ] );
	} );

	it( 'warns once about tracks of another origin', () => {
		const tracks = [
			'https://cdn.example.com/a.vtt',
			'http://example.com/a.vtt',
			'https://example.com:444/a.vtt',
			'https://example.com/a.vtt',
		].map( ( src ) => ( { src } ) );
		const entries = normalizeItems( [
			{ type: 'video', ...file, tracks },
			{ type: 'video', ...file, tracks: tracks.slice( 0, 1 ) },
			{ src: 'a.jpg', tracks },
		] );
		expect(
			entries.map( ( { item } ) => Reflect.get( item, 'tracks' ) )
		).toEqual( [
			[ { src: 'https://example.com/a.vtt', kind: 'captions' } ],
			undefined,
			undefined,
		] );
		expect( warned ).toHaveBeenCalledOnce();
		const text = warned.mock.calls[ 0 ]!.join( ' ' );
		expect( text ).toMatch( /origin of the page.* 4$/ );
		expect( text ).not.toContain( 'cdn' );
		warned.mockClear();
	} );

	it( 'keeps these fields for no other type', () => {
		const fields = { sources: [ file ], tracks: [ file ] };
		expect( image( fields ) ).toEqual( image( {} ) );
		expect( copy( { src: YOUTUBE, ...fields } ) ).toEqual(
			copy( { src: YOUTUBE } )
		);
	} );
} );

describe( 'a video of a video host', () => {
	const ID = 'aB3_-xYz901';

	it( 'is found without a type, before the extension of a file', () => {
		for ( const [ src, type, kept = src ] of [
			[ YOUTUBE, 'youtube' ],
			[ VIMEO, 'vimeo' ],
			[ `//youtu.be/${ ID }`, 'youtube', `https://youtu.be/${ ID }` ],
			[ ` ${ VIMEO }#t=5 `, 'vimeo', `${ VIMEO }#t=5` ],
			[ `${ VIMEO }/a.mp4`, 'vimeo' ],
		] ) {
			expect( copy( { src } ), src ).toEqual( {
				type,
				src: kept,
				error: null,
			} );
			expect( detectType( { src } ) ).toBe( type );
		}
	} );

	it( 'is not found in what is no video of the host', () => {
		for ( const [ src, type ] of [
			[ 'https://www.youtube.com/a.jpg', 'image' ],
			[ 'https://vimeo.com/a.mp4', 'video' ],
			[ `https://youtu.be.example.org/${ ID }`, 'image' ],
			[ `watch?v=${ ID }`, 'image' ],
		] ) {
			expect( copy( { src } ).type, src ).toBe( type );
		}
	} );

	it( 'is invalid with an address that its type does not take', () => {
		for ( const [ type, src ] of [
			[ 'youtube', VIMEO ],
			[ 'vimeo', YOUTUBE ],
			[ 'youtube', 'a.jpg' ],
			[ 'youtube', 'javascript:alert(1)' ],
			[ 'youtube', `blob:${ YOUTUBE }` ],
			[ 'vimeo', undefined ],
			[ 'vimeo', 76979871 ],
		] ) {
			for ( const options of [ undefined, allowLocal ] ) {
				expect( copy( { type, src, alt: 'A' }, options ) ).toEqual( {
					type,
					src: '',
					alt: 'A',
					error: 'invalid',
				} );
			}
		}
		// The type that is given counts, also for the other fields.
		expect( copy( { type: 'image', src: YOUTUBE } ) ).toEqual( {
			type: 'image',
			src: YOUTUBE,
			error: null,
		} );
	} );

	it( 'takes its ID before its address', () => {
		const other = 'zzzzzzzzzzz';
		for ( const src of [ undefined, YOUTUBE, VIMEO, 'javascript:x' ] ) {
			expect( copy( { type: 'youtube', videoId: other, src } ) ).toEqual(
				{ type: 'youtube', videoId: other, error: null }
			);
		}
		expect( copy( { src: YOUTUBE, videoId: other } ) ).toEqual( {
			type: 'youtube',
			videoId: other,
			error: null,
		} );
		const vimeo = { type: 'vimeo', videoId: '1', videoHash: '8272103f6e' };
		expect( copy( { ...vimeo, src: VIMEO } ) ).toEqual( {
			...vimeo,
			error: null,
		} );
		// Without a type an ID alone says nothing about its host.
		expect( copy( { videoId: other } ) ).toEqual( INVALID );
	} );

	it( 'does not fall back to its address when a field is wrong', () => {
		for ( const videoId of [
			'',
			'abc',
			`${ ID }x`,
			` ${ ID }`,
			null,
			5,
		] ) {
			const [ entry ] = normalizeItems( [
				{ type: 'youtube', src: YOUTUBE, videoId },
			] );
			expect( entry!.error, String( videoId ) ).toBe( 'invalid' );
			expect( { ...entry!.item } ).toEqual( {
				type: 'youtube',
				src: '',
			} );
			expect( readVideoItem( entry!.item ) ).toBeNull();
		}
		for ( const fields of [
			{ videoHash: 'XYZ' },
			{ videoHash: '' },
			{ videoHash: 827210 },
			{ videoId: '1', videoHash: 'ABCDEF' },
			{ videoId: '1', videoHash: null },
			{ videoId: ID },
			{ videoId: 76979871 },
		] ) {
			expect( copy( { type: 'vimeo', src: VIMEO, ...fields } ) ).toEqual(
				{
					type: 'vimeo',
					src: '',
					error: 'invalid',
				}
			);
		}
	} );

	it( 'gives the same video from the copy as from the item', () => {
		const hash = '8272103f6e';
		for ( const [ input, video ] of [
			[ { src: YOUTUBE }, { provider: 'youtube', id: ID } ],
			[
				{ type: 'youtube', videoId: ID },
				{ provider: 'youtube', id: ID },
			],
			[
				{ src: `${ VIMEO }/${ hash }` },
				{ provider: 'vimeo', id: '76979871', hash },
			],
			[
				{ type: 'vimeo', videoId: '1', videoHash: hash },
				{ provider: 'vimeo', id: '1', hash },
			],
		] ) {
			const { item } = normalizeItems( [ input ] )[ 0 ]!;
			expect( readVideoItem( item ) ).toEqual( video );
		}
	} );

	it( 'keeps the start and the poster of its type', () => {
		const good = { type: 'youtube', src: YOUTUBE, error: null };
		for ( const start of [ 0, 90, 86400 ] ) {
			expect( copy( { src: YOUTUBE, start } ) ).toEqual( {
				...good,
				start,
			} );
		}
		for ( const start of [ -1, 1.5, NaN, 86401, '90', null ] ) {
			expect( copy( { src: YOUTUBE, start } ) ).toEqual( good );
		}
		expect( copy( { src: VIMEO, start: 90 } ) ).not.toHaveProperty(
			'start'
		);
		expect( copy( { src: YOUTUBE, videoHash: 'XYZ' } ) ).toEqual( good );

		for ( const src of [ YOUTUBE, VIMEO ] ) {
			expect( copy( { src, poster: 'p.jpg' } ).poster ).toBe(
				`${ SHOP }p.jpg`
			);
			expect(
				copy( { src, poster: 'javascript:x' } )
			).not.toHaveProperty( 'poster' );
		}
		const poster = 'data:image/png,x';
		expect( copy( { src: VIMEO, poster } ) ).not.toHaveProperty( 'poster' );
		expect( copy( { src: VIMEO, poster }, allowLocal ).poster ).toBe(
			poster
		);
		expect( image( { poster: 'p.jpg', videoId: ID, start: 1 } ) ).toEqual( {
			type: 'image',
			src: `${ SHOP }a.jpg`,
			error: null,
		} );
	} );
} );

describe( 'a bad entry', () => {
	it( 'stays at its index and names no rejected address', () => {
		const address = 'javascript:alert(1)';
		const list = [
			{ src: 'a.jpg' },
			null,
			7,
			'b.jpg',
			undefined,
			[ { src: 'b.jpg' } ],
			() => {},
			{},
			{ src: '' },
			{ src: address, srcset: `${ address } 1x`, thumb: address },
			{ src: 'b.jpg' },
		];
		const entries = normalizeItems( list );
		expect( entries.map( ( { error } ) => error ) ).toEqual( [
			null,
			...Array( 9 ).fill( 'invalid' ),
			null,
		] );
		for ( const { item } of entries.slice( 1, -1 ) ) {
			expect( { ...item } ).toEqual( { type: 'image', src: '' } );
		}
	} );

	it( 'does not stop the list when it cannot be read', () => {
		const fail = () => {
			throw new Error( 'No' );
		};
		const list = [
			Object.defineProperty( {}, 'src', { get: fail } ),
			{
				get type() {
					return fail();
				},
				src: 'a.jpg',
			},
			new Proxy( {}, { getOwnPropertyDescriptor: fail } ),
			{ src: 'b.jpg' },
		];
		expect(
			normalizeItems( list ).map( ( { item } ) => ( { ...item } ) )
		).toEqual( [
			...Array( 3 ).fill( { type: 'image', src: '' } ),
			{ type: 'image', src: `${ SHOP }b.jpg` },
		] );
	} );

	it( 'is checked with the value that is kept', () => {
		const answers = [ 'a.jpg', 'javascript:alert(1)' ];
		const get = vi.fn( () => answers.shift() );
		const input = Object.defineProperty( {}, 'src', { get } );
		expect( copy( input ).src ).toBe( `${ SHOP }a.jpg` );
		expect( get ).toHaveBeenCalledOnce();
	} );
} );

describe( 'the copies', () => {
	it( 'are frozen and keep nothing of the given objects', () => {
		const input: Record< string, unknown > = { src: 'a.jpg', alt: 'A' };
		input.self = input;
		const list = [ input, input, Object.freeze( { src: 'b.jpg' } ) ];
		const entries = normalizeItems( list );
		input.src = 'javascript:alert(1)';
		input.alt = 'B';
		list.length = 0;
		expect( entries ).toHaveLength( 3 );
		expect( { ...entries[ 0 ]!.item } ).toEqual( {
			type: 'image',
			src: `${ SHOP }a.jpg`,
			alt: 'A',
		} );
		expect( entries[ 0 ]!.item ).not.toBe( entries[ 1 ]!.item );
		expect( Object.isFrozen( entries ) ).toBe( true );
		for ( const entry of entries ) {
			expect( Object.isFrozen( entry ) ).toBe( true );
			expect( Object.isFrozen( entry.item ) ).toBe( true );
		}
	} );

	it( 'take own fields only, and nothing from Object.prototype', () => {
		const text =
			'{ "src": "a.jpg", "__proto__": { "alt": "A" }, "constructor": 1 }';
		expect( copy( JSON.parse( text ) ) ).toEqual( {
			type: 'image',
			src: `${ SHOP }a.jpg`,
			error: null,
		} );
		expect( copy( Object.create( { src: 'a.jpg' } ) ) ).toEqual( INVALID );

		Object.defineProperty( Object.prototype, 'srcset', {
			value: 'evil.jpg 1x',
			configurable: true,
		} );
		const { item } = normalizeItems( [ { src: 'a.jpg' } ] )[ 0 ]!;
		expect( ( item as { srcset?: string } ).srcset ).toBeUndefined();
		Reflect.deleteProperty( Object.prototype, 'srcset' );
	} );

	it( 'take no field of a player from Object.prototype', () => {
		const youtube = {
			type: 'youtube',
			src: 'https://youtu.be/dQw4w9WgXcQ',
		};
		const byId = { type: 'vimeo', videoId: '76979871' };
		const evil = {
			src: 'javascript:1',
			videoId: 'evil',
			videoHash: 'evil',
		};
		for ( const [ name, value ] of Object.entries( evil ) ) {
			Object.defineProperty( Object.prototype, name, {
				value,
				configurable: true,
			} );
		}
		const items = normalizeItems( [ youtube, byId ] ).map( ( { item } ) =>
			Object.entries( item )
		);
		for ( const name of Object.keys( evil ) ) {
			Reflect.deleteProperty( Object.prototype, name );
		}
		expect( items ).toEqual( [
			Object.entries( youtube ),
			Object.entries( byId ),
		] );
	} );

	it( 'take an entry of any class and window', () => {
		class Slide {
			src = 'a.jpg';
		}
		const frame = document.createElement( 'iframe' );
		document.body.append( frame );
		const foreign = frame.contentWindow as unknown as typeof globalThis;
		const other = Object.assign( new foreign.Object(), {
			src: 'a.jpg',
			opener: foreign.document.createElement( 'a' ),
		} );
		const list = new foreign.Array( new Slide(), other );
		for ( const { item, error } of normalizeItems( list ) ) {
			expect( { ...item } ).toEqual( {
				type: 'image',
				src: `${ SHOP }a.jpg`,
			} );
			expect( error ).toBeNull();
		}
		expect( normalizeItems( list ) ).toHaveLength( 2 );
		frame.remove();
	} );
} );

describe( 'the list', () => {
	const src = 'a.jpg';

	it( 'is empty for what is no array', () => {
		const revoked = Proxy.revocable( [ { src } ], {} );
		revoked.revoke();
		for ( const input of [
			undefined,
			null,
			'a.jpg',
			5,
			{},
			{ 0: { src }, length: 1 },
			new Set( [ { src } ] ),
			document.querySelectorAll( '*' ),
			revoked.proxy,
		] ) {
			const entries = normalizeItems( input );
			expect( entries ).toEqual( [] );
			expect( Object.isFrozen( entries ) ).toBe( true );
		}
	} );

	it( 'keeps a hole and an entry that throws as invalid items', () => {
		const list: unknown[] = [ { src }, , { src }, 0 ]; // eslint-disable-line no-sparse-arrays
		Object.defineProperty( list, 3, {
			get() {
				throw new Error( 'No' );
			},
		} );
		expect( normalizeItems( list ).map( ( { error } ) => error ) ).toEqual(
			[ null, 'invalid', null, 'invalid' ]
		);
	} );

	it( 'reads the length once and never the iterator', () => {
		class Endless extends Array< unknown > {
			override *[ Symbol.iterator ](): ArrayIterator< unknown > {
				for (;;) {
					yield { src };
				}
			}
		}
		expect(
			normalizeItems( new Endless( { src }, { src } ) )
		).toHaveLength( 2 );

		const growing: unknown[] = [];
		growing.push( {
			get src() {
				growing.push( { src } );
				return src;
			},
		} );
		expect( normalizeItems( growing ) ).toHaveLength( 1 );
	} );

	it( 'believes no length that is none', () => {
		for ( const [ length, expected ] of [
			[ -1, 0 ],
			[ NaN, 0 ],
			[ 'x', 0 ],
			[ {}, 0 ],
			[ Symbol( 'x' ), 0 ],
			[ '2', 0 ],
		] ) {
			const list = new Proxy( [ { src }, { src } ], {
				get: ( target, key ) =>
					key === 'length' ? length : Reflect.get( target, key ),
			} );
			expect( normalizeItems( list ) ).toHaveLength( expected as number );
		}
	} );

	it( 'is cut after 2,000 items with one warning', () => {
		const item = { src };
		expect( normalizeItems( Array( 2000 ).fill( item ) ) ).toHaveLength(
			2000
		);
		expect( warned ).not.toHaveBeenCalled();

		let reads = 0;
		const list = new Proxy( Array( 1e6 ).fill( item ), {
			get( target, key ) {
				reads++;
				return Reflect.get( target, key );
			},
		} );
		expect( normalizeItems( list ) ).toHaveLength( 2000 );
		expect( reads ).toBeLessThan( 2010 );
		expect( warned ).toHaveBeenCalledOnce();
		expect( warned.mock.calls[ 0 ]!.join( ' ' ) ).toContain( '2000' );
		warned.mockClear();
	} );

	it( 'asks for nothing and builds nothing', () => {
		const spies = [
			vi.spyOn( globalThis, 'fetch' ),
			vi.spyOn( XMLHttpRequest.prototype, 'open' ),
			vi.spyOn( Storage.prototype, 'getItem' ),
			vi.spyOn( Storage.prototype, 'setItem' ),
			vi.spyOn( Document.prototype, 'createElement' ),
			vi.spyOn( Document.prototype, 'createElementNS' ),
		];
		normalizeItems( [
			{ src: 'a.jpg', srcset: 'a.jpg 1x', thumb: 'a.jpg' },
			{ src: 'a.mp4' },
			{ type: 'youtube' },
			{ type: 'vimeo' },
			{ type: 'element' },
			{ src: YOUTUBE, poster: 'a.jpg' },
			{ src: VIMEO },
			{ type: 'vimeo', videoId: '76979871', poster: 'a.jpg' },
		] );
		for ( const spy of spies ) {
			expect( spy ).not.toHaveBeenCalled();
			spy.mockRestore();
		}
	} );
} );

describe( 'the options', () => {
	it( 'takes an array as items and a boolean as allowLocalSources', () => {
		const items = [ { src: 'a.jpg' } ];
		const read = readOptions( { items, allowLocalSources: true }, [] );
		expect( read.items ).toBe( items );
		expect( read.allowLocalSources ).toBe( true );
	} );

	it( 'names items that are no array in the warning', () => {
		const revoked = Proxy.revocable( [], {} );
		revoked.revoke();
		for ( const items of [
			'a.jpg',
			{ length: 1 },
			document.links,
			null,
			revoked.proxy,
		] ) {
			const read = readOptions( { items, allowLocalSources: 1 }, [] );
			expect( read.items ).toEqual( [] );
			expect( read.allowLocalSources ).toBe( false );
			expect( warned ).toHaveBeenCalledOnce();
			expect( warned.mock.calls[ 0 ]!.join( ' ' ) ).toMatch(
				/: "items", "allowLocalSources"$/
			);
			warned.mockClear();
		}
	} );
} );

/**
 * Read by the type check, which fails when an expected error is missing. The
 * function never runs.
 */
export function types( use: ( item: ZenLightboxItem ) => void ) {
	use( { src: 'a.jpg' } );
	use( { type: 'image', src: 'a.jpg', srcset: 'a.jpg 1x', sizes: '1px' } );
	use( { type: 'video', src: 'a.mp4', width: 16, height: 9 } );
	use( {
		type: 'video',
		sources: [ { src: 'a.mp4', type: 'video/mp4' } ],
		tracks: [ { src: 'a.vtt', srclang: 'en', default: true } ],
	} );
	use( { element: document.body } );
	// @ts-expect-error No element.
	use( { type: 'element' } );
	// @ts-expect-error An unknown kind.
	use( { type: 'video', tracks: [ { src: 'a.vtt', kind: 'metadata' } ] } );
	use( { type: 'youtube', videoId: 'aB3_-xYz901', start: 90 } );
	use( { type: 'youtube', src: YOUTUBE, poster: 'a.jpg' } );
	use( { type: 'vimeo', videoId: '1', videoHash: '8272103f6e' } );
	// @ts-expect-error A YouTube video has no hash.
	use( { type: 'youtube', videoId: 'aB3_-xYz901', videoHash: 'abcdef' } );
	// @ts-expect-error A Vimeo item has no start.
	use( { type: 'vimeo', videoId: '1', start: 90 } );
	// @ts-expect-error An image has no video.
	use( { type: 'image', src: 'a.jpg', videoId: '1' } );
	// @ts-expect-error No address.
	use( {} );
	// @ts-expect-error No such type.
	use( { type: 'html', src: 'a.html' } );
	// @ts-expect-error A video has no srcset.
	use( { type: 'video', src: 'a.mp4', srcset: 'a.jpg 1x' } );
	// @ts-expect-error A number.
	use( { src: 'a.jpg', width: '800' } );
	// @ts-expect-error No such field.
	use( { src: 'a.jpg', title: 'A' } );

	const { item } = normalizeItems( [] )[ 0 ]!;
	// @ts-expect-error A copy is read-only.
	item.type = 'video';

	const options = readOptions( {}, [] );
	const isLocal: boolean = options.allowLocalSources;
	const list: readonly unknown[] = options.items;
	return { isLocal, list };
}
